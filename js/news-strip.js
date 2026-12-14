(() => {
  const strip = document.querySelector('.news-strip');
  const viewport = strip.querySelector('.news-strip-viewport');
  const track = strip.querySelector('.news-strip-track');
  const toggle = strip.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...track.children];
  const latestDate = cards[0]?.querySelector('time');
  if (latestDate) strip.querySelector('.news-strip-current')?.append(latestDate.cloneNode(true));
  const copies = [];
  const readingTime = 3400;
  const slideTime = 650;
  let cycleWidth = 0;
  let slideFrom = 0;
  let slideTo = 0;
  let frame = 0;
  let cycleStart = null;
  let paused = false;
  let visible = false;
  let hovered = false;

  function animate(time) {
    if (cycleStart === null) {
      const cardStep = cycleWidth / cards.length;
      cycleStart = time;
      slideFrom = viewport.scrollLeft % cycleWidth;
      slideTo = Math.min(cycleWidth, (Math.floor((slideFrom + 1) / cardStep) + 1) * cardStep);
    }

    const progress = Math.min(1, (time - cycleStart - readingTime) / slideTime);
    if (progress > 0) {
      const eased = progress * progress * (3 - 2 * progress);
      viewport.scrollLeft = slideFrom + (slideTo - slideFrom) * eased;
    }
    if (progress === 1) {
      if (slideTo === cycleWidth) viewport.scrollLeft = 0;
      cycleStart = null;
    }
    frame = requestAnimationFrame(animate);
  }

  function syncPlayback() {
    const playing = cycleWidth > 0 && visible && !document.hidden && !paused &&
      !hovered && !viewport.matches(':focus-within');
    if (playing && !frame) {
      viewport.scrollLeft %= cycleWidth;
      cycleStart = null;
      frame = requestAnimationFrame(animate);
    } else if (!playing && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function addCopies() {
    for (const card of cards) {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      track.append(copy);
      copies.push(copy);
    }
  }

  function sizeLoop() {
    const progress = cycleWidth ? (viewport.scrollLeft % cycleWidth) / cycleWidth : 0;
    cycleWidth = 0;
    syncPlayback();
    for (const copy of copies.splice(0)) copy.remove();

    const enabled = !motion.matches && cards.length > 1;
    toggle.hidden = !enabled;
    viewport.toggleAttribute('data-loop', enabled);
    if (!enabled || !viewport.clientWidth) return;

    addCopies();
    cycleWidth = copies[0].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    while (cycleWidth > 0 && viewport.scrollWidth < cycleWidth + viewport.clientWidth) addCopies();
    viewport.scrollLeft = cycleWidth * progress;
    syncPlayback();
  }

  function setPaused(value) {
    paused = value;
    toggle.dataset.paused = String(paused);
    toggle.setAttribute('aria-label', paused
      ? 'お知らせの自動送りを再開'
      : 'お知らせの自動送りを一時停止');
    syncPlayback();
  }

  toggle.addEventListener('click', () => setPaused(!paused));
  viewport.addEventListener('pointerenter', event => {
    hovered = event.pointerType === 'mouse';
    syncPlayback();
  });
  viewport.addEventListener('pointerleave', () => {
    hovered = false;
    syncPlayback();
  });
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') setPaused(true);
  }, {passive: true});
  viewport.addEventListener('wheel', event => {
    if (event.deltaX !== 0 || event.shiftKey) setPaused(true);
  }, {passive: true});
  viewport.addEventListener('focusin', syncPlayback);
  viewport.addEventListener('focusout', () => requestAnimationFrame(syncPlayback));
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', sizeLoop);
  new ResizeObserver(sizeLoop).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }, {threshold: .35}).observe(viewport);
})();
