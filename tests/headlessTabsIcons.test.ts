import { expect, mock, test } from 'bun:test';
import * as actualReact from 'react';
import { createElement, type ReactNode } from 'react';

import type { HeadlessTabsItem } from '../src/types/headlessTabs';

/*** Create a stand-in vector family that exposes the props it receives. */
function createFamily(family: string) {
  return (props: { color?: string; name: string; size: number }) =>
    createElement('i', {
      'data-color': props.color,
      'data-family': family,
      'data-name': props.name,
      'data-size': props.size,
    });
}

mock.module('react-native', () => ({
  Image: 'image',
  ImageBackground: 'image-background',
  Platform: {
    OS: 'web',
    select: (values: Record<string, unknown>) => values.web ?? values.default,
  },
  Pressable: 'pressable',
  ScrollView: 'scroll',
  StyleSheet: {
    compose: (left: unknown, right: unknown) => [left, right],
    create: (styles: unknown) => styles,
    hairlineWidth: 1,
  },
  Text: 'text',
  View: 'view',
}));

mock.module('@react-native-vector-icons/fontawesome', () => ({
  FontAwesome: createFamily('FontAwesome'),
}));
mock.module('@react-native-vector-icons/fontawesome5', () => ({
  FontAwesome5: createFamily('FontAwesome5'),
}));
mock.module('@react-native-vector-icons/fontawesome6', () => ({
  FontAwesome6: createFamily('FontAwesome6'),
}));
mock.module('@react-native-vector-icons/ionicons', () => ({
  Ionicons: createFamily('Ionicons'),
}));
mock.module('@react-native-vector-icons/material-design-icons', () => ({
  MaterialDesignIcons: createFamily('MaterialDesignIcons'),
}));
/** Interaction flags the mocked item state hook reports in declaration order: focused, hovered. */
const interaction = { calls: 0, focused: false, hovered: false };
mock.module('react', () => ({
  ...actualReact,
  useState: () => {
    const state = interaction.calls % 2 === 0 ? interaction.focused : interaction.hovered;
    interaction.calls += 1;
    return [state, () => {}];
  },
}));

const { NavigatorTabItem } = await import('../src/features/tabs/adapters/inbound/NavigatorTabItem');

interface Host {
  readonly props: Record<string, unknown>;
  readonly type: string;
}

/*** Expand function components until only host elements remain, returning them flattened. */
function flatten(node: unknown): Host[] {
  if (Array.isArray(node)) return node.flatMap(flatten);
  if (typeof node !== 'object' || node === null || !('type' in node)) return [];
  const element = node as { props: Record<string, unknown>; type: unknown };
  if (typeof element.type === 'function') {
    return flatten((element.type as (props: unknown) => unknown)(element.props));
  }
  return [{ props: element.props, type: String(element.type) }, ...flatten(element.props.children)];
}

const appearance = {
  background: '#000',
  divider: '#111',
  foreground: '#abcdef',
  interaction: { disabled: '#1', focus: '#2', hover: '#3', pressed: '#4', selected: '#5' },
} as const;

/*** Render one item through the built-in tab item chrome and return its host elements. */
function render(
  icon: HeadlessTabsItem['icon'],
  presentation: 'bottom' | 'rail' | 'sidebar' = 'bottom',
  withAppearance = true,
  badge?: ReactNode,
): Host[] {
  const item: HeadlessTabsItem = {
    accessibilityState: { disabled: false, selected: true },
    active: true,
    badge,
    disabled: false,
    href: '/home',
    icon,
    label: 'Home',
    name: 'home',
    onPress: () => undefined,
  };
  return flatten(
    NavigatorTabItem({
      appearance: withAppearance ? appearance : undefined,
      item,
      presentation,
    }),
  );
}

/*** Find the rendered vector glyph stand-ins. */
function glyphs(hosts: Host[]): Host[] {
  return hosts.filter(({ type }) => type === 'i');
}

test('renders named icons through each supported vector family with the theme foreground', () => {
  for (const provider of [
    'FontAwesome',
    'FontAwesome5',
    'FontAwesome6',
    'Ionicons',
    'MaterialDesignIcons',
  ]) {
    const hosts = render({ name: 'home', provider });
    expect(glyphs(hosts).map(({ props }) => props)).toEqual([
      expect.objectContaining({
        'data-color': '#abcdef',
        'data-family': provider,
        'data-name': 'home',
      }),
    ]);
    expect(hosts.some(({ props }) => props.children === 'Home')).toBe(true);
  }
});

test('defaults named icons to Ionicons and honors authored size and color without a theme', () => {
  const [glyph] = glyphs(render({ color: '#123456', name: 'home', size: 32 }, 'bottom', false));
  expect(glyph?.props).toMatchObject({
    'data-color': '#123456',
    'data-family': 'Ionicons',
    'data-size': 32,
  });
});

test('renders resolved media sources in every built-in orientation', () => {
  for (const orientation of ['bottom', 'rail', 'sidebar'] as const) {
    const image = render({ source: { uri: 'https://example.test/a.png' } }, orientation).find(
      ({ type }) => type === 'image',
    );
    expect(image?.props.source).toEqual({ uri: 'https://example.test/a.png' });
    const size = orientation === 'sidebar' ? 20 : 24;
    expect(image?.props.style).toMatchObject({ height: size, tintColor: '#abcdef', width: size });
  }
});

test('skips unresolved media references and unknown providers but keeps label and badge', () => {
  const badge = createElement('b', null, '3');
  const unresolved = render({ source: { mediaId: 'brand' } }, 'rail', true, badge);
  expect(unresolved.some(({ type }) => type === 'image')).toBe(false);
  expect(unresolved.some(({ props }) => props.children === 'Home')).toBe(true);
  expect(unresolved.some(({ type }) => type === 'b')).toBe(true);
  expect(glyphs(render({ name: 'home', provider: 'Unknown' }))).toEqual([]);
  for (const inherited of ['constructor', 'toString', '__proto__']) {
    expect(glyphs(render({ name: 'home', provider: inherited }))).toEqual([]);
  }
});

test('renders no icon when a route has none', () => {
  const hosts = render(undefined);
  expect(glyphs(hosts)).toEqual([]);
  expect(hosts.some(({ type }) => type === 'image')).toBe(false);
  expect(hosts.some(({ props }) => props.children === 'Home')).toBe(true);
});

/*** Resolve the merged style of the content row that holds the icon, label and badge. */
function contentStyle(hosts: Host[]): Record<string, unknown> {
  const content = hosts.find(
    ({ props, type }) => type === 'view' && Array.isArray(props.style) && props.style.length === 3,
  );
  return Object.assign({}, ...(content?.props.style as unknown[]).filter(Boolean));
}

test('places sidebar icons left of the label while rail and bottom navigation stack them', () => {
  const icon = { name: 'home' };
  expect(contentStyle(render(icon, 'sidebar'))).toMatchObject({ flexDirection: 'row' });
  expect(contentStyle(render(icon, 'rail')).flexDirection).toBeUndefined();
  expect(contentStyle(render(icon, 'bottom')).flexDirection).toBeUndefined();
  const hosts = render(icon, 'sidebar');
  expect(hosts.findIndex(({ type }) => type === 'i')).toBeLessThan(
    hosts.findIndex(({ props }) => props.children === 'Home'),
  );
});

/*** Resolve the Pressable style one built-in sidebar item reports for a given interaction state. */
function itemStyle(
  overrides: Partial<HeadlessTabsItem>,
  { focused = false, hovered = false, pressed = false } = {},
): unknown {
  interaction.calls = 0;
  interaction.focused = focused;
  interaction.hovered = hovered;
  const item: HeadlessTabsItem = {
    accessibilityState: { disabled: false, selected: false },
    active: false,
    disabled: false,
    href: '/home',
    label: 'Home',
    name: 'home',
    onPress: () => undefined,
    ...overrides,
  };
  const [pressable] = flatten(NavigatorTabItem({ appearance, item, presentation: 'sidebar' }));
  const style = pressable?.props.style as (state: { pressed: boolean }) => unknown[];
  const resolved = style({ pressed })[1];
  interaction.focused = false;
  interaction.hovered = false;
  return resolved;
}

test('resolves item chrome from the interaction theme roles in precedence order', () => {
  expect(itemStyle({ active: true })).toEqual({ backgroundColor: '#5' });
  expect(itemStyle({}, { hovered: true })).toEqual({ backgroundColor: '#3' });
  expect(itemStyle({ active: true }, { hovered: true })).toEqual({ backgroundColor: '#5' });
  expect(itemStyle({ active: true }, { pressed: true })).toEqual({ backgroundColor: '#4' });
  expect(itemStyle({ active: true, disabled: true }, { pressed: true })).toEqual({
    backgroundColor: '#1',
  });
  expect(itemStyle({})).toEqual({});
});

test('marks keyboard focus with the focus theme role', () => {
  expect(itemStyle({}, { focused: true })).toEqual({ borderColor: '#2', borderWidth: 1 });
});
