import { Wallet } from '@gfazioli/mantine-wallet';
import { Button, Group, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconLeaf, IconRipple } from '@tabler/icons-react';
import { useState } from 'react';
import { Chip, Contours, Facts, Field, Head, Line, Waves } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Button, Group, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { IconLeaf, IconRipple } from '@tabler/icons-react';
import { useState } from 'react';
import { Chip, Contours, Facts, Field, Head, Line, Waves } from './kit';

function Demo() {
  const [sent, setSent] = useState('Nothing sent yet');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(\`method=\${data.get('method')}, code=\${data.get('code')}\`);
      }}
    >
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
        <Wallet
          name="method"
          allowDeselect={false}
          defaultValue="fernhollow"
          ariaLabel="Payment method"
        >
          <Wallet.Card
            value="points"
            label="Tideline points, not enough for this order"
            color="cyan"
            disabled
          >
            <Head name="Tideline points" kind="Not enough" />
          </Wallet.Card>
          <Wallet.Card
            value="tideline"
            label="Tideline, debit card ending in 7710"
            color="pink"
            artwork={<Waves />}
          >
            <Head icon={<IconRipple size={20} />} name="Tideline" kind="Debit" />
            <Text ff="monospace" mt="auto">
              •••• 7710
            </Text>
            <Line>
              <Field label="Card holder">Mara Ellison</Field>
              <Field label="Expires" end>
                02/28
              </Field>
            </Line>
          </Wallet.Card>
          <Wallet.Card
            value="fernhollow"
            label="Fernhollow, credit card ending in 4821"
            color="gray.8"
            artwork={<Contours />}
          >
            <Head icon={<IconLeaf size={20} />} name="Fernhollow" kind="Credit" />
            <Chip />
            <Text ff="monospace" mt="auto">
              •••• 4821
            </Text>
            <Line>
              <Field label="Card holder">Mara Ellison</Field>
              <Field label="Expires" end>
                09/29
              </Field>
            </Line>
          </Wallet.Card>

          {/* Fields of a card that is not out must not be sent: they are not mounted. */}
          {['tideline', 'fernhollow'].map((card) => (
            <Wallet.Details key={card} value={card} keepMounted={false}>
              <TextInput label="Security code" name="code" placeholder="123" required />
            </Wallet.Details>
          ))}
        </Wallet>

        <Stack>
          <Text fw={700}>Two tickets, Night Orchard</Text>
          <Facts
            rows={[
              ['Tickets', '€ 64.00'],
              ['Service', '€ 3.50'],
              ['Total', '€ 67.50'],
            ]}
          />
          <Group>
            <Button type="submit">Pay € 67.50</Button>
            <Text size="sm">{sent}</Text>
          </Group>
        </Stack>
      </SimpleGrid>
    </form>
  );
}
`;

function Demo() {
  const [sent, setSent] = useState('Nothing sent yet');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(`method=${data.get('method')}, code=${data.get('code')}`);
      }}
    >
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
        <Wallet
          name="method"
          allowDeselect={false}
          defaultValue="fernhollow"
          ariaLabel="Payment method"
        >
          <Wallet.Card
            value="points"
            label="Tideline points, not enough for this order"
            color="cyan"
            disabled
          >
            <Head name="Tideline points" kind="Not enough" />
          </Wallet.Card>
          <Wallet.Card
            value="tideline"
            label="Tideline, debit card ending in 7710"
            color="pink"
            artwork={<Waves />}
          >
            <Head icon={<IconRipple size={20} />} name="Tideline" kind="Debit" />
            <Text ff="monospace" mt="auto">
              •••• 7710
            </Text>
            <Line>
              <Field label="Card holder">Mara Ellison</Field>
              <Field label="Expires" end>
                02/28
              </Field>
            </Line>
          </Wallet.Card>
          <Wallet.Card
            value="fernhollow"
            label="Fernhollow, credit card ending in 4821"
            color="gray.8"
            artwork={<Contours />}
          >
            <Head icon={<IconLeaf size={20} />} name="Fernhollow" kind="Credit" />
            <Chip />
            <Text ff="monospace" mt="auto">
              •••• 4821
            </Text>
            <Line>
              <Field label="Card holder">Mara Ellison</Field>
              <Field label="Expires" end>
                09/29
              </Field>
            </Line>
          </Wallet.Card>

          {/* Fields of a card that is not out must not be sent: they are not mounted. */}
          {['tideline', 'fernhollow'].map((card) => (
            <Wallet.Details key={card} value={card} keepMounted={false}>
              <TextInput label="Security code" name="code" placeholder="123" required />
            </Wallet.Details>
          ))}
        </Wallet>

        <Stack>
          <Text fw={700}>Two tickets, Night Orchard</Text>
          <Facts
            rows={[
              ['Tickets', '€ 64.00'],
              ['Service', '€ 3.50'],
              ['Total', '€ 67.50'],
            ]}
          />
          <Group>
            <Button type="submit">Pay € 67.50</Button>
            <Text size="sm">{sent}</Text>
          </Group>
        </Stack>
      </SimpleGrid>
    </form>
  );
}

export const checkout: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
