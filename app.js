(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const categories = ['Todos', ...new Set(MENU.map(item => item.category))];
  const categoryRoot = $('#categories');
  const grid = $('#menu-grid');
  const search = $('#search');
  const resultCount = $('#result-count');
  const empty = $('#empty-state');
  const clear = $('#clear-filter');
  const dialog = $('#item-dialog');
  const imageRoot = 'assets/';
  let activeCategory = 'Todos';
  let lastFocused = null;

  const money = item => (item.starting ? 'A partir de ' : '') + item.price.toLocaleString('pt-BR', {style:'currency',currency:'BRL'});
  const make = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text != null) node.textContent = text; return node; };

  function renderCategories() {
    categoryRoot.replaceChildren();
    categories.forEach((name, index) => {
      const button = make('button', 'category-chip' + (name === activeCategory ? ' is-active' : ''), name);
      button.type = 'button'; button.setAttribute('aria-pressed', String(name === activeCategory));
      button.addEventListener('click', () => { activeCategory = name; renderCategories(); renderItems(); });
      categoryRoot.append(button);
    });
  }

  function openDetails(item, origin) {
    lastFocused = origin;
    $('#dialog-title').textContent = item.name;
    $('#dialog-category').textContent = item.category;
    $('#dialog-description').textContent = item.description || 'Consulte os detalhes com a equipe do ArtCafé.';
    $('#dialog-price').textContent = money(item);
    const img = $('#dialog-image');
    if (item.image) { img.src = imageRoot + item.image; img.alt = 'Foto de referência do cardápio: ' + item.name; img.hidden = false; }
    else { img.removeAttribute('src'); img.alt = ''; img.hidden = true; }
    dialog.hidden = false; document.body.classList.add('has-dialog'); $('.dialog-close', dialog).focus();
  }

  function renderItems() {
    const query = search.value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const items = MENU.filter(item => (activeCategory === 'Todos' || item.category === activeCategory) && (item.name + ' ' + item.category + ' ' + (item.description || '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(query));
    grid.replaceChildren();
    items.forEach((item, index) => {
      const card = make('article', 'menu-card');
      card.style.setProperty('--card-index', index % 8);
      const detail = make('button', 'card-open');
      detail.type = 'button'; detail.setAttribute('aria-label', 'Ver detalhes de ' + item.name);
      const visual = make('span', 'card-image');
      if (item.image) {
        const img = document.createElement('img'); img.src = imageRoot + item.image; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; visual.append(img);
      } else {
        const fallback = make('span', 'image-fallback');
        fallback.setAttribute('aria-hidden', 'true'); fallback.textContent = 'A'; visual.append(fallback);
      }
      const badge = make('span', 'card-category', item.category); visual.append(badge);
      const text = make('span', 'card-text');
      text.append(make('span', 'card-name', item.name));
      if (item.description) text.append(make('span', 'card-description', item.description));
      const footer = make('span', 'card-footer'); footer.append(make('b', 'card-price', money(item)), make('span', 'card-arrow', '↗'));
      text.append(footer); detail.append(visual, text); card.append(detail); grid.append(card);
      detail.addEventListener('click', () => openDetails(item, detail));
    });
    resultCount.textContent = items.length + (items.length === 1 ? ' item no cardápio' : ' itens no cardápio');
    empty.hidden = items.length !== 0; grid.hidden = items.length === 0;
    clear.hidden = !query && activeCategory === 'Todos';
  }

  function closeDialog() {
    if (dialog.hidden) return;
    dialog.hidden = true; document.body.classList.remove('has-dialog');
    if (lastFocused) lastFocused.focus();
  }

  renderCategories(); renderItems();
  search.addEventListener('input', renderItems);
  $('#clear-filter').addEventListener('click', () => { search.value = ''; activeCategory = 'Todos'; renderCategories(); renderItems(); search.focus(); });
  $('#empty-reset').addEventListener('click', () => { search.value = ''; activeCategory = 'Todos'; renderCategories(); renderItems(); });
  dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeDialog));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDialog();
    if (event.key === '/' && !dialog.hidden && event.target !== search) { event.preventDefault(); search.focus(); }
    if (event.key === '/' && event.target.tagName !== 'INPUT' && event.target.tagName !== 'TEXTAREA') { event.preventDefault(); search.focus(); }
  });
  document.querySelectorAll('[data-filter-to]').forEach(link => link.addEventListener('click', () => {
    activeCategory = link.getAttribute('data-filter-to'); search.value = ''; renderCategories(); renderItems();
  }));
  const toggle = $('.menu-toggle');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('nav-open', open);
  });
  document.querySelectorAll('.site-header nav a').forEach(link => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('nav-open');
  }));
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold:0.12});
    document.querySelectorAll('.menu-card, .feature-photo, .feature-copy, .visit-copy').forEach(node => { node.classList.add('reveal'); observer.observe(node); });
  }
})();
