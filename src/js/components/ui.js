/**
 * Reusable UI component builders.
 */

export function createRiskBadge(level) {
  const normalized = String(level || 'low').toLowerCase();
  const allowed = ['low', 'moderate', 'considerable', 'high', 'extreme'];
  const safeLevel = allowed.includes(normalized) ? normalized : 'low';
  const label = safeLevel.charAt(0).toUpperCase() + safeLevel.slice(1);
  return `<span class="badge badge-${safeLevel}">${label}</span>`;
}

export function createStatTile(label, value) {
  return `
    <div class="stat-tile">
      <div class="stat-label">${label}</div>
      <div class="stat-value">${value}</div>
    </div>
  `;
}

export function createRouteCard(route, escapeFn) {
  const safe = typeof escapeFn === 'function' ? escapeFn : (v) => String(v ?? '');
  return `
    <article class="card route-card" data-route-id="${safe(route.id)}">
      <div style="display:flex;justify-content:space-between;align-items:start;gap:0.75rem;">
        <h3 style="margin:0;font-size:1.1rem;">${safe(route.name)}</h3>
        ${createRiskBadge(route.riskLevel)}
      </div>
      <div class="route-meta">
        <div><strong>Elevation:</strong> ${safe(route.elevation)} m</div>
        <div><strong>Slope:</strong> ${safe(route.slopeAngle)}&deg;</div>
        <div><strong>Aspect:</strong> ${safe(route.aspect)}</div>
        <div><strong>Distance:</strong> ${safe(route.distance)} km</div>
        <div><strong>Risk Score:</strong> ${safe(route.riskScore)}/100</div>
        <div><strong>Snowpack:</strong> ${safe(route.snowpack)}/5</div>
      </div>
      ${route.notes ? `<p style="margin:0.5rem 0 1rem;color:var(--text-muted);font-size:0.9rem;">${safe(route.notes)}</p>` : ''}
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" data-action="inspect" data-id="${safe(route.id)}">View Risk</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${safe(route.id)}">Delete</button>
      </div>
    </article>
  `;
}
