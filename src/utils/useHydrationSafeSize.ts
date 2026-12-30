import { useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';

import type { NavigatorResponsiveSize } from '@ankhorage/contracts/navigator';

import { resolveWindowResponsiveSize } from './resolveWindowResponsiveSize.js';

/*** Resolve Navigator-owned responsive policy from the current React Native viewport. */
export function useHydrationSafeSize(): NavigatorResponsiveSize {
  return useSyncExternalStore(
    subscribeToWindowSize,
    resolveWindowResponsiveSize,
    resolveServerSize,
  );
}

/*** Subscribe React to React Native viewport changes after browser hydration. */
function subscribeToWindowSize(onStoreChange: () => void): () => void {
  const subscription = Dimensions.addEventListener('change', onStoreChange);
  return () => subscription.remove();
}

/*** Keep static and initial browser markup compact until React completes hydration. */
function resolveServerSize(): NavigatorResponsiveSize {
  return 'compact';
}
