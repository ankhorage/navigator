import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

import type { WorkspaceNavigationRoute } from './workspaceNavigation.js';

/** A destination outside the workspace, such as the most recent application route. */
export interface WorkspaceExitDestination {
  readonly href: string;
  readonly label: string;
}

/** Application-resolved colors for the workspace top bar; omitted values keep the defaults. */
export interface WorkspaceTopBarAppearance {
  readonly background?: ColorValue;
  readonly divider?: ColorValue;
  readonly foreground?: ColorValue;
  readonly mutedForeground?: ColorValue;
}

/** Application-resolved colors for one workspace destination surface. */
export interface WorkspaceNavigationAppearance {
  readonly activeBackground?: ColorValue;
  readonly activeForeground?: ColorValue;
  readonly background?: ColorValue;
  readonly divider?: ColorValue;
  readonly foreground?: ColorValue;
  readonly mutedForeground?: ColorValue;
}

/**
 * Consumer-owned brand elements. The consumer supplies the assets, their size and their variant for
 * the active appearance.
 */
export interface WorkspaceBranding {
  readonly logo: ReactNode;
  readonly wordmark: ReactNode;
}

/**
 * Optional presentation of the workspace chrome. The consumer owns its theme and light or dark
 * appearance and supplies the colors resolved for the active mode.
 */
export interface WorkspacePresentation {
  /** Color behind routed page content. */
  readonly background?: ColorValue;
  readonly bottomNavigation?: WorkspaceNavigationAppearance;
  /** Replaces the sidebar and compact menu title, and leads the compact header. */
  readonly branding?: WorkspaceBranding;
  /** Compact destinations behind Menu (default), in a scrollable bar, or as fixed roots with Menu. */
  readonly compactNavigation?: 'bottom' | 'menu' | 'root-bottom';
  /** Show declared route icons in the sidebar and compact menu. The bottom bar always shows them. */
  readonly showSidebarIcons?: boolean;
  /** Permanent sidebar and compact menu panel. */
  readonly sidebar?: WorkspaceNavigationAppearance;
  readonly topBar?: WorkspaceTopBarAppearance;
}

/** Runtime inputs for a workspace whose page and route semantics belong to its consumer. */
export interface WorkspaceNavigatorProps {
  readonly activeRouteId: string;
  readonly routes: readonly WorkspaceNavigationRoute[];
  readonly title: string;
  readonly exit?: WorkspaceExitDestination;
  readonly presentation?: WorkspacePresentation;
  readonly onNavigate?: (routeId: string) => void;
}
