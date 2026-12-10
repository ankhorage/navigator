import { generateNavigatorExamples } from '../../../features/catalog/composition/generateNavigatorExamples.js';
import type { NavigatorCliExecution, NavigatorCliRunResult } from '../../../types/navigatorCli.js';
import type { NavigatorExampleGenerationResult } from '../../../types/navigatorExamples.js';
import { parseNavigatorExampleOptions } from '../../../utils/parseNavigatorExampleOptions.js';
import { reportNavigatorCliInputFailure } from '../../../utils/reportNavigatorCliInputFailure.js';
import { reportNavigatorCliResult } from '../../../utils/reportNavigatorCliResult.js';
import { writeNavigatorGeneratedFilesAsync } from '../../../utils/writeNavigatorGeneratedFilesAsync.js';

/*** Generate one or every standalone example below a root examples directory. */
export async function generate(input: NavigatorCliExecution): Promise<NavigatorCliRunResult> {
  try {
    const options = parseNavigatorExampleOptions(input.argv);
    const result: NavigatorExampleGenerationResult = generateNavigatorExamples(options.id);
    const written = await writeNavigatorGeneratedFilesAsync(
      options.targetDirectory,
      input.cwd,
      result.files,
    );
    return reportNavigatorCliResult(
      input,
      options.format,
      'navigator.examples.generate',
      { ...result, written },
      [],
      [`Examples: ${result.examples.length}`, `Written files: ${written.length}`],
    );
  } catch (error) {
    return reportNavigatorCliInputFailure(input, error, 'navigator.examples.generate');
  }
}
