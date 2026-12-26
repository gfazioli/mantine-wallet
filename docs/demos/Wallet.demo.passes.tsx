import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Group, SimpleGrid, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconMoonFilled, IconWind } from '@tabler/icons-react';
import { Barcode, Field, Head, Line, Orchard, Route, Routes } from './_kit';
import { KIT_FILE } from './_kit.source';

const code = `
import { Wallet } from '@gfazioli/mantine-wallet';
import { Box, Group, SimpleGrid, Text } from '@mantine/core';
import { IconMoonFilled, IconWind } from '@tabler/icons-react';
import { Barcode, Field, Head, Line, Orchard, Route, Routes } from './kit';

const dots = 'radial-gradient(circle, var(--mantine-color-dimmed) 1.5px, transparent 2px)';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
      <Box p="lg" style={{ background: \`\${dots} 0 0 / 16px 16px\` }}>
        <Wallet defaultValue="windrow" mx="auto">
          <Wallet.Pass
            value="windrow"
            label="Windrow Air, boarding pass Lisbon to Oslo"
            color="indigo"
            artwork={<Routes />}
            stub={<Barcode />}
          >
            <Head icon={<IconWind size={20} />} name="Windrow Air" kind="Pass" />
            <Route from={['Lisbon', 'LIS']} to={['Oslo', 'OSL']} />
          </Wallet.Pass>
        </Wallet>
      </Box>

      <Box p="lg" bg="linear-gradient(200deg, #ffd8a8, #faa2c1 42%, #9775fa)">
        <Wallet defaultValue="orchard" mx="auto">
          <Wallet.Pass
            value="orchard"
            label="Night Orchard, concert ticket for 14 March"
            color="grape"
            perforation="holes"
            stubSize={72}
            artwork={<Orchard ink="#fff" />}
            stub={
              <Group justify="space-between" w="100%">
                <Field label="Doors">14 Mar, 19:30</Field>
                <Field label="Row" end>
                  F 12
                </Field>
              </Group>
            }
          >
            <Head icon={<IconMoonFilled size={18} />} name="Night Orchard" kind="Ticket" />
            <Text fz={27} fw={800} lh={1.02} mt="auto" py="md">
              Live at the
              <br />
              Glasshouse
            </Text>
          </Wallet.Pass>
        </Wallet>
      </Box>

      <Box p="lg" bg="var(--mantine-color-default-hover)">
        <Wallet defaultValue="parcel" mx="auto">
          <Wallet.Pass
            value="parcel"
            label="Parcel locker 17, held until Friday"
            notch={16}
            perforation={false}
            stubSize={72}
            stub={
              <Group justify="space-between" w="100%">
                <Field label="Ready since">Today, 09:40</Field>
                <Field label="Held until" end>
                  Friday
                </Field>
              </Group>
            }
          >
            <Head name="Parcel locker" kind="Pickup" />
            <Line>
              <Field label="Locker">17</Field>
              <Field label="Code" end>
                4 08 2
              </Field>
            </Line>
          </Wallet.Pass>
        </Wallet>
      </Box>
    </SimpleGrid>
  );
}
`;

const dots = 'radial-gradient(circle, var(--mantine-color-dimmed) 1.5px, transparent 2px)';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
      <Box p="lg" style={{ background: `${dots} 0 0 / 16px 16px` }}>
        <Wallet defaultValue="windrow" mx="auto">
          <Wallet.Pass
            value="windrow"
            label="Windrow Air, boarding pass Lisbon to Oslo"
            color="indigo"
            artwork={<Routes />}
            stub={<Barcode />}
          >
            <Head icon={<IconWind size={20} />} name="Windrow Air" kind="Pass" />
            <Route from={['Lisbon', 'LIS']} to={['Oslo', 'OSL']} />
          </Wallet.Pass>
        </Wallet>
      </Box>

      <Box p="lg" bg="linear-gradient(200deg, #ffd8a8, #faa2c1 42%, #9775fa)">
        <Wallet defaultValue="orchard" mx="auto">
          <Wallet.Pass
            value="orchard"
            label="Night Orchard, concert ticket for 14 March"
            color="grape"
            perforation="holes"
            stubSize={72}
            artwork={<Orchard ink="#fff" />}
            stub={
              <Group justify="space-between" w="100%">
                <Field label="Doors">14 Mar, 19:30</Field>
                <Field label="Row" end>
                  F 12
                </Field>
              </Group>
            }
          >
            <Head icon={<IconMoonFilled size={18} />} name="Night Orchard" kind="Ticket" />
            <Text fz={27} fw={800} lh={1.02} mt="auto" py="md">
              Live at the
              <br />
              Glasshouse
            </Text>
          </Wallet.Pass>
        </Wallet>
      </Box>

      <Box p="lg" bg="var(--mantine-color-default-hover)">
        <Wallet defaultValue="parcel" mx="auto">
          <Wallet.Pass
            value="parcel"
            label="Parcel locker 17, held until Friday"
            notch={16}
            perforation={false}
            stubSize={72}
            stub={
              <Group justify="space-between" w="100%">
                <Field label="Ready since">Today, 09:40</Field>
                <Field label="Held until" end>
                  Friday
                </Field>
              </Group>
            }
          >
            <Head name="Parcel locker" kind="Pickup" />
            <Line>
              <Field label="Locker">17</Field>
              <Field label="Code" end>
                4 08 2
              </Field>
            </Line>
          </Wallet.Pass>
        </Wallet>
      </Box>
    </SimpleGrid>
  );
}

export const passes: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, KIT_FILE],
  defaultExpanded: false,
};
