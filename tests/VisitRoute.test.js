import { describe, expect, it } from 'vitest';
import { visitRoute } from '../api/src/visit-route.js';
import { visitRouteFromHash } from '../src/admin/visitRoute.js';

describe('visit route labels', () => {
  it.each([
    ['/fixture-path#/community?code=DEMO%26CODE', '/#/community'],
    ['/?campaign=fixture#/community', '/#/community'],
    ['/#community?code=DEMO', '/#/community'],
    ['/#/docs/getting-started?tab=example', '/#/docs'],
    ...['login', 'register', 'profile', 'community', 'plugins', 'unity',
      'blender', 'admin', 'confidentiality', 'docs'].map((route) => [
      `/#/${route.toUpperCase()}`, `/#/${route}`,
    ]),
    ['/fixture-path#unrecognized', '/'],
    ['/fixture-path?code=DEMO', '/'],
    ['/#/community/fixture-segment', '/'],
    ['/', '/'],
    [undefined, '/'],
  ])('normalizes %s to %s', (input, expected) => {
    const hashStart = input?.indexOf('#') ?? -1;
    const hash = hashStart >= 0 ? input.slice(hashStart) : '';
    expect(visitRouteFromHash(hash)).toBe(expected);
    expect(visitRoute(input)).toBe(expected);
    expect(visitRoute(expected)).toBe(expected);
  });
});
