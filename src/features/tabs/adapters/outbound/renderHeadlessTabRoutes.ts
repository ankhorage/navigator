import type { NavigatorRoutePlan } from '@ankhorage/contracts/navigator';
import { serializeJavaScriptLiteral } from '@ankhorage/utility/string';

import { resolveExpoRouterRoutePath } from '../../../routing/domain/resolveExpoRouterRoutePath.js';

/*** Render stable Headless Tabs route source, resolving media icons through the consumer binding. */
export function renderHeadlessTabRoutes(
  routes: readonly NavigatorRoutePlan[],
  iconSourceResolverName: string | undefined,
): string {
  return `[
${routes.map((route) => renderHeadlessTabRoute(route, iconSourceResolverName)).join('\n')}
]`;
}

/*** Render one portable Navigator route as a Headless Tabs runtime record. */
function renderHeadlessTabRoute(
  route: NavigatorRoutePlan,
  iconSourceResolverName: string | undefined,
): string {
  const properties = [
    `    name: ${serializeJavaScriptLiteral(resolveExpoRouterRoutePath(route))},`,
    `    href: ${serializeJavaScriptLiteral(route.path)},`,
    `    label: ${serializeJavaScriptLiteral(route.label ?? route.name)},`,
    renderHeadlessTabIcon(route.icon, iconSourceResolverName),
    `    visible: ${serializeJavaScriptLiteral(route.showInPrimaryNavigation !== false)},`,
  ].filter((property): property is string => property !== undefined);
  return `  {
${properties.join('\n')}
  },`;
}

/*** Resolve media-backed icons while retaining named and unbound portable icon descriptors. */
function renderHeadlessTabIcon(
  icon: NavigatorRoutePlan['icon'],
  iconSourceResolverName: string | undefined,
): string | undefined {
  if (icon === undefined) return undefined;
  if (iconSourceResolverName === undefined || !hasMediaIconSource(icon)) {
    return `    icon: ${serializeJavaScriptLiteral(icon)},`;
  }
  return `    icon: {
      source: ${iconSourceResolverName}(${serializeJavaScriptLiteral(icon.source)}),
    },`;
}

/*** Detect the authored media reference that requires consumer-specific source resolution. */
function hasMediaIconSource(icon: unknown): icon is { readonly source: unknown } {
  return typeof icon === 'object' && icon !== null && 'source' in icon;
}
