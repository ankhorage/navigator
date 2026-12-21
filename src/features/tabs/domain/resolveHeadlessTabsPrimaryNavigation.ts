import type { NavigatorResponsiveSize, RouteDefinition } from '@ankhorage/contracts/navigator';

/*** Resolve the visible primary routes and selected item for one responsive Headless Tabs presentation. */
export function resolveHeadlessTabsPrimaryNavigation<
  Route extends HeadlessTabsPrimaryNavigationRoute,
>(routes: readonly Route[], pathname: string, size: NavigatorResponsiveSize) {
  const activeRoute = routes.find((route) => route.href === pathname);
  const activeRouteVisible = activeRoute === undefined || isRouteVisible(activeRoute, size);
  return {
    selectedRouteName: activeRouteVisible
      ? activeRoute?.name
      : activeRoute.primaryNavigation?.activeRouteName,
    visibleRoutes: routes.filter((route) => isRouteVisible(route, size)),
  };
}

/*** Apply global visibility before any responsive primary-navigation override. */
function isRouteVisible(
  route: HeadlessTabsPrimaryNavigationRoute,
  size: NavigatorResponsiveSize,
): boolean {
  if (!route.visible) return false;
  const { visibility } = route.primaryNavigation ?? {};
  if (visibility === undefined) return true;
  switch (size) {
    case 'compact':
      return visibility.compact !== false;
    case 'medium':
      return visibility.medium !== false;
    case 'expanded':
      return visibility.expanded !== false;
  }
}

/** The portable Headless Tabs route data needed by primary-navigation policy. */
interface HeadlessTabsPrimaryNavigationRoute {
  readonly href: string;
  readonly name: string;
  readonly visible: boolean;
  readonly primaryNavigation?: RouteDefinition['primaryNavigation'];
}
