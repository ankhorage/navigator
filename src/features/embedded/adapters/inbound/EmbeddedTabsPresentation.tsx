import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';

import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import type { EmbeddedNavigatorIconSourceResolver } from '../../../../types/embeddedNavigation.js';
import type {
  HeadlessTabsResolvedAppearance,
  HeadlessTabsRoute,
} from '../../../../types/headlessTabs.js';
import { resolveNavigatorIcon } from '../../../../utils/resolveNavigatorIcon.js';
import { BuiltInTabsPresentation } from '../../../tabs/adapters/inbound/BuiltInTabsPresentation.js';
import { NavigatorTabItem } from '../../../tabs/adapters/inbound/NavigatorTabItem.js';
import type { resolveHeadlessTabsPresentation } from '../../../tabs/domain/resolveHeadlessTabsPresentation.js';
import { resolveNavigationPanelStyle } from '../../../tabs/domain/resolveNavigationPanelStyle.js';

/** Adapt Navigator's built-in tab presentation to isolated React Navigation state. */
export function EmbeddedTabsPresentation({
  appearance,
  iconSourceResolver,
  node,
  presentation,
  props,
}: EmbeddedTabsPresentationProps) {
  const activeRoute = props.state.routes[props.state.index]?.name;
  const routes = node.routes
    .filter((route) => route.showInPrimaryNavigation !== false)
    .map((route) => createEmbeddedHeadlessTabsRoute(route, iconSourceResolver));
  return (
    <View
      style={[
        resolveNavigationPanelStyle({ presentation, insets: props.insets }),
        appearance === undefined ? undefined : { backgroundColor: appearance.background },
      ]}
    >
      <BuiltInTabsPresentation
        appearance={appearance}
        presentation={presentation}
        renderItem={(route, itemPresentation) => {
          const index = props.state.routes.findIndex((entry) => entry.name === route.name);
          return (
            <NavigatorTabItem
              appearance={appearance}
              item={{
                accessibilityState: { disabled: false, selected: route.name === activeRoute },
                active: route.name === activeRoute,
                disabled: false,
                href: route.href,
                icon: route.icon,
                label: route.label,
                name: route.name,
                onPress: () => {
                  if (index >= 0) props.navigation.navigate(route.name);
                },
              }}
              presentation={itemPresentation}
            />
          );
        }}
        routes={routes}
      />
    </View>
  );
}

interface EmbeddedTabsPresentationProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined;
  node: Extract<NavigatorNode, { implementation: 'headless'; type: 'tabs' }>;
  presentation: Exclude<
    ReturnType<typeof resolveHeadlessTabsPresentation>['presentation'],
    'custom'
  >;
  props: BottomTabBarProps;
}

/** Convert a manifest route into the existing presentation-neutral tab item model. */
function createEmbeddedHeadlessTabsRoute(
  route: RouteDefinition,
  iconSourceResolver: EmbeddedNavigatorIconSourceResolver | undefined,
): HeadlessTabsRoute {
  return {
    href: route.name,
    ...(route.icon === undefined
      ? {}
      : { icon: resolveNavigatorIcon(route.icon, iconSourceResolver) }),
    label: route.label ?? route.name,
    name: route.name,
    visible: route.showInPrimaryNavigation !== false,
  };
}
