import { useRouter } from 'expo-router';
import { useState } from 'react';

import type { ResolvedWorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type { WorkspaceNavigatorProps } from '../../../../types/workspacePresentation.js';

/*** Own compact menu state and the Expo Router transitions shared by every destination surface. */
export function useWorkspaceActions({ exit, onNavigate }: WorkspaceNavigatorProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  /*** Change one workspace destination through Expo Router and dismiss compact navigation. */
  const navigate = (route: ResolvedWorkspaceNavigationRoute) => {
    if (route.href === null) return;
    onNavigate?.(route.id);
    router.push(route.href);
    setMenuOpen(false);
  };

  /*** Leave the workspace through the consumer-provided external destination. */
  const leave = () => {
    if (exit === undefined) return;
    router.replace(exit.href);
    setMenuOpen(false);
  };

  return { menuOpen, setMenuOpen, navigate, leave };
}
