export {};

const platform = {
  dependencies: {
    '@ankhorage/contracts': '^28.6.0',
    '@ankhorage/expo-runtime': '9.0.5',
    '@ankhorage/surface': '10.0.1',
    expo: '58.1.3',
    'expo-router': '58.1.0',
    react: '19.3.0',
    'react-dom': '19.3.0',
    'react-native': '0.88.2',
    'react-native-gesture-handler': '~3.3.0',
    'react-native-reanimated': '4.7.1',
    'react-native-safe-area-context': '~5.11.1',
    'react-native-web': '0.21.4',
    'react-native-worklets': '0.13.0',
  },
  expected: {
    contracts: '28.7.0',
    expoRuntime: '9.0.5',
    react: '19.3.0',
    reactDom: '19.3.0',
    surface: '10.0.1',
  },
  expoRouterVersion: '58.1.0',
  sdkMajor: 58,
};

const result = Bun.spawnSync({
  cmd: ['bun', 'scripts/verify-expo-consumer.ts', JSON.stringify(platform)],
  stderr: 'inherit',
  stdout: 'inherit',
});

process.exit(result.exitCode);
