import { Flip } from '@gfazioli/mantine-flip';
import { Wallet } from '@gfazioli/mantine-wallet';
import { Button, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Head } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Flip } from '@gfazioli/mantine-flip';
import { Wallet } from '@gfazioli/mantine-wallet';
import { Button, Text } from '@mantine/core';
import { Head } from './kit';
import '@gfazioli/mantine-flip/styles.css';

function Demo() {
  return (
    <Wallet defaultValue="fernhollow" mx="auto">
      <Wallet.Card value="kettle" label="Slow Kettle, coffee card" color="teal.9">
        <Head name="Slow Kettle" kind="Coffee card" />
      </Wallet.Card>
      <Wallet.Card
        value="fernhollow"
        label="Fernhollow, credit card ending in 4821"
        color="violet"
      >
        <Head name="Fernhollow" kind="Credit" />
        <Flip w="100%" h={120} mt="auto">
          <Flip.Front>
            <Text ff="monospace" py="lg">
              •••• •••• •••• 4821
            </Text>
            <Flip.Target>
              <Button size="xs" variant="white" color="dark">
                Show the security code
              </Button>
            </Flip.Target>
          </Flip.Front>
          <Flip.Back>
            <Text ff="monospace" py="lg">
              Security code 123
            </Text>
            <Flip.Target>
              <Button size="xs" variant="white" color="dark">
                Hide it
              </Button>
            </Flip.Target>
          </Flip.Back>
        </Flip>
      </Wallet.Card>
    </Wallet>
  );
}
`;

function Demo() {
  return (
    <Wallet defaultValue="fernhollow" mx="auto">
      <Wallet.Card value="kettle" label="Slow Kettle, coffee card" color="teal.9">
        <Head name="Slow Kettle" kind="Coffee card" />
      </Wallet.Card>
      <Wallet.Card value="fernhollow" label="Fernhollow, credit card ending in 4821" color="violet">
        <Head name="Fernhollow" kind="Credit" />
        <Flip w="100%" h={120} mt="auto">
          <Flip.Front>
            <Text ff="monospace" py="lg">
              •••• •••• •••• 4821
            </Text>
            <Flip.Target>
              <Button size="xs" variant="white" color="dark">
                Show the security code
              </Button>
            </Flip.Target>
          </Flip.Front>
          <Flip.Back>
            <Text ff="monospace" py="lg">
              Security code 123
            </Text>
            <Flip.Target>
              <Button size="xs" variant="white" color="dark">
                Hide it
              </Button>
            </Flip.Target>
          </Flip.Back>
        </Flip>
      </Wallet.Card>
    </Wallet>
  );
}

export const flip: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
