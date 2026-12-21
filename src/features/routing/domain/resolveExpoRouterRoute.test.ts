import { expect, test } from 'bun:test';

import { resolveExpoRouterRoute } from '../../../navigator.js';

test('resolves a declared route identity and separates path from query parameters', () => {
  expect(
    resolveExpoRouterRoute({
      id: 'screen-detail',
      pathname: '/ankh/screens/:screenId',
      parameters: [
        { location: 'path', name: 'screenId' },
        { location: 'query', name: 'section' },
      ],
    }),
  ).toEqual({
    id: 'screen-detail',
    pathname: '/ankh/screens/[screenId]',
    expoRouterPath: 'ankh/screens/[screenId]',
    parameters: {
      path: [{ location: 'path', name: 'screenId' }],
      query: [{ location: 'query', name: 'section' }],
    },
  });
});

test('rejects unknown, missing, duplicate, and unsafe path parameters', () => {
  expect(() =>
    resolveExpoRouterRoute({
      id: 'screen-detail',
      pathname: '/ankh/screens/:unknown',
      parameters: [{ location: 'path', name: 'screenId' }],
    }),
  ).toThrow('unknown or duplicate parameter');
  expect(() =>
    resolveExpoRouterRoute({
      id: 'screen-detail',
      pathname: '/ankh/screens',
      parameters: [{ location: 'path', name: 'screenId' }],
    }),
  ).toThrow('missing declared parameter');
  expect(() =>
    resolveExpoRouterRoute({
      id: 'screen-detail',
      pathname: '/ankh/screens/:screenId/:screenId',
      parameters: [{ location: 'path', name: 'screenId' }],
    }),
  ).toThrow('unknown or duplicate parameter');
  expect(() =>
    resolveExpoRouterRoute({
      id: 'screen-detail',
      pathname: '/ankh/screens/:screen-id',
      parameters: [{ location: 'path', name: 'screen-id' }],
    }),
  ).toThrow('unsafe parameter');
});
