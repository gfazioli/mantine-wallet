import type { WalletFactory } from '@gfazioli/mantine-wallet';
import type { StylesApiData } from '../components/styles-api.types';

export const WalletStylesApi: StylesApiData<WalletFactory> = {
  selectors: {
    root: 'Root element, the container the cards are sized on',
    stage:
      "The grid that lays out the stack, the card that is out, its details and the pile. Its height and its bottom margin are the wallet's while the cards move, so size the root",
    item: "Wallet.Card and Wallet.Pass root: its place in the wallet. Its transform is the wallet's, so style the card or the face",
    shadow: 'Shadow of a card. There are two, and the second fades in under the card that is out',
    control: 'The button of a card: it takes the focus and draws the focus ring',
    card: 'The card itself: it tilts, its shadows with it, and carries the notches of a pass',
    face: 'Face of a card, with its fill, its radius and the punched holes of a pass',
    artwork: 'What `artwork` renders, under the sheen',
    sheen: 'Light that crosses the card that is out',
    content: 'What the card holds',
    stub: 'What lies below the tear line of a Wallet.Pass',
    check: 'Mark of the chosen card, seen in the stack',
    details: 'Wallet.Details root, which scrolls in a fixed height',
    pile: 'The button that covers the pile and shows the stack again',
  },

  vars: {
    root: {
      '--wallet-card-width': 'Largest width of a card',
      '--wallet-ratio': 'Width / height of a card',
      '--wallet-stack-offset': 'Distance between the tops of two cards in the stack',
      '--wallet-pile-offset': 'Distance between the front edges of two cards in the pile',
      '--wallet-peek': 'How tall a lying card is seen',
      '--wallet-gap': 'Space between the card and its details',
      '--wallet-radius': 'Radius of the cards',
      '--wallet-shadow': 'Shadow of the cards',
    },
  },

  modifiers: [
    {
      modifier: 'data-view',
      selector: 'stage',
      value: '`card` | `stack`',
      condition: 'What the wallet shows',
    },
    { modifier: 'data-moving', selector: 'stage', condition: 'The cards are moving' },
    { modifier: 'data-single', selector: 'stage', condition: 'There are fewer than two cards' },
    { modifier: 'data-out', selector: 'item', condition: 'The card is out' },
    { modifier: 'data-pile', selector: 'item', condition: 'The card lies in the pile' },
    {
      modifier: 'data-chosen',
      selector: 'item',
      condition: 'The card is chosen and the stack is shown, with `allowDeselect={false}`',
    },
    {
      modifier: 'data-raised',
      selector: 'shadow',
      condition: 'The second shadow, seen under the card that is out',
    },
    {
      modifier: 'data-disabled',
      selector: 'item',
      condition: '`disabled` is set on Wallet.Card or Wallet.Pass',
    },
    {
      modifier: 'data-tone',
      selector: 'item',
      value: '`dark` | `light`',
      condition: '`color` is set: `dark` has white text, `light` has black text',
    },
    {
      modifier: 'data-notch',
      selector: 'item',
      condition: '`notch` is set on Wallet.Pass',
    },
    {
      modifier: 'data-perforation',
      selector: 'item',
      value: '`dashed` | `holes`',
      condition: '`perforation` is set on Wallet.Pass',
    },
    { modifier: 'data-active', selector: 'details', condition: 'The card of the details is out' },
  ],
};
