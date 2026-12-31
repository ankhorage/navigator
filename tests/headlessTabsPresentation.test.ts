import { expect, mock, test } from 'bun:test';
import { createElement, type ReactNode } from 'react';

import type { HeadlessTabsItem } from '../src/types/headlessTabs';

const switchTab = mock(() => undefined);
const react = await import('react');
let pathname = '/settings';
let responsiveSize: 'compact' | 'expanded' | 'medium' = 'compact';
let builtInPresentationProps: Record<string, unknown> | undefined;
const setSidebarCollapsed = mock((update: boolean | ((collapsed: boolean) => boolean)) => {
  sidebarCollapsed = typeof update === 'function' ? update(sidebarCollapsed) : update;
});
let sidebarCollapsed = false;

mock.module('react', () => ({
  ...react,
  useCallback: <T extends (...args: never[]) => unknown>(callback: T) => callback,
  useState: () => [sidebarCollapsed, setSidebarCollapsed],
}));

mock.module('expo-router/ui', () => ({
  TabList: ({ children }: { children: ReactNode }) => children,
  TabSlot: () => null,
  TabTrigger: () => null,
  Tabs: ({ children }: { children: ReactNode }) => children,
  useTabTrigger: () => ({ switchTab, trigger: { isFocused: true } }),
}));
// Bun keeps the first mock's export names for the whole process, so declare the ones peers use.
mock.module('expo-router', () => ({
  Slot: () => null,
  usePathname: () => pathname,
  useRouter: () => undefined,
}));
mock.module('react-native-safe-area-context', () => ({
  SafeAreaView: () => null,
  useSafeAreaInsets: () => ({ bottom: 0, left: 0, right: 0, top: 0 }),
}));
mock.module('react-native', () => ({
  Image: () => null,
  ImageBackground: () => null,
  Platform: {
    OS: 'web',
    select: (values: Record<string, unknown>) => values.web ?? values.default,
  },
  Pressable: () => null,
  ScrollView: () => null,
  StyleSheet: {
    compose: (left: unknown, right: unknown) => [left, right],
    create: (styles: unknown) => styles,
    hairlineWidth: 1,
  },
  Text: () => null,
  View: () => null,
}));
mock.module('../src/features/tabs/adapters/inbound/BuiltInTabsPresentation', () => ({
  BuiltInTabsPresentation: (props: Record<string, unknown>) => {
    builtInPresentationProps = props;
    return null;
  },
}));
mock.module('../src/utils/useContainerResponsiveSize', () => ({
  useContainerResponsiveSize: () => ({ size: responsiveSize, onLayout: () => undefined }),
}));

const { NavigatorTabTrigger } =
  await import('../src/features/tabs/adapters/inbound/NavigatorTabTrigger');
const { HeadlessTabsLayout } =
  await import('../src/features/tabs/adapters/inbound/HeadlessTabsLayout');

test('resolves optional sidebar artwork and inline branding through the existing media resolver', () => {
  responsiveSize = 'expanded';
  const resolver = mock((media: { mediaId: string }) => ({ uri: media.mediaId }));
  const layout = HeadlessTabsLayout({
    appearance: {
      background: { themeRole: 'navigation.background' },
      branding: { inline: true, label: 'Workspace', logo: { mediaId: 'brand-logo' } },
      divider: { themeRole: 'navigation.divider' },
      interaction: {
        disabled: { themeRole: 'navigation.disabled' },
        focus: { themeRole: 'navigation.focus' },
        hover: { themeRole: 'navigation.hover' },
        pressed: { themeRole: 'navigation.pressed' },
        selected: { themeRole: 'navigation.selected' },
      },
      foreground: { themeRole: 'navigation.foreground' },
      sidebarBackground: { mediaId: 'sidebar-artwork' },
    },
    brandingMediaResolver: resolver,
    presentations: { compact: 'bottom', expanded: 'sidebar', medium: 'rail' },
    routes: [{ href: '/', label: 'Home', name: 'home', visible: true }],
    themeRoleResolver: ({ themeRole }) => themeRole,
  });
  const body = layout.props.children[0];
  const bodyView = body.type(body.props);
  const navigation = bodyView.props.children[0].props.children;
  const builtInPresentation = navigation.type(navigation.props);
  builtInPresentation.type(builtInPresentation.props);

  expect(resolver).toHaveBeenCalledWith({ mediaId: 'brand-logo' });
  expect(resolver).toHaveBeenCalledWith({ mediaId: 'sidebar-artwork' });
  expect(builtInPresentationProps).toMatchObject({
    appearance: {
      branding: { inline: true, label: 'Workspace', source: { uri: 'brand-logo' } },
      sidebarBackground: { uri: 'sidebar-artwork' },
    },
    presentation: 'sidebar',
  });
});

test('binds active Expo Router state and navigation action for a custom presentation item', () => {
  let rendered: ReturnType<typeof createElement> | undefined;
  let onClick: (() => void) | undefined;

  NavigatorTabTrigger({
    route: {
      href: '/settings',
      icon: { name: 'settings', provider: 'Ionicons' },
      label: 'Settings',
      name: 'settings',
      visible: true,
    },
    render: (item) => {
      onClick = item.onPress;
      rendered = createElement('button', {
        'aria-selected': item.accessibilityState.selected,
        disabled: item.disabled,
        onClick: item.onPress,
      });
      expect(item).toMatchObject({
        accessibilityState: { disabled: false, selected: true },
        active: true,
        href: '/settings',
        label: 'Settings',
        name: 'settings',
      });
      expect(item.icon).toEqual({ name: 'settings', provider: 'Ionicons' });
      return rendered;
    },
  });

  expect(rendered).toBeDefined();
  onClick?.();
  expect(switchTab).toHaveBeenCalledWith('settings', {});
});

test('keeps disabled presentation items from navigating', () => {
  switchTab.mockClear();
  NavigatorTabTrigger({
    route: { disabled: true, href: '/locked', label: 'Locked', name: 'locked', visible: true },
    render: (item) => {
      expect(item.accessibilityState).toEqual({ disabled: true, selected: true });
      item.onPress();
      return null;
    },
  });
  expect(switchTab).not.toHaveBeenCalled();
});

test('binds a supplied custom presentation to every selected responsive mode', () => {
  pathname = '/settings';
  responsiveSize = 'compact';
  const route = {
    href: '/settings',
    icon: { name: 'settings', provider: 'Ionicons' },
    label: 'Settings',
    name: 'settings',
    visible: true,
  } as const;
  const expected = [
    ['bottom', 'horizontal'],
    ['top', 'horizontal'],
    ['rail', 'vertical'],
    ['sidebar', 'vertical'],
  ] as const;

  for (const [presentation, orientation] of expected) {
    switchTab.mockClear();
    setSidebarCollapsed.mockClear();
    sidebarCollapsed = false;
    const CustomPresentation = () => null;
    const layout = HeadlessTabsLayout({
      customPresentation: CustomPresentation,
      presentations: { compact: presentation, expanded: presentation, medium: presentation },
      routes: [route],
    });
    const body = layout.props.children[0];
    const bodyView = body.type(body.props);
    const navigationPanel = bodyView.props.children[presentation === 'bottom' ? 3 : 0];
    const navigation = navigationPanel.props.children;
    const renderedPresentation = navigation.type(navigation.props);

    expect(renderedPresentation.type).toBe(CustomPresentation);
    expect(renderedPresentation.props.presentation).toBe(presentation);
    expect(renderedPresentation.props.orientation).toBe(orientation);
    expect(renderedPresentation.props.sidebarCollapse).toEqual(
      presentation === 'sidebar'
        ? {
            collapsed: false,
            requestToggle: expect.any(Function),
          }
        : undefined,
    );

    let item: HeadlessTabsItem | undefined;
    const trigger = renderedPresentation.props.renderItem(route, (current: HeadlessTabsItem) => {
      item = current;
      return null;
    });
    trigger.type(trigger.props);

    expect(item?.active).toBe(true);
    item?.onPress();
    expect(switchTab).toHaveBeenCalledWith('settings', {});

    if (presentation === 'sidebar') {
      expect(navigationPanel.props.style[0]).toMatchObject({ width: 280 });
      renderedPresentation.props.sidebarCollapse.requestToggle();
      expect(sidebarCollapsed).toBe(true);

      const collapsedLayout = HeadlessTabsLayout({
        customPresentation: CustomPresentation,
        presentations: { compact: presentation, expanded: presentation, medium: presentation },
        routes: [route],
      });
      const collapsedBody = collapsedLayout.props.children[0];
      const collapsedBodyView = collapsedBody.type(collapsedBody.props);
      const collapsedPanel = collapsedBodyView.props.children[0];
      const collapsedNavigation = collapsedPanel.props.children;
      const collapsedPresentation = collapsedNavigation.type(collapsedNavigation.props);
      expect(collapsedPresentation.props.sidebarCollapse).toEqual({
        collapsed: true,
        requestToggle: expect.any(Function),
      });
      expect(collapsedPanel.props.style[0]).toMatchObject({ width: 88 });

      collapsedPresentation.props.sidebarCollapse.requestToggle();
      expect(sidebarCollapsed).toBe(false);

      const restoredLayout = HeadlessTabsLayout({
        customPresentation: CustomPresentation,
        presentations: { compact: presentation, expanded: presentation, medium: presentation },
        routes: [route],
      });
      const restoredBody = restoredLayout.props.children[0];
      const restoredBodyView = restoredBody.type(restoredBody.props);
      const restoredPanel = restoredBodyView.props.children[0];
      const restoredNavigation = restoredPanel.props.children;
      const restoredPresentation = restoredNavigation.type(restoredNavigation.props);
      expect(restoredPresentation.props.sidebarCollapse).toEqual({
        collapsed: false,
        requestToggle: expect.any(Function),
      });
      expect(restoredPanel.props.style[0]).toMatchObject({ width: 280 });
    }
  }
});

test('resolves responsive visibility and selected-item proxies without changing route navigability', () => {
  const routes = [
    { href: '/', label: 'Home', name: 'home', visible: true },
    {
      href: '/channels',
      label: 'Channels',
      name: 'channels',
      primaryNavigation: {
        activeRouteName: 'more',
        visibility: { compact: false, medium: false },
      },
      visible: true,
    },
    { href: '/more', label: 'More', name: 'more', visible: true },
  ] as const;
  const CustomPresentation = () => null;
  pathname = '/channels';

  for (const [size, expectedRoutes, selectedName] of [
    ['compact', ['home', 'more'], 'more'],
    ['expanded', ['home', 'channels', 'more'], 'channels'],
  ] as const) {
    responsiveSize = size;
    const layout = HeadlessTabsLayout({
      customPresentation: CustomPresentation,
      presentations: { compact: 'bottom', expanded: 'sidebar', medium: 'rail' },
      routes,
    });
    const body = layout.props.children[0];
    const bodyView = body.type(body.props);
    const navigationPanel = bodyView.props.children[size === 'compact' ? 3 : 0];
    const presentation = navigationPanel.props.children.type(navigationPanel.props.children.props);

    expect(presentation.props.routes.map((route: HeadlessTabsItem) => route.name)).toEqual(
      expectedRoutes,
    );

    for (const route of presentation.props.routes) {
      let item: HeadlessTabsItem | undefined;
      const trigger = presentation.props.renderItem(route, (current: HeadlessTabsItem) => {
        item = current;
        return null;
      });
      trigger.type(trigger.props);
      expect(item?.active).toBe(route.name === selectedName);
    }
  }
});
