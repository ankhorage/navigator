import type {
  NavigatorDiagnostic,
  NavigatorNode,
  StackImplementation,
} from '@ankhorage/contracts/navigator';

import { resolveExpoRouterRoutePath } from '../../routing/domain/resolveExpoRouterRoutePath.js';

import { isSplitMasterDetail } from './isSplitMasterDetail.js';

/*** Reject master-detail declarations that cannot be planned as one Stack relationship. */
export function addMasterDetailDiagnostics(
  diagnostics: NavigatorDiagnostic[],
  node: NavigatorNode,
  pointer: string,
  stackImplementation: StackImplementation | undefined,
): void {
  if (!('masterDetail' in node) || node.masterDetail === undefined) return;
  const report = (code: string, field: string, message: string) => {
    diagnostics.push({ code, severity: 'error', path: `${pointer}/masterDetail${field}`, message });
  };
  const { masterDetail } = node;
  const master = findScreenRoute(node.routes, masterDetail.masterRouteName);
  const detail = findScreenRoute(node.routes, masterDetail.detailRouteName);
  if (master === undefined || detail === undefined || master === detail) {
    report(
      'invalid-master-detail-route',
      '',
      'masterRouteName and detailRouteName must name two different screen routes of this Stack.',
    );
    return;
  }
  if ((node.initialRouteName ?? node.routes[0]?.name) !== master.name) {
    report(
      'invalid-master-detail-initial-route',
      '/masterRouteName',
      'The master route must be the initial route of its Stack.',
    );
  }
  if (!(detail.expoRouterPath ?? detail.name).includes('[')) {
    report(
      'invalid-master-detail-identity',
      '/detailRouteName',
      `Detail module ${JSON.stringify(resolveExpoRouterRoutePath(detail))} needs a dynamic segment such as [uid].`,
    );
  }
  if (isSplitMasterDetail(masterDetail) && (stackImplementation ?? 'native') !== 'native') {
    report(
      'unsupported-master-detail-implementation',
      '/presentation',
      'Split panes are only available for the default Stack implementation.',
    );
  }
}

/*** Find the route of this Stack that renders a screen under one semantic name. */
function findScreenRoute(routes: NavigatorNode['routes'], name: string) {
  return routes.find((route) => route.name === name && route.screenId !== undefined);
}
