import { useNavigation } from 'expo-router';
import { useContext } from 'react';

import type { NavigatorBack } from '../../../../types/masterDetail.js';
import { resolveStackBackTarget } from '../../domain/resolveStackBackTarget.js';

import { MasterDetailBackContext } from './MasterDetailBackContext.js';

/***
 * Read whether the current screen has a real back destination, for wiring an app bar's leading back
 * action. Inside master-detail panes the master beside a detail is not a back destination.
 */
export function useNavigatorBack(): NavigatorBack {
  const pane = useContext(MasterDetailBackContext);
  const navigation = useNavigation();
  if (pane !== undefined) return pane;
  const target = resolveStackBackTarget<typeof navigation>(navigation);
  return { canGoBack: target !== undefined, back: () => target?.goBack() };
}
