(() => {
  const root = document.querySelector('.group-gallery');
  if (!root) return;
  const strip = root.querySelector('.group-pictures');
  const slides = [...strip.querySelectorAll('button[data-view="group"]')];
  if (slides.length < 2) return;
  const captions = [...root.querySelectorAll('.group-captions small')];
  const meter = root.querySelector('.group-meter span');
  const status = root.querySelector('[role=status]');
  const play = root.querySelector('.group-play');
  const controls = root.querySelector('.group-control');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, visible = false, paused = reduced.matches, hover = false;
  let timer, gesture, skipClick = false, viewing = false;
  controls.hidden = false;
  meter.style.width = 100 / slides.length + '%';

  function schedule() {
    clearTimeout(timer);
    if (!visible || paused || hover || gesture || document.hidden ||
        document.querySelector('dialog[open]') ||
        strip.contains(document.activeElement) ||
        root.querySelector('.group-captions :focus')) return;
    timer = setTimeout(() => select(current + 1), 6000);
  }
  function select(index, manual = false) {
    const next = (index + slides.length) % slides.length;
    const moveFocus = strip.contains(document.activeElement);
    if (next !== current) {
      const previous = slides[current];
      const photo = slides[next];
      photo.removeAttribute('tabindex');
      photo.removeAttribute('aria-hidden');
      photo.classList.add('is-current');
      if (moveFocus) photo.focus({preventScroll: true});
      previous.classList.remove('is-current');
      previous.tabIndex = -1;
      previous.setAttribute('aria-hidden', 'true');
      captions[current].hidden = true;
      captions[next].hidden = false;
      meter.style.transform = 'translateX(' + next * 100 + '%)';
      current = next;
    }
    if (manual) status.textContent = (current + 1) + ' из ' + slides.length + '. ' + slides[current].dataset.title;
    schedule();
  }
  function setPause(value) {
    paused = value;
    play.classList.toggle('paused', paused);
    play.setAttribute('aria-label', paused ? 'Возобновить показ фотографий' : 'Приостановить показ фотографий');
    schedule();
  }
  setPause(paused);
  play.addEventListener('click', () => setPause(!paused));
  reduced.addEventListener('change', () => { if (reduced.matches) setPause(true); });
  controls.querySelector('.prev').onclick = () => select(current - 1, true);
  controls.querySelector('.next').onclick = () => select(current + 1, true);
  root.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    select(current + (e.key === 'ArrowLeft' ? -1 : 1), true);
  });
  slides.forEach((slide, i) => slide.addEventListener('galleryview', () => {
    viewing = true;
    select(i);
  }));
  document.querySelector('.media-viewer')?.addEventListener('close', () => {
    if (viewing) slides[current].focus({preventScroll: true});
    viewing = false;
  });

  strip.addEventListener('pointerdown', e => {
    skipClick = false;
    gesture = e.isPrimary && e.button === 0 ? {id:e.pointerId,x:e.clientX,y:e.clientY} : null;
    schedule();
  });
  strip.addEventListener('pointermove', e => {
    if (gesture?.id !== e.pointerId || Math.abs(e.clientX - gesture.x) < 12) return;
    if (Math.abs(e.clientX - gesture.x) > Math.abs(e.clientY - gesture.y)) {
      strip.setPointerCapture(e.pointerId);
      skipClick = true;
    }
  });
  strip.addEventListener('pointerup', e => {
    if (gesture?.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      skipClick = true;
      select(current + (dx < 0 ? 1 : -1), true);
    } else schedule();
  });
  strip.addEventListener('pointercancel', () => { gesture = null; schedule(); });
  strip.addEventListener('click', e => {
    if (skipClick && e.detail) { e.preventDefault(); e.stopPropagation(); }
    skipClick = false;
  }, true);
  for (const zone of [strip,root.querySelector('.group-captions')]) {
    zone.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    zone.addEventListener('pointerleave', () => { hover = false; schedule(); });
  }
  root.addEventListener('focusin', schedule);
  root.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  const dialogs = new MutationObserver(schedule);
  document.querySelectorAll('dialog').forEach(el => dialogs.observe(el, {attributes:true,attributeFilter:['open']}));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      schedule();
    }, {threshold:[0,.35]}).observe(root);
  } else { visible = true; schedule(); }
})();
