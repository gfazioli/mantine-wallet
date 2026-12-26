import { leanFor, Spring, tiltFromDevice, WalletEngine } from './engine';

const frames = (count: number) => jest.advanceTimersByTime(count * 16);

/** A wallet of cards 200px tall, 56px apart in the stack, laid out by hand. */
function setup(count = 3) {
  const root = document.createElement('div');
  const stage = document.createElement('div');
  stage.style.setProperty('--wallet-peek', '56px');
  root.append(stage);
  document.body.append(root);
  const size = (element: HTMLElement, values: Record<string, number>) =>
    Object.entries(values).forEach(([key, value]) =>
      Object.defineProperty(element, key, { configurable: true, value })
    );
  size(root, { offsetWidth: 340, offsetHeight: 312 });
  size(stage, { offsetHeight: 312 });

  const engine = new WalletEngine();
  const cards = Array.from({ length: count }, (_, index) => {
    const element = document.createElement('div');
    const card = document.createElement('div');
    const shadow = document.createElement('div');
    const sheen = document.createElement('div');
    element.style.setProperty('--wallet-index', String(index));
    size(element, { offsetTop: index * 56, offsetHeight: 200 });
    stage.append(element);
    const unregister = engine.register(element, [card, shadow], { current: sheen });
    return { element, card, shadow, sheen, unregister };
  });
  const detach = engine.attach(root, stage);
  engine.sync('stack', 'a');

  /** The layout of the style sheet with this card out. */
  const raise = (out: number, follows = false) => {
    let rank = 0;
    cards.forEach(({ element }, index) => {
      element.toggleAttribute('data-out', index === out);
      element.toggleAttribute('data-pile', index !== out);
      if (index !== out) {
        element.style.setProperty('--wallet-rank', String(rank++));
      }
      size(element, { offsetTop: index === out ? 0 : 80 });
    });
    size(root, { offsetHeight: 300 });
    size(stage, { offsetHeight: 300 });
    engine.sync(`card ${out}`, 'a', follows);
  };
  return { engine, root, stage, cards, raise, detach, size };
}

function preferReducedMotion(matches: boolean) {
  const listeners = new Set<() => void>();
  const motion = {
    matches,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  (window.matchMedia as jest.Mock).mockImplementation((media: string) =>
    media.includes('reduced-motion')
      ? motion
      : { matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() }
  );
  return (next: boolean) => {
    motion.matches = next;
    listeners.forEach((listener) => listener());
  };
}

beforeEach(() => {
  jest.useFakeTimers();
  preferReducedMotion(false);
});

afterEach(() => {
  jest.useRealTimers();
  document.body.innerHTML = '';
});

describe('Spring', () => {
  it.each([
    ['one that bounces', 0.6],
    ['one that does not', 1],
  ])('lands on its target, %s', (_name, ratio) => {
    const spring = new Spring(170, ratio);
    spring.x = 100;
    for (let i = 0; i < 180; i++) {
      spring.step(1 / 60);
    }
    expect(spring.still(0.01, 0.01)).toBe(true);
  });

  it.each([0.6, 1])('takes the same path at 60 and at 120 frames a second (%s)', (ratio) => {
    const slow = new Spring(170, ratio);
    const fast = new Spring(170, ratio);
    slow.x = 100;
    fast.x = 100;
    for (let i = 0; i < 12; i++) {
      slow.step(1 / 60);
      fast.step(1 / 120);
      fast.step(1 / 120);
      expect(fast.x).toBeCloseTo(slow.x, 8);
    }
  });
});

describe('leanFor', () => {
  it.each([120, 214, 480])('shows a card %spx tall as tall as `peek`', (height) => {
    const angle = (leanFor(height, 56) * Math.PI) / 180;
    // Turned about its lower edge and seen from 1000px.
    const seen = (height * Math.cos(angle)) / (1 + (height * Math.sin(angle)) / 1000);
    expect(seen).toBeCloseTo(56, 6);
  });

  it('is a number when the card is shorter than `peek`', () => {
    expect(leanFor(40, 56)).not.toBeNaN();
    expect(leanFor(0, 56)).not.toBeNaN();
  });
});

describe('tiltFromDevice', () => {
  it('follows the axes of the screen as it turns', () => {
    expect(tiltFromDevice(0, 10, 0)).toEqual({ x: 0.4, y: 0 });
    expect(tiltFromDevice(10, 0, 90).x).toBe(0.4);
    expect(tiltFromDevice(0, -10, 180).x).toBe(0.4);
    expect(tiltFromDevice(-10, 0, 270).x).toBe(0.4);
  });

  it('stops at a full tilt', () => {
    expect(tiltFromDevice(90, -90, 0)).toEqual({ x: -1, y: 1 });
  });
});

describe('WalletEngine', () => {
  it('starts each card from where it was, and leaves nothing behind', () => {
    const { stage, cards, raise } = setup();
    raise(1);
    expect(stage).toHaveAttribute('data-moving');
    // The second card was 56px down and its new place is the top.
    expect(cards[1].element.style.transform).toBe('translate3d(0, 56.00px, 0)');
    // The first one was at the top, standing, and its new place is 80px down.
    expect(cards[0].element.style.transform).toBe('translate3d(0, -80.00px, 0)');

    jest.runAllTimers();
    expect(stage).not.toHaveAttribute('data-moving');
    cards.forEach(({ element, card, sheen }) => {
      expect(element.style.transform).toBe('');
      expect(card.style.transform).toBe('');
      expect(sheen.style.transform).toBe('');
    });
    expect(stage.style.height).toBe('');
    expect(stage.style.marginBottom).toBe('');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('continues from the frame it is on when the pose changes in mid flight', () => {
    const { cards, raise } = setup();
    raise(1);
    frames(6);
    const read = () => Number(/, (-?[\d.]+)px/.exec(cards[2].element.style.transform)![1]);
    const before = cards[2].element.offsetTop + read();
    raise(2);
    expect(cards[2].element.offsetTop + read()).toBeCloseTo(before, 1);
    jest.runAllTimers();
    expect(cards[2].element.style.transform).toBe('');
  });

  it('gives the page every height in between, never past the end', () => {
    const { stage, raise } = setup();
    raise(0);
    const heights: number[] = [];
    while (stage.hasAttribute('data-moving') && heights.length < 400) {
      if (stage.style.marginBottom) {
        heights.push(300 + parseFloat(stage.style.marginBottom));
      }
      frames(1);
    }
    expect(heights[0]).toBe(312);
    heights.forEach((height, i) => {
      expect(height).toBeGreaterThanOrEqual(300);
      expect(height).toBeLessThanOrEqual(heights[i - 1] ?? 312);
    });
  });

  it('snaps when only a size changes, and does nothing when nothing does', () => {
    const { engine, stage, size, root } = setup();
    const read = jest.spyOn(window, 'getComputedStyle');
    engine.sync('stack', 'a');
    expect(read).not.toHaveBeenCalled();
    size(root, { offsetHeight: 500 });
    engine.sync('stack', 'b');
    expect(read).toHaveBeenCalled();
    expect(stage).not.toHaveAttribute('data-moving');
    read.mockRestore();
  });

  it('falls from where the pointer had raised the pile', () => {
    const angle = (hovered: boolean) => {
      const { engine, cards, raise } = setup();
      raise(1);
      jest.runAllTimers();
      const pile = document.createElement('button');
      Object.assign(pile, { matches: () => hovered });
      engine.remember(pile);
      raise(2);
      return Number(/rotateX\((-?[\d.]+)deg\)/.exec(cards[0].element.style.transform)![1]);
    };
    expect(angle(false) - angle(true)).toBeCloseTo(5, 2);
  });

  it('rocks the card once as it comes out', () => {
    const { cards, raise } = setup();
    raise(1);
    frames(6);
    expect(cards[1].card.style.transform).toMatch(/rotateX\(-?[1-9]/);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toBe('');
  });

  it('lies flat with a peek of zero', () => {
    const { stage, cards, raise } = setup();
    stage.style.setProperty('--wallet-peek', '0px');
    raise(1);
    let last = '';
    while (cards[0].element.style.transform) {
      last = cards[0].element.style.transform;
      frames(1);
    }
    expect(last).toMatch(/rotateX\((89\.[5-9]|90\.[0-5])/);
  });

  it('knows a pile whose peek the browser gives back as a formula', () => {
    const { stage, cards, raise } = setup();
    stage.style.setProperty('--wallet-peek', 'calc(3.5rem * 1)'); // in a shadow root
    raise(1);
    frames(10);
    expect(cards[0].element.style.transform).toMatch(/rotateX\(\d/);
  });

  it('puts a new card in its place at once', () => {
    const { engine, stage, size } = setup();
    const element = document.createElement('div');
    size(element, { offsetTop: 168, offsetHeight: 200 });
    stage.append(element);
    engine.register(element, [document.createElement('div')], { current: null });
    engine.sync('stack of four', 'a');
    expect(element.style.transform).toBe('translate3d(0, 0.00px, 0)');
    jest.runAllTimers();
    expect(element.style.transform).toBe('');
  });

  it('tilts the card that is out towards the pointer, holds it there and lets it go', () => {
    const { engine, cards, raise } = setup();
    engine.tilt(1, 1);
    expect(jest.getTimerCount()).toBe(0); // nothing is out
    raise(1);
    jest.runAllTimers();

    engine.tilt(1, -1);
    jest.runAllTimers();
    const [, x, y] = /rotateX\((-?[\d.]+)deg\) rotateY\((-?[\d.]+)deg\)/
      .exec(cards[1].card.style.transform)!
      .map(Number);
    expect(x).toBeCloseTo(9, 1);
    expect(y).toBeCloseTo(9, 1);
    expect(cards[1].sheen.style.transform).toMatch(/^translate3d/);
    expect(cards[1].shadow.style.transform).toBe(cards[1].card.style.transform);
    expect(cards[0].card.style.transform).toBe('');
    expect(cards[0].shadow.style.transform).toBe('');

    engine.tilt(0, 0);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toBe('');
    expect(cards[1].shadow.style.transform).toBe('');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('moves nothing with reduced motion', () => {
    preferReducedMotion(true);
    const { engine, stage, cards, raise } = setup();
    raise(1);
    engine.tilt(1, 1);
    expect(stage).not.toHaveAttribute('data-moving');
    expect(cards[1].element.style.transform).toBe('');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('stops where it goes when reduced motion is turned on in mid flight', () => {
    const prefer = preferReducedMotion(false);
    const { stage, cards, raise } = setup();
    raise(1);
    frames(3);
    prefer(true);
    expect(stage).not.toHaveAttribute('data-moving');
    expect(cards[1].element.style.transform).toBe('');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('stops when it is detached in mid flight', () => {
    const { detach, stage, raise } = setup();
    raise(1);
    frames(3);
    detach();
    expect(jest.getTimerCount()).toBe(0);
    expect(stage).not.toHaveAttribute('data-moving');
    expect(stage.style.marginBottom).toBe('');
  });
});

describe('the page that follows', () => {
  it.each([
    ['smooth', false],
    ['instant', true],
  ])('goes to the resting place of the card, %s', (behavior, reduced) => {
    preferReducedMotion(reduced);
    const { engine, cards, raise } = setup();
    const transforms: string[] = [];
    const scroll = jest.fn();
    cards.forEach(({ element }) => {
      element.scrollIntoView = (options) => {
        transforms.push(element.style.transform);
        scroll(
          cards.findIndex((card) => card.element === element),
          options
        );
      };
    });
    raise(1);
    expect(scroll).not.toHaveBeenCalled();
    raise(2, true);
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll).toHaveBeenCalledWith(2, { block: 'nearest', inline: 'nearest', behavior });
    expect(transforms).toEqual(['']);

    // Back to the stack: the card that was out.
    cards.forEach(({ element }) => element.removeAttribute('data-out'));
    engine.sync('stack', 'a', true);
    expect(scroll).toHaveBeenLastCalledWith(2, expect.anything());
  });
});

it.each([
  ['above', -400],
  ['below', 800],
])('takes its new height in one step %s the screen', (_name, top) => {
  const { root, stage, cards, raise } = setup();
  root.getBoundingClientRect = () => ({ top, bottom: top + 312 }) as DOMRect;
  raise(1);
  expect(stage).toHaveAttribute('data-moving');
  expect(cards[1].element.style.transform).not.toBe('');
  expect(stage.style.marginBottom).toBe('');
});

describe('sizes that change', () => {
  let resize: () => void;
  const watched = new Set<Element>();

  beforeEach(() => {
    watched.clear();
    window.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        resize = () => callback([], this as unknown as ResizeObserver);
      }
      observe = (element: Element) => void watched.add(element);
      unobserve = (element: Element) => void watched.delete(element);
      disconnect = () => watched.clear();
    } as unknown as typeof ResizeObserver;
  });
  afterEach(() => {
    delete (window as any).ResizeObserver;
  });

  function withDetails() {
    const view = setup();
    const details = document.createElement('div');
    const child = document.createElement('div');
    details.append(child);
    details.toggleAttribute('data-active', true);
    view.stage.append(details);
    view.size(details, { scrollHeight: 60 });
    view.size(child, { offsetTop: 0, offsetHeight: 60 });
    const unregister = view.engine.registerDetails(details);
    /**
     * What the details hold, and all that is around them, are this much taller. A box that is held
     * at a height has a `scrollHeight` that is never less.
     */
    const grow = (by: number) => {
      view.size(details, { scrollHeight: 60 + Math.max(by, 0) });
      view.size(child, { offsetHeight: 60 + by });
      view.size(view.root, { offsetHeight: 300 + by });
      view.size(view.stage, { offsetHeight: 300 + by });
    };
    return { ...view, details, unregister, grow };
  }

  it('leaves details that grow at rest to the style sheet, and starts from there', () => {
    const { stage, raise, grow, details, unregister } = withDetails();
    expect(watched).toContain(details);
    raise(1);
    jest.runAllTimers();
    grow(100);
    resize();
    expect(stage).not.toHaveAttribute('data-moving');
    expect(jest.getTimerCount()).toBe(0);
    raise(2); // 300px again, from 400
    expect(stage.style.marginBottom).toBe('100.00px');
    unregister();
    expect(watched).not.toContain(details);
  });

  it.each([
    ['grow', 100, 'element'],
    ['shrink', -40, 'element'],
    ['hold a text that grows', 100, 'text'],
    ['end in an SVG and grow', 100, 'svg'],
  ])('keeps its distance from places that move when they %s in mid flight', (_name, by, last) => {
    const still = withDetails();
    const { stage, cards, raise, grow, size, details } = withDetails();
    if (last !== 'element') {
      const svg = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      [still.details, details].forEach((element) =>
        element.replaceChildren(last === 'svg' ? svg() : last)
      );
    }
    [still.raise, raise].forEach((run) => run(1));
    frames(3);
    expect(stage.style.height).toBe('300px');
    grow(by); // the stage is held, so only what the details hold tells
    size(cards[2].element, { offsetTop: 80 + by });
    frames(1);
    expect(stage.style.height).toBe(`${300 + by}px`);
    expect(stage.style.marginBottom).toBe(still.stage.style.marginBottom);
    expect(cards[2].element.style.transform).toBe(still.cards[2].element.style.transform);
    jest.runAllTimers();
    expect(stage).not.toHaveAttribute('data-moving');
  });

  it('sets nothing from the observer in mid flight, which would loop it', () => {
    const { cards, raise, size } = withDetails();
    raise(1);
    frames(3);
    size(cards[0].element, { offsetHeight: 180 });
    resize();
    const height = () => cards[0].element.style.getPropertyValue('--wallet-item-height');
    expect(height()).toBe('200px');
    frames(1);
    expect(height()).toBe('180px');
  });

  it('watches what was there before it was attached', () => {
    const { stage, engine, cards, details, detach, root } = withDetails();
    detach();
    expect(watched.size).toBe(0);
    engine.attach(root, stage);
    [stage, details, ...cards.map(({ element }) => element)].forEach((element) =>
      expect(watched).toContain(element)
    );
  });

  it('holds the stage at the height the browser gave it, not at a rounded one', () => {
    const { stage, raise } = withDetails();
    const sheet = document.createElement('style');
    stage.className = 'stage';
    sheet.textContent = '.stage { height: 300.4px }';
    document.body.append(sheet);
    raise(1);
    expect(stage.style.height).toBe('300.4px');
  });

  it('reads the cards again when they change size', () => {
    const { cards, raise, size } = withDetails();
    raise(1);
    jest.runAllTimers();
    size(cards[1].element, { offsetHeight: 180 });
    resize();
    expect(cards[1].element.style.getPropertyValue('--wallet-item-height')).toBe('180px');
  });
});

describe('device orientation', () => {
  const turn = (beta: number | null, gamma: number | null) =>
    window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));

  afterEach(() => {
    delete (window as any).DeviceOrientationEvent;
  });

  it('listens only while a card is out and the prop is on', () => {
    const { engine, cards, raise } = setup();
    engine.setGyroscope(true);
    raise(1);
    jest.runAllTimers();
    turn(null, null); // a desktop
    turn(45, 10); // how the phone is held: that is flat
    jest.runAllTimers();
    turn(45, 10.1);
    expect(jest.getTimerCount()).toBe(0); // a hand that shakes
    turn(45, 35);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toContain('rotateY(9.0');

    engine.setGyroscope(false);
    turn(45, -25);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('takes the way the phone is held after a turn of the screen as flat', () => {
    const { engine, cards, raise, detach } = setup();
    engine.setGyroscope(true);
    raise(1);
    jest.runAllTimers();
    turn(45, 0);
    turn(45, 25);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toContain('rotateY(9.0');
    Object.defineProperty(window.screen, 'orientation', {
      configurable: true,
      value: { angle: 90 },
    });
    turn(5, -50);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toBe('');
    delete (window.screen as any).orientation;
    detach();
  });

  it('does not listen with reduced motion', () => {
    preferReducedMotion(true);
    const listen = jest.spyOn(window, 'addEventListener');
    const { engine, raise } = setup();
    engine.setGyroscope(true);
    raise(1);
    expect(listen).not.toHaveBeenCalledWith('deviceorientation', expect.anything());
    listen.mockRestore();
  });

  it('asks iOS once, from a press, and takes a no', async () => {
    const requestPermission = jest.fn().mockResolvedValue('denied');
    (window as any).DeviceOrientationEvent = { requestPermission };
    const { engine, raise } = setup();
    engine.askGyroscope();
    expect(requestPermission).not.toHaveBeenCalled(); // the prop is off
    engine.setGyroscope(true);
    engine.askGyroscope();
    engine.askGyroscope();
    raise(1);
    await Promise.resolve();
    await Promise.resolve();
    engine.askGyroscope();
    expect(requestPermission).toHaveBeenCalledTimes(1);
    jest.runAllTimers();
    turn(45, 0);
    turn(45, 25);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('listens once iOS says yes, and may ask again after a refusal of the call itself', async () => {
    const requestPermission = jest
      .fn()
      .mockRejectedValueOnce(new Error('not a gesture'))
      .mockResolvedValue('granted');
    (window as any).DeviceOrientationEvent = { requestPermission };
    const { engine, cards, raise } = setup();
    engine.setGyroscope(true);
    engine.askGyroscope();
    await Promise.resolve();
    await Promise.resolve();
    engine.askGyroscope();
    expect(requestPermission).toHaveBeenCalledTimes(2);
    raise(1);
    await Promise.resolve();
    await Promise.resolve();
    jest.runAllTimers();
    turn(0, 0);
    turn(0, 25);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toContain('rotateY(9.0');
  });
});
