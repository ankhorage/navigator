import {
  type ParamListBase,
  type PartialState,
  type StackNavigationState,
  StackRouter,
  type StackRouterOptions,
} from 'expo-router/react-navigation';

import type {
  NavigatorResponsiveSize,
  ResponsiveMasterDetailPresentation,
} from '@ankhorage/contracts/navigator';

import { ensureMasterRoute } from '../../domain/ensureMasterRoute.js';
import { isMasterDetailSelectionChange } from '../../domain/isMasterDetailSelectionChange.js';

/***
 * Extend the Expo Router Stack so that selecting another item beside its master replaces the one
 * detail entry instead of adding history, and a directly entered detail keeps its master below it.
 */
export function createMasterDetailRouter({
  master,
  detail,
  presentation,
  resolveSize,
  ...options
}: StackRouterOptions & {
  readonly detail?: string;
  readonly master?: string;
  readonly presentation?: ResponsiveMasterDetailPresentation;
  readonly resolveSize?: () => NavigatorResponsiveSize;
}) {
  const base = StackRouter(options);
  if (master === undefined || detail === undefined) return base;
  if (presentation === undefined || resolveSize === undefined) return base;
  const anchored = <TState extends Parameters<typeof ensureMasterRoute>[0]>(state: TState) =>
    ensureMasterRoute(state, master, detail);
  const router: typeof base = {
    ...base,
    getStateForAction(state, action, config) {
      const split = presentation[resolveSize()] === 'split';
      const selection = split ? resolveDetailReplacement(state, action, detail) : undefined;
      const result = base.getStateForAction(state, selection ?? action, config);
      if (typeof result !== 'object' || !('state' in result)) return result;
      return { ...result, state: anchored(result.state) };
    },
    getBrowserHistoryForAction(previous, next, action) {
      if (isMasterDetailSelectionChange(previous, next, detail)) return { type: 'replace' };
      return base.getBrowserHistoryForAction?.(previous, next, action);
    },
    normalizeState(state) {
      return anchored(base.normalizeState?.(state) ?? state);
    },
  };
  // Expo Router 57 builds a deep-linked state here instead of normalizing it.
  const rehydrating = base as {
    getRehydratedState?: (
      partial: PartialState<StackNavigationState<ParamListBase>>,
      config: unknown,
    ) => StackNavigationState<ParamListBase>;
  };
  const rehydrate = rehydrating.getRehydratedState;
  if (rehydrate === undefined) return router;
  return Object.assign(router, {
    getRehydratedState: (
      partial: PartialState<StackNavigationState<ParamListBase>>,
      config: unknown,
    ) => anchored(rehydrate(partial, config)),
  });
}

/*** Turn selecting another item beside the master into a replacement of the focused detail. */
function resolveDetailReplacement(
  state: StackNavigationState<ParamListBase>,
  action: { readonly type: string; readonly payload?: object },
  detail: string,
) {
  const { type, payload } = action;
  const focused = state.routes[state.index];
  if ((type !== 'PUSH' && type !== 'NAVIGATE') || focused?.name !== detail) return undefined;
  if (payload === undefined || !('name' in payload) || payload.name !== detail) return undefined;
  const params = 'params' in payload ? (payload.params as object | undefined) : undefined;
  if (JSON.stringify(params ?? {}) === JSON.stringify(focused.params ?? {})) return undefined;
  return { type: 'REPLACE' as const, payload: { name: detail, params }, source: focused.key };
}
