// Keep the document scrollbar, chapter links and reading order in the same coordinate system.
(() => {
  const opening = document.querySelector('.sequence');
  const sections = [...opening.querySelectorAll('.chapter')];
  const bar = document.querySelector('header');
  const navToggle = bar.querySelector('.nav-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const last = sections.length - 1;
  // The directory is a click destination only. Gestures after the last scene
  // still belong to the document, and the mosaic has just four poses.
  const directory = document.getElementById('profiles');
  const stops = [...sections, directory];
  const nextLinks = sections.map(section => section.querySelector('[data-step]'));
  function stopY(index) {
    return index === last + 1
      ? directory.getBoundingClientRect().top + scrollY - bar.offsetHeight
      : points[index];
  }
  const tolerance = 2;
  let points = [];
  let fits = false;
  let destination = null;
  let animation = 0;
  let renderedY = scrollY;
  let pending = [];
  let tripDirection = 0;
  let activeStep = -1;
  let settleTimer = 0;
  let lastPosition = scrollY;
  let touch = null;
  let nativeReturn = false;
  let holdingBoundary = false;
  let boundaryTimer = 0;
  let wheelTime = -Infinity;
  let wheelSign = 0;
  let previousMagnitude = 0;
  let fallingEvents = 0;
  let steadyEvents = 0;
  let lastWheelStep = -Infinity;
  let wheelDistance = 0;
  let wheelUsed = false;
  let oppositeDistance = 0;
  let oppositeAt = -Infinity;

  // A small overrun still looks like the last scene. Decide once at the
  // beginning of the gesture, not again on every delta in a native scroll.
  function nearResult(y = scrollY) {
    return y <= points[last] + (points[last] - points[last - 1]) * .25;
  }
  // Only finish a return once most of the available frame belongs to the
  // last chapter. A downward exit and the directory itself stay native.
  function resultInView(y = scrollY) {
    return y > points[last] + tolerance && y - points[last] <= sections[last].offsetHeight / 2;
  }
  function returningFromCards() {
    return destination === last && tripDirection < 0;
  }

  function canPage() {
    return fits && (reduced.matches || opening.classList.contains('is-moving')) && (window.visualViewport?.scale ?? 1) <= 1.01 &&
      !document.documentElement.classList.contains('sheet-open') &&
      navToggle.getAttribute('aria-expanded') !== 'true' && !document.querySelector('dialog[open]');
  }

  const directionalPan = CSS.supports('touch-action', 'pan-x pan-down pinch-zoom');
  function setTouchRegion(y = scrollY) {
    // The browser decides who owns a swipe at touchstart, before JavaScript
    // sees its direction. Leave the exit into the normal document native.
    let region = '';
    if (directionalPan && points.length && canPage() && (destination !== null || nearResult(y))) {
      if (returningFromCards()) region = 'last';
      else if (destination !== null) region = 'chapters';
      else if (y <= points[0] + tolerance) region = 'first';
      else if (y >= points[last] - tolerance) region = 'last';
      else region = 'chapters';
    }
    if (opening.dataset.touchRegion !== region) opening.dataset.touchRegion = region;
    const ready = destination === null && fits && opening.classList.contains('is-moving');
    const active = !ready ? -1 : y >= points[last] - tolerance ? last :
      points.findIndex(point => Math.abs(y - point) <= tolerance);
    if (active === activeStep) return;
    nextLinks[activeStep]?.classList.remove('at-rest');
    nextLinks[active]?.classList.add('at-rest');
    activeStep = active;
  }

  function cancelTrip() {
    cancelAnimationFrame(animation);
    animation = 0;
    destination = null;
    pending = [];
    tripDirection = 0;
    opening.classList.remove('is-paging');
    setTouchRegion();
    scheduleMotionFrame();
  }

  function measurePages() {
    const previous = points;
    points = sections.map(section => section.getBoundingClientRect().top + scrollY - bar.offsetHeight);
    const room = innerHeight - bar.offsetHeight;
    fits = innerHeight >= 520 && sections.every(section => section.offsetHeight <= room + tolerance);
    setTouchRegion();
    if (points.every((y, i) => Math.abs(y - previous[i]) < .5)) {
      if (!fits) cancelTrip();
      return;
    }
    // A browser can adjust scrollY for its old sticky header before firing resize.
    const aligned = previous.findIndex(y =>
      Math.abs(y - scrollY) <= tolerance || Math.abs(y - lastPosition) <= tolerance);
    const keep = destination ?? aligned;
    if (canPage() && keep >= 0) {
      cancelTrip();
      scrollTo({top: stopY(keep), behavior: 'instant'});
    }
    if (!fits) cancelTrip();
  }

  function focusHeading(index) {
    const heading = stops[index].querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
  function finishLink(index, origin) {
    if (!origin) return;
    history.replaceState(null, '', '#' + stops[index].id);
    if (origin === 'keyboard') focusHeading(index);
  }

  function go(index, following = [], origin = '', continuing = false) {
    const from = scrollY;
    if (!continuing) cancelTrip();
    clearTimeout(settleTimer);
    holdingBoundary = false;
    nativeReturn = false;
    const target = stopY(index);
    const distance = target - from;
    if (reduced.matches || Math.abs(distance) <= tolerance) {
      if (continuing) cancelTrip();
      scrollTo({top: target, behavior: 'instant'});
      setTouchRegion();
      finishLink(index, origin);
      return;
    }
    destination = index;
    renderedY = from;
    tripDirection = Math.sign(distance);
    pending = following;
    opening.classList.add('is-paging');
    setTouchRegion();
    let previous = performance.now();
    const extent = Math.abs(distance) / (points[1] - points[0]);
    const entry = index === last && from > points[last] + tolerance;
    const fullDuration = index > last ? 520 : entry ? 360 + 180 * Math.min(1, extent) :
      matchMedia('(max-width:760px)').matches ? 600 : 660;
    const duration = Math.max(140, fullDuration * Math.sqrt(Math.min(1, extent)));
    // Honour distinct swipes without replaying a slow transition for each.
    // Integrate elapsed time to keep the position continuous as the pace changes.
    let t = 0;
    let pace = continuing ? Math.min(duration, 390) : duration;
    function move(now) {
      const elapsed = Math.max(0, now - previous);
      previous = Math.max(previous, now);
      if (pending.length) pace = Math.max(Math.min(duration, 310), pace - elapsed * 3);
      t = Math.min(1, t + elapsed / pace);
      const progress = (1 - Math.cos(Math.PI * t)) / 2;
      const position = from + distance * progress;
      scrollTo({top: position, behavior: 'instant'});
      renderedY = position;
      renderChapter(position);
      if (t < 1) {
        animation = requestAnimationFrame(move);
      } else if (pending.length) {
        // Paint the completed pose, then start the next leg on the next frame.
        const [next, ...rest] = pending;
        go(next, rest, '', true);
      } else {
        cancelTrip();
        finishLink(index, origin);
      }
    }
    animation = requestAnimationFrame(move);
  }

  function neighbor(direction, reach, fromCards = !nearResult()) {
    if (destination !== null) {
      // A reversal while exiting returns to the complete final pose.
      if (destination > last) return direction < 0 ? last : destination;
      const planned = direction === tripDirection ? pending.at(-1) ?? destination : destination;
      return Math.max(0, Math.min(last, planned + direction));
    }
    const y = scrollY;
    if (y > points[last] + tolerance) {
      if (direction > 0) return null;
      // The menu lands exactly at the start of the directory. Own a new
      // upward gesture there even when the device supplies no inertia.
      // Further down the page keep normal scrolling until the boundary.
      if (!fromCards && y - points[last] <= 24) return last - 1;
      return y <= points[last] + sections[last].offsetHeight + tolerance ||
        y - reach <= points[last] + tolerance ? last : null;
    }
    const index = direction > 0
      ? points.findIndex(point => point > y + tolerance)
      : points.findLastIndex(point => point < y - tolerance);
    return index < 0 ? null : index;
  }

  function takeStep(index, direction) {
    if (destination === null) go(index);
    else if (direction !== tripDirection) go(index);
    else if (index !== (pending.at(-1) ?? destination)) pending.push(index);
  }

  function exempt(target) {
    return target instanceof Element &&
      target.closest('dialog[open], [role="dialog"], input, select, textarea, [contenteditable="true"]');
  }

  function onWheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || exempt(event.target) || !canPage() ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    if (!event.cancelable) {
      // A compositor wheel event can already have moved the viewport under
      // the disappearing link. Reverse from the last painted pose, not the
      // overshoot. Outside a trip, leave native scrolling entirely alone.
      if (destination === null || Math.sign(event.deltaY) === tripDirection) return;
      scrollTo({top:renderedY, behavior:'instant'});
    }
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? innerHeight : 1;
    const magnitude = Math.abs(event.deltaY) * unit;
    const direction = Math.sign(event.deltaY);
    const now = event.timeStamp;
    const gap = now - wheelTime;
    // A real reversal can begin with several small deltas. Accumulate them
    // without changing the last accepted direction for a single rebound.
    let intent = magnitude;
    if (direction !== wheelSign && (destination !== null || (gap < 170 && wheelUsed))) {
      oppositeDistance = (now - oppositeAt < 90 ? oppositeDistance : 0) + magnitude;
      oppositeAt = now;
      if (oppositeDistance < 14) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      intent = oppositeDistance;
    }
    oppositeDistance = 0;
    const reversed = direction !== wheelSign;
    // A long rendering frame can separate two events from the same inertia
    // tail. Direction and a decreasing delta distinguish it from a new flick.
    const falling = direction === wheelSign && magnitude < previousMagnitude;
    const tail = gap <= 340 && falling && fallingEvents >= 2 && magnitude < 32;
    // A trackpad can start a new stroke before the preceding inertia ends.
    const newPush = (fallingEvents >= 2 || previousMagnitude <= 4) &&
      magnitude >= Math.max(12, previousMagnitude * 1.65);
    const steady = direction === wheelSign && gap < 170 && magnitude >= 35 &&
      Math.abs(magnitude - previousMagnitude) < 1;
    steadyEvents = steady ? steadyEvents + 1 : 0;
    const repeatNotch = steady && (gap >= 45 || steadyEvents >= 7) &&
      destination === null && now - lastWheelStep > 450;
    const fresh = (gap > 170 && !tail) || newPush || repeatNotch;
    fallingEvents = falling && !fresh ? fallingEvents + 1 : 0;
    previousMagnitude = magnitude;
    wheelTime = now;
    if (fresh || reversed) {
      holdingBoundary = false;
      nativeReturn = false;
      wheelDistance = 0;
      wheelUsed = false;
      wheelSign = direction;
    }
    if (wheelUsed) {
      // The tail of a single flick also belongs to it at the last chapter.
      if (event.cancelable) event.preventDefault();
      return;
    }
    // Back out of an entry from the document without snapping to its current
    // destination again. Let this very wheel event scroll the document.
    if (direction > 0 && returningFromCards()) {
      cancelTrip();
      return;
    }
    const index = neighbor(direction, magnitude, nativeReturn || !nearResult());
    if (index === null) {
      nativeReturn = direction < 0 && scrollY > points[last];
      return;
    }
    if (event.cancelable) event.preventDefault();
    wheelDistance += intent;
    if (wheelDistance < 5) return;
    wheelUsed = true;
    lastWheelStep = now;
    takeStep(index, direction);
  }

  function onTouchStart(event) {
    holdingBoundary = false;
    nativeReturn = false;
    touch = null;
    if (event.touches.length !== 1 || exempt(event.target) || !canPage()) return;
    const finger = event.touches[0];
    const region = opening.contains(event.target) ? opening.dataset.touchRegion : '';
    touch = {region, x: finger.clientX, y: finger.clientY, prev: finger.clientY, fromBelow: !nearResult(), used: false};
  }

  function onTouchMove(event) {
    if (!touch || event.touches.length !== 1 || !canPage()) return;
    if (touch.used) {
      if (event.cancelable) event.preventDefault();
      return;
    }
    const finger = event.touches[0];
    const dy = touch.y - finger.clientY;
    const increment = touch.prev - finger.clientY;
    touch.prev = finger.clientY;
    if (Math.abs(dy) <= Math.abs(touch.x - finger.clientX)) return;
    const direction = Math.sign(dy);
    if (direction > 0 && returningFromCards()) {
      cancelTrip();
      return;
    }
    const index = neighbor(direction, Math.abs(increment), touch.fromBelow);
    const owned = touch.region === 'chapters' ||
      (touch.region === 'first' && direction > 0) || (touch.region === 'last' && direction < 0);
    if (index === null || (!event.cancelable && !owned)) {
      nativeReturn = increment < 0 && touch.fromBelow;
      return;
    }
    if (event.cancelable) event.preventDefault();
    if (Math.abs(dy) < 24) return;
    touch.used = true;
    takeStep(index, direction);
  }

  function onKey(event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
        exempt(event.target) || !canPage()) return;
    const direction = {ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1,
      ' ': event.shiftKey ? -1 : 1}[event.key];
    if (!direction || (event.key === ' ' && event.target.closest?.('button, summary, a'))) return;
    if (direction > 0 && returningFromCards()) {
      cancelTrip();
      return;
    }
    const reach = event.key.startsWith('Arrow') ? 45 : innerHeight * .9;
    const index = neighbor(direction, reach);
    if (index === null) {
      if (event.repeat && keyOwned) event.preventDefault();
      else nativeReturn = direction < 0 && scrollY > points[last];
      return;
    }
    event.preventDefault();
    if (event.repeat) return;
    keyOwned = true;
    takeStep(index, direction);
  }

  // Scrollbar dragging and assistive scrolling keep their native range. Settle
  // only after release, and only between the four opening anchors.
  let dragging = false;
  let dragStart = 0;
  let keyOwned = false;
  function settle(scrolledUp = false) {
    if (!canPage() || dragging || touch || destination !== null || scrollY < 0 || document.hidden) return;
    if (scrollY >= points[last]) {
      if ((nativeReturn || scrolledUp) && resultInView()) go(last);
      return;
    }
    const closest = points.reduce((best, y, i) =>
      Math.abs(y - scrollY) < Math.abs(points[best] - scrollY) ? i : best, 0);
    if (Math.abs(points[closest] - scrollY) > tolerance) go(closest);
  }
  function releaseBoundaryAfterInertia() {
    clearTimeout(boundaryTimer);
    boundaryTimer = setTimeout(() => { holdingBoundary = false; }, 220);
  }
  function enterFromBelow() {
    holdingBoundary = true;
    nativeReturn = false;
    if (touch) touch.used = true;
    else releaseBoundaryAfterInertia();
    scrollTo({top: points[last], behavior: 'instant'});
  }
  function onScroll() {
    let y = scrollY;
    const scrolledUp = y < lastPosition;
    // A native touch fling can continue delivering scroll after the first
    // crossing. Even the last one or two pixels can leave the artwork
    // between poses. Use the actual clamped position for the next gesture.
    if (destination === null && canPage() && ((holdingBoundary && y < points[last] - .5) ||
        (nativeReturn && lastPosition > points[last] && y <= points[last]))) {
      wheelUsed = true;
      enterFromBelow();
      y = scrollY;
    }
    setTouchRegion(y);
    lastPosition = y;
    clearTimeout(settleTimer);
    if (destination === null && y >= 0 && (y < points[last] ||
        ((nativeReturn || scrolledUp) && resultInView(y)))) {
      settleTimer = setTimeout(() => settle(scrolledUp), 170);
    }
  }

  function release() {
    holdingBoundary = false;
    cancelTrip();
    clearTimeout(settleTimer);
    nativeReturn = false;
    oppositeDistance = 0;
    wheelUsed = false;
    wheelTime = -Infinity;
  }
  window.addEventListener('wheel', onWheel, {passive: false});
  window.addEventListener('touchstart', onTouchStart, {passive: true});
  window.addEventListener('touchmove', onTouchMove, {passive: false});
  for (const name of ['touchend', 'touchcancel']) {
    window.addEventListener(name, () => { touch = null; releaseBoundaryAfterInertia(); settleAfterInput(); }, {passive: true});
  }
  window.addEventListener('keydown', event => {
    holdingBoundary = false;
    if (['Tab', 'Home', 'End', 'Escape'].includes(event.key)) release();
    else onKey(event);
  });
  window.addEventListener('keyup', () => { keyOwned = false; });
  window.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') return;
    // A click in the page, or in its enclosing preview, is not a scrollbar drag.
    if (event.clientX >= document.documentElement.clientWidth) {
      release();
      dragging = true;
      dragStart = scrollY;
    }
  });
  function settleAfterInput() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 170);
  }
  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    nativeReturn = scrollY < dragStart && resultInView();
    settleAfterInput();
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  function recoverInput() {
    dragging = false;
    touch = null;
    keyOwned = false;
    holdingBoundary = false;
    wheelUsed = false;
    wheelTime = -Infinity;
    if (!document.hidden) settleAfterInput();
  }
  window.addEventListener('blur', recoverInput);
  document.addEventListener('visibilitychange', recoverInput);
  window.addEventListener('focus', settleAfterInput);
  // Home is a direct destination. Only manual scrolling should scrub the story.
  let homeTransition;
  function skipHome() {
    homeTransition?.skipTransition();
  }
  function returnHome(fromKeyboard) {
    if (location.hash !== '#start') history.replaceState(null, '', '#start');
    if (fromKeyboard) bar.querySelector('.brand').focus({preventScroll:true});
    else if (!bar.contains(document.activeElement)) document.activeElement?.blur?.();
    if (homeTransition) return;
    const jump = () => {
      window.scrollTo({top:0,behavior:'instant'});
      renderChapter(0);
      setTouchRegion();
    };
    if (reduced.matches || scrollY < 50) return jump();
    if (!document.startViewTransition) {
      jump();
      sections[0].animate(
        [{opacity:.35,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],
        {duration:360,easing:'cubic-bezier(.2,.65,.25,1)'});
      return;
    }
    // Keep the header fixed while swapping just the two visible states.
    document.documentElement.classList.add('returning-home');
    homeTransition = document.startViewTransition(jump);
    homeTransition.finished.finally(() => {
      homeTransition = null;
      document.documentElement.classList.remove('returning-home');
    });
  }
  for (const type of ['wheel','touchstart','keydown','pointerdown']) {
    window.addEventListener(type, skipHome, {passive:true,capture:true});
  }
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (bar.contains(anchor)) navToggle.setAttribute('aria-expanded', 'false');
    const step = nextLinks.indexOf(anchor);
    if (step >= 0 && canPage()) {
      event.preventDefault();
      if (destination !== null) return;
      release();
      const next = step + 1;
      go(next, [], event.detail === 0 ? 'keyboard' : 'click');
      return;
    }
    release();
    if (anchor.hash === '#start') {
      event.preventDefault();
      returnHome(event.detail === 0);
    }
  }, true);
  document.addEventListener('close', () => { setTouchRegion(); settleAfterInput(); },true);
  new MutationObserver(() => setTouchRegion()).observe(navToggle,{attributeFilter:['aria-expanded']});
  window.addEventListener('hashchange', release);
  window.addEventListener('pagehide', release);
  window.addEventListener('scroll', onScroll, {passive: true});
  const sizeObserver = new ResizeObserver(measurePages);
  [bar, ...sections].forEach(section => sizeObserver.observe(section));
  // A change to Reduce Motion does not always trigger ResizeObserver.
  // Restore clickable step links after the illustration changes mode.
  reduced.addEventListener('change', () => {
    const target = destination;
    release();
    if (target !== null && reduced.matches) scrollTo({top:stopY(target), behavior:'instant'});
    requestAnimationFrame(measurePages);
  });
  window.addEventListener('resize', measurePages);
  window.visualViewport?.addEventListener('resize', () => {
    if (!canPage() && destination !== null) cancelTrip();
    setTouchRegion();
  });
  measurePages();
})();
