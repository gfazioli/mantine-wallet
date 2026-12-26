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
  /** Value of the card these details belong to. Without it they are shown under any card */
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
  const { entries, out } = useWalletContext();
  const active = out >= 0 && (value === undefined || entries[out].value === value);
  return active || keepMounted ? <Panel {...props} value={value} active={active} /> : null;
});

function Panel({
  value,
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
}: Omit<WalletDetailsProps, 'keepMounted'> & {
  active: boolean;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const { engine, entries, getStyles, id: walletId, out, setPanel } = useWalletContext();
  const element = useRef<HTMLDivElement>(null);
  const ownId = useId();
  const id = userId ?? ownId;
  const owner = value === undefined ? out : entries.findIndex((entry) => entry.value === value);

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
