import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';

import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import type { EmbeddedNavigatorIconSourceResolver } from '../../../../types/embeddedNavigation.js';
import { resolveNavigatorIcon } from '../../../../utils/resolveNavigatorIcon.js';
import { NavigatorTabIcon } from '../../../tabs/adapters/inbound/NavigatorTabIcon.js';
import { resolveEmbeddedScreenOptions } from '../../domain/resolveEmbeddedScreenOptions.js';

/** Translate canonical route metadata into React Navigation bottom-tab options. */
export function resolveEmbeddedTabScreenOptions(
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
