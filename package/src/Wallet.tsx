import {
  Box,
  createVarsResolver,
  factory,
  getRadius,
  getShadow,
  getSpacing,
  useProps,
  useRandomClassName,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type MantineRadius,
  type MantineShadow,
  type MantineSpacing,
  type StyleProp,
  type StylesApiProps,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef, useUncontrolled } from '@mantine/hooks';
import React, { Children, Fragment, isValidElement, useId, useMemo, useRef, useState } from 'react';
import { WalletEngine } from './engine';
import { WalletRemote, type WalletController, type WalletView } from './use-wallet';
import { WalletIndexContext, WalletProvider, type WalletEntry } from './Wallet.context';
import { WalletCard } from './WalletCard';
import { WalletDetails, type WalletDetailsStylesNames } from './WalletDetails';
import { WalletMediaVariables } from './WalletMediaVariables';
import { WalletPass, type WalletPassStylesNames } from './WalletPass';
import classes from './Wallet.module.css';

export type WalletStylesNames =
  | 'root'
  | 'stage'
  | WalletPassStylesNames
  | WalletDetailsStylesNames
  | 'pile';

export type WalletCssVariables = {
  root:
    | '--wallet-card-width'
    | '--wallet-ratio'
    | '--wallet-stack-offset'
    | '--wallet-pile-offset'
    | '--wallet-peek'
    | '--wallet-gap'
    | '--wallet-radius'
    | '--wallet-shadow';
};

export interface WalletBaseProps {
  /** Controlled value: the chosen card, or `null` for none */
  value?: string | null;

  /** Uncontrolled initial value, `null` by default */
  defaultValue?: string | null;

  /** Called when the choice changes, with `null` when the card goes back to the stack */
  onChange?: (value: string | null) => void;

  /** With `false` something is always chosen, as for a payment: the cards are radios, the pile shows the stack again and the choice stays, marked with a check. `true` by default */
  allowDeselect?: boolean;

  /** What a wallet with an initial value shows first, `'card'` by default. Used only with `allowDeselect={false}` */
  defaultView?: WalletView;

  /** Name of the hidden input that sends the value with a form. Nothing is sent while nothing is chosen */
  name?: string;

  /** Id of the form the hidden input belongs to */
  form?: string;

  /** Largest width of a card, which is never wider than its container, `340` by default */
  cardWidth?: StyleProp<number | string>;

  /** Width / height of a card, `1.586` by default, as a bank card. It sets the least height: a card grows with its content */
  ratio?: StyleProp<number>;

  /** In the stack: distance between the tops of two cards, the strip you read and press, `56` by default. In a fixed height the strips shrink to fit */
  stackOffset?: StyleProp<number | string>;

  /** In the pile: distance between the front edges of two cards, `8` by default. A pile is never thicker than 40px: with many cards they lie closer */
  pileOffset?: StyleProp<number | string>;

  /** In the pile: how tall a lying card is seen, `56` by default. Small is flat, large leans towards you */
  peek?: StyleProp<number | string>;

  /** Key of `theme.spacing` or any valid CSS value to set the space between the card and its details, `'md'` by default. The pile stands 1.5 times as far */
  gap?: MantineSpacing;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` of the cards, `'lg'` by default */
  radius?: MantineRadius;

  /** Key of `theme.shadows` or any valid CSS value to set `box-shadow` of the cards, `'md'` by default */
  shadow?: MantineShadow;

  /** Light that crosses the card that is out as it tilts, `true` by default */
  withSheen?: boolean;

  /** Black text on a light `color` and white text on a dark one, `true` by default. With `false` the text is always white, and the fill is dark enough for it */
  autoContrast?: boolean;

  /** The card that is out tilts with the device too, `false` by default. iOS asks for permission at the first card that is pressed */
  gyroscopeEnabled?: boolean;

  /** `aria-label` of the root element, `'Wallet'` by default */
  ariaLabel?: string;

  /** Name of the button that covers the pile, from the number of cards: use it to translate `Show all 5 cards` */
  getPileLabel?: (count: number) => string;

  /** Controller from `useWallet` */
  controller?: WalletController;

  /** `Wallet.Card`, `Wallet.Pass` and `Wallet.Details` */
  children?: React.ReactNode;
}

export interface WalletProps
  extends
    BoxProps,
    WalletBaseProps,
    StylesApiProps<WalletFactory>,
    ElementProps<'div', keyof WalletBaseProps> {}

export type WalletFactory = Factory<{
  props: WalletProps;
  ref: HTMLDivElement;
  stylesNames: WalletStylesNames;
  vars: WalletCssVariables;
  staticComponents: {
    Card: typeof WalletCard;
    Pass: typeof WalletPass;
    Details: typeof WalletDetails;
  };
}>;

const defaultProps = {
  allowDeselect: true,
  defaultView: 'card',
  cardWidth: 340,
  ratio: 1.586,
  stackOffset: 56,
  pileOffset: 8,
  peek: 56,
  gap: 'md',
  radius: 'lg',
  shadow: 'md',
  withSheen: true,
  autoContrast: true,
  gyroscopeEnabled: false,
  ariaLabel: 'Wallet',
  getPileLabel: (count) => `Show all ${count} cards`,
} satisfies Partial<WalletProps>;

const varsResolver = createVarsResolver<WalletFactory>((_theme, { gap, radius, shadow }) => ({
  // The other variables are responsive: WalletMediaVariables writes them in a style sheet.
  root: {
    '--wallet-gap': getSpacing(gap),
    '--wallet-radius': getRadius(radius),
    '--wallet-shadow': getShadow(shadow),
  } as Record<WalletCssVariables['root'], string>,
}));

/** Children with every fragment opened, at any depth, and a key that is unique among them. */
function flatten(children: React.ReactNode, prefix = ''): [key: string, node: React.ReactNode][] {
  return Children.toArray(children).flatMap((child, i) => {
    const key = `${prefix}${(isValidElement(child) && child.key) || i}`;
    return isValidElement<{ children?: React.ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children, `${key}/`)
      : [[key, child] as [string, React.ReactNode]];
  });
}

function readChildren(children: React.ReactNode) {
  const entries: WalletEntry[] = [];
  const cards: React.ReactNode[] = [];
  const rest: React.ReactNode[] = [];
  const detailed: string[] = [];
  flatten(children).forEach(([key, child]) => {
    // By its props and not by its type: a server component's child has a lazy type, and a wrapper
    // has its own. Details have a value and no label.
    const card = isValidElement<{ value?: string; label?: string; disabled?: boolean }>(child)
      ? child.props
      : null;
    if (card?.value === undefined || card.label === undefined) {
      rest.push(<Fragment key={key}>{child}</Fragment>);
      if (card?.value !== undefined) {
        detailed.push(card.value);
      }
      return;
    }
    cards.push(
      <WalletIndexContext.Provider key={key} value={entries.length}>
        {child}
      </WalletIndexContext.Provider>
    );
    entries.push({ value: card.value, disabled: Boolean(card.disabled) });
  });
  return { entries, cards, rest, detailed };
}

/** The first card that can be picked from `from`, by steps of `by` and round the end; -1 if none can. */
function stepFrom(entries: WalletEntry[], from: number, by: 1 | -1) {
  const count = entries.length;
  for (let i = 1; i <= count; i++) {
    const index = (((from + by * i) % count) + count) % count;
    if (!entries[index].disabled) {
      return index;
    }
  }
  return -1;
}

/** Whether Escape belongs to the wallet, by core's own rule: the innermost layer takes it. */
function isOwnEscape(event: React.KeyboardEvent<HTMLElement>) {
  const target = event.target as Element;
  return (
    !event.nativeEvent.isComposing &&
    target.getAttribute('data-mantine-stop-propagation') !== 'true' &&
    target.closest('[data-mantine-escape-popover], [aria-modal="true"]') === event.currentTarget
  );
}

interface ViewState {
  view: WalletView;
  /** The card a press in the stack asked for: it comes out once the owner of the value says yes */
  asked: string | null;
}

const STACK: ViewState = { view: 'stack', asked: null };
const CARD: ViewState = { view: 'card', asked: null };

export const Wallet = factory<WalletFactory>((_props) => {
  const props = useProps('Wallet', defaultProps, _props);
  const {
    value,
    defaultValue,
    onChange,
    allowDeselect,
    defaultView,
    name,
    form,
    cardWidth,
    ratio,
    stackOffset,
    pileOffset,
    peek,
    gap,
    radius,
    shadow,
    withSheen,
    autoContrast,
    gyroscopeEnabled,
    ariaLabel,
    getPileLabel,
    controller,
    children,
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    mod,
    onKeyDown,
    onFocus,
    onBlur,
    ref,
    ...others
  } = props as typeof props & { ref?: React.Ref<HTMLDivElement> };

  const getStyles = useStyles<WalletFactory>({
    name: 'Wallet',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const responsiveClassName = useRandomClassName();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pile = useRef<HTMLButtonElement>(null);

  const { entries, cards, rest, detailed } = useMemo(() => readChildren(children), [children]);

  // What is chosen and what is out are two things: with `allowDeselect={false}` the stack is shown
  // again and the choice stays.
  const [current, setCurrent] = useUncontrolled<string | null>({
    value,
    defaultValue,
    finalValue: null,
    onChange,
  });
  const [state, setState] = useState<ViewState>(
    current !== null && defaultView === 'card' ? CARD : STACK
  );
  let next = state;
  if (current === null) {
    next = state.view === 'card' ? STACK : state;
  } else if (state.asked === current) {
    next = CARD;
  }
  if (next !== state) {
    setState(next);
  }

  const chosen = entries.findIndex((entry) => entry.value === current);
  const out = allowDeselect || next.view === 'card' ? chosen : -1;
  const chosenValue = entries[chosen]?.value ?? null;
  const outValue = entries[out]?.value ?? null;
  const [focused, setFocused] = useState<string | null>(null);
  const [panel, setPanel] = useState<string>();
  const lastFocused = entries.findIndex((entry) => entry.value === focused && !entry.disabled);
  const tabStop = chosen >= 0 ? chosen : lastFocused >= 0 ? lastFocused : stepFrom(entries, -1, 1);

  const [engine] = useState(() => new WalletEngine());

  const commit = (committed: string | null) => {
    if (committed !== current) {
      setCurrent(committed);
    }
  };

  // What a hand asked for, `null` for the stack: the page scrolls to it once it is shown, however
  // late the owner of the value says yes, and to nothing else.
  const target = useRef<string | null>(undefined);

  const pick = (index: number, byHand = false) => {
    const entry = entries[index];
    if (!entry || entry.disabled) {
      return;
    }
    engine.remember(pile.current);
    engine.askGyroscope();
    target.current = byHand ? entry.value : undefined;
    if (out < 0) {
      setState({ view: 'stack', asked: entry.value });
    }
    commit(entry.value);
  };

  const showStack = (byKey = false) => {
    if (out < 0) {
      return;
    }
    engine.remember(pile.current);
    target.current = byKey ? null : undefined;
    if (allowDeselect) {
      commit(null);
    } else {
      setState(STACK);
    }
  };

  // `preventScroll`: the browser would aim at where a card that moves is now, and Safari's scroll to
  // the focus knows no `scroll-margin`.
  const focusControl = (index: number, scroll = false) => {
    const control = stage.current?.querySelector<HTMLElement>(`[id="${id}-${index}"]`);
    control?.focus({ preventScroll: true });
    if (scroll) {
      control?.parentElement!.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  };

  // With a key the page follows the focus, with the pointer it stays with the reader.
  const putBack = (byKey: boolean) => {
    showStack(byKey);
    focusControl(out);
  };

  const handleControlKeyDown = (event: React.KeyboardEvent, index: number) => {
    const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const steps: Record<string, [from: number, by: number]> = {
      ArrowDown: [index, 1],
      ArrowUp: [index, -1],
      ArrowRight: [index, forward],
      ArrowLeft: [index, -forward],
      Home: [-1, 1],
      End: [entries.length, -1],
    };
    const step = steps[event.key];
    const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    if (!step || modified || event.defaultPrevented) {
      return;
    }
    event.preventDefault();
    const target = stepFrom(entries, step[0], step[1] as 1 | -1);
    if (target < 0) {
      return;
    }
    if (out >= 0) {
      pick(target, true);
    } else if (!allowDeselect) {
      setState(STACK);
      commit(entries[target].value);
    }
    focusControl(target, out < 0);
  };

  // Focus that sits in what leaves the screen would fall to the page: the card that went back
  // takes it. `inside` tells it from focus that was never here.
  const inside = useRef(false);
  const previousOut = useRef<string | null>(null);

  useIsomorphicEffect(() => engine.attach(root.current!, stage.current!), [engine]);
  useIsomorphicEffect(() => engine.setGyroscope(gyroscopeEnabled), [engine, gyroscopeEnabled]);

  // After every render: the engine compares, and does nothing when nothing changed.
  useIsomorphicEffect(() => {
    const left = previousOut.current;
    previousOut.current = outValue;
    const follows = left !== outValue && target.current === outValue;
    if (left !== outValue) {
      target.current = undefined;
    }
    engine.sync(
      JSON.stringify([outValue, entries.map((entry) => entry.value)]),
      JSON.stringify([cardWidth, ratio, stackOffset, pileOffset, peek, gap]),
      follows
    );
    if (left !== null && left !== outValue && inside.current) {
      const active = (stage.current!.getRootNode() as Document | ShadowRoot).activeElement;
      if (!active || !stage.current!.contains(active) || active.closest('[inert]')) {
        const back = entries.findIndex((entry) => entry.value === left);
        focusControl(back >= 0 ? back : tabStop);
      }
    }
  });

  const remote = controller as unknown as WalletRemote | undefined; // its type allows no other
  useIsomorphicEffect(() => {
    remote?.connect(
      {
        select: (selected) => pick(entries.findIndex((entry) => entry.value === selected)),
        next: () => pick(stepFrom(entries, chosen, 1)),
        previous: () => pick(stepFrom(entries, chosen >= 0 ? chosen : entries.length, -1)),
        showStack: () => showStack(),
      },
      chosenValue,
      out >= 0 ? 'card' : 'stack'
    );
  });
  useIsomorphicEffect(() => () => remote?.disconnect(), [remote]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.key === 'Escape' && !event.defaultPrevented && out >= 0 && isOwnEscape(event)) {
      event.preventDefault();
      putBack(true);
    }
  };

  return (
    <WalletProvider
      value={{
        getStyles,
        engine,
        id,
        entries,
        detailed,
        out,
        chosen,
        tabStop,
        radio: !allowDeselect,
        withSheen,
        autoContrast,
        panel,
        setPanel,
        press: (index, byKey) => (index === out ? showStack(byKey) : pick(index, true)),
        // A browser cannot point at a hidden field: it would refuse the form and say nothing.
        onInvalid: (index) => {
          if (index >= 0 && index === chosen && out < 0) {
            pick(index, true);
          }
        },
        onControlFocus: setFocused,
        onControlKeyDown: handleControlKeyDown,
      }}
    >
      <WalletMediaVariables
        selector={`.${responsiveClassName}`}
        defaults={defaultProps}
        cardWidth={cardWidth}
        ratio={ratio}
        stackOffset={stackOffset}
        pileOffset={pileOffset}
        peek={peek}
      />
      <Box
        role={allowDeselect ? 'group' : 'radiogroup'}
        aria-label={ariaLabel}
        // Inside a Modal, core leaves Escape to the innermost layer that carries this.
        data-mantine-escape-popover={out >= 0 || undefined}
        {...getStyles('root', { className: responsiveClassName })}
        mod={mod}
        {...others}
        ref={useMergedRef(root, ref)}
        onKeyDown={handleKeyDown}
        onFocus={(event: React.FocusEvent<HTMLDivElement>) => {
          onFocus?.(event);
          inside.current = event.currentTarget.contains(event.target);
        }}
        onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
          onBlur?.(event);
          inside.current = event.currentTarget.contains(event.relatedTarget);
        }}
      >
        <div
          {...getStyles('stage', {
            style: {
              '--wallet-count': entries.length,
              '--wallet-strips': entries.length - 1,
            } as React.CSSProperties,
          })}
          ref={stage}
          data-view={out >= 0 ? 'card' : 'stack'}
          data-single={entries.length < 2 || undefined}
        >
          {cards}
          {rest}
          {out >= 0 && entries.length > 1 && (
            <button
              {...getStyles('pile', { focusable: true })}
              ref={pile}
              type="button"
              // Safari's Tab skips a plain button.
              tabIndex={0}
              aria-label={getPileLabel(entries.length)}
              onClick={(event) => putBack(event.detail === 0)}
            />
          )}
        </div>
        {name !== undefined && chosenValue !== null && (
          <input type="hidden" name={name} form={form} value={chosenValue} />
        )}
      </Box>
    </WalletProvider>
  );
});

Wallet.classes = classes;
Wallet.displayName = 'Wallet';
Wallet.Card = WalletCard;
Wallet.Pass = WalletPass;
Wallet.Details = WalletDetails;
