(() => {
  const box = document.getElementById('requisites');
  const facts = document.getElementById('copy-facts');
  const feedback = box.querySelector('[role=status]');

  const check = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12 5 5 11-11"/></svg>';
  function select(node) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  let timer;
  for (const button of document.querySelectorAll('.copy-line')) {
    button.hidden = false;
    const icon = button.innerHTML;
    const note = button.parentElement.querySelector('.copy-message');
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      for(const status of document.querySelectorAll('.copy-message')) status.textContent = '';
      for (const other of document.querySelectorAll('.copy-line.done')) {
        other.innerHTML = icon;
        other.classList.remove('done');
      }
      try {
        await navigator.clipboard.writeText(button.dataset.value);
        button.classList.add('done');
        button.innerHTML = check;
        note.textContent = button.dataset.value.includes('@') ? 'Почта скопирована' : 'Номер скопирован';
      } catch {
        select(button.closest('.direct-line').querySelector('a'));
        note.textContent = 'Скопируйте выделенный текст';
      }
      timer = setTimeout(() => {
        button.classList.remove('done');
        button.innerHTML = icon;
        note.textContent = '';
      },2400);
    });
  }
  function showDetails() {
    if (location.hash === '#requisites') box.open = true;
  }
  document.querySelectorAll('a[href="#requisites"]').forEach(a=>a.addEventListener('click',showDetails));
  showDetails();
  addEventListener('hashchange',showDetails);
  facts.hidden = false;
  box.addEventListener('toggle', () => feedback.textContent = '');
  facts.addEventListener('click', async () => {
    const lines = [...box.querySelectorAll('dl div')].map(row => row.querySelector('dt').textContent + ' ' + row.querySelector('dd').textContent.replaceAll('\u00a0',' '));
    try {
      await navigator.clipboard.writeText(['ООО «ИИМПАКТ ПЛЮС»', ...lines].join('\n'));
      feedback.textContent = 'Реквизиты скопированы';
    } catch {
      select(box.querySelector('dl'));
      feedback.textContent = 'Скопируйте выделенный текст';
    }
  });
})();
