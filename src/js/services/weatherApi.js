/**
 * Avalanche / weather advisory API client with timeout and offline fallback.
 */

const DEFAULT_TIMEOUT_MS = 4500;

export const OFFLINE_ADVISORY = Object.freeze({
  source: 'offline-fallback',
  dangerLevel: 2,
  summary: 'Moderate danger on steep leeward aspects above 2,200 m. Verify local avalanche center bulletins.',
  wind: 'NW 25 km/h',
  temperatureC: -4,
  updatedAt: new Date().toISOString()
});

export async function fetchAdvisory(endpoint, { timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = globalThis.fetch } = {}) {
  if (!endpoint || typeof fetchImpl !== 'function') {
    return { ...OFFLINE_ADVISORY, offline: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Advisory service returned HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      source: 'live',
      offline: false,
      dangerLevel: Number(data.dangerLevel ?? OFFLINE_ADVISORY.dangerLevel),
      summary: String(data.summary || OFFLINE_ADVISORY.summary),
      wind: String(data.wind || OFFLINE_ADVISORY.wind),
      temperatureC: Number(data.temperatureC ?? OFFLINE_ADVISORY.temperatureC),
      updatedAt: String(data.updatedAt || new Date().toISOString())
    };
  } catch {
    return { ...OFFLINE_ADVISORY, offline: true };
  } finally {
    clearTimeout(timer);
  }
}
