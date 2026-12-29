import { expect, mock, test } from 'bun:test';

import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

import type { BuiltInTabsPresentation as Presentation } from './BuiltInTabsPresentation.js';

const View = () => null;
const ScrollView = () => null;
const Text = () => null;
const Image = () => null;
const ImageBackground = () => null;

void mock.module('react-native', () => ({
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet: { create: (styles: unknown) => styles },
  Text,
  View,
}));
void mock.module('./NavigatorTabTrigger.js', () => ({ NavigatorTabTrigger: () => null }));
void mock.module('./NavigatorTabItem.js', () => ({ NavigatorTabItem: () => null }));

// Another suite mocks the shared module; load the implementation for this test's route-key contract.
const specifier = './BuiltInTabsPresentation.tsx?real';
const { BuiltInTabsPresentation } = (await import(specifier)) as {
  BuiltInTabsPresentation: typeof Presentation;
};

const routes = [
  { href: 'first', label: 'First', name: 'first', visible: true },
  { href: 'second', label: 'Second', name: 'second', visible: true },
];

test.each(['bottom', 'top', 'rail', 'sidebar'] as const)(
  'keys custom rendered %s items by route identity',
  (presentation) => {
    const result = BuiltInTabsPresentation({
      appearance: undefined,
      presentation,
      renderItem: () => <View key="item" />,
      routes,
    }) as ReactElement<{ children: ReactNode }>;
    const container =
      presentation === 'rail' || presentation === 'sidebar'
        ? (result.type as (props: unknown) => ReactElement<{ children: ReactNode }>)(result.props)
        : result;
    expect(findFragmentKeys(container)).toEqual(['first', 'second']);
  },
);

/*** Collect mapped route identities from a built-in presentation tree. */
function findFragmentKeys(node: ReactNode): string[] {
  if (Array.isArray(node)) return node.flatMap(findFragmentKeys);
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  if (node.type === Fragment) return [String(node.key)];
  return findFragmentKeys(node.props.children);
}
