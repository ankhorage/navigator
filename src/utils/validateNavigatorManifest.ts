import type {
  AppNavigatorManifest,
  CustomNavigatorRegistry,
  NavigatorDiagnostic,
  NavigatorNode,
  NavigatorValidationContext,
  StackImplementation,
} from '@ankhorage/contracts/navigator';

import { addCustomNavigatorDiagnostics } from '../features/custom/domain/addCustomNavigatorDiagnostics.js';
import { resolveExpoRouterRoutePath } from '../features/routing/domain/resolveExpoRouterRoutePath.js';
import { addSlotDiagnostics } from '../features/slot/domain/addSlotDiagnostics.js';
import { addSplitViewDiagnostics } from '../features/split-view/domain/addSplitViewDiagnostics.js';
import { addExperimentalStackDiagnostics } from '../features/stack/domain/addExperimentalStackDiagnostics.js';
import { addMasterDetailDiagnostics } from '../features/stack/domain/addMasterDetailDiagnostics.js';
import { addStackAdapterDiagnostics } from '../features/stack/domain/addStackAdapterDiagnostics.js';
import { resolveEffectiveStackConfig } from '../features/stack/domain/resolveEffectiveStackConfig.js';
import { validateStackRouteOptions } from '../features/stack/domain/validateStackRouteOptions.js';
import { addTabsAdapterDiagnostics } from '../features/tabs/domain/addTabsAdapterDiagnostics.js';

import { parseExpoRouterMajor } from './parseExpoRouterMajor.js';
import { validatePresetTopology } from './validatePresetTopology.js';

/*** Validate one navigator desired-state slice for a concrete Expo Router target. */
export function validateNavigatorManifest(
  manifest: AppNavigatorManifest,
  context: NavigatorValidationContext,
  customNavigators?: CustomNavigatorRegistry,
): readonly NavigatorDiagnostic[] {
  const diagnostics: NavigatorDiagnostic[] = [];
  const routerMajor = parseExpoRouterMajor(context.expoRouterVersion);
  if (routerMajor === undefined) {
    diagnostics.push({
      code: 'invalid-expo-router-version',
      severity: 'error',
      path: '',
      message: 'expoRouterVersion must be an exact semantic version such as 56.0.0.',
    });
  }

  validatePresetTopology(diagnostics, manifest);
  validateNode(diagnostics, manifest, manifest, '', context, routerMajor);
  addExperimentalStackDiagnostics(diagnostics, manifest, context, routerMajor);
  addSplitViewDiagnostics(diagnostics, manifest, context, routerMajor);
  addCustomNavigatorDiagnostics(diagnostics, manifest, context, routerMajor, customNavigators);
  return diagnostics.sort((left, right) =>
    `${left.path}\0${left.code}\0${left.message}`.localeCompare(
      `${right.path}\0${right.code}\0${right.message}`,
    ),
  );
}

/*** Traverse each navigator with local route-name state and its resolved Stack policy. */
function validateNode(
  diagnostics: NavigatorDiagnostic[],
  manifest: AppNavigatorManifest,
  node: NavigatorNode,
  pointer: string,
  context: NavigatorValidationContext,
  routerMajor: number | undefined,
): void {
  const routeNames = new Set<string>();
  const stackImplementation =
    node.type === 'stack'
      ? (resolveEffectiveStackConfig(manifest, node, context.platform).implementation ?? 'native')
      : undefined;
  addUnsupportedAdapterDiagnostics(diagnostics, manifest, node, pointer, context, routerMajor);
  addSlotDiagnostics(diagnostics, node, pointer);
  addMasterDetailDiagnostics(diagnostics, node, pointer, stackImplementation);
  validateInitialRoute(diagnostics, node, pointer);

  for (const [index, route] of node.routes.entries()) {
    const routePointer = `${pointer}/routes/${index}`;
    validateLocalRoute(diagnostics, route, routePointer, routeNames, stackImplementation);
    if (route.navigator !== undefined) {
      validateNode(
        diagnostics,
        manifest,
        route.navigator,
        `${routePointer}/navigator`,
        context,
        routerMajor,
      );
    }
  }
}

/*** Delegate adapter availability checks to the owning Stack or Tabs feature. */
function addUnsupportedAdapterDiagnostics(
  diagnostics: NavigatorDiagnostic[],
  manifest: AppNavigatorManifest,
  node: NavigatorNode,
  pointer: string,
  context: NavigatorValidationContext,
  routerMajor: number | undefined,
): void {
  if (node.type === 'stack') {
    addStackAdapterDiagnostics(diagnostics, manifest, node, pointer, context, routerMajor);
  }
  if (node.type === 'tabs') {
    addTabsAdapterDiagnostics(diagnostics, manifest, node, pointer, context, routerMajor);
  }
}

/*** Require a declared initial route to exist among the navigator's immediate children. */
function validateInitialRoute(
  diagnostics: NavigatorDiagnostic[],
  node: NavigatorNode,
  pointer: string,
): void {
  if (
    node.initialRouteName === undefined ||
    node.routes.some((route) => route.name === node.initialRouteName)
  ) {
    return;
  }
  diagnostics.push({
    code: 'unknown-initial-route',
    severity: 'error',
    path: `${pointer}/initialRouteName`,
    message: `Initial route ${JSON.stringify(node.initialRouteName)} does not exist in this navigator.`,
  });
}

/*** Validate one route's name, target, guards, and resolved Stack options. */
function validateLocalRoute(
  diagnostics: NavigatorDiagnostic[],
  route: NavigatorNode['routes'][number],
  routePointer: string,
  routeNames: Set<string>,
  stackImplementation: StackImplementation | undefined,
): void {
  validateRouteName(diagnostics, route, routePointer, routeNames);
  validateRouteTarget(diagnostics, route, routePointer);
  validateRouteGuards(diagnostics, route, routePointer);
  validateStackRouteOptions(diagnostics, route, routePointer, stackImplementation);
}

/*** Reject duplicate semantic names and unsafe Expo Router module paths within one navigator. */
function validateRouteName(
  diagnostics: NavigatorDiagnostic[],
  route: NavigatorNode['routes'][number],
  routePointer: string,
  routeNames: Set<string>,
): void {
  if (routeNames.has(route.name)) {
    diagnostics.push({
      code: 'duplicate-route-name',
      severity: 'error',
      path: `${routePointer}/name`,
      message: `Route name ${JSON.stringify(route.name)} is duplicated in this navigator.`,
    });
  }
  routeNames.add(route.name);
  try {
    resolveExpoRouterRoutePath(route);
  } catch {
    diagnostics.push({
      code: 'invalid-expo-router-path',
      severity: 'error',
      path: `${routePointer}/expoRouterPath`,
      message: 'Expo Router paths must be safe relative module paths.',
    });
  }
}

/*** Require exactly one screen binding or nested navigator per route. */
function validateRouteTarget(
  diagnostics: NavigatorDiagnostic[],
  route: NavigatorNode['routes'][number],
  routePointer: string,
): void {
  if ((route.screenId === undefined) === (route.navigator === undefined)) {
    diagnostics.push({
      code: 'invalid-route-target',
      severity: 'error',
      path: routePointer,
      message: 'A route must declare exactly one screenId or nested navigator.',
    });
  }
}

/*** Reject repeated guard references on a single route. */
function validateRouteGuards(
  diagnostics: NavigatorDiagnostic[],
  route: NavigatorNode['routes'][number],
  routePointer: string,
): void {
  if (new Set(route.guards ?? []).size !== (route.guards ?? []).length) {
    diagnostics.push({
      code: 'duplicate-route-guard',
      severity: 'error',
      path: `${routePointer}/guards`,
      message: 'A route cannot reference the same guard more than once.',
    });
  }
}
