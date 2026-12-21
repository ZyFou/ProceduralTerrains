import assert from 'node:assert/strict';
import { test } from 'node:test';
import fastify from 'fastify';
import cookie from '@fastify/cookie';
import { registerAdminRoutes } from '../src/admin-routes.js';
import { db } from '../src/db.js';

test('visit intake inserts only a route label, including for older clients', async (t) => {
  const app = fastify();
  t.after(() => app.close());
  await app.register(cookie);
  await registerAdminRoutes(app);
  const execute = t.mock.method(db, 'execute', async () => []);

  for (const [path, expected] of [
    ['/?campaign=fixture#/community?code=DEMO', '/#/community'],
    ['/#/community', '/#/community'],
    ['/fixture-path?code=DEMO', '/'],
    [{ unexpected: 'fixture' }, '/'],
  ]) {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/analytics/visit',
      payload: { path },
    });
    assert.equal(response.statusCode, 204, response.body);
    const [sql, values] = execute.mock.calls.at(-1).arguments;
    assert.match(sql, /INSERT INTO visit_events/);
    assert.equal(values[2], expected);
  }
  assert.equal(execute.mock.callCount(), 4);
});
