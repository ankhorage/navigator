import type { NavigatorNode } from '@ankhorage/contracts/navigator';

import { createExampleScreenRoute } from './createExampleScreenRoute.js';

/*** Wrap a nested navigator behind the neutral native Stack entry route. */
export function createExampleEntryStack(
  name: string,
  label: string,
  navigator: NavigatorNode,
): NavigatorNode {
  return {
    type: 'stack',
    implementation: 'native',
    routes: [createExampleScreenRoute('index', 'Entry'), { name, label, navigator }],
  };
}
