import type { AppNavigatorManifest, NavigatorNodePlan } from '@ankhorage/contracts/navigator';
import { describe, expect, test } from 'bun:test';
import expoRouterPackage from 'expo-router/package.json' with { type: 'json' };

import { createNavigatorPlan, generateNavigator } from '../src/navigator';

const screens = {
  home: { module: '@/screens/home', exportName: 'Home' },
  settings: { module: '@/screens/settings', exportName: 'Settings' },
} as const;

const themeRoleResolver = { module: '@/theme/roles', exportName: 'resolveThemeRole' } as const;
const brandingMediaResolver = { module: '@/theme/media', exportName: 'resolveBrand' } as const;

const role = (themeRole: string) => ({ themeRole });

const appearance = {
  background: role('navigation.background'),
  foreground: role('navigation.foreground'),
  divider: role('navigation.divider'),
  interaction: {
    selected: role('navigation.selected'),
    hover: role('navigation.hover'),
    pressed: role('navigation.pressed'),
    disabled: role('navigation.disabled'),
    focus: role('navigation.focus'),
  },
} as const;

/*** Create a responsive Headless Tabs manifest with an optional serializable appearance. */
function manifest(withBranding: boolean, withAppearance = true): AppNavigatorManifest {
  return {
    type: 'tabs',
    implementation: 'headless',
    presentation: 'responsive',
    responsive: { compact: 'bottom', medium: 'rail', expanded: 'sidebar' },
    ...(withAppearance
      ? {
          appearance: withBranding
            ? {
                ...appearance,
                branding: { inline: true, logo: { mediaId: 'brand-logo' }, label: 'Workspace' },
                sidebarBackground: { mediaId: 'sidebar-artwork' },
              }
            : appearance,
        }
      : {}),
    routes: [
      { name: 'home', path: '/', label: 'Home', screenId: 'home' },
      { name: 'settings', path: '/settings', label: 'Settings', screenId: 'settings' },
    ],
  };
}

/*** Plan one manifest for the web target. */
function plan(input: AppNavigatorManifest) {
  return createNavigatorPlan(input, {
    expoRouterVersion: expoRouterPackage.version,
    platform: 'web',
  });
}

/*** Find the generated root layout contents. */
function layoutOf(result: ReturnType<typeof generateNavigator>): string {
  const layout = result.files.find(({ contents }) => contents.includes('<HeadlessTabsLayout'));
  if (layout === undefined) throw new Error('Expected generated Headless Tabs layout.');
  return layout.contents;
}

describe('@ankhorage/navigator Headless Tabs appearance', () => {
  test('keeps the authored serializable appearance on the planned tabs node', () => {
    const root: NavigatorNodePlan = plan(manifest(true)).root;
    expect(root.tabs?.appearance).toEqual({
      ...appearance,
      branding: { inline: true, logo: { mediaId: 'brand-logo' }, label: 'Workspace' },
      sidebarBackground: { mediaId: 'sidebar-artwork' },
    });
    expect(root.tabs?.presentations).toEqual({
      compact: 'bottom',
      medium: 'rail',
      expanded: 'sidebar',
    });
  });

  test('requires a theme-role resolver binding for an authored appearance', () => {
    const result = generateNavigator(plan(manifest(false)), { guards: {}, screens });
    expect(result.files).toEqual([]);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code: 'missing-theme-role-resolver-binding', severity: 'error' }),
    );
  });

  test('requires a branding-media resolver binding only when branding is authored', () => {
    const withoutBranding = generateNavigator(plan(manifest(false)), {
      guards: {},
      screens,
      themeRoleResolver,
    });
    expect(withoutBranding.diagnostics.filter(({ severity }) => severity === 'error')).toEqual([]);

    const missing = generateNavigator(plan(manifest(true)), {
      guards: {},
      screens,
      themeRoleResolver,
    });
    expect(missing.files).toEqual([]);
    expect(missing.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'missing-branding-media-resolver-binding',
        path: '/tabs/appearance/branding',
      }),
    );
  });

  test('requires the existing media resolver when only sidebar artwork is authored', () => {
    const input: AppNavigatorManifest = {
      type: 'tabs',
      implementation: 'headless',
      presentation: 'responsive',
      responsive: { compact: 'bottom', medium: 'rail', expanded: 'sidebar' },
      appearance: { ...appearance, sidebarBackground: { mediaId: 'sidebar-artwork' } },
      routes: [
        { name: 'home', path: '/', label: 'Home', screenId: 'home' },
        { name: 'settings', path: '/settings', label: 'Settings', screenId: 'settings' },
      ],
    };
    const result = generateNavigator(plan(input), {
      guards: {},
      screens,
      themeRoleResolver,
    });
    expect(result.files).toEqual([]);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'missing-branding-media-resolver-binding',
        path: '/tabs/appearance/sidebarBackground',
      }),
    );
  });

  test('generates the appearance through consumer resolvers without raw colors or Surface imports', () => {
    const result = generateNavigator(plan(manifest(true)), {
      guards: {},
      screens,
      themeRoleResolver,
      brandingMediaResolver,
    });
    const layout = layoutOf(result);
    expect(layout).toContain('appearance={appearance}');
    expect(layout).toContain('brandingMediaResolver={NavigatorBrandingMediaResolver}');
    expect(layout).toContain('themeRoleResolver={NavigatorThemeRoleResolver}');
    expect(layout).toContain(`const appearance = {
  background: { themeRole: 'navigation.background' },
  foreground: { themeRole: 'navigation.foreground' },
  divider: { themeRole: 'navigation.divider' },
  branding: { inline: true, logo: { mediaId: 'brand-logo' }, label: 'Workspace' },
  sidebarBackground: { mediaId: 'sidebar-artwork' },
  interaction: {
    selected: { themeRole: 'navigation.selected' },
    hover: { themeRole: 'navigation.hover' },
    pressed: { themeRole: 'navigation.pressed' },
    disabled: { themeRole: 'navigation.disabled' },
    focus: { themeRole: 'navigation.focus' },
  },
} as const;`);
    expect(layout).toContain(`<HeadlessTabsLayout
      appearance={appearance}
      brandingMediaResolver={NavigatorBrandingMediaResolver}
      presentations={presentations}
      routes={routes}
      themeRoleResolver={NavigatorThemeRoleResolver}`);
    expect(layout).toContain("themeRole: 'navigation.background'");
    expect(layout).toContain("mediaId: 'brand-logo'");
    expect(layout).toContain("mediaId: 'sidebar-artwork'");
    expect(layout).toContain("from '@/theme/roles'");
    expect(layout).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(layout).not.toContain('@ankhorage/surface');
    expect(layout).toContain('<HeadlessTabsLayout');
  });

  test('omits appearance bindings and stays deterministic when none is authored', () => {
    const input = manifest(false, false);
    const first = layoutOf(generateNavigator(plan(input), { guards: {}, screens }));
    const second = layoutOf(generateNavigator(plan(input), { guards: {}, screens }));
    expect(first).toBe(second);
    expect(first).not.toContain('themeRoleResolver');
    expect(first).not.toContain('appearance');
  });

  test('generates identical output for the same appearance and bindings', () => {
    const bindings = { guards: {}, screens, themeRoleResolver, brandingMediaResolver };
    const first = layoutOf(generateNavigator(plan(manifest(true)), bindings));
    const second = layoutOf(generateNavigator(plan(manifest(true)), bindings));
    expect(first).toBe(second);
  });
});
