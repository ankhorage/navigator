import type {
  NavigatorGeneratedFile,
  NavigatorGenerationBindings,
  NavigatorNodePlan,
  NavigatorRoutePlan,
  NavigatorScreenModule,
} from '@ankhorage/contracts/navigator';
import { quoteJavaScriptString } from '@ankhorage/utility/string';
import { assertStaticImportBinding } from '@ankhorage/utility/validation';

import { resolveExpoRouterRoutePath } from '../../../routing/domain/resolveExpoRouterRoutePath.js';

/*** Generate the specialized Native Tabs layout file from one planned tabs node. */
export function generateNativeTabsLayoutFile(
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
  if (iconFamilies.length > 0)
    imports.push(
      `import { ${iconFamilies.join(', ')} } from '@ankhorage/navigator/tabs/native-icons';`,
    );
  if (rootLayoutWrapper !== undefined)
    imports.push(createRootLayoutWrapperImport(rootLayoutWrapper));
  const accessoryName = resolveBottomAccessoryName(node, bindings, imports);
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

/*** Add the optional Native Tabs bottom accessory import and return its generated local name. */
function resolveBottomAccessoryName(
  node: NavigatorNodePlan,
  bindings: NavigatorGenerationBindings,
  imports: string[],
): string | undefined {
  if (node.tabs?.bottomAccessoryScreenId === undefined) return undefined;
  const binding = Reflect.get(bindings.screens, node.tabs.bottomAccessoryScreenId) as
    NavigatorScreenModule | undefined;
  if (binding === undefined) throw new Error('Missing Native Tabs bottom-accessory binding.');
  assertStaticImportBinding(binding.module, binding.exportName, 'Native Tabs bottom accessory');
  const accessoryName = 'NavigatorBottomAccessory';
  imports.push(
    `import { ${binding.exportName} as ${accessoryName} } from ${quoteJavaScriptString(binding.module)};`,
  );
  return accessoryName;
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
    .map((route) => createNativeTabTrigger(componentName, route))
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

/*** Render one planned Native Tabs trigger with its optional vector icon. */
function createNativeTabTrigger(componentName: string, route: NavigatorRoutePlan): string {
  const label = route.label ?? route.name;
  const icon =
    route.icon === undefined
      ? ''
      : `\n        <${componentName}.Trigger.Icon\n${nativeIconSource(componentName, nativeIconFamily(nativeIconProvider(route.icon)), nativeIconName(route.icon))}\n        />`;
  return `      <${componentName}.Trigger name=${JSON.stringify(resolveExpoRouterRoutePath(route))}>\n        <${componentName}.Trigger.Label>{${quoteJavaScriptString(label)}}</${componentName}.Trigger.Label>${icon}\n      </${componentName}.Trigger>`;
}

/*** Map a supported provider to the Navigator-owned Native Tabs family export. */
function nativeIconFamily(provider: NativeIconProvider): string {
  return `Native${provider}Family`;
}

type NativeIconProvider =
  'FontAwesome' | 'FontAwesome5' | 'FontAwesome6' | 'Ionicons' | 'MaterialDesignIcons';

/*** Resolve and validate the native vector-icon provider for one planned route icon. */
function nativeIconProvider(icon: NavigatorRoutePlan['icon']): NativeIconProvider {
  if (icon === undefined || 'source' in icon)
    throw new Error('Native Tabs require a supported named icon.');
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

/*** Render a Native Tabs vector icon source within the canonical generated-code print width. */
function nativeIconSource(componentName: string, family: string, name: string): string {
  const vectorIcon = `<${componentName}.Trigger.VectorIcon family={${family}} name=${JSON.stringify(name)} />`;
  const inlineSource = `          src={${vectorIcon}}`;
  if (inlineSource.length <= 100) return inlineSource;
  return `          src={\n            <${componentName}.Trigger.VectorIcon\n              family={${family}}\n              name=${JSON.stringify(name)}\n            />\n          }`;
}

/*** Read the required native vector-icon name from one planned route icon. */
function nativeIconName(icon: NavigatorRoutePlan['icon']): string {
  if (icon === undefined || 'source' in icon)
    throw new Error('Native Tabs require a supported named icon.');
  return icon.name;
}

/*** Map semantic initial-route identity to the generated Expo Router module registration. */
function resolveNavigatorInitialRouteName(node: NavigatorNodePlan): string | undefined {
  if (node.initialRouteName === undefined) return undefined;
  const route = node.routes.find(({ name }) => name === node.initialRouteName);
  if (route === undefined)
    throw new Error(`Missing initial route ${JSON.stringify(node.initialRouteName)}.`);
  return resolveExpoRouterRoutePath(route);
}

/*** Render the validated root-only provider import consistently across specialized layouts. */
function createRootLayoutWrapperImport(rootLayoutWrapper: NavigatorScreenModule): string {
  return `import { ${rootLayoutWrapper.exportName} as NavigatorRootLayoutWrapper } from ${quoteJavaScriptString(rootLayoutWrapper.module)};`;
}
