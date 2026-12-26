import { Accordion, Button, Modal, Text, TextInput } from '@mantine/core';
import React, { useState } from 'react';
import { useWallet, Wallet, type WalletProps } from './index';

export default {
  title: 'Components/Wallet',
  args: {
    cardWidth: 340,
    ratio: 1.586,
    stackOffset: 56,
    pileOffset: 8,
    peek: 56,
    gap: 'md',
    radius: 'lg',
    shadow: 'md',
    allowDeselect: true,
    withSheen: true,
    autoContrast: true,
    gyroscopeEnabled: false,
  },
};

const COLORS = ['gray.8', 'indigo', 'yellow.5', 'teal.9', 'pink', 'cyan', 'lime', 'red', 'orange'];

const cards = (count: number, disabled: number[] = []) =>
  Array.from({ length: count }, (_, i) => (
    <Wallet.Card
      key={i}
      value={String(i)}
      label={`Card ${i + 1}`}
      color={COLORS[i % COLORS.length]}
      disabled={disabled.includes(i)}
    >
      <Text fw={700}>Card {i + 1}</Text>
      <Text mt="auto">•••• 000{i}</Text>
    </Wallet.Card>
  ));

const details = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <Wallet.Details key={i} value={String(i)}>
      {Array.from({ length: i + 1 }, (_x, line) => (
        <Text key={line}>
          Line {line + 1} of card {i + 1}
        </Text>
      ))}
    </Wallet.Details>
  ));

export const Default = (props: WalletProps) => (
  <Wallet {...props}>
    {cards(5)}
    {details(5)}
  </Wallet>
);

export const Pass = (props: WalletProps) => (
  <Wallet {...props} defaultValue="pass">
    <Wallet.Pass value="pass" label="Pass" color="indigo" stub="Stub" perforation="holes">
      <Text fw={700}>Pass</Text>
    </Wallet.Pass>
    {cards(2)}
  </Wallet>
);

export const AlwaysChosen = (props: WalletProps) => (
  <Wallet {...props} allowDeselect={false} defaultValue="1" name="card">
    {cards(4, [2])}
    <Wallet.Details value="1" keepMounted={false}>
      <TextInput label="Security code" name="code" />
    </Wallet.Details>
  </Wallet>
);

export const FixedHeight = (props: WalletProps) => (
  <Wallet {...props} h={520}>
    {cards(12)}
    {details(12)}
  </Wallet>
);

export const NoColor = (props: WalletProps) => (
  <Wallet {...props} defaultValue="b">
    {['a', 'b', 'c'].map((value) => (
      <Wallet.Card key={value} value={value} label={`Plan ${value}`}>
        <Text fw={700}>Plan {value}</Text>
        <Button mt="auto">Choose</Button>
      </Wallet.Card>
    ))}
  </Wallet>
);

export const RightToLeft = (props: WalletProps) => (
  <div dir="rtl">
    <Wallet {...props} defaultValue="pass">
      <Wallet.Pass value="pass" label="Pass" color="grape" stub="Stub">
        <Text fw={700}>Pass</Text>
      </Wallet.Pass>
      {cards(3)}
    </Wallet>
  </div>
);

export const CardsThatComeAndGo = (props: WalletProps) => {
  const wallet = useWallet();
  const [count, setCount] = useState(3);
  return (
    <>
      <Button onClick={() => setCount((n) => n + 1)}>Add</Button>
      <Button onClick={() => setCount((n) => Math.max(0, n - 1))}>Remove</Button>
      <Button onClick={wallet.next}>Next</Button>
      <Button onClick={wallet.showStack}>Stack</Button>
      <Wallet {...props} controller={wallet} mt="md">
        {cards(count)}
      </Wallet>
    </>
  );
};

export const InModal = (props: WalletProps) => {
  const [opened, setOpened] = useState(true);
  return (
    <>
      <Button onClick={() => setOpened(true)}>Open</Button>
      <Modal opened={opened} onClose={() => setOpened(false)} title="Pick a card">
        <Wallet {...props}>{cards(3)}</Wallet>
      </Modal>
    </>
  );
};

export function DetailsThatGrow(props: WalletProps) {
  return (
    <div style={{ padding: 40 }}>
      <Wallet {...props} defaultValue="0" w={340}>
        {cards(4)}
        <Wallet.Details>
          <Accordion>
            <Accordion.Item value="more">
              <Accordion.Control>More</Accordion.Control>
              <Accordion.Panel>
                <div style={{ height: 240 }}>The pile and the page follow this panel.</div>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        </Wallet.Details>
      </Wallet>
      <p>The page below</p>
    </div>
  );
}
