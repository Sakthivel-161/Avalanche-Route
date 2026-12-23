import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateAvalancheRisk, clamp, getRiskLevel } from '../src/js/utils/riskCalculator.js';

describe('riskCalculator', () => {
  it('clamps numeric values within bounds and guards NaN', () => {
    assert.equal(clamp(120, 0, 100), 100);
    assert.equal(clamp(-5, 0, 100), 0);
    assert.equal(clamp(NaN, 10, 50), 10);
  });

  it('returns expected risk levels for score thresholds', () => {
    assert.equal(getRiskLevel(10), 'low');
    assert.equal(getRiskLevel(35), 'moderate');
    assert.equal(getRiskLevel(55), 'considerable');
    assert.equal(getRiskLevel(75), 'high');
    assert.equal(getRiskLevel(92), 'extreme');
  });

  it('calculates higher risk for steep north-facing high-snowpack slopes', () => {
    const safe = calculateAvalancheRisk({ elevation: 1400, slopeAngle: 15, aspect: 'S', snowpack: 1 });
    const dangerous = calculateAvalancheRisk({ elevation: 3200, slopeAngle: 38, aspect: 'N', snowpack: 5 });

    assert.ok(dangerous.riskScore > safe.riskScore);
    assert.equal(safe.riskLevel, 'low');
    assert.ok(['high', 'extreme'].includes(dangerous.riskLevel));
    assert.ok(typeof dangerous.recommendation === 'string' && dangerous.recommendation.length > 0);
  });
});
