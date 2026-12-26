import {
  Box,
  getSpacing,
  getThemeColor,
  parseThemeColor,
  useMantineTheme,
  type BoxProps,
  type ElementProps,
  type MantineColor,
  type MantineSpacing,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useContext, useRef } from 'react';
import { useWalletContext, WalletIndexContext } from './Wallet.context';

export type WalletItemStylesNames =
  | 'item'
  | 'shadow'
  | 'control'
  | 'card'
  | 'face'
  | 'artwork'
  | 'sheen'
  | 'content'
  | 'check';

export interface WalletItemBaseProps extends BoxProps, ElementProps<'div', 'color'> {
  /** Value of the card, unique in the wallet */
  value: string;

  /** Name of the card, what a screen reader says: "Fernhollow, credit card ending in 4821" */
  label: string;

  /** Key of `theme.colors` or any CSS color: the fill, always opaque, and the color of the text come from it. Without it the card is a plain surface */
  color?: MantineColor;

  /** The card stays in the wallet and cannot be picked, `false` by default */
  disabled?: boolean;

  /** Key of `theme.spacing` or any valid CSS value to set the padding of the card, `'md'` by default */
  padding?: MantineSpacing;

  /** An `img`, an `svg` or any decoration painted under the sheen, so that the light crosses it. Screen readers skip it */
  artwork?: React.ReactNode;

  /** What the card holds. It can be used only while the card is out */
  children?: React.ReactNode;
}

interface WalletItemProps extends WalletItemBaseProps {
  component: string;
  classNames?: any;
  styles?: any;
  ref?: React.Ref<HTMLDivElement>;
  /** Attributes and variables of a pass */
  passMod?: Record<string, unknown>;
  passVars?: Record<string, string | undefined>;
  stub?: React.ReactNode;
}

/** Clicks on these are theirs, and do not put the card back. */
const INTERACTIVE =
  'a,button,input,select,textarea,label,summary,audio,video,[tabindex],[contenteditable]';

export function WalletItem(props: WalletItemProps) {
  const index = useContext(WalletIndexContext);
  if (index === null) {
    if (process.env.NODE_ENV !== 'production') {
      // oxlint-disable-next-line no-console
      console.error(
        `[@gfazioli/mantine-wallet] ${props.component} "${props.label}" is not in the wallet: every child of Wallet that renders a card needs the card's own value and label props.`
      );
    }
    return null;
  }
  return <Item {...props} index={index} />;
}

function Item({
  index,
  component: _component,
  value,
  label,
  color,
  disabled: ownDisabled,
  padding,
  artwork,
  children,
  stub,
  passMod,
  passVars,
  classNames,
  className,
  style,
  styles,
  mod,
  onClick,
  onPointerMove,
  onPointerLeave,
  onPointerCancel,
  onInvalidCapture,
  ref,
  ...others
}: WalletItemProps & { index: number }) {
  const theme = useMantineTheme();
  const ctx = useWalletContext();
  const { engine, getStyles } = ctx;
  const element = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const raisedShadow = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);

  // The root reads it for the arrows and the controller, so what it read is what counts.
  const { disabled } = ctx.entries[index];
  if (process.env.NODE_ENV !== 'production' && ownDisabled && !disabled) {
    // oxlint-disable-next-line no-console
    console.error(
      `[@gfazioli/mantine-wallet] "${label}" is disabled inside a wrapper: set disabled on the child of Wallet.`
    );
  }

  const out = ctx.out === index;
  const piled = ctx.out >= 0 && !out;
  const chosen = ctx.chosen === index;
  // With no scheme in it, so that the server and the browser agree: the fill is deepened or lightened
  // until the text reads, whatever shade the scheme picks.
  const tone =
    color === undefined
      ? undefined
      : ctx.autoContrast && parseThemeColor({ color, theme }).isLight
        ? 'light'
        : 'dark';

  useIsomorphicEffect(
    () =>
      engine.register(
        element.current!,
        [card.current!, shadow.current!, raisedShadow.current!],
        sheen
      ),
    [engine]
  );

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    const item = event.currentTarget;
    const target = event.target as Element;
    // React sends here what happens in a portal, too.
    if (event.defaultPrevented || disabled || !item.contains(target)) {
      return;
    }
    if (out && target !== control.current) {
      const owner = target.closest(INTERACTIVE);
      if (owner && owner !== item && item.contains(owner)) {
        return;
      }
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && item.contains(selection.anchorNode)) {
        return; // someone is copying a code
      }
    }
    ctx.press(index, event.detail === 0);
    control.current!.focus({ preventScroll: true });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (out && event.currentTarget.contains(event.target as Element)) {
      const box = event.currentTarget.getBoundingClientRect();
      engine.tilt(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1
      );
    }
  };

  const flatten = () => {
    if (out) {
      engine.tilt(0, 0);
    }
  };

  const part = { classNames, styles };

  return (
    <Box
      {...getStyles('item', { className, style, ...part })}
      __vars={{
        '--wallet-index': String(index),
        '--wallet-rank': piled ? String(index > ctx.out ? index - 1 : index) : undefined,
        '--wallet-color': color === undefined ? undefined : getThemeColor(color, theme),
        '--wallet-padding': getSpacing(padding),
        ...passVars,
      }}
      mod={[{ out, pile: piled, chosen: chosen && !out, disabled, tone, ...passMod }, mod]}
      {...others}
      ref={useMergedRef(element, ref)}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        flatten();
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        flatten();
      }}
      onInvalidCapture={(event) => {
        onInvalidCapture?.(event);
        ctx.onInvalid(index);
      }}
    >
      <div {...getStyles('shadow', part)} ref={shadow} />
      <div {...getStyles('shadow', part)} ref={raisedShadow} data-raised />
      <button
        {...getStyles('control', { ...part, focusable: true })}
        ref={control}
        type="button"
        id={`${ctx.id}-${index}`}
        aria-label={label}
        aria-disabled={disabled || undefined}
        tabIndex={ctx.tabStop === index ? 0 : -1}
        onFocus={() => ctx.onControlFocus(value)}
        onKeyDown={(event) => ctx.onControlKeyDown(event, index)}
        {...(ctx.radio
          ? { role: 'radio', 'aria-checked': chosen }
          : { 'aria-expanded': out, 'aria-controls': out ? ctx.panel : undefined })}
      />
      <div {...getStyles('card', part)} ref={card}>
        <div {...getStyles('face', part)}>
          {artwork && (
            <div {...getStyles('artwork', part)} aria-hidden>
              {artwork}
            </div>
          )}
          {ctx.withSheen && <div {...getStyles('sheen', part)} ref={sheen} aria-hidden />}
          <div {...getStyles('content', part)} inert={!out}>
            {children}
          </div>
          {stub !== undefined && (
            <div {...getStyles('stub', part)} inert={!out}>
              {stub}
            </div>
          )}
        </div>
      </div>
      {chosen && !out && (
        <span {...getStyles('check', part)} aria-hidden>
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 6.4 5 8.8l4.6-5.4" />
          </svg>
        </span>
      )}
    </Box>
  );
}
