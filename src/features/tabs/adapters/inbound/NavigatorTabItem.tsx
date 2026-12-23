import { useState } from 'react';
import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type {
  HeadlessTabsItem,
  HeadlessTabsResolvedAppearance,
} from '../../../../types/headlessTabs.js';

import { NavigatorTabIcon } from './NavigatorTabIcon.js';

/*** Render the accessible unthemed fallback for one Navigator tab trigger. */
export function NavigatorTabItem({ appearance, item, orientation }: NavigatorTabItemProps) {
  const horizontal = orientation === 'horizontal';
  const rail = orientation === 'rail';
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityLabel={item.label}
      accessibilityRole="tab"
      accessibilityState={item.accessibilityState}
      disabled={item.disabled}
      style={(state) => [
        horizontal ? styles.horizontalButton : styles.verticalButton,
        resolveNavigationItemStyle(appearance, focused, hovered, item, state),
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
          rail ? styles.railContent : horizontal ? undefined : styles.sidebarContent,
          appearance === undefined && item.active ? styles.activeContent : undefined,
        ]}
      >
        {item.icon === undefined ? null : (
          <NavigatorTabIcon color={appearance?.foreground} icon={item.icon} />
        )}
        <Text
          numberOfLines={rail ? 2 : 1}
          style={[
            rail ? styles.railLabel : undefined,
            appearance === undefined
              ? item.active
                ? styles.activeLabel
                : undefined
              : { color: appearance.foreground },
          ]}
        >
          {item.label}
        </Text>
        {item.badge ? <View style={rail ? styles.railBadge : undefined}>{item.badge}</View> : null}
      </View>
    </Pressable>
  );
}

interface NavigatorTabItemProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  item: HeadlessTabsItem;
  orientation: 'horizontal' | 'rail' | 'sidebar';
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
      ? { borderColor: appearance.interaction.focus, borderWidth: StyleSheet.hairlineWidth }
      : {}),
  };
}

const styles = StyleSheet.create({
  activeContent: {},
  activeLabel: { fontWeight: '700' },
  content: {
    alignItems: 'center',
    borderRadius: 8,
    gap: 4,
    justifyContent: 'center',
    padding: 8,
  },
  horizontalButton: { flex: 1 },
  railBadge: { position: 'absolute', right: 2, top: 2 },
  railContent: { minHeight: 64, paddingHorizontal: 2 },
  railLabel: { textAlign: 'center' },
  sidebarContent: { flexDirection: 'row', gap: 12, justifyContent: 'flex-start', minHeight: 48 },
  verticalButton: { width: '100%' },
});
