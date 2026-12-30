import type { NavigatorNodePlan } from '@ankhorage/contracts/navigator';
import { serializeJavaScriptLiteral } from '@ankhorage/utility/string';

import { resolveExpoRouterRoutePath } from '../../../routing/domain/resolveExpoRouterRoutePath.js';
import { isSplitMasterDetail } from '../../domain/isSplitMasterDetail.js';

/***
 * Resolve the props and anchored node of a split-capable Stack layout, mapping the semantic route
 * names to the module names Expo Router registers.
 */
export function resolveMasterDetailLayout(
  node: NavigatorNodePlan,
): undefined | { readonly node: NavigatorNodePlan; readonly props: string } {
  const { masterDetail } = node;
  if (masterDetail === undefined || !isSplitMasterDetail(masterDetail)) return undefined;
  const modulePath = (name: string) => {
    const route = node.routes.find((candidate) => candidate.name === name);
    if (route === undefined)
      throw new Error(`Missing master-detail route ${JSON.stringify(name)}.`);
    return JSON.stringify(resolveExpoRouterRoutePath(route));
  };
  const master = modulePath(masterDetail.masterRouteName);
  const detail = modulePath(masterDetail.detailRouteName);
  const presentation = serializeJavaScriptLiteral(masterDetail.presentation);
  return {
    node: { ...node, initialRouteName: masterDetail.masterRouteName },
    props: `master=${master} detail=${detail} presentation={${presentation}}`,
  };
}
