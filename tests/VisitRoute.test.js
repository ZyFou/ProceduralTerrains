import { describe, expect, it } from 'vitest';
import { visitRoute } from '../api/src/visit-route.js';

describe('visit route labels', () => {
  it.each([
    ['/fixture-path#/community?code=DEMO%26CODE', '/#/community'],
    ['/?campaign=fixture#/community', '/#/community'],
    ['/#community?code=DEMO', '/#/community'],
    ['/#/docs/getting-started?tab=example', '/#/docs'],
    ['/#/UNITY', '/#/unity'],
    ['/fixture-path#unrecognized', '/'],
    ['/fixture-path?code=DEMO', '/'],
    ['/#/community/fixture-segment', '/'],
    ['/', '/'],
    [undefined, '/'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(visitRoute(input)).toBe(expected);
    expect(visitRoute(expected)).toBe(expected);
  });
});
