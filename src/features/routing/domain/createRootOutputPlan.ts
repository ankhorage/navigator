import type { NavigatorGenerationOptions, NavigatorNodePlan } from '@ankhorage/contracts/navigator';

import { resolveRootEntry } from './resolveRootEntry.js';

/*** Give an opted-in public root route its matching Expo module without changing nested semantics. */
export function createRootOutputPlan(
  root: NavigatorNodePlan,
  options: NavigatorGenerationOptions,
): NavigatorNodePlan {
  if (options.rootRedirect !== true) return root;
  const entry = resolveRootEntry(root);
  return entry.kind === 'index' ? withIndexRoute(root, entry.routeNames) : root;
}

/*** Rebuild only the route chain that leads to the public root so it materializes as an `index` module. */
function withIndexRoute(node: NavigatorNodePlan, routeNames: readonly string[]): NavigatorNodePlan {
  const [name, ...rest] = routeNames;
  return {
    ...node,
    routes: node.routes.map((route) => {
      if (route.name !== name) return route;
      if (rest.length === 0 || route.navigator === undefined) {
        return { ...route, expoRouterPath: 'index' };
      }
      return { ...route, navigator: withIndexRoute(route.navigator, rest) };
    }),
  };
}
