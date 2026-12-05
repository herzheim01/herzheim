(() => {
  const form = document.querySelector('#accept-form');
  const feedback = document.querySelector('#accept-feedback');
  const api = window.HerzheimAPI?.baseUrl;
  const token = new URLSearchParams(location.search).get('token');

  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    feedback.textContent = 'Der Einladungslink ist ungültig oder unvollständig.';
    form.querySelector('button').disabled = true;
    return;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const password = form.elements.password.value;
    const confirmation = document.querySelector('#confirm-password').value;
    const button = form.querySelector('button');

    if (password.length < 12 || password.length > 128) {
      feedback.textContent = 'Das Passwort muss zwischen 12 und 128 Zeichen lang sein.';
      return;
    }
    if (password !== confirmation) {
      feedback.textContent = 'Die beiden Passwörter stimmen nicht überein.';
      return;
    }
    if (!api) {
      feedback.textContent = 'Die API-Konfiguration wurde nicht gefunden.';
      return;
    }

    button.disabled = true;
    button.textContent = 'Konto wird aktiviert …';
    feedback.textContent = '';

    try {
      const response = await fetch(api + '/auth/accept-invitation', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({token, password})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(data.message || 'Die Einladung konnte nicht angenommen werden.');
      form.innerHTML = '<p style="color:#496e50;font-weight:700">Ihr Administrator-Konto wurde erfolgreich erstellt.</p><a class="save-button" style="display:inline-block;text-decoration:none" href="index.html">Jetzt anmelden</a>';
    } catch (error) {
      feedback.textContent = error.message;
      button.disabled = false;
      button.textContent = 'Konto aktivieren';
    }
  });
})();
