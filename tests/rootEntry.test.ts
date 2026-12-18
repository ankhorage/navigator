import type { AppNavigatorManifest } from '@ankhorage/contracts/navigator';
import { describe, expect, test } from 'bun:test';

import { createNavigatorPlan, generateNavigator } from '../src/navigator';
import { EXPO_ROUTER_VERSION } from './routerPolicy';

const SCREEN_BINDINGS = {
  home: { module: '@/screens/home', exportName: 'HomeScreen' },
  list: { module: '@/screens/list', exportName: 'ListScreen' },
  signIn: { module: '@/screens/signIn', exportName: 'SignInScreen' },
} as const;

/*** Generate with the root-entry option for one manifest. */
function generate(manifest: AppNavigatorManifest) {
  return generateNavigator(
    createNavigatorPlan(manifest, { platform: 'web', expoRouterVersion: EXPO_ROUTER_VERSION }),
    { guards: {}, screens: SCREEN_BINDINGS },
    { rootRedirect: true },
  );
}

/*** Build a root stack whose initial route is a pathless group around a tabs navigator. */
function groupedManifest(
  tabRoutes: AppNavigatorManifest['routes'],
  groupExtras: Record<string, unknown> = {},
  siblings: AppNavigatorManifest['routes'] = [],
): AppNavigatorManifest {
  return {
    type: 'stack',
    initialRouteName: '(workspace)',
    routes: [
      { name: 'sign-in', path: '/sign-in', screenId: 'signIn' },
      ...siblings,
      {
        name: '(workspace)',
        ...groupExtras,
        navigator: {
          type: 'tabs',
          implementation: 'javascript',
          presentation: 'bottom',
          initialRouteName: 'home',
          routes: tabRoutes,
        },
      },
    ],
  } as AppNavigatorManifest;
}

describe('root entry through pathless groups', () => {
  test('materializes a public root inside a pathless group as the group index without redirect', () => {
    const result = generate(
      groupedManifest([
        { name: 'home', path: '/', screenId: 'home' },
        { name: 'list', path: '/list', screenId: 'list' },
      ]),
    );
    expect(result.diagnostics).toEqual([]);
    const paths = result.files.map(({ path }) => path);
    expect(paths).toContain('src/app/(workspace)/index.tsx');
    expect(paths).not.toContain('src/app/index.tsx');
    expect(paths).not.toContain('src/app/(workspace)/home.tsx');
    const layout = result.files.find(({ path }) => path === 'src/app/(workspace)/_layout.tsx');
    expect(layout?.contents).toContain('name="index"');
    expect(layout?.contents).not.toContain('Redirect');
    expect(result.files.some(({ contents }) => contents.includes('NavigatorRootRedirect'))).toBe(
      false,
    );
  });

  test('redirects to a non-root public path reached through a pathless group', () => {
    const result = generate(groupedManifest([{ name: 'home', path: '/home', screenId: 'home' }]));
    expect(result.diagnostics).toEqual([]);
    const redirect = result.files.find(({ path }) => path === 'src/app/index.tsx');
    expect(redirect?.contents).toContain("<Redirect href='/home' />");
  });

  test('reports a missing public path when a pathless group has no public target', () => {
    const noPath = generate(groupedManifest([{ name: 'home', screenId: 'home' }]));
    expect(noPath.files).toEqual([]);
    expect(noPath.diagnostics.map(({ code }) => code)).toContain(
      'missing-root-redirect-public-path',
    );

    const privateGroup = generate({
      type: 'stack',
      initialRouteName: 'private',
      routes: [
        {
          name: 'private',
          expoRouterPath: 'private',
          navigator: {
            type: 'stack',
            initialRouteName: 'home',
            routes: [{ name: 'home', path: '/', screenId: 'home' }],
          },
        },
      ],
    } as AppNavigatorManifest);
    expect(privateGroup.files).toEqual([]);
    expect(privateGroup.diagnostics.map(({ code }) => code)).toContain(
      'missing-root-redirect-public-path',
    );
  });

  test('rejects a competing root index route next to a group-owned public root', () => {
    const result = generate(
      groupedManifest([{ name: 'home', path: '/', screenId: 'home' }], {}, [
        { name: 'index', screenId: 'home' },
      ]),
    );
    expect(result.files).toEqual([]);
    expect(result.diagnostics.map(({ code }) => code)).toContain('root-redirect-index-conflict');
  });

  test('rejects a competing index route inside the group', () => {
    const result = generate(
      groupedManifest([
        { name: 'home', path: '/', screenId: 'home' },
        { name: 'index', screenId: 'list' },
      ]),
    );
    expect(result.files).toEqual([]);
    expect(result.diagnostics.map(({ code }) => code)).toContain('root-redirect-index-conflict');
  });

  test('keeps a direct public root route unchanged', () => {
    const result = generate({
      type: 'stack',
      initialRouteName: 'home',
      routes: [{ name: 'home', path: '/', screenId: 'home' }],
    });
    expect(result.files.map(({ path }) => path)).toEqual([
      'src/app/_layout.tsx',
      'src/app/index.tsx',
    ]);
  });
});
