import type { NavigatorNodePlan, NavigatorRoutePlan } from '@ankhorage/contracts/navigator';

import type { RootEntry } from '../../../types/routing.js';

import { resolveExpoRouterRoutePath } from './resolveExpoRouterRoutePath.js';

/*** Resolve the one public root entry that validation and generation both derive from the initial route. */
export function resolveRootEntry(root: NavigatorNodePlan): RootEntry {
  if (root.initialRouteName === undefined) return { kind: 'missing-initial-route' };
  const initialRoute = root.routes.find(({ name }) => name === root.initialRouteName);
  if (initialRoute === undefined) return { kind: 'unknown-initial-route' };

  const levels = followPathlessGroups(root, initialRoute);
  const target = levels?.at(-1)?.route;
  if (levels === undefined || target === undefined) return { kind: 'missing-public-path' };

  if (isRootIndexRoute(target)) {
    const routeNames = levels.map(({ route }) => route.name);
    return hasCompetingIndexRoute(levels, root)
      ? { kind: 'index-conflict' }
      : { kind: 'index', routeNames };
  }
  // A target without a public path is only reachable here when it is the pathless group itself.
  if (target.path === undefined) return { kind: 'missing-public-path' };
  return root.routes.some((route) => resolveExpoRouterRoutePath(route) === 'index')
    ? { kind: 'index-conflict' }
    : { kind: 'redirect', href: target.path };
}

interface RootEntryLevel {
  readonly node: NavigatorNodePlan;
  readonly route: NavigatorRoutePlan;
}

/*** Descend through pathless groups via their initial routes until a route with a public path or index module. */
function followPathlessGroups(
  node: NavigatorNodePlan,
  route: NavigatorRoutePlan,
): readonly RootEntryLevel[] | undefined {
  const level = { node, route };
  if (route.path !== undefined || resolveExpoRouterRoutePath(route) === 'index') return [level];
  const nested = route.navigator;
  if (nested === undefined || !isPathlessGroup(route) || nested.initialRouteName === undefined) {
    return undefined;
  }
  const initial = nested.routes.find(({ name }) => name === nested.initialRouteName);
  if (initial === undefined) return undefined;
  const rest = followPathlessGroups(nested, initial);
  return rest === undefined ? undefined : [level, ...rest];
}

/*** A pathless group contributes only parenthesized Expo Router segments and no public URL segment. */
function isPathlessGroup(route: NavigatorRoutePlan): boolean {
  return resolveExpoRouterRoutePath(route)
    .split('/')
    .every((segment) => /^\(.+\)$/u.test(segment));
}

/*** A route is the public root when it is already the index module or declares the public path `/`. */
function isRootIndexRoute(route: NavigatorRoutePlan): boolean {
  return route.path === '/' || resolveExpoRouterRoutePath(route) === 'index';
}

/*** Detect another authored index module that would compete with a root entry reached through a group. */
function hasCompetingIndexRoute(
  levels: readonly RootEntryLevel[],
  root: NavigatorNodePlan,
): boolean {
  if (levels.length === 1 && levels[0]?.node === root) return false;
  return levels.some(({ node, route }) =>
    node.routes.some(
      (candidate) =>
        candidate.name !== route.name && resolveExpoRouterRoutePath(candidate) === 'index',
    ),
  );
}
