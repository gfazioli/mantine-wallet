import { Wallet } from '@gfazioli/mantine-wallet';
import { MantineDemo } from '@mantinex/demo';
import { IconWind } from '@tabler/icons-react';
import { Barcode, Field, Head, Line, Route, Routes } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { IconWind } from '@tabler/icons-react';
import { Barcode, Field, Head, Line, Route, Routes } from './kit';

function Demo() {
  return (
    <Wallet gyroscopeEnabled mx="auto">
      <Wallet.Card value="lounge" label="Windrow Air, lounge card" color="gray.8">
        <Head name="Windrow Lounge" kind="Member" />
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
          <Field label="Seat" end>
            14A
          </Field>
        </Line>
      </Wallet.Pass>
    </Wallet>
  );
}
`;

function Demo() {
  return (
    <Wallet gyroscopeEnabled mx="auto">
      <Wallet.Card value="lounge" label="Windrow Air, lounge card" color="gray.8">
        <Head name="Windrow Lounge" kind="Member" />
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
          <Field label="Seat" end>
            14A
          </Field>
        </Line>
      </Wallet.Pass>
    </Wallet>
  );
}

export const gyroscope: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
