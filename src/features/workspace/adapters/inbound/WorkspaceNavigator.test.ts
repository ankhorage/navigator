import { beforeEach, expect, mock, test } from 'bun:test';

import { createElement, type FunctionComponent, isValidElement, type ReactNode } from 'react';

import type { WorkspaceNavigatorProps } from '../../../../types/workspacePresentation.js';

const react = await import('react');
const Image = () => null;
const Pressable = () => null;
const SafeAreaView = () => null;
const ScrollView = () => null;
const Slot = () => null;
const Text = () => null;
const View = () => null;
const Glyph = () => null;

let size = 'compact';
let menuOpen = false;
const pushed: string[] = [];

void mock.module('react', () => ({ ...react, useState: () => [menuOpen, () => undefined] }));
void mock.module('expo-router', () => ({
  Slot,
  usePathname: () => '/',
  useRouter: () => ({ push: (href: string) => pushed.push(href), replace: () => undefined }),
}));
void mock.module('react-native-safe-area-context', () => ({ SafeAreaView }));
void mock.module('react-native', () => ({
  Image,
  Pressable,
  ScrollView,
  StyleSheet: { create: (styles: unknown) => styles, hairlineWidth: 1 },
  Text,
  View,
}));
void mock.module('../../../../utils/useContainerResponsiveSize.js', () => ({
  useContainerResponsiveSize: () => ({ size, onLayout: () => undefined }),
}));
void mock.module('@react-native-vector-icons/fontawesome', () => ({ FontAwesome: Glyph }));
void mock.module('@react-native-vector-icons/fontawesome5', () => ({ FontAwesome5: Glyph }));
void mock.module('@react-native-vector-icons/fontawesome6', () => ({ FontAwesome6: Glyph }));
void mock.module('@react-native-vector-icons/ionicons', () => ({ Ionicons: Glyph }));
void mock.module('@react-native-vector-icons/material-design-icons', () => ({
  MaterialDesignIcons: Glyph,
}));

const { WorkspaceNavigator } = await import('./WorkspaceNavigator.js');

// Peer tests may load the icon module first, so observe the element rather than its vector glyph.
const { NavigatorTabIcon } = await import('../../../tabs/adapters/inbound/NavigatorTabIcon.js');

const props: WorkspaceNavigatorProps = {
  activeRouteId: 'build',
  title: 'Workspace',
  routes: [
    { href: '/', id: 'home', label: 'Home', icon: { name: 'home' } },
    { href: '/build', id: 'build', label: 'Build', parentId: 'home' },
    { href: null, id: 'release', label: 'Release' },
  ],
};

const BrandImage: FunctionComponent<{ source: string }> = Image;
const branding = {
  logo: createElement(BrandImage, { source: 'logo' }),
  wordmark: createElement(BrandImage, { source: 'wordmark' }),
};

beforeEach(() => {
  size = 'compact';
  menuOpen = false;
  pushed.length = 0;
});

test('keeps the compact menu, default colors and no icons without a presentation', () => {
  const tree = render(props);

  expect(findText(tree, 'Menu')).toHaveLength(1);
  expect(findAll(tree, SafeAreaView).map((node) => node.edges)).toEqual([undefined]);
  expect(findAll(tree, Pressable).filter((node) => node.accessibilityRole === 'link')).toEqual([]);
  expect(findAll(tree, NavigatorTabIcon)).toEqual([]);
});

test('shows every visible destination with icons and states in the compact bottom bar', () => {
  const tree = render({
    ...props,
    presentation: {
      compactNavigation: 'bottom',
      bottomNavigation: { activeForeground: 'on-active', foreground: 'on-bar' },
    },
  });
  const links = findAll(tree, Pressable).filter((node) => node.accessibilityRole === 'link');

  expect(findText(tree, 'Menu')).toEqual([]);
  expect(links.map((link) => link.accessibilityState)).toEqual([
    { disabled: false, selected: false },
    { disabled: false, selected: true },
    { disabled: true, selected: false },
  ]);
  expect(findAll(tree, NavigatorTabIcon)).toMatchObject([
    { color: 'on-active', defaultSize: 24, icon: { name: 'home' } },
  ]);

  (links[1]?.onPress as () => void)();
  (links[2]?.onPress as () => void)();
  expect(pushed).toEqual(['/build']);
});

test('keeps only root destinations in the fixed compact bar and exposes descendants in Menu', () => {
  const tree = render({ ...props, presentation: { compactNavigation: 'root-bottom' } });
  const links = findAll(tree, Pressable).filter((node) => node.accessibilityRole === 'link');

  expect(findText(tree, 'Menu')).toHaveLength(1);
  expect(findAll(tree, ScrollView)).toHaveLength(0);
  expect(links.map((link) => link.accessibilityLabel)).toEqual(['Home', 'Release']);
  expect(links.map((link) => link.accessibilityState)).toEqual([
    { disabled: false, selected: false },
    { disabled: true, selected: false },
  ]);
  expect(findAll(tree, SafeAreaView).map((node) => node.edges)).toEqual([
    ['top', 'left', 'right'],
    ['bottom', 'left', 'right'],
  ]);

  menuOpen = true;
  const openTree = render({ ...props, presentation: { compactNavigation: 'root-bottom' } });
  expect(
    findAll(openTree, Pressable)
      .filter((node) => node.accessibilityRole === 'link')
      .map((link) => link.accessibilityLabel),
  ).toEqual(['Home', 'Build', 'Release', 'Home', 'Release']);
});

test('applies application colors and opt-in icons to the sidebar and top bar', () => {
  size = 'expanded';
  const tree = render({
    ...props,
    presentation: {
      compactNavigation: 'bottom',
      showSidebarIcons: true,
      sidebar: { background: 'side' },
      topBar: { background: 'bar', foreground: 'on-top' },
    },
  });
  const styles = JSON.stringify(
    [...findAll(tree, View), ...findAll(tree, ScrollView), ...findAll(tree, Text)].map(
      (node) => node.style,
    ),
  );

  expect(findAll(tree, ScrollView)).toHaveLength(1);
  expect(findAll(tree, NavigatorTabIcon)).toHaveLength(1);
  expect(styles).toContain('"backgroundColor":"side"');
  expect(styles).toContain('"backgroundColor":"bar"');
  expect(styles).toContain('"color":"on-top"');
});

test('shows consumer branding in the compact header and keeps the page heading and menu', () => {
  const tree = render({ ...props, presentation: { branding } });

  expect(findAll(tree, BrandImage).map((node) => node.source)).toEqual(['logo', 'wordmark']);
  expect(findText(tree, 'Build')).toHaveLength(1);
  expect(findText(tree, 'Menu')).toHaveLength(1);
});

test('replaces the sidebar title with consumer branding and leaves the header unbranded', () => {
  size = 'expanded';
  expect(findText(render(props), 'Workspace')).toHaveLength(1);

  const tree = render({ ...props, presentation: { branding } });

  expect(findText(tree, 'Workspace')).toEqual([]);
  expect(findAll(tree, BrandImage).map((node) => node.source)).toEqual(['logo', 'wordmark']);
  expect(
    findAll(tree, ScrollView).flatMap((node) =>
      findAll(node.children as ReactNode, BrandImage).map((image) => image.source),
    ),
  ).toEqual(['logo', 'wordmark']);
});

/*** Render the navigator and its function components down to host elements. */
function render(input: WorkspaceNavigatorProps): ReactNode {
  return expand(WorkspaceNavigator(input));
}

/*** Invoke non-host function components so the whole tree can be inspected. */
function expand(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return node.map((child) => expand(child as ReactNode));
  if (!isValidElement<{ children?: ReactNode }>(node)) return node;
  const hosts: unknown[] = [
    Image,
    Pressable,
    SafeAreaView,
    ScrollView,
    Slot,
    Text,
    View,
    NavigatorTabIcon,
  ];
  if (typeof node.type === 'function' && !hosts.includes(node.type)) {
    return expand((node.type as (props: unknown) => ReactNode)(node.props));
  }
  return { ...node, props: { ...node.props, children: expand(node.props.children) } };
}

/*** Collect the props of every element of one host type. */
function findAll(node: ReactNode, type: unknown): Record<string, unknown>[] {
  if (Array.isArray(node)) return node.flatMap((child) => findAll(child as ReactNode, type));
  if (!isValidElement<Record<string, unknown>>(node)) return [];
  const own = node.type === type ? [node.props] : [];
  return [...own, ...findAll(node.props.children as ReactNode, type)];
}

/*** Collect host text elements carrying exactly one string. */
function findText(node: ReactNode, text: string) {
  return findAll(node, Text).filter((props) => props.children === text);
}
