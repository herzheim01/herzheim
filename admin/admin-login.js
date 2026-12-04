(() => {
  const root = document.getElementById('admin-app');
  const api = window.HerzheimAPI?.baseUrl;
  const tokenKey = 'herzheim_breeds_admin_token';

  if (!root || !api) return;

  function openDashboard() {
    const destination = new URLSearchParams(location.search).get('returnTo');
    if (destination && !/^https?:/i.test(destination) && !destination.includes('..')) {
      location.replace(destination);
      return;
    }
    const script = document.createElement('script');
    script.src = 'admin.js';
    script.defer = true;
    document.body.appendChild(script);
  }

  function showLogin(message = '') {
    root.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;padding:24px">
        <form id="admin-login" style="width:100%;max-width:420px;padding:32px;background:white;border:1px solid #e5e5e5;border-radius:12px;box-shadow:0 8px 35px #0000000d">
          <h1 style="margin:0 0 8px">Herzheim Admin</h1>
          <p style="margin:0 0 24px">Sign in to manage your website.</p>
          <label style="display:block;margin-bottom:16px">Username or email
            <input name="identifier" required autocomplete="username" style="display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:7px">
          </label>
          <label style="display:block;margin-bottom:16px">Password
            <input name="password" type="password" required autocomplete="current-password" style="display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:7px">
          </label>
          <p id="login-error" style="color:#b33">${message}</p>
          <button type="submit" style="width:100%;padding:13px;cursor:pointer">Log in</button>
        </form>
      </main>`;

    document.getElementById('admin-login').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = form.querySelector('button');
      const error = document.getElementById('login-error');
      button.disabled = true;
      button.textContent = 'Signing in…';

      try {
        const response = await fetch(`${api}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const data = await response.json();
        if (!response.ok || !data.token) throw new Error(data.message || 'Login failed.');
        localStorage.setItem(tokenKey, data.token);
        openDashboard();
      } catch (err) {
        error.textContent = err.message;
        button.disabled = false;
        button.textContent = 'Log in';
      }
    });
  }

  const token = localStorage.getItem(tokenKey);
  if (!token) {
    showLogin();
    return;
  }

  fetch(`${api}/admin/me`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(response => {
    if (!response.ok) throw new Error('Session expired');
    openDashboard();
  }).catch(() => {
    localStorage.removeItem(tokenKey);
    showLogin();
  });
})();
