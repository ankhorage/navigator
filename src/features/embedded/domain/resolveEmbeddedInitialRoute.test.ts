import { expect, test } from 'bun:test';

import { resolveEmbeddedInitialRoute } from './resolveEmbeddedInitialRoute.js';

test('uses the declared local initial route for a Slot navigator', () => {
  expect(
    resolveEmbeddedInitialRoute({
      type: 'slot',
      initialRouteName: 'settings',
      routes: [
        { name: 'home', screenId: 'home' },
        { name: 'settings', screenId: 'settings' },
      ],
    }),
  ).toMatchObject({ name: 'settings', screenId: 'settings' });
});

test('fails closed when an embedded node cannot select a route', () => {
  expect(() => resolveEmbeddedInitialRoute({ type: 'slot', routes: [] })).toThrow(
    'requires at least one route',
  );
  expect(() =>
    resolveEmbeddedInitialRoute({
      type: 'slot',
      initialRouteName: 'absent',
      routes: [{ name: 'home', screenId: 'home' }],
    }),
  ).toThrow('no initial route');
});
