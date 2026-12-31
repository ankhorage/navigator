import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import type { ComponentType } from 'react';
import type { ColorValue, ImageSourcePropType } from 'react-native';
import { Image } from 'react-native';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type { HeadlessTabsIcon } from '../../../../types/headlessTabs.js';

/*** Render one route icon as a named vector glyph or a consumer-resolved media source. */
export function NavigatorTabIcon({
  color,
  defaultSize = NAVIGATION_GEOMETRY.bottomBar.iconSize,
  icon,
}: NavigatorTabIconProps) {
  const size = typeof icon.size === 'number' ? icon.size : defaultSize;
  const resolvedColor = color ?? icon.color;
  if ('source' in icon) {
    if (!isRenderableImageSource(icon.source)) return null;
    return (
      <Image
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        resizeMode="contain"
        source={icon.source}
        style={{
          height: size,
          width: size,
          ...(resolvedColor === undefined ? {} : { tintColor: resolvedColor }),
        }}
      />
    );
  }
  if (!Object.hasOwn(ICON_FAMILIES, icon.provider ?? 'Ionicons')) return null;
  const Family = ICON_FAMILIES[icon.provider ?? 'Ionicons'];
  if (Family === undefined) return null;
  return <Family color={resolvedColor} name={icon.name} size={size} />;
}

interface NavigatorTabIconProps {
  /** Active theme foreground; wins over the authored icon color so themes stay authoritative. */
  color: ColorValue | undefined;
  icon: NonNullable<HeadlessTabsIcon> & {
    readonly color?: string;
    readonly size?: number | string;
  };
  /** Glyph size for the hosting chrome when the icon does not author one. */
  defaultSize?: number;
}

/*** Accept only sources an application resolver produced; unresolved portable references are skipped. */
function isRenderableImageSource(source: unknown): source is ImageSourcePropType {
  if (typeof source === 'number') return true;
  if (Array.isArray(source)) return source.length > 0 && source.every(isRenderableImageSource);
  return (
    typeof source === 'object' &&
    source !== null &&
    typeof (source as { readonly uri?: unknown }).uri === 'string'
  );
}

type VectorIconComponent = ComponentType<{
  color: ColorValue | undefined;
  name: string;
  size: number;
}>;

const ICON_FAMILIES: Readonly<Record<string, undefined | VectorIconComponent>> = {
  FontAwesome: FontAwesome as unknown as VectorIconComponent,
  FontAwesome5: FontAwesome5 as unknown as VectorIconComponent,
  FontAwesome6: FontAwesome6 as unknown as VectorIconComponent,
  Ionicons: Ionicons as unknown as VectorIconComponent,
  MaterialDesignIcons: MaterialDesignIcons as unknown as VectorIconComponent,
};
