/**
 * Avalanche risk score calculator (0-100) with strict boundary clamping and NaN guards.
 */

export function clamp(value, min, max) {
  const num = Number(value);
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, num));
}

export function getSlopeFactor(slopeAngle) {
  const angle = clamp(slopeAngle, 0, 90);
  if (angle < 25) return 10;
  if (angle < 30) return 28;
  if (angle <= 45) return 45; // Prime avalanche slab terrain
  if (angle <= 55) return 32;
  return 18; // Steep terrain frequently sluffs
}

export function getAspectFactor(aspect) {
  const normalized = String(aspect || 'N').trim().toUpperCase();
  const weights = {
    N: 15,
    NE: 14,
    NW: 13,
    E: 10,
    W: 9,
    SE: 7,
    SW: 7,
    S: 6
  };
  return weights[normalized] ?? 10;
}

export function getElevationFactor(elevation) {
  const meters = clamp(elevation, 0, 9000);
  if (meters >= 3000) return 15;
  if (meters >= 2200) return 10;
  if (meters >= 1500) return 6;
  return 3;
}

export function getRiskLevel(score) {
  const safeScore = clamp(score, 0, 100);
  if (safeScore >= 85) return 'extreme';
  if (safeScore >= 68) return 'high';
  if (safeScore >= 48) return 'considerable';
  if (safeScore >= 28) return 'moderate';
  return 'low';
}

export function calculateAvalancheRisk(input = {}) {
  const snowpack = clamp(input.snowpack ?? 1, 1, 5);
  const snowpackFactor = (snowpack / 5) * 35;
  const slopeFactor = getSlopeFactor(input.slopeAngle);
  const aspectFactor = getAspectFactor(input.aspect);
  const elevationFactor = getElevationFactor(input.elevation);

  const rawScore = snowpackFactor + slopeFactor + aspectFactor + elevationFactor;
  const riskScore = Math.round(clamp(rawScore, 0, 100));
  const riskLevel = getRiskLevel(riskScore);

  const recommendations = {
    low: 'Generally safe avalanche conditions. Watch for isolated wind slabs in extreme terrain.',
    moderate: 'Heightened avalanche conditions on specific terrain features. Evaluate snowpack carefully.',
    considerable: 'Dangerous avalanche conditions. Conservative route selection and spacing are essential.',
    high: 'Very dangerous avalanche conditions. Avoid all avalanche terrain and steep runout zones.',
    extreme: 'Extraordinary avalanche conditions. Backcountry travel in avalanche terrain is strongly discouraged.'
  };

  return {
    riskScore,
    riskLevel,
    recommendation: recommendations[riskLevel]
  };
}
