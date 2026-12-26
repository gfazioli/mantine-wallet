import {
  Box,
  factory,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useId, useRef } from 'react';
import { useWalletContext } from './Wallet.context';

export type WalletDetailsStylesNames = 'details' | 'detailsContent';

export interface WalletDetailsProps
  extends BoxProps, CompoundStylesApiProps<WalletDetailsFactory>, ElementProps<'div'> {
  /** Value of the card these details belong to, one for each card. Without it they are shown under every card that has none of its own */
  value?: string;

  /** The details are always in the page, `true` by default. With `false` they are there only while their card is the chosen one, as fields need: those of any other card would be sent and validated with the form */
  keepMounted?: boolean;

  /** What is shown under the card */
  children?: React.ReactNode;
}

export type WalletDetailsFactory = Factory<{
  props: WalletDetailsProps;
  ref: HTMLDivElement;
  stylesNames: WalletDetailsStylesNames;
  compound: true;
}>;

const defaultProps = {
  keepMounted: true,
} satisfies Partial<WalletDetailsProps>;

export const WalletDetails = factory<WalletDetailsFactory>((_props) => {
  const { value, keepMounted, ...props } = useProps('WalletDetails', defaultProps, _props);
  const { entries, chosen, out, detailed } = useWalletContext();
  const shared = value === undefined && chosen >= 0 && !detailed.includes(entries[chosen].value);
  const owner = shared ? chosen : entries.findIndex((entry) => entry.value === value);
  const active = owner >= 0 && owner === out;
  // Chosen and not out: with `allowDeselect={false}` the stack may be in view, and what was typed
  // in the details of the choice still counts.
  const mounted = keepMounted || (owner >= 0 && owner === chosen);
  return mounted ? <Panel {...props} owner={owner} active={active} /> : null;
});

function Panel({
  owner,
  active,
  id: userId,
  classNames,
  className,
  style,
  styles,
  vars: _vars,
  mod,
  onInvalidCapture,
  children,
  ref,
  ...others
}: Omit<WalletDetailsProps, 'keepMounted' | 'value'> & {
  /** Index of the card the details belong to, -1 when there is none */
  owner: number;
  active: boolean;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const { engine, chosen, getStyles, id: walletId, setPanel, show } = useWalletContext();
  const element = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const ownId = useId();
  const id = userId ?? ownId;

  useIsomorphicEffect(() => engine.registerDetails(element.current!, content.current!), [engine]);

  useIsomorphicEffect(() => {
    if (!active) {
      return undefined;
    }
    setPanel(id);
    return () => setPanel((current) => (current === id ? undefined : current));
  }, [active, id, setPanel]);

  return (
    <Box
      role="group"
      aria-labelledby={owner >= 0 ? `${walletId}-${owner}` : undefined}
      {...getStyles('details', { className, style, classNames, styles })}
      mod={[{ active }, mod]}
      inert={!active}
      {...others}
      id={id}
      ref={useMergedRef(element, ref)}
      onInvalidCapture={(event: React.InvalidEvent<HTMLDivElement>) => {
        onInvalidCapture?.(event);
        // A browser cannot point at a hidden field: it would refuse the form and say nothing.
        if (!active && owner >= 0 && owner === chosen) {
          show();
        }
      }}
    >
      <div {...getStyles('detailsContent', { classNames, styles })} ref={content}>
        {children}
      </div>
    </Box>
  );
}

WalletDetails.displayName = 'WalletDetails';
