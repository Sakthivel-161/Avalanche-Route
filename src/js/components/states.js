/**
 * Loading, empty, and error state view helpers.
 */

export function createLoadingState(message = 'Loading advisory data...') {
  return `
    <div class="card" role="status" aria-live="polite" style="text-align:center;padding:2rem;">
      <p style="margin:0;color:var(--text-muted);">${message}</p>
    </div>
  `;
}

export function createEmptyState(title = 'No routes found', description = 'Create a new route in the planner or adjust your filters.') {
  return `
    <div class="card" style="text-align:center;padding:2.5rem 1.5rem;">
      <h3 style="margin:0 0 0.4rem;">${title}</h3>
      <p style="margin:0;color:var(--text-muted);">${description}</p>
    </div>
  `;
}

export function createErrorState(message = 'Something went wrong while loading this view.') {
  return `
    <div class="card" role="alert" style="border-color:rgba(239,68,68,0.45);padding:1.5rem;">
      <h3 style="margin:0 0 0.4rem;color:#fca5a5;">Unable to load content</h3>
      <p style="margin:0;color:var(--text-muted);">${message}</p>
    </div>
  `;
}
