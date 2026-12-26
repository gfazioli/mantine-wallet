import { QRCode } from '@gfazioli/mantine-qr-code';
import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Group, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconRipple } from '@tabler/icons-react';
import { Field, Head, Line, Waves } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { QRCode } from '@gfazioli/mantine-qr-code';
import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Group, Stack } from '@mantine/core';
import { IconRipple } from '@tabler/icons-react';
import { Field, Head, Line, Waves } from './kit';
import '@gfazioli/mantine-qr-code/styles.css';

function Demo() {
  return (
    <Wallet defaultValue="pass" mx="auto">
      <Wallet.Pass
        value="pass"
        label="Tideline, swim club membership"
        color="pink"
        artwork={<Waves />}
        stubSize={132}
        stub={
          <Group justify="space-between" w="100%" wrap="nowrap">
            <Stack gap="xs">
              <Field label="Member">Mara Ellison</Field>
              <Field label="Number">TL-20417</Field>
            </Stack>
            {/* White on every side, or a scanner cannot find the code. */}
            <Box bg="white" p={8} style={{ borderRadius: 4 }}>
              <QRCode value="https://mantine-extensions.vercel.app" size={96} color="black" />
            </Box>
          </Group>
        }
      >
        <Head icon={<IconRipple size={20} />} name="Tideline" kind="Member" />
        <Line>
          <Field label="Plan">Mornings</Field>
          <Field label="Lane" end>
            4
          </Field>
        </Line>
      </Wallet.Pass>
    </Wallet>
  );
}
`;

function Demo() {
  return (
    <Wallet defaultValue="pass" mx="auto">
      <Wallet.Pass
        value="pass"
        label="Tideline, swim club membership"
        color="pink"
        artwork={<Waves />}
        stubSize={132}
        stub={
          <Group justify="space-between" w="100%" wrap="nowrap">
            <Stack gap="xs">
              <Field label="Member">Mara Ellison</Field>
              <Field label="Number">TL-20417</Field>
            </Stack>
            {/* White on every side, or a scanner cannot find the code. */}
            <Box bg="white" p={8} style={{ borderRadius: 4 }}>
              <QRCode value="https://mantine-extensions.vercel.app" size={96} color="black" />
            </Box>
          </Group>
        }
      >
        <Head icon={<IconRipple size={20} />} name="Tideline" kind="Member" />
        <Line>
          <Field label="Plan">Mornings</Field>
          <Field label="Lane" end>
            4
          </Field>
        </Line>
      </Wallet.Pass>
    </Wallet>
  );
}

export const qrCode: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
