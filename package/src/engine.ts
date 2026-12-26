/*
 * The motion of a wallet, with no React in it.
 *
 * The style sheet owns every pose a card rests in. The engine only paints the way there: it knows
 * where a card was on screen, reads where the new layout puts it, and springs the difference to
 * zero. Then it takes its inline styles off and stops, so nothing runs at rest.
 */

const PERSPECTIVE = 1000;
/** Degrees of tilt with the pointer on the edge of the card */
const MAX_TILT = 9;
/** Degrees by which the pile rises under the pointer: the same as `--_hint` in the style sheet */
const HINT = 5;
/** Degrees of the device that give a full tilt */
const GYRO_RANGE = 25;
/** Degrees below which a hand is only shaking */
const GYRO_NOISE = 0.3;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A damped spring in closed form: the same path at 60 and at 120 frames a second. */
export class Spring {
  x = 0;
  v = 0;
  to = 0;
  private w = 0;
  private z = 1;

  constructor(stiffness: number, ratio: number) {
    this.set(stiffness, ratio);
  }

  set(stiffness: number, ratio: number) {
    this.w = Math.sqrt(stiffness);
    this.z = ratio;
  }

  jump(x: number) {
    this.x = x;
    this.to = x;
    this.v = 0;
  }

  step(dt: number) {
    const { w, z, v } = this;
    const d = this.x - this.to;
    if (z < 1) {
      const wd = w * Math.sqrt(1 - z * z);
      const e = Math.exp(-z * w * dt);
      const c = Math.cos(wd * dt);
      const s = Math.sin(wd * dt);
      this.x = this.to + e * (d * c + ((v + z * w * d) / wd) * s);
      this.v = e * (v * c - ((z * w * v + w * w * d) / wd) * s);
    } else {
      const e = Math.exp(-w * dt);
      const k = v + w * d;
      this.x = this.to + (d + k * dt) * e;
      this.v = (v - w * k * dt) * e;
    }
  }

  still(distance: number, speed: number) {
    return Math.abs(this.x - this.to) < distance && Math.abs(this.v) < speed;
  }
}

/** The angle at which a card `height` tall is seen `peek` tall. The style sheet has the same formula. */
export function leanFor(height: number, peek: number) {
  const phi = Math.atan2(peek, PERSPECTIVE);
  return (Math.acos(Math.min(1, (peek * Math.cos(phi)) / height)) - phi) * (180 / Math.PI);
}

/**
 * The tilt a device asks for, -1 to 1 on the axes of the screen. `beta` and `gamma` belong to the
 * device, so they turn with the angle of the screen.
 */
export function tiltFromDevice(beta: number, gamma: number, screenAngle: number) {
  let x = gamma;
  let y = beta;
  if (screenAngle === 90) {
    [x, y] = [beta, -gamma];
  } else if (screenAngle === 180) {
    [x, y] = [-gamma, -beta];
  } else if (screenAngle === 270) {
    [x, y] = [-beta, gamma];
  }
  return { x: clamp(x / GYRO_RANGE, -1, 1), y: clamp(y / GYRO_RANGE, -1, 1) };
}

interface WalletItem {
  element: HTMLElement;
  /** What tilts: the card and its shadows, or a gap opens between the two */
  tilted: readonly HTMLElement[];
  /** A box and not the element: `withSheen` may change while the card is there */
  sheen: { readonly current: HTMLElement | null };
  /** Distance from the place the layout gives the card, in px */
  y: Spring;
  /** Share of the angle a card has in the pile: 0 standing, 1 lying down */
  lean: Spring;
  top: number;
  height: number;
  angle: number;
  out: boolean;
  /** Whether the card was there in the last layout */
  placed: boolean;
}

type OrientationEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
};

/** What iOS wants to be asked with; `undefined` where nobody asks. */
const permissionRequest = () =>
  typeof DeviceOrientationEvent === 'undefined'
    ? undefined
    : (DeviceOrientationEvent as OrientationEvent).requestPermission?.bind(DeviceOrientationEvent);

export class WalletEngine {
  private root: HTMLElement | null = null;
  private stage: HTMLElement | null = null;
  private items = new Map<HTMLElement, WalletItem>();
  private details = new Set<HTMLElement>();
  /** The details on screen, and the extent of what they held when they were measured */
  private open: { element: HTMLElement; extent: number } | null = null;
  private observer: ResizeObserver | null = null;
  private motion: MediaQueryList | null = null;

  /** Never bounces: the page below the wallet moves with it */
  private height = new Spring(130, 1);
  private tiltX = new Spring(170, 0.62);
  private tiltY = new Spring(170, 0.62);
  private glint = new Spring(30, 0.9);

  private frame = 0;
  private last = 0;
  private pose: string | null = null;
  private geometry = '';
  private fullHeight = 0;
  /** Height of the stage as the browser has it: a rounded one would resize it by itself */
  private pin = '';
  private grows = false;
  private hinted = false;
  private stale = false;

  private gyroscope = false;
  private permission: 'unknown' | 'asking' | 'granted' | 'denied' = 'unknown';
  private listening = false;
  private baseline: { beta: number; gamma: number; angle: number } | null = null;
  private lastTilt: { beta: number; gamma: number } | null = null;

  attach(root: HTMLElement, stage: HTMLElement) {
    this.root = root;
    this.stage = stage;
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(this.onResize);
      // Not the root: it changes on every frame of a move.
      [stage, ...this.items.keys(), ...this.details].forEach((element) =>
        observer.observe(element)
      );
      this.observer = observer;
    }
    this.motion = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
    this.motion?.addEventListener?.('change', this.onMotionChange);

    return () => {
      this.rest();
      this.listen(false);
      this.observer?.disconnect();
      this.observer = null;
      this.motion?.removeEventListener?.('change', this.onMotionChange);
      this.motion = null;
      this.root = null;
      this.stage = null;
      this.pose = null;
    };
  }

  /** Adds a card, and returns what takes it out again. */
  register(element: HTMLElement, tilted: WalletItem['tilted'], sheen: WalletItem['sheen']) {
    this.items.set(element, {
      element,
      tilted,
      sheen,
      y: new Spring(200, 0.9),
      lean: new Spring(140, 0.7),
      top: 0,
      height: 0,
      angle: 0,
      out: false,
      placed: false,
    });
    this.observer?.observe(element);
    return () => {
      this.items.delete(element);
      this.observer?.unobserve(element);
    };
  }

  registerDetails(element: HTMLElement) {
    this.details.add(element);
    this.observer?.observe(element);
    return () => {
      this.details.delete(element);
      this.observer?.unobserve(element);
    };
  }

  private get reduced() {
    return this.motion?.matches ?? false;
  }

  private get moving() {
    return this.stage?.hasAttribute('data-moving') ?? false;
  }

  /** `scrollHeight` tells content that grew out of the box, the end of the last child one that shrank. */
  private extentOf(element: HTMLElement) {
    const last = element.lastElementChild as Partial<HTMLElement> | null; // an SVG has no offsets
    return element.scrollHeight + (last?.offsetTop ?? 0) + (last?.offsetHeight ?? 0);
  }

  /** The grid holds the details at a height: what they hold may have changed since. */
  private get resized() {
    return this.open !== null && Math.abs(this.extentOf(this.open.element) - this.open.extent) > 1;
  }

  private get raised() {
    return [...this.items.values()].find((item) => item.out);
  }

  /** Call before a change of state: the pile may be raised by the pointer over its button. */
  remember(pile: Element | null) {
    this.hinted = Boolean(
      !this.moving && pile?.matches(':hover') && window.matchMedia?.('(hover: hover)').matches
    );
  }

  /**
   * Call after every render. `pose` names what the wallet shows and `geometry` its sizes: a new pose
   * is played, new sizes are only read, and the same ones cost nothing. With `follows` the page
   * scrolls, if it has to, to the card that comes out or goes back.
   */
  sync(pose: string, geometry: string, follows = false) {
    const first = this.pose === null;
    if (pose !== this.pose && !first) {
      this.play(follows);
    } else if (first || geometry !== this.geometry) {
      this.refresh();
    }
    this.pose = pose;
    this.geometry = geometry;
    this.hinted = false;
    this.updateGyroscope();
  }

  /** Reads the layout the style sheet has just made, with nothing of ours on it. */
  private measure(root: HTMLElement, stage: HTMLElement) {
    this.unpin(stage);
    this.fullHeight = root.offsetHeight;
    const computed = getComputedStyle(stage);
    this.pin = `${parseFloat(computed.height) || stage.offsetHeight}px`;
    // From the computed style and not from the prop: it may be a rem, or a breakpoint's. In a shadow
    // root `@property` does nothing, and the browser gives the formula back.
    const pixels = parseFloat(computed.getPropertyValue('--wallet-peek'));
    const peek = Number.isNaN(pixels) ? 56 : pixels;
    // All the reads, then the writes, or each card would have the browser lay out the page again.
    const resized: WalletItem[] = [];
    this.items.forEach((item) => {
      const height = item.element.offsetHeight;
      if (height !== item.height) {
        item.height = height;
        resized.push(item);
      }
      // A transform does not move it, so a card in mid flight needs nothing special.
      item.top = item.element.offsetTop;
      item.out = item.element.hasAttribute('data-out');
      item.angle = leanFor(height, peek);
      item.lean.to = item.element.hasAttribute('data-pile') ? 1 : 0;
      if (!item.placed) {
        item.placed = true;
        item.lean.jump(item.lean.to);
      }
    });
    this.open = null;
    this.details.forEach((element) => {
      if (element.hasAttribute('data-active')) {
        // Where they are to fade once they have left the layout.
        const { offsetTop, offsetHeight } = element;
        this.open = { element, extent: this.extentOf(element) };
        stage.style.setProperty('--wallet-details-top', `${offsetTop}px`);
        stage.style.setProperty('--wallet-details-height', `${offsetHeight}px`);
      }
    });
    resized.forEach(({ element, height }) =>
      element.style.setProperty('--wallet-item-height', `${height}px`)
    );
  }

  /**
   * New sizes, same pose. The springs hold distances from the resting places, so whatever moves
   * keeps its distance and follows a place that has moved, with no delay.
   */
  private refresh() {
    const { root, stage, fullHeight } = this;
    this.stale = false;
    if (root && stage) {
      this.measure(root, stage);
      this.height.x += this.fullHeight - fullHeight;
      this.height.to = this.fullHeight;
      if (this.moving) {
        this.paint();
      }
    }
  }

  /** A new pose: every card starts from where it is. */
  private play(follows: boolean) {
    const { root, stage } = this;
    if (!root || !stage) {
      return;
    }

    const wasOut = this.raised;
    const from = this.grows ? this.height.x : this.fullHeight;
    const before = new Map<WalletItem, number>();
    this.items.forEach((item) => item.placed && before.set(item, item.top + item.y.x));

    // Above the screen a height that changes on every frame makes Safari hold the page where it is,
    // and nobody sees it.
    const box = root.getBoundingClientRect();
    const unseen = box.bottom < 0 || box.top > window.innerHeight;

    this.stale = false;
    this.measure(root, stage);
    if (follows) {
      this.follow(this.raised ?? wasOut);
    }

    this.items.forEach((item) => {
      const { element, y, lean } = item;
      const variable = (name: string) => Number(element.style.getPropertyValue(name)) || 0;
      const start = before.get(item);
      if (start === undefined) {
        return; // a new card has no way to come from
      }
      y.x = start - item.top;
      if (this.hinted && lean.x === 1) {
        lean.x = 1 - HINT / item.angle;
      }
      if (item.out) {
        y.set(140, 0.76);
        lean.set(150, 0.9);
      } else if (lean.to) {
        // The bottom of the pile lands first and the top last: that is what reads as falling.
        const late = Math.min(variable('--wallet-rank'), 5);
        y.set(185 - 20 * late, 0.84);
        lean.set(140 - 14 * late, 0.56);
      } else {
        y.set(170 - 7 * Math.min(variable('--wallet-index'), 8), 0.82);
        lean.set(170, 1);
      }
    });

    if (this.reduced) {
      this.rest();
      return;
    }

    const out = this.raised;
    if (out && out !== wasOut) {
      // It rocks once and its sheen sweeps once, so a phone sees them too.
      [this.tiltX, this.tiltY, this.glint].forEach((spring) => spring.jump(0));
      this.tiltX.v = 7;
      this.tiltY.v = -6;
      this.glint.x = -1;
    } else if (!out) {
      this.tiltX.to = 0;
      this.tiltY.to = 0;
    }

    this.height.x = from;
    this.height.to = this.fullHeight;
    this.grows = !unseen && Math.abs(from - this.fullHeight) > 0.5;
    stage.setAttribute('data-moving', '');
    this.paint();
    this.wake();
  }

  /** The browser would aim at where the transform has the card, so it has none for a moment. */
  private follow(item: WalletItem | undefined) {
    if (item) {
      item.element.style.transform = '';
      item.element.scrollIntoView?.({
        block: 'nearest',
        inline: 'nearest',
        behavior: this.reduced ? 'instant' : 'smooth',
      });
    }
  }

  /** -1 to 1 on both axes: from the pointer, a finger or the device. */
  tilt(x: number, y: number) {
    if (this.reduced || !this.raised) {
      return;
    }
    this.tiltY.to = clamp(x, -1, 1);
    this.tiltX.to = clamp(y, -1, 1);
    this.wake();
  }

  private wake() {
    if (!this.frame) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 1 / 60;
    this.last = now;
    if (this.stale || (this.moving && this.resized)) {
      this.refresh();
    }

    let travels = false;
    if (this.moving) {
      this.items.forEach(({ y, lean }) => {
        y.step(dt);
        lean.step(dt);
        travels ||= !y.still(0.15, 4) || !lean.still(0.002, 0.02);
      });
      if (this.grows) {
        this.height.step(dt);
        travels ||= !this.height.still(0.4, 4);
      }
      if (!travels) {
        this.land();
      }
    }

    let tilts = false;
    [this.tiltX, this.tiltY, this.glint].forEach((spring) => {
      spring.step(dt);
      tilts ||= !spring.still(0.002, 0.01);
    });

    this.paint();
    if (travels || tilts) {
      this.frame = requestAnimationFrame(this.tick);
    } else {
      this.frame = 0;
      this.settle();
    }
  };

  private paint() {
    const { stage, tiltX, tiltY, glint } = this;
    const moving = stage !== null && this.moving;
    if (moving && this.grows) {
      // The grid keeps its new height, so nothing in it moves, and the margin gives the page the
      // height of this frame. The root's own style is never touched: it is the user's.
      stage.style.height = this.pin;
      stage.style.marginBottom = `${(this.height.x - this.fullHeight).toFixed(2)}px`;
    }
    this.items.forEach((item) => {
      if (moving) {
        const { element, y, lean, angle } = item;
        const turn =
          Math.abs(lean.x) < 1e-4
            ? ''
            : ` perspective(${PERSPECTIVE}px) rotateX(${(lean.x * angle).toFixed(3)}deg)`;
        element.style.transform = `translate3d(0, ${y.x.toFixed(2)}px, 0)${turn}`;
      }
      if (!item.out) {
        this.flatten(item);
        return;
      }
      const x = (-tiltX.x * MAX_TILT).toFixed(3);
      const y = (tiltY.x * MAX_TILT).toFixed(3);
      const tilt = `perspective(${PERSPECTIVE}px) rotateX(${x}deg) rotateY(${y}deg)`;
      item.tilted.forEach(({ style }) => {
        style.transform = tilt;
      });
      if (item.sheen.current) {
        const slide = -4 + tiltY.x * 15 + tiltX.x * 4 + glint.x * 46;
        item.sheen.current.style.transform = `translate3d(${slide.toFixed(2)}%, 0, 0)`;
      }
    });
  }

  private unpin({ style }: HTMLElement) {
    style.height = '';
    style.removeProperty('margin-bottom'); // jsdom ignores `marginBottom = ''`
  }

  private flatten({ tilted, sheen }: WalletItem) {
    [...tilted, sheen.current].forEach((element) => {
      if (element?.style.transform) {
        element.style.transform = '';
      }
    });
  }

  /** Every card is on the pose the style sheet gives it: hand over. */
  private land() {
    const { stage } = this;
    if (stage) {
      stage.removeAttribute('data-moving');
      this.unpin(stage);
    }
    this.items.forEach(({ element, y, lean }) => {
      y.jump(0);
      lean.jump(lean.to);
      element.style.transform = '';
    });
    this.grows = false;
  }

  private settle() {
    if (this.tiltX.to || this.tiltY.to) {
      return; // the pointer holds the card there, and nothing runs
    }
    this.items.forEach((item) => this.flatten(item));
  }

  private rest() {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    [this.tiltX, this.tiltY, this.glint].forEach((spring) => spring.jump(0));
    this.land();
    this.settle();
  }

  private onResize = () => {
    if (this.pose === null) {
      return;
    }
    if (this.moving) {
      // The stage is held at a height: a new one, set from here, would loop the observer.
      this.stale = true;
    } else {
      this.refresh();
    }
  };

  private onMotionChange = () => {
    if (this.reduced) {
      this.rest();
    }
    this.updateGyroscope();
  };

  setGyroscope(enabled: boolean) {
    this.gyroscope = enabled;
    this.updateGyroscope();
  }

  /** Call it from the click that raises a card: iOS answers only a gesture. */
  askGyroscope() {
    const request = permissionRequest();
    if (!this.gyroscope || !request || this.permission !== 'unknown' || this.reduced) {
      return;
    }
    this.permission = 'asking';
    request().then(
      (answer) => {
        this.permission = answer === 'granted' ? 'granted' : 'denied';
        this.updateGyroscope();
      },
      () => {
        // It was not a gesture after all: the next one may ask again.
        this.permission = 'unknown';
      }
    );
  }

  /** It listens only while a card is out. */
  private updateGyroscope() {
    this.listen(
      this.gyroscope &&
        !this.reduced &&
        this.raised !== undefined &&
        (this.permission === 'granted' || !permissionRequest())
    );
  }

  private listen(on: boolean) {
    if (on === this.listening) {
      return;
    }
    this.listening = on;
    this.baseline = null;
    if (on) {
      window.addEventListener('deviceorientation', this.onOrientation);
    } else {
      window.removeEventListener('deviceorientation', this.onOrientation);
    }
  }

  private onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
    // A desktop sends one event with no angles in it.
    if (beta === null || gamma === null) {
      return;
    }
    const angle = window.screen?.orientation?.angle ?? 0;
    if (this.baseline?.angle !== angle) {
      // However the phone is held when the card comes out: that is flat.
      this.baseline = { beta, gamma, angle };
      this.lastTilt = null;
    }
    const { lastTilt, baseline } = this;
    if (
      lastTilt &&
      Math.abs(beta - lastTilt.beta) < GYRO_NOISE &&
      Math.abs(gamma - lastTilt.gamma) < GYRO_NOISE
    ) {
      return;
    }
    this.lastTilt = { beta, gamma };
    const { x, y } = tiltFromDevice(beta - baseline.beta, gamma - baseline.gamma, angle);
    this.tilt(x, y);
  };
}
