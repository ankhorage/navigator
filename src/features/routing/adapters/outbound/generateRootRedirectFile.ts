import type { NavigatorGeneratedFile, NavigatorNodePlan } from '@ankhorage/contracts/navigator';
import { quoteJavaScriptString } from '@ankhorage/utility/string';

import { resolveRootEntry } from '../../domain/resolveRootEntry.js';

/*** Generate an opt-in Expo Router root redirect from the root navigator's configured initial route. */
export function generateRootRedirectFile(
  root: NavigatorNodePlan,
  directory: string,
): NavigatorGeneratedFile | undefined {
  const entry = resolveRootEntry(root);
  if (entry.kind === 'index') return undefined;
  if (entry.kind === 'redirect') {
    return {
      path: `${directory}/index.tsx`,
      contents: `import { Redirect } from 'expo-router';\n\nexport default function NavigatorRootRedirect() {\n  return <Redirect href=${quoteJavaScriptString(entry.href)} />;\n}\n`,
    };
  }
  if (entry.kind === 'missing-initial-route') return undefined;
  if (entry.kind === 'unknown-initial-route') {
    throw new Error(`Missing initial route ${JSON.stringify(root.initialRouteName)}.`);
  }
  if (entry.kind === 'index-conflict') {
    throw new Error('Root entry conflicts with an authored Expo Router index route.');
  }
  throw new Error(
    `Root redirect target ${JSON.stringify(root.initialRouteName)} requires a public route path.`,
  );
}
