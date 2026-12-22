import type { ReactNode } from 'react';
import type { ColorValue, ImageSourcePropType } from 'react-native';

import type {
  HeadlessTabsAppearance,
  NavigationThemeRoleReference,
  RouteDefinition,
} from '@ankhorage/contracts/navigator';

export interface HeadlessTabsRoute {
  href: string;
  label: string;
  name: string;
  visible: boolean;
  badge?: ReactNode;
  disabled?: boolean;
  icon?: HeadlessTabsIcon;
  primaryNavigation?: RouteDefinition['primaryNavigation'];
}

/** A route binding resolved from the active Expo Router headless tab context. */
export interface HeadlessTabsItem {
  readonly accessibilityState: Readonly<{ disabled: boolean; selected: boolean }>;
  readonly active: boolean;
  readonly disabled: boolean;
  readonly href: string;
  readonly label: string;
  readonly name: string;
  readonly badge?: ReactNode;
  readonly icon?: HeadlessTabsIcon;
  readonly onPress: () => void;
}

/*** Preserve named icons while allowing generated consumers to resolve media references at runtime. */
export type HeadlessTabsIcon = RouteDefinition['icon'] | { readonly source: unknown };

/**
 * Presentation inputs resolved by Navigator while Expo Router remains the only routing state
 * owner. A visual package consumes these values without importing Navigator internals.
 */
export interface HeadlessTabsPresentationProps {
  readonly orientation: HeadlessTabsPresentationOrientation;
  readonly presentation: HeadlessTabsPresentation;
  readonly routes: readonly HeadlessTabsRoute[];
  /** Navigator-owned collapse state for the currently rendered sidebar presentation. */
  readonly sidebarCollapse?: HeadlessTabsSidebarCollapse;
  readonly renderItem: (
    route: HeadlessTabsRoute,
    render: (item: HeadlessTabsItem) => ReactNode,
  ) => ReactNode;
}

/** Controlled sidebar state that a custom presentation may render and request to toggle. */
export interface HeadlessTabsSidebarCollapse {
  readonly collapsed: boolean;
  readonly requestToggle: () => void;
}

/** The presentation selected by Navigator's responsive policy. */
export type HeadlessTabsPresentation = 'bottom' | 'custom' | 'rail' | 'sidebar' | 'top';

/** Layout direction derived from Navigator's selected responsive presentation. */
export type HeadlessTabsPresentationOrientation = 'horizontal' | 'vertical';

/** Resolve one portable navigation theme role through the consuming application's active theme. */
export type HeadlessTabsThemeRoleResolver = (reference: NavigationThemeRoleReference) => ColorValue;

/** Resolve one portable navigation-media reference through the consuming application's asset boundary. */
export type HeadlessTabsBrandingMediaResolver = (
  media: NonNullable<HeadlessTabsAppearance['sidebarBackground']>,
) => ImageSourcePropType;

/** Runtime-ready appearance values resolved without adding application theme ownership to Navigator. */
export interface HeadlessTabsResolvedAppearance {
  readonly background: ColorValue;
  readonly divider: ColorValue;
  readonly foreground: ColorValue;
  readonly interaction: Readonly<{
    readonly disabled: ColorValue;
    readonly focus: ColorValue;
    readonly hover: ColorValue;
    readonly pressed: ColorValue;
    readonly selected: ColorValue;
  }>;
  readonly branding?: Readonly<{
    readonly source: ImageSourcePropType;
    readonly inline?: boolean;
    readonly label?: string;
  }>;
  readonly sidebarBackground?: ImageSourcePropType;
}
