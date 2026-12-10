import packageJson from '../../package.json' with { type: 'json' };

/*** Project the Navigator public exports to their owning TypeScript source entrypoints. */
export function getNavigatorSourceEntrypoints(): string[] {
  return Object.values(packageJson.exports).flatMap((entry) =>
    typeof entry === 'string'
      ? []
      : [entry.default.replace('./dist/', 'src/').replace(/\.js$/u, '.ts')],
  );
}
