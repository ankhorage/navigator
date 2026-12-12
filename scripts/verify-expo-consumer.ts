import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { chromium, type Page } from '@playwright/test';

import { createNavigatorPlan, generateNavigator } from '../src/navigator';

import { collectBrowserErrors } from './utils/collectBrowserErrors';
import { createStaticExpoServer } from './utils/createStaticExpoServer';

const repositoryRoot = resolve(import.meta.dir, '..');
const platform = parseExpoConsumerPlatform();
const consumerRoot = mkdtempSync(join(tmpdir(), `navigator-expo-${platform.sdkMajor}-consumer-`));
const captureRoot = resolve(tmpdir(), `navigator-expo-${platform.sdkMajor}-captures`);
const navigatorVersion = (
  JSON.parse(readFileSync(resolve(repositoryRoot, 'package.json'), 'utf8')) as { version: string }
).version;
const packageArchive = resolve(consumerRoot, `ankhorage-navigator-${navigatorVersion}.tgz`);

try {
  packNavigator();
  writeConsumerManifest();
  writeConsumerAppearanceResolvers();
  writeConsumerNavigatorFiles();
  writeConsumerScreen();
  runConsumerNpmCommand(['install']);
  verifyResolvedPlatform();
  runConsumerNpmCommand(['run', 'typecheck']);
  runConsumerNpmCommand(['run', 'export:web']);
  await verifyGeneratedNavigationAsync();
} finally {
  rmSync(consumerRoot, { force: true, recursive: true });
}

/*** Write application-owned resolvers that prove Navigator never owns theme colors or media locations. */
function writeConsumerAppearanceResolvers(): void {
  const resolverRoot = resolve(consumerRoot, 'src/navigation');
  mkdirSync(resolverRoot, { recursive: true });
  writeFileSync(
    resolve(resolverRoot, 'appearance.ts'),
    `import type { NavigationThemeRoleReference } from '@ankhorage/contracts/navigator';

const navigationColors: Readonly<Record<string, string>> = {
  'navigation.background': '#1f2937',
  'navigation.disabled': '#374151',
  'navigation.divider': '#4b5563',
  'navigation.focus': '#facc15',
  'navigation.foreground': '#f9fafb',
  'navigation.hover': '#374151',
  'navigation.pressed': '#111827',
  'navigation.selected': '#2563eb',
};

export function resolveThemeRole(reference: NavigationThemeRoleReference): string {
  const color = navigationColors[reference.themeRole];
  if (color === undefined) throw new Error(\`Unknown navigation theme role: \${reference.themeRole}\`);
  return color;
}
`,
  );
  writeFileSync(
    resolve(resolverRoot, 'branding.ts'),
    `import type { MediaAssetReference } from '@ankhorage/contracts/media';
import type { ImageSourcePropType } from 'react-native';

export function resolveBrandingMedia(reference: MediaAssetReference): ImageSourcePropType {
  if (reference.mediaId !== 'consumer-logo') throw new Error(\`Unknown branding media: \${reference.mediaId}\`);
  return { uri: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="32" height="32"%3E%3Crect width="32" height="32" rx="8" fill="%232563eb"/%3E%3C/svg%3E' };
}
`,
  );
}

console.log(
  `\nVerified the Expo SDK ${platform.sdkMajor} npm consumer peer contract, static Web export, and browser navigation.`,
);

type ExpoConsumerPlatform = {
  readonly dependencies: Readonly<Record<string, string>>;
  readonly expected: Readonly<Record<string, string>>;
  readonly expoRouterVersion: string;
  readonly sdkMajor: number;
};

/*** Parse the SDK-specific manifest and resolved package contract passed by a thin consumer entrypoint. */
function parseExpoConsumerPlatform(): ExpoConsumerPlatform {
  const input = Bun.argv.at(2);
  if (input === undefined) throw new Error('An Expo consumer platform contract is required.');
  return JSON.parse(input) as ExpoConsumerPlatform;
}

/*** Pack the current Navigator artifact for an isolated npm consumer. */
function packNavigator(): void {
  runCommand(
    ['npm', 'pack', '--ignore-scripts', '--pack-destination', consumerRoot],
    repositoryRoot,
  );
}

/*** Write the minimal visible screen used to prove generated public routes in a real browser. */
function writeConsumerScreen(): void {
  const screenPath = resolve(consumerRoot, 'src/screens/example-screen.tsx');
  mkdirSync(dirname(screenPath), { recursive: true });
  writeFileSync(
    screenPath,
    `import { EmbeddedNavigator, type EmbeddedNavigatorProps } from '@ankhorage/navigator/embedded';
import {
  type NavigationProp,
  type RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Link, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

const routes = [
  { href: '/training-setup', label: 'Training setup' },
  { href: '/training-setup/table', label: 'Training table' },
  { href: '/articles/42', label: 'Article 42' },
  { href: '/docs/a/b', label: 'Documentation' },
] as const;

const embeddedManifest: EmbeddedNavigatorProps['manifest'] = {
  type: 'stack',
  initialRouteName: 'embedded-tabs',
  routes: [
    {
      name: 'embedded-tabs',
      navigator: {
        type: 'tabs',
        initialRouteName: 'embedded-drawer',
        routes: [
          {
            name: 'embedded-drawer',
            navigator: {
              type: 'drawer',
              initialRouteName: 'embedded-home',
              routes: [
                { name: 'embedded-home', screenId: 'embedded-home' },
                { name: 'embedded-details', screenId: 'embedded-details' },
              ],
            },
          },
        ],
      },
    },
  ],
};

type EmbeddedRoutes = {
  'embedded-details': { recordId: string };
};

type EmbeddedNavigateInput = {
  readonly route: 'embedded-details';
  readonly params: EmbeddedRoutes['embedded-details'];
};

/**
 * Render a target screen mounted by EmbeddedNavigator.
 *
 * Connect the navigator.navigate Runtime capability input to executeNavigatorNavigate. The function
 * calls useNavigation in this mounted component, so the capability reaches the embedded tree rather
 * than the outer Expo Router host context.
 */
function EmbeddedConsumerScreen({ screenId }: { readonly screenId: string }) {
  const navigation = useNavigation<NavigationProp<EmbeddedRoutes>>();
  const route = useRoute<RouteProp<EmbeddedRoutes, 'embedded-details'>>();
  const executeNavigatorNavigate = (input: EmbeddedNavigateInput) =>
    navigation.navigate(input.route, input.params);
  const navigateEmbeddedDetails = () =>
    executeNavigatorNavigate({ route: 'embedded-details', params: { recordId: '42' } });

  return (
    <View>
      <Text>Embedded Navigator screen: {screenId}</Text>
      {screenId === 'embedded-home' ? (
        <Pressable accessibilityRole="button" onPress={navigateEmbeddedDetails}>
          <Text>Navigate embedded details</Text>
        </Pressable>
      ) : (
        <Text>Embedded Navigator params: recordId {route.params.recordId}</Text>
      )}
    </View>
  );
}

/*** Render the current public route and explicit browser-navigable links. */
export function ExampleScreen() {
  const pathname = usePathname();
  return (
    <View>
      <Text>Generated Navigator route: {pathname}</Text>
      {routes.map((route) => (
        <Link href={route.href} key={route.href} asChild>
          <Pressable accessibilityRole="link">
            <Text>{route.label}</Text>
          </Pressable>
        </Link>
      ))}
      <View style={{ height: 600 }}>
        <EmbeddedNavigator
          manifest={embeddedManifest}
          renderScreen={({ screenId }) => <EmbeddedConsumerScreen screenId={screenId} />}
        />
      </View>
    </View>
  );
}
`,
  );
}

/***
 * Write the canonical SDK-specific consumer platform manifest.
 *
 * Expo Router hosts must set EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK=1 when they mount
 * an EmbeddedNavigator, because it owns an independent React Navigation tree.
 */
function writeConsumerManifest(): void {
  cpSync(resolve(repositoryRoot, 'examples', 'tabs-stack'), consumerRoot, {
    filter: (source) => !source.includes('/dist/') && !source.includes('/node_modules/'),
    recursive: true,
  });
  const manifestPath = resolve(consumerRoot, 'package.json');
  const sourceManifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    dependencies: Record<string, string>;
  };
  const manifest = {
    ...sourceManifest,
    dependencies: {
      ...sourceManifest.dependencies,
      '@ankhorage/navigator': `file:${packageArchive}`,
      ...platform.dependencies,
    },
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

/*** Generate nested group, index, dynamic, catch-all, and Headless Tabs routes into the SDK-specific consumer. */
function writeConsumerNavigatorFiles(): void {
  const result = generateNavigator(
    createNavigatorPlan(
      {
        type: 'stack',
        initialRouteName: 'application',
        routes: [
          {
            name: 'application',
            expoRouterPath: '(app)',
            navigator: {
              type: 'tabs',
              implementation: 'headless',
              presentation: 'responsive',
              responsive: { compact: 'bottom', medium: 'rail', expanded: 'sidebar' },
              appearance: {
                background: { themeRole: 'navigation.background' },
                foreground: { themeRole: 'navigation.foreground' },
                divider: { themeRole: 'navigation.divider' },
                interaction: {
                  selected: { themeRole: 'navigation.selected' },
                  hover: { themeRole: 'navigation.hover' },
                  pressed: { themeRole: 'navigation.pressed' },
                  disabled: { themeRole: 'navigation.disabled' },
                  focus: { themeRole: 'navigation.focus' },
                },
                branding: { logo: { mediaId: 'consumer-logo' }, label: 'Consumer' },
              },
              initialRouteName: 'training',
              routes: [
                {
                  name: 'training',
                  path: '/training-setup',
                  expoRouterPath: '(train)',
                  navigator: {
                    type: 'stack',
                    initialRouteName: 'training-setup',
                    routes: [
                      {
                        name: 'training-setup',
                        path: '/training-setup',
                        expoRouterPath: 'training-setup/index',
                        screenId: 'example',
                      },
                      {
                        name: 'training-table-size',
                        path: '/training-setup/table',
                        expoRouterPath: 'training-setup/table',
                        screenId: 'example',
                      },
                      {
                        name: 'article',
                        path: '/articles/42',
                        expoRouterPath: 'articles/[id]',
                        screenId: 'example',
                      },
                      {
                        name: 'documentation',
                        path: '/docs/a/b',
                        expoRouterPath: 'docs/[...slug]',
                        screenId: 'example',
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      { expoRouterVersion: platform.expoRouterVersion, platform: 'web' },
    ),
    {
      guards: {},
      brandingMediaResolver: {
        module: '@/navigation/branding',
        exportName: 'resolveBrandingMedia',
      },
      screens: { example: { module: '@/screens/example-screen', exportName: 'ExampleScreen' } },
      themeRoleResolver: {
        module: '@/navigation/appearance',
        exportName: 'resolveThemeRole',
      },
    },
  );
  if (result.diagnostics.length > 0) {
    throw new Error(
      `Generated Expo SDK ${platform.sdkMajor} consumer has diagnostics: ${JSON.stringify(result.diagnostics)}.`,
    );
  }
  const paths = result.files.map(({ path }) => path);
  for (const expectedPath of [
    'src/app/(app)/(train)/training-setup/index.tsx',
    'src/app/(app)/(train)/training-setup/table.tsx',
    'src/app/(app)/(train)/articles/[id].tsx',
    'src/app/(app)/(train)/docs/[...slug].tsx',
  ]) {
    if (!paths.includes(expectedPath)) {
      throw new Error(
        `Generated Expo SDK ${platform.sdkMajor} consumer is missing ${JSON.stringify(expectedPath)}.`,
      );
    }
  }
  for (const file of result.files) {
    const destination = resolve(consumerRoot, file.path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, file.contents);
  }
}

/*** Install or execute inside the isolated consumer without peer-resolution bypasses. */
function runConsumerNpmCommand(args: readonly string[]): void {
  runCommand(['npm', ...args], consumerRoot);
}

/*** Verify npm selected the published platform packages and one matching React pair. */
function verifyResolvedPlatform(): void {
  const packageVersion = (packageName: string) => {
    const manifestPath = resolve(
      consumerRoot,
      'node_modules',
      ...packageName.split('/'),
      'package.json',
    );
    return (JSON.parse(readFileSync(manifestPath, 'utf8')) as { version: string }).version;
  };

  const resolved = {
    contracts: packageVersion('@ankhorage/contracts'),
    expoRuntime: packageVersion('@ankhorage/expo-runtime'),
    react: packageVersion('react'),
    reactDom: packageVersion('react-dom'),
    surface: packageVersion('@ankhorage/surface'),
  };
  const expected = platform.expected;
  if (JSON.stringify(resolved) !== JSON.stringify(expected)) {
    throw new Error(
      `npm resolved an incompatible Expo SDK ${platform.sdkMajor} platform: ${JSON.stringify(resolved)}.`,
    );
  }
}

/*** Prove generated nested routes hydrate, navigate, and retain browser history in Chromium. */
async function verifyGeneratedNavigationAsync(): Promise<void> {
  rmSync(captureRoot, { force: true, recursive: true });
  mkdirSync(captureRoot, { recursive: true });
  const server = createStaticExpoServer(resolve(consumerRoot, 'dist/web'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { height: 768, width: 1024 } });
  const errors = collectBrowserErrors(page);
  const runtimeExceptions: string[] = [];
  const session = await page.context().newCDPSession(page);
  session.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    runtimeExceptions.push(exceptionDetails.exception?.description ?? exceptionDetails.text);
  });
  await session.send('Runtime.enable');
  const origin = `http://127.0.0.1:${server.port}`;
  try {
    await openRouteAsync(page, origin, '/training-setup');
    await assertThemedResponsiveNavigationAsync(page, 'desktop');
    await page.screenshot({ path: resolve(captureRoot, 'desktop.png'), fullPage: true });
    await page.setViewportSize({ height: 844, width: 390 });
    await assertThemedResponsiveNavigationAsync(page, 'mobile');
    await page.screenshot({ path: resolve(captureRoot, 'mobile.png'), fullPage: true });
    await page.setViewportSize({ height: 768, width: 1024 });
    await page.getByTestId('navigator-tabs-item-(train)').click();
    await assertRouteAsync(page, '/training-setup');
    await page.getByRole('link', { name: 'Training table' }).click();
    await assertRouteAsync(page, '/training-setup/table');
    await page.goBack({ waitUntil: 'networkidle' });
    await assertRouteAsync(page, '/training-setup');
    await page.goForward({ waitUntil: 'networkidle' });
    await assertRouteAsync(page, '/training-setup/table');
    await page.getByRole('link', { name: 'Article 42' }).last().click();
    await assertRouteAsync(page, '/articles/42');
    await page.getByRole('link', { name: 'Documentation' }).last().click();
    await assertRouteAsync(page, '/docs/a/b');
    await page.getByRole('button', { name: 'Navigate embedded details' }).click();
    await page
      .getByText('Embedded Navigator params: recordId 42', { exact: true })
      .first()
      .waitFor();
    await assertNoRuntimeFailureAsync(page, errors, runtimeExceptions);
  } finally {
    await session.detach();
    await page.close();
    await browser.close();
    server.stop(true);
  }
}

/*** Assert the canonical generated layout resolves themed desktop branding and compact mobile chrome. */
async function assertThemedResponsiveNavigationAsync(
  page: Page,
  viewport: 'desktop' | 'mobile',
): Promise<void> {
  const presentation = viewport === 'desktop' ? 'sidebar' : 'bottom';
  await page.getByTestId(`navigator-tabs-${presentation}`).waitFor();
  if (viewport === 'desktop') await page.getByTestId('navigator-tabs-branding').waitFor();
  const hasThemeBackground = await page
    .getByTestId(`navigator-tabs-${presentation}`)
    .evaluate((element) => {
      let candidate: Element | null = element;
      while (candidate !== null) {
        if (getComputedStyle(candidate).backgroundColor === 'rgb(31, 41, 55)') return true;
        candidate = candidate.parentElement;
      }
      return false;
    });
  if (!hasThemeBackground) {
    throw new Error(`The ${viewport} generated navigation did not resolve its theme background.`);
  }
}

/*** Directly load one emitted public URL and wait for its hydrated generated screen. */
async function openRouteAsync(page: Page, origin: string, pathname: string): Promise<void> {
  const response = await page.goto(new URL(pathname, origin).href, { waitUntil: 'networkidle' });
  if (response?.status() !== 200) {
    throw new Error(
      `Generated public route ${JSON.stringify(pathname)} returned ${response?.status()}.`,
    );
  }
  await assertRouteAsync(page, pathname);
}

/*** Assert a generated route displays its exact public pathname rather than an empty fallback. */
async function assertRouteAsync(page: Page, pathname: string): Promise<void> {
  await page.getByText(`Generated Navigator route: ${pathname}`, { exact: true }).last().waitFor();
  if ((await page.locator('body').innerText()).trim().length === 0) {
    throw new Error(
      `Generated public route ${JSON.stringify(pathname)} rendered an empty document.`,
    );
  }
}

/*** Reject runtime exceptions and the original NativeStackNavigator failure class. */
async function assertNoRuntimeFailureAsync(
  page: Page,
  errors: readonly string[],
  runtimeExceptions: readonly string[],
): Promise<void> {
  const failures = [...errors, ...runtimeExceptions];
  if (
    failures.some((failure) =>
      /NativeStackNavigator|Couldn't find a screen|Runtime\.exceptionThrown/u.test(failure),
    )
  ) {
    throw new Error(
      `Generated navigation emitted a Navigator runtime failure:\n${failures.join('\n')}`,
    );
  }
  if (failures.length > 0) {
    throw new Error(`Generated navigation emitted browser failures:\n${failures.join('\n')}`);
  }
  if ((await page.locator('body').innerText()).trim().length === 0) {
    throw new Error('Generated navigation ended with an empty document.');
  }
}

/*** Run one external command with an isolated npm cache and preserved diagnostics. */
function runCommand(command: readonly string[], cwd: string): void {
  const result = Bun.spawnSync({
    cmd: [...command],
    cwd,
    env: {
      ...process.env,
      EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK: '1',
      npm_config_cache: join(tmpdir(), `navigator-expo-${platform.sdkMajor}-npm-cache`),
    },
    stderr: 'inherit',
    stdout: 'inherit',
  });
  if (result.exitCode !== 0) throw new Error(`Command failed: ${command.join(' ')}`);
}
