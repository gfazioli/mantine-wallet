import { factory, useProps, type CompoundStylesApiProps, type Factory } from '@mantine/core';
import React from 'react';
import { WalletItem, type WalletItemBaseProps, type WalletItemStylesNames } from './WalletItem';

export type WalletCardStylesNames = WalletItemStylesNames;

export interface WalletCardProps
  extends WalletItemBaseProps, CompoundStylesApiProps<WalletCardFactory> {}

export type WalletCardFactory = Factory<{
  props: WalletCardProps;
  ref: HTMLDivElement;
  stylesNames: WalletCardStylesNames;
  compound: true;
}>;

const defaultProps = {
  padding: 'md',
} satisfies Partial<WalletCardProps>;

export const WalletCard = factory<WalletCardFactory>((_props) => {
  const { vars: _vars, ...props } = useProps('WalletCard', defaultProps, _props);
  return <WalletItem {...props} component="Wallet.Card" />;
});

WalletCard.displayName = 'WalletCard';
