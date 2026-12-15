import type { NavigatorCliExecution, NavigatorCliRunResult } from '../types/navigatorCli.js';

import { reportNavigatorCliResult } from './reportNavigatorCliResult.js';

/*** Report invalid command input using the existing command-specific diagnostic contract. */
export function reportNavigatorCliInputFailure(
  input: NavigatorCliExecution,
  error: unknown,
  command: NavigatorInputCommand,
): NavigatorCliRunResult {
  return reportNavigatorCliResult(
    input,
    input.argv.includes('--json') ? 'json' : 'human',
    command,
    null,
    [
      {
        code: command.startsWith('navigator.examples.')
          ? 'invalid-example-input'
          : 'invalid-cli-input',
        severity: 'error',
        path: '',
        message:
          error instanceof Error
            ? error.message
            : (FALLBACK_MESSAGES.get(command) ?? 'Invalid input.'),
      },
    ],
    [],
    true,
  );
}

const FALLBACK_MESSAGES = new Map([
  ['navigator.generate', 'Invalid generation input.'],
  ['navigator.plan', 'Invalid planning input.'],
  ['navigator.examples.generate', 'Invalid example generation input.'],
  ['navigator.examples.verify', 'Invalid example verification input.'],
]);

type NavigatorInputCommand =
  | 'navigator.examples.generate'
  | 'navigator.examples.verify'
  | 'navigator.generate'
  | 'navigator.plan';
