/**
 * Application-wide constants and default seed routes.
 */

export const STORAGE_KEY = 'avalanche_route_data';
export const SCHEMA_VERSION = 1;

export const VALID_ASPECTS = Object.freeze(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);

export const DEFAULT_ROUTES = Object.freeze([
  {
    id: 'seed-1',
    name: 'Crystal Ridge Traverse',
    elevation: 2380,
    slopeAngle: 26,
    aspect: 'S',
    distance: 7.4,
    snowpack: 2,
    notes: 'Moderate wind effect near ridge crest. Multiple safe tree-line bailouts.'
  },
  {
    id: 'seed-2',
    name: 'North Bowl Couloir',
    elevation: 3120,
    slopeAngle: 38,
    aspect: 'N',
    distance: 5.2,
    snowpack: 3,
    notes: 'Shaded slab prone to persistent weak layers. Confirm local forecast first.'
  },
  {
    id: 'seed-3',
    name: 'Meadow Loop Skin Track',
    elevation: 1890,
    slopeAngle: 18,
    aspect: 'SW',
    distance: 4.8,
    snowpack: 1,
    notes: 'Low-angle touring option ideal for storm days.'
  }
]);
