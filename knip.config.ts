import { createKnipConfig } from '@ankhorage/devtools/knip';

import packageJson from './package.json';

export default createKnipConfig({
  entry: [
    ...Object.values(packageJson.exports).flatMap((entry) =>
      typeof entry === 'string'
        ? []
        : [entry.default.replace('./dist/', 'src/').replace(/\.js$/u, '.ts')],
    ),
    'docs/readme-usage.ts',
    'scripts/**/*.ts',
    'tests/**/*.test.ts',
  ],
  ignoreFiles: ['examples/**', 'paradox.config.ts'],
  // Ankh is consumed as package metadata when generating standalone example devDependencies.
  ignoreDependencies: ['react-native-pager-view', 'react-native-tab-view'],
});
