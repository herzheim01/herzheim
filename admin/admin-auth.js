/* Shared gate for every protected admin page. */
(() => {
  const tokenKey = 'herzheim_breeds_admin_token';
  if (localStorage.getItem(tokenKey)) return;
  const target = `${location.pathname.split('/').pop() || 'index.html'}${location.search || ''}${location.hash || ''}`;
  location.replace(`index.html?returnTo=${encodeURIComponent(target)}`);
})();
