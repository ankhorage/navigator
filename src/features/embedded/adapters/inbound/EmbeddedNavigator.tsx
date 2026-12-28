import {
  type BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';

import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import type {
  EmbeddedNavigatorIconSourceResolver,
  EmbeddedNavigatorProps,
  EmbeddedNavigatorScreenRenderer,
} from '../../../../types/embeddedNavigation.js';
import { resolveNavigatorIcon } from '../../../../utils/resolveNavigatorIcon.js';
import { useHydrationSafeSize } from '../../../../utils/useHydrationSafeSize.js';
import { NavigatorTabIcon } from '../../../tabs/adapters/inbound/NavigatorTabIcon.js';
import { resolveHeadlessTabsPresentation } from '../../../tabs/domain/resolveHeadlessTabsPresentation.js';
import { resolveEmbeddedInitialRoute } from '../../domain/resolveEmbeddedInitialRoute.js';
import { resolveEmbeddedScreenOptions } from '../../domain/resolveEmbeddedScreenOptions.js';

import { EmbeddedTabsPresentation } from './EmbeddedTabsPresentation.js';

/*** Mount an AppNavigatorManifest in navigation state isolated from its Expo Router host. */
export function EmbeddedNavigator({
  manifest,
  renderScreen,
  navigationRef,
  iconSourceResolver,
}: EmbeddedNavigatorProps) {
  return (
    <NavigationIndependentTree>
      <NavigationContainer ref={navigationRef}>
        <EmbeddedNavigatorNode
          iconSourceResolver={iconSourceResolver}
          node={manifest}
          renderScreen={renderScreen}
        />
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
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: NavigatorNode;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  switch (node.type) {
    case 'stack':
      return (
        <EmbeddedStackNavigator
          iconSourceResolver={iconSourceResolver}
          node={node}
          renderScreen={renderScreen}
        />
      );
    case 'tabs':
      return (
        <EmbeddedTabsNavigator
          iconSourceResolver={iconSourceResolver}
          node={node}
          renderScreen={renderScreen}
        />
      );
    case 'drawer':
      return (
        <EmbeddedDrawerNavigator
          iconSourceResolver={iconSourceResolver}
          node={node}
          renderScreen={renderScreen}
        />
      );
    case 'slot':
      return (
        <EmbeddedRoute
          iconSourceResolver={iconSourceResolver}
          renderScreen={renderScreen}
          route={resolveEmbeddedInitialRoute(node)}
        />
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
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'stack' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  return (
    <Stack.Navigator initialRouteName={node.initialRouteName} screenOptions={node.options}>
      {node.routes.map((route) => (
        <Stack.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedScreenOptions(node, route)}
        >
          {() => (
            <EmbeddedRoute
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
            />
          )}
        </Stack.Screen>
      ))}
    </Stack.Navigator>
  );
}

/*** Render one Tabs node through the public bottom-tabs implementation. */
function EmbeddedTabsNavigator({
  node,
  renderScreen,
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'tabs' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  if (node.implementation === 'headless') {
    return (
      <EmbeddedHeadlessTabsNavigator
        iconSourceResolver={iconSourceResolver}
        node={node}
        renderScreen={renderScreen}
      />
    );
  }
  return (
    <Tabs.Navigator initialRouteName={node.initialRouteName}>
      {node.routes.map((route) => (
        <Tabs.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedTabScreenOptions(node, route, iconSourceResolver)}
        >
          {() => (
            <EmbeddedRoute
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
            />
          )}
        </Tabs.Screen>
      ))}
    </Tabs.Navigator>
  );
}

/** Render headless manifest tabs with Navigator's responsive built-in presentation. */
function EmbeddedHeadlessTabsNavigator({
  node,
  renderScreen,
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { implementation: 'headless'; type: 'tabs' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  const { presentation } = resolveHeadlessTabsPresentation(node, useHydrationSafeSize());
  if (presentation === 'custom') {
    throw new Error('Embedded navigator does not support custom Headless Tabs presentations.');
  }
  return (
    <Tabs.Navigator
      initialRouteName={node.initialRouteName}
      screenOptions={{
        tabBarPosition:
          presentation === 'rail' || presentation === 'sidebar' ? 'left' : presentation,
      }}
      tabBar={(props) => (
        <EmbeddedTabsPresentation
          iconSourceResolver={iconSourceResolver}
          node={node}
          presentation={presentation}
          props={props}
        />
      )}
    >
      {node.routes.map((route) => (
        <Tabs.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedTabScreenOptions(node, route, iconSourceResolver)}
        >
          {() => (
            <EmbeddedRoute
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
            />
          )}
        </Tabs.Screen>
      ))}
    </Tabs.Navigator>
  );
}

/*** Render one Drawer node through the public React Navigation drawer implementation. */
function EmbeddedDrawerNavigator({
  node,
  renderScreen,
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'drawer' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
}) {
  return (
    <Drawer.Navigator initialRouteName={node.initialRouteName} screenOptions={node.options}>
      {node.routes.map((route) => (
        <Drawer.Screen
          key={route.name}
          name={route.name}
          options={resolveEmbeddedScreenOptions(node, route)}
        >
          {() => (
            <EmbeddedRoute
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
            />
          )}
        </Drawer.Screen>
      ))}
    </Drawer.Navigator>
  );
}

/*** Render a consumer screen or recurse into its nested navigation topology. */
function EmbeddedRoute({
  route,
  renderScreen,
  iconSourceResolver,
}: {
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  route: RouteDefinition;
}): ReactNode {
  if (route.navigator !== undefined) {
    return (
      <EmbeddedNavigatorNode
        iconSourceResolver={iconSourceResolver}
        node={route.navigator}
        renderScreen={renderScreen}
      />
    );
  }
  if (route.screenId === undefined) {
    throw new Error(`Embedded navigator route ${JSON.stringify(route.name)} requires a screenId.`);
  }
  return renderScreen({ route, screenId: route.screenId });
}

/** Translate canonical route metadata into React Navigation bottom-tab options. */
function resolveEmbeddedTabScreenOptions(
  node: Extract<NavigatorNode, { type: 'tabs' }>,
  route: RouteDefinition,
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined,
): BottomTabNavigationOptions {
  const icon = resolveNavigatorIcon(route.icon, iconSourceResolver);
  return {
    ...resolveEmbeddedScreenOptions(node, route),
    ...(icon === undefined
      ? {}
      : {
          tabBarIcon: ({ color, size }) => (
            <NavigatorTabIcon color={color} icon={{ ...icon, size }} />
          ),
        }),
  };
}
