/**
 * Route planning form with client-side validation.
 */

export function validateRouteInput(data) {
  const errors = {};

  if (!data.name || String(data.name).trim().length < 2) {
    errors.name = 'Route name must be at least 2 characters.';
  }

  const elevation = Number(data.elevation);
  if (Number.isNaN(elevation) || elevation < 0 || elevation > 9000) {
    errors.elevation = 'Elevation must be between 0 and 9,000 meters.';
  }

  const slopeAngle = Number(data.slopeAngle);
  if (Number.isNaN(slopeAngle) || slopeAngle < 0 || slopeAngle > 90) {
    errors.slopeAngle = 'Slope angle must be between 0 and 90 degrees.';
  }

  const distance = Number(data.distance);
  if (Number.isNaN(distance) || distance <= 0 || distance > 200) {
    errors.distance = 'Distance must be between 0.1 and 200 km.';
  }

  const snowpack = Number(data.snowpack);
  if (Number.isNaN(snowpack) || snowpack < 1 || snowpack > 5) {
    errors.snowpack = 'Snowpack danger rating must be between 1 and 5.';
  }

  const validAspects = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  if (!validAspects.includes(String(data.aspect).toUpperCase())) {
    errors.aspect = 'Please select a valid slope aspect.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function renderRouteForm(container, onSubmit) {
  if (!container) return;

  container.innerHTML = `
    <form id="route-planner-form" novalidate class="card">
      <h2 style="margin-top:0;">Plan New Route</h2>
      <div class="form-group">
        <label for="route-name">Route Name</label>
        <input id="route-name" name="name" type="text" placeholder="e.g., North Bowl Couloir" required maxlength="80" />
        <p class="field-error" data-error-for="name" role="alert"></p>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="route-elevation">Elevation (m)</label>
          <input id="route-elevation" name="elevation" type="number" min="0" max="9000" value="2450" required />
          <p class="field-error" data-error-for="elevation" role="alert"></p>
        </div>
        <div class="form-group">
          <label for="route-slope">Slope Angle (&deg;)</label>
          <input id="route-slope" name="slopeAngle" type="number" min="0" max="90" value="32" required />
          <p class="field-error" data-error-for="slopeAngle" role="alert"></p>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="route-aspect">Slope Aspect</label>
          <select id="route-aspect" name="aspect" required>
            <option value="N">North (N)</option>
            <option value="NE">Northeast (NE)</option>
            <option value="E">East (E)</option>
            <option value="SE">Southeast (SE)</option>
            <option value="S">South (S)</option>
            <option value="SW">Southwest (SW)</option>
            <option value="W">West (W)</option>
            <option value="NW">Northwest (NW)</option>
          </select>
          <p class="field-error" data-error-for="aspect" role="alert"></p>
        </div>
        <div class="form-group">
          <label for="route-distance">Distance (km)</label>
          <input id="route-distance" name="distance" type="number" step="0.1" min="0.1" max="200" value="6.5" required />
          <p class="field-error" data-error-for="distance" role="alert"></p>
        </div>
      </div>

      <div class="form-group">
        <label for="route-snowpack">Regional Snowpack Danger (1 = Low, 5 = Extreme)</label>
        <select id="route-snowpack" name="snowpack" required>
          <option value="1">1 — Low</option>
          <option value="2" selected>2 — Moderate</option>
          <option value="3">3 — Considerable</option>
          <option value="4">4 — High</option>
          <option value="5">5 — Extreme</option>
        </select>
        <p class="field-error" data-error-for="snowpack" role="alert"></p>
      </div>

      <div class="form-group">
        <label for="route-notes">Field Notes (optional)</label>
        <textarea id="route-notes" name="notes" rows="3" maxlength="400" placeholder="Wind loading, cornice observations, escape routes..."></textarea>
      </div>

      <button type="submit" class="btn btn-primary" style="width:100%;">Calculate Risk &amp; Save Route</button>
    </form>
  `;

  const form = container.querySelector('#route-planner-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelectorAll('[data-error-for]').forEach((el) => { el.textContent = ''; });

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      elevation: Number(formData.get('elevation')),
      slopeAngle: Number(formData.get('slopeAngle')),
      aspect: String(formData.get('aspect') || 'N').toUpperCase(),
      distance: Number(formData.get('distance')),
      snowpack: Number(formData.get('snowpack')),
      notes: String(formData.get('notes') || '').trim()
    };

    const { valid, errors } = validateRouteInput(payload);
    if (!valid) {
      Object.entries(errors).forEach(([field, message]) => {
        const errorEl = form.querySelector(`[data-error-for="${field}"]`);
        if (errorEl) errorEl.textContent = message;
      });
      return;
    }

    onSubmit(payload);
    form.reset();
  });
}
