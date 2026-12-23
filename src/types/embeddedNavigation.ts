import type { NavigationContainerRef, ParamListBase } from '@react-navigation/native';
import type { ReactNode, Ref } from 'react';

import type { AppNavigatorManifest, RouteDefinition } from '@ankhorage/contracts/navigator';

/** Input supplied to the consumer-owned renderer for a manifest screen route. */
export interface EmbeddedNavigatorScreenInput {
  readonly route: RouteDefinition;
  readonly screenId: string;
}

/** Render one manifest screen without coupling the embedded navigator to a consumer runtime. */
export type EmbeddedNavigatorScreenRenderer = (input: EmbeddedNavigatorScreenInput) => ReactNode;

/** Props for an isolated manifest-driven navigator with consumer-owned screen rendering. */
export interface EmbeddedNavigatorProps {
  readonly manifest: AppNavigatorManifest;
  readonly renderScreen: EmbeddedNavigatorScreenRenderer;
  /**
   * Optional handle to the isolated navigation container, so a surrounding host can navigate
   * registered routes. Pass the value of React Navigation's `createNavigationContainerRef` or a
   * React ref, and wait until the container is ready before dispatching.
   */
  readonly navigationRef?: Ref<NavigationContainerRef<ParamListBase>>;
}
