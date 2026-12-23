/**
 * Avalanche Route — Main application entry point.
 */

import { getActiveRoute, renderNavigation } from './components/navigation.js';
import { createRiskBadge, createRouteCard, createStatTile } from './components/ui.js';
import { renderRouteForm } from './components/routeForm.js';
import { createEmptyState, createErrorState, createLoadingState } from './components/states.js';
import { showToast, sortRoutes } from './components/ux.js';
import { addRoute, deleteRoute, loadRoutes } from './services/storage.js';
import { fetchAdvisory } from './services/weatherApi.js';
import { formatUserError, registerGlobalErrorHandlers } from './utils/errors.js';
import { debounce, renderListBatched } from './utils/performance.js';
import { escapeHtml, sanitizeText } from './utils/sanitize.js';

const state = {
  route: getActiveRoute(),
  routes: [],
  advisory: null,
  searchQuery: '',
  riskFilter: 'all',
  sortBy: 'risk-desc',
  selectedRouteId: null
};

const headerEl = document.getElementById('site-header');
const mainEl = document.getElementById('main-content');

function getFilteredRoutes() {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = state.routes.filter((item) => {
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.aspect.toLowerCase().includes(query) ||
      item.notes.toLowerCase().includes(query);
    const matchesRisk = state.riskFilter === 'all' || item.riskLevel === state.riskFilter;
    return matchesQuery && matchesRisk;
  });
  return sortRoutes(filtered, state.sortBy);
}

function renderStats() {
  const total = state.routes.length;
  const avgRisk = total
    ? Math.round(state.routes.reduce((sum, r) => sum + r.riskScore, 0) / total)
    : 0;
  const maxElevation = total ? Math.max(...state.routes.map((r) => r.elevation)) : 0;
  const highRiskCount = state.routes.filter((r) => ['high', 'extreme'].includes(r.riskLevel)).length;

  return `
    <div class="stats-row">
      ${createStatTile('Saved Routes', total)}
      ${createStatTile('Avg Risk Score', `${avgRisk}/100`)}
      ${createStatTile('Max Elevation', `${maxElevation} m`)}
      ${createStatTile('High/Extreme', highRiskCount)}
    </div>
  `;
}

function renderAdvisoryPanel() {
  if (!state.advisory) return createLoadingState('Loading regional advisory...');
  const adv = state.advisory;
  return `
    <section class="card" aria-label="Regional avalanche advisory">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
        <h2 style="margin:0;font-size:1.2rem;">Regional Advisory</h2>
        <span class="badge badge-${adv.dangerLevel >= 4 ? 'high' : adv.dangerLevel === 3 ? 'considerable' : adv.dangerLevel === 2 ? 'moderate' : 'low'}">
          Level ${escapeHtml(adv.dangerLevel)}
        </span>
      </div>
      <p style="margin:0.75rem 0;color:var(--text-muted);">${escapeHtml(adv.summary)}</p>
      <div class="route-meta">
        <div><strong>Wind:</strong> ${escapeHtml(adv.wind)}</div>
        <div><strong>Temp:</strong> ${escapeHtml(adv.temperatureC)}&deg;C</div>
      </div>
      <p style="margin:0.5rem 0 0;font-size:0.8rem;color:var(--text-muted);">
        Source: ${adv.offline ? 'Offline fallback guidance' : 'Live advisory feed'}
      </p>
    </section>
  `;
}

function renderSelectedRiskPanel() {
  const selected = state.routes.find((r) => r.id === state.selectedRouteId) || state.routes[0];
  if (!selected) return '';
  return `
    <section class="card" style="margin-top:1.25rem;" aria-label="Selected route risk breakdown">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
        <h2 style="margin:0;font-size:1.15rem;">${escapeHtml(selected.name)}</h2>
        ${createRiskBadge(selected.riskLevel)}
      </div>
      <p style="margin:0.65rem 0 0;font-size:1.75rem;font-weight:800;">
        ${escapeHtml(selected.riskScore)} <span style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ 100 risk score</span>
      </p>
      <p style="margin:0.65rem 0 0;color:var(--text-muted);">${escapeHtml(selected.recommendation)}</p>
    </section>
  `;
}

function renderPlannerView() {
  mainEl.innerHTML = `
    <div class="view-header">
      <h1>Avalanche Route Planner</h1>
      <p>Assess slope angle, aspect, elevation, and snowpack danger before entering backcountry terrain.</p>
    </div>
    ${renderStats()}
    <div class="grid-2">
      <div id="form-slot"></div>
      <div>
        ${renderAdvisoryPanel()}
        ${renderSelectedRiskPanel()}
      </div>
    </div>
  `;

  renderRouteForm(document.getElementById('form-slot'), (payload) => {
    try {
      const sanitized = {
        ...payload,
        name: sanitizeText(payload.name, 80),
        notes: sanitizeText(payload.notes, 400)
      };
      const result = addRoute(sanitized);
      state.routes = result.routes;
      state.selectedRouteId = result.route.id;
      showToast(`Saved "${sanitized.name}" (Risk: ${result.route.riskScore}/100)`, 'success');
      render();
    } catch (err) {
      showToast(formatUserError(err), 'error');
    }
  });
}

function renderRoutesView() {
  mainEl.innerHTML = `
    <div class="view-header">
      <h1>Saved Routes</h1>
      <p>Filter, sort, inspect, and manage your backcountry route plans.</p>
    </div>
    <div class="toolbar">
      <input type="search" id="route-search" placeholder="Search by name, aspect, or notes..." value="${escapeHtml(state.searchQuery)}" aria-label="Search routes" />
      <select id="risk-filter" aria-label="Filter by risk level">
        <option value="all" ${state.riskFilter === 'all' ? 'selected' : ''}>All Risk Levels</option>
        <option value="low" ${state.riskFilter === 'low' ? 'selected' : ''}>Low</option>
        <option value="moderate" ${state.riskFilter === 'moderate' ? 'selected' : ''}>Moderate</option>
        <option value="considerable" ${state.riskFilter === 'considerable' ? 'selected' : ''}>Considerable</option>
        <option value="high" ${state.riskFilter === 'high' ? 'selected' : ''}>High</option>
        <option value="extreme" ${state.riskFilter === 'extreme' ? 'selected' : ''}>Extreme</option>
      </select>
      <select id="route-sort" aria-label="Sort routes">
        <option value="risk-desc" ${state.sortBy === 'risk-desc' ? 'selected' : ''}>Highest Risk First</option>
        <option value="risk-asc" ${state.sortBy === 'risk-asc' ? 'selected' : ''}>Lowest Risk First</option>
        <option value="elevation-desc" ${state.sortBy === 'elevation-desc' ? 'selected' : ''}>Highest Elevation</option>
        <option value="name-asc" ${state.sortBy === 'name-asc' ? 'selected' : ''}>Name (A–Z)</option>
      </select>
    </div>
    <div id="routes-grid" class="grid-cards"></div>
  `;

  const gridEl = document.getElementById('routes-grid');
  const updateGrid = () => {
    const filtered = getFilteredRoutes();
    if (!filtered.length) {
      gridEl.innerHTML = createEmptyState();
      return;
    }
    renderListBatched(gridEl, filtered.map((r) => createRouteCard(r, escapeHtml)));
  };

  updateGrid();

  const searchInput = document.getElementById('route-search');
  searchInput?.addEventListener('input', debounce((e) => {
    state.searchQuery = e.target.value;
    updateGrid();
  }, 150));

  document.getElementById('risk-filter')?.addEventListener('change', (e) => {
    state.riskFilter = e.target.value;
    updateGrid();
  });

  document.getElementById('route-sort')?.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    updateGrid();
  });

  gridEl.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === 'inspect') {
      state.selectedRouteId = id;
      window.location.hash = '#planner';
      state.route = 'planner';
      render();
    } else if (action === 'delete') {
      state.routes = deleteRoute(id);
      if (state.selectedRouteId === id) state.selectedRouteId = null;
      showToast('Route deleted.', 'info');
      updateGrid();
    }
  });
}

function renderSafetyView() {
  mainEl.innerHTML = `
    <div class="view-header">
      <h1>Avalanche Safety Guide</h1>
      <p>Core backcountry decision-making reminders for every tour.</p>
    </div>
    <div class="grid-cards">
      <article class="card">
        <h3>1. Check the Forecast</h3>
        <p style="color:var(--text-muted);">Always review your regional avalanche center bulletin on the morning of departure.</p>
      </article>
      <article class="card">
        <h3>2. Essential Rescue Gear</h3>
        <p style="color:var(--text-muted);">Every partner must carry a transceiver (beacon), shovel, and probe—and practice regularly.</p>
      </article>
      <article class="card">
        <h3>3. Watch Slope Angles</h3>
        <p style="color:var(--text-muted);">Most slab avalanches occur on slopes between 30&deg; and 45&deg;. Manage exposure with low-angle terrain.</p>
      </article>
      <article class="card">
        <h3>4. Group Management</h3>
        <p style="color:var(--text-muted);">Expose only one person at a time in avalanche terrain and regroup in safe islands.</p>
      </article>
    </div>
  `;
}

function renderAboutView() {
  mainEl.innerHTML = `
    <div class="view-header">
      <h1>About Avalanche Route</h1>
      <p>Built as a fast, accessible, offline-capable backcountry route planning tool.</p>
    </div>
    <div class="card">
      <p style="margin-top:0;color:var(--text-muted);">
        Avalanche Route combines terrain factor scoring with local route persistence so you can organize backcountry
        plans cleanly across mobile, tablet, laptop, and desktop screens.
      </p>
      <p style="margin-bottom:0;color:var(--text-muted);">
        Disclaimer: This tool is for educational planning only and does not replace official avalanche forecasts or professional training.
      </p>
    </div>
  `;
}

function render() {
  renderNavigation(headerEl, state.route, (nextRoute) => {
    state.route = nextRoute;
    render();
    mainEl?.focus();
  });

  try {
    if (state.route === 'routes') renderRoutesView();
    else if (state.route === 'safety') renderSafetyView();
    else if (state.route === 'about') renderAboutView();
    else renderPlannerView();
  } catch (err) {
    mainEl.innerHTML = createErrorState(escapeHtml(formatUserError(err)));
  }
}

async function init() {
  registerGlobalErrorHandlers((err) => {
    showToast(formatUserError(err), 'error');
  });

  state.routes = loadRoutes();
  render();

  window.addEventListener('hashchange', () => {
    state.route = getActiveRoute();
    render();
  });

  state.advisory = await fetchAdvisory(null);
  if (state.route === 'planner') {
    renderPlannerView();
  }
}

init();
