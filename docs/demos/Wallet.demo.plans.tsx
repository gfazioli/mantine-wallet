import { Wallet } from '@gfazioli/mantine-wallet';
import { Button } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Field, Head, Line } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Button } from '@mantine/core';
import { Field, Head, Line } from './kit';

const tiers = [
  { value: 'free', name: 'Free', price: '€ 0 a month', seats: '1', projects: '3' },
  { value: 'team', name: 'Team', price: '€ 12 a month', seats: '10', projects: 'Unlimited' },
  { value: 'studio', name: 'Studio', price: '€ 40 a month', seats: '50', projects: 'Unlimited' },
];

function Demo() {
  return (
    <Wallet defaultValue="team" ariaLabel="Plans" mx="auto">
      {tiers.map((plan) => (
        <Wallet.Card key={plan.value} value={plan.value} label={\`\${plan.name}, \${plan.price}\`}>
          <Head name={plan.name} kind={plan.price} />
          <Line>
            <Field label="Seats">{plan.seats}</Field>
            <Field label="Projects" end>
              {plan.projects}
            </Field>
          </Line>
          <Button fullWidth mt="md">
            Choose {plan.name}
          </Button>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}
`;

const tiers = [
  { value: 'free', name: 'Free', price: '€ 0 a month', seats: '1', projects: '3' },
  { value: 'team', name: 'Team', price: '€ 12 a month', seats: '10', projects: 'Unlimited' },
  { value: 'studio', name: 'Studio', price: '€ 40 a month', seats: '50', projects: 'Unlimited' },
];

function Demo() {
  return (
    <Wallet defaultValue="team" ariaLabel="Plans" mx="auto">
      {tiers.map((plan) => (
        <Wallet.Card key={plan.value} value={plan.value} label={`${plan.name}, ${plan.price}`}>
          <Head name={plan.name} kind={plan.price} />
          <Line>
            <Field label="Seats">{plan.seats}</Field>
            <Field label="Projects" end>
              {plan.projects}
            </Field>
          </Line>
          <Button fullWidth mt="md">
            Choose {plan.name}
          </Button>
        </Wallet.Card>
      ))}
    </Wallet>
  );
}

export const plans: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
