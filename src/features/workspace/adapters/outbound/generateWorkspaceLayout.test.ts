import { expect, test } from 'bun:test';

import { generateWorkspaceLayout } from './generateWorkspaceLayout.js';

test('generates a Navigator-owned workspace layout from consumer runtime and access bindings', () => {
  const generated = generateWorkspaceLayout({
    rootDirectory: 'src/app/admin',
    useWorkspace: { exportName: 'useAdminWorkspace', module: '@example/admin' },
    accessGate: { exportName: 'AdminAccessGate', module: '@example/admin' },
  });

  expect(generated.path).toBe('src/app/admin/_layout.tsx');
  expect(generated.contents).toContain(
    "import { WorkspaceNavigator } from '@ankhorage/navigator/workspace';",
  );
  expect(generated.contents).toContain('const workspace = useWorkspaceBinding();');
  expect(generated.contents).toContain(
    '<WorkspaceAccessGate><WorkspaceContent /></WorkspaceAccessGate>',
  );
  expect(generated.contents).not.toContain('AppManifest');
});

test('generates an unguarded workspace when the consumer owns no separate access gate', () => {
  const generated = generateWorkspaceLayout({
    rootDirectory: 'src/app/(workspace)',
    useWorkspace: { exportName: 'useWorkspace', module: '@example/workspace' },
  });
  expect(generated.contents).toContain('return <WorkspaceContent />;');
  expect(generated.contents).not.toContain('WorkspaceAccessGate');
});

test('rejects unsafe generation directories and import bindings', () => {
  expect(() =>
    generateWorkspaceLayout({
      rootDirectory: 'src/app/../outside',
      useWorkspace: { exportName: 'useAdminWorkspace', module: '@example/admin' },
    }),
  ).toThrow('safe descendant');
  expect(() =>
    generateWorkspaceLayout({
      rootDirectory: 'src/app/admin',
      useWorkspace: { exportName: 'useAdminWorkspace;evil', module: '@example/admin' },
    }),
  ).toThrow();
});
