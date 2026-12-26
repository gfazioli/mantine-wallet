import { useWallet, Wallet } from '@gfazioli/mantine-wallet';
import { Button, Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { useWallet, Wallet } from '@gfazioli/mantine-wallet';
import { Button, Group, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { Head } from './kit';

const cards = [
  { value: 'mon', name: 'Monday', color: 'indigo' },
  { value: 'tue', name: 'Tuesday', color: 'cyan.8' },
  { value: 'wed', name: 'Wednesday', color: 'teal.8' },
  { value: 'thu', name: 'Thursday', color: 'orange' },
];

function Demo() {
  const wallet = useWallet();
  const [value, setValue] = useState<string | null>(null);

  return (
    <Stack gap="lg">
      <Group justify="center">
        <Button variant="default" onClick={wallet.previous}>
          Previous
        </Button>
        <Button variant="default" onClick={wallet.next}>
          Next
        </Button>
        <Button variant="default" onClick={wallet.showStack} disabled={value === null}>
          Show all
        </Button>
      </Group>
      <Wallet
        controller={wallet}
        value={value}
        onChange={setValue}
        ariaLabel="Lunch vouchers"
        mx="auto"
      >
        {cards.map((card) => (
          <Wallet.Card
            key={card.value}
            value={card.value}
            label={\`Lunch voucher, \${card.name}\`}
            color={card.color}
          >
            <Head name={card.name} kind="Lunch voucher" />
            <Text fz={38} fw={300} mt="auto">
              € 8.00
            </Text>
          </Wallet.Card>
        ))}
      </Wallet>
    </Stack>
  );
}
`;

const cards = [
  { value: 'mon', name: 'Monday', color: 'indigo' },
  { value: 'tue', name: 'Tuesday', color: 'cyan.8' },
  { value: 'wed', name: 'Wednesday', color: 'teal.8' },
  { value: 'thu', name: 'Thursday', color: 'orange' },
];

function Demo() {
  const wallet = useWallet();
  const [value, setValue] = useState<string | null>(null);

  return (
    <Stack gap="lg">
      <Group justify="center">
        <Button variant="default" onClick={wallet.previous}>
          Previous
        </Button>
        <Button variant="default" onClick={wallet.next}>
          Next
        </Button>
        <Button variant="default" onClick={wallet.showStack} disabled={value === null}>
          Show all
        </Button>
      </Group>
      <Wallet
        controller={wallet}
        value={value}
        onChange={setValue}
        ariaLabel="Lunch vouchers"
        mx="auto"
      >
        {cards.map((card) => (
          <Wallet.Card
            key={card.value}
            value={card.value}
            label={`Lunch voucher, ${card.name}`}
            color={card.color}
          >
            <Head name={card.name} kind="Lunch voucher" />
            <Text fz={38} fw={300} mt="auto">
              € 8.00
            </Text>
          </Wallet.Card>
        ))}
      </Wallet>
    </Stack>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
