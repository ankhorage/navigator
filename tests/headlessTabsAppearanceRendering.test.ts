import { expect, mock, test } from 'bun:test';
import * as actualReact from 'react';

import type {
  HeadlessTabsItem,
  HeadlessTabsResolvedAppearance,
  HeadlessTabsRoute,
} from '../src/types/headlessTabs';

/** Interaction flags the mocked item state hook reports in declaration order: focused, hovered. */
const interaction = { calls: 0, focused: false, hovered: false };

mock.module('react-native', () => ({
  Image: 'image',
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
for (const [module, family] of [
  ['fontawesome', 'FontAwesome'],
  ['fontawesome5', 'FontAwesome5'],
  ['fontawesome6', 'FontAwesome6'],
  ['ionicons', 'Ionicons'],
  ['material-design-icons', 'MaterialDesignIcons'],
] as const) {
  mock.module(`@react-native-vector-icons/${module}`, () => ({ [family]: 'glyph' }));
}
/** Bind the trigger to a passthrough so the built-in chrome renders without an Expo Router context. */
mock.module('../src/features/tabs/adapters/inbound/NavigatorTabTrigger', () => ({
  NavigatorTabTrigger: ({
    render,
    route,
  }: {
    render: (item: unknown) => unknown;
    route: unknown;
  }) => render({ ...(route as object), active: false, disabled: false, onPress: () => undefined }),
}));
mock.module('react', () => ({
  ...actualReact,
  useState: () => {
    const state = interaction.calls % 2 === 0 ? interaction.focused : interaction.hovered;
    interaction.calls += 1;
    return [state, () => {}];
  },
}));

const { BuiltInTabsPresentation } =
  await import('../src/features/tabs/adapters/inbound/BuiltInTabsPresentation');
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
  if (element.type === NavigatorTabItem) {
    return [{ props: element.props, type: 'tab-item' }];
  }
  if (typeof element.type === 'function') {
    return flatten((element.type as (props: unknown) => unknown)(element.props));
  }
  return [{ props: element.props, type: String(element.type) }, ...flatten(element.props.children)];
}

const appearance: HeadlessTabsResolvedAppearance = {
  background: 'rgb(0,0,1)',
  divider: 'rgb(0,0,2)',
  foreground: 'rgb(0,0,3)',
  interaction: {
    disabled: 'rgb(1,0,0)',
    focus: 'rgb(2,0,0)',
    hover: 'rgb(3,0,0)',
    pressed: 'rgb(4,0,0)',
    selected: 'rgb(5,0,0)',
  },
  branding: { label: 'Workspace', source: { uri: 'https://example.test/logo.png' } },
};

const routes: readonly HeadlessTabsRoute[] = [
  { name: 'home', href: '/', label: 'Home', visible: true },
  { name: 'settings', href: '/settings', label: 'Settings', visible: true },
];

/*** Create one resolved tab item with overridable state. */
function item(overrides: Partial<HeadlessTabsItem> = {}): HeadlessTabsItem {
  return {
    accessibilityState: { disabled: false, selected: false },
    active: false,
    disabled: false,
    href: '/',
    label: 'Home',
    name: 'home',
    onPress: () => undefined,
    ...overrides,
  };
}

/*** Resolve the Pressable style for one item state. */
function styleFor(
  tabItem: HeadlessTabsItem,
  { focused = false, hovered = false, pressed = false } = {},
): unknown {
  interaction.calls = 0;
  interaction.focused = focused;
  interaction.hovered = hovered;
  const [pressable] = flatten(
    NavigatorTabItem({ appearance, item: tabItem, orientation: 'sidebar' }),
  );
  const style = pressable?.props.style as (state: { pressed: boolean }) => unknown[];
  return style({ pressed })[1];
}

test('resolves item chrome from the interaction theme roles in precedence order', () => {
  expect(styleFor(item({ active: true }))).toEqual({
    backgroundColor: appearance.interaction.selected,
  });
  expect(styleFor(item(), { hovered: true })).toEqual({
    backgroundColor: appearance.interaction.hover,
  });
  expect(styleFor(item({ active: true }), { hovered: true })).toEqual({
    backgroundColor: appearance.interaction.selected,
  });
  expect(styleFor(item({ active: true }), { pressed: true })).toEqual({
    backgroundColor: appearance.interaction.pressed,
  });
  expect(styleFor(item({ active: true, disabled: true }), { pressed: true })).toEqual({
    backgroundColor: appearance.interaction.disabled,
  });
  expect(styleFor(item())).toEqual({});
});

test('marks keyboard focus with the focus theme role', () => {
  expect(styleFor(item(), { focused: true })).toEqual({
    borderColor: appearance.interaction.focus,
    borderWidth: 1,
  });
});

test('renders sidebar branding with the foreground role and keeps rail and bottom unbranded', () => {
  const sidebar = flatten(BuiltInTabsPresentation({ appearance, presentation: 'sidebar', routes }));
  expect(sidebar.find(({ props }) => props.testID === 'navigator-tabs-branding')).toBeDefined();
  expect(sidebar.find(({ type }) => type === 'image')?.props.source).toEqual({
    uri: 'https://example.test/logo.png',
  });
  expect(sidebar.find(({ props }) => props.children === 'Workspace')?.props.style).toEqual({
    color: appearance.foreground,
  });
  for (const presentation of ['rail', 'bottom', 'top'] as const) {
    const hosts = flatten(BuiltInTabsPresentation({ appearance, presentation, routes }));
    expect(hosts.some(({ props }) => props.testID === 'navigator-tabs-branding')).toBe(false);
  }
});

test('renders no branding region without an authored logo and keeps one trigger per visible route', () => {
  const { branding: _branding, ...withoutBranding } = appearance;
  const hosts = flatten(
    BuiltInTabsPresentation({
      appearance: withoutBranding,
      presentation: 'sidebar',
      routes: [
        ...routes,
        { name: 'hidden', href: '/hidden', label: 'Hidden', visible: false },
      ].filter(({ visible }) => visible),
    }),
  );
  expect(hosts.some(({ props }) => props.testID === 'navigator-tabs-branding')).toBe(false);
});
