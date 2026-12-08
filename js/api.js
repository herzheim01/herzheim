// Herzheim Backend API Configuration
(() => {
  const isLocal = window.location.hostname === '127.0.0.1' ||
                  window.location.hostname === 'localhost';

  window.HerzheimAPI = {
    baseUrl: isLocal
      ? 'http://localhost:5000/api'
      : 'https://api.herzhiem.de/api'
  };
})();
