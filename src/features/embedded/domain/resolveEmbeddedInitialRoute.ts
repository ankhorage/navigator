import type { NavigatorNode, RouteDefinition } from '@ankhorage/contracts/navigator';

/** Resolve the manifest's local initial route before rendering a non-navigating Slot node. */
export function resolveEmbeddedInitialRoute(node: NavigatorNode): RouteDefinition {
  const initialRoute = node.routes.find((route) => route.name === node.initialRouteName);
  if (node.initialRouteName !== undefined && initialRoute === undefined) {
    throw new Error(
      `Embedded navigator has no initial route named ${JSON.stringify(node.initialRouteName)}.`,
    );
  }
  const [firstRoute] = node.routes;
  if (firstRoute === undefined) throw new Error('Embedded navigator requires at least one route.');
  return initialRoute ?? firstRoute;
}
