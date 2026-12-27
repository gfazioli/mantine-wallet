# Mantine Wallet

<img alt="Mantine Wallet" src="https://mantine-extensions.vercel.app/images/mantine-wallet.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-wallet?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-wallet)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-wallet?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-wallet)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-wallet?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-wallet)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-wallet?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-wallet.svg" width="880" alt="mantine-wallet at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Wallet](https://gfazioli.github.io/mantine-wallet/) is a stack of cards and passes to pick from: payment cards, boarding passes, tickets, memberships, plans. Press one and it rises, tilts with the pointer and catches the light, while the others fall into a pile; press the pile and the stack comes back. It is a select, with `value`, `onChange` and a hidden input for forms.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-wallet/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Features

- 💳 **A select made of cards**: `value`, `defaultValue`, `onChange`, disabled cards and a hidden input for forms
- 🧾 **Always one chosen**: with `allowDeselect={false}` the cards are radios, as a checkout needs, and the choice stays marked in the stack
- 🎟️ **Real passes**: `Wallet.Pass` has a tear line and a stub, with notches and holes that are cut out, so any background shows through them
- 🌈 **Light that follows**: the card that is out tilts with the pointer, a finger or, if you want, the device, and its sheen moves with it
- 🎨 **Any color, readable text**: one `color` gives the fill and the color of the text, in both color schemes
- 📄 **Details below the card**: `Wallet.Details` opens under its card, and the wallet grows to fit or scrolls in the height you set
- 🧱 **Any content**: buttons, links, QR codes and other components live in a card, and work while it is out
- 📐 **Responsive**: `cardWidth`, `ratio`, `stackOffset`, `pileOffset` and `peek` as CSS media queries, with no re-render
- 🎮 **A controller**: `useWallet` with `select`, `next`, `previous` and `showStack`
- ♿ **Accessible**: one tab stop for all the cards, arrows, Home, End and Escape, right-to-left pages, forced colors
- 🐢 **Reduced motion**: the cards change place in one step, with no tilt
- 💤 **Nothing at rest**: no animation frame and no timer when the cards are still
- 🧩 **Styles API** and **TypeScript** support, like every Mantine component

## Video tutorial

[![Add a card wallet to your page | Mantine Extensions Tutorial 32](https://i.ytimg.com/vi/e6A3SHUMay0/maxresdefault.jpg)](https://www.youtube.com/watch?v=e6A3SHUMay0)

**Add a card wallet to your page** (2:13): install Wallet, put cards in it with a value, a label and a color, press one so that it rises and tilts while the others lie down in a pile, add a boarding pass with a stub and notches, show more under a card with Wallet.Details, use it from the keyboard, follow the setting for less motion, and send the chosen card with a form at the checkout. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Installation

```sh
npm install @gfazioli/mantine-wallet
```
or 

```sh
yarn add @gfazioli/mantine-wallet
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-wallet/styles.css';
```

## Usage

```tsx
import { useState } from 'react';
import { Text } from '@mantine/core';
import { Wallet } from '@gfazioli/mantine-wallet';

function Demo() {
  const [card, setCard] = useState<string | null>(null);

  return (
    <Wallet value={card} onChange={setCard} ariaLabel="My wallet">
      <Wallet.Card value="fernhollow" label="Fernhollow, credit card ending in 4821" color="gray.8">
        <Text fw={700}>Fernhollow</Text>
        <Text mt="auto">•••• 4821</Text>
      </Wallet.Card>
      <Wallet.Pass
        value="windrow"
        label="Windrow Air, boarding pass Lisbon to Oslo"
        color="indigo"
        stub={<Text>Gate B22, seat 14A</Text>}
      >
        <Text fw={700}>Windrow Air</Text>
        <Text mt="auto">Lisbon to Oslo</Text>
      </Wallet.Pass>
      <Wallet.Details value="fernhollow">Last payment: Slow Kettle, € 3.40</Wallet.Details>
    </Wallet>
  );
}
```

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
