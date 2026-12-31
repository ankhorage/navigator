import { Dimensions } from 'react-native';

import type { NavigatorResponsiveSize } from '@ankhorage/contracts/navigator';

import { resolveResponsiveSize } from './resolveResponsiveSize.js';

/*** Resolve the responsive policy from the current native window dimensions. */
export function resolveWindowResponsiveSize(): NavigatorResponsiveSize {
  return resolveResponsiveSize(Dimensions.get('window').width);
}
