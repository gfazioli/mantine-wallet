import { Wallet } from '@gfazioli/mantine-wallet';
import { MantineDemo } from '@mantinex/demo';
import { WalletStylesApi } from '../styles-api/Wallet.styles-api';
import { Barcode, Facts, Head, Waves } from './_kit';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Barcode, Facts, Head, Waves } from './kit';

function Demo() {
  return (
    <Wallet defaultValue="windrow" mx="auto"{{props}}>
      <Wallet.Card value="tideline" label="Tideline, member" color="pink" artwork={<Waves />}>
        <Head name="Tideline" kind="Member" />
      </Wallet.Card>
      <Wallet.Pass value="windrow" label="Windrow Air, pass" color="indigo" stub={<Barcode />}>
        <Head name="Windrow Air" kind="Pass" />
      </Wallet.Pass>
      <Wallet.Details value="windrow">
        <Facts rows={[['Terminal', '1']]} />
      </Wallet.Details>
    </Wallet>
  );
}
`;

function Demo(props: any) {
  return (
    <Wallet defaultValue="windrow" mx="auto" {...props}>
      <Wallet.Card value="tideline" label="Tideline, member" color="pink" artwork={<Waves />}>
        <Head name="Tideline" kind="Member" />
      </Wallet.Card>
      <Wallet.Pass value="windrow" label="Windrow Air, pass" color="indigo" stub={<Barcode />}>
        <Head name="Windrow Air" kind="Pass" />
      </Wallet.Pass>
      <Wallet.Details value="windrow">
        <Facts rows={[['Terminal', '1']]} />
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
