import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import type {
  EmbeddedNavigatorIconSourceResolver,
  EmbeddedNavigatorProps,
  EmbeddedNavigatorScreenRenderer,
} from '../../../../types/embeddedNavigation.js';
import type {
  HeadlessTabsBrandingMediaResolver,
  HeadlessTabsThemeRoleResolver,
} from '../../../../types/headlessTabs.js';
import { useContainerResponsiveSize } from '../../../../utils/useContainerResponsiveSize.js';
import { resolveHeadlessTabsAppearance as resolveAppearance } from '../../../tabs/adapters/inbound/resolveHeadlessTabsAppearance.js';
import { resolveHeadlessTabsPresentation } from '../../../tabs/domain/resolveHeadlessTabsPresentation.js';
import { resolveEmbeddedInitialRoute } from '../../domain/resolveEmbeddedInitialRoute.js';
import { resolveEmbeddedScreenOptions } from '../../domain/resolveEmbeddedScreenOptions.js';

import { EmbeddedTabsPresentation } from './EmbeddedTabsPresentation.js';
import { resolveEmbeddedTabScreenOptions } from './resolveEmbeddedTabScreenOptions.js';

/*** Mount an AppNavigatorManifest in navigation state isolated from its Expo Router host. */
export function EmbeddedNavigator({
  manifest,
  renderScreen,
  navigationRef,
  iconSourceResolver,
  brandingMediaResolver,
  themeRoleResolver,
}: EmbeddedNavigatorProps) {
  return (
    <NavigationIndependentTree>
      <NavigationContainer ref={navigationRef}>
        <EmbeddedNavigatorNode
          brandingMediaResolver={brandingMediaResolver}
          iconSourceResolver={iconSourceResolver}
          node={manifest}
          renderScreen={renderScreen}
          themeRoleResolver={themeRoleResolver}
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
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: NavigatorNode;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
}) {
  const resolvers = { brandingMediaResolver, iconSourceResolver, themeRoleResolver };
  switch (node.type) {
    case 'stack':
      return <EmbeddedStackNavigator {...resolvers} node={node} renderScreen={renderScreen} />;
    case 'tabs':
      return <EmbeddedTabsNavigator {...resolvers} node={node} renderScreen={renderScreen} />;
    case 'drawer':
      return <EmbeddedDrawerNavigator {...resolvers} node={node} renderScreen={renderScreen} />;
    case 'slot':
      return (
        <EmbeddedRoute
          {...resolvers}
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
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'stack' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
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
              brandingMediaResolver={brandingMediaResolver}
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
              themeRoleResolver={themeRoleResolver}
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
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'tabs' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
}) {
  if (node.implementation === 'headless') {
    return (
      <EmbeddedHeadlessTabsNavigator
        brandingMediaResolver={brandingMediaResolver}
        iconSourceResolver={iconSourceResolver}
        node={node}
        renderScreen={renderScreen}
        themeRoleResolver={themeRoleResolver}
      />
    );
  }
  return (
    <Tabs.Navigator initialRouteName={node.initialRouteName}>
      {renderEmbeddedTabScreens(
        node,
        renderScreen,
        iconSourceResolver,
        brandingMediaResolver,
        themeRoleResolver,
      )}
    </Tabs.Navigator>
  );
}

/** Render headless manifest tabs with Navigator's responsive built-in presentation. */
function EmbeddedHeadlessTabsNavigator({
  node,
  renderScreen,
  iconSourceResolver,
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { implementation: 'headless'; type: 'tabs' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
}) {
  const { size, onLayout } = useContainerResponsiveSize();
  const { presentation, appearance } = resolveHeadlessTabsPresentation(node, size);
  const resolvedAppearance = resolveAppearance(
    appearance,
    brandingMediaResolver,
    themeRoleResolver,
  );
  if (presentation === 'custom')
    throw new Error('Embedded navigator does not support custom Headless Tabs presentations.');
  const tabBarPosition =
    presentation === 'rail' || presentation === 'sidebar' ? 'left' : presentation;
  return (
    <View style={styles.container} onLayout={onLayout}>
      <Tabs.Navigator
        initialRouteName={node.initialRouteName}
        screenOptions={{ tabBarPosition }}
        tabBar={(props) => (
          <EmbeddedTabsPresentation
            appearance={resolvedAppearance}
            iconSourceResolver={iconSourceResolver}
            node={node}
            presentation={presentation}
            props={props}
          />
        )}
      >
        {renderEmbeddedTabScreens(
          node,
          renderScreen,
          iconSourceResolver,
          brandingMediaResolver,
          themeRoleResolver,
        )}
      </Tabs.Navigator>
    </View>
  );
}

/*** Render the shared route screens for both declared and headless tab implementations. */
function renderEmbeddedTabScreens(
  node: Extract<NavigatorNode, { type: 'tabs' }>,
  renderScreen: EmbeddedNavigatorScreenRenderer,
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined,
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined,
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined,
) {
  return node.routes.map((route) => (
    <Tabs.Screen
      key={route.name}
      name={route.name}
      options={resolveEmbeddedTabScreenOptions(node, route, iconSourceResolver)}
    >
      {() => (
        <EmbeddedRoute
          brandingMediaResolver={brandingMediaResolver}
          iconSourceResolver={iconSourceResolver}
          renderScreen={renderScreen}
          route={route}
          themeRoleResolver={themeRoleResolver}
        />
      )}
    </Tabs.Screen>
  ));
}

/*** Render one Drawer node through the public React Navigation drawer implementation. */
function EmbeddedDrawerNavigator({
  node,
  renderScreen,
  iconSourceResolver,
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { type: 'drawer' }>;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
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
              brandingMediaResolver={brandingMediaResolver}
              iconSourceResolver={iconSourceResolver}
              renderScreen={renderScreen}
              route={route}
              themeRoleResolver={themeRoleResolver}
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
  brandingMediaResolver,
  themeRoleResolver,
}: {
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  renderScreen: EmbeddedNavigatorScreenRenderer;
  route: RouteDefinition;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
}): ReactNode {
  if (route.navigator !== undefined) {
    return (
      <EmbeddedNavigatorNode
        brandingMediaResolver={brandingMediaResolver}
        iconSourceResolver={iconSourceResolver}
        node={route.navigator}
        renderScreen={renderScreen}
        themeRoleResolver={themeRoleResolver}
      />
    );
  }
  if (route.screenId === undefined) {
    throw new Error(`Embedded navigator route ${JSON.stringify(route.name)} requires a screenId.`);
  }
  return renderScreen({ route, screenId: route.screenId });
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
