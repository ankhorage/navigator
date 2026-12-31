# Public API

## CAPABILITIES

Kind: `value`
Module: `src/capabilities/index.ts`
Source: `src/capabilities/index.ts:4:14`

Publish the portable capabilities owned by Navigator.

## createNavigatorPlan

Kind: `function`
Module: `src/utils/createNavigatorPlan.ts`
Source: `src/utils/createNavigatorPlan.ts:33:1`

Create a disposable, provider-aware plan from only the navigator desired-state slice.

### Signatures

- `(manifest: AppNavigatorManifest, options: CreateNavigatorPlanOptions) => NavigatorPlan`
  - manifest: `AppNavigatorManifest`
  - options: `CreateNavigatorPlanOptions`
  - returns: `NavigatorPlan`

## default

Kind: `unknown`
Module: `src/cli/createCliProvider.ts`
Source: `src/cli/createCliProvider.ts:15:1`

## defineCustomNavigatorRegistry

Kind: `function`
Module: `src/features/custom/domain/defineCustomNavigatorRegistry.ts`
Source: `src/features/custom/domain/defineCustomNavigatorRegistry.ts:9:1`

Define an immutable, duplicate-free custom navigator registry for one composition boundary.

### Signatures

- `(registrations: readonly CustomNavigatorRegistration[]) => CustomNavigatorRegistry`
  - registrations: `readonly CustomNavigatorRegistration[]`
  - returns: `CustomNavigatorRegistry`

## EmbeddedNavigator

Kind: `function`
Module: `src/features/embedded/adapters/inbound/EmbeddedNavigator.tsx`
Source: `src/features/embedded/adapters/inbound/EmbeddedNavigator.tsx:29:1`

Mount an AppNavigatorManifest in navigation state isolated from its Expo Router host.

### Signatures

- `({
  manifest,
  renderScreen,
  navigationRef,
  iconSourceResolver,
  brandingMediaResolver,
  themeRoleResolver,
}: EmbeddedNavigatorProps) => import("react").JSX.Element`
  - {
  manifest,
  renderScreen,
  navigationRef,
  iconSourceResolver,
  brandingMediaResolver,
  themeRoleResolver,
}: `EmbeddedNavigatorProps`
  - returns: `import("react").JSX.Element`

## EmbeddedNavigatorIconSourceResolver

Kind: `unknown`
Module: `src/types/embeddedNavigation.ts`
Source: `src/types/embeddedNavigation.ts:23:1`

## EmbeddedNavigatorProps

Kind: `type`
Module: `src/types/embeddedNavigation.ts`
Source: `src/types/embeddedNavigation.ts:28:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| brandingMediaResolver | property | `HeadlessTabsBrandingMediaResolver \| undefined` | no |  |
| iconSourceResolver | property | `EmbeddedNavigatorIconSourceResolver \| undefined` | no |  |
| manifest | property | `AppNavigatorManifest` | yes |  |
| navigationRef | property | `Ref<NavigationContainerRef<ParamListBase>> \| undefined` | no |  |
| renderScreen | property | `EmbeddedNavigatorScreenRenderer` | yes |  |
| themeRoleResolver | property | `HeadlessTabsThemeRoleResolver \| undefined` | no |  |

## EmbeddedNavigatorScreenInput

Kind: `type`
Module: `src/types/embeddedNavigation.ts`
Source: `src/types/embeddedNavigation.ts:14:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| route | property | `RouteDefinition` | yes |  |
| screenId | property | `string` | yes |  |

## EmbeddedNavigatorScreenRenderer

Kind: `unknown`
Module: `src/types/embeddedNavigation.ts`
Source: `src/types/embeddedNavigation.ts:20:1`

## ExpoRouterRoute

Kind: `type`
Module: `src/types/routing.ts`
Source: `src/types/routing.ts:33:1`

Represent one declared route in the form consumed by Expo Router navigation and file delivery.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| expoRouterPath | property | `string` | yes |  |
| id | property | `string` | yes |  |
| parameters | property | `{ readonly path: readonly NavigatorRouteParameter[]; readonly query: readonly NavigatorRouteParameter[]; }` | yes |  |
| pathname | property | `string` | yes |  |

## generateNavigator

Kind: `function`
Module: `src/utils/generateNavigator.ts`
Source: `src/utils/generateNavigator.ts:32:1`

Generate a structured deterministic Expo Router result from one resolved plan and narrow bindings.

### Signatures

- `(plan: NavigatorPlan, bindings: NavigatorGenerationBindings, options?: NavigatorGenerationOptionsWithRootShell) => NavigatorGenerationResult`
  - bindings: `NavigatorGenerationBindings`
  - options: `NavigatorGenerationOptionsWithRootShell` (optional)
  - plan: `NavigatorPlan`
  - returns: `NavigatorGenerationResult`

## generateNavigatorExamples

Kind: `function`
Module: `src/features/catalog/composition/generateNavigatorExamples.ts`
Source: `src/features/catalog/composition/generateNavigatorExamples.ts:23:1`

Generate one or every complete root examples application as a deterministic file set.

### Signatures

- `(id?: NavigatorExampleId | undefined) => NavigatorExampleGenerationResult`
  - id: `NavigatorExampleId | undefined` (optional)
  - returns: `NavigatorExampleGenerationResult`

## generateWorkspaceLayout

Kind: `function`
Module: `src/features/workspace/adapters/outbound/generateWorkspaceLayout.ts`
Source: `src/features/workspace/adapters/outbound/generateWorkspaceLayout.ts:8:1`

Generate an Expo Router workspace layout from consumer-owned runtime and access bindings.

### Signatures

- `(input: { readonly rootDirectory: string; readonly useWorkspace: NavigatorScreenModule; readonly accessGate?: NavigatorScreenModule; }) => NavigatorGeneratedFile`
  - input: `{ readonly rootDirectory: string; readonly useWorkspace: NavigatorScreenModule; readonly accessGate?: NavigatorScreenModule; }`
  - returns: `NavigatorGeneratedFile`

## getNavigatorCatalog

Kind: `function`
Module: `src/features/catalog/composition/getNavigatorCatalog.ts`
Source: `src/features/catalog/composition/getNavigatorCatalog.ts:7:1`

Return the package-owned catalog with dependencies derived from published owner metadata.

### Signatures

- `() => NavigatorCatalog`
  - returns: `NavigatorCatalog`

## getNavigatorExampleCatalog

Kind: `function`
Module: `src/features/catalog/composition/getNavigatorExampleCatalog.ts`
Source: `src/features/catalog/composition/getNavigatorExampleCatalog.ts:17:1`

Return the standalone composition catalog with target truth derived from Navigator policy.

### Signatures

- `() => readonly NavigatorExampleDescriptor[]`
  - returns: `readonly NavigatorExampleDescriptor[]`

## HeadlessTabsBrandingMediaResolver

Kind: `unknown`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:69:1`

## HeadlessTabsIcon

Kind: `unknown`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:35:1`

Preserve named icons while allowing generated consumers to resolve media references at runtime.

## HeadlessTabsItem

Kind: `type`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:22:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| accessibilityState | property | `Readonly<{ disabled: boolean; selected: boolean; }>` | yes |  |
| active | property | `boolean` | yes |  |
| badge | property | `ReactNode` | no |  |
| disabled | property | `boolean` | yes |  |
| href | property | `string` | yes |  |
| icon | property | `HeadlessTabsIcon` | no |  |
| label | property | `string` | yes |  |
| name | property | `string` | yes |  |
| onPress | property | `() => void` | yes |  |

## HeadlessTabsLayout

Kind: `function`
Module: `src/features/tabs/adapters/inbound/HeadlessTabsLayout.tsx`
Source: `src/features/tabs/adapters/inbound/HeadlessTabsLayout.tsx:31:1`

Render one stable headless Expo Router tab topology with Navigator-owned presentations.

### Signatures

- `({
  appearance: authoredAppearance,
  brandingMediaResolver,
  routes,
  presentations,
  customPresentation: CustomPresentation,
  customPresentationOrientation = 'horizontal',
  themeRoleResolver,
}: HeadlessTabsLayoutProps) => import("react").JSX.Element`
  - {
  appearance: authoredAppearance,
  brandingMediaResolver,
  routes,
  presentations,
  customPresentation: CustomPresentation,
  customPresentationOrientation = 'horizontal',
  themeRoleResolver,
}: `HeadlessTabsLayoutProps`
  - returns: `import("react").JSX.Element`

## HeadlessTabsPresentation

Kind: `unknown`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:60:1`

## HeadlessTabsPresentationOrientation

Kind: `unknown`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:63:1`

## HeadlessTabsPresentationProps

Kind: `type`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:41:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| orientation | property | `HeadlessTabsPresentationOrientation` | yes |  |
| presentation | property | `HeadlessTabsPresentation` | yes |  |
| renderItem | property | `(route: HeadlessTabsRoute, render: (item: HeadlessTabsItem) => ReactNode) => ReactNode` | yes |  |
| routes | property | `readonly HeadlessTabsRoute[]` | yes |  |
| sidebarCollapse | property | `HeadlessTabsSidebarCollapse \| undefined` | no |  |

## HeadlessTabsResolvedAppearance

Kind: `type`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:74:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| background | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes").____ColorValue_Internal` | yes |  |
| branding | property | `Readonly<{ readonly source: ImageSourcePropType; readonly inline?: boolean; readonly label?: string; }> \| undefined` | no |  |
| divider | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes").____ColorValue_Internal` | yes |  |
| foreground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes").____ColorValue_Internal` | yes |  |
| interaction | property | `Readonly<{ readonly disabled: ColorValue; readonly focus: ColorValue; readonly hover: ColorValue; readonly pressed: ColorValue; readonly selected: ColorValue; }>` | yes |  |
| sidebarBackground | property | `import("react-native").ImageSource \| undefined` | no |  |

## HeadlessTabsRoute

Kind: `type`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:10:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| badge | property | `ReactNode` | no |  |
| disabled | property | `boolean \| undefined` | no |  |
| href | property | `string` | yes |  |
| icon | property | `HeadlessTabsIcon` | no |  |
| label | property | `string` | yes |  |
| name | property | `string` | yes |  |
| primaryNavigation | property | `import("@ankhorage/contracts/navigator").RoutePrimaryNavigation \| undefined` | no |  |
| visible | property | `boolean` | yes |  |

## HeadlessTabsSidebarCollapse

Kind: `type`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:54:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| collapsed | property | `boolean` | yes |  |
| requestToggle | property | `() => void` | yes |  |

## HeadlessTabsThemeRoleResolver

Kind: `unknown`
Module: `src/types/headlessTabs.ts`
Source: `src/types/headlessTabs.ts:66:1`

## isNavigatorGenerationBindings

Kind: `function`
Module: `src/utils/isNavigatorGenerationBindings.ts`
Source: `src/utils/isNavigatorGenerationBindings.ts:7:1`

Narrow unknown CLI or composer input to the portable generated-module binding shape.

### Signatures

- `(value: unknown) => boolean`
  - value: `unknown`
  - returns: `boolean`

## MasterDetailStack

Kind: `function`
Module: `src/features/stack/adapters/inbound/MasterDetailStack.tsx`
Source: `src/features/stack/adapters/inbound/MasterDetailStack.tsx:15:1`

Present one Stack route tree as stacked screens or as master and detail panes, depending on the
viewport. Both presentations share routes, URLs, history and mounted screens.

### Signatures

- `({
  master,
  detail,
  presentation,
  screenOptions,
  children,
}: { readonly detail: string; readonly master: string; readonly presentation: ResponsiveMasterDetailPresentation; readonly children?: ReactNode; readonly screenOptions?: ComponentProps<typeof Navigator>["screenOptions"]; }) => import("react").JSX.Element`
  - {
  master,
  detail,
  presentation,
  screenOptions,
  children,
}: `{ readonly detail: string; readonly master: string; readonly presentation: ResponsiveMasterDetailPresentation; readonly children?: ReactNode; readonly screenOptions?: ComponentProps<typeof Navigator>["screenOptions"]; }`
  - returns: `import("react").JSX.Element`

## NativeFontAwesome5Family

Kind: `value`
Module: `src/features/tabs/adapters/inbound/NativeFontAwesome5Family.ts`
Source: `src/features/tabs/adapters/inbound/NativeFontAwesome5Family.ts:9:14`

Regular-style Font Awesome 5 family adapter for Expo Native Tabs.

## NativeFontAwesome6Family

Kind: `value`
Module: `src/features/tabs/adapters/inbound/NativeFontAwesome6Family.ts`
Source: `src/features/tabs/adapters/inbound/NativeFontAwesome6Family.ts:10:14`

Regular-style Font Awesome 6 family adapter for Expo Native Tabs.

## NativeFontAwesomeFamily

Kind: `value`
Module: `src/features/tabs/adapters/inbound/NativeFontAwesomeFamily.ts`
Source: `src/features/tabs/adapters/inbound/NativeFontAwesomeFamily.ts:6:14`

Ionicons-compatible Font Awesome family adapter for Expo Native Tabs.

## NativeIoniconsFamily

Kind: `value`
Module: `src/features/tabs/adapters/inbound/NativeIoniconsFamily.ts`
Source: `src/features/tabs/adapters/inbound/NativeIoniconsFamily.ts:6:14`

Ionicons family adapter for Expo Native Tabs.

## NativeMaterialDesignIconsFamily

Kind: `value`
Module: `src/features/tabs/adapters/inbound/NativeMaterialDesignIconsFamily.ts`
Source: `src/features/tabs/adapters/inbound/NativeMaterialDesignIconsFamily.ts:6:14`

Material Design Icons family adapter for Expo Native Tabs.

## NAVIGATION_GEOMETRY

Kind: `value`
Module: `src/constants/navigationGeometry.ts`
Source: `src/constants/navigationGeometry.ts:5:14`

Navigator-owned navigation chrome geometry in logical units (Ankhorage Design Geometry v1.0).
Heights are minimums that grow with content and font scaling; safe-area insets are added on top.

## NAVIGATOR_PACKAGE_METADATA

Kind: `value`
Module: `src/constants/navigator.ts`
Source: `src/constants/navigator.ts:4:14`

Publish static Navigator package metadata without composing the runtime catalog.

## NavigatorBack

Kind: `type`
Module: `src/types/masterDetail.ts`
Source: `src/types/masterDetail.ts:2:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| back | property | `() => void` | yes |  |
| canGoBack | property | `boolean` | yes |  |

## NavigatorExampleDescriptor

Kind: `type`
Module: `src/types/navigatorExamples.ts`
Source: `src/types/navigatorExamples.ts:58:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| description | property | `string` | yes |  |
| id | property | `NavigatorExampleId` | yes |  |
| targets | property | `readonly NavigatorExampleTarget[]` | yes |  |
| title | property | `string` | yes |  |

## NavigatorExampleGenerationResult

Kind: `type`
Module: `src/types/navigatorExamples.ts`
Source: `src/types/navigatorExamples.ts:65:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| examples | property | `readonly NavigatorExampleDescriptor[]` | yes |  |
| files | property | `readonly NavigatorGeneratedFile[]` | yes |  |

## NavigatorExampleId

Kind: `unknown`
Module: `src/types/navigatorExamples.ts`
Source: `src/types/navigatorExamples.ts:14:1`

## NavigatorExampleTarget

Kind: `type`
Module: `src/types/navigatorExamples.ts`
Source: `src/types/navigatorExamples.ts:47:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| capabilityIds | property | `readonly string[]` | yes |  |
| diagnostics | property | `readonly NavigatorDiagnostic[]` | yes |  |
| platform | property | `NavigatorRuntimePlatform` | yes |  |
| support | property | `NavigatorSupportStatus` | yes |  |
| verification | property | `readonly { readonly kind: NavigatorVerificationKind; readonly status: NavigatorVerificationStatus; }[]` | yes |  |

## NavigatorExampleVerificationResult

Kind: `type`
Module: `src/types/navigatorExamples.ts`
Source: `src/types/navigatorExamples.ts:70:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| examples | property | `readonly { readonly changedFiles: readonly string[]; readonly current: boolean; readonly id: NavigatorExampleId; readonly missingFiles: readonly string[]; }[]` | yes |  |
| verified | property | `boolean` | yes |  |

## NavigatorRouteParameter

Kind: `type`
Module: `src/types/routing.ts`
Source: `src/types/routing.ts:20:1`

Declare one named parameter accepted by a canonical Navigator route.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| location | property | `"path" \| "query"` | yes |  |
| name | property | `string` | yes |  |

## NavigatorRouteReference

Kind: `type`
Module: `src/types/routing.ts`
Source: `src/types/routing.ts:26:1`

Declare one host-owned route independently from generated application files.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| id | property | `string` | yes |  |
| parameters | property | `readonly NavigatorRouteParameter[]` | yes |  |
| pathname | property | `string` | yes |  |

## NavigatorVerificationResult

Kind: `type`
Module: `src/types/navigatorVerification.ts`
Source: `src/types/navigatorVerification.ts:9:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| capabilityIds | property | `readonly string[]` | yes |  |
| checks | property | `readonly { readonly kind: NavigatorVerificationKind; readonly message: string; readonly status: NavigatorVerificationStatus; }[]` | yes |  |
| deterministic | property | `boolean` | yes |  |
| diagnostics | property | `readonly NavigatorDiagnostic[]` | yes |  |
| support | property | `NavigatorSupportStatus` | yes |  |

## resolveExpoRouterRoute

Kind: `function`
Module: `src/features/routing/domain/resolveExpoRouterRoute.ts`
Source: `src/features/routing/domain/resolveExpoRouterRoute.ts:6:1`

Resolve a declared route identity and its parameters into the canonical Expo Router representation.

### Signatures

- `(route: NavigatorRouteReference) => ExpoRouterRoute`
  - route: `NavigatorRouteReference`
  - returns: `ExpoRouterRoute`

## resolveHeadlessTabsPresentation

Kind: `function`
Module: `src/features/tabs/domain/resolveHeadlessTabsPresentation.ts`
Source: `src/features/tabs/domain/resolveHeadlessTabsPresentation.ts:10:1`

Resolve one headless-tabs presentation for the current semantic responsive size.

### Signatures

- `(config: Omit<HeadlessTabsConfig, "implementation">, size: NavigatorResponsiveSize) => ResolvedHeadlessTabsPresentation`
  - config: `Omit<HeadlessTabsConfig, "implementation">`
  - size: `NavigatorResponsiveSize`
  - returns: `ResolvedHeadlessTabsPresentation`

## resolveNavigatorHeaderOwnership

Kind: `function`
Module: `src/features/stack/domain/resolveNavigatorHeaderOwnership.ts`
Source: `src/features/stack/domain/resolveNavigatorHeaderOwnership.ts:11:1`

### Signatures

- `(plan: NavigatorPlan, args?: NavigatorHeaderOwnershipArgs) => NavigatorHeaderOwnership`
  - args: `NavigatorHeaderOwnershipArgs` (optional)
  - plan: `NavigatorPlan`
  - returns: `NavigatorHeaderOwnership`

## resolveNavigatorPreset

Kind: `function`
Module: `src/features/catalog/domain/resolveNavigatorPreset.ts`
Source: `src/features/catalog/domain/resolveNavigatorPreset.ts:4:1`

Resolve a canonical navigator preset into its ordered topology layers.

### Signatures

- `(preset: "drawer" | "drawer-stack" | "drawer-tabs" | "drawer-tabs-stack" | "slot" | "stack" | "stack-drawer" | "stack-drawer-stack" | "stack-drawer-tabs" | "stack-drawer-tabs-stack" | "stack-tabs" | "stack-tabs-stack" | "tabs" | "tabs-stack" | "split-view" | "custom" | undefined, fallbackType: "drawer" | "slot" | "stack" | "tabs" | "split-view" | "custom") => readonly ("drawer" | "slot" | "stack" | "tabs" | "split-view" | "custom")[]`
  - fallbackType: `"drawer" | "slot" | "stack" | "tabs" | "split-view" | "custom"`
  - preset: `"drawer" | "drawer-stack" | "drawer-tabs" | "drawer-tabs-stack" | "slot" | "stack" | "stack-drawer" | "stack-drawer-stack" | "stack-drawer-tabs" | "stack-drawer-tabs-stack" | "stack-tabs" | "stack-tabs-stack" | "tabs" | "tabs-stack" | "split-view" | "custom" | undefined`
  - returns: `readonly ("drawer" | "slot" | "stack" | "tabs" | "split-view" | "custom")[]`

## resolveTabsNavigatorPlan

Kind: `function`
Module: `src/features/tabs/application/resolveTabsNavigatorPlan.ts`
Source: `src/features/tabs/application/resolveTabsNavigatorPlan.ts:14:1`

Resolve the Expo Router module/export and presentation for one tabs implementation.

### Signatures

- `(config: TabsImplementationConfig | undefined, platform: NavigatorRuntimePlatform, size: NavigatorResponsiveSize) => TabsNavigatorPlan`
  - config: `TabsImplementationConfig | undefined`
  - platform: `NavigatorRuntimePlatform`
  - size: `NavigatorResponsiveSize`
  - returns: `TabsNavigatorPlan`

## useNavigatorBack

Kind: `function`
Module: `src/features/stack/adapters/inbound/useNavigatorBack.ts`
Source: `src/features/stack/adapters/inbound/useNavigatorBack.ts:13:1`

Read whether the current screen has a real back destination, for wiring an app bar's leading back
action. Inside master-detail panes the master beside a detail is not a back destination.

### Signatures

- `() => NavigatorBack`
  - returns: `NavigatorBack`

## validateNavigator

Kind: `function`
Module: `src/utils/validateNavigator.ts`
Source: `src/utils/validateNavigator.ts:12:1`

Structurally and semantically validate standalone navigator input without writing files.

### Signatures

- `(manifest: unknown, bindings: unknown, options: CreateNavigatorPlanOptions, generationOptions?: NavigatorGenerationOptions) => readonly NavigatorDiagnostic[]`
  - bindings: `unknown`
  - generationOptions: `NavigatorGenerationOptions` (optional)
  - manifest: `unknown`
  - options: `CreateNavigatorPlanOptions`
  - returns: `readonly NavigatorDiagnostic[]`

## validateNavigatorBindings

Kind: `function`
Module: `src/utils/validateNavigatorBindings.ts`
Source: `src/utils/validateNavigatorBindings.ts:17:1`

Validate only the narrow generated-module bindings required by a resolved navigator plan.

### Signatures

- `(plan: NavigatorPlan, bindings: unknown, options?: NavigatorGenerationOptionsWithRootShell) => readonly NavigatorDiagnostic[]`
  - bindings: `unknown`
  - options: `NavigatorGenerationOptionsWithRootShell` (optional)
  - plan: `NavigatorPlan`
  - returns: `readonly NavigatorDiagnostic[]`

## validateNavigatorManifest

Kind: `function`
Module: `src/utils/validateNavigatorManifest.ts`
Source: `src/utils/validateNavigatorManifest.ts:25:1`

Validate one navigator desired-state slice for a concrete Expo Router target.

### Signatures

- `(manifest: AppNavigatorManifest, context: NavigatorValidationContext, customNavigators?: CustomNavigatorRegistry | undefined) => readonly NavigatorDiagnostic[]`
  - context: `NavigatorValidationContext`
  - customNavigators: `CustomNavigatorRegistry | undefined` (optional)
  - manifest: `AppNavigatorManifest`
  - returns: `readonly NavigatorDiagnostic[]`

## verifyNavigator

Kind: `function`
Module: `src/utils/verifyNavigator.ts`
Source: `src/utils/verifyNavigator.ts:16:1`

Verify deterministic Navigator-owned structure and report stronger runtime evidence separately.

### Signatures

- `(plan: NavigatorPlan, bindings: NavigatorGenerationBindings, options?: NavigatorGenerationOptions) => NavigatorVerificationResult`
  - bindings: `NavigatorGenerationBindings`
  - options: `NavigatorGenerationOptions` (optional)
  - plan: `NavigatorPlan`
  - returns: `NavigatorVerificationResult`

## verifyNavigatorExamplesAsync

Kind: `function`
Module: `src/features/catalog/composition/verifyNavigatorExamplesAsync.ts`
Source: `src/features/catalog/composition/verifyNavigatorExamplesAsync.ts:12:1`

Verify checked-in example bytes and app-owned lockfiles against deterministic generation.

### Signatures

- `(targetDirectory: string, cwd: string, id?: NavigatorExampleId | undefined) => Promise<NavigatorExampleVerificationResult>`
  - cwd: `string`
  - id: `NavigatorExampleId | undefined` (optional)
  - targetDirectory: `string`
  - returns: `Promise<NavigatorExampleVerificationResult>`

## WorkspaceBranding

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:34:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| logo | property | `ReactNode` | yes |  |
| wordmark | property | `ReactNode` | yes |  |

## WorkspaceExitDestination

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:7:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| href | property | `string` | yes |  |
| label | property | `string` | yes |  |

## WorkspaceNavigationAppearance

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:21:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| activeBackground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| activeForeground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| background | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| divider | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| foreground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| mutedForeground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |

## WorkspaceNavigationRoute

Kind: `type`
Module: `src/types/workspaceNavigation.ts`
Source: `src/types/workspaceNavigation.ts:4:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| description | property | `string \| undefined` | no |  |
| href | property | `string \| null` | yes |  |
| icon | property | `import("@ankhorage/contracts/dist/types").NamedIconSpec \| undefined` | no |  |
| id | property | `string` | yes |  |
| label | property | `string` | yes |  |
| parentId | property | `string \| undefined` | no |  |
| visible | property | `boolean \| undefined` | no |  |

## WorkspaceNavigator

Kind: `function`
Module: `src/features/workspace/adapters/inbound/WorkspaceNavigator.tsx`
Source: `src/features/workspace/adapters/inbound/WorkspaceNavigator.tsx:22:1`

Render accessible, consumer-themeable workspace navigation around Expo Router page content.

### Signatures

- `(props: WorkspaceNavigatorProps) => import("react").JSX.Element`
  - props: `WorkspaceNavigatorProps`
  - returns: `import("react").JSX.Element`

## WorkspaceNavigatorProps

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:59:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| activeRouteId | property | `string` | yes |  |
| exit | property | `WorkspaceExitDestination \| undefined` | no |  |
| onNavigate | property | `((routeId: string) => void) \| undefined` | no |  |
| presentation | property | `WorkspacePresentation \| undefined` | no |  |
| routes | property | `readonly WorkspaceNavigationRoute[]` | yes |  |
| title | property | `string` | yes |  |

## WorkspacePresentation

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:43:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| background | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| bottomNavigation | property | `WorkspaceNavigationAppearance \| undefined` | no |  |
| branding | property | `WorkspaceBranding \| undefined` | no |  |
| compactNavigation | property | `"bottom" \| "menu" \| "root-bottom" \| undefined` | no |  |
| showSidebarIcons | property | `boolean \| undefined` | no |  |
| sidebar | property | `WorkspaceNavigationAppearance \| undefined` | no |  |
| topBar | property | `WorkspaceTopBarAppearance \| undefined` | no |  |

## WorkspaceTopBarAppearance

Kind: `type`
Module: `src/types/workspacePresentation.ts`
Source: `src/types/workspacePresentation.ts:13:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| background | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| divider | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| foreground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
| mutedForeground | property | `import("react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.js").____ColorValue_Internal \| undefined` | no |  |
