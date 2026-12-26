import { factory, rem, useProps, type CompoundStylesApiProps, type Factory } from '@mantine/core';
import React from 'react';
import { WalletItem, type WalletItemBaseProps, type WalletItemStylesNames } from './WalletItem';

export type WalletPassStylesNames = WalletItemStylesNames | 'stub';

export interface WalletPassProps
  extends WalletItemBaseProps, CompoundStylesApiProps<WalletPassFactory> {
  /** What lies below the tear line: a barcode, a QR code, some fields */
  stub?: React.ReactNode;

  /** Height of the stub. A given size and not its content's, so that the tear line needs no measuring, `88` by default */
  stubSize?: number | string;

  /** Half circles cut out of the two edges at the tear line. A number is their radius in px, `true` is `10`, `true` by default */
  notch?: boolean | number;

  /** The tear line: `'dashed'` is printed, `'holes'` are punched and show what is behind the pass. `true` is `'dashed'`, `true` by default */
  perforation?: boolean | 'dashed' | 'holes';
}

export type WalletPassFactory = Factory<{
  props: WalletPassProps;
  ref: HTMLDivElement;
  stylesNames: WalletPassStylesNames;
  compound: true;
}>;

const NOTCH = 10;

const defaultProps = {
  padding: 'md',
  stubSize: 88,
  notch: true,
  perforation: true,
} satisfies Partial<WalletPassProps>;

export const WalletPass = factory<WalletPassFactory>((_props) => {
  const {
    vars: _vars,
    stub,
    stubSize,
    notch,
    perforation,
    ...props
  } = useProps('WalletPass', defaultProps, _props);
  return (
    <WalletItem
      {...props}
      component="Wallet.Pass"
      stub={stub ?? null}
      passMod={{
        notch: Boolean(notch),
        perforation: perforation === true ? 'dashed' : perforation,
      }}
      passVars={{
        '--wallet-stub-size': rem(stubSize),
        '--wallet-notch': notch ? rem(notch === true ? NOTCH : notch) : undefined,
      }}
    />
  );
});

WalletPass.displayName = 'WalletPass';
