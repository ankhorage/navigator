export {};

const platform = {
  dependencies: {
    '@ankhorage/contracts': '^28.6.0',
    '@ankhorage/expo-runtime': '7.0.2',
    '@ankhorage/surface': '9.4.6',
    expo: '57.0.31',
    'expo-router': '57.0.24',
    react: '19.2.3',
    'react-dom': '19.2.3',
    'react-native': '0.86.3',
    'react-native-gesture-handler': '~2.32.0',
    'react-native-reanimated': '4.5.1',
    'react-native-safe-area-context': '~5.10.1',
    'react-native-web': '0.21.3',
    'react-native-worklets': '0.10.1',
  },
  expected: {
    contracts: '28.7.0',
    expoRuntime: '7.0.2',
    react: '19.2.3',
    reactDom: '19.2.3',
    surface: '9.4.6',
  },
  expoRouterVersion: '57.0.24',
  sdkMajor: 57,
};

const result = Bun.spawnSync({
  cmd: ['bun', 'scripts/verify-expo-consumer.ts', JSON.stringify(platform)],
  stderr: 'inherit',
  stdout: 'inherit',
});

process.exit(result.exitCode);
