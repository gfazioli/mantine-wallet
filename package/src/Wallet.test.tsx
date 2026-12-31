import { MantineProvider, Modal, Select } from '@mantine/core';
import { act, fireEvent, render as testingRender, screen } from '@testing-library/react';
import React, { createRef, StrictMode, useState } from 'react';
import { createPortal } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import { useWallet, Wallet, type WalletController, type WalletProps } from './index';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// jest-axe has no types of its own
// oxlint-disable-next-line typescript/no-require-imports
const { axe } = require('jest-axe') as {
  axe: (html: Element) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }>;
};

// jsdom has no PointerEvent, and without it a pointer has no coordinates
window.PointerEvent ??= class extends MouseEvent {} as unknown as typeof PointerEvent;

const ui = (node: React.ReactNode) => <MantineProvider env="test">{node}</MantineProvider>;
const render = (node: React.ReactNode) => {
  const view = testingRender(ui(node));
  return { ...view, update: (next: React.ReactNode) => view.rerender(ui(next)) };
};

const NAMES = ['a', 'b', 'c', 'd'];
const cards = (names = NAMES, disabled: string[] = []) =>
  names.map((name) => (
    <Wallet.Card
      key={name}
      value={name}
      label={`Card ${name}`}
      color="blue"
      disabled={disabled.includes(name)}
    >
      <button type="button">Inside {name}</button>
      <p>Text {name}</p>
    </Wallet.Card>
  ));

/** Every control of the wallet, in the order of the cards. */
const controls = () => [...document.querySelectorAll<HTMLElement>('.mantine-Wallet-control')];
const control = (name: string) =>
  document.querySelector<HTMLElement>(`.mantine-Wallet-control[aria-label="Card ${name}"]`)!;
const item = (name: string) => control(name).closest<HTMLElement>('.mantine-Wallet-item')!;
const pile = () => document.querySelector<HTMLElement>('.mantine-Wallet-pile');
const stage = () => document.querySelector<HTMLElement>('.mantine-Wallet-stage')!;
const out = () =>
  document
    .querySelector('.mantine-Wallet-item[data-out] .mantine-Wallet-control')
    ?.getAttribute('aria-label')
    ?.replace('Card ', '') ?? null;
const detailsOf = (text: string) =>
  screen.getByText(text).closest<HTMLElement>('.mantine-Wallet-details')!;
const settle = () => act(() => void jest.advanceTimersByTime(4000));
const key = (name: string, init = {}) =>
  fireEvent.keyDown(document.activeElement!, { key: name, ...init });

beforeEach(() => void jest.useFakeTimers());
afterEach(() => {
  settle();
  jest.useRealTimers();
});

describe('what is on the page', () => {
  it('is a named group of disclosure buttons', () => {
    render(<Wallet ariaLabel="My cards">{cards()}</Wallet>);
    expect(screen.getByRole('group', { name: 'My cards' })).toBeInTheDocument();
    expect(controls().map((el) => el.getAttribute('aria-label'))).toEqual(
      NAMES.map((name) => `Card ${name}`)
    );
    controls().forEach((el) => expect(el).toHaveAttribute('aria-expanded', 'false'));
    expect(stage()).toHaveAttribute('data-view', 'stack');
    expect(pile()).toBeNull();
  });

  it('forwards refs, attributes and styles', () => {
    const root = createRef<HTMLDivElement>();
    const card = createRef<HTMLDivElement>();
    const details = createRef<HTMLDivElement>();
    render(
      <Wallet ref={root} data-root className="mine" mah={500} classNames={{ item: 'every' }}>
        <Wallet.Card
          ref={card}
          value="a"
          label="A"
          data-card
          className="one"
          classNames={{ face: 'face' }}
          styles={{ content: { opacity: 0.5 } }}
        />
        <Wallet.Details ref={details} data-details id="panel" />
      </Wallet>
    );
    expect(root.current).toHaveAttribute('data-root');
    expect(root.current).toHaveClass('mine', 'mantine-Wallet-root');
    expect(root.current).toHaveStyle({ maxHeight: 'calc(31.25rem * var(--mantine-scale))' });
    expect(card.current).toHaveAttribute('data-card');
    expect(card.current).toHaveClass('one', 'every', 'mantine-Wallet-item');
    expect(card.current!.querySelector('.face')).toBeInTheDocument();
    expect(card.current!.querySelector('.mantine-Wallet-content')).toHaveStyle({ opacity: 0.5 });
    expect(details.current).toHaveAttribute('id', 'panel');
  });

  it('writes the space, the radius and the shadow of the theme', () => {
    render(
      <Wallet gap="xl" radius="md" shadow="lg" data-testid="root">
        {cards()}
      </Wallet>
    );
    const { style } = screen.getByTestId('root');
    expect(style.getPropertyValue('--wallet-gap')).toBe('var(--mantine-spacing-xl)');
    expect(style.getPropertyValue('--wallet-radius')).toBe('var(--mantine-radius-md)');
    expect(style.getPropertyValue('--wallet-shadow')).toBe('var(--mantine-shadow-lg)');
  });

  it('writes the responsive props in media queries, and nothing else', () => {
    const { container } = render(
      <Wallet cardWidth={{ base: 240, md: 400 }} ratio={{ md: 1 }} peek="4rem">
        {cards()}
      </Wallet>
    );
    const css = [...container.querySelectorAll('style')].map((el) => el.innerHTML).join('');
    expect(css).toMatch(/--wallet-card-width:\s*calc\(15rem/);
    expect(css).toMatch(/@media[^{]*min-width[^{]*\{[^}]*--wallet-card-width:\s*calc\(25rem/);
    expect(css).toMatch(/--wallet-ratio:\s*1\.586/); // no base: the default
    expect(css).toMatch(/--wallet-peek:\s*4rem|--wallet-peek:\s*calc\(4rem/);
  });

  it('gives a card the tone its color asks for', () => {
    const tones = (props: Partial<WalletProps>) => (
      <Wallet {...props}>
        <Wallet.Card value="a" label="Card a" color="yellow.5" />
        <Wallet.Card value="b" label="Card b" color="#123456" />
        <Wallet.Card value="c" label="Card c" />
      </Wallet>
    );
    const read = () => ['a', 'b', 'c'].map((name) => item(name).getAttribute('data-tone'));
    const { update } = render(tones({}));
    expect(read()).toEqual(['light', 'dark', null]);
    update(tones({ autoContrast: false }));
    expect(read()).toEqual(['dark', 'dark', null]);
  });

  it('cuts a pass as its props say', () => {
    render(
      <Wallet>
        <Wallet.Pass value="a" label="Card a" stub="Stub" stubSize={120} perforation="holes" />
        <Wallet.Pass value="b" label="Card b" notch={false} perforation={false} />
        <Wallet.Pass value="c" label="Card c" notch={16} />
      </Wallet>
    );
    expect(item('a')).toHaveAttribute('data-perforation', 'holes');
    expect(item('a')).toHaveAttribute('data-notch');
    expect(item('a').style.getPropertyValue('--wallet-stub-size')).toContain('7.5rem');
    expect(screen.getByText('Stub')).toHaveClass('mantine-Wallet-stub');
    expect(item('b')).not.toHaveAttribute('data-perforation');
    expect(item('b')).not.toHaveAttribute('data-notch');
    // A tear line by default, also with nothing below it.
    expect(item('c')).toHaveAttribute('data-perforation', 'dashed');
    expect(item('c').style.getPropertyValue('--wallet-notch')).toContain('1rem');
    expect(document.querySelectorAll('.mantine-Wallet-stub')).toHaveLength(3);
  });

  it('renders no sheen without `withSheen`', () => {
    const { update } = render(<Wallet defaultValue="a">{cards()}</Wallet>);
    expect(document.querySelectorAll('.mantine-Wallet-sheen')).toHaveLength(4);
    update(
      <Wallet defaultValue="a" withSheen={false}>
        {cards()}
      </Wallet>
    );
    expect(document.querySelectorAll('.mantine-Wallet-sheen')).toHaveLength(0);
  });
});

describe('picking a card', () => {
  it('takes it out, and puts the others in the pile', () => {
    const onChange = jest.fn();
    render(<Wallet onChange={onChange}>{cards()}</Wallet>);
    fireEvent.click(control('b'));
    expect(onChange.mock.calls).toEqual([['b']]);
    expect(out()).toBe('b');
    expect(control('b')).toHaveAttribute('aria-expanded', 'true');
    expect(control('b')).toHaveFocus();
    expect(
      ['a', 'c', 'd'].map((name) => item(name).style.getPropertyValue('--wallet-rank'))
    ).toEqual(['0', '1', '2']);
    expect(pile()).toHaveAttribute('aria-label', 'Show all 4 cards');
  });

  it('works from any point of the card', () => {
    render(<Wallet>{cards()}</Wallet>);
    fireEvent.click(item('c'));
    expect(out()).toBe('c');
    fireEvent.click(item('c'));
    expect(out()).toBeNull();
  });

  it('puts the card back from the pile, with the focus on it', () => {
    const onChange = jest.fn();
    render(
      <Wallet defaultValue="b" onChange={onChange} getPileLabel={(count) => `Tutte e ${count}`}>
        {cards()}
      </Wallet>
    );
    expect(pile()).toHaveAttribute('aria-label', 'Tutte e 4');
    pile()!.focus();
    fireEvent.click(pile()!);
    expect(onChange.mock.calls).toEqual([[null]]);
    expect(out()).toBeNull();
    expect(control('b')).toHaveFocus();
  });

  it('leaves what a card holds to the card', () => {
    const onChange = jest.fn();
    render(
      <Wallet defaultValue="a" onChange={onChange}>
        {cards()}
      </Wallet>
    );
    fireEvent.click(screen.getByText('Inside a'));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Text a'));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('does not take the click that ends a selection', () => {
    const onChange = jest.fn();
    render(
      <Wallet defaultValue="a" onChange={onChange}>
        {cards()}
      </Wallet>
    );
    const text = screen.getByText('Text a');
    window.getSelection()!.selectAllChildren(text);
    fireEvent.click(text);
    expect(onChange).not.toHaveBeenCalled();
    window.getSelection()!.removeAllRanges();
    fireEvent.click(text);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('ignores a portal opened from a card, and a click its owner prevented', () => {
    const onChange = jest.fn();
    render(
      <Wallet defaultValue="a" onChange={onChange}>
        <Wallet.Card value="a" label="Card a">
          {createPortal(<p>Elsewhere</p>, document.body)}
        </Wallet.Card>
        <Wallet.Card value="b" label="Card b" onClick={(event) => event.preventDefault()} />
      </Wallet>
    );
    fireEvent.click(screen.getByText('Elsewhere'));
    fireEvent.click(item('b'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('hides from the keyboard what is not out', () => {
    render(<Wallet defaultValue="a">{cards()}</Wallet>);
    const content = (name: string) => item(name).querySelector('.mantine-Wallet-content');
    expect(content('a')).not.toHaveAttribute('inert');
    expect(content('b')).toHaveAttribute('inert');
  });

  it('does nothing on a disabled card', () => {
    const onChange = jest.fn();
    render(<Wallet onChange={onChange}>{cards(NAMES, ['b'])}</Wallet>);
    fireEvent.click(control('b'));
    expect(onChange).not.toHaveBeenCalled();
    expect(control('b')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not move a wallet whose owner refuses', () => {
    const onChange = jest.fn();
    const { update } = render(
      <Wallet value="a" onChange={onChange}>
        {cards()}
      </Wallet>
    );
    fireEvent.click(control('c'));
    expect(onChange).toHaveBeenCalledWith('c');
    expect(out()).toBe('a');
    update(<Wallet value={null}>{cards()}</Wallet>);
    expect(out()).toBeNull();
  });
});

describe('keyboard', () => {
  it('is one tab stop', () => {
    render(<Wallet>{cards(NAMES, ['a'])}</Wallet>);
    const stops = () =>
      controls()
        .filter((el) => el.tabIndex === 0)
        .map((el) => el.getAttribute('aria-label'));
    expect(stops()).toEqual(['Card b']);
    act(() => control('d').focus());
    expect(stops()).toEqual(['Card d']);
    act(() => control('d').blur());
    fireEvent.click(item('c').querySelector('.mantine-Wallet-face')!);
    act(() => control('b').focus());
    expect(stops()).toEqual(['Card c']); // the one that is out, wherever the focus was last
  });

  it('moves the focus in the stack, and picks nothing', () => {
    const onChange = jest.fn();
    render(<Wallet onChange={onChange}>{cards(NAMES, ['c'])}</Wallet>);
    act(() => control('a').focus());
    const path = ['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowLeft'];
    const seen = path.map((name) => {
      key(name);
      return document.activeElement!.getAttribute('aria-label')!.replace('Card ', '');
    });
    expect(seen).toEqual(['b', 'd', 'a', 'd', 'a', 'd', 'b']);
    key('ArrowDown', { metaKey: true });
    expect(control('b')).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('changes the card that is out', () => {
    const onChange = jest.fn();
    render(
      <Wallet defaultValue="a" onChange={onChange}>
        {cards()}
      </Wallet>
    );
    act(() => control('a').focus());
    key('ArrowDown');
    key('End');
    key('ArrowRight');
    expect(onChange.mock.calls).toEqual([['b'], ['d'], ['a']]);
    expect(control('a')).toHaveFocus();
  });

  it('swaps Left and Right from right to left', () => {
    render(
      <div style={{ direction: 'rtl' }}>
        <Wallet style={{ direction: 'rtl' }}>{cards()}</Wallet>
      </div>
    );
    controls().forEach((el) => (el.style.direction = 'rtl'));
    act(() => control('b').focus());
    key('ArrowRight');
    expect(control('a')).toHaveFocus();
    key('ArrowLeft');
    expect(control('b')).toHaveFocus();
    key('ArrowDown');
    expect(control('c')).toHaveFocus();
  });

  it('leaves the arrows to what a card holds', () => {
    render(<Wallet defaultValue="a">{cards()}</Wallet>);
    act(() => screen.getByText('Inside a').focus());
    key('ArrowDown');
    expect(out()).toBe('a');
  });
});

describe('Escape', () => {
  it('puts the card back from inside it, and passes on when nothing is out', () => {
    const parent = jest.fn();
    render(
      <div role="presentation" onKeyDown={(event) => parent(event.defaultPrevented)}>
        <Wallet defaultValue="a">{cards()}</Wallet>
      </div>
    );
    act(() => screen.getByText('Inside a').focus());
    key('Escape');
    expect(out()).toBeNull();
    expect(control('a')).toHaveFocus();
    key('Escape');
    expect(parent.mock.calls).toEqual([[true], [false]]);
  });

  it('is not the wallet’s while someone composes a character', () => {
    render(<Wallet defaultValue="a">{cards()}</Wallet>);
    act(() => control('a').focus());
    key('Escape', { isComposing: true });
    expect(out()).toBe('a');
  });

  it('closes one layer at a time in a Modal', () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} transitionProps={{ duration: 0 }}>
        <Wallet defaultValue="a">{cards()}</Wallet>
      </Modal>
    );
    settle();
    act(() => control('a').focus());
    key('Escape');
    expect(out()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    key('Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes a dropdown first', () => {
    render(
      <Wallet defaultValue="a">
        <Wallet.Card value="a" label="Card a">
          <Select
            aria-label="Currency"
            data={['EUR', 'USD']}
            comboboxProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
          />
        </Wallet.Card>
        <Wallet.Card value="b" label="Card b" />
      </Wallet>
    );
    const input = document.querySelector<HTMLInputElement>('input[aria-label="Currency"]')!;
    act(() => input.focus());
    fireEvent.click(input);
    settle();
    expect(input).toHaveAttribute('aria-expanded', 'true');
    key('Escape');
    settle();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(out()).toBe('a');
    key('Escape');
    expect(out()).toBeNull();
  });
});

describe('allowDeselect={false}', () => {
  const pay = (props: Partial<WalletProps> = {}) => (
    <Wallet allowDeselect={false} defaultValue="b" {...props}>
      {cards()}
    </Wallet>
  );

  it('is a group of radios', () => {
    render(pay());
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(controls().map((el) => el.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ]);
    expect(control('b')).not.toHaveAttribute('aria-expanded');
  });

  it('shows the stack and keeps the choice, marked', () => {
    const onChange = jest.fn();
    render(pay({ onChange }));
    fireEvent.click(pile()!);
    expect(out()).toBeNull();
    expect(control('b')).toHaveAttribute('aria-checked', 'true');
    expect(item('b')).toHaveAttribute('data-chosen');
    expect(item('b').querySelector('.mantine-Wallet-check')).toBeInTheDocument();
    fireEvent.click(control('b'));
    expect(out()).toBe('b');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(pile()!);
    fireEvent.click(control('d'));
    expect(out()).toBe('d');
    expect(onChange.mock.calls).toEqual([['d']]);
  });

  it('starts from the stack with `defaultView`', () => {
    render(pay({ defaultView: 'stack' }));
    expect(out()).toBeNull();
    expect(item('b')).toHaveAttribute('data-chosen');
  });

  it('chooses with the arrows, as radios do, and stays in the stack', () => {
    const onChange = jest.fn();
    render(pay({ defaultView: 'stack', onChange }));
    act(() => control('b').focus());
    key('ArrowDown');
    expect(onChange.mock.calls).toEqual([['c']]);
    expect(out()).toBeNull();
    expect(control('c')).toHaveFocus();
  });

  it('never raises the wrong card when its owner refuses', () => {
    render(pay({ value: 'b', defaultValue: undefined, defaultView: 'stack', onChange: () => {} }));
    fireEvent.click(control('d'));
    expect(out()).toBeNull();
  });
});

describe('form', () => {
  it('sends the choice, and nothing while nothing is chosen', () => {
    render(
      <form data-testid="form">
        <Wallet name="method">{cards()}</Wallet>
      </form>
    );
    const data = () => [...new FormData(screen.getByTestId<HTMLFormElement>('form')).entries()];
    expect(data()).toEqual([]);
    fireEvent.click(control('c'));
    expect(data()).toEqual([['method', 'c']]);
    fireEvent.click(control('c'));
    expect(data()).toEqual([]);
  });

  it('sends it with a form it is not in', () => {
    render(
      <>
        <form id="far" data-testid="form" />
        <Wallet name="method" form="far" defaultValue="b">
          {cards()}
        </Wallet>
      </>
    );
    const data = new FormData(screen.getByTestId<HTMLFormElement>('form'));
    expect(data.get('method')).toBe('b');
  });

  it('never submits it', () => {
    const onSubmit = jest.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Wallet>{cards()}</Wallet>
      </form>
    );
    fireEvent.click(control('a'));
    fireEvent.click(pile()!);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('Wallet.Details', () => {
  const details = (keepMounted?: boolean) => (
    <Wallet defaultValue="a">
      {cards()}
      <Wallet.Details value="a">Of a</Wallet.Details>
      <Wallet.Details value="b" keepMounted={keepMounted}>
        <input name="code" aria-label="Code" />
      </Wallet.Details>
      <Wallet.Details>Of all</Wallet.Details>
    </Wallet>
  );

  it('belong to the card that is out', () => {
    render(details());
    const own = detailsOf('Of a');
    expect(own).not.toHaveAttribute('inert');
    expect(own).toHaveAttribute('aria-labelledby', control('a').id);
    expect(detailsOf('Of all')).toHaveAttribute('inert'); // the card has its own
    expect(document.getElementById(control('a').getAttribute('aria-controls')!)).not.toBeNull();
    fireEvent.click(control('b'));
    expect(own).toHaveAttribute('inert');
    fireEvent.click(control('c'));
    const shared = detailsOf('Of all');
    expect(shared).not.toHaveAttribute('inert');
    expect(shared).toHaveAttribute('aria-labelledby', control('c').id);
    expect(control('c')).toHaveAttribute('aria-controls', shared.id);
    fireEvent.click(control('c'));
    expect(shared).toHaveAttribute('inert');
    expect(control('c')).not.toHaveAttribute('aria-controls');
  });

  it('leave the page with `keepMounted={false}`', () => {
    render(details(false));
    expect(document.querySelector('[name="code"]')).toBeNull();
    fireEvent.click(control('b'));
    expect(document.querySelector('[name="code"]')).not.toBeNull();
    fireEvent.click(control('b'));
    expect(document.querySelector('[name="code"]')).toBeNull();
  });

  const checkout = (props: Partial<WalletProps> = {}) => (
    <form data-testid="form">
      <Wallet name="method" allowDeselect={false} defaultValue="a" {...props}>
        {cards()}
        <Wallet.Details value="a" keepMounted={false}>
          <input name="code" aria-label="Code" required />
        </Wallet.Details>
      </Wallet>
    </form>
  );
  const field = () => document.querySelector<HTMLInputElement>('[name="code"]');

  it('keep the fields of the choice while the stack is shown', () => {
    render(checkout());
    fireEvent.change(field()!, { target: { value: '123' } });
    fireEvent.click(pile()!);
    expect(out()).toBeNull();
    expect(field()!.closest('.mantine-Wallet-details')).toHaveAttribute('inert');
    const data = new FormData(screen.getByTestId<HTMLFormElement>('form'));
    expect([...data.entries()].sort()).toEqual([
      ['code', '123'],
      ['method', 'a'],
    ]);
    fireEvent.click(control('b'));
    expect(field()).toBeNull();
  });

  it('come out with their card when a field in them stops the form', () => {
    Element.prototype.scrollIntoView = jest.fn();
    render(checkout({ defaultView: 'stack' }));
    expect(out()).toBeNull();
    act(() => void screen.getByTestId<HTMLFormElement>('form').checkValidity());
    expect(out()).toBe('a');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(field()!.closest('.mantine-Wallet-details')).not.toHaveAttribute('inert');
    act(() => void screen.getByTestId<HTMLFormElement>('form').checkValidity());
    expect(out()).toBe('a');
    delete (Element.prototype as any).scrollIntoView;
  });

  it.each(['the card', 'the details'])('count a field in %s, and only of the choice', (where) => {
    const onInvalidCapture = jest.fn();
    const required = <input aria-label="Required" required />;
    render(
      <form data-testid="form">
        <Wallet allowDeselect={false} defaultValue="a" defaultView="stack">
          {NAMES.map((name) => (
            <Wallet.Card
              key={name}
              value={name}
              label={`Card ${name}`}
              onInvalidCapture={onInvalidCapture}
            >
              {name === 'b' && where === 'the card' && required}
            </Wallet.Card>
          ))}
          <Wallet.Details value="b" onInvalidCapture={onInvalidCapture}>
            {where === 'the details' && required}
          </Wallet.Details>
        </Wallet>
      </form>
    );
    const check = () => act(() => void screen.getByTestId<HTMLFormElement>('form').checkValidity());
    check();
    expect(out()).toBeNull();
    act(() => control('a').focus());
    key('ArrowDown'); // chooses b, in the stack
    expect(out()).toBeNull();
    check();
    expect(out()).toBe('b');
    expect(onInvalidCapture).toHaveBeenCalledTimes(2);
  });
});

describe('the page', () => {
  const scroll = jest.fn();
  beforeEach(() => {
    scroll.mockClear();
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scroll(this.querySelector('.mantine-Wallet-control')!.getAttribute('aria-label'));
    };
  });
  afterEach(() => {
    delete (Element.prototype as any).scrollIntoView;
  });

  it('follows the card a hand picks, and the one a key puts back', () => {
    render(<Wallet>{cards()}</Wallet>);
    fireEvent.click(control('c'), { detail: 1 });
    expect(scroll).toHaveBeenLastCalledWith('Card c');
    key('ArrowDown');
    expect(scroll).toHaveBeenLastCalledWith('Card d');
    fireEvent.click(pile()!, { detail: 1 }); // the pointer: the reader looks at the stack
    expect(scroll).toHaveBeenCalledTimes(2);
    fireEvent.click(control('b'), { detail: 1 });
    key('Escape');
    fireEvent.click(control('b'), { detail: 0 });
    fireEvent.click(pile()!, { detail: 0 });
    expect(scroll).toHaveBeenCalledTimes(6);
    // The card itself puts back as the pile does.
    fireEvent.click(control('b'), { detail: 1 });
    fireEvent.click(control('b'), { detail: 1 });
    expect(scroll).toHaveBeenCalledTimes(7);
    fireEvent.click(control('b'), { detail: 1 });
    fireEvent.click(control('b'), { detail: 0 });
    expect(scroll).toHaveBeenCalledTimes(9);
  });

  it('waits for an owner that answers late, and forgets what came to nothing', () => {
    let set!: (value: string | null) => void;
    function Demo() {
      const [value, setValue] = useState<string | null>(null);
      set = setValue;
      return (
        <Wallet value={value} onChange={(next) => setTimeout(() => setValue(next), 50)}>
          {cards()}
        </Wallet>
      );
    }
    render(<Demo />);
    fireEvent.click(control('d'));
    expect(scroll).not.toHaveBeenCalled();
    settle();
    expect(out()).toBe('d');
    expect(scroll).toHaveBeenCalledTimes(1);

    key('End'); // it is out already
    act(() => set('a'));
    act(() => set('d'));
    expect(out()).toBe('d');
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it('forgets a hand that was refused', () => {
    let wallet!: WalletController;
    let refuse = true;
    function Demo() {
      const [value, setValue] = useState<string | null>(null);
      wallet = useWallet();
      return (
        <Wallet
          controller={wallet}
          value={value}
          onChange={(next) => (refuse ? undefined : setValue(next))}
        >
          {cards()}
        </Wallet>
      );
    }
    render(<Demo />);
    fireEvent.click(control('b'));
    refuse = false;
    act(() => wallet.select('b'));
    expect(out()).toBe('b');
    refuse = true;
    act(() => control('b').focus());
    key('Escape');
    refuse = false;
    fireEvent.click(pile()!, { detail: 1 });
    expect(out()).toBeNull();
    expect(scroll).not.toHaveBeenCalled();
  });

  it('stays where it is when nobody touched the wallet', () => {
    let wallet!: WalletController;
    function Demo({ value }: { value?: string }) {
      wallet = useWallet();
      return (
        <Wallet controller={wallet} value={value}>
          {cards()}
        </Wallet>
      );
    }
    const { update } = render(<Demo />);
    act(() => wallet.select('c'));
    expect(out()).toBe('c');
    act(() => wallet.next());
    act(() => wallet.previous());
    act(() => wallet.showStack());
    update(<Demo value="d" />);
    expect(out()).toBe('d');
    expect(scroll).not.toHaveBeenCalled();
  });

  it('follows the focus in the stack', () => {
    render(<Wallet>{cards()}</Wallet>);
    act(() => control('a').focus());
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    key('ArrowDown');
    expect(out()).toBeNull();
    expect(scroll.mock.calls).toEqual([['Card b']]);
    fireEvent.click(control('b'));
    key('ArrowDown');
    expect(scroll.mock.calls).toEqual([['Card b'], ['Card b'], ['Card c']]); // once for each
    focus.mock.calls.forEach((call) => expect(call).toEqual([{ preventScroll: true }]));
    focus.mockRestore();
  });
});

describe('cards that come and go', () => {
  it('goes back to the stack when the card that is out is removed', () => {
    const { update } = render(<Wallet defaultValue="b">{cards()}</Wallet>);
    update(<Wallet defaultValue="b">{cards(['a', 'c', 'd', 'e'])}</Wallet>);
    expect(out()).toBeNull();
    expect(stage()).toHaveAttribute('data-view', 'stack');
    fireEvent.click(control('e'));
    expect(out()).toBe('e');
    settle();
    expect(stage()).not.toHaveAttribute('data-moving');
  });

  it('reads fragments, conditions and wrappers', () => {
    const Own = (props: { value: string; label: string }) => <Wallet.Card {...props} color="red" />;
    render(
      <Wallet>
        <>
          {cards(['a'])}
          {false}
          <>{cards(['b'])}</>
        </>
        <Own value="own" label="Card own" />
      </Wallet>
    );
    expect(controls().map((el) => el.getAttribute('aria-label'))).toEqual([
      'Card a',
      'Card b',
      'Card own',
    ]);
    fireEvent.click(control('own'));
    expect(out()).toBe('own');
  });

  it('says what is wrong with a card it cannot read', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Hidden = () => <Wallet.Card value="a" label="Card a" />;
    render(
      <Wallet>
        <Hidden />
      </Wallet>
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"Card a" is not in the wallet'));
    error.mockRestore();
  });

  it('says when a wrapper disables a card behind the wallet’s back', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Own = (props: { value: string; label: string }) => <Wallet.Card {...props} disabled />;
    render(
      <Wallet>
        <Own value="a" label="Card a" />
      </Wallet>
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining('set disabled on the child'));
    error.mockRestore();
  });

  it('shows one card without a pile', () => {
    render(<Wallet defaultValue="a">{cards(['a'])}</Wallet>);
    expect(pile()).toBeNull();
    expect(stage()).toHaveAttribute('data-single');
    fireEvent.click(item('a'));
    expect(out()).toBeNull();
  });

  it('returns the focus from content that leaves the screen', () => {
    function Page() {
      const [value, setValue] = useState<string | null>('a');
      return (
        <>
          <button type="button" onClick={() => setValue(value === 'a' ? 'c' : 'd')}>
            Outside
          </button>
          <Wallet value={value}>{cards()}</Wallet>
        </>
      );
    }
    render(<Page />);
    act(() => screen.getByText('Inside a').focus());
    fireEvent.click(screen.getByText('Outside')); // jsdom does not move the focus
    expect(out()).toBe('c');
    expect(control('a')).toHaveFocus();

    act(() => screen.getByText('Outside').focus());
    fireEvent.click(screen.getByText('Outside'));
    expect(out()).toBe('d');
    expect(screen.getByText('Outside')).toHaveFocus();
  });

  it('gives the focus of a card that removes itself to another one', () => {
    const { update } = render(<Wallet defaultValue="b">{cards()}</Wallet>);
    act(() => screen.getByText('Inside b').focus());
    update(<Wallet defaultValue="b">{cards(['a', 'c'], ['a'])}</Wallet>);
    expect(control('c')).toHaveFocus(); // the tab stop: the first that is not disabled
  });
});

describe('useWallet', () => {
  it('drives the wallet, and stays the same object', () => {
    const seen = new Set<WalletController>();
    const onChange = jest.fn();
    let wallet!: WalletController;
    function Demo({ mounted = true }) {
      wallet = useWallet();
      seen.add(wallet);
      return mounted ? (
        <Wallet controller={wallet} onChange={onChange}>
          {cards(NAMES, ['b'])}
        </Wallet>
      ) : null;
    }
    const { update } = render(<Demo />);
    const run = (action: () => void) => {
      act(action);
      return [wallet.value, wallet.view];
    };
    expect(run(() => wallet.select('c'))).toEqual(['c', 'card']);
    expect(run(wallet.next)).toEqual(['d', 'card']);
    expect(run(wallet.next)).toEqual(['a', 'card']);
    expect(run(wallet.next)).toEqual(['c', 'card']);
    expect(run(wallet.previous)).toEqual(['a', 'card']);
    expect(run(wallet.showStack)).toEqual([null, 'stack']);
    expect(run(wallet.previous)).toEqual(['d', 'card']);
    expect(run(() => wallet.select('b'))).toEqual(['d', 'card']);
    expect(run(() => wallet.select('nothing'))).toEqual(['d', 'card']);
    onChange.mockClear();
    update(<Demo mounted={false} />);
    expect(() => wallet.next()).not.toThrow();
    expect(onChange).not.toHaveBeenCalled();
    expect([wallet.value, wallet.view]).toEqual([null, 'stack']);
    expect(seen.size).toBe(1);
  });
});

describe('axe', () => {
  it.each([
    ['the stack', {}],
    ['a card out', { defaultValue: 'a' }],
    ['a choice kept', { defaultValue: 'a', allowDeselect: false, defaultView: 'stack' as const }],
  ])('finds nothing wrong in %s', async (_name, props) => {
    const { container } = render(
      <Wallet {...props}>
        {cards(NAMES, ['d'])}
        <Wallet.Details value="a">Of a</Wallet.Details>
      </Wallet>
    );
    settle();
    jest.useRealTimers();
    const { violations } = await axe(container);
    expect(violations.map(({ id, nodes }) => [id, nodes[0].html])).toEqual([]);
    jest.useFakeTimers();
  });
});

describe('lifecycle', () => {
  it('leaves nothing running at rest', () => {
    render(<Wallet>{cards()}</Wallet>);
    settle();
    fireEvent.click(control('b'));
    expect(stage()).toHaveAttribute('data-moving');
    settle();
    expect(stage()).not.toHaveAttribute('data-moving');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('tilts both shadows with the card, or a gap opens between them', () => {
    render(<Wallet defaultValue="a">{cards()}</Wallet>);
    settle();
    item('a').getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 340, height: 214 }) as DOMRect;
    const tilts = () =>
      Array.from(
        item('a').querySelectorAll<HTMLElement>('.mantine-Wallet-card, .mantine-Wallet-shadow'),
        ({ style }) => style.transform
      );
    fireEvent.pointerMove(item('a'), { clientX: 300, clientY: 20 });
    act(() => void jest.advanceTimersByTime(200));
    expect(tilts()).toHaveLength(3);
    expect(tilts()[0]).toMatch(/rotateY\([1-9]/);
    expect(new Set(tilts()).size).toBe(1);
    fireEvent.pointerLeave(item('a'));
    settle();
    expect(tilts()).toEqual(['', '', '']);
  });

  it('still tilts after `withSheen` changed', () => {
    const { update } = render(<Wallet defaultValue="a">{cards()}</Wallet>);
    update(
      <Wallet defaultValue="a" withSheen={false}>
        {cards()}
      </Wallet>
    );
    settle();
    item('a').getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 340, height: 214 }) as DOMRect;
    fireEvent.pointerMove(item('a'), { clientX: 300, clientY: 20 });
    act(() => void jest.advanceTimersByTime(200));
    expect(item('a').querySelector<HTMLElement>('.mantine-Wallet-card')!.style.transform).toMatch(
      /rotateY/
    );
    fireEvent.pointerCancel(item('a')); // a finger that scrolls the page
    settle();
    expect(item('a').querySelector<HTMLElement>('.mantine-Wallet-card')!.style.transform).toBe('');
  });

  it('works in StrictMode', () => {
    render(
      <StrictMode>
        <Wallet>{cards()}</Wallet>
      </StrictMode>
    );
    fireEvent.click(control('a'));
    settle();
    fireEvent.click(pile()!);
    settle();
    expect(out()).toBeNull();
    expect(stage()).not.toHaveAttribute('data-moving');
  });

  it('hydrates what the server sent', () => {
    // jsdom lacks what react-dom/server asks for when it loads, and renderToString does not use it
    const channel = { port1: {}, port2: { postMessage: () => {} } };
    Object.assign(globalThis, {
      MessageChannel: jest.fn(() => channel),
      TextEncoder: jest.requireActual('util').TextEncoder,
    });
    // oxlint-disable-next-line typescript/no-require-imports
    const { renderToString } = require('react-dom/server');
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const tree = ui(
      <Wallet defaultValue="b" name="card">
        {cards()}
        <Wallet.Details value="b">Of b</Wallet.Details>
      </Wallet>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(tree);
    document.body.append(container);
    expect(container.querySelector('[data-out] button')).toHaveAttribute('aria-label', 'Card b');
    let root!: ReturnType<typeof hydrateRoot>;
    act(() => {
      root = hydrateRoot(container, tree);
    });
    expect(error).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
    error.mockRestore();
  });

  it('keeps a card clear of a footer with its safe area, and of its offset before Mantine 9.9.1', () => {
    const css = readFileSync(join(__dirname, 'Wallet.module.css'), 'utf8');
    expect(css).toContain('var(--app-shell-footer-space, var(--app-shell-footer-offset, 0rem))');
  });

  it('never takes the hue out of a color', () => {
    // Chrome 159 loses the hue of a gray in a relative oklch, and the card turned brown.
    const css = readFileSync(join(__dirname, 'Wallet.module.css'), 'utf8');
    expect(css).toMatch(/oklab\(from var\(--wallet-color\)/);
    expect(css).not.toMatch(/(oklch|lch|hsl|hwb)\(\s*from/);
  });
});
