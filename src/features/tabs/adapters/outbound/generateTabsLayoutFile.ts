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

import { renderNavigatorLayoutAnchor } from '../../../routing/adapters/outbound/renderNavigatorLayoutAnchor.js';

import { generateNativeTabsLayoutFile } from './generateNativeTabsLayoutFile.js';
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
    return generateNativeTabsLayoutFile(node, directory, bindings, rootLayoutWrapper);
  }
  if (node.tabs?.implementation === 'headless') {
    return createHeadlessTabsFile(node, directory, bindings, rootLayoutWrapper);
  }
  return undefined;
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
  const anchor = renderNavigatorLayoutAnchor(node);
  const routeSource = renderHeadlessTabRoutes(
    node.routes,
    iconSourceResolverImport === undefined ? undefined : 'NavigatorIconSourceResolver',
  );
  const component = createHeadlessTabsComponent(appearanceBindings.properties, customPresentation);
  return {
    path: `${directory}/_layout.tsx`,
    contents: `${sortGeneratedImports(imports)}${anchor}\n\nconst routes = ${routeSource} as const;\nconst presentations = ${serializeJavaScriptLiteral(tabs.presentations)} as const;${appearanceBindings.source}\n\nexport default function NavigatorLayout() {\n${renderHeadlessTabsReturn(component, rootLayoutWrapper !== undefined)}\n}\n`,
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
  if (appearance.branding === undefined && appearance.sidebarBackground === undefined) {
    return {
      imports,
      properties,
      source: renderHeadlessTabsAppearanceSource(appearance),
    };
  }
  return createHeadlessBrandingAppearanceBindings(appearance, bindings, imports);
}

/*** Add the consumer media resolver required by authored Headless Tabs navigation artwork. */
function createHeadlessBrandingAppearanceBindings(
  appearance: HeadlessTabsAppearance,
  bindings: NavigatorGenerationBindings,
  imports: readonly GeneratedImport[],
): HeadlessAppearanceBindings {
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
    properties: [
      'appearance={appearance}',
      'brandingMediaResolver={NavigatorBrandingMediaResolver}',
      'themeRoleResolver={NavigatorThemeRoleResolver}',
    ],
    source: renderHeadlessTabsAppearanceSource(appearance),
  };
}

/*** Render the fixed Headless Tabs appearance contract within the generated source print width. */
function renderHeadlessTabsAppearanceSource(appearance: HeadlessTabsAppearance): string {
  const branding =
    appearance.branding === undefined
      ? ''
      : `  branding: ${serializeJavaScriptLiteral(appearance.branding)},\n`;
  const sidebarBackground =
    appearance.sidebarBackground === undefined
      ? ''
      : `  sidebarBackground: ${serializeJavaScriptLiteral(appearance.sidebarBackground)},\n`;
  return `\nconst appearance = {
  background: ${serializeJavaScriptLiteral(appearance.background)},
  foreground: ${serializeJavaScriptLiteral(appearance.foreground)},
  divider: ${serializeJavaScriptLiteral(appearance.divider)},
${branding}${sidebarBackground}  interaction: {
    selected: ${serializeJavaScriptLiteral(appearance.interaction.selected)},
    hover: ${serializeJavaScriptLiteral(appearance.interaction.hover)},
    pressed: ${serializeJavaScriptLiteral(appearance.interaction.pressed)},
    disabled: ${serializeJavaScriptLiteral(appearance.interaction.disabled)},
    focus: ${serializeJavaScriptLiteral(appearance.interaction.focus)},
  },
} as const;`;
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
): string {
  return renderHeadlessTabsLayout(appearanceProperties, customPresentation);
}

/*** Render the Headless Tabs runtime component without requiring a consumer formatter pass. */
function renderHeadlessTabsLayout(
  appearanceProperties: readonly string[],
  customPresentation: string,
): string {
  const properties = [
    ...appearanceProperties,
    customPresentation.trim(),
    'presentations={presentations}',
    'routes={routes}',
  ]
    .filter((property) => property !== '')
    .sort();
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
