import { expect, test } from 'bun:test';

import type { AppNavigatorManifest } from '@ankhorage/contracts/navigator';

import { createNavigatorPlan } from './createNavigatorPlan.js';
import { generateNavigator } from './generateNavigator.js';

const MANIFEST: AppNavigatorManifest = {
  type: 'stack',
  routes: [
    { name: 'sign-in', screenId: 'sign-in' },
    { name: 'workspace', guards: ['authenticated'], screenId: 'workspace' },
  ],
};

/*** Generate the root layout of the guarded manifest behind a root layout wrapper. */
function generateRootLayout(): string {
  const result = generateNavigator(
    createNavigatorPlan(MANIFEST, { platform: 'web', expoRouterVersion: '58.1.2' }),
    {
      guards: { authenticated: { exportName: 'isAuthenticated', module: '@/guards' } },
      screens: {
        'sign-in': { module: '@/screens', exportName: 'SignIn' },
        workspace: { exportName: 'Workspace', module: '@/screens' },
      },
    },
    { rootLayoutWrapper: { exportName: 'Shell', module: '@/shell' } },
  );
  return result.files.find((file) => file.path === 'src/app/_layout.tsx')?.contents ?? '';
}

test('root guards are evaluated below the root layout wrapper so a remount reads them again', () => {
  const layout = generateRootLayout();
  const [guarded = '', root = ''] = layout.split('export default function NavigatorLayout()');

  expect(guarded).toContain('function GuardedNavigator()');
  expect(guarded).toContain('<Stack.Protected guard={navigatorGuard0()}>');
  expect(root).toContain('<GuardedNavigator />');
  expect(root).toContain('<NavigatorRootLayoutWrapper>');
  expect(root).not.toContain('navigatorGuard0');
});
