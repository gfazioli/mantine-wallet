// The code tab of _kit.tsx: keep the two equal.
const source = `import { Box, Group, Paper, Stack, Text } from '@mantine/core';
import { type ReactNode } from 'react';

/** First line of a card: what it is, and its kind. The strip you read in the stack. */
export function Head({ icon, name, kind }: { icon?: ReactNode; name: string; kind: string }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="xs" h={24}>
      <Group gap={8} wrap="nowrap">
        {icon}
        <Text fw={700} style={{ whiteSpace: 'nowrap' }}>
          {name}
        </Text>
      </Group>
      <Text size="xs" fw={600} style={{ whiteSpace: 'nowrap' }}>
        {kind}
      </Text>
    </Group>
  );
}

/** A small label over its value. */
export function Field({
  label,
  children,
  end,
}: {
  label: string;
  children: ReactNode;
  end?: boolean;
}) {
  return (
    <Box ta={end ? 'end' : undefined} lh={1.3}>
      <Text fz={11} fw={500} lh="inherit">
        {label}
      </Text>
      <Text size="sm" fw={650} lh="inherit">
        {children}
      </Text>
    </Box>
  );
}

/** Fields on one line, at the bottom of the card. */
export function Line({ children }: { children: ReactNode }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="sm" mt="auto" pt={14}>
      {children}
    </Group>
  );
}

/** Two columns of facts, for Wallet.Details. */
export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <Paper withBorder radius="md">
      {rows.map(([name, value], i) => (
        <Group
          key={name}
          justify="space-between"
          wrap="nowrap"
          px={14}
          py={9}
          style={i > 0 ? { borderTop: '1px solid var(--mantine-color-default-border)' } : undefined}
        >
          <Text size="sm">{name}</Text>
          <Text size="sm" fw={600}>
            {value}
          </Text>
        </Group>
      ))}
    </Paper>
  );
}

export function Route({ from, to }: { from: [string, string]; to: [string, string] }) {
  const stop = ([city, code]: [string, string], end = false) => (
    <Stack gap={0} align={end ? 'flex-end' : 'flex-start'}>
      <Text fz={11} fw={500}>
        {city}
      </Text>
      <Text fz={38} fw={300} lh={1}>
        {code}
      </Text>
    </Stack>
  );
  return (
    <Group justify="space-between" wrap="nowrap" py={14}>
      {stop(from)}
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M21.5 12c0-.9-.9-1.5-2-1.5H14L9 2.5H7l2.5 8H5L3.2 8H1.7l1.2 4-1.2 4h1.5L5 13.5h4.5l-2.5 8h2l5-8h5.5c1.1 0 2-.6 2-1.5Z" />
      </svg>
      {stop(to, true)}
    </Group>
  );
}

export function Chip() {
  return (
    <Box
      w={40}
      h={30}
      mt={14}
      style={{ borderRadius: 7, background: 'linear-gradient(135deg, #f3dc9b, #b98f3a)' }}
    />
  );
}

export function Stamps({ count, of }: { count: number; of: number }) {
  return (
    <Box
      role="img"
      aria-label={\`\${count} of \${of} stamps\`}
      mt="auto"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 24px)', gap: '8px 10px' }}
    >
      {Array.from({ length: of }, (_, i) => (
        <Box
          key={i}
          h={24}
          style={{
            borderRadius: '50%',
            border: \`1.5px \${i < count ? 'solid' : 'dashed'} currentColor\`,
            background: i < count ? 'currentColor' : undefined,
          }}
        />
      ))}
    </Box>
  );
}

/** A pattern of bars: it encodes nothing. */
export function Barcode() {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const bars: { x: number; width: number }[] = [];
  let x = 0;
  for (let i = 0; i < 58; i++) {
    const width = 1 + Math.floor(random() * 3);
    bars.push({ x, width });
    x += width + 1 + Math.floor(random() * 2);
  }
  return (
    <Box bg="white" w="100%" h={52} px={12} py={7} style={{ borderRadius: 4 }}>
      <svg
        width="100%"
        height="100%"
        viewBox={\`0 0 \${x} 40\`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Sample barcode"
      >
        {bars.map((bar) => (
          <rect key={bar.x} x={bar.x} width={bar.width} height="40" />
        ))}
      </svg>
    </Box>
  );
}

/* ---- Artwork: painted under the sheen, so the light crosses it. ---- */

function Art({ height = 214, children }: { height?: number; children: ReactNode }) {
  return (
    <svg viewBox={\`0 0 340 \${height}\`} preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  );
}

export function Contours() {
  const line = (i: number) =>
    Array.from({ length: 37 }, (_, n) => {
      const x = n * 10 - 10;
      const y =
        262 -
        i * 15 +
        Math.sin(x / 58 + i * 0.32) * (15 - i * 0.3) +
        Math.sin(x / 21 + i * 0.9) * (1 + i * 0.22);
      return \`\${n ? 'L' : 'M'}\${x} \${y.toFixed(1)}\`;
    }).join('');
  return (
    <Art>
      <g fill="none" stroke="#fff" strokeWidth="0.8">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={line(i)} opacity={(0.32 - i * 0.012).toFixed(2)} />
        ))}
      </g>
    </Art>
  );
}

export function Routes() {
  return (
    <Art height={260}>
      <g fill="none" stroke="#fff">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={\`M-20 \${190 + i * 22} Q \${150 + i * 6} \${-70 + i * 30} 360 \${130 + i * 24}\`}
            opacity={(0.4 - i * 0.036).toFixed(2)}
          />
        ))}
      </g>
    </Art>
  );
}

export function Orchard({ ink = '#000' }: { ink?: string }) {
  const trees = [14, 55, 97, 136, 180, 221, 260, 304, 341];
  return (
    <Art>
      <circle cx="262" cy="92" r="66" fill="#fff" opacity="0.5" />
      <circle cx="262" cy="92" r="66" fill="none" stroke={ink} strokeOpacity="0.18" />
      <g fill={ink} opacity="0.16">
        {trees.map((x, i) => (
          <g key={x}>
            <path d={\`M\${x} 214V170\`} stroke={ink} strokeWidth="2.4" />
            <circle cx={x} cy={176 - ((i * 7) % 16)} r={13 + ((i * 5) % 10)} />
          </g>
        ))}
      </g>
    </Art>
  );
}

export function Steam() {
  return (
    <Art>
      <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={\`M\${214 + i * 24} 230c-26-34 26-58 0-92s26-58 0-92 26-50 0-84\`}
            opacity={(0.24 - i * 0.02).toFixed(2)}
          />
        ))}
      </g>
    </Art>
  );
}

export function Waves() {
  return (
    <Art>
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={\`M-20 \${96 + i * 22}c40-26 80-26 120 0s80 26 120 0 80-26 120 0 40 20 60 10V260H-20Z\`}
          fill="#fff"
          opacity="0.045"
          transform={\`translate(\${(i % 2) * -34} 0)\`}
        />
      ))}
    </Art>
  );
}
`;

export const KIT_FILE = { fileName: 'kit.tsx', language: 'tsx' as const, code: source };
