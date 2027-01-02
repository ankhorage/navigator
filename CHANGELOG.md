# @ankhorage/navigator

## 3.20.4

### Patch Changes

- 5a231f9: Render the authored `sidebarBackground` artwork behind both the rail and the full sidebar of the built-in Headless Tabs presentations. Bottom and top bars are unchanged.

## 3.20.3

### Patch Changes

- f9fe521: Fix master-detail resize lifecycle and empty detail surface

## 3.20.2

### Patch Changes

- 9f3dd6e: Update dependencies: `@ankhorage/contracts`.
- 24a6a84: Update dependencies: `@ankhorage/contracts`.

## 3.20.1

### Patch Changes

- b9dabfa: Update dependencies: `@ankhorage/utility`.

## 3.20.0

### Minor Changes

- b26680b: Add the dependency-free `@ankhorage/navigator/geometry` subpath, which exports the existing
  `NAVIGATION_GEOMETRY` without loading `expo-router`, React or React Native. The `./tabs` export is
  unchanged.

## 3.19.1

### Patch Changes

- 12eb4c0: Update dependencies: `@ankhorage/contracts`.

## 3.19.0

### Minor Changes

- a4d0109: Align Navigator-owned navigation chrome with Ankhorage Design Geometry v1.0: 56 bottom bar and
  workspace header, 48 top tabs, sidebar rows and header actions, 20 sidebar glyphs, reserved focus
  borders, safe-area insets added once around the 88 rail and 280 sidebar, wrapping labels, and
  responsive presentation selected from the navigation container's width. The geometry is published as
  `NAVIGATION_GEOMETRY` from `@ankhorage/navigator/tabs`.

## 3.18.1

### Patch Changes

- 6fc4afd: Update dependencies: `@ankhorage/utility`.

## 3.18.0

### Minor Changes

- 3e84ba1: Plan and generate responsive master-detail navigation from a Stack's `masterDetail` relationship:
  stacked screens or split panes over one route tree, with the new `@ankhorage/navigator/master-detail`
  entrypoint (`MasterDetailStack`, `useNavigatorBack`) and an optional `canGoBack` field on the
  `navigator.route` capability.

## 3.17.12

### Patch Changes

- 5653d6d: Update dependencies: `@ankhorage/contracts`.

## 3.17.11

### Patch Changes

- c2fb9cb: Update dependencies: `@ankhorage/contracts`.

## 3.17.10

### Patch Changes

- 317a8e9: Update dependencies: `@ankhorage/contracts`.

## 3.17.9

### Patch Changes

- aad56b5: Update dependencies: `@ankhorage/utility`.

## 3.17.8

### Patch Changes

- 5854e03: Display complete sidebar branding logos at their natural proportions within the existing branding layout.
- 6506330: Update dependencies: `@ankhorage/contracts`.

## 3.17.7

### Patch Changes

- 8e89e91: Update dependencies: `@ankhorage/contracts`.
- 098dcd8: Evaluate route guards of a wrapped root layout below the wrapper, so a session change that remounts the wrapper children reads every guard again.

## 3.17.6

### Patch Changes

- 2ecaaf8: Fix built-in tab list keys, add compact root workspace navigation, and resolve declared embedded tab appearance.

## 3.17.5

### Patch Changes

- 7674a1c: Update dependencies: `@ankhorage/contracts`.

## 3.17.4

### Patch Changes

- 892f0c5: Preserve manifest stack options, hidden group headers, tab icons, and responsive headless tab presentation in embedded navigation.

## 3.17.3

### Patch Changes

- 5f05e75: Update dependencies: `@ankhorage/contracts`.

## 3.17.2

### Patch Changes

- 4841fa5: Update dependencies: `@ankhorage/contracts`.

## 3.17.1

### Patch Changes

- e4937d2: Update dependencies: `@ankhorage/contracts`.
- 6c1aaad: Update dependencies: `@ankhorage/contracts`.

## 3.17.0

### Minor Changes

- dc71278: Publish the portable `navigator.back` action capability. It returns to the previous entry in the host navigation history; without one it replaces the current route with the optional caller-supplied `fallback` route, or does nothing.

### Patch Changes

- d6fc1b4: Update dependencies: `@ankhorage/contracts`.

## 3.16.5

### Patch Changes

- 729c4f6: Update dependencies: `@ankhorage/utility`.

## 3.16.4

### Patch Changes

- 95acdb6: Update dependencies: `@ankhorage/contracts`.

## 3.16.3

### Patch Changes

- d4e6fb3: Update dependencies: `@ankhorage/capability`.

## 3.16.2

### Patch Changes

- 196ab94: Update dependencies: `@ankhorage/contracts`.

## 3.16.1

### Patch Changes

- 159d879: Update dependencies: `@ankhorage/contracts`.

## 3.16.0

### Minor Changes

- 3adac98: Add optional `presentation.branding` to `WorkspaceNavigator`: a consumer-supplied logo and wordmark
  that replace the title in the sidebar and compact menu and appear in the compact header.

## 3.15.1

### Patch Changes

- 6086def: Update dependencies: `@ankhorage/contracts`.

## 3.15.0

### Minor Changes

- 7c042d5: Add an optional `presentation` prop to `WorkspaceNavigator` for application-owned sidebar, top-bar
  and content colors, route icons, and a compact bottom navigation. Consumers that omit it keep the
  existing presentation.

## 3.14.7

### Patch Changes

- 3c4e0e5: Update dependencies: `@ankhorage/contracts`.

## 3.14.6

### Patch Changes

- 9db002f: Update dependencies: `@ankhorage/contracts`.

## 3.14.5

### Patch Changes

- 067087b: Update dependencies: `@ankhorage/contracts`.

## 3.14.4

### Patch Changes

- cbbfe8f: Update dependencies: `@ankhorage/contracts`.

## 3.14.3

### Patch Changes

- e9a9986: Update dependencies: `@ankhorage/contracts`.

## 3.14.2

### Patch Changes

- 12c9036: Update dependencies: `@ankhorage/contracts`.

## 3.14.1

### Patch Changes

- 0f19fdb: Keep built-in rail labels readable without renaming routes, and render `sidebarBackground` artwork across the full sidebar height, independently of the number of navigation items.

## 3.14.0

### Minor Changes

- a9a4b73: Add an optional `navigationRef` prop to `EmbeddedNavigator`, so a surrounding host can navigate the isolated embedded navigator.

## 3.13.1

### Patch Changes

- 84813b0: Update dependencies: `@ankhorage/contracts`.

## 3.13.0

### Minor Changes

- 2d9d34e: Render declared Headless Tabs sidebar artwork and inline navigation branding through existing consumer media and theme resolvers.

## 3.12.1

### Patch Changes

- 36f40a5: Update dependencies: `@ankhorage/contracts`.

## 3.12.0

### Minor Changes

- 9a61281: Publish `resolveExpoRouterRoute` for deterministic owner-declared Expo Router route and parameter resolution.

## 3.11.1

### Patch Changes

- 5c54353: Update dependencies: `@ankhorage/contracts`.

## 3.11.0

### Minor Changes

- df31241: Resolve responsive Headless Tabs visibility and selected-item proxies from the published primary-navigation contract.

## 3.10.28

### Patch Changes

- ebb0bc7: Update dependencies: `@ankhorage/contracts`.

## 3.10.27

### Patch Changes

- 3500282: Update dependencies: `@ankhorage/contracts`.

## 3.10.26

### Patch Changes

- 978a992: Update dependencies: `@ankhorage/contracts`.

## 3.10.25

### Patch Changes

- 44750cc: Update dependencies: `@ankhorage/contracts`.

## 3.10.24

### Patch Changes

- 26389d0: Update dependencies: `@ankhorage/contracts`.

## 3.10.23

### Patch Changes

- bbc8de3: Update dependencies: `@ankhorage/contracts`.

## 3.10.22

### Patch Changes

- 95bcee4: Update dependencies: `@ankhorage/contracts`.

## 3.10.21

### Patch Changes

- b4e64fa: Update dependencies: `@ankhorage/contracts`.

## 3.10.20

### Patch Changes

- 4e141d8: Update dependencies: `@ankhorage/contracts`.

## 3.10.19

### Patch Changes

- 92d1fc4: Update dependencies: `@ankhorage/contracts`.

## 3.10.18

### Patch Changes

- 0828360: Fix generated responsive Headless Tabs layouts to use canonical JSX property ordering.

## 3.10.17

### Patch Changes

- ecd1d81: Update dependencies: `@ankhorage/contracts`.

## 3.10.16

### Patch Changes

- e33f920: Format generated Headless Tabs appearance layouts and order branded resolver props canonically.

## 3.10.15

### Patch Changes

- d5009ea: Update dependencies: `@ankhorage/contracts`.
- 579450f: Update dependencies: `@ankhorage/contracts`.

## 3.10.14

### Patch Changes

- 5f32af6: Update dependencies: `@ankhorage/contracts`.

## 3.10.13

### Patch Changes

- 4ac08e2: Resolve the root entry through pathless navigator groups: when the root initial route is a pathless group whose nested initial route owns the public root `/`, generation materializes that route as the group's `index` module without a self-redirect, and validation and generation resolve the same entry. Nested public paths other than `/` redirect from the root index, and competing index routes are rejected.

## 3.10.12

### Patch Changes

- 2d68b44: Update dependencies: `@ankhorage/contracts`.

## 3.10.11

### Patch Changes

- c983d30: Update dependencies: `@ankhorage/contracts`.

## 3.10.10

### Patch Changes

- cd7f707: Update dependencies: `@ankhorage/contracts`.

## 3.10.9

### Patch Changes

- 1fcdcd8: Update dependencies: `@ankhorage/contracts`.

## 3.10.8

### Patch Changes

- f0e442e: Update dependencies: `@ankhorage/contracts`.

## 3.10.7

### Patch Changes

- 13d75dd: Update dependencies: `@ankhorage/contracts`.

## 3.10.6

### Patch Changes

- 6aa1e32: Update dependencies: `@ankhorage/contracts`.

## 3.10.5

### Patch Changes

- f9d827a: Update dependencies: `@ankhorage/contracts`.

## 3.10.4

### Patch Changes

- 74b5330: Update dependencies: `@ankhorage/contracts`.

## 3.10.3

### Patch Changes

- 0ea8894: Update dependencies: `@ankhorage/contracts`.

## 3.10.2

### Patch Changes

- 5c5b5ad: Update dependencies: `@ankhorage/paradox`, `@ankhorage/utility`.
- e701e33: Update dependencies: `@ankhorage/contracts`.

## 3.10.1

### Patch Changes

- e4c5af6: Update dependencies: `@ankhorage/contracts`.

## 3.10.0

### Minor Changes

- 3cb3537: Expose Navigator-owned sidebar collapse state and a toggle request callback to custom headless tabs presentations.

## 3.9.15

### Patch Changes

- 8556dc5: Update dependencies: `@ankhorage/contracts`.

## 3.9.14

### Patch Changes

- d1c88c6: Update dependencies: `@ankhorage/utility`.

## 3.9.13

### Patch Changes

- 7390855: Update dependencies: `@ankhorage/contracts`.

## 3.9.12

### Patch Changes

- c4880c8: Update dependencies: `@ankhorage/contracts`.

## 3.9.11

### Patch Changes

- 4c3a16e: Update dependencies: `expo-router`, `expo`, `react-native-pager-view`.

## 3.9.10

### Patch Changes

- a8a7435: Prepare Navigator peer and development dependencies for Expo SDK 58 and React Native 0.88.

## 3.9.9

### Patch Changes

- 77a40c2: Update dependencies: `@ankhorage/contracts`.

## 3.9.8

### Patch Changes

- 97a0a82: Render route icons in the built-in Headless Tabs presentations. Named icons use the supported vector-icon families and resolved media sources render as images, tinted with the active theme foreground.

## 3.9.7

### Patch Changes

- bce942f: Generate themed responsive Headless Tabs from the released Contracts appearance lifecycle.

## 3.9.6

### Patch Changes

- 27bae39: Update dependencies: `@ankhorage/contracts`.

## 3.9.5

### Patch Changes

- 3af7d76: Update dependencies: `@ankhorage/contracts`.

## 3.9.4

### Patch Changes

- 09004bc: Update dependencies: `@ankhorage/contracts`.

## 3.9.3

### Patch Changes

- c89cfca: Update dependencies: `@ankhorage/contracts`.

## 3.9.2

### Patch Changes

- 546fe2d: Update dependencies: `@ankhorage/contracts`.

## 3.9.1

### Patch Changes

- bae86aa: Preserve package-before-application import grouping in generated layouts with root wrappers.

## 3.9.0

### Minor Changes

- 9f21510: Publish the `navigator.route` generated-app route context as a reactive binding source.

## 3.8.3

### Patch Changes

- 4cd2ed8: Update dependencies: `@ankhorage/contracts`.

## 3.8.2

### Patch Changes

- 800e9a5: Update dependencies: `@ankhorage/contracts`.

## 3.8.1

### Patch Changes

- 8483df0: Update dependencies: `@ankhorage/contracts`.

## 3.8.0

### Minor Changes

- 8786916: Expose an independent embedded navigation host for manifest-driven applications.

## 3.7.5

### Patch Changes

- 831d183: Update dependencies: `@ankhorage/contracts`.

## 3.7.4

### Patch Changes

- c2656f3: Resolve media-backed Headless Tabs icons through the consumer-provided generation binding.

## 3.7.3

### Patch Changes

- 9aad649: Update dependencies: `@ankhorage/contracts`.

## 3.7.2

### Patch Changes

- 7c7171b: Emit formatter-compliant generated root layouts when a runtime wrapper is configured.

## 3.7.1

### Patch Changes

- 8645f00: Generate a configured root public path as the matching Expo Router index screen instead of a self redirect.

## 3.7.0

### Minor Changes

- 9cdcb2a: Add opt-in generated Expo Router root redirects and validated root layout wrappers.

### Patch Changes

- 9725b97: Update dependencies: `@ankhorage/contracts`.
- 373077f: Update dependencies: `@ankhorage/contracts`.

## 3.6.7

### Patch Changes

- eadc2fb: Update dependencies: `@ankhorage/contracts`, `@ankhorage/utility`.

## 3.6.6

### Patch Changes

- 762279b: Update dependencies: `@ankhorage/contracts`.

## 3.6.5

### Patch Changes

- 0aaf57e: Update dependencies: `@ankhorage/contracts`.

## 3.6.4

### Patch Changes

- c985f2a: Update dependencies: `@ankhorage/contracts`.

## 3.6.3

### Patch Changes

- c0c7b38: Update dependencies: `@ankhorage/contracts`.

## 3.6.2

### Patch Changes

- aef7eb6: Update dependencies: `@ankhorage/contracts`.
- 4d040de: Synchronize managed release workflows with @ankhorage/devtools 2.10.11.

## 3.6.1

### Patch Changes

- d37bde5: Fix Node.js ESM resolution for packed public entrypoints.

## 3.6.0

### Minor Changes

- a173085: Separate Navigator's headless navigation runtime from Surface and expose presentation inputs for application-owned navigation chrome.

## 3.5.23

### Patch Changes

- f2e2a6e: Add canonical authored repository metadata for organization-wide tooling and documentation consumers.
- f4a5108: Update dependencies: `@ankhorage/contracts`.
- afe3a4f: Update dependencies: `@ankhorage/contracts`.
- fdf5dd0: Update dependencies: `@ankhorage/capability`, `@ankhorage/utility`.
- cb2ed4c: Update dependencies: `@ankhorage/contracts`.
- f35e5e3: Update dependencies: `@ankhorage/contracts`.

## 3.5.22

### Patch Changes

- fee4ad8: Update dependencies: `@ankhorage/contracts`.

## 3.5.21

### Patch Changes

- 927dabb: Update dependencies: `@ankhorage/contracts`.

## 3.5.20

### Patch Changes

- 4c0c8f0: Update dependencies: `@ankhorage/contracts`.

## 3.5.19

### Patch Changes

- 24b5a5e: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.5.18

### Patch Changes

- fdf26ae: Update dependencies: `@ankhorage/contracts`.

## 3.5.17

### Patch Changes

- d89eb9f: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.5.16

### Patch Changes

- 23fb69d: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.5.15

### Patch Changes

- 4ddb333: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.5.14

### Patch Changes

- 5b3cb73: Update dependencies: `@ankhorage/contracts`.

## 3.5.13

### Patch Changes

- 6ed458b: Update dependencies: `@ankhorage/contracts`.

## 3.5.12

### Patch Changes

- 1a8a339: Generate Expo Router module paths independently from semantic route names and public URLs.

## 3.5.11

### Patch Changes

- 6c1170e: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.5.10

### Patch Changes

- ed5c5e5: Update dependencies: `@ankhorage/utility`.

## 3.5.9

### Patch Changes

- 3f9db3b: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.5.8

### Patch Changes

- 4d0d6fa: Align the React and React DOM peer contract with the Expo SDK 57 platform baseline.

## 3.5.7

### Patch Changes

- 24afef3: Emit Headless Tabs layouts with consumer-stable imports and formatting.

## 3.5.6

### Patch Changes

- e1bd8e2: Update dependencies: `@react-native-vector-icons/fontawesome5`, `@react-native-vector-icons/fontawesome6`, `@react-native-vector-icons/fontawesome`, `@react-native-vector-icons/ionicons`, `@react-native-vector-icons/material-design-icons`.

## 3.5.5

### Patch Changes

- a2716dd: Update dependencies: `@ankhorage/capability`.

## 3.5.4

### Patch Changes

- ca0c760: Update dependencies: `@playwright/test`, `@react-native-vector-icons/fontawesome5`, `@react-native-vector-icons/fontawesome6`, `@react-native-vector-icons/fontawesome`, `@react-native-vector-icons/ionicons`, `@react-native-vector-icons/material-design-icons`, `@types/node`, `react-dom`, `react-native-gesture-handler`, `react-native-pager-view`, `react-native-tab-view`, `react-native-web`, `react`.

## 3.5.3

### Patch Changes

- fa0dd22: Migrate capability validation to the standalone capability toolkit.

## 3.5.2

### Patch Changes

- 08ff052: Update dependencies: `@ankhorage/contracts`.

## 3.5.1

### Patch Changes

- 91eaf20: Update dependencies: `@ankhorage/contracts`.

## 3.5.0

### Minor Changes

- b01c786: Publish the canonical `navigator.navigate` runtime capability with its portable route and params input schema.

## 3.4.0

### Minor Changes

- c4f7a5b: Migrate package, provider, and command metadata to canonical `Capability` descriptors.

### Patch Changes

- c622923: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.
- b747d5e: Update dependencies: `react-native-safe-area-context`.
- 59b5548: Update dependencies: `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.72

### Patch Changes

- 524e485: Update Renovate-managed workflows.

## 3.3.71

### Patch Changes

- 47e576c: Update dependencies: `@react-native-vector-icons/fontawesome5`, `@react-native-vector-icons/fontawesome6`, `@react-native-vector-icons/ionicons`, `@react-native-vector-icons/material-design-icons`, `@types/node`, `@types/react`, `expo-router`, `expo`, `react-dom`, `react-native-pager-view`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-tab-view`, `react-native-worklets`, `react`.

## 3.3.70

### Patch Changes

- da19d28: Update dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 3.3.69

### Patch Changes

- 7f4fc70: Update Renovate-managed workflows.

## 3.3.68

### Patch Changes

- 2894d1a: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.67

### Patch Changes

- 88129a7: Update Renovate-managed workflows.

## 3.3.66

### Patch Changes

- 027063f: Update Renovate-managed workflows.
- 6dc0ce6: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.65

### Patch Changes

- cd4f0e1: Update Renovate-managed workflows.

## 3.3.64

### Patch Changes

- 5da3941: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.63

### Patch Changes

- e8b5b7e: Update Renovate-managed workflows.

## 3.3.62

### Patch Changes

- e436d6e: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.61

### Patch Changes

- 770bfa1: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.60

### Patch Changes

- a128439: Update Renovate-managed workflows.

## 3.3.59

### Patch Changes

- 885f997: Update Renovate-managed workflows.
- ea5c836: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.58

### Patch Changes

- 139e2fb: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.57

### Patch Changes

- 64b7f63: Update Renovate-managed workflows.

## 3.3.56

### Patch Changes

- 7fb564f: Update Renovate-managed workflows.
- 3842f81: Update dependencies: `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.55

### Patch Changes

- abcac06: Update Renovate-managed workflows.
- c83187a: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.54

### Patch Changes

- a8ab464: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.53

### Patch Changes

- 68cd82c: Update Renovate-managed workflows.

## 3.3.52

### Patch Changes

- b3d7658: Update Renovate-managed workflows.

## 3.3.51

### Patch Changes

- 8e5bbfb: Update Renovate-managed workflows.

## 3.3.50

### Patch Changes

- b2e4ce3: Update Renovate-managed workflows.
- dec1cea: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.49

### Patch Changes

- 52e64c9: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.48

### Patch Changes

- af03d66: Update Renovate-managed workflows.

## 3.3.47

### Patch Changes

- 0f620d4: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.46

### Patch Changes

- 6332d7a: Update Renovate-managed workflows.

## 3.3.45

### Patch Changes

- c325c13: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.44

### Patch Changes

- 43a750d: Update Renovate-managed workflows.

## 3.3.43

### Patch Changes

- aa7878b: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.42

### Patch Changes

- fd2c8f4: Update Renovate-managed workflows.
- cb2cb94: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.41

### Patch Changes

- 6dd757b: Update Renovate-managed workflows.

## 3.3.40

### Patch Changes

- 07c429d: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.39

### Patch Changes

- ce5a457: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.38

### Patch Changes

- 45b4f70: Update Renovate-managed workflows.

## 3.3.37

### Patch Changes

- dff9959: Update Renovate-managed workflows.
- 39423b2: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.36

### Patch Changes

- feefa0a: Update Renovate-managed workflows.

## 3.3.35

### Patch Changes

- 0202520: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.34

### Patch Changes

- 0456124: Update Renovate-managed workflows.

## 3.3.33

### Patch Changes

- cbcacbb: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.
- e392d66: Update Renovate-managed workflows.

## 3.3.32

### Patch Changes

- a204f25: Update Renovate-managed workflows.

## 3.3.31

### Patch Changes

- 1c95c02: Update Renovate-managed workflows.

## 3.3.30

### Patch Changes

- 9fb6ec4: Update Renovate-managed workflows.

## 3.3.29

### Patch Changes

- baebf83: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.28

### Patch Changes

- 076a82c: Update Renovate-managed workflows.
- ae1955f: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.27

### Patch Changes

- 1daddbe: Update Renovate-managed workflows.
- 992f715: Update dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.26

### Patch Changes

- 77192fb: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.25

### Patch Changes

- be2e30a: Update Renovate-managed workflows.

## 3.3.24

### Patch Changes

- 7e8926a: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.3.23

### Patch Changes

- 17b56ea: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.22

### Patch Changes

- d6c0db9: Update Renovate-managed workflows.

## 3.3.21

### Patch Changes

- 71e768f: Update Renovate-managed workflows.

## 3.3.20

### Patch Changes

- c039867: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.19

### Patch Changes

- 1a65157: Update Renovate-managed workflows.

## 3.3.18

### Patch Changes

- 9142eb8: Update dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.17

### Patch Changes

- 9941eac: Update Renovate-managed workflows.

## 3.3.16

### Patch Changes

- c3f627c: Update Renovate-managed workflows.

## 3.3.15

### Patch Changes

- 1874118: Keep repository-only Renovate configuration out of published documentation.
- f7a3aba: Update Ankhorage dependencies: `@ankhorage/paradox`, `@ankhorage/utility`.
- 71aec34: Update dependencies from Renovate pull request #149.
- ea4a44e: Update dependencies from Renovate pull request #155.
- 1e2e2af: Update dependencies from Renovate pull request #157.
- ab54668: Update dependencies from Renovate pull request #158.
- b5311c0: Update dependencies from Renovate pull request #160.
- 30329ae: Update Ankhorage dependencies: `@ankhorage/paradox`, `@ankhorage/utility`.
- 89a2c1d: Update dependencies from Renovate pull request #163.
- 831e893: Update the development toolchain to `@ankhorage/devtools` v2.

## 3.3.14

### Patch Changes

- a93cc10: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.13

### Patch Changes

- 880a544: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.12

### Patch Changes

- e8e43af: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/surface`, `@ankhorage/utility`.

## 3.3.11

### Patch Changes

- 5df4e7f: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.3.10

### Patch Changes

- 69b498f: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.9

### Patch Changes

- 91e627b: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.8

### Patch Changes

- 5cc615d: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/surface`.

## 3.3.7

### Patch Changes

- c94fb4c: Update Ankhorage dependencies: `@ankhorage/utility`.

## 3.3.6

### Patch Changes

- d7a3bac: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.5

### Patch Changes

- cb56e23: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 3.3.4

### Patch Changes

- 4ccc15b: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.3

### Patch Changes

- 32c673d: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 3.3.2

### Patch Changes

- e0096fa: Update Ankhorage dependencies: `@ankhorage/surface`.

## 3.3.1

### Patch Changes

- 58514d1: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/utility`.

## 3.3.0

### Minor Changes

- 9593f62: Add a Navigator-owned responsive workspace layout and generator for independently owned route trees, including contextual destinations, active ancestors, and an external return destination.

## 3.2.7

### Patch Changes

- 0fe2607: Update Ankhorage dependencies: `@ankhorage/paradox`, `@ankhorage/utility`.

## 3.2.6

### Patch Changes

- c81ebce: Use the current Surface View primitive for headless tab layout so generated apps do not render an undefined layout component.

## 3.2.5

### Patch Changes

- bafc773: Render responsive headless Tabs with deliberate 88 px rail and 280 px sidebar presentations,
  theme-backed spacing, full-width accessible route items, safe-area padding, separation, and
  vertical overflow.

## 3.2.4

### Patch Changes

- 0631b14: Bound headless tab slots to the available Navigator viewport so route-owned scroll views remain scrollable.

## 3.2.3

### Patch Changes

- 2693a73: Migrate Navigator-owned tab presentations to the Surface 4 foundation contract without restoring removed Surface navigation chrome, and keep the affected standalone examples synchronized with that dependency contract.

## 3.2.2

### Patch Changes

- fac3ba0: Update Ankhorage dependencies: `@ankhorage/utility`.

## 3.2.1

### Patch Changes

- f75005c: Keep standalone example applications and generated documentation synchronized with each published
  Navigator version, and restore example acceptance in repository-owned CI.

## 3.2.0

### Minor Changes

- 1c5e0ce: Render themed Headless Tabs surfaces, contain tab-screen overflow, hide unnamed group headers, and expose resolved Navigator header ownership.

## 3.1.0

### Minor Changes

- 04eaaa6: Add a public standalone example catalog, CLI generation and verification commands, 22 isolated root Expo apps, and catalog-derived cross-platform acceptance.

## 3.0.0

### Major Changes

- aad62a1: Add the standalone Catalog → Validate → Plan → Generate → Verify library and Ankh CLI workflow with package-owned capability metadata, structured dependency and diagnostic results, and explicit verification layers.

  Adopt the Contracts 12 Navigator taxonomy: remove Navigator-owned flows, rename the former custom Tabs implementation to headless, keep custom Tabs presentation and registered custom navigator topology distinct, and rename root-stack presets to their structural stack forms without compatibility aliases.

## 2.0.2

### Patch Changes

- a1a3549: Generate Prettier-stable multiline Native Tabs vector icons for long icon names.

## 2.0.1

### Patch Changes

- 2042acd: Emit formatter-stable Native Tabs vector icon source in generated Expo Router layouts.

## 2.0.0

### Major Changes

- 924561e: Move shared planning, generation, and extension type exports to `@ankhorage/contracts/navigator`; import those types from Contracts rather than Navigator. Keep CustomTabsLayout's implementation-only props private; derive component props with `ComponentProps<typeof CustomTabsLayout>` when needed. Group reused native-icon adapter types under `src/types/`, inline private helper types, and consume general serialization/import validation from Utility. Runtime exports and generated navigation behavior remain unchanged.

## 1.6.2

### Patch Changes

- ccf2f1a: Organize Navigator implementation by slot, stack, tabs, drawer, split-view, and custom features with explicit domain, application, and adapter ownership. Preserve the published package subpaths and symbols through named entrypoints, remove legacy source directories, and verify inward dependencies and public exports.

## 1.6.1

### Patch Changes

- 1147bbf: Update Ankhorage dependencies: `@ankhorage/surface`.

## 1.6.0

### Minor Changes

- 6f89769: Enable the Surface custom Tabs adapter on iOS and Android, including media-backed SVG route icons.

## 1.5.5

### Patch Changes

- 379f8b1: Update Ankhorage dependencies: `@ankhorage/surface`.

## 1.5.4

### Patch Changes

- 1d50715: Generate Native and custom Tabs layouts in canonical import and Prettier formatting.

## 1.5.3

### Patch Changes

- ca1fb9a: Separate package and application-alias imports in guarded generated layouts.

## 1.5.2

### Patch Changes

- cda4fdb: Emit generated Expo Router modules in the managed source format so fresh Studio applications pass lint and formatting without rewriting Navigator-owned files.

## 1.5.1

### Patch Changes

- 8fe4bf0: Hide JavaScript tab routes from primary navigation while preserving direct route access.

## 1.5.0

### Minor Changes

- fc5f4c3: Expose safe root-directory and layout-only generation options for consumers that own the Expo Router app shell.

## 1.4.0

### Minor Changes

- 146ffe1: Add immutable custom navigator registration with JSON schema validation, platform gates, and safe standard-router generation bindings.

## 1.3.0

### Minor Changes

- 567c719: Add constrained Expo Router Split View planning and generation with registered column screens, iPhone collapse metadata, and explicit Slot fallbacks.

## 1.2.0

### Minor Changes

- 8d4edc5: Add the gated Expo Router Experimental Stack adapter with strict option, version, Android mixing, predictive-back, and web-fallback diagnostics.

## 1.1.0

### Minor Changes

- 11f9f2e: Add native, JavaScript, and responsive Surface-owned headless Tabs generation.

## 1.0.0

### Major Changes

- d4026a0: Add validated, deterministic Expo Router planning and file generation for Slot, native and JavaScript Stack, and Drawer navigators.

## 0.1.1

### Patch Changes

- 7f21197: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 0.1.0

### Minor Changes

- 4439933: Establish the standalone Navigator capability around `AppNavigatorManifest`, add canonical topology preset planning, adaptive native/Web tab planning, responsive custom Web presentations, and serializable authoring metadata.

All notable changes to this package will be documented in this file by Changesets.
