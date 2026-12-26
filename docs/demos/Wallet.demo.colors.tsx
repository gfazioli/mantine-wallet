import { Wallet } from '@gfazioli/mantine-wallet';
import { ColorInput, Stack, Switch, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { Field, Head, Line } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { ColorInput, Stack, Switch, Text } from '@mantine/core';
import { useState } from 'react';
import { Field, Head, Line } from './kit';

const swatches = ['#1971c2', '#0ca678', '#fab005', '#f76707', '#e64980', '#7048e8', '#212529'];

function Demo() {
  const [color, setColor] = useState('#fab005');
  const [autoContrast, setAutoContrast] = useState(true);

  return (
    <Stack maw={340} mx="auto" gap="lg">
      <ColorInput
        label="color"
        value={color}
        onChange={(next) => next && setColor(next)}
        swatches={swatches}
        withEyeDropper={false}
      />
      <Switch
        label="autoContrast"
        checked={autoContrast}
        onChange={(event) => setAutoContrast(event.currentTarget.checked)}
      />
      <Wallet defaultValue="card" autoContrast={autoContrast}>
        <Wallet.Card value="card" label="Sample card" color={color}>
          <Head name="Any color" kind="Sample" />
          <Text ff="monospace" mt="auto">
            •••• 0000
          </Text>
          <Line>
            <Field label="Fill and text">From one prop</Field>
          </Line>
        </Wallet.Card>
      </Wallet>
    </Stack>
  );
}
`;

const swatches = ['#1971c2', '#0ca678', '#fab005', '#f76707', '#e64980', '#7048e8', '#212529'];

function Demo() {
  const [color, setColor] = useState('#fab005');
  const [autoContrast, setAutoContrast] = useState(true);

  return (
    <Stack maw={340} mx="auto" gap="lg">
      <ColorInput
        label="color"
        value={color}
        onChange={(next) => next && setColor(next)}
        swatches={swatches}
        withEyeDropper={false}
      />
      <Switch
        label="autoContrast"
        checked={autoContrast}
        onChange={(event) => setAutoContrast(event.currentTarget.checked)}
      />
      <Wallet defaultValue="card" autoContrast={autoContrast}>
        <Wallet.Card value="card" label="Sample card" color={color}>
          <Head name="Any color" kind="Sample" />
          <Text ff="monospace" mt="auto">
            •••• 0000
          </Text>
          <Line>
            <Field label="Fill and text">From one prop</Field>
          </Line>
        </Wallet.Card>
      </Wallet>
    </Stack>
  );
}

export const colors: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
