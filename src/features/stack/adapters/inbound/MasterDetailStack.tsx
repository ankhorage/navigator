import { Navigator, Stack } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';

import type { ResponsiveMasterDetailPresentation } from '@ankhorage/contracts/navigator';

import { resolveWindowResponsiveSize } from '../../../../utils/resolveWindowResponsiveSize.js';

import { createMasterDetailRouter } from './createMasterDetailRouter.js';
import { MasterDetailView } from './MasterDetailView.js';

/***
 * Present one Stack route tree as stacked screens or as master and detail panes, depending on the
 * viewport. Both presentations share routes, URLs, history and mounted screens.
 */
export function MasterDetailStack({
  master,
  detail,
  presentation,
  screenOptions,
  children,
}: {
  readonly detail: string;
  readonly master: string;
  readonly presentation: ResponsiveMasterDetailPresentation;
  readonly children?: ReactNode;
  readonly screenOptions?: ComponentProps<typeof Navigator>['screenOptions'];
}) {
  return (
    <Navigator
      router={createMasterDetailRouter}
      routerOptions={{ master, detail, presentation, resolveSize: resolveWindowResponsiveSize }}
      screenOptions={screenOptions}
    >
      {children}
      <MasterDetailView detail={detail} master={master} presentation={presentation} />
    </Navigator>
  );
}

MasterDetailStack.Screen = Navigator.Screen;
MasterDetailStack.Protected = Stack.Protected;
