import type { ReactNode } from 'react';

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
}
