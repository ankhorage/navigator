import type { NavigatorNodePlan } from '@ankhorage/contracts/navigator';
import { quoteJavaScriptString } from '@ankhorage/utility/string';

import { resolveNavigatorInitialRouteName } from '../../domain/resolveNavigatorInitialRouteName.js';

/*** Emit the layout anchor understood by Expo Router instead of an initial-route JSX prop. */
export function renderNavigatorLayoutAnchor(node: NavigatorNodePlan): string {
  const initialRouteName = resolveNavigatorInitialRouteName(node);
  return initialRouteName === undefined
    ? ''
    : `\n\nexport const unstable_settings = { anchor: ${quoteJavaScriptString(initialRouteName)} };`;
}
