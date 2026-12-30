import { describe, expect, mock, test } from 'bun:test';
import { StackRouter } from 'expo-router/build/react-navigation/routers/StackRouter.js';

const viewport: { size: 'compact' | 'expanded' } = { size: 'expanded' };

await mock.module('expo-router/react-navigation', () => ({ StackRouter }));

const { createMasterDetailRouter } =
  await import('../src/features/stack/adapters/inbound/createMasterDetailRouter');

const router = createMasterDetailRouter({
  master: 'index',
  detail: '[uid]',
  presentation: { compact: 'stack', medium: 'split', expanded: 'split' },
  resolveSize: () => viewport.size,
});
const config = { routeNames: ['index', '[uid]'], routeGetIdList: {}, routeParamList: {} };
const state = {
  stale: false,
  type: 'stack',
  key: 'stack',
  routeKeySeq: 2,
  index: 1,
  preloadedRoutes: [],
  routeNames: config.routeNames,
  routes: [
    { key: 'index-0', name: 'index' },
    { key: '[uid]-1', name: '[uid]', params: { uid: '1' } },
  ],
} as const;

function select(uid: string) {
  const result = router.getStateForAction(
    state as never,
    { type: 'PUSH', payload: { name: '[uid]', params: { uid } } },
    config,
  );
  if (result === null || typeof result !== 'object' || !('state' in result)) throw new Error();
  return result.state;
}

describe('createMasterDetailRouter', () => {
  test('replaces the detail beside its master without adding history', () => {
    viewport.size = 'expanded';
    const next = select('2');

    expect(next.index).toBe(1);
    expect(next.routes.map(({ name }) => name)).toEqual(['index', '[uid]']);
    expect(next.routes[1]?.params).toEqual({ uid: '2' });
    expect(
      router.getBrowserHistoryForAction?.(state as never, next as never, {
        type: 'PUSH',
        payload: { name: '[uid]' },
      }),
    ).toEqual({ type: 'replace' });
  });

  test('pushes the same detail route on compact viewports', () => {
    viewport.size = 'compact';
    const next = select('2');

    expect(next.index).toBe(2);
    expect(next.routes.map(({ name }) => name)).toEqual(['index', '[uid]', '[uid]']);
  });
});
