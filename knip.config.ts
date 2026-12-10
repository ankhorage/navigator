import { createKnipConfig } from '@ankhorage/devtools/knip';

import { getNavigatorSourceEntrypoints } from './scripts/utils/getNavigatorSourceEntrypoints';

export default createKnipConfig({
  entry: [
    ...getNavigatorSourceEntrypoints(),
    'docs/readme-usage.ts',
    'scripts/**/*.ts',
    'tests/**/*.test.ts',
  ],
  ignoreFiles: ['examples/**', 'paradox.config.ts'],
  // Ankh is consumed as package metadata when generating standalone example devDependencies.
  ignoreDependencies: ['react-native-pager-view', 'react-native-tab-view'],
});
