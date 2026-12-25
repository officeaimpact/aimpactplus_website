(() => {
  const section = document.getElementById('voices');
  const stage = section.querySelector('.voice-stage');
  const slides = [...stage.querySelectorAll('.voice')];
  const controls = section.querySelector('.voice-controls');
  const status = controls.querySelector('[role=status]');
  const count = controls.querySelector('.voice-position');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('header');
  const lead = Math.max(0, slides.findIndex(slide => slide.id === 'voice-barzykin'));
  const size = slides.length;
  const mod = index => (index % size + size) % size;
  const number = value => String(value).padStart(2,'0');
  let position = lead, target = lead, frame = 0, queued = 0;
  let timer, observer, drag, hovering = false, readable = false;
  let step = 1, locked = false;
  const pause = controls.querySelector('.voice-pause');
  section.classList.add('is-carousel');
  section.setAttribute('aria-roledescription','Карусель');
  controls.hidden = false;
  count.lastElementChild.textContent = number(size);

  // The five real figures share one grid cell. Position is a continuous slide
  // index across the loop, so changing direction never creates a second copy.
  function draw(value) {
    position = value;
    for (let i=0; i<size; i++) {
      const offset = mod(i - position + size/2) - size/2;
      const visible = Math.abs(offset) < 1;
      const slide = slides[i];
      if (!visible && slide.style.visibility === 'hidden') continue;
      slide.style.visibility = visible ? 'visible' : 'hidden';
      slide.style.transform = visible ? 'translate3d(' + (offset * step) + 'px,0,0)' : '';
    }
  }
  function mark(manual) {
    const index = mod(target);
    slides.forEach((slide,i) => {
      slide.classList.toggle('is-active', i === index);
      slide.setAttribute('aria-hidden',String(i !== index));
    });
    count.firstElementChild.textContent = number(index + 1);
    count.style.setProperty('--part',(index + 1)/size);
    status.textContent = manual ? (index+1) + ' из ' + size + '. ' +
      slides[index].querySelector('strong').textContent : '';
  }
  function schedule() {
    clearTimeout(timer);
    if (!readable || locked || motion.matches || document.hidden || drag || frame || hovering ||
        controls.querySelector(':focus-visible') || document.querySelector('dialog[open]')) return;
    // Start the full reading interval only after the slide has landed.
    timer = setTimeout(() => turn(1,false), mod(target) === lead ? 6000 : 5000);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(timer);
  }
  function settle(manual) {
    frame = 0;
    target = mod(target);
    draw(target);
    mark(manual);
    if (queued) {
      const delta = queued;
      queued = 0;
      turn(delta,true);
    } else schedule();
  }
  function animate(to,manual,fromDrag=false) {
    stop();
    target = to;
    const start = position;
    const distance = target - start;
    if (motion.matches || Math.abs(distance)<.001) return settle(manual);
    const duration = (fromDrag ? 365 : 540) * Math.max(.45,Math.min(1,Math.sqrt(Math.abs(distance))));
    const begin = performance.now();
    function tick(time) {
      const t = Math.min(1,Math.max(0,(time-begin)/duration));
      if (t === 1) return settle(manual);
      const ease = fromDrag ? 1 - (1-t)**3 : t*t*(3-2*t);
      draw(start + distance*ease);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function turn(direction,manual=true) {
    if (drag) return;
    if (frame && direction*(target-position)>0) {
      queued = direction;
      return;
    }
    queued = 0;
    animate(target+direction,manual);
  }
  function reset() {
    stop();
    queued = 0;
    drag = null;
    stage.classList.remove('dragging');
    target = lead;
    settle(false);
  }

  // Vertical gestures and pinch zoom remain native on touch devices.
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    stop();
    queued = 0;
    const now=performance.now();
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,start:position,
      time:now,offset:0,horizontal:false};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !hovering) {
      hovering = true;
      schedule();
    }
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 6) return;
      if (Math.abs(dx) < Math.abs(dy)*1.15) return release(event,true);
      drag.horizontal = true;
      stage.classList.add('dragging');
    }
    drag.offset = Math.max(-step,Math.min(step,dx));
    if (!motion.matches) draw(drag.start - drag.offset / step);
  });
  stage.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {hovering = false; schedule();}
  });
  function release(event,canceled) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    const state = drag;
    drag = null;
    stage.classList.remove('dragging');
    if (stage.hasPointerCapture(state.id)) stage.releasePointerCapture(state.id);
    const travel = Math.abs(state.offset);
    const velocity = travel / Math.max(1,performance.now()-state.time);
    const commit = !canceled && state.horizontal &&
      (travel >= Math.min(110,step*.17) || (travel>=26 && velocity>.4));
    let end = target;
    if (commit) end = Math.round(state.start) - Math.sign(state.offset);
    else if (state.horizontal) end = Math.round(state.start);
    animate(end,commit,true);
  }
  stage.addEventListener('pointerup', event => release(event,false));
  for (const name of ['pointercancel','lostpointercapture']) stage.addEventListener(name, event => release(event,true));
  window.addEventListener('blur', () => {hovering=false; release(null,true);});
  let wheelAt = -Infinity, wheelDistance = 0, taken = false;
  stage.addEventListener('wheel',event => {
    if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)*1.5) return;
    if (event.cancelable) event.preventDefault();
    const now = performance.now();
    if (now-wheelAt > 180 || wheelDistance*event.deltaX<0) {
      wheelDistance = 0;
      taken = false;
    }
    wheelAt=now;
    wheelDistance+=event.deltaX*(event.deltaMode===0?1:16);
    if (!taken && Math.abs(wheelDistance)>24) {taken=true; turn(Math.sign(wheelDistance));}
  },{passive:false});

  for (const [action,delta] of [['prev',-1],['next',1]]) {
    controls.querySelector('[data-action='+action+']').addEventListener('click',()=>turn(delta));
  }
  controls.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    turn(event.key==='ArrowLeft'?-1:1);
  });
  controls.addEventListener('focusin',schedule);
  controls.addEventListener('focusout',()=>queueMicrotask(schedule));
  pause.addEventListener('click',()=>{
    locked = !locked;
    pause.textContent = locked ? 'Возобновить показ' : 'Приостановить показ';
    schedule();
  });
  document.querySelector('a[href="#voices"]')?.addEventListener('click',event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) reset();
  });
  function observe() {
    observer?.disconnect();
    step = stage.getBoundingClientRect().width + (innerWidth > 760 ? 72 : 32);
    draw(position);
    const top = header.offsetHeight;
    const fit = Math.min(1,Math.max(1,innerHeight-top)/Math.max(1,stage.offsetHeight));
    const start = .9*fit, stopAt=.55*fit;
    observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio === 0) {
          readable = false;
          hovering = false;
          reset();
        } else if (!readable && entry.intersectionRatio >= start) {
          readable = true;
          schedule();
        } else if (readable && entry.intersectionRatio < stopAt) {
          readable = false;
          schedule();
        }
      }
    },{rootMargin:'-'+top+'px 0px 0px',threshold:[0,stopAt,start]});
    observer.observe(stage);
  }
  motion.addEventListener('change',()=>{stop();queued=0;settle(false);});
  document.addEventListener('visibilitychange',schedule);
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',schedule));
  reset();
  const resize = new ResizeObserver(observe);
  resize.observe(stage);
  resize.observe(header);
  window.addEventListener('resize',observe);
})();
