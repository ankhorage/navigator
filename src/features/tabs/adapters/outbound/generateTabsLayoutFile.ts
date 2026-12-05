import type {
  HeadlessTabsAppearance,
  NavigatorGeneratedFile,
  NavigatorGenerationBindings,
  NavigatorNodePlan,
  NavigatorRoutePlan,
  NavigatorScreenModule,
} from '@ankhorage/contracts/navigator';
import { quoteJavaScriptString, serializeJavaScriptLiteral } from '@ankhorage/utility/string';
import { assertStaticImportBinding } from '@ankhorage/utility/validation';

import { resolveExpoRouterRoutePath } from '../../../routing/domain/resolveExpoRouterRoutePath.js';
import { renderHeadlessTabRoutes } from './renderHeadlessTabRoutes.js';

/*** Generate the specialized layout file for a supported tabs implementation. */
export function generateTabsLayoutFile(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile | undefined {
  if (node.type !== 'tabs') return undefined;
  if (node.tabs?.implementation === 'native') {
    return createNativeTabsFile(node, directory, bindings, rootLayoutWrapper);
  }
  if (node.tabs?.implementation === 'headless') {
    return createHeadlessTabsFile(node, directory, bindings, rootLayoutWrapper);
  }
  return undefined;
}

/*** Create the generated Native Tabs layout file and its narrow runtime imports. */
function createNativeTabsFile(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile {
  const componentName = node.adapter.exportName ?? 'NativeTabs';
  const imports = [
    `import { ${componentName} } from ${quoteJavaScriptString(node.adapter.module ?? '')};`,
  ];
  const iconFamilies = [
    ...new Set(
      node.routes.flatMap((route) =>
        route.icon === undefined ? [] : [nativeIconFamily(nativeIconProvider(route.icon))],
      ),
    ),
  ].sort();
  if (iconFamilies.length > 0) {
    imports.push(
      `import { ${iconFamilies.join(', ')} } from '@ankhorage/navigator/tabs/native-icons';`,
    );
  }
  if (rootLayoutWrapper !== undefined) {
    imports.push(createRootLayoutWrapperImport(rootLayoutWrapper));
  }
  let accessoryName: string | undefined;
  if (node.tabs?.bottomAccessoryScreenId !== undefined) {
    const binding = Reflect.get(bindings.screens, node.tabs.bottomAccessoryScreenId) as
      NavigatorScreenModule | undefined;
    if (binding === undefined) throw new Error('Missing Native Tabs bottom-accessory binding.');
    assertStaticImportBinding(binding.module, binding.exportName, 'Native Tabs bottom accessory');
    accessoryName = 'NavigatorBottomAccessory';
    imports.push(
      `import { ${binding.exportName} as ${accessoryName} } from ${quoteJavaScriptString(binding.module)};`,
    );
  }
  return {
    path: `${directory}/_layout.tsx`,
    contents: createNativeTabsContents(
      node,
      componentName,
      imports.sort().join('\n'),
      accessoryName,
      rootLayoutWrapper !== undefined,
    ),
  };
}

/*** Map a supported provider to the Navigator-owned Native Tabs family export. */
function nativeIconFamily(provider: NativeIconProvider): string {
  switch (provider) {
    case 'FontAwesome':
      return 'NativeFontAwesomeFamily';
    case 'FontAwesome5':
      return 'NativeFontAwesome5Family';
    case 'FontAwesome6':
      return 'NativeFontAwesome6Family';
    case 'Ionicons':
      return 'NativeIoniconsFamily';
    case 'MaterialDesignIcons':
      return 'NativeMaterialDesignIconsFamily';
  }
}

type NativeIconProvider =
  'FontAwesome' | 'FontAwesome5' | 'FontAwesome6' | 'Ionicons' | 'MaterialDesignIcons';

/*** Resolve and validate the native vector-icon provider for one planned route icon. */
function nativeIconProvider(icon: NavigatorRoutePlan['icon']): NativeIconProvider {
  if (icon === undefined || 'source' in icon) {
    throw new Error('Native Tabs require a supported named icon.');
  }
  const provider = icon.provider ?? 'Ionicons';
  switch (provider) {
    case 'FontAwesome':
    case 'FontAwesome5':
    case 'FontAwesome6':
    case 'Ionicons':
    case 'MaterialDesignIcons':
      return provider;
    default:
      throw new Error(`Native Tabs icon provider ${JSON.stringify(provider)} is unsupported.`);
  }
}

/*** Render a complete Native Tabs layout module from one validated node plan. */
function createNativeTabsContents(
  node: NavigatorNodePlan,
  componentName: string,
  imports: string,
  accessoryName: string | undefined,
  hasRootLayoutWrapper: boolean,
): string {
  const initialRouteName = resolveNavigatorInitialRouteName(node);
  const initialRoute =
    initialRouteName === undefined
      ? ''
      : `\n\nexport const unstable_settings = { initialRouteName: ${quoteJavaScriptString(initialRouteName)} };`;
  const minimize =
    node.tabs?.minimizeBehavior === undefined
      ? ''
      : ` minimizeBehavior=${JSON.stringify(node.tabs.minimizeBehavior)}`;
  const triggers = node.routes
    .map((route) => {
      const label = route.label ?? route.name;
      const icon =
        route.icon === undefined
          ? ''
          : `\n        <${componentName}.Trigger.Icon
${nativeIconSource(
  componentName,
  nativeIconFamily(nativeIconProvider(route.icon)),
  nativeIconName(route.icon),
)}
        />`;
      return `      <${componentName}.Trigger name=${JSON.stringify(resolveExpoRouterRoutePath(route))}>\n        <${componentName}.Trigger.Label>{${quoteJavaScriptString(label)}}</${componentName}.Trigger.Label>${icon}\n      </${componentName}.Trigger>`;
    })
    .join('\n');
  const accessory =
    accessoryName === undefined
      ? ''
      : `\n      <${componentName}.BottomAccessory>\n        <${accessoryName} />\n      </${componentName}.BottomAccessory>`;
  const tabs = `<${componentName}${minimize}>\n${triggers}${accessory}\n    </${componentName}>`;
  const content = hasRootLayoutWrapper
    ? `<NavigatorRootLayoutWrapper>\n      ${tabs}\n    </NavigatorRootLayoutWrapper>`
    : tabs;
  return `${imports}${initialRoute}\n\nexport default function NavigatorLayout() {\n  return (\n    ${content}\n  );\n}\n`;
}

/*** Render a Native Tabs vector icon source within the canonical generated-code print width. */
function nativeIconSource(componentName: string, family: string, name: string): string {
  const vectorIcon = `<${componentName}.Trigger.VectorIcon family={${family}} name=${JSON.stringify(name)} />`;
  const inlineSource = `          src={${vectorIcon}}`;
  if (inlineSource.length <= 100) return inlineSource;
  return `          src={
            <${componentName}.Trigger.VectorIcon
              family={${family}}
              name=${JSON.stringify(name)}
            />
          }`;
}

/*** Read the required native vector-icon name from one planned route icon. */
function nativeIconName(icon: NavigatorRoutePlan['icon']): string {
  if (icon === undefined || 'source' in icon) {
    throw new Error('Native Tabs require a supported named icon.');
  }
  return icon.name;
}

/*** Create the generated cross-platform headless-tabs layout and registered integration imports. */
function createHeadlessTabsFile(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile {
  const { tabs } = node;
  if (tabs?.presentations === undefined) {
    throw new Error('Headless Tabs planning did not preserve responsive presentations.');
  }
  const imports: GeneratedImport[] = [...HEADLESS_TABS_IMPORTS];
  if (rootLayoutWrapper !== undefined) {
    imports.push({
      module: rootLayoutWrapper.module,
      statement: createRootLayoutWrapperImport(rootLayoutWrapper),
    });
  }
  let customPresentation = '';
  if (tabs.customPresentationId !== undefined) {
    const binding = Reflect.get(bindings.tabPresentations ?? {}, tabs.customPresentationId) as
      NavigatorScreenModule | undefined;
    if (binding === undefined) throw new Error('Missing registered custom Tabs presentation.');
    assertStaticImportBinding(binding.module, binding.exportName, 'Custom Tabs presentation');
    customPresentation = ' customPresentation={NavigatorCustomTabsPresentation}';
    imports.push(
      createGeneratedImport(binding.module, binding.exportName, 'NavigatorCustomTabsPresentation'),
    );
  }
  const iconSourceResolverImport = createHeadlessIconSourceResolverImport(node.routes, bindings);
  if (iconSourceResolverImport !== undefined) imports.push(iconSourceResolverImport);
  const appearanceBindings = createHeadlessAppearanceBindings(tabs.appearance, bindings);
  imports.push(...appearanceBindings.imports);
  const initialRouteName = resolveNavigatorInitialRouteName(node);
  const initialRoute =
    initialRouteName === undefined ? '' : ` initialRouteName=${JSON.stringify(initialRouteName)}`;
  const routeSource = renderHeadlessTabRoutes(
    node.routes,
    iconSourceResolverImport === undefined ? undefined : 'NavigatorIconSourceResolver',
  );
  const component = createHeadlessTabsComponent(
    appearanceBindings.properties,
    customPresentation,
    initialRoute,
  );
  return {
    path: `${directory}/_layout.tsx`,
    contents: `${sortGeneratedImports(imports)}\n\nconst routes = ${routeSource} as const;\nconst presentations = ${serializeJavaScriptLiteral(tabs.presentations)} as const;${appearanceBindings.source}\n\nexport default function NavigatorLayout() {\n${renderHeadlessTabsReturn(component, rootLayoutWrapper !== undefined)}\n}\n`,
  };
}

/*** Bind the consumer-owned semantic resolvers required by an authored Tabs appearance. */
function createHeadlessAppearanceBindings(
  appearance: HeadlessTabsAppearance | undefined,
  bindings: NavigatorGenerationBindings,
): HeadlessAppearanceBindings {
  if (appearance === undefined) return { imports: [], properties: [], source: '' };
  const { themeRoleResolver } = bindings;
  if (themeRoleResolver === undefined) {
    throw new Error('Headless Tabs appearance requires a theme-role resolver binding.');
  }
  assertStaticImportBinding(
    themeRoleResolver.module,
    themeRoleResolver.exportName,
    'theme-role resolver',
  );
  const imports = [
    createGeneratedImport(
      themeRoleResolver.module,
      themeRoleResolver.exportName,
      'NavigatorThemeRoleResolver',
    ),
  ];
  const properties = ['appearance={appearance}', 'themeRoleResolver={NavigatorThemeRoleResolver}'];
  if (appearance.branding === undefined) {
    return {
      imports,
      properties,
      source: `\nconst appearance = ${serializeJavaScriptLiteral(appearance)} as const;`,
    };
  }
  const { brandingMediaResolver } = bindings;
  if (brandingMediaResolver === undefined) {
    throw new Error('Headless Tabs branding requires a branding-media resolver binding.');
  }
  assertStaticImportBinding(
    brandingMediaResolver.module,
    brandingMediaResolver.exportName,
    'branding-media resolver',
  );
  return {
    imports: [
      ...imports,
      createGeneratedImport(
        brandingMediaResolver.module,
        brandingMediaResolver.exportName,
        'NavigatorBrandingMediaResolver',
      ),
    ],
    properties: [...properties, 'brandingMediaResolver={NavigatorBrandingMediaResolver}'],
    source: `\nconst appearance = ${serializeJavaScriptLiteral(appearance)} as const;`,
  };
}

type HeadlessAppearanceBindings = Readonly<{
  imports: readonly GeneratedImport[];
  properties: readonly string[];
  source: string;
}>;

/*** Create a generated resolver import only for Headless Tabs media-backed icons. */
function createHeadlessIconSourceResolverImport(
  routes: readonly NavigatorRoutePlan[],
  bindings: NavigatorGenerationBindings,
): GeneratedImport | undefined {
  if (!routes.some((route) => hasMediaIconSource(route.icon))) return undefined;
  const resolver = bindings.iconSourceResolver;
  if (resolver === undefined) return undefined;
  assertStaticImportBinding(resolver.module, resolver.exportName, 'Headless Tabs icon source');
  return createGeneratedImport(resolver.module, resolver.exportName, 'NavigatorIconSourceResolver');
}

/*** Detect whether a Headless Tabs layout has authored media icons to resolve. */
function hasMediaIconSource(icon: unknown): icon is { readonly source: unknown } {
  return typeof icon === 'object' && icon !== null && 'source' in icon;
}

/*** Map semantic initial-route identity to the generated Expo Router module registration. */
function resolveNavigatorInitialRouteName(node: NavigatorNodePlan): string | undefined {
  if (node.initialRouteName === undefined) return undefined;
  const route = node.routes.find(({ name }) => name === node.initialRouteName);
  if (route === undefined)
    throw new Error(`Missing initial route ${JSON.stringify(node.initialRouteName)}.`);
  return resolveExpoRouterRoutePath(route);
}

type GeneratedImport = Readonly<{ module: string; statement: string }>;

/*** Render the validated root-only provider import consistently across specialized layouts. */
function createRootLayoutWrapperImport(rootLayoutWrapper: NavigatorScreenModule): string {
  return `import { ${rootLayoutWrapper.exportName} as NavigatorRootLayoutWrapper } from ${quoteJavaScriptString(rootLayoutWrapper.module)};`;
}

const HEADLESS_TABS_IMPORTS: readonly GeneratedImport[] = [
  {
    module: '@ankhorage/navigator/tabs',
    statement: "import { HeadlessTabsLayout } from '@ankhorage/navigator/tabs';",
  },
];

/*** Create one generated named import with its source available for canonical ordering. */
function createGeneratedImport(
  module: string,
  exportName: string,
  localName: string,
): GeneratedImport {
  return {
    module,
    statement: `import { ${exportName} as ${localName} } from ${quoteJavaScriptString(module)};`,
  };
}

/*** Sort generated imports with package imports before absolute application imports. */
function sortGeneratedImports(imports: readonly GeneratedImport[]): string {
  const sorted = [...imports].sort((left, right) =>
    generatedImportSortKey(left.module).localeCompare(generatedImportSortKey(right.module)),
  );
  return sorted
    .map(
      ({ statement, module }, index) =>
        `${index > 0 && generatedImportGroup(module) !== generatedImportGroup(sorted[index - 1]?.module ?? '') ? '\n' : ''}${statement}`,
    )
    .join('\n');
}

/*** Create the simple-import-sort-compatible ordering key for one generated module source. */
function generatedImportSortKey(module: string): string {
  return `${generatedImportGroup(module)}${module}`;
}

/*** Resolve the simple-import-sort group for one generated module source. */
function generatedImportGroup(module: string): string {
  return /^@?\w/u.test(module) ? '0' : '1';
}

/*** Create one generated Headless Tabs runtime component without presentation dependencies. */
function createHeadlessTabsComponent(
  appearanceProperties: readonly string[],
  customPresentation: string,
  initialRoute: string,
): string {
  return renderHeadlessTabsLayout(appearanceProperties, customPresentation, initialRoute);
}

/*** Render the Headless Tabs runtime component without requiring a consumer formatter pass. */
function renderHeadlessTabsLayout(
  appearanceProperties: readonly string[],
  customPresentation: string,
  initialRoute: string,
): string {
  const properties = [
    ...appearanceProperties,
    customPresentation.trim(),
    initialRoute.trim(),
    'presentations={presentations}',
    'routes={routes}',
  ].filter((property) => property !== '');
  const inline = `<HeadlessTabsLayout ${properties.join(' ')} />`;
  if (inline.length <= 100) return inline;
  return `<HeadlessTabsLayout\n${properties.map((property) => `      ${property}`).join('\n')}\n    />`;
}

/*** Render the Headless Tabs return statement without exceeding the canonical print width. */
function renderHeadlessTabsReturn(component: string, hasRootLayoutWrapper: boolean): string {
  const content = hasRootLayoutWrapper
    ? `<NavigatorRootLayoutWrapper>\n      ${component}\n    </NavigatorRootLayoutWrapper>`
    : component;
  const directReturn = `  return ${content};`;
  return directReturn.length <= 100 ? directReturn : `  return (\n    ${content}\n  );`;
}
