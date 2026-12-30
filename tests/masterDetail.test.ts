import { describe, expect, test } from 'bun:test';

import type {
  AppNavigatorManifest,
  MasterDetailPresentation,
} from '@ankhorage/contracts/navigator';

import { ensureMasterRoute } from '../src/features/stack/domain/ensureMasterRoute';
import { isMasterDetailSelectionChange } from '../src/features/stack/domain/isMasterDetailSelectionChange';
import { resolveMasterDetailLayers } from '../src/features/stack/domain/resolveMasterDetailLayers';
import { resolveStackBackTarget } from '../src/features/stack/domain/resolveStackBackTarget';
import { createNavigatorPlan, generateNavigator } from '../src/navigator';

const options = { platform: 'web', expoRouterVersion: '58.0.0' } as const;
const bindings = {
  screens: {
    companies: { module: '@/Companies', exportName: 'Companies' },
    company: { module: '@/Company', exportName: 'Company' },
  },
  guards: {},
};

function manifest(
  compact: MasterDetailPresentation,
  wide: MasterDetailPresentation,
): AppNavigatorManifest {
  return {
    type: 'stack',
    masterDetail: {
      masterRouteName: 'companies',
      detailRouteName: 'company',
      presentation: { compact, medium: wide, expanded: wide },
    },
    routes: [
      { name: 'companies', expoRouterPath: 'index', path: '/', screenId: 'companies' },
      { name: 'company', expoRouterPath: '[uid]', path: '/:uid', screenId: 'company' },
    ],
  };
}

describe('master-detail planning and generation', () => {
  test('keeps one route tree and registers it with the split-capable Stack', () => {
    const plan = createNavigatorPlan(manifest('stack', 'split'), options);
    const result = generateNavigator(plan, bindings);
    const layout = result.files.find((file) => file.path === 'src/app/_layout.tsx')?.contents;

    expect(plan.support).toBe('supported');
    expect(plan.root.masterDetail?.presentation.expanded).toBe('split');
    expect(result.files.map((file) => file.path)).toEqual([
      'src/app/_layout.tsx',
      'src/app/[uid].tsx',
      'src/app/index.tsx',
    ]);
    expect(layout).toContain(
      "import { MasterDetailStack } from '@ankhorage/navigator/master-detail';",
    );
    expect(layout).toContain('master="index" detail="[uid]" presentation={');
    expect(layout).toContain("anchor: 'index'");
    expect(layout).toContain('<MasterDetailStack.Screen name="[uid]" />');
    expect(plan.dependencies.map(({ packageName }) => packageName)).toContain(
      '@ankhorage/navigator',
    );
  });

  test('keeps the plain Expo Router Stack when no breakpoint splits', () => {
    const plan = createNavigatorPlan(manifest('stack', 'stack'), options);
    expect(plan.root.adapter.module).toBe('expo-router');
  });

  test('rejects a detail without dynamic identity and unsupported split implementations', () => {
    const invalid = manifest('stack', 'split');
    const plan = createNavigatorPlan(
      {
        ...invalid,
        implementation: 'javascript',
        routes: [
          { name: 'companies', expoRouterPath: 'index', screenId: 'companies' },
          { name: 'company', screenId: 'company' },
        ],
      } as AppNavigatorManifest,
      options,
    );
    expect(plan.diagnostics.map(({ code }) => code)).toEqual([
      'invalid-master-detail-identity',
      'unsupported-master-detail-implementation',
    ]);
  });
});

describe('master-detail selection, back and resize behavior', () => {
  const names = { master: 'index', detail: '[uid]' };

  test('moves the same layers between stacked and split panes', () => {
    const routeNames = ['index', '[uid]'];
    expect(resolveMasterDetailLayers({ ...names, routeNames, split: false })).toEqual([
      { pane: 'full', visible: false, ownHistory: false },
      { pane: 'full', visible: true, ownHistory: true },
    ]);
    expect(resolveMasterDetailLayers({ ...names, routeNames, split: true })).toEqual([
      { pane: 'master', visible: true, ownHistory: false },
      { pane: 'detail', visible: true, ownHistory: false },
    ]);
  });

  test('covers both panes with an unrelated sibling route', () => {
    const layers = resolveMasterDetailLayers({
      ...names,
      routeNames: ['index', 'settings'],
      split: true,
    });
    expect(layers.at(-1)).toEqual({ pane: 'full', visible: true, ownHistory: true });
  });

  test('restores the master below a directly entered detail', () => {
    const state = { key: 'stack', index: 0, routes: [{ name: '[uid]', params: { uid: '1' } }] };
    const anchored = ensureMasterRoute(state, names.master, names.detail);
    expect(anchored.index).toBe(1);
    expect(anchored.routes.map(({ name }) => name)).toEqual(['index', '[uid]']);
    expect(ensureMasterRoute(anchored, names.master, names.detail)).toBe(anchored);
  });

  test('treats another detail item as a selection change, not new history', () => {
    const state = { index: 1, routes: [{ name: 'index' }, { name: '[uid]' }] };
    expect(isMasterDetailSelectionChange(state, state, names.detail)).toBe(true);
    expect(
      isMasterDetailSelectionChange({ index: 0, routes: state.routes }, state, names.detail),
    ).toBe(false);
  });

  test('derives back only from real Stack history', () => {
    interface Fake {
      getParent: () => Fake | undefined;
      getState: () => { type: string; index: number };
    }
    const root: Fake = {
      getParent: () => undefined,
      getState: () => ({ type: 'stack', index: 0 }),
    };
    const tabs: Fake = { getParent: () => root, getState: () => ({ type: 'tab', index: 2 }) };
    const nested: Fake = { getParent: () => tabs, getState: () => ({ type: 'stack', index: 1 }) };

    expect(resolveStackBackTarget(tabs)).toBeUndefined();
    expect(resolveStackBackTarget(nested)).toBe(nested);
  });
});
