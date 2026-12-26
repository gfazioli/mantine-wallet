import { Wallet } from '@gfazioli/mantine-wallet';
import { MantineDemo } from '@mantinex/demo';
import { Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Head } from './kit';

const cards = [
  { value: 'fernhollow', name: 'Fernhollow', kind: 'Credit', color: 'gray.8' },
  { value: 'windrow', name: 'Windrow Air', kind: 'Miles', color: 'indigo' },
  { value: 'orchard', name: 'Night Orchard', kind: 'Season ticket', color: 'yellow.5' },
  { value: 'kettle', name: 'Slow Kettle', kind: 'Coffee card', color: 'teal.9' },
  { value: 'tideline', name: 'Tideline', kind: 'Member', color: 'pink' },
];

function Demo() {
  return (
    <Wallet{{props}} mx="auto">
      {cards.map((card) => (
        <Wallet.Card
          key={card.value}
          value={card.value}
          label={\`\${card.name}, \${card.kind}\`}
          color={card.color}
        >
          <Head name={card.name} kind={card.kind} />
        </Wallet.Card>
      ))}
    </Wallet>
  );
}
`;

const cards = [
  { value: 'fernhollow', name: 'Fernhollow', kind: 'Credit', color: 'gray.8' },
  { value: 'windrow', name: 'Windrow Air', kind: 'Miles', color: 'indigo' },
  { value: 'orchard', name: 'Night Orchard', kind: 'Season ticket', color: 'yellow.5' },
  { value: 'kettle', name: 'Slow Kettle', kind: 'Coffee card', color: 'teal.9' },
  { value: 'tideline', name: 'Tideline', kind: 'Member', color: 'pink' },
];

function Demo(props: any) {
  return (
    <Wallet {...props} mx="auto">
      {cards.map((card) => (
        <Wallet.Card
          key={card.value}
          value={card.value}
          label={`${card.name}, ${card.kind}`}
          color={card.color}
        >
          <Head name={card.name} kind={card.kind} />
        </Wallet.Card>
      ))}
    </Wallet>
  );
}

const number = (prop: string, value: number, min: number, max: number, step: number) =>
  ({ type: 'number', prop, initialValue: value, libraryValue: value, min, max, step }) as const;
const boolean = (prop: string, value: boolean) =>
  ({ type: 'boolean', prop, initialValue: value, libraryValue: value }) as const;
const size = (prop: string, value: string) =>
  ({ type: 'size', prop, initialValue: value, libraryValue: value }) as const;

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  controls: [
    number('cardWidth', 340, 240, 420, 10),
    number('ratio', 1.586, 1, 2.4, 0.05),
    number('stackOffset', 56, 32, 96, 2),
    number('pileOffset', 8, 0, 16, 1),
    number('peek', 56, 24, 110, 2),
    size('gap', 'md'),
    size('radius', 'lg'),
    size('shadow', 'md'),
    boolean('withSheen', true),
    boolean('allowDeselect', true),
  ],
};
