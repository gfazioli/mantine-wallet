import {
  getBaseValue,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  rem,
  useMantineTheme,
  type StyleProp,
} from '@mantine/core';
import React from 'react';
import type { WalletBaseProps } from './Wallet';

type WalletDimensions = Pick<
  WalletBaseProps,
  'cardWidth' | 'ratio' | 'stackOffset' | 'pileOffset' | 'peek'
>;

const VARIABLES: Record<keyof WalletDimensions, [string, (value: number | string) => string]> = {
  cardWidth: ['--wallet-card-width', rem],
  ratio: ['--wallet-ratio', String],
  stackOffset: ['--wallet-stack-offset', rem],
  pileOffset: ['--wallet-pile-offset', rem],
  peek: ['--wallet-peek', rem],
};

const DIMENSIONS = keys(VARIABLES);

interface WalletMediaVariablesProps extends WalletDimensions {
  selector: string;

  /** What an object with no `base` starts from */
  defaults: Record<keyof WalletDimensions, number>;
}

/** The responsive props in a style sheet: an inline value would win over its media queries. */
export function WalletMediaVariables({
  selector,
  defaults,
  ...dimensions
}: WalletMediaVariablesProps) {
  const theme = useMantineTheme();

  const styles: Record<string, string> = {};
  const queries: Record<string, Record<string, string>> = {};

  DIMENSIONS.forEach((prop) => {
    const [variable, toCss] = VARIABLES[prop];
    const value = dimensions[prop] as StyleProp<number | string> | undefined;
    styles[variable] = toCss(getBaseValue(value) ?? defaults[prop]);

    if (typeof value === 'object' && value !== null) {
      keys(theme.breakpoints).forEach((breakpoint) => {
        const at = (value as Record<string, number | string | undefined>)[breakpoint];
        if (at !== undefined) {
          queries[breakpoint] = { ...queries[breakpoint], [variable]: toCss(at) };
        }
      });
    }
  });

  const media = getSortedBreakpoints(keys(queries), theme.breakpoints).map((breakpoint) => ({
    query: `(min-width: ${theme.breakpoints[breakpoint.value]})`,
    styles: queries[breakpoint.value],
  }));

  return <InlineStyles styles={styles} media={media} selector={selector} />;
}
