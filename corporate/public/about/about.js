(() => {
  const links = [...document.querySelectorAll('.chapter-index a')];
  const parts = links.map(a => document.querySelector(a.hash));
  const header = document.querySelector('header');
  const rail = document.querySelector('.chapter-index');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, pending = false;
  function highlight() {
    pending = false;
    const top = header.offsetHeight + rail.offsetHeight;
    const at = top + Math.max(0, innerHeight - top) * .28;
    let current = 0;
    for (let i = 1; i < parts.length; i++) {
      if (parts[i].getBoundingClientRect().top <= at) current = i;
    }
    if (active === current) return;
    links[active].removeAttribute('aria-current');
    links[current].setAttribute('aria-current','location');
    active = current;
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(highlight);
    }
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  const historyArea = new ResizeObserver(schedule);
  historyArea.observe(document.querySelector('.company-history'));
  // Anchor navigation only. Wheel, swipe, keyboard and history remain native.
  for (const link of [...links, ...document.querySelectorAll('a[href="#top"]')]) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || reduce.matches) return;
      const target = document.querySelector(link.hash);
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      const focus = target === document.documentElement ? parts[0] : target;
      focus.tabIndex = -1;
      focus.focus({preventScroll:true});
      target.scrollIntoView({behavior:'smooth',block:'start'});
    });
  }

  const details = document.getElementById('requisites');
  const copy = document.getElementById('copy-facts');
  const status = details.querySelector('[role=status]');
  copy.hidden = false;
  details.addEventListener('toggle', () => status.textContent = '');
  copy.addEventListener('click', async () => {
    const lines = [...details.querySelectorAll('dl div')].map(row =>
      row.querySelector('dt').textContent + ' ' + row.querySelector('dd').textContent.replaceAll('\u00a0', ' '));
    try {
      await navigator.clipboard.writeText(['ООО «ИИМПАКТ ПЛЮС»', ...lines].join('\n'));
      status.textContent = 'Реквизиты скопированы';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(details.querySelector('dl'));
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Реквизиты выделены. Скопируйте их вручную.';
    }
  });
})();
