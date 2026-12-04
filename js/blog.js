(() => {
  const api = window.HerzheimAPI?.baseUrl;
  const root = document.querySelector('[data-blog-root]');
  if (!api || !root) return;

  const origin = api.replace(/\/api\/?$/, '');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const imageURL = value => {
    if (!value) return '';
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith('/uploads/')) return origin + value;
    return new URL(value, window.location.href).href;
  };

  const formatDate = value => {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' :
      new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  };

  const setMeta = (selector, value) => {
    const element = document.querySelector(selector);
    if (element && value) element.setAttribute('content', value);
  };

  async function loadListing() {
    const response = await fetch(api + '/public/blog');
    if (!response.ok) throw new Error('Blogbeiträge konnten nicht geladen werden.');
    const result = await response.json();
    const posts = result.posts || [];

    if (!posts.length) {
      root.innerHTML = '<div class="blog-empty">Aktuell gibt es noch keine veröffentlichten Beiträge.</div>';
      return;
    }

    root.innerHTML = `
      <div class="blog-grid">
        ${posts.map(post => `
          <article class="blog-card">
            ${post.image_url ? `<a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="blog-card-image"><img src="${escapeHTML(imageURL(post.image_url))}" alt="${escapeHTML(post.image_alt || post.title)}" loading="lazy"></a>` : ''}
            <div class="blog-card-body">
              <span class="blog-date">${escapeHTML(formatDate(post.published_at))}</span>
              <h2><a href="blog-post.html?slug=${encodeURIComponent(post.slug)}">${escapeHTML(post.title)}</a></h2>
              <p>${escapeHTML(post.excerpt || '')}</p>
              <a class="blog-read-more" href="blog-post.html?slug=${encodeURIComponent(post.slug)}">Weiterlesen <b>→</b></a>
            </div>
          </article>
        `).join('')}
      </div>`;
  }

  async function loadArticle() {
    const slug = new URLSearchParams(location.search).get('slug');
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error('Dieser Blogbeitrag wurde nicht gefunden.');
    }

    const response = await fetch(api + '/public/blog/' + encodeURIComponent(slug));
    if (!response.ok) throw new Error('Dieser Blogbeitrag wurde nicht gefunden.');

    const result = await response.json();
    const post = result.post;
    if (!post) throw new Error('Dieser Blogbeitrag wurde nicht gefunden.');

    document.title = (post.meta_title || post.title) + ' | Herzheim';
    setMeta('meta[name="description"]', post.meta_description || post.excerpt || post.title);
    setMeta('meta[property="og:title"]', post.meta_title || post.title);
    setMeta('meta[property="og:description"]', post.meta_description || post.excerpt || post.title);
    if (post.image_url) setMeta('meta[property="og:image"]', imageURL(post.image_url));

    root.innerHTML = `
      <article class="blog-article">
        <header class="blog-article-header">
          <span class="blog-date">${escapeHTML(formatDate(post.published_at))}</span>
          <h1>${escapeHTML(post.title)}</h1>
          ${post.excerpt ? `<p class="blog-article-excerpt">${escapeHTML(post.excerpt)}</p>` : ''}
          <p class="blog-author">Von ${escapeHTML(post.author_name || 'Herzheim')}</p>
        </header>
        ${post.image_url ? `<img class="blog-article-image" src="${escapeHTML(imageURL(post.image_url))}" alt="${escapeHTML(post.image_alt || post.title)}">` : ''}
        <div class="blog-article-content">${escapeHTML(post.content)}</div>
        <a class="btn btn-primary blog-back" href="blog.html">← Zurück zum Blog</a>
      </article>`;
  }

  const showError = message => {
    root.innerHTML = `<div class="blog-empty">${escapeHTML(message)}</div>`;
  };

  (root.dataset.blogRoot === 'article' ? loadArticle() : loadListing())
    .catch(error => {
      console.error('Herzheim Blog:', error);
      showError(error.message || 'Der Blog ist momentan nicht erreichbar.');
    });
})();
