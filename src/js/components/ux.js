/**
 * User experience helpers: toast notifications and route sorting.
 */

export function showToast(message, type = 'info', durationMs = 3200) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const safeType = ['success', 'error', 'info'].includes(type) ? type : 'info';
  toast.className = `toast toast-${safeType}`;
  toast.setAttribute('role', safeType === 'error' ? 'alert' : 'status');
  toast.textContent = message;

  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 180ms ease';
    window.setTimeout(() => toast.remove(), 200);
  }, durationMs);
}

export function sortRoutes(routes, sortBy = 'risk-desc') {
  const list = [...routes];
  switch (sortBy) {
    case 'risk-asc':
      return list.sort((a, b) => a.riskScore - b.riskScore);
    case 'name-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case 'elevation-desc':
      return list.sort((a, b) => b.elevation - a.elevation);
    case 'risk-desc':
    default:
      return list.sort((a, b) => b.riskScore - a.riskScore);
  }
}
