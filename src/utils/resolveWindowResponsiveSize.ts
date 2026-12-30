import { Dimensions } from 'react-native';

import type { NavigatorResponsiveSize } from '@ankhorage/contracts/navigator';

/*** Resolve the responsive policy from the current native window dimensions. */
export function resolveWindowResponsiveSize(): NavigatorResponsiveSize {
  const { width } = Dimensions.get('window');
  if (width >= 1024) return 'expanded';
  if (width >= 768) return 'medium';
  return 'compact';
}
