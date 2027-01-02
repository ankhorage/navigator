import { expect, mock, test } from 'bun:test';
import { createElement, isValidElement, type ReactNode } from 'react';

import type { BuiltInTabsPresentation as Presentation } from '../src/features/tabs/adapters/inbound/BuiltInTabsPresentation';

const react = await import('react');
const Image = () => null;
const ImageBackground = () => null;
const Pressable = () => null;
const ScrollView = () => null;
const Text = () => null;
const View = () => null;
const Host = () => null;

void mock.module('react', () => ({ ...react, useState: () => [false, () => undefined] }));
void mock.module('expo-router/ui', () => ({
  TabList: Host,
  TabSlot: Host,
  TabTrigger: Host,
  Tabs: Host,
  useTabTrigger: () => ({}),
}));
void mock.module('react-native', () => ({
  Image,
  ImageBackground,
  Platform: { OS: 'web', select: (values: Record<string, unknown>) => values.web },
  Pressable,
  ScrollView,
  StyleSheet: {
    compose: (left: unknown, right: unknown) => [left, right],
    create: (styles: unknown) => styles,
    hairlineWidth: 1,
  },
  Text,
  View,
}));
void mock.module('@react-native-vector-icons/fontawesome', () => ({
  FontAwesome: createFamily('FontAwesome'),
}));
void mock.module('@react-native-vector-icons/fontawesome5', () => ({
  FontAwesome5: createFamily('FontAwesome5'),
}));
void mock.module('@react-native-vector-icons/fontawesome6', () => ({
  FontAwesome6: createFamily('FontAwesome6'),
}));
void mock.module('@react-native-vector-icons/ionicons', () => ({
  Ionicons: createFamily('Ionicons'),
}));
void mock.module('@react-native-vector-icons/material-design-icons', () => ({
  MaterialDesignIcons: createFamily('MaterialDesignIcons'),
}));

/*** Keep vector stand-ins compatible with the icon presentation suite in a shared Bun process. */
function createFamily(family: string) {
  return (props: { color?: string; name: string; size: number }) =>
    createElement('i', {
      'data-color': props.color,
      'data-family': family,
      'data-name': props.name,
      'data-size': props.size,
    });
}

// Another test file mocks this module for the whole process; the query loads the real one.
const specifier = '../src/features/tabs/adapters/inbound/BuiltInTabsPresentation.tsx?real';
const { BuiltInTabsPresentation } = (await import(specifier)) as {
  BuiltInTabsPresentation: typeof Presentation;
};
const { NavigatorTabItem } = await import('../src/features/tabs/adapters/inbound/NavigatorTabItem');

const appearance = {
  background: 'background',
  divider: 'divider',
  foreground: 'foreground',
  interaction: {
    disabled: 'disabled',
    focus: 'focus',
    hover: 'hover',
    pressed: 'pressed',
    selected: 'selected',
  },
  sidebarBackground: { uri: 'artwork' },
};

test.each(['rail', 'sidebar'] as const)(
  'fills the %s panel with artwork behind the scrollable items',
  (presentation) => {
    const background = renderVerticalNavigation(presentation);

    expect(background.type).toBe(ImageBackground);
    expect(background.props).toMatchObject({
      source: { uri: 'artwork' },
      style: { flex: 1, minHeight: 0, width: '100%' },
    });
    expect(findElement(background, ScrollView)?.props).toMatchObject({
      accessibilityRole: 'tablist',
      testID: `navigator-tabs-${presentation}`,
    });
  },
);

test.each(['bottom', 'top'] as const)('keeps the %s bar free of artwork', (presentation) => {
  const navigation = BuiltInTabsPresentation({ appearance, presentation, routes: [] });

  expect(findElement(navigation, ImageBackground)).toBeUndefined();
});

test('contains wide and square branding logos within the sidebar image area', () => {
  const navigation = BuiltInTabsPresentation({
    appearance: { ...appearance, branding: { source: { uri: 'logo' } } },
    presentation: 'sidebar',
    routes: [],
  });
  expect(findBrandingImage(navigation)?.props).toMatchObject({
    resizeMode: 'contain',
    source: { uri: 'logo' },
    style: { height: 32, width: 80 },
  });
});

test.each([
  ['rail', 'Calendar'],
  ['sidebar', 'Approvals'],
  ['bottom', 'Approvals'],
  ['top', 'Approvals'],
] as const)('lets the %s label %s wrap instead of truncating', (presentation, label) => {
  const item = NavigatorTabItem({
    appearance,
    presentation,
    item: {
      accessibilityState: { disabled: false, selected: false },
      active: false,
      disabled: false,
      href: '/',
      label,
      name: label.toLowerCase(),
      onPress: () => undefined,
    },
  });

  expect(findElement(item, Text)?.props.children).toBe(label);
  expect(findElement(item, Text)?.props.numberOfLines).toBeUndefined();
});

/*** Unwrap the vertical presentation down to its outermost host element. */
function renderVerticalNavigation(presentation: 'rail' | 'sidebar') {
  const element = BuiltInTabsPresentation({ appearance, presentation, routes: [] });
  if (!isValidElement(element) || typeof element.type !== 'function') {
    throw new Error('Expected the vertical navigation component.');
  }
  const render = element.type as (props: unknown) => unknown;
  const host = render(element.props);
  if (!isValidElement<Record<string, unknown>>(host)) throw new Error('Expected a host element.');
  return host;
}

/*** Find the first element of one host type in a rendered tree. */
function findElement(
  node: ReactNode,
  type: unknown,
): undefined | { props: Record<string, unknown> } {
  if (Array.isArray(node)) {
    for (const child of node) {
      const match = findElement(child as ReactNode, type);
      if (match !== undefined) return match;
    }
    return undefined;
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === type) return node;
  return findElement(node.props.children, type);
}

/*** Render the sidebar branding component and return its image. */
function findBrandingImage(node: ReactNode): undefined | { props: Record<string, unknown> } {
  if (Array.isArray(node)) {
    return node
      .map((child) => findBrandingImage(child as ReactNode))
      .find((image) => image !== undefined);
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (typeof node.type === 'function' && node.type.name === 'BuiltInTabsBranding') {
    return findElement((node.type as (props: unknown) => ReactNode)(node.props), Image);
  }
  if (typeof node.type === 'function' && node.type.name === 'BuiltInTabsVerticalNavigation') {
    return findBrandingImage((node.type as (props: unknown) => ReactNode)(node.props));
  }
  return findBrandingImage(node.props.children);
}
