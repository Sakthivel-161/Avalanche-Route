/**
 * Local storage persistence layer with schema versioning and safe error handling.
 */

import { STORAGE_KEY, SCHEMA_VERSION, DEFAULT_ROUTES } from '../constants.js';
import { calculateAvalancheRisk } from '../utils/riskCalculator.js';
import { StorageError } from '../utils/errors.js';

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

function hydrateRoute(raw) {
  const risk = calculateAvalancheRisk(raw);
  return {
    id: String(raw.id || `route-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`),
    name: String(raw.name || 'Untitled Route'),
    elevation: Number(raw.elevation || 0),
    slopeAngle: Number(raw.slopeAngle || 0),
    aspect: String(raw.aspect || 'N').toUpperCase(),
    distance: Number(raw.distance || 0),
    snowpack: Number(raw.snowpack || 1),
    notes: String(raw.notes || ''),
    createdAt: raw.createdAt || new Date().toISOString(),
    riskScore: risk.riskScore,
    riskLevel: risk.riskLevel,
    recommendation: risk.recommendation
  };
}

export function loadRoutes(customStorage) {
  const store = getStorage(customStorage);
  if (!store) return DEFAULT_ROUTES.map(hydrateRoute);

  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = DEFAULT_ROUTES.map(hydrateRoute);
      saveRoutes(seeded, store);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.routes)) {
      return DEFAULT_ROUTES.map(hydrateRoute);
    }
    return parsed.routes.map(hydrateRoute);
  } catch {
    return DEFAULT_ROUTES.map(hydrateRoute);
  }
}

export function saveRoutes(routes, customStorage) {
  const store = getStorage(customStorage);
  if (!store) return;

  try {
    const payload = {
      version: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      routes: routes.map(hydrateRoute)
    };
    store.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    throw new StorageError('Failed to persist routes to local storage.', err);
  }
}

export function addRoute(routeInput, customStorage) {
  const existing = loadRoutes(customStorage);
  const created = hydrateRoute(routeInput);
  const updated = [created, ...existing];
  saveRoutes(updated, customStorage);
  return { route: created, routes: updated };
}

export function deleteRoute(id, customStorage) {
  const existing = loadRoutes(customStorage);
  const updated = existing.filter((item) => item.id !== id);
  saveRoutes(updated, customStorage);
  return updated;
}
