import type { ExpoRouterRoute, NavigatorRouteReference } from '../../../types/routing.js';

import { resolveExpoRouterRoutePath } from './resolveExpoRouterRoutePath.js';

/*** Resolve a declared route identity and its parameters into the canonical Expo Router representation. */
export function resolveExpoRouterRoute(route: NavigatorRouteReference): ExpoRouterRoute {
  assertSafeRouteId(route.id);
  const parameters = resolveRouteParameters(route);
  const pathnameSegments = resolvePathnameSegments(route.pathname, parameters.path);
  const expoRouterPath = resolveExpoRouterRoutePath({ name: pathnameSegments.join('/') });
  return {
    id: route.id,
    pathname: `/${expoRouterPath}`,
    expoRouterPath,
    parameters,
  };
}

/*** Partition and validate each declared parameter before matching pathname placeholders. */
function resolveRouteParameters(route: NavigatorRouteReference): ExpoRouterRoute['parameters'] {
  const names = new Set<string>();
  const path: NavigatorRouteReference['parameters'][number][] = [];
  const query: NavigatorRouteReference['parameters'][number][] = [];
  for (const parameter of route.parameters) {
    assertSafeParameterLocation(parameter.location);
    if (!isSafeParameterName(parameter.name)) {
      throw new Error(
        `Route ${JSON.stringify(route.id)} has an unsafe parameter ${JSON.stringify(parameter.name)}.`,
      );
    }
    if (names.has(parameter.name)) {
      throw new Error(
        `Route ${JSON.stringify(route.id)} declares parameter ${JSON.stringify(parameter.name)} more than once.`,
      );
    }
    names.add(parameter.name);
    if (parameter.location === 'path') path.push(parameter);
    else query.push(parameter);
  }
  return { path, query };
}

/*** Translate declared colon parameters to Expo Router segments while rejecting unclaimed or unsafe path syntax. */
function resolvePathnameSegments(
  pathname: string,
  parameters: readonly NavigatorRouteReference['parameters'][number][],
): readonly string[] {
  if (!pathname.startsWith('/') || pathname.includes('?') || pathname.includes('#')) {
    throw new Error(
      `Route pathname ${JSON.stringify(pathname)} must be an absolute path without query or fragment syntax.`,
    );
  }
  const expected = new Set(parameters.map(({ name }) => name));
  const segments = pathname.slice(1).split('/');
  if (segments.length === 0 || segments.some((segment) => segment.length === 0)) {
    throw new Error(
      `Route pathname ${JSON.stringify(pathname)} must contain safe non-empty segments.`,
    );
  }
  const resolved = segments.map((segment) => resolvePathnameSegment(segment, expected, pathname));
  assertNoMissingPathParameters(expected, pathname);
  return resolved;
}

/*** Resolve one static or declared dynamic pathname segment to its Expo Router equivalent. */
function resolvePathnameSegment(segment: string, expected: Set<string>, pathname: string): string {
  if (segment.startsWith(':')) {
    const name = segment.slice(1);
    if (!expected.delete(name)) {
      throw new Error(
        `Route pathname ${JSON.stringify(pathname)} contains an unknown or duplicate parameter ${JSON.stringify(name)}.`,
      );
    }
    return `[${name}]`;
  }
  if (!/^[a-z][a-z0-9-]*$/u.test(segment)) {
    throw new Error(
      `Route pathname ${JSON.stringify(pathname)} contains unsafe segment ${JSON.stringify(segment)}.`,
    );
  }
  return segment;
}

/*** Require every declared pathname parameter to appear exactly once in the pathname. */
function assertNoMissingPathParameters(expected: Set<string>, pathname: string): void {
  if (expected.size !== 0) {
    throw new Error(
      `Route pathname ${JSON.stringify(pathname)} is missing declared parameter ${JSON.stringify([...expected][0])}.`,
    );
  }
}

/*** Limit route identities to stable package-neutral identifiers. */
function assertSafeRouteId(id: string): void {
  if (!/^[a-z][a-z0-9-]*$/u.test(id)) {
    throw new Error(`Route identity ${JSON.stringify(id)} is unsafe.`);
  }
}

/*** Reject malformed runtime parameter locations before resolving a route. */
function assertSafeParameterLocation(location: string): void {
  if (location !== 'path' && location !== 'query') {
    throw new Error(`Route parameter location ${JSON.stringify(location)} is unsafe.`);
  }
}

/*** Accept a JavaScript-style identifier that remains safe in Expo Router bracket segments. */
function isSafeParameterName(value: string): boolean {
  return /^[a-z][A-Za-z0-9]*$/u.test(value);
}
