/**
 * Lightweight performance helpers for UI rendering and event throttling.
 */

export function debounce(fn, delayMs = 200) {
  let timerId = null;
  return function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, delayMs);
  };
}

export function renderListBatched(container, htmlStrings) {
  if (!container) return;
  const template = document.createElement('template');
  template.innerHTML = htmlStrings.join('');
  container.replaceChildren(template.content.cloneNode(true));
}
