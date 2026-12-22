// Set the theme before the stylesheet loads to avoid a flash on page changes.
(() => {
  function readTheme() {
    try {
      return localStorage.getItem('theme');
    } catch {
      return null;
    }
  }
  let saved = readTheme();

  function apply() {
    const dark = saved === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const toggle = document.querySelector('.theme');
    if (!toggle) return;

    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    toggle.setAttribute('aria-label', toggle.title);
    document.dispatchEvent(new Event('themechange'));
  }

  apply();
  // A page restored from history may predate a choice made on another page.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    saved = readTheme();
    apply();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' || event.key === null) {
      saved = event.newValue;
      apply();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme');
    if (!toggle) return;
    toggle.innerHTML = `
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z"/></svg>
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/></svg>`;
    apply();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      saved = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', saved);
      } catch {
        /* Keep this page's selection in memory. */
      }
      apply();
    });
  });
})();
