import { expect, test } from 'bun:test';

import { resolveEmbeddedScreenOptions } from './resolveEmbeddedScreenOptions.js';

test('retains canonical route labels, stack options, and primary-navigation visibility', () => {
  const options = resolveEmbeddedScreenOptions('tabs', {
    name: 'details',
    screenId: 'details',
    label: 'Details',
    showInPrimaryNavigation: false,
    stackOptions: { headerShown: false, presentation: 'modal' },
  });

  expect(options.title).toBe('Details');
  expect(options.headerShown).toBe(false);
  expect(options.presentation).toBe('modal');
  expect(options.tabBarButton).toBeTypeOf('function');
});

test('hides a Drawer route without changing its navigability', () => {
  expect(
    resolveEmbeddedScreenOptions('drawer', {
      name: 'details',
      screenId: 'details',
      showInPrimaryNavigation: false,
    }),
  ).toMatchObject({ drawerItemStyle: { display: 'none' } });
});
