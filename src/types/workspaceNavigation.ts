import type { RouteDefinition } from '@ankhorage/contracts/navigator';

/** One consumer-owned destination projected into Navigator's workspace presentation. */
export interface WorkspaceNavigationRoute {
  readonly href: null | string;
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  /** Font icon metadata; workspace destinations do not resolve media references. */
  readonly icon?: Extract<NonNullable<RouteDefinition['icon']>, { name: string }>;
  readonly parentId?: string;
  readonly visible?: boolean;
}

/** A destination outside the workspace, such as the most recent application route. */
export interface WorkspaceExitDestination {
  readonly href: string;
  readonly label: string;
}

/** Runtime inputs for a workspace whose page and route semantics belong to its consumer. */
export interface WorkspaceNavigatorProps {
  readonly activeRouteId: string;
  readonly routes: readonly WorkspaceNavigationRoute[];
  readonly title: string;
  readonly exit?: WorkspaceExitDestination;
  readonly onNavigate?: (routeId: string) => void;
}

/** A navigation entry with Navigator-owned ancestor and selection state. */
export interface ResolvedWorkspaceNavigationRoute extends WorkspaceNavigationRoute {
  readonly active: boolean;
  readonly depth: number;
  readonly selected: boolean;
}
