import { expect, test } from 'bun:test';

import type {} from './masterDetailView.fixture.js';

test('keeps the master-detail renderer valid through responsive updates', () => {
  const result = Bun.spawnSync({
    cmd: [process.execPath, 'test', './tests/masterDetailView.fixture.tsx'],
    cwd: process.cwd(),
    stderr: 'pipe',
    stdout: 'pipe',
  });

  expect({
    exitCode: result.exitCode,
    output: result.exitCode === 0 ? '' : new TextDecoder().decode(result.stderr),
  }).toEqual({ exitCode: 0, output: '' });
});
