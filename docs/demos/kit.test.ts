import { expect, it } from '@jest/globals';
import { KIT_FILE } from './_kit.source';
import { readFileSync } from 'fs';
import { join } from 'path';

it('shows the code that the demos run', () => {
  const file = readFileSync(join(__dirname, '_kit.tsx'), 'utf8');
  expect(KIT_FILE.code.trim()).toBe(file.trim());
});
