import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

/** Translate shared manifest route metadata into the public React Navigation screen options. */
export function resolveEmbeddedScreenOptions(
  navigatorType: NavigatorNode['type'],
  route: RouteDefinition,
): Record<string, unknown> {
  return {
    ...(route.label === undefined ? {} : { title: route.label ?? undefined }),
    ...resolvePrimaryNavigationOptions(navigatorType, route),
    ...(route.stackOptions ?? {}),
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
