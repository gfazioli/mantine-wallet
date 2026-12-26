import { createSafeContext, type GetStylesApi } from '@mantine/core';
import { createContext } from 'react';
import type { WalletEngine } from './engine';
import type { WalletFactory } from './Wallet';

export interface WalletEntry {
  value: string;
  disabled: boolean;
}

export interface WalletContextValue {
  getStyles: GetStylesApi<WalletFactory>;
  engine: WalletEngine;
  /** Prefix of the ids of the cards and of the details */
  id: string;
  entries: WalletEntry[];
  /** Values of the cards that have details of their own */
  detailed: string[];
  /** Index of the card that is out, -1 when the wallet shows the stack */
  out: number;
  /** Index of the chosen card, -1 when there is none */
  chosen: number;
  /** Index of the one card that Tab reaches */
  tabStop: number;
  /** Something is always chosen, so the cards are radios */
  radio: boolean;
  withSheen: boolean;
  autoContrast: boolean;
  /** Id of the details on screen: what the card that is out controls */
  panel: string | undefined;
  setPanel: React.Dispatch<React.SetStateAction<string | undefined>>;
  /** A click on a card, or the key that makes one */
  press: (index: number, byKey: boolean) => void;
  /** A field of this card, or of its details, stopped the form */
  onInvalid: (index: number) => void;
  /** The control of a card took the focus */
  onControlFocus: (value: string) => void;
  onControlKeyDown: (event: React.KeyboardEvent, index: number) => void;
}

export const [WalletProvider, useWalletContext] = createSafeContext<WalletContextValue>(
  'Wallet component was not found in tree'
);

/** The place of a card in the wallet, given by the root around each child that is a card. */
export const WalletIndexContext = createContext<number | null>(null);
