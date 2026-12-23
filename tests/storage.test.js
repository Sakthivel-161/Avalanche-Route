import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { loadRoutes, addRoute, deleteRoute } from '../src/js/services/storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

describe('storage service', () => {
  it('seeds default routes when storage is empty', () => {
    const store = createMemoryStorage();
    const routes = loadRoutes(store);
    assert.ok(routes.length >= 3);
    assert.ok(typeof routes[0].riskScore === 'number');
  });

  it('adds and deletes routes consistently', () => {
    const store = createMemoryStorage();
    const { route, routes: afterAdd } = addRoute({
      name: 'West Chute',
      elevation: 2800,
      slopeAngle: 34,
      aspect: 'W',
      distance: 5.5,
      snowpack: 3,
      notes: 'Test note'
    }, store);

    assert.equal(afterAdd[0].name, 'West Chute');
    const afterDelete = deleteRoute(route.id, store);
    assert.ok(!afterDelete.some((r) => r.id === route.id));
  });
});
