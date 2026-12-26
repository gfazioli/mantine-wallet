import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconCup, IconLeaf, IconMoonFilled, IconRipple, IconWind } from '@tabler/icons-react';
import {
  Barcode,
  Chip,
  Contours,
  Facts,
  Field,
  Head,
  Line,
  Orchard,
  Route,
  Routes,
  Stamps,
  Steam,
  Waves,
} from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Text } from '@mantine/core';
import { IconCup, IconLeaf, IconMoonFilled, IconRipple, IconWind } from '@tabler/icons-react';
import {
  Barcode,
  Chip,
  Contours,
  Facts,
  Field,
  Head,
  Line,
  Orchard,
  Route,
  Routes,
  Stamps,
  Steam,
  Waves,
} from './kit';

function Demo() {
  return (
    <Wallet cardWidth={360} mx="auto">
      <Wallet.Card
        value="fernhollow"
        label="Fernhollow, credit card ending in 4821"
        color="gray.8"
        artwork={<Contours />}
      >
        <Head icon={<IconLeaf size={20} />} name="Fernhollow" kind="Credit" />
        <Chip />
        <Text ff="monospace" mt="auto">
          •••• •••• •••• 4821
        </Text>
        <Line>
          <Field label="Card holder">Mara Ellison</Field>
          <Field label="Expires" end>
            09/29
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Pass
        value="windrow"
        label="Windrow Air, boarding pass Lisbon to Oslo"
        color="indigo"
        artwork={<Routes />}
        stub={<Barcode />}
      >
        <Head icon={<IconWind size={20} />} name="Windrow Air" kind="Boarding pass" />
        <Route from={['Lisbon', 'LIS']} to={['Oslo', 'OSL']} />
        <Line>
          <Field label="Gate">B22</Field>
          <Field label="Boards">10:45</Field>
          <Field label="Seat" end>
            14A
          </Field>
        </Line>
      </Wallet.Pass>

      <Wallet.Card
        value="orchard"
        label="Night Orchard, concert ticket for 14 March"
        color="yellow.5"
        artwork={<Orchard />}
      >
        <Head icon={<IconMoonFilled size={18} />} name="Night Orchard" kind="Ticket" />
        <Text fz={27} fw={800} lh={1.02} mt="auto">
          Live at the
          <br />
          Glasshouse
        </Text>
        <Line>
          <Field label="Doors">14 Mar, 19:30</Field>
          <Field label="Row" end>
            F 12
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Card
        value="kettle"
        label="Slow Kettle, coffee card with 7 of 10 stamps"
        color="teal.9"
        artwork={<Steam />}
      >
        <Head icon={<IconCup size={20} />} name="Slow Kettle" kind="Coffee card" />
        <Stamps count={7} of={10} />
        <Line>
          <Field label="Next free cup">3 to go</Field>
        </Line>
      </Wallet.Card>

      <Wallet.Card
        value="tideline"
        label="Tideline, swim club membership"
        color="pink"
        artwork={<Waves />}
      >
        <Head icon={<IconRipple size={20} />} name="Tideline" kind="Member" />
        <Line>
          <Field label="Swim club">Mara Ellison</Field>
          <Field label="Lane" end>
            4
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Details value="fernhollow">
        <Facts
          rows={[
            ['Slow Kettle, coffee', '€ 3.40'],
            ['Tideline, day swim', '€ 9.00'],
            ['Windrow Air, refund', '+ € 48.00'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="windrow">
        <Facts
          rows={[
            ['Flight', 'WA 208'],
            ['Terminal', '1'],
            ['Baggage', '1 × 23 kg'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="orchard">
        <Facts
          rows={[
            ['Section', 'Stalls'],
            ['Order', 'A-20417'],
            ['Entrance', 'North gate'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="kettle">
        <Facts
          rows={[
            ['Last visit', 'Today, 08:12'],
            ['Member since', '2024'],
            ['Favourite', 'Flat white'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="tideline">
        <Facts
          rows={[
            ['Plan', 'Mornings'],
            ['Next session', 'Tue, 07:00'],
            ['Renews', '1 June'],
          ]}
        />
      </Wallet.Details>
    </Wallet>
  );
}
`;

function Demo() {
  return (
    <Wallet cardWidth={360} mx="auto">
      <Wallet.Card
        value="fernhollow"
        label="Fernhollow, credit card ending in 4821"
        color="gray.8"
        artwork={<Contours />}
      >
        <Head icon={<IconLeaf size={20} />} name="Fernhollow" kind="Credit" />
        <Chip />
        <Text ff="monospace" mt="auto">
          •••• •••• •••• 4821
        </Text>
        <Line>
          <Field label="Card holder">Mara Ellison</Field>
          <Field label="Expires" end>
            09/29
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Pass
        value="windrow"
        label="Windrow Air, boarding pass Lisbon to Oslo"
        color="indigo"
        artwork={<Routes />}
        stub={<Barcode />}
      >
        <Head icon={<IconWind size={20} />} name="Windrow Air" kind="Boarding pass" />
        <Route from={['Lisbon', 'LIS']} to={['Oslo', 'OSL']} />
        <Line>
          <Field label="Gate">B22</Field>
          <Field label="Boards">10:45</Field>
          <Field label="Seat" end>
            14A
          </Field>
        </Line>
      </Wallet.Pass>

      <Wallet.Card
        value="orchard"
        label="Night Orchard, concert ticket for 14 March"
        color="yellow.5"
        artwork={<Orchard />}
      >
        <Head icon={<IconMoonFilled size={18} />} name="Night Orchard" kind="Ticket" />
        <Text fz={27} fw={800} lh={1.02} mt="auto">
          Live at the
          <br />
          Glasshouse
        </Text>
        <Line>
          <Field label="Doors">14 Mar, 19:30</Field>
          <Field label="Row" end>
            F 12
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Card
        value="kettle"
        label="Slow Kettle, coffee card with 7 of 10 stamps"
        color="teal.9"
        artwork={<Steam />}
      >
        <Head icon={<IconCup size={20} />} name="Slow Kettle" kind="Coffee card" />
        <Stamps count={7} of={10} />
        <Line>
          <Field label="Next free cup">3 to go</Field>
        </Line>
      </Wallet.Card>

      <Wallet.Card
        value="tideline"
        label="Tideline, swim club membership"
        color="pink"
        artwork={<Waves />}
      >
        <Head icon={<IconRipple size={20} />} name="Tideline" kind="Member" />
        <Line>
          <Field label="Swim club">Mara Ellison</Field>
          <Field label="Lane" end>
            4
          </Field>
        </Line>
      </Wallet.Card>

      <Wallet.Details value="fernhollow">
        <Facts
          rows={[
            ['Slow Kettle, coffee', '€ 3.40'],
            ['Tideline, day swim', '€ 9.00'],
            ['Windrow Air, refund', '+ € 48.00'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="windrow">
        <Facts
          rows={[
            ['Flight', 'WA 208'],
            ['Terminal', '1'],
            ['Baggage', '1 × 23 kg'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="orchard">
        <Facts
          rows={[
            ['Section', 'Stalls'],
            ['Order', 'A-20417'],
            ['Entrance', 'North gate'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="kettle">
        <Facts
          rows={[
            ['Last visit', 'Today, 08:12'],
            ['Member since', '2024'],
            ['Favourite', 'Flat white'],
          ]}
        />
      </Wallet.Details>
      <Wallet.Details value="tideline">
        <Facts
          rows={[
            ['Plan', 'Mornings'],
            ['Next session', 'Tue, 07:00'],
            ['Renews', '1 June'],
          ]}
        />
      </Wallet.Details>
    </Wallet>
  );
}

export const hero: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
