import type { NavigatorCliExecution, NavigatorCliRunResult } from '../types/navigatorCli.js';
import { reportNavigatorCliResult } from './reportNavigatorCliResult.js';

/*** Report invalid example command input without changing the public diagnostic contract. */
export function reportNavigatorExampleFailure(
  input: NavigatorCliExecution,
  error: unknown,
  action: 'generate' | 'verify',
): NavigatorCliRunResult {
  return reportNavigatorCliResult(
    input,
    input.argv.includes('--json') ? 'json' : 'human',
    `navigator.examples.${action}`,
    null,
    [
      {
        code: 'invalid-example-input',
        severity: 'error',
        path: '',
        message:
          error instanceof Error
            ? error.message
            : `Invalid example ${action === 'generate' ? 'generation' : 'verification'} input.`,
      },
    ],
    [],
    true,
  );
}
