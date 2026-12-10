import type { NavigatorNode } from '@ankhorage/contracts/navigator';

import type { NavigatorExampleDefinition } from '../../../types/navigatorExamples.js';

/*** Define a standalone example with its canonical screen and optional additional bindings. */
export function createExampleDefinition(
  id: NavigatorExampleDefinition['id'],
  title: string,
  description: string,
  manifest: NavigatorNode,
  screens: NavigatorExampleDefinition['bindings']['screens'] = {},
): NavigatorExampleDefinition {
  return {
    id,
    title,
    description,
    manifest,
    bindings: {
      screens: {
        example: { module: '@/screens/example-screen', exportName: 'ExampleScreen' },
        ...screens,
      },
      guards: {},
    },
  };
}
