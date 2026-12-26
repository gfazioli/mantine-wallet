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

export type WalletDetailsStylesNames = 'details';

export interface WalletDetailsProps
  extends BoxProps, CompoundStylesApiProps<WalletDetailsFactory>, ElementProps<'div'> {
  /** Value of the card these details belong to, one for each card. Without it they are shown under every card that has none of its own */
  value?: string;

  /** The details stay in the page while their card is not out, `true` by default. Set `false` for fields: hidden ones would still be sent and validated with the form */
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
  const { entries, out, detailed } = useWalletContext();
  const shared = value === undefined && out >= 0 && !detailed.includes(entries[out].value);
  const owner = shared ? out : entries.findIndex((entry) => entry.value === value);
  const active = owner >= 0 && owner === out;
  return active || keepMounted ? <Panel {...props} owner={owner} active={active} /> : null;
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
  children,
  ref,
  ...others
}: Omit<WalletDetailsProps, 'keepMounted' | 'value'> & {
  /** Index of the card the details belong to, -1 when there is none */
  owner: number;
  active: boolean;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const { engine, getStyles, id: walletId, setPanel } = useWalletContext();
  const element = useRef<HTMLDivElement>(null);
  const ownId = useId();
  const id = userId ?? ownId;

  useIsomorphicEffect(() => engine.registerDetails(element.current!), [engine]);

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
    >
      {children}
    </Box>
  );
}

WalletDetails.displayName = 'WalletDetails';
