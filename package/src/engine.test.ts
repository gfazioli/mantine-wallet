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
    const sheen = document.createElement('div');
    element.style.setProperty('--wallet-index', String(index));
    size(element, { offsetTop: index * 56, offsetHeight: 200 });
    stage.append(element);
    const unregister = engine.register(element, card, { current: sheen });
    return { element, card, sheen, unregister };
  });
  const detach = engine.attach(root, stage);
  engine.sync('stack', 'a');

  /** The layout of the style sheet with this card out. */
  const raise = (out: number) => {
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
    engine.sync(`card ${out}`, 'a');
  };
  return { engine, root, stage, cards, raise, detach, size };
}

function preferReducedMotion(matches: boolean) {
  (window.matchMedia as jest.Mock).mockImplementation((media: string) => ({
    media,
    matches: matches && media.includes('reduced-motion'),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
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

  it('puts a new card in its place at once', () => {
    const { engine, stage, size } = setup();
    const element = document.createElement('div');
    size(element, { offsetTop: 168, offsetHeight: 200 });
    stage.append(element);
    engine.register(element, document.createElement('div'), { current: null });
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
    expect(cards[0].card.style.transform).toBe('');

    engine.tilt(0, 0);
    jest.runAllTimers();
    expect(cards[1].card.style.transform).toBe('');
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
