import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

import { shouldHideUnnamedGroupHeader } from '../../stack/domain/shouldHideUnnamedGroupHeader.js';

/** Translate shared manifest route metadata into the public React Navigation screen options. */
export function resolveEmbeddedScreenOptions(
  node: NavigatorNode,
  route: RouteDefinition,
): Record<string, unknown> {
  return {
    ...(route.label === undefined ? {} : { title: route.label ?? undefined }),
    ...resolvePrimaryNavigationOptions(node.type, route),
    ...(route.stackOptions ?? {}),
    ...(shouldHideUnnamedGroupHeader(node, route) ? { headerShown: false } : {}),
  };
}

/** Hide routes only from the primary navigation chrome that owns their presentation. */
function resolvePrimaryNavigationOptions(
  navigatorType: NavigatorNode['type'],
  route: RouteDefinition,
): Record<string, unknown> {
  if (route.showInPrimaryNavigation !== false) return {};
  if (navigatorType === 'tabs') return { tabBarButton: () => null };
  if (navigatorType === 'drawer') return { drawerItemStyle: { display: 'none' } };
  return {};
}
