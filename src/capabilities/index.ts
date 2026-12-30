import type { Capability } from '@ankhorage/contracts/capability';

/*** Publish the portable capabilities owned by Navigator. */
export const CAPABILITIES = [
  {
    id: 'navigator.route',
    owner: '@ankhorage/navigator',
    access: ['read', 'subscribe'],
    binding: { kind: 'context', bindableAs: ['source'] },
    label: 'Current route',
    output: {
      schema: {
        type: 'object',
        required: ['route', 'path', 'params'],
        properties: {
          route: { type: ['string', 'null'] },
          path: { type: 'string' },
          canGoBack: { type: 'boolean' },
          params: { additionalProperties: true, type: 'object' },
        },
      },
    },
  },
  {
    id: 'navigator.navigate',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
    label: 'Navigate',
    input: {
      schema: {
        type: 'object',
        required: ['route'],
        properties: {
          route: { type: 'string' },
          params: { additionalProperties: true, type: 'object' },
        },
      },
    },
  },
  {
    id: 'navigator.back',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
    label: 'Go back',
    description:
      'Return to the previous entry in the host navigation history. Without a previous entry, replace the current route with the fallback route, or do nothing when no fallback is given.',
    input: {
      schema: {
        type: 'object',
        properties: {
          fallback: {
            type: 'object',
            required: ['route'],
            properties: {
              route: { type: 'string' },
              params: { additionalProperties: true, type: 'object' },
            },
          },
        },
      },
    },
  },
  {
    id: 'navigator.catalog',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.validate',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.plan',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.generate',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.verify',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.examples.generate',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
  {
    id: 'navigator.examples.verify',
    owner: '@ankhorage/navigator',
    access: ['invoke'],
    binding: { kind: 'action', bindableAs: ['target'] },
  },
] as const satisfies readonly Capability[];
