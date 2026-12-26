import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { WalletStylesApi } from '../styles-api/Wallet.styles-api';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Text } from '@mantine/core';

function Demo() {
  return (
    <Wallet defaultValue="windrow" mx="auto"{{props}}>
      <Wallet.Card
        value="tideline"
        label="Tideline, member"
        color="pink"
        artwork={<Box h="100%" bg="linear-gradient(to top, rgb(0 0 0 / 0.4), transparent)" />}
      >
        <Text fw={700}>Tideline</Text>
      </Wallet.Card>
      <Wallet.Pass value="windrow" label="Windrow Air, pass" color="indigo" stub="Gate B12">
        <Text fw={700}>Windrow Air</Text>
      </Wallet.Pass>
      <Wallet.Details value="windrow">
        <Text>Boarding closes at 10:40</Text>
      </Wallet.Details>
    </Wallet>
  );
}
`;

function Demo(props: any) {
  return (
    <Wallet defaultValue="windrow" mx="auto" {...props}>
      <Wallet.Card
        value="tideline"
        label="Tideline, member"
        color="pink"
        artwork={<Box h="100%" bg="linear-gradient(to top, rgb(0 0 0 / 0.4), transparent)" />}
      >
        <Text fw={700}>Tideline</Text>
      </Wallet.Card>
      <Wallet.Pass value="windrow" label="Windrow Air, pass" color="indigo" stub="Gate B12">
        <Text fw={700}>Windrow Air</Text>
      </Wallet.Pass>
      <Wallet.Details value="windrow">
        <Text>Boarding closes at 10:40</Text>
      </Wallet.Details>
    </Wallet>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  component: Demo,
  code,
  data: WalletStylesApi,
};
