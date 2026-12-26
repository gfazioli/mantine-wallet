import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { Head } from './kit';

const cards = [
  { value: 'free', name: 'Free', color: 'gray.8' },
  { value: 'team', name: 'Team', color: 'blue' },
  { value: 'studio', name: 'Studio', color: 'grape' },
];

function Demo() {
  return (
    <Wallet
      cardWidth={{ base: 240, sm: 320, lg: 400 }}
      stackOffset={{ base: 48, sm: 56, lg: 64 }}
      peek={{ base: 40, lg: 64 }}
      mx="auto"
    >
      {cards.map((card) => (
        <Wallet.Card key={card.value} value={card.value} label={card.name} color={card.color}>
          <Head name={card.name} kind="Plan" />
          <Text size="sm" mt="auto">
            Resize the window
          </Text>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}
`;

const cards = [
  { value: 'free', name: 'Free', color: 'gray.8' },
  { value: 'team', name: 'Team', color: 'blue' },
  { value: 'studio', name: 'Studio', color: 'grape' },
];

function Demo() {
  return (
    <Wallet
      cardWidth={{ base: 240, sm: 320, lg: 400 }}
      stackOffset={{ base: 48, sm: 56, lg: 64 }}
      peek={{ base: 40, lg: 64 }}
      mx="auto"
    >
      {cards.map((card) => (
        <Wallet.Card key={card.value} value={card.value} label={card.name} color={card.color}>
          <Head name={card.name} kind="Plan" />
          <Text size="sm" mt="auto">
            Resize the window
          </Text>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}

export const responsive: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
