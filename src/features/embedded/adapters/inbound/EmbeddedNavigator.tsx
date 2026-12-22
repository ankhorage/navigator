import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';

import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import type {
  EmbeddedNavigatorProps,
  EmbeddedNavigatorScreenRenderer,
} from '../../../../types/embeddedNavigation.js';
import { resolveEmbeddedInitialRoute } from '../../domain/resolveEmbeddedInitialRoute.js';
import { resolveEmbeddedScreenOptions } from '../../domain/resolveEmbeddedScreenOptions.js';

/*** Mount an AppNavigatorManifest in navigation state isolated from its Expo Router host. */
export function EmbeddedNavigator({
  manifest,
  renderScreen,
  navigationRef,
}: EmbeddedNavigatorProps) {
  return (
    <NavigationIndependentTree>
      <NavigationContainer ref={navigationRef}>
        <EmbeddedNavigatorNode node={manifest} renderScreen={renderScreen} />
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

/*** Render one manifest node with only public React Navigation navigator implementations. */
function EmbeddedNavigatorNode({
  node,
  renderScreen,
}: {
  node: NavigatorNode;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  switch (node.type) {
    case 'stack':
      return <EmbeddedStackNavigator node={node} renderScreen={renderScreen} />;
    case 'tabs':
      return <EmbeddedTabsNavigator node={node} renderScreen={renderScreen} />;
    case 'drawer':
      return <EmbeddedDrawerNavigator node={node} renderScreen={renderScreen} />;
    case 'slot':
      return (
        <EmbeddedRoute renderScreen={renderScreen} route={resolveEmbeddedInitialRoute(node)} />
      );
    case 'custom':
    case 'split-view':
      throw new Error(`Embedded navigator does not support ${node.type} topology.`);
  }
}

/*** Render one Stack node through the public native stack implementation. */
function EmbeddedStackNavigator({
  node,
  renderScreen,
}: {
  node: Extract<NavigatorNode, { type: 'stack' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  return (
    <Stack.Navigator initialRouteName={node.initialRouteName}>
      {node.routes.map((route) => (
        <Stack.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedScreenOptions(node.type, route)}
        >
          {() => <EmbeddedRoute renderScreen={renderScreen} route={route} />}
        </Stack.Screen>
      ))}
    </Stack.Navigator>
  );
}

/*** Render one Tabs node through the public bottom-tabs implementation. */
function EmbeddedTabsNavigator({
  node,
  renderScreen,
}: {
  node: Extract<NavigatorNode, { type: 'tabs' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  return (
    <Tabs.Navigator initialRouteName={node.initialRouteName}>
      {node.routes.map((route) => (
        <Tabs.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedScreenOptions(node.type, route)}
        >
          {() => <EmbeddedRoute renderScreen={renderScreen} route={route} />}
        </Tabs.Screen>
      ))}
    </Tabs.Navigator>
  );
}

/*** Render one Drawer node through the public React Navigation drawer implementation. */
function EmbeddedDrawerNavigator({
  node,
  renderScreen,
}: {
  node: Extract<NavigatorNode, { type: 'drawer' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  return (
    <Drawer.Navigator initialRouteName={node.initialRouteName} screenOptions={node.options}>
      {node.routes.map((route) => (
        <Drawer.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedScreenOptions(node.type, route)}
        >
          {() => <EmbeddedRoute renderScreen={renderScreen} route={route} />}
        </Drawer.Screen>
      ))}
    </Drawer.Navigator>
  );
}

/*** Render a consumer screen or recurse into its nested navigation topology. */
function EmbeddedRoute({
  route,
  renderScreen,
}: {
  renderScreen: EmbeddedNavigatorScreenRenderer;
  route: RouteDefinition;
}): ReactNode {
  if (route.navigator !== undefined) {
    return <EmbeddedNavigatorNode node={route.navigator} renderScreen={renderScreen} />;
  }
  if (route.screenId === undefined) {
    throw new Error(`Embedded navigator route ${JSON.stringify(route.name)} requires a screenId.`);
  }
  return renderScreen({ route, screenId: route.screenId });
}
