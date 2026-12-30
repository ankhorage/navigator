import type {
  NavigatorGeneratedFile,
  NavigatorGenerationBindings,
  NavigatorGenerationOptions,
  NavigatorGenerationResult,
  NavigatorNodePlan,
  NavigatorPlan,
  NavigatorRoutePlan,
  NavigatorScreenModule,
} from '@ankhorage/contracts/navigator';
import { quoteJavaScriptString, serializeJavaScriptLiteral } from '@ankhorage/utility/string';
import { assertStaticImportBinding } from '@ankhorage/utility/validation';

import { resolveDrawerRouteOptions } from '../features/drawer/adapters/outbound/resolveDrawerRouteOptions.js';
import { createNavigatorLayoutImports } from '../features/routing/adapters/outbound/createNavigatorLayoutImports.js';
import { generateRootRedirectFile } from '../features/routing/adapters/outbound/generateRootRedirectFile.js';
import { generateScreenFile } from '../features/routing/adapters/outbound/generateScreenFile.js';
import { renderNavigatorLayoutAnchor } from '../features/routing/adapters/outbound/renderNavigatorLayoutAnchor.js';
import { renderNavigatorLayoutComponent } from '../features/routing/adapters/outbound/renderNavigatorLayoutComponent.js';
import { createRootOutputPlan } from '../features/routing/domain/createRootOutputPlan.js';
import { resolveExpoRouterRoutePath } from '../features/routing/domain/resolveExpoRouterRoutePath.js';
import { generateSlotLayoutFile } from '../features/slot/adapters/outbound/generateSlotLayoutFile.js';
import { generateSplitViewLayoutFile } from '../features/split-view/adapters/outbound/generateSplitViewLayoutFile.js';
import { resolveMasterDetailLayout } from '../features/stack/adapters/outbound/resolveMasterDetailLayout.js';
import { shouldHideUnnamedGroupHeader } from '../features/stack/domain/shouldHideUnnamedGroupHeader.js';
import { generateTabsLayoutFile } from '../features/tabs/adapters/outbound/generateTabsLayoutFile.js';

import { resolveNavigatorRootDirectory } from './resolveNavigatorRootDirectory.js';
import { validateNavigatorBindings } from './validateNavigatorBindings.js';

/*** Generate a structured deterministic Expo Router result from one resolved plan and narrow bindings. */
export function generateNavigator(
  plan: NavigatorPlan,
  bindings: NavigatorGenerationBindings,
  options: NavigatorGenerationOptionsWithRootShell = {},
): NavigatorGenerationResult {
  const diagnostics = [...plan.diagnostics, ...validateNavigatorBindings(plan, bindings, options)];
  let rootDirectory: string;
  try {
    rootDirectory = resolveNavigatorRootDirectory(options.rootDirectory);
  } catch (error) {
    diagnostics.push({
      code: 'invalid-output-directory',
      severity: 'error',
      path: '/rootDirectory',
      message: error instanceof Error ? error.message : 'Invalid Navigator root directory.',
    });
    rootDirectory = APP_DIRECTORY;
  }
  if (
    plan.support === 'unsupported' ||
    diagnostics.some((diagnostic) => diagnostic.severity === 'error')
  ) {
    return createGenerationResult(plan, diagnostics, []);
  }
  const root = createRootOutputPlan(plan.root, options);
  const files = collectFiles(
    root,
    rootDirectory,
    bindings,
    options.includeScreenFiles ?? true,
    options.rootLayoutWrapper,
  );
  if (options.rootRedirect === true) {
    const redirect = generateRootRedirectFile(root, rootDirectory);
    if (redirect !== undefined) files.push(redirect);
  }
  files.sort((left, right) => left.path.localeCompare(right.path));
  const paths = new Set<string>();
  for (const file of files) {
    if (paths.has(file.path))
      throw new Error(`Generated file path ${JSON.stringify(file.path)} is duplicated.`);
    paths.add(file.path);
  }
  return createGenerationResult(plan, diagnostics, files);
}

/*** Assemble the portable generation result without adding filesystem side effects. */
function createGenerationResult(
  plan: NavigatorPlan,
  diagnostics: NavigatorGenerationResult['diagnostics'],
  files: NavigatorGenerationResult['files'],
): NavigatorGenerationResult {
  return {
    support: plan.support,
    capabilityIds: plan.capabilityIds,
    dependencies: plan.dependencies,
    diagnostics,
    plan,
    files,
  };
}

const APP_DIRECTORY = 'src/app';
/*** Generation additions owned by Navigator until their Contracts release is consumed. */
type NavigatorGenerationOptionsWithRootShell = NavigatorGenerationOptions & {
  /** Statically imported provider component that wraps only the generated root layout. */
  readonly rootLayoutWrapper?: NavigatorScreenModule;
  /** Emit the canonical Expo Router root entry for the configured root initial route. */
  readonly rootRedirect?: true;
};

/*** Traverse the plan to emit layouts and optional screen bindings in their route directories. */
function collectFiles(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  includeScreenFiles: boolean,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile[] {
  const files = [createLayoutFile(node, directory, bindings, rootLayoutWrapper)];
  for (const route of node.routes) {
    const expoRouterPath = resolveExpoRouterRoutePath(route);
    if (includeScreenFiles) {
      const screen = generateScreenFile(route, directory, bindings.screens);
      if (screen !== undefined) files.push(screen);
    }
    if (route.navigator !== undefined) {
      files.push(
        ...collectFiles(
          route.navigator,
          `${directory}/${expoRouterPath}`,
          bindings,
          includeScreenFiles,
          undefined,
        ),
      );
    }
  }
  return files;
}

/*** Dispatch specialized layout generation or render the shared Screen-registration contract. */
function createLayoutFile(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile {
  if (
    node.adapter.support === 'unsupported' ||
    node.adapter.module === undefined ||
    node.adapter.exportName === undefined
  ) {
    throw new Error(
      `Cannot generate unavailable navigator adapter ${JSON.stringify(node.adapter.id)} at ${node.pointer || '/'}.`,
    );
  }

  const specializedLayout = createSpecializedLayout(node, directory, bindings, rootLayoutWrapper);
  if (specializedLayout !== undefined) return specializedLayout;
  const componentName = node.adapter.exportName;
  assertStaticImportBinding(
    node.adapter.module,
    componentName,
    `Adapter ${JSON.stringify(node.adapter.id)}`,
  );
  const guardAliases = new Map<string, string>();
  const guardImports = createGuardImports(node, bindings, guardAliases);
  const imports = createNavigatorLayoutImports(
    node.adapter.module,
    componentName,
    guardImports,
    rootLayoutWrapper,
  );

  if (node.type === 'slot') {
    return generateSlotLayoutFile(
      directory,
      componentName,
      imports,
      rootLayoutWrapper !== undefined,
    );
  }
  return {
    path: `${directory}/_layout.tsx`,
    contents: createNavigatorContents(
      node,
      componentName,
      imports,
      guardAliases,
      rootLayoutWrapper !== undefined,
    ),
  };
}

/*** Delegate layouts with an adapter-owned rendering contract before shared Screen rendering. */
function createSpecializedLayout(
  node: NavigatorNodePlan,
  directory: string,
  bindings: NavigatorGenerationBindings,
  rootLayoutWrapper: NavigatorScreenModule | undefined,
): NavigatorGeneratedFile | undefined {
  return (
    generateTabsLayoutFile(node, directory, bindings, rootLayoutWrapper) ??
    generateSplitViewLayoutFile(node, directory, bindings, rootLayoutWrapper)
  );
}

/*** Validate and alias every distinct guard binding used by a navigator's routes. */
function createGuardImports(
  node: NavigatorNodePlan,
  bindings: NavigatorGenerationBindings,
  guardAliases: Map<string, string>,
): string[] {
  const guards = [...new Set(node.routes.flatMap((route) => route.guards))].sort();
  return guards.map((guard, index) => {
    const binding = Reflect.get(bindings.guards, guard) as NavigatorScreenModule | undefined;
    if (binding === undefined)
      throw new Error(`Missing guard binding for ${JSON.stringify(guard)}.`);
    assertStaticImportBinding(binding.module, binding.exportName, `Guard ${JSON.stringify(guard)}`);
    const alias = `navigatorGuard${index}`;
    guardAliases.set(guard, alias);
    return `import { ${binding.exportName} as ${alias} } from ${quoteJavaScriptString(binding.module)};`;
  });
}

/*** Render navigator options and registered screens using the resolved adapter component. */
function createNavigatorContents(
  node: NavigatorNodePlan,
  componentName: string,
  imports: string,
  guardAliases: ReadonlyMap<string, string>,
  hasRootLayoutWrapper: boolean,
): string {
  const navigatorOptions =
    node.type === 'stack'
      ? node.stack?.options
      : node.type === 'drawer'
        ? node.drawer?.options
        : undefined;
  const masterDetail = resolveMasterDetailLayout(node);
  const props = [
    masterDetail?.props,
    navigatorOptions === undefined
      ? undefined
      : `screenOptions={${serializeJavaScriptLiteral(navigatorOptions)}}`,
    node.type === 'custom' && node.custom?.config !== undefined
      ? `{...${serializeJavaScriptLiteral(node.custom.config)}}`
      : undefined,
  ].filter((value): value is string => value !== undefined);
  const openingTag = `<${componentName}${props.length === 0 ? '' : ` ${props.join(' ')}`}>`;
  const screens = node.routes
    .map((route) => renderScreen(componentName, node, route, guardAliases))
    .join('\n');
  const navigator = `${openingTag}\n${screens}\n</${componentName}>`;
  const body = renderNavigatorLayoutComponent(
    navigator,
    hasRootLayoutWrapper,
    guardAliases.size > 0,
  );
  return `${imports}${renderNavigatorLayoutAnchor(masterDetail?.node ?? node)}\n\n${body}`;
}

/*** Wrap a generated screen in the conjunction of its registered route guards. */
function renderScreen(
  componentName: string,
  node: NavigatorNodePlan,
  route: NavigatorRoutePlan,
  guardAliases: ReadonlyMap<string, string>,
): string {
  const options = routeOptions(node, route);
  const screen = renderScreenElement(
    componentName,
    resolveExpoRouterRoutePath(route),
    options,
    route.guards.length === 0 ? '  ' : '    ',
  );
  if (route.guards.length === 0) return screen;

  const guardExpression = route.guards
    .map((guard) => {
      const alias = guardAliases.get(guard);
      if (alias === undefined)
        throw new Error(`Missing generated guard alias for ${JSON.stringify(guard)}.`);
      return `${alias}()`;
    })
    .join(' && ');
  return `  <${componentName}.Protected guard={${guardExpression}}>
${screen}
  </${componentName}.Protected>`;
}

/*** Merge route labels with the owning adapter's screen-option mapping. */
function routeOptions(
  node: NavigatorNodePlan,
  route: NavigatorRoutePlan,
): Readonly<Record<string, unknown>> | undefined {
  const options: Record<string, unknown> = {};
  if (route.label !== undefined) options.title = route.label;

  if (node.type === 'stack' && route.stackOptions !== undefined) {
    Object.assign(options, route.stackOptions);
  }
  if (shouldHideUnnamedGroupHeader(node, route)) options.headerShown = false;
  if (node.type === 'drawer') {
    Object.assign(options, resolveDrawerRouteOptions(route));
  }
  if (
    node.type === 'tabs' &&
    node.tabs?.implementation === 'javascript' &&
    route.showInPrimaryNavigation === false
  ) {
    if (node.tabs.presentation === 'top') options.tabBarItemStyle = { display: 'none' };
    else options.href = null;
  }
  return Object.keys(options).length === 0 ? undefined : options;
}

/*** Render one generated Screen with a stable multiline options object when route options exist. */
function renderScreenElement(
  componentName: string,
  routeName: string,
  options: Readonly<Record<string, unknown>> | undefined,
  indentation: string,
): string {
  if (options === undefined) {
    return `${indentation}<${componentName}.Screen name=${JSON.stringify(routeName)} />`;
  }
  const optionLines = Object.entries(options)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${indentation}    ${key}: ${serializeJavaScriptLiteral(value)},`)
    .join('\n');
  return `${indentation}<${componentName}.Screen
${indentation}  name=${JSON.stringify(routeName)}
${indentation}  options={{
${optionLines}
${indentation}  }}
${indentation}/>`;
}
