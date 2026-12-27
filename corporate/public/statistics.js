(() => {
  'use strict';
  const id = 115867823;
  const host = 'https://aimpactplus.ru';
  const prompt = document.querySelector('.stats-choice');
  const controls = document.querySelectorAll('[data-stats-settings]');
  if (!prompt || window.top !== window || location.origin !== host) return;

  const key = 'aimpact.stats.v1';
  const lifetime = 180 * 86400000;
  const brief = document.querySelector('form.brief');
  const popup = document.querySelector('.request-popup');
  const intro = document.querySelector('main > .sequence');
  const status = prompt.querySelector('[data-settings-status]');
  const decline = prompt.querySelector('[data-choice=no]');
  const canonical = document.querySelector('link[rel=canonical]')?.href;
  const roles = /^(?:general|training|navilet|portal|working-group|(?:svc[0-5]-)?(?:operator|agency|region|school|partner|hotel)|svc[0-5])$/;
  let memory;
  let enabled = false;
  let currentScript;
  let expired;
  let pageOnly = false;
  let previous;
  let pending = 0;
  let dismissed = false;
  let decided = false;
  let writing = false;
  // The key holds only a decision and its expiry. Never refresh it on a visit.
  const read = () => {
    let saved = memory;
    let raw;
    try {
      if (!pageOnly) {
        raw = localStorage.getItem(key);
        saved = raw === null ? null : JSON.parse(raw);
      }
    } catch {
      if (raw !== undefined) saved = null;
    }
    const now = Date.now();
    if (saved && ['yes','no'].includes(saved.choice) && Number.isFinite(saved.until) &&
        saved.until > now && saved.until <= now + lifetime) return saved;
    memory = null;
    if (raw !== null && raw !== undefined) {
      // Another tab may already have written a new choice.
      try { if (localStorage.getItem(key) === raw) localStorage.removeItem(key); } catch { /* fail closed */ }
    }
    return null;
  };
  function stop() {
    enabled = false;
    clearTimeout(expired);
    try {
      if (window.ym?.a && Array.isArray(window.ym.a)) window.ym.a.length = 0;
      window.ym?.(id, 'destruct');
      if (!currentScript?.dataset.ready) currentScript?.remove();
      for (const pair of document.cookie.split(';')) {
        const name = pair.split('=')[0].trim();
        if (!/^_ym_[a-z0-9_]+$/i.test(name)) continue;
        for (const scope of ['', '; Domain=aimpactplus.ru']) {
          document.cookie = name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+scope;
        }
      }
    } catch { /* Storage restrictions must not affect forms. */ }
  }
  function scheduleExpiry(saved) {
    clearTimeout(expired);
    if (saved) expired = setTimeout(sync, Math.max(100, Math.min(86400000, saved.until-Date.now())));
  }
  function start() {
    if (enabled || !canonical || !canonical.startsWith(host+'/') || read()?.choice !== 'yes') return;
    // Never initialise on a URL that may carry arbitrary user input.
    if ([...new URLSearchParams(location.search)].some(([k,v]) => {
      if (k === 'utm_source' && v === 'chatgpt.com') return false;
      return !/^utm_(source|medium|campaign|content)$/.test(k) ||
        !/^[a-z][a-z0-9_-]{0,47}$/i.test(v) || /\d{7}/.test(v);
    })) return;
    if (location.hash && !/^#[a-z][a-z0-9-]{0,45}$/i.test(location.hash) &&
        !/^#(?:topic|for)=[a-z0-5-]{1,32}(?:&from=[a-z-]{1,25})?$/.test(location.hash)) return;
    enabled = true;
    const ym = window.ym ||= function () { (ym.a ||= []).push(arguments); };
    ym.l ||= Date.now();
    const url = canonical + location.search;
    let referer = '';
    try { referer = new URL(document.referrer).origin + '/'; } catch { /* direct */ }
    ym(id, 'init', {defer:true, clickmap:false, trackLinks:false, webvisor:false,
      accurateTrackBounce:false, trackHash:false, ecommerce:false, url, referrer:referer});
    ym(id, 'hit', url, {referer, title:document.title});
    if (currentScript?.isConnected) return;
    currentScript = document.createElement('script');
    currentScript.async = true;
    currentScript.onload = e => { e.target.dataset.ready = 'true'; };
    currentScript.onerror = e => e.target.remove();
    currentScript.referrerPolicy = 'no-referrer';
    currentScript.src = 'https://mc.yandex.ru/metrika/tag.js?id='+id;
    document.head.append(currentScript);
  }
  function goal(name, topic) {
    if (!enabled || read()?.choice !== 'yes') return;
    try {
      if (typeof topic === 'string' && roles.test(topic))
        window.ym(id, 'reachGoal', name, {topic});
      else window.ym(id, 'reachGoal', name);
    } catch { /* A blocked counter must not prevent a submission. */ }
  }
  for (const button of controls) {
    button.hidden = false;
    button.addEventListener('click', () => {
      previous = button;
      const on = read()?.choice === 'yes';
      status.textContent = 'Яндекс Метрика ' + (on ? 'включена' : 'выключена');
      status.hidden = false;
      decline.textContent = on ? 'Отключить' : 'Отказаться';
      prompt.hidden = false;
      decline.focus({preventScroll:true});
    });
  }
  const hide = () => {
    prompt.hidden = true;
    previous?.focus({preventScroll:true});
    previous = null;
  };
  prompt.addEventListener('keydown', e => {
    if (e.key === 'Escape') { dismissed = true; hide(); }
  });
  prompt.addEventListener('click', e => {
    const choice = e.target.closest('[data-choice]')?.dataset.choice;
    if (!['no','yes'].includes(choice)) return;
    memory = {choice, until:Date.now()+lifetime};
    try { localStorage.setItem(key,JSON.stringify(memory)); pageOnly = false; } catch {
      pageOnly = true;
      // A refused write must not revive an earlier yes on a subsequent read.
      try { localStorage.removeItem(key); } catch { /* storage disabled */ }
    }
    decided = true;
    hide();
    if (choice === 'yes') start();
    else stop();
    scheduleExpiry(memory);
  });
  // Keep the entire opening sequence, its next buttons and the inline
  // inquiry free. Never open a modal or move focus on scroll.
  const offer = () => {
    pending = 0;
    if (previous) return;
    if (decided || dismissed || !canonical) { prompt.hidden = true; return; }
    const show =
      (intro ? intro.getBoundingClientRect().bottom <= 100 : scrollY > 100) &&
      (!brief || popup?.contains(brief) || brief.getBoundingClientRect().top >= innerHeight ||
        brief.getBoundingClientRect().bottom <= 0);
    if (show && prompt.hidden) {
      status.hidden = true;
      decline.textContent = 'Отказаться';
    }
    if (prompt.hidden === show) prompt.hidden = !show;
  };
  const schedule = () => {
    if (!pending && !previous && !decided && !dismissed) pending = requestAnimationFrame(offer);
  };
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  const sync = () => {
    const saved = read();
    decided = !!saved;
    if (previous) {
      status.textContent = 'Яндекс Метрика ' + (saved?.choice === 'yes' ? 'включена' : 'выключена');
      decline.textContent = saved?.choice === 'yes' ? 'Отключить' : 'Отказаться';
    }
    offer();
    if (saved?.choice === 'yes') start();
    else stop();
    scheduleExpiry(saved);
  };
  window.addEventListener('storage', e => { if (!e.key || e.key===key) { pageOnly = false; memory = null; sync(); } });
  window.addEventListener('pageshow', e => { if(e.persisted) sync(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (enabled || decided || read())) sync(); });
  if (popup) new MutationObserver(() => {
    if (popup.open && !brief?.hidden) goal('lead_open');
  }).observe(popup,{attributes:true,attributeFilter:['open']});
  brief?.addEventListener('input', e => {
    if (!writing && e.target.matches('textarea,input[type="tel"],input[type="email"],input[type="url"]')) {
      writing = true;
      goal('lead_start');
    }
  });
  document.addEventListener('inquiry:accepted', e => {
    writing = false;
    goal('lead_accepted', e.detail);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.protocol === 'tel:') goal('phone_click');
    else if (a.protocol === 'mailto:') goal('email_click');
    else if (a.origin===host && a.pathname.endsWith('/blank.csv')) goal('template_download');
  },true);
  sync();
})();
