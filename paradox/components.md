# Components

## EmbeddedNavigator

Source: `src/features/embedded/adapters/inbound/EmbeddedNavigator.tsx:28:1`

Mount an AppNavigatorManifest in navigation state isolated from its Expo Router host.

Export paths: `src/embedded.ts`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| brandingMediaResolver | `HeadlessTabsBrandingMediaResolver \| undefined` | no | — |  |
| iconSourceResolver | `EmbeddedNavigatorIconSourceResolver \| undefined` | no | — |  |
| manifest | `AppNavigatorManifest` | yes | — |  |
| navigationRef | `Ref<NavigationContainerRef<ParamListBase>> \| undefined` | no | — |  |
| renderScreen | `EmbeddedNavigatorScreenRenderer` | yes | — |  |
| themeRoleResolver | `HeadlessTabsThemeRoleResolver \| undefined` | no | — |  |

## HeadlessTabsLayout

Source: `src/features/tabs/adapters/inbound/HeadlessTabsLayout.tsx:30:1`

Render one stable headless Expo Router tab topology with Navigator-owned presentations.

Export paths: `src/features/tabs/tabs.ts`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| appearance | `HeadlessTabsAppearance \| undefined` | no | — |  |
| brandingMediaResolver | `HeadlessTabsBrandingMediaResolver \| undefined` | no | — |  |
| customPresentation | `ComponentType<HeadlessTabsPresentationProps> \| undefined` | no | — |  |
| customPresentationOrientation | `HeadlessTabsPresentationOrientation \| undefined` | no | `'horizontal'` |  |
| initialRouteName | `string \| undefined` | no | — |  |
| presentations | `Readonly<Record<NavigatorResponsiveSize, ResolvedTabsPresentation>>` | yes | — |  |
| routes | `readonly HeadlessTabsRoute[]` | yes | — |  |
| themeRoleResolver | `HeadlessTabsThemeRoleResolver \| undefined` | no | — |  |

## WorkspaceNavigator

Source: `src/features/workspace/adapters/inbound/WorkspaceNavigator.tsx:21:1`

Render accessible, consumer-themeable workspace navigation around Expo Router page content.

Export paths: `src/workspace.ts`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| activeRouteId | `string` | yes | — |  |
| exit | `WorkspaceExitDestination \| undefined` | no | — |  |
| onNavigate | `(routeId: string) => void \| undefined` | no | — |  |
| presentation | `WorkspacePresentation \| undefined` | no | — |  |
| routes | `readonly WorkspaceNavigationRoute[]` | yes | — |  |
| title | `string` | yes | — |  |
