import { expect, mock, test } from 'bun:test';

import { createRef, type ReactElement } from 'react';

const NavigationContainer = () => null;
const NavigationIndependentTree = () => null;
const createNavigatorStub = () => ({ Navigator: () => null, Screen: () => null });

void mock.module('@react-navigation/native', () => ({
  NavigationContainer,
  NavigationIndependentTree,
}));
void mock.module('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: createNavigatorStub,
}));
void mock.module('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: createNavigatorStub,
}));
void mock.module('@react-navigation/drawer', () => ({
  createDrawerNavigator: createNavigatorStub,
}));
void mock.module('react-native', () => ({
  StyleSheet: { create: (styles: unknown) => styles },
  View: () => null,
}));
void mock.module('../../../../utils/useContainerResponsiveSize.js', () => ({
  useContainerResponsiveSize: () => ({ size: 'compact', onLayout: () => undefined }),
}));
void mock.module('../../../tabs/adapters/inbound/BuiltInTabsPresentation.js', () => ({
  BuiltInTabsPresentation: () => null,
}));
void mock.module('../../../tabs/adapters/inbound/NavigatorTabIcon.js', () => ({
  NavigatorTabIcon: () => null,
}));
void mock.module('../../../tabs/adapters/inbound/NavigatorTabItem.js', () => ({
  NavigatorTabItem: () => null,
}));

const { EmbeddedNavigator } = await import('./EmbeddedNavigator.js');

const mountEmbeddedNavigator = (input: Parameters<typeof EmbeddedNavigator>[0]) =>
  EmbeddedNavigator(input) as ReactElement<{
    children: ReactElement<{ children: ReactElement; ref?: unknown }>;
  }>;

const renderElement = (element: ReactElement) =>
  (element.type as (input: unknown) => ReactElement)(element.props) as ReactElement<
    Record<string, unknown>
  >;

/*** Unwrap the measured container around the embedded headless tab navigator. */
const renderContained = (tabs: ReactElement) =>
  renderElement(renderElement(tabs)).props.children as ReactElement<Record<string, unknown>>;

const props = {
  manifest: { type: 'stack' as const, routes: [{ name: 'home', screenId: 'home' }] },
  renderScreen: () => null,
};

test('hands the host handle to the container inside the independent tree', () => {
  const navigationRef = createRef<never>();
  const tree = mountEmbeddedNavigator({ ...props, navigationRef });

  expect(tree.type).toBe(NavigationIndependentTree);
  expect(tree.props.children.type).toBe(NavigationContainer);
  expect(tree.props.children.props.ref).toBe(navigationRef);
});

test('mounts the isolated container without a handle when none is supplied', () => {
  const tree = mountEmbeddedNavigator(props);

  expect(tree.type).toBe(NavigationIndependentTree);
  expect(tree.props.children.props.ref).toBeUndefined();
});

test('passes Stack node options and unnamed-group header policy to the native stack', () => {
  const tree = mountEmbeddedNavigator({
    ...props,
    manifest: {
      options: { headerShown: false },
      routes: [
        {
          name: '(tabs)',
          navigator: { implementation: 'javascript', routes: [], type: 'tabs' },
        },
      ],
      type: 'stack',
    },
  });
  const node = tree.props.children.props.children;
  const stack = renderElement(node);
  const navigator = renderElement(stack);
  const [screen] = navigator.props.children as ReactElement<Record<string, unknown>>[];

  expect(navigator.props.screenOptions).toEqual({ headerShown: false });
  expect(screen?.props.options).toMatchObject({ headerShown: false });
});

test('passes declared tab icons through the consumer media resolver', () => {
  const iconSourceResolver = () => ({ uri: 'https://example.test/icon.png' });
  const tree = mountEmbeddedNavigator({
    ...props,
    iconSourceResolver,
    manifest: {
      implementation: 'javascript',
      routes: [
        {
          icon: { source: { mediaId: 'home-icon' } },
          name: 'home',
          screenId: 'home',
        },
      ],
      type: 'tabs',
    },
  });
  const node = tree.props.children.props.children;
  const tabs = renderElement(node);
  const navigator = renderElement(tabs);
  const [screen] = navigator.props.children as ReactElement<Record<string, unknown>>[];
  const options = screen?.props.options as {
    tabBarIcon: (input: { color: string; size: number }) => ReactElement<Record<string, unknown>>;
  };
  const icon = options.tabBarIcon({ color: 'navy', size: 24 });

  expect(icon.props.icon).toEqual({ source: { uri: 'https://example.test/icon.png' }, size: 24 });
  expect(icon.props.color).toBe('navy');
});

test('uses the canonical headless responsive presentation instead of the default bottom tabs', () => {
  const tree = mountEmbeddedNavigator({
    ...props,
    manifest: {
      implementation: 'headless',
      presentation: 'responsive',
      responsive: { compact: 'top', expanded: 'sidebar' },
      routes: [{ name: 'home', screenId: 'home' }],
      type: 'tabs',
    },
  });
  const node = tree.props.children.props.children;
  const tabs = renderElement(node);
  const headlessTabs = renderContained(tabs);

  expect(headlessTabs.props.screenOptions).toEqual({ tabBarPosition: 'top' });
  expect(headlessTabs.props.tabBar).toBeTypeOf('function');
});

test('resolves declared headless appearance and branding for the embedded tab bar', () => {
  const role = (themeRole: string) => ({ themeRole });
  const tree = mountEmbeddedNavigator({
    ...props,
    brandingMediaResolver: () => ({ uri: 'brand' }),
    themeRoleResolver: ({ themeRole }) => themeRole,
    manifest: {
      implementation: 'headless',
      presentation: 'sidebar',
      appearance: {
        background: role('background'),
        divider: role('divider'),
        foreground: role('foreground'),
        interaction: {
          disabled: role('disabled'),
          focus: role('focus'),
          hover: role('hover'),
          pressed: role('pressed'),
          selected: role('selected'),
        },
        branding: { logo: { mediaId: 'brand' }, label: 'Example' },
      },
      routes: [{ name: 'home', screenId: 'home' }],
      type: 'tabs',
    },
  });
  const tabs = renderElement(tree.props.children.props.children);
  const navigator = renderContained(tabs);
  const tabBar = navigator.props.tabBar as (
    props: unknown,
  ) => ReactElement<Record<string, unknown>>;
  const bar = tabBar({});

  expect(bar.props.presentation).toBe('sidebar');
  expect(bar.props.appearance).toMatchObject({
    background: 'background',
    branding: { label: 'Example', source: { uri: 'brand' } },
    interaction: { selected: 'selected' },
  });
});
