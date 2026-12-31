import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import type { NavigatorResponsiveSize } from '@ankhorage/contracts/navigator';

import { resolveResponsiveSize } from './resolveResponsiveSize.js';
import { useHydrationSafeSize } from './useHydrationSafeSize.js';

/***
 * Resolve responsive policy from the width a navigation container actually receives. Until its first
 * layout the hydration-safe window size applies, so server and first client renders stay identical.
 */
export function useContainerResponsiveSize(): {
  readonly size: NavigatorResponsiveSize;
  readonly onLayout: (event: LayoutChangeEvent) => void;
} {
  const windowSize = useHydrationSafeSize();
  const [containerSize, setContainerSize] = useState<NavigatorResponsiveSize>();
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    // Hidden containers report no width and must not force the compact presentation.
    if (width > 0) setContainerSize(resolveResponsiveSize(width));
  }, []);
  return { size: containerSize ?? windowSize, onLayout };
}
