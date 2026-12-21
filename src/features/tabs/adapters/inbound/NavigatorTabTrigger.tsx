import { useTabTrigger } from 'expo-router/ui';
import type { ReactNode } from 'react';

import type { HeadlessTabsItem, HeadlessTabsRoute } from '../../../../types/headlessTabs.js';
import { resolveNavigatorIcon } from '../../../../utils/resolveNavigatorIcon.js';

/*** Bind one visible route to an Expo Router headless tab trigger and fallback route item. */
export function NavigatorTabTrigger({ render, route, selected }: NavigatorTabTriggerProps) {
  const { switchTab, trigger } = useTabTrigger({ name: route.name });
  return render(createHeadlessTabsItem(route, selected ?? trigger?.isFocused ?? false, switchTab));
}

interface NavigatorTabTriggerProps {
  route: HeadlessTabsRoute;
  selected?: boolean;
  render: (item: HeadlessTabsItem) => ReactNode;
}

/*** Expose one active Expo Router tab as a presentation-neutral item binding. */
function createHeadlessTabsItem(
  route: HeadlessTabsRoute,
  active: boolean,
  switchTab: (name: string, options: Record<string, never>) => void,
): HeadlessTabsItem {
  const disabled = route.disabled ?? false;
  return {
    accessibilityState: { disabled, selected: active },
    active,
    badge: route.badge,
    disabled,
    href: route.href,
    icon: resolveNavigatorIcon(route.icon),
    label: route.label,
    name: route.name,
    onPress: () => {
      if (!disabled) switchTab(route.name, {});
    },
  };
}
