import { useState } from 'react';

export type WalletView = 'card' | 'stack';

export interface WalletController {
  /** The chosen card. Reading it renders nothing: to follow it, use `onChange` */
  readonly value: string | null;

  /** What the wallet shows: the card that is out, or the stack */
  readonly view: WalletView;

  /** Takes a card out. A card that is disabled, or that is not in the wallet, does nothing */
  select: (value: string) => void;

  /** Takes out the card after the chosen one, past the disabled ones and round to the first */
  next: () => void;

  /** Takes out the card before the chosen one */
  previous: () => void;

  /** Puts the card back, as a click on the pile does */
  showStack: () => void;
}

type WalletActions = Pick<WalletController, 'select' | 'next' | 'previous' | 'showStack'>;

/** The controller the wallet connects to: with no wallet on screen its methods do nothing. */
export class WalletRemote implements WalletController {
  value: string | null = null;
  view: WalletView = 'stack';
  private actions: WalletActions | null = null;

  connect(actions: WalletActions, value: string | null, view: WalletView) {
    this.actions = actions;
    this.value = value;
    this.view = view;
  }

  disconnect() {
    this.actions = null;
  }

  select = (value: string) => this.actions?.select(value);
  next = () => this.actions?.next();
  previous = () => this.actions?.previous();
  showStack = () => this.actions?.showStack();
}

/**
 * A stable controller for one `Wallet`: pass it to the `controller` prop. Its methods can be handed
 * to an event as they are, and none of them renders the component that calls the hook.
 */
export function useWallet(): WalletController {
  const [controller] = useState(() => new WalletRemote());
  return controller;
}
