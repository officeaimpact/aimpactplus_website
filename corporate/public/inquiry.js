(async () => {
  // Project pages use the identical form. Direct links still work without this enhancement.
  const onProject = !document.getElementById('contact');
  if (onProject) {
    try {
      const response = await fetch('../../');
      if (!response.ok) return;
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const source = template.content.querySelector('#contact');
      source.hidden = true;
      document.body.append(source, template.content.querySelector('#data-details'));
    } catch { return; }
  }
  const block = document.getElementById('contact');
  const title = block.querySelector('h2');
  const form = block.querySelector('form');
  const label = form.querySelector('#request-label');
  const message = form.querySelector('textarea');
  const topic = form.querySelector('.topic');
  const removeTopic = topic.querySelector('button');
  const restoreTopic = document.createElement('button');
  restoreTopic.type = 'button';
  restoreTopic.className = 'restore-topic';
  restoreTopic.textContent = 'Вернуть тему';
  restoreTopic.hidden = true;
  topic.after(restoreTopic);
  const email = form.querySelector('#reply');
  const phone = form.querySelector('#phone');
  const consent = form.querySelector('#consent');
  const attach = form.querySelector('.attach');
  const extra = form.querySelector('#brief-extra');
  const brief = form.querySelector('#brief-url');
  const submit = form.querySelector('[type=submit]');
  const fields = [...form.querySelectorAll('input,textarea,button')];
  const network = form.querySelector('.network');
  const status = form.querySelector('[role=status]');
  const received = block.querySelector('.received');
  const privacy = document.getElementById('data-details');
  // Education remains a direct destination on phones, including for visitors
  // who do not identify themselves with a particular organisation.
  const menu = document.querySelector('.nav-toggle');
  const nav = document.getElementById('sections');
  // A real tap target also receives clicks on touch-only WebKit.
  const shade = document.createElement('button');
  shade.type = 'button';
  shade.className = 'nav-shade';
  shade.tabIndex = -1;
  shade.setAttribute('aria-label','Закрыть меню');
  nav.after(shade);
  const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
  const narrowBar = matchMedia('(max-width:760px)');
  const barAction = document.querySelector('.bar .button');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  function arrangeBar() {
    closeMenu();
    // Keep the tab order consistent with the positions of the controls.
    if (narrowBar.matches) menu.before(barAction);
    else nav.after(barAction);
  }
  arrangeBar();
  menu.hidden = false;
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!menuOpen())));
  document.addEventListener('click', event => {
    if (menuOpen() && !menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (menuOpen() && !nav.contains(event.target) && event.target !== menu && event.target !== shade) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuOpen()) {
      closeMenu();
      menu.focus({preventScroll:true});
    }
  });
  window.addEventListener('hashchange', closeMenu);
  narrowBar.addEventListener('change', arrangeBar);
  const general = {
    heading: title.textContent,
    label: label.textContent, example: message.placeholder
  };
  const study = {
    heading: 'Заявка на обучение',
    label: 'Для кого нужна программа и что важно освоить?',
    example: 'Например, хотим научить администраторов отеля разбирать отзывы гостей с помощью ИИ.'
  };
  const contexts = {
    operator: {name: 'Туроператор', example: 'Например, объединить цены и наличие мест от разных поставщиков'},
    agency: {name: 'Турагентство или сеть', example: 'Например, сохранять историю заявки при передаче между офисами'},
    hotel: {name: 'Средство размещения', example: 'Например, передавать просьбы гостей следующей смене'},
    region: {name: 'Регион или ТИЦ', example: 'Например, сверять информацию о маршрутах на сайтах разных ведомств'},
    partner: {name: 'Платформа или партнёр', heading: 'Обсудим пилот',
      example: 'Например, проверить обмен данными между нашей платформой и сервисом бронирования'},
    school: {...study, name: 'Образовательная организация', label: 'Для кого и о чём будет занятие?',
      example: 'Например, практикум для студентов колледжа по проверке ответов ИИ'},
    training: {...study, name: 'Обучение команды'},
    navilet: {name: 'Навылет! AI', heading: 'Обсудим внедрение',
      example: 'Например, принимать заявки с сайта и передавать менеджеру историю разговора'},
    portal: {name: 'ИИ-туризм.рф', heading: 'Обсудим проект',
      example: 'Например, проверить актуальность сведений об объектах одного маршрута'},
    'working-group': {name: 'Рабочая группа', heading: 'Предложите тему',
      label: 'Какой вопрос вы предлагаете обсудить?',
      example: 'Например, кто должен проверить условия отмены бронирования в ответе ИИ'}
  };

  if(window.topicData) contexts.local = window.topicData;
  for (const dialog of document.querySelectorAll('.service-info')) {
    contexts[dialog.id]={name:window.topicData.name+' · '+dialog.querySelector('h2').textContent, example:dialog.dataset.example,...window.serviceBriefs?.[dialog.id]};
  }
// Context in a link is always a known section code. Form inputs never enter a URL.
  const contactPage = document.querySelector('main.contacts');
  let initial = '#contact';
  const organizations = ['operator','agency','hotel','region','school','partner'];
  const products = ['navilet','portal','working-group'];
  const services = {"svc0": "Исследования и консалтинг", "svc1": "Видимость в нейросетях", "svc2": "Внедрение ИИ", "svc3": "Автоматизация процессов", "svc4": "Цифровые продукты", "svc5": "Обучение команд"};
  const isService = s => /^svc[0-5]$/.test(s);
  if (contactPage) {
    const params = new URLSearchParams(location.hash.startsWith('#topic=') ? location.hash.slice(1) : location.search);
    const raw = params.get('topic') || '';
    const from = params.get('from');
    const [service, org] = raw.split('-');
    const isOrg = organizations.includes(raw);
    const isWork = isService(service) && (raw===service || (organizations.includes(org) && raw===service+'-'+org));
    if (isOrg || isWork || products.includes(raw)) {
      let name = isWork ? [org && contexts[org].name,services[service]].filter(Boolean).join(' · ') : contexts[raw].name;
      if ((from==='navilet' && ['operator','agency'].includes(raw)) || (from==='portal' && ['hotel','region'].includes(raw))) {
        name += ' · ' + contexts[from].name;
        document.body.dataset.source = from;
      } else if (raw==='navilet' || raw==='portal') document.body.dataset.source=raw;
      else if (raw==='school' && from==='lab') {
        document.body.dataset.source=from;
        name+=' · Лаборатория туризма и гостеприимства';
      } else if (raw==='svc3-partner' && ['exchange','exchange-product','exchange-process'].includes(from)) {
        document.body.dataset.source=from;
      }
      contexts.local={name};
      document.body.dataset.topic=raw;
      initial='#contact-local';
    }
  } else {
    const destinations = document.querySelectorAll('a.contact-link,footer a.to-contacts');
    function carryTopic() {
      const org=document.body.dataset.audience;
      const code=document.body.dataset.topic || barAction.hash.slice('#contact-'.length);
      if (!organizations.includes(code) && !products.includes(code) && !isService(code) && code!=='svc3-partner') return;
      const source=document.body.dataset.source;
      for(const dest of destinations) {
        const url=new URL(dest.href);
        const context=new URLSearchParams();
        context.set('topic',isService(code)&&organizations.includes(org) ? code+'-'+org : code);
        if(['portal','navilet','lab','exchange','exchange-product','exchange-process'].includes(source) && source!==code)
          context.set('from',source);
        url.hash=context.toString();
        dest.href=url.href;
      }
    }
    carryTopic();
    for(const element of document.querySelectorAll('#who,#forwho'))element.addEventListener('change',carryTopic);
  }
  // Drafts stay in this document. Never persist contacts or remember consent.
  const drafts = new Map();
  let active;
  const resolveTopic = key => key !== 'local' ? key : document.body.dataset.topic +
    (document.body.matches('.service[data-audience]:not([data-audience=""])') ? '-'+document.body.dataset.audience : '');
  function switchDraft(key, custom) {
    const origin = popup.open && trigger?.dataset.case && key !== 'general' ? 'case/'+trigger.dataset.case+'/' : '';
    const next = (custom ? 'custom/' : origin) + resolveTopic(key);
    if (active === next) return;
    if (active && !form.hidden) {
      drafts.set(active, {message:message.value, email:email.value, phone:phone.value,
        channel:method(), attach:!extra.hidden, brief:brief.value, attempt});
    }
    active = next;
    const draft = drafts.get(next);
    attempt = draft?.attempt;
    form.reset();
    form.elements.channel.value = draft?.channel || 'email';
    consent.checked = false;
    message.value = draft?.message || '';
    email.value = draft?.email || '';
    phone.value = draft?.phone || '';
    setChannel();
    setLink(Boolean(draft?.attach));
    brief.value = draft?.brief || '';
    showForm();
  }
  let selected = 'general';
  let pending = false;
  let attempt;
  const reset = received.querySelector('[data-new]');
  const method = () => form.elements.channel.value;
  const reply = () => method() === 'phone' ? phone : email;
  const noDocument = ['general','training','school','working-group','partner'];

  function attachLabel() {
    const custom=popup.open && selected !== 'general' && trigger?.classList.contains('personal') ? 'материалы' : contexts[selected]?.link;
    const name=custom || (noDocument.includes(selected)?'материалы':'описание задачи');
    extra.querySelector('label').textContent=custom?'Ссылка на '+name:'Ссылка на документ';
    attach.querySelector('span').textContent = extra.hidden ? 'Добавить ссылку на ' + name : 'Убрать ссылку';
  }
  function setLink(open) {
    extra.hidden = !open;
    brief.disabled = !open;
    attach.setAttribute('aria-expanded',String(open));
    attachLabel();
    if (!open) {
      brief.value = '';
      problem('brief');
    }
  }
  function setChannel() {
    for (const input of [email,phone]) {
      input.disabled = input.hidden = input !== reply();
      input.removeAttribute('aria-invalid');
    }
    problem('reply');
  }
  function problem(key, text = '') {
    const target = {message, reply:reply(), brief, consent}[key];
    if (!target || !target.id) return;
    if (text) target.setAttribute('aria-invalid','true');
    else target.removeAttribute('aria-invalid');
    const info = form.querySelector('#' + key + '-error');
    info.textContent = text;
    info.hidden = !text;
    return target;
  }
  function notify(text='') {
    network.textContent = text;
    network.hidden = !text;
    submit.querySelector('span').textContent = text ? 'Повторить отправку' : 'Отправить заявку';
  }
  function showForm() {
    received.hidden = true;
    form.hidden = false;
    notify();
    for (const key of ['message','reply','brief','consent']) problem(key);
  }
  const popup = document.createElement('dialog');
  popup.className = 'request-popup';
  popup.setAttribute('aria-labelledby','popup-title');
  popup.innerHTML = '<div class="popup-content"><div class="popup-head"><h2 id="popup-title" tabindex="-1" autofocus></h2><button class="dialog-close" type="button" aria-label="Закрыть форму">×</button></div></div>';
  document.body.append(popup);
  const popupTitle = popup.querySelector('h2');
  const panel = block.querySelector('.inquiry-body');
  const inline = panel.parentNode;
  let trigger;
  let savedY;
  let outerTopic;
  const links = 'a[href*="#contact"]';
  document.querySelectorAll(links).forEach(a=>a.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click', event => {
    const link = event.target.closest(links);
    if (!link || !/^#contact(?:-|$)/.test(link.hash) || event.defaultPrevented ||
        event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
    event.preventDefault();
    if (popup.open || pending) return;
    const details = link.dataset.case && link.closest("details");
    if (details) details.open = true;
    closeMenu();
    trigger = link;
    savedY = scrollY;
    outerTopic = selected;
    block.style.minHeight = block.offsetHeight+'px';
    popup.querySelector('.popup-content').append(panel);
    popup.showModal();
    consent.checked = false;
    problem('consent');
    if (contactPage && link.hash==='#contact') {
      popupTitle.textContent=title.textContent;
      if (form.hidden) showForm();
    } else applyContext(link.hash);
    popup.scrollTop = 0;
    popupTitle.focus({preventScroll:true});
  },true);
  popup.querySelector('button').addEventListener('click',()=>{if (!pending) popup.close()});
  popup.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
  let backdrop = false;
  popup.addEventListener('pointerdown', e=>{backdrop=e.target===popup;});
  popup.addEventListener('click',e=>{if(!pending && backdrop && e.target===popup)popup.close();});
  const handleClose=()=>{
    if(popup.open || !trigger)return;
    inline.append(panel);
    block.style.minHeight='';
    consent.checked = false;
    problem('consent');
    if (!pending && !contactPage) applyContext(outerTopic==='general' ? '#contact' : '#contact-'+outerTopic);
    if (trigger?.isConnected) trigger.focus({preventScroll:true});
    if (Math.abs(scrollY-savedY)>1) scrollTo({top:savedY,behavior:'instant'});
    trigger = null;
  };
  if (window.serviceBriefs || document.body.classList.contains('geo-service')) {
    new MutationObserver(handleClose).observe(popup,{attributes:true,attributeFilter:['open']});
  } else popup.addEventListener('close',handleClose);


  function applyContext(hash, keepDraft = false) {
    const token = trigger?.dataset.case && popup.open && hash===trigger.hash ?
      trigger.dataset.org : hash.startsWith('#contact-') ? hash.slice('#contact-'.length) : '';
    const key = Object.hasOwn(contexts,token) ? token : 'general';
    if (pending) return;
    const context = {...general, ...contexts[key]};
    if (popup.open && trigger?.dataset.case && key !== 'general') {
      const client = trigger.closest('.work-reader, details').querySelector('.client').textContent;
      const subject = trigger.dataset.case === 'operators' ? 'Проверка реестровых номеров' : client;
      context.name += ' · ' + subject;
      context.heading='Обсудим похожую задачу';
      context.label='Какую задачу хотите решить в своей организации?';
      context.example='';
    }
    const custom = popup.open && trigger?.classList.contains('personal') && hash===trigger.hash;
    if (custom){
      context.heading = 'Индивидуальный запрос';
      context.label = 'Что хотите обсудить?';
      context.example = '';
    }
    selected = key;
    // Removing the topic edits the envelope of the open request. Keep its
    // own draft slot, including both contact methods, separate from general.
    if (keepDraft) {
      consent.checked = false;
      problem('consent');
      notify();
    } else {
      switchDraft(key, custom);
    }
    restoreTopic.hidden = !(keepDraft && key === 'general');
    if (popup.open && form.hidden) showForm();
    if (!popup.open || contactPage) {
      title.textContent = context.heading;
    }
    popupTitle.textContent = context.heading;
    label.textContent = context.label;
    message.placeholder = context.example;
    topic.hidden = !context.name;
    topic.querySelector('span').textContent = context.name || '';
    attachLabel();
  }
  function navigate() {
    if (popup.open || pending) return;
    // A copied CTA must work even when its original card is closed.
    if (/^#contact(?:-|$)/.test(location.hash)) {
      const match = [...document.querySelectorAll(links)].find(a => a.hash === location.hash);
      if (match) {
        history.replaceState(history.state,'',location.pathname+location.search);
        match.click();
        return;
      }
    }
    if (onProject) return;
    const atContact = /^#contact(?:-|$)/.test(location.hash);
    if (contactPage && !atContact) return;
    applyContext(atContact ? location.hash : '#contact');
    if (atContact) title.focus({preventScroll:true});
  }
  window.addEventListener('hashchange', navigate);
  window.addEventListener('pageshow', navigate);
  let removedHash;
  removeTopic.addEventListener('click', () => {
    removedHash = popup.open && !contactPage ? trigger.hash : '#contact-' + selected;
    restoreTopic.setAttribute('aria-label', 'Вернуть тему «' + topic.querySelector('span').textContent + '»');
    applyContext('#contact', true);
    restoreTopic.focus({preventScroll:true});
  });
  restoreTopic.addEventListener('click', () => {
    applyContext(removedHash, true);
    removeTopic.focus({preventScroll:true});
  });
// Read the same text as on the standalone page. No page navigation or draft storage.
  const readerTitle = privacy.querySelector('#data-title');
  const body = privacy.querySelector('.reader-body');
  const state = privacy.querySelector('.reader-status');
  const full = privacy.querySelector('.reader-actions a');
  let caller, loading;
  for (const link of form.querySelectorAll('a[data-paper]')) {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls',privacy.id);
    link.addEventListener('click', async event => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey ||
          !privacy.showModal || new URL(link.href).origin !== location.origin) return;
      event.preventDefault();
      if (privacy.open) return;
      caller = link;
      const task = loading = new AbortController();
      readerTitle.textContent = link.dataset.paper === 'consent' ? 'Согласие на обработку персональных данных' : 'Политика обработки персональных данных';
      full.href = link.href;
      body.replaceChildren();
      state.textContent = 'Загружаем документ…';
      privacy.showModal();
      privacy.scrollTop = 0;
      readerTitle.focus({preventScroll:true});
      const timeout = setTimeout(()=>task.abort(),8000);
      try {
        const response = await fetch(link.href, {signal:task.signal,mode:'same-origin',redirect:'error'});
        if (!response.ok) throw new Error();
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        const article = template.content.querySelector('article.paper-body');
        const version = template.content.querySelector('.version');
        if (!article || !version) throw new Error();
        if (loading!==task || !privacy.open) return;
        // A form can also open from the document itself. Avoid duplicate hash targets.
        for (const section of article.querySelectorAll('[id]')) section.removeAttribute('id');
        for (const heading of article.querySelectorAll('h2')) {
          const h = document.createElement('h3');
          h.textContent = heading.textContent;
          heading.replaceWith(h);
        }
        state.textContent = '';
        body.replaceChildren(version,article);
        privacy.scrollTop=0;
      } catch {
        if (loading===task && privacy.open)
          state.textContent = 'Не удалось загрузить документ. Откройте его в новой вкладке или повторите попытку.';
      } finally {clearTimeout(timeout)}
    });
  }
  privacy.querySelector('.dialog-close').addEventListener('click',()=>privacy.close());
  privacy.querySelector('.back-to-form').addEventListener('click',()=>privacy.close());
  privacy.addEventListener('click',event=>{if(event.target===privacy)privacy.close()});
  privacy.addEventListener('close',()=>{
    if (privacy.open) return;
    loading?.abort();
    loading=null;
    body.replaceChildren();
    if (caller?.isConnected) caller.focus({preventScroll:true});
    caller=null;
  });
  attach.addEventListener('click', () => {
    setLink(extra.hidden);
    if (!extra.hidden) brief.focus();
  });
  form.querySelectorAll('[name=channel]').forEach(radio => radio.addEventListener('change', setChannel));
  for (const [field,key] of [[message,'message'],[email,'reply'],[phone,'reply'],[brief,'brief'],[consent,'consent']]) {
    field.addEventListener('input', () => {
      problem(key);
      if (!network.hidden) notify();
    });
  }
  function errors(values) {
    const result = {};
    if (!values.message) result.message = 'Коротко опишите задачу.';
    if (values.brief) {
      try {
        const url = new URL(values.brief);
        if (!/^https?:\/\//i.test(values.brief) || url.username || url.password ||
            /[\s\\]/.test(values.brief)) throw new Error();
      } catch {
        result.brief = 'Вставьте полную ссылку, например https://example.ru, или уберите её.';
      }
    }
    const contact = values.reply;
    if (values.channel === 'email') {
      if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(contact))
        result.reply = 'Проверьте адрес почты. Пример — name@company.ru.';
    } else if (!/^\+?[\d\s().-]+$/.test(contact) || !/^\d{7,15}$/.test(contact.replace(/\D/g,''))) {
      result.reply = 'Проверьте номер телефона и код страны или города.';
    }
    if (!values.consent) result.consent = 'Подтвердите согласие на обработку данных.';
    return result;
  }
  function report(problems) {
    let first;
    for (const key of ['message','brief','reply','consent']) {
      const field = problem(key,problems[key]);
      if (problems[key] && !first) first = field;
    }
    if (problems.form) notify(problems.form);
    if (first) first.focus();
  }
  function lock(busy) {
    pending = busy;
    for (const input of fields) input.disabled = busy || input.hidden;
    if (!busy) brief.disabled = extra.hidden;
    form.setAttribute('aria-busy',String(busy));
    status.textContent = busy ? 'Отправляем заявку' : '';
    submit.querySelector('span').textContent = busy ? 'Отправляем…' : 'Отправить заявку';
  }
  function accepted(reference, inView) {
    drafts.delete(active);
    if (!restoreTopic.hidden) {
      restoreTopic.hidden = true;
      active = undefined;
    }
    attempt = undefined;
    form.reset();
    setLink(false);
    setChannel();
    form.hidden = true;
    received.querySelector('.reference').textContent = 'Номер заявки ' + reference;
    received.hidden = false;
    if (!inView) return;
    received.querySelector('h3').focus({preventScroll:true});
    const box = received.getBoundingClientRect();
    if (box.top < document.querySelector('header').offsetHeight || box.bottom > innerHeight)
      received.scrollIntoView({block:'center',behavior:'instant'});
  }
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (pending || form.hidden) return;
    notify();
    const values = {
      message:message.value.trim(), topic:resolveTopic(selected),
      source:selected === 'general' ? '' : active.startsWith('custom/') ? 'individual' :
        active.startsWith('case/') ? 'case-'+trigger.dataset.case : (document.body.dataset.source || ''),
      reply:reply().value.trim(),
      channel:method(), brief:extra.hidden ? '' : brief.value.trim(), consent:consent.checked
    };
    const invalid = errors(values);
    if (Object.keys(invalid).length) return report(invalid);
    // Keep the same key if a reply was lost after the server committed this exact form.
    const fingerprint = JSON.stringify(values);
    if (attempt?.fingerprint !== fingerprint) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      attempt = {fingerprint,key:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')};
    }
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(), 9500);
    lock(true);
    let response,result;
    try {
      response = await fetch(form.action,{method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...values,key:attempt.key,consentVersion:document.querySelector('meta[name="papers"]').content}),signal:controller.signal,redirect:'error'});
      result = await response.json();
    } catch {
      result = null;
    } finally {
      clearTimeout(timeout);
      lock(false);
    }
    // Completing a slow request must not pull the reader back from another section.
    const box = form.getBoundingClientRect();
    const inView = box.top < innerHeight && box.bottom > document.querySelector('header').offsetHeight;
    if (response?.ok && /^IP-[A-F0-9]{8}$/.test(result?.reference)) {
      accepted(result.reference, inView);
      document.dispatchEvent(new CustomEvent('inquiry:accepted', {detail:values.topic}));
      return;
    }
    if (response?.status === 422 && result?.fields) return report(result.fields);
    notify(result?.error || 'Не удалось подтвердить приём заявки. Данные остались в форме. Проверьте соединение и попробуйте ещё раз.');
    if (inView) submit.focus({preventScroll:true});
  });
  reset.addEventListener('click', () => {
    showForm();
    if (contactPage) applyContext(initial);
    else if (popup.open) applyContext(trigger.hash);
    else applyContext(location.hash);
    message.focus();
  });
  showForm();
  setChannel();
  applyContext(initial);
  navigate();
})();
