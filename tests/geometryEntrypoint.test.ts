import { resolve } from 'node:path';

import { expect, test } from 'bun:test';

import packageJson from '../package.json';
import { NAVIGATION_GEOMETRY } from '../src/constants/navigationGeometry';
import * as geometry from '../src/geometry';

test('publishes the existing navigation geometry through the geometry subpath', () => {
  expect(packageJson.exports['./geometry']).toEqual({
    types: './dist/geometry.d.ts',
    default: './dist/geometry.js',
  });
  expect(Object.keys(geometry)).toEqual(['NAVIGATION_GEOMETRY']);
  expect(geometry.NAVIGATION_GEOMETRY).toBe(NAVIGATION_GEOMETRY);
});

test('loads no dependency through the geometry entrypoint', async () => {
  const transpiler = new Bun.Transpiler({ loader: 'ts' });
  const sourceRoot = resolve(import.meta.dir, '../src');
  const pending = [resolve(sourceRoot, 'geometry.ts')];

  for (const file of pending) {
    for (const { path } of transpiler.scanImports(await Bun.file(file).text())) {
      expect(path.startsWith('.'), `${file}: ${path}`).toBe(true);
      pending.push(resolve(file, '..', path.replace(/\.js$/u, '.ts')));
    }
  }

  expect(pending).toEqual([
    resolve(sourceRoot, 'geometry.ts'),
    resolve(sourceRoot, 'constants/navigationGeometry.ts'),
  ]);
});
