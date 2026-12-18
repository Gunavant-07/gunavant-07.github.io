const scheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(value) {
  document.documentElement.dataset.theme = value || (scheme.matches ? 'dark' : 'light');
  document.querySelector('#theme')?.setAttribute('aria-pressed',document.documentElement.dataset.theme === 'dark');
}
function syncTheme() {
  let value;
  try { value = localStorage.getItem('theme'); } catch {}
  applyTheme(value);
}
syncTheme();
scheme.addEventListener('change',syncTheme);
