import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Facts, Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { Facts, Head } from './kit';

const payments = Array.from({ length: 14 }, (_, i): [string, string] => [
  \`Payment \${i + 1}\`,
  \`€ \${(3.4 + i * 1.7).toFixed(2)}\`,
]);

const cards = [
  { value: 'fernhollow', name: 'Fernhollow', kind: 'Credit', color: 'gray.8', number: '4821' },
  { value: 'tideline', name: 'Tideline', kind: 'Debit', color: 'pink', number: '7710' },
  { value: 'kettle', name: 'Slow Kettle', kind: 'Prepaid', color: 'teal.9', number: '0093' },
];

function Demo() {
  return (
    <Wallet h={520} defaultValue="fernhollow" mx="auto">
      {cards.map((card) => (
        <Wallet.Card
          key={card.value}
          value={card.value}
          label={\`\${card.name}, card ending in \${card.number}\`}
          color={card.color}
        >
          <Head name={card.name} kind={card.kind} />
          <Text ff="monospace" mt="auto">
            •••• {card.number}
          </Text>
        </Wallet.Card>
      ))}
      {/* With no value: the same details under any card. tabIndex lets the keyboard scroll them. */}
      <Wallet.Details tabIndex={0}>
        <Facts rows={payments} />
      </Wallet.Details>
    </Wallet>
  );
}
`;

const payments = Array.from({ length: 14 }, (_, i): [string, string] => [
  `Payment ${i + 1}`,
  `€ ${(3.4 + i * 1.7).toFixed(2)}`,
]);

const cards = [
  { value: 'fernhollow', name: 'Fernhollow', kind: 'Credit', color: 'gray.8', number: '4821' },
  { value: 'tideline', name: 'Tideline', kind: 'Debit', color: 'pink', number: '7710' },
  { value: 'kettle', name: 'Slow Kettle', kind: 'Prepaid', color: 'teal.9', number: '0093' },
];

function Demo() {
  return (
    <Wallet h={520} defaultValue="fernhollow" mx="auto">
      {cards.map((card) => (
        <Wallet.Card
          key={card.value}
          value={card.value}
          label={`${card.name}, card ending in ${card.number}`}
          color={card.color}
        >
          <Head name={card.name} kind={card.kind} />
          <Text ff="monospace" mt="auto">
            •••• {card.number}
          </Text>
        </Wallet.Card>
      ))}
      {/* With no value: the same details under any card. tabIndex lets the keyboard scroll them. */}
      <Wallet.Details tabIndex={0}>
        <Facts rows={payments} />
      </Wallet.Details>
    </Wallet>
  );
}

export const longDetails: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
