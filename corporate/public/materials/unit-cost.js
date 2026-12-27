/* All values stay in the current document. No form, analytics events or storage. */
(() => {
  const panel = document.querySelector('.cost-panel');
  if (!panel) return;
  const fields = [...panel.querySelectorAll('input')];
  const output = panel.querySelector('output');
  const format = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
  const read = field => {
    const value = field.value.trim().replace(/[\u0020\u00a0\u202f]/g, '');
    const pattern = field.dataset.field === 'cost' ? /^\d{1,12}([,.]\d{1,2})?$/ : /^\d{1,9}$/;
    return pattern.test(value) ? Number(value.replace(',', '.')) : NaN;
  };
  function result(label, amount) {
    const item = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = amount;
    item.append(label, strong);
    return item;
  }
  function calculate() {
    const [cost, incoming, accepted] = fields.map(read);
    fields.forEach(field => field.removeAttribute('aria-invalid'));
    output.removeAttribute('data-error');
    function error(index, message) {
      fields[index].setAttribute('aria-invalid','true');
      output.setAttribute('data-error','');
      output.textContent = message;
    }
    if (!Number.isFinite(cost)) return error(0,'Введите расходы в рублях. Копейки можно указать через запятую.');
    if (!Number.isFinite(incoming)) return error(1,'Укажите целое число запросов без дублей.');
    if (!Number.isFinite(accepted)) return error(2,'Укажите целое число принятых заявок.');
    if (accepted > incoming) return error(2,'Принятых заявок больше, чем запросов. Проверьте числа.');
    if (!incoming) {
      output.textContent = 'Запросов не было. Стоимость и долю принятых заявок рассчитать нельзя.';
      return;
    }
    if (!accepted) {
      output.textContent = 'Принято 0 % заявок. Стоимость одной принятой заявки рассчитать нельзя.';
      return;
    }
    const price = cost / accepted;
    const percent = accepted * 100 / incoming;
    const ratio = percent < 0.01 ? '< 0,01' : (percent > 99.99 && percent < 100 ? '> 99,99' : format.format(percent));
    output.replaceChildren(
      result('За заявку', (price > 0 && price < 0.01 ? '< 0,01' : format.format(price)) + ' ₽'),
      result('Доля принятых',ratio + ' %')
    );
  }
  panel.addEventListener('input', calculate);
  panel.querySelector('button').addEventListener('click', () => {
    fields.forEach(field => {field.value = field.defaultValue;});
    calculate();
  });
  calculate();
  panel.hidden = false;
})();
