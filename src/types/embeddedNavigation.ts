import type { NavigationContainerRef, ParamListBase } from '@react-navigation/native';
import type { ReactNode, Ref } from 'react';
import type { ImageSourcePropType } from 'react-native';

import type { MediaAssetReference } from '@ankhorage/contracts/media';
import type { AppNavigatorManifest, RouteDefinition } from '@ankhorage/contracts/navigator';

import type {
  HeadlessTabsBrandingMediaResolver,
  HeadlessTabsThemeRoleResolver,
} from './headlessTabs.js';

/** Input supplied to the consumer-owned renderer for a manifest screen route. */
export interface EmbeddedNavigatorScreenInput {
  readonly route: RouteDefinition;
  readonly screenId: string;
}

/** Render one manifest screen without coupling the embedded navigator to a consumer runtime. */
export type EmbeddedNavigatorScreenRenderer = (input: EmbeddedNavigatorScreenInput) => ReactNode;

/** Resolve a portable manifest media reference into an image source available to the embedding app. */
export type EmbeddedNavigatorIconSourceResolver = (
  source: MediaAssetReference,
) => ImageSourcePropType;

/** Props for an isolated manifest-driven navigator with consumer-owned screen rendering. */
export interface EmbeddedNavigatorProps {
  readonly manifest: AppNavigatorManifest;
  readonly renderScreen: EmbeddedNavigatorScreenRenderer;
  /** Resolve declared branding media through the embedding application's asset boundary. */
  readonly brandingMediaResolver?: HeadlessTabsBrandingMediaResolver;
  /** Optional application-owned resolution for media-backed tab icons. */
  readonly iconSourceResolver?: EmbeddedNavigatorIconSourceResolver;
  /**
   * Optional handle to the isolated navigation container, so a surrounding host can navigate
   * registered routes. Pass the value of React Navigation's `createNavigationContainerRef` or a
   * React ref, and wait until the container is ready before dispatching.
   */
  readonly navigationRef?: Ref<NavigationContainerRef<ParamListBase>>;
  /** Resolve declared theme roles for embedded headless-tab appearance. */
  readonly themeRoleResolver?: HeadlessTabsThemeRoleResolver;
}
