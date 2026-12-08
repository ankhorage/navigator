import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import { describe, expect, test } from 'bun:test';

import { getNavigatorCatalog } from '../src/features/catalog/composition/getNavigatorCatalog';
import { NAVIGATOR_PACKAGE_METADATA } from '../src/metadata';

async function collectProductionTypeScriptFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const full = join(directory, entry.name);
      if (entry.isDirectory()) return collectProductionTypeScriptFiles(full);
      return ['.ts', '.tsx'].includes(extname(entry.name)) && !entry.name.endsWith('.test.ts')
        ? [full]
        : [];
    }),
  );
  return nested.flat();
}

describe('@ankhorage/navigator package boundary', () => {
  test('publishes truthful standalone capability metadata', () => {
    expect(NAVIGATOR_PACKAGE_METADATA.packageName).toBe('@ankhorage/navigator');
    expect(NAVIGATOR_PACKAGE_METADATA.manifestProperty).toBe('navigator');
    expect(NAVIGATOR_PACKAGE_METADATA.precedence).toEqual([
      'platform override',
      'node configuration',
      'manifest default',
      'stable default',
    ]);
    const catalog = getNavigatorCatalog();
    const capabilities = catalog.capabilities;
    expect(capabilities.find(({ id }) => id === 'stack.javascript')).toMatchObject({
      topology: 'stack',
      implementation: 'javascript',
    });
    expect(capabilities.find(({ id }) => id === 'stack.experimental')).toMatchObject({
      topology: 'stack',
      implementation: 'experimental',
      stability: 'alpha',
    });
    expect(capabilities.find(({ id }) => id === 'split-view.three-column')).toMatchObject({
      topology: 'split-view',
      presentation: 'three-column',
      stability: 'alpha',
    });
    expect(capabilities.find(({ id }) => id === 'custom.registered')).toMatchObject({
      topology: 'custom',
      stability: 'stable',
    });
    expect(catalog.presets.find(({ id }) => id === 'drawer')).toEqual({
      id: 'drawer',
      description: 'Drawer root with direct routes and no forced Stack.',
      topology: ['drawer'],
    });
    expect(
      capabilities
        .find(({ id }) => id === 'drawer')
        ?.dependencies.map(({ packageName }) => packageName),
    ).toEqual([
      'expo-router',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
    ]);
  });

  test('keeps capability-owned peer ranges compatible with newer development baselines', async () => {
    const packageJson = (await Bun.file(join(process.cwd(), 'package.json')).json()) as {
      readonly devDependencies?: Readonly<Record<string, string>>;
      readonly peerDependencies?: Readonly<Record<string, string>>;
    };

    expect(packageJson.peerDependencies?.['@ankhorage/surface']).toBeUndefined();
    expect(packageJson.devDependencies?.['@ankhorage/surface']).toBeUndefined();
    const reactDomPeer = packageJson.peerDependencies?.['react-dom'] ?? '';
    const reactDomDevelopment = packageJson.devDependencies?.['react-dom'] ?? '';
    expect(reactDomPeer).toMatch(/^19\.\d+\.(?:\d+|x)(?: \|\| 19\.\d+\.(?:\d+|x))*$/u);
    expect(reactDomDevelopment).toMatch(/^19\.\d+\.\d+$/u);
    expect(Bun.semver.satisfies(reactDomDevelopment, reactDomPeer)).toBe(true);
    expect(packageJson.peerDependencies?.react).toBe(packageJson.peerDependencies?.['react-dom']);
    expect(packageJson.devDependencies?.react).toBe(packageJson.devDependencies?.['react-dom']);
    expect(packageJson.peerDependencies?.['react-native-safe-area-context']).toMatch(
      /^~5\.\d+\.\d+(?: \|\| ~5\.\d+\.\d+)*$/u,
    );
    expect(packageJson.devDependencies?.['react-native-safe-area-context']).toMatch(
      /^~5\.\d+\.\d+$/u,
    );
    expect(packageJson.peerDependencies?.['react-native-gesture-handler']).toBe('>=2.0.0');
    expect(packageJson.peerDependencies?.['react-native-reanimated']).toBe('>=2.0.0');
    expect(packageJson.peerDependencies?.['react-native-screens']).toBe('>=4.0.0');
  });

  test('has no Surface or ZORA dependency in production navigation code', async () => {
    const packageJson = (await Bun.file(join(process.cwd(), 'package.json')).json()) as {
      readonly peerDependencies?: Readonly<Record<string, string>>;
    };
    expect(packageJson.peerDependencies?.['@ankhorage/surface']).toBeUndefined();

    const files = await collectProductionTypeScriptFiles(join(process.cwd(), 'src'));
    const contents = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');
    expect(contents).not.toContain('@ankhorage/surface');
    expect(contents).not.toContain('@ankhorage/zora');
  });

  test('never imports the full app manifest into production source', async () => {
    const forbidden = ['App', 'Manifest'].join('');
    const files = await collectProductionTypeScriptFiles(join(process.cwd(), 'src'));
    const contents = await Promise.all(files.map((file) => readFile(file, 'utf8')));

    expect(contents.some((content) => content.includes(forbidden))).toBe(false);
  });
});
