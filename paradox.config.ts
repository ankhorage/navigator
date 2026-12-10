import { defineParadoxConfig } from '@ankhorage/paradox';

import { getNavigatorSourceEntrypoints } from './scripts/utils/getNavigatorSourceEntrypoints';

export default defineParadoxConfig({
  mode: 'write',

  docs: {
    title: 'NAVIGATOR',
    description:
      'Standalone manifest-driven Navigator capability for cataloging, validating, planning, generating, and verifying Expo Router navigation.',
    usage: {
      entrypoints: ['docs/readme-usage.ts'],
    },
  },

  package: {
    root: '.',
    entrypoints: getNavigatorSourceEntrypoints(),
  },

  output: {
    dir: './paradox',
  },
});
