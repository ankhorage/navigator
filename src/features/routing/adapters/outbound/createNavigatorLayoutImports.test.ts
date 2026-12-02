import { describe, expect, test } from 'bun:test';

import { createNavigatorLayoutImports } from './createNavigatorLayoutImports.js';

describe('createNavigatorLayoutImports', () => {
  test('separates a package adapter import from an application alias wrapper import', () => {
    expect(
      createNavigatorLayoutImports('expo-router', 'Stack', [], {
        module: '@/generated/runtimeShell',
        exportName: 'GeneratedRuntimeShell',
      }),
    ).toBe(`import { Stack } from 'expo-router';

import { GeneratedRuntimeShell as NavigatorRootLayoutWrapper } from '@/generated/runtimeShell';`);
  });

  test('keeps package adapter and wrapper imports together', () => {
    expect(
      createNavigatorLayoutImports('expo-router', 'Stack', [], {
        module: '@example/runtime-shell',
        exportName: 'GeneratedRuntimeShell',
      }),
    ).toBe(`import { Stack } from 'expo-router';
import { GeneratedRuntimeShell as NavigatorRootLayoutWrapper } from '@example/runtime-shell';`);
  });
});
