const cards = [...document.querySelectorAll('.profile-card')];
const dialog = document.querySelector('.profile-dialog');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let opener;
let closing = false;

if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    const entering = entries.filter(entry => entry.isIntersecting);
    entering.forEach(({target}, index) => {
      reveals.unobserve(target);
      if (reduceMotion.matches || !target.animate) return;
      target.animate([
        {opacity: .45, transform: 'translateY(16px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 420, delay: index * 75, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards'});
    });
  }, {threshold: .10});
  cards.forEach(card => reveals.observe(card));
}

if (typeof dialog.showModal === 'function') {
  cards.forEach(card => {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click', event => {
      event.preventDefault();
      if (dialog.open) return;
      opener = summary;
      dialog.querySelector('#dialog-title').textContent = card.querySelector('.card-title').textContent;
      dialog.querySelector('.dialog-mark').replaceChildren(summary.querySelector('svg').cloneNode(true));
      dialog.querySelector('.dialog-content').replaceChildren(card.querySelector('.card-body').cloneNode(true));
      document.documentElement.classList.add('sheet-open');
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });

  function dismiss() {
    if (closing || !dialog.open) return;
    if (reduceMotion.matches || !dialog.animate) { dialog.close(); return; }
    closing = true;
    const animation = dialog.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(8px)'}],
      {duration: 145, easing: 'ease-in', fill: 'forwards'});
    animation.finished.then(() => { dialog.close(); animation.cancel(); });
  }
  dialog.querySelector('.dialog-close').addEventListener('click', dismiss);
  dialog.addEventListener('click', event => {
    if (!event.target.closest('a[href^="#"]') || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || event.defaultPrevented) return;
    // Let the browser follow the anchor outside the sheet and restore the
    // previous scroll position if the visitor returns with the Back button.
    opener = null;
    dialog.close();
    document.documentElement.classList.remove('sheet-open');
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  let startedOutside = false;
  function outside(event) {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX >= rect.right ||
      event.clientY < rect.top || event.clientY >= rect.bottom;
  }
  dialog.addEventListener('pointerdown', event => { startedOutside = outside(event); });
  dialog.addEventListener('click', event => { if (startedOutside && outside(event)) dismiss(); });
  dialog.addEventListener('close', () => {
    closing = false;
    document.documentElement.classList.remove('sheet-open');
    opener?.focus({preventScroll: true});
  });
}
