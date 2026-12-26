import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { Head } from './kit';

const colors = [
  'gray.8',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
  'red',
  'pink',
  'grape',
];

function Demo() {
  return (
    <Wallet h={620} ariaLabel="API keys" mx="auto">
      {colors.map((color, i) => (
        <Wallet.Card
          key={color}
          value={\`key-\${i + 1}\`}
          label={\`API key \${i + 1}\`}
          color={color}
        >
          <Head name={\`Key \${i + 1}\`} kind="API key" />
          <Text ff="monospace" mt="auto">
            sample-key-{i + 1}
          </Text>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}
`;

const colors = [
  'gray.8',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
  'red',
  'pink',
  'grape',
];

function Demo() {
  return (
    <Wallet h={620} ariaLabel="API keys" mx="auto">
      {colors.map((color, i) => (
        <Wallet.Card key={color} value={`key-${i + 1}`} label={`API key ${i + 1}`} color={color}>
          <Head name={`Key ${i + 1}`} kind="API key" />
          <Text ff="monospace" mt="auto">
            sample-key-{i + 1}
          </Text>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}

export const manyCards: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
