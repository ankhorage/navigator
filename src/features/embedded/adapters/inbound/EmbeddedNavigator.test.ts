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

const { EmbeddedNavigator } = await import('./EmbeddedNavigator.js');

const mountEmbeddedNavigator = (input: Parameters<typeof EmbeddedNavigator>[0]) =>
  EmbeddedNavigator(input) as ReactElement<{ children: ReactElement<{ ref?: unknown }> }>;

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
