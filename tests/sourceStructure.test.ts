import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';

import { expect, test } from 'bun:test';
import ts from 'typescript';

import packageJson from '../package.json';

const sourceRoot = resolve(import.meta.dir, '../src');

const sources = collectSources(sourceRoot);

const entrypoints = new Set(
  Object.values(packageJson.exports).flatMap((entry) =>
    typeof entry === 'string'
      ? []
      : [resolve(sourceRoot, entry.default.replace('./dist/', '').replace(/\.js$/u, '.ts'))],
  ),
);

test('keeps the catalog, routing, and navigation capabilities as peers, without legacy directories', () => {
  expect(readdirSync(sourceRoot).sort()).toEqual([
    'capabilities',
    'cli',
    'constants',
    'embedded.ts',
    'features',
    'geometry.ts',
    'masterDetail.ts',
    'metadata',
    'metadata.ts',
    'navigator.ts',
    'types',
    'utils',
    'workspace.ts',
  ]);
  expect(readdirSync(join(sourceRoot, 'features')).sort()).toEqual([
    'catalog',
    'custom',
    'drawer',
    'embedded',
    'routing',
    'slot',
    'split-view',
    'stack',
    'tabs',
    'workspace',
  ]);
  expect(readdirSync(join(sourceRoot, 'cli')).sort()).toEqual(['commands', 'createCliProvider.ts']);
  expect(readdirSync(join(sourceRoot, 'cli/commands')).sort()).toEqual([
    'catalog.ts',
    'examples',
    'generate.ts',
    'plan.ts',
    'validate.ts',
    'verify.ts',
  ]);
  expect(readdirSync(join(sourceRoot, 'cli/commands/examples')).sort()).toEqual([
    'generate.ts',
    'verify.ts',
  ]);
  for (const file of sources.keys()) {
    if (relative(sourceRoot, file) !== 'capabilities/index.ts') {
      expect(basename(file)).not.toBe('index.ts');
    }
    expect(relative(sourceRoot, file).split('/')).not.toContain('shared');
    expect(relative(sourceRoot, file).split('/')).not.toContain('common');
    expect(relative(sourceRoot, file).split('/')).not.toContain('helpers');
    expect(relative(sourceRoot, file).split('/')).not.toContain('helper');
  }
});

test('gives implementation modules one matching export before private declarations', () => {
  for (const [file, source] of sources) {
    const declarations = source.statements.filter(
      (statement) => !ts.isImportDeclaration(statement),
    );
    const exports = declarations.filter(isExported);
    if (relative(sourceRoot, file).startsWith('types/')) {
      expect(declarations.every(isTypeDeclaration), file).toBe(true);
      expect(exports.length, file).toBeGreaterThan(0);
      continue;
    }
    expect(exports.some(isTypeDeclaration), file).toBe(false);
    const facade = entrypoints.has(file) && declarations.every(ts.isExportDeclaration);
    if (facade) {
      for (const declaration of declarations) {
        expect(declaration.exportClause && ts.isNamedExports(declaration.exportClause)).toBe(true);
      }
      continue;
    }
    const local = relative(sourceRoot, file);
    if (local === 'constants/navigationGeometry.ts') {
      expect(exports.map(exportedName), local).toEqual(['NAVIGATION_GEOMETRY']);
      continue;
    }
    if (local === 'constants/navigator.ts') {
      expect(exports.length, local).toBe(2);
      expect(exports.map(exportedName), local).toEqual([
        'NAVIGATOR_PACKAGE_METADATA',
        'NAVIGATOR_ROUTER_POLICY',
      ]);
      continue;
    }
    expect(exports.length, local).toBe(1);
    expect(exports[0], relative(sourceRoot, file)).toBe(declarations[0]);
    const implementationExport = exports[0];
    if (implementationExport === undefined) throw new Error(`Missing export in ${local}.`);
    if (local === 'cli/createCliProvider.ts') {
      expect(ts.isExportAssignment(implementationExport), local).toBe(true);
    } else {
      expect(exportedName(implementationExport), local).toBe(
        local === 'capabilities/index.ts' ? 'CAPABILITIES' : basename(file).replace(/\.tsx?$/u, ''),
      );
    }
  }
});

test('keeps domain and application dependencies inward, including through utilities', () => {
  for (const [file] of sources) {
    if (!/\/features\/[^/]+\/(domain|application)\//u.test(file)) continue;
    assertInwardDependencies(file, file.includes('/domain/'), new Set());
  }
});

test('never uses a public package facade as an internal shortcut', () => {
  for (const [file, source] of sources) {
    for (const statement of source.statements.filter(ts.isImportDeclaration)) {
      const specifier = importSpecifier(statement);
      expect(specifier.startsWith('@ankhorage/navigator'), file).toBe(false);
      if (!specifier.startsWith('.')) continue;
      const target = resolveModule(file, specifier);
      if (relative(sourceRoot, target) === 'capabilities/index.ts') continue;
      expect(entrypoints.has(target), file).toBe(false);
    }
  }
});

test('keeps emitted local modules resolvable by Node ESM', () => {
  for (const [file, source] of sources) {
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
      if (statement.moduleSpecifier === undefined || !ts.isStringLiteral(statement.moduleSpecifier))
        continue;
      const specifier = statement.moduleSpecifier.text;
      if (!specifier.startsWith('.')) continue;
      if (specifier.endsWith('package.json')) {
        expect(statement.getText(source), file).toContain("with { type: 'json' }");
        continue;
      }
      expect(specifier, file).toEndWith('.js');
    }
  }
});

test('extracts topic types for shared consumers or explicit public API ownership', () => {
  for (const [file, source] of sources) {
    if (!relative(sourceRoot, file).startsWith('types/')) continue;
    for (const declaration of source.statements.filter(isExported)) {
      const name = exportedName(declaration);
      const consumers = [...sources].filter(([consumer, parsed]) =>
        parsed.statements.filter(ts.isImportDeclaration).some((statement) => {
          const specifier = importSpecifier(statement);
          const bindings = statement.importClause?.namedBindings;
          return (
            specifier.startsWith('.') &&
            resolveModule(consumer, specifier) === file &&
            bindings !== undefined &&
            ts.isNamedImports(bindings) &&
            bindings.elements.some(
              (element) => (element.propertyName ?? element.name).text === name,
            )
          );
        }),
      );
      const publicType = [...entrypoints].some((entrypoint) => {
        const source = sources.get(entrypoint);
        return source?.statements.some(
          (statement) =>
            ts.isExportDeclaration(statement) &&
            statement.moduleSpecifier &&
            ts.isStringLiteral(statement.moduleSpecifier) &&
            resolveModule(entrypoint, statement.moduleSpecifier.text) === file &&
            statement.exportClause &&
            ts.isNamedExports(statement.exportClause) &&
            statement.exportClause.elements.some((element) => element.name.text === name),
        );
      });
      expect(consumers.length, `${file}: ${name}`).toBeGreaterThanOrEqual(publicType ? 0 : 2);
    }
  }
});

function collectSources(directory: string): Map<string, ts.SourceFile> {
  return new Map(
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return [...collectSources(path)];
      if (!/\.tsx?$/u.test(path) || /\.test\.tsx?$/u.test(path)) return [];
      return [
        [path, ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true)],
      ];
    }),
  );
}

function isExported(statement: ts.Statement): boolean {
  return (
    ts.isExportDeclaration(statement) ||
    ts.isExportAssignment(statement) ||
    (ts.canHaveModifiers(statement) &&
      ts
        .getModifiers(statement)
        ?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) === true)
  );
}

function isTypeDeclaration(statement: ts.Statement): boolean {
  return ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement);
}

function exportedName(statement: ts.Statement | undefined): string | undefined {
  if (statement === undefined) return undefined;
  if (ts.isVariableStatement(statement)) {
    expect(statement.declarationList.declarations).toHaveLength(1);
    return statement.declarationList.declarations[0]?.name.getText();
  }
  return ts.isFunctionDeclaration(statement) ||
    ts.isInterfaceDeclaration(statement) ||
    ts.isTypeAliasDeclaration(statement) ||
    ts.isClassDeclaration(statement) ||
    ts.isEnumDeclaration(statement)
    ? statement.name?.text
    : undefined;
}

function importSpecifier(statement: ts.ImportDeclaration): string {
  expect(ts.isStringLiteral(statement.moduleSpecifier)).toBe(true);
  return ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : '';
}

function resolveModule(file: string, specifier: string): string {
  const target = resolve(dirname(file), specifier.replace(/\.js$/u, ''));
  return sources.has(`${target}.ts`) ? `${target}.ts` : `${target}.tsx`;
}

function assertInwardDependencies(file: string, domainOnly: boolean, visited: Set<string>): void {
  if (visited.has(file)) return;
  visited.add(file);
  const source = sources.get(file);
  expect(source, file).toBeDefined();
  for (const statement of source?.statements.filter(ts.isImportDeclaration) ?? []) {
    const specifier = importSpecifier(statement);
    if (!specifier.startsWith('.')) {
      expect(
        [
          '@ankhorage/contracts/navigator',
          '@ankhorage/contracts/capability',
          '@ankhorage/utility/string',
          '@ankhorage/utility/validation',
        ],
        file,
      ).toContain(specifier);
      if (specifier === '@ankhorage/contracts/navigator') {
        expect(statement.importClause?.isTypeOnly, file).toBe(true);
      }
      continue;
    }
    if (specifier.endsWith('package.json')) continue;
    const target = resolveModule(file, specifier);
    expect(target, file).not.toMatch(/\/(adapters|composition|cli)\//u);
    if (domainOnly) expect(target, file).not.toContain('/application/');
    assertInwardDependencies(target, domainOnly, visited);
  }
}
