/**
 * Responsive navigation bar and hash-based client router.
 */

export const ROUTES = [
  { id: 'planner', label: 'Route Planner', href: '#planner' },
  { id: 'routes', label: 'Saved Routes', href: '#routes' },
  { id: 'safety', label: 'Safety Guide', href: '#safety' },
  { id: 'about', label: 'About', href: '#about' }
];

export function getActiveRoute() {
  const hash = (window.location.hash || '#planner').replace(/^#/, '');
  return ROUTES.some((r) => r.id === hash) ? hash : 'planner';
}

export function renderNavigation(container, activeRoute, onNavigate) {
  if (!container) return;

  const linksHtml = ROUTES.map(
    (route) => `
      <li>
        <a href="${route.href}"
           data-route="${route.id}"
           class="${route.id === activeRoute ? 'active' : ''}"
           ${route.id === activeRoute ? 'aria-current="page"' : ''}>
          ${route.label}
        </a>
      </li>`
  ).join('');

  container.innerHTML = `
    <nav class="nav-bar" aria-label="Primary navigation">
      <a href="#planner" class="brand" data-route="planner">
        <span class="brand-mark" aria-hidden="true">AR</span>
        <span>Avalanche Route</span>
      </a>
      <button type="button"
              class="menu-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded="false"
              aria-controls="primary-nav-links">
        &#9776;
      </button>
      <ul class="nav-links" id="primary-nav-links">
        ${linksHtml}
      </ul>
    </nav>
  `;

  const toggle = container.querySelector('.menu-toggle');
  const list = container.querySelector('#primary-nav-links');

  toggle?.addEventListener('click', () => {
    const isOpen = list.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  container.querySelectorAll('[data-route]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetRoute = link.dataset.route;
      if (list.classList.contains('open')) {
        list.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
      if (window.location.hash !== `#${targetRoute}`) {
        window.location.hash = `#${targetRoute}`;
      }
      onNavigate(targetRoute);
    });
  });
}
