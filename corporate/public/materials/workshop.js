(() => {
  const quiz = document.querySelector('.journal .quiz');
  if (quiz) {
    const choices = quiz.querySelectorAll('button[data-feedback]');
    choices.forEach(choice => choice.addEventListener('click', () => {
      choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
      quiz.querySelector('output').textContent = choice.dataset.feedback;
    }));
    quiz.querySelector('details').hidden = true;
    quiz.querySelector('.work-actions').hidden = false;
  }

  const role = document.querySelector('.journal .role-card');
  if (role && navigator.clipboard?.writeText) {
    role.querySelector('.work-actions').hidden = false;
    role.querySelector('button').addEventListener('click', async () => {
      const script = Array.from(role.querySelectorAll('.role-script p'), p => p.textContent).join('\n\n');
      const status = role.querySelector('output');
      try {
        await navigator.clipboard.writeText(script);
        status.textContent = 'Роль скопирована';
      } catch {
        status.textContent = 'Выделите текст инструкции и скопируйте его вручную.';
      }
    });
  }

  const panel = document.querySelector('.journal .scorecard');
  if (!panel) return;
  const inputs = Array.from(panel.querySelectorAll('input[data-try]'));
  const total = panel.querySelector('.score-total');
  const [example, clear] = panel.querySelectorAll('button');
  const actions = panel.querySelector('.work-actions');
  let snapshot = null;
  function render() {
    const showingExample = snapshot !== null;
    for (const attempt of [1, 2]) {
      const column = inputs.filter(input => input.dataset.try === String(attempt));
      const count = column.filter(input => input.checked).length;
      total.children[attempt].textContent = count + '/' + column.length;
    }
    panel.querySelector('.score-info').hidden = !showingExample;
    clear.hidden = showingExample;
    clear.disabled = !inputs.some(input => input.checked);
    example.textContent = showingExample ? 'Вернуть мои отметки' : 'Показать пример';
    inputs.forEach(input => { input.disabled = showingExample; });
  }
  panel.addEventListener('change', render);
  example.addEventListener('click', () => {
    if (snapshot) {
      inputs.forEach((input, index) => { input.checked = snapshot[index]; });
      snapshot = null;
    } else {
      snapshot = inputs.map(input => input.checked);
      inputs.forEach(input => { input.checked = input.dataset.example === '1'; });
    }
    render();
  });
  clear.addEventListener('click', () => {
    inputs.forEach(input => { input.checked = false; });
    render();
    example.focus({preventScroll:true});
  });
  window.addEventListener('pageshow', render);
  render();
  total.hidden = false;
  actions.hidden = false;
})();
