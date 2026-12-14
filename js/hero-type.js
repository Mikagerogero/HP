(() => {
  const params = new URLSearchParams(window.location.search);
  const selection = params.get('hero');
  const panel = document.querySelector('.hero-type');
  const buttons = panel.querySelectorAll('[data-hero-font]');
  const validSelection = [...buttons].some(button => button.dataset.heroFont === selection);
  const root = document.documentElement;
  const comparing = params.has('compare') || validSelection;

  function showTypeface(typeface) {
    root.dataset.heroTypeface = typeface;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.heroFont === typeface));
    }
  }

  showTypeface(validSelection ? selection : 'color');
  panel.hidden = !comparing;
  const layout = root.dataset.siteStructure === 'pages' ? 'pages' : 'single';
  panel.querySelector(`[data-layout="${layout}"]`).setAttribute('aria-current', 'true');

  const title = document.querySelector('#opening-title');
  const illustrations = [
    ['natural', 'opening-hand-drawn', 'hero-ima-hand-drawn.png', title.firstElementChild],
    ['connected', 'opening-connected-art', 'hero-thoughts-thread.png', title],
    ['color', 'opening-color-art', 'hero-color-lettering.png', title],
  ];
  for (const [mode, className, filename, destination] of illustrations) {
    if (!comparing && mode !== 'color') continue;
    const lettering = new Image();
    lettering.className = className;
    lettering.alt = '';
    lettering.addEventListener('load', () => {
      destination.append(lettering);
      root.classList.add(`hero-${mode}-ready`);
    }, {once: true});
    lettering.addEventListener('error', () => {
      panel.querySelector(`[data-hero-font="${mode}"]`).disabled = true;
      if (root.dataset.heroTypeface === mode && mode !== 'color') showTypeface('handwritten');
    }, {once: true});
    lettering.src = `/images/${filename}`;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const typeface = button.dataset.heroFont;
      showTypeface(typeface);
      const url = new URL(window.location.href);
      url.searchParams.set('hero', typeface);
      history.replaceState(history.state, '', url);
      updateLayoutLinks();
    });
  }

  function updateLayoutLinks() {
    for (const link of panel.querySelectorAll('[data-layout]')) {
      const url = new URL(link.href);
      url.searchParams.set('hero', root.dataset.heroTypeface);
      link.href = url.href;
    }
  }
  if (comparing) updateLayoutLinks();
})();
