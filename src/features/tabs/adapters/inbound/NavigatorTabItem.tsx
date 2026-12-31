import { useState } from 'react';
import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type {
  HeadlessTabsItem,
  HeadlessTabsResolvedAppearance,
} from '../../../../types/headlessTabs.js';

import { NavigatorTabIcon } from './NavigatorTabIcon.js';

/*** Render the accessible unthemed fallback for one Navigator tab trigger. */
export function NavigatorTabItem({ appearance, item, presentation }: NavigatorTabItemProps) {
  const sidebar = presentation === 'sidebar';
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { glyph, minimum } = resolvePresentationGeometry(presentation);

  return (
    <Pressable
      accessibilityLabel={item.label}
      accessibilityRole="tab"
      accessibilityState={item.accessibilityState}
      disabled={item.disabled}
      style={(state) => [
        styles.button,
        resolveNavigationItemStyle(appearance, focused, hovered, item, state),
        minimum,
      ]}
      testID={`navigator-tabs-item-${item.name}`}
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={item.onPress}
    >
      <View
        style={[
          styles.content,
          presentation === 'rail'
            ? styles.railContent
            : sidebar
              ? styles.sidebarContent
              : undefined,
          appearance === undefined && item.active ? styles.activeContent : undefined,
        ]}
      >
        {item.icon === undefined ? null : (
          <NavigatorTabIcon color={appearance?.foreground} defaultSize={glyph} icon={item.icon} />
        )}
        <Text style={resolveLabelStyle(appearance, item.active, presentation === 'rail')}>
          {item.label}
        </Text>
        {item.badge ? <View style={sidebar ? undefined : styles.badge}>{item.badge}</View> : null}
      </View>
    </Pressable>
  );
}

/*** Resolve the glyph size and minimum item box of one built-in presentation. */
function resolvePresentationGeometry(presentation: NavigatorTabItemProps['presentation']) {
  const { bottomBar, rail, sidebar } = NAVIGATION_GEOMETRY;
  switch (presentation) {
    case 'bottom':
      return { glyph: bottomBar.iconSize, minimum: styles.bottom };
    case 'rail':
      return { glyph: rail.iconSize, minimum: styles.rail };
    case 'sidebar':
      return { glyph: sidebar.iconSize, minimum: styles.sidebar };
    case 'top':
      return { glyph: bottomBar.iconSize, minimum: styles.top };
  }
}

/*** Resolve label emphasis, centering rail labels under their glyph. */
function resolveLabelStyle(
  appearance: HeadlessTabsResolvedAppearance | undefined,
  active: boolean,
  rail: boolean,
) {
  return [
    rail ? styles.railLabel : undefined,
    appearance === undefined
      ? active
        ? styles.activeLabel
        : undefined
      : { color: appearance.foreground },
  ];
}

interface NavigatorTabItemProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  item: HeadlessTabsItem;
  presentation: 'bottom' | 'rail' | 'sidebar' | 'top';
}

/*** Resolve interactive chrome from application theme roles without introducing Navigator colors. */
function resolveNavigationItemStyle(
  appearance: HeadlessTabsResolvedAppearance | undefined,
  focused: boolean,
  hovered: boolean,
  item: HeadlessTabsItem,
  state: PressableStateCallbackType,
) {
  if (appearance === undefined) return undefined;
  const backgroundColor = item.disabled
    ? appearance.interaction.disabled
    : state.pressed
      ? appearance.interaction.pressed
      : item.active
        ? appearance.interaction.selected
        : hovered
          ? appearance.interaction.hover
          : undefined;
  return {
    ...(backgroundColor === undefined ? {} : { backgroundColor }),
    ...(focused
      ? {
          borderColor: appearance.interaction.focus,
          borderWidth: NAVIGATION_GEOMETRY.borderWidth,
        }
      : {}),
  };
}

const styles = StyleSheet.create({
  activeContent: {},
  activeLabel: { fontWeight: '700' },
  badge: { position: 'absolute', right: 2, top: 2 },
  bottom: {
    flex: 1,
    minHeight: NAVIGATION_GEOMETRY.bottomBar.minHeight,
    minWidth: NAVIGATION_GEOMETRY.minTargetSize,
  },
  // The border is always reserved, so showing the focus color never moves the item.
  button: {
    borderColor: 'transparent',
    borderRadius: NAVIGATION_GEOMETRY.itemRadius,
    borderWidth: NAVIGATION_GEOMETRY.borderWidth,
  },
  content: {
    alignItems: 'center',
    flexGrow: 1,
    gap: NAVIGATION_GEOMETRY.bottomBar.iconLabelGap,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rail: { minHeight: 64, width: '100%' },
  railContent: { paddingHorizontal: 2 },
  railLabel: { textAlign: 'center' },
  sidebar: { minHeight: NAVIGATION_GEOMETRY.sidebar.itemMinHeight, width: '100%' },
  sidebarContent: {
    flexDirection: 'row',
    gap: NAVIGATION_GEOMETRY.sidebar.iconLabelGap,
    justifyContent: 'flex-start',
  },
  top: {
    flex: 1,
    minHeight: NAVIGATION_GEOMETRY.topTabs.minHeight,
    minWidth: NAVIGATION_GEOMETRY.minTargetSize,
  },
});
