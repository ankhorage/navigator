import type { HeadlessTabsAppearance } from '@ankhorage/contracts/navigator';

import type {
  HeadlessTabsBrandingMediaResolver,
  HeadlessTabsResolvedAppearance,
  HeadlessTabsThemeRoleResolver,
} from '../../../../types/headlessTabs.js';

/*** Resolve serializable appearance references at the application boundary before rendering. */
export function resolveHeadlessTabsAppearance(
  appearance: HeadlessTabsAppearance | undefined,
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined,
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined,
): HeadlessTabsResolvedAppearance | undefined {
  if (appearance === undefined || themeRoleResolver === undefined) return undefined;
  return {
    background: themeRoleResolver(appearance.background),
    foreground: themeRoleResolver(appearance.foreground),
    divider: themeRoleResolver(appearance.divider),
    interaction: {
      disabled: themeRoleResolver(appearance.interaction.disabled),
      focus: themeRoleResolver(appearance.interaction.focus),
      hover: themeRoleResolver(appearance.interaction.hover),
      pressed: themeRoleResolver(appearance.interaction.pressed),
      selected: themeRoleResolver(appearance.interaction.selected),
    },
    ...(appearance.branding === undefined || brandingMediaResolver === undefined
      ? {}
      : {
          branding: {
            ...(appearance.branding.inline === undefined
              ? {}
              : { inline: appearance.branding.inline }),
            ...(appearance.branding.label === undefined
              ? {}
              : { label: appearance.branding.label }),
            source: brandingMediaResolver(appearance.branding.logo),
          },
        }),
    ...(appearance.sidebarBackground === undefined || brandingMediaResolver === undefined
      ? {}
      : { sidebarBackground: brandingMediaResolver(appearance.sidebarBackground) }),
  };
}
