const sequence = document.querySelector('.sequence');
const stage = sequence.querySelector('.stage');
const surface = stage.querySelector('.moving');
const chapters = [...sequence.querySelectorAll('.chapter')];
const scenes = chapters.map(chapter => chapter.querySelector('.scene'));
const slots = scenes.map(scene => scene.querySelector('.slot'));
const header = document.querySelector('header');
const coverCopy = sequence.querySelector('.hero-copy');
const coverLink = coverCopy.querySelector('.next');

const pauseButton = document.querySelector('.pause');
const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:520px)');
const phone = matchMedia('(max-width:760px)');
const clamp = t => Math.max(0, Math.min(1,t));
const ease = t => { t = clamp(t); return t*t*(3-2*t); };
const ramp = (t,a,b) => ease((t-a)/(b-a));
const mix = (a,b,t) => a+(b-a)*t;
const turns = (a,b) => ((b-a+540)%360)-180;

function element(tag,parent) {
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  parent.append(node);
  return node;
}
function use(id,parent) {
  const node=element('use',parent);
  node.setAttribute('href','#'+id);
  return node;
}
const poses=['cover','discovery','map','result'].map(name =>
  [...document.getElementById('state-'+name).children].map(node => {
    const {a,b,e,f}=node.transform.baseVal.consolidate().matrix;
    return {x:e,y:f,angle:Math.atan2(b,a)*180/Math.PI,scale:Math.hypot(a,b)};
  }));
const compactCover=[...document.querySelector('#compact-cover').children].map((cell,i) => ({
  ...poses[0][i],
  x:poses[0][i].x+cell.x.baseVal.value,
  y:poses[0][i].y+cell.y.baseVal.value
}));
const definitions = element('defs', surface);
const disc = document.querySelector('#disc-cut circle');
const discX = disc.cx.baseVal.value, discY = disc.cy.baseVal.value;
const discRadius = disc.r.baseVal.value;
const orbitIndex = [...document.getElementById('state-result').children]
  .findIndex(tile => tile.id === 'result-core');

// Give each perimeter piece its own share of the finished circumference.
// Its rounded edge travels with it, including when a gesture is reversed.
const edges = poses[3].map((pose, i) => {
  if (i === orbitIndex) return null;
  const size = document.querySelector('#back-' + i + ' rect');
  const angle = pose.angle * Math.PI / 180;
  const dx = (discX - pose.x) / pose.scale, dy = (discY - pose.y) / pose.scale;
  const cx = dx * Math.cos(angle) + dy * Math.sin(angle);
  const cy = dy * Math.cos(angle) - dx * Math.sin(angle);
  const radius = discRadius / pose.scale;
  const left = size.x.baseVal.value, top = size.y.baseVal.value;
  const openRadius = Math.hypot(
    Math.max(Math.abs(cx - left), Math.abs(cx - left - size.width.baseVal.value)),
    Math.max(Math.abs(cy - top), Math.abs(cy - top - size.height.baseVal.value))
  ) + 1;
  if (openRadius <= radius) return null;
  const clip = element('clipPath', definitions);
  clip.id = 'disc-piece-' + i;
  const circle = element('circle', clip);
  circle.setAttribute('cx', cx);
  circle.setAttribute('cy', cy);
  circle.setAttribute('r', openRadius);
  return {circle, radius, openRadius, id: clip.id};
});
const illustration = element('g', surface);
const wires=use('wires',illustration);
wires.style.strokeDasharray='1';
const material=element('g',illustration);
const tiles=[...document.querySelector('#state-cover').children].map((source,i) => {
  const node=element('g',material);
  if (edges[i]) node.setAttribute('clip-path', 'url(#' + edges[i].id + ')');
  if (i !== orbitIndex) use('back-'+i,node).classList.add('backing');
  const face=source.cloneNode(false);
  face.removeAttribute('transform');
  face.removeAttribute('id');
  node.append(face);
  return node;
});
// The brand rests above the four inner quadrants rather than in a single cell.
material.append(tiles[orbitIndex]);
const sourceLabels=use('source-labels',illustration);
const mapLabels=use('labels',illustration);
const doneLabel=use('done-label',illustration);
// On narrow screens the paragraph remains below the moving illustration while the
// native sections continue to determine distance, anchor positions and reading order.
const reading=document.createElement('div');
reading.className='reading';
stage.append(reading);
const captions=scenes.slice(1).map(scene=>{
  const copy=scene.querySelector('.copy').cloneNode(true);
  // Only the original chapter owns the link. The sticky illustration is aria-hidden.
  copy.querySelector('.ask')?.remove();
  reading.append(copy);
  return copy;
});
let shuffle;
let frame=0, lastTime=0, current=0, idleSeconds=0, paused=false;
let coverObscured=false;
let anchors = [], layouts = [], homeScale = 0;
let lastTrim = -1;
let routes = [];
let routeGeometry = '';
let coverLayout;
let captionBounds = [];
let coverTravel = 0;
let captionSlide = 0;
const routeSteps = 48;
const cached=Array(tiles.length).fill('');
let lastDrawnPosition=NaN;
function boxFor(slot,sceneRect,stageRect) {
  const r=slot.getBoundingClientRect();
  const view=[...slot.querySelectorAll('svg')].find(svg=>svg.getClientRects().length).viewBox.baseVal;
  const scale=Math.min(r.width/view.width,r.height/view.height);
  return {
    x:r.left-stageRect.left+(r.width-view.width*scale)/2-view.x*scale,
    y:r.top-sceneRect.top+(r.height-view.height*scale)/2-view.y*scale,
    scale
  };
}
function progress(y = window.scrollY) {
  const next=anchors.findIndex(a=>a>y);
  if (next===0) return 0;
  if (next<0) return anchors.length-1;
  const leg=next-1;
  // WebKit may round a fractional chapter offset down to an integer scrollY.
  if (y - anchors[leg] < 1) return leg;
  if (anchors[next] - y < 1) return next;
  return leg+clamp((y-anchors[leg])/(anchors[next]-anchors[leg]));
}
function place(node,box) {
  node.setAttribute('transform','translate('+box.x+' '+box.y+') scale('+box.scale+')');
}
function measure() {
  cancelAnimationFrame(frame);frame=0;lastTime=0;
  // Keep the static illustrations and the real CTA if the optional shuffle script did not load.
  const enabled = motion.matches && typeof CoverShuffle === 'function';
  sequence.classList.toggle('is-moving',enabled);
  pauseButton.hidden=!enabled;
  if (!enabled) {
    coverCopy.style.opacity = '';
    coverLink.style.opacity = '';
    coverCopy.style.transform = '';
    coverCopy.style.pointerEvents = '';
    sequence.classList.remove('held-copy','held-desktop');
    return;
  }
  const stageRect=stage.getBoundingClientRect();
  surface.setAttribute('viewBox','0 0 '+stageRect.width+' '+stageRect.height);
  anchors=chapters.map(chapter=>chapter.getBoundingClientRect().top+window.scrollY-header.offsetHeight);
  const frameRects=scenes.map(scene=>scene.getBoundingClientRect());
  const boxes=slots.map((slot,i)=>boxFor(slot,frameRects[i],stageRect));
  const activePoses=phone.matches?[compactCover,...poses.slice(1)]:poses;
  const columns=phone.matches?7:11;
  if (shuffle?.columns!==columns) shuffle=new CoverShuffle(activePoses[0],columns,phone.matches?4:3,orbitIndex);
  layouts=activePoses.map((pose,i)=>pose.map(p=>({
    x:boxes[i].x+p.x*boxes[i].scale,y:boxes[i].y+p.y*boxes[i].scale,
    scale:p.scale*boxes[i].scale,angle:p.angle
  })));
  homeScale=boxes[0].scale;
  place(sourceLabels,boxes[1]);place(wires,boxes[2]);place(mapLabels,boxes[2]);place(doneLabel,boxes[3]);
  const curtain=slots[1].getBoundingClientRect().bottom-frameRects[1].top+12;
  stage.style.setProperty('--curtain-h',curtain+'px');
  const copyHeight=Math.max(...scenes.slice(1).map(scene=>scene.querySelector('.copy').offsetHeight));
  const fits=stageRect.height-curtain-48>=copyHeight;
  sequence.classList.toggle('held-copy',phone.matches && fits);
  const copyRects=scenes.slice(1).map(scene=>scene.querySelector('.copy').getBoundingClientRect());
  const desktopFits=copyRects.every((r,i)=>{
    const y=r.top-frameRects[i+1].top;
    return y>=0 && y+r.height<=stageRect.height;
  });
  sequence.classList.toggle('held-desktop',!phone.matches && desktopFits);
  const pagesFit = chapters.every(chapter => chapter.offsetHeight <= stageRect.height + 2);
  if (!pagesFit || !(phone.matches ? fits : desktopFits)) {
    sequence.classList.remove('is-moving', 'held-copy', 'held-desktop');
    coverCopy.style.opacity = '';
    coverLink.style.opacity = '';
    coverCopy.style.transform = '';
    coverCopy.style.pointerEvents = '';
    pauseButton.hidden = true;
    return;
  }
  copyRects.forEach((rect,i)=>{
    captions[i].style.setProperty('--caption-x',rect.left-stageRect.left+'px');
    captions[i].style.setProperty('--caption-y',rect.top-frameRects[i+1].top+'px');
    captions[i].style.setProperty('--caption-w',rect.width+'px');
  });
  captionBounds = copyRects.map(rect => ({
    left: rect.left - stageRect.left, right: rect.right - stageRect.left,
    top: reading.offsetTop
  }));
  const spaceAbove = coverCopy.offsetTop;
  coverTravel = Math.min(28, Math.max(0, spaceAbove - 6));
  captionSlide = phone.matches ? 0 : Math.min(stageRect.width * .045, 65);
  current = progress();
  // ResizeObserver, fonts and pageshow can all report the same geometry.
  // Keep a partially travelled cover path until the artwork actually moves.
  const geometry = [columns, ...boxes.flatMap(b => [b.x, b.y, b.scale])].join(',');
  if (routeGeometry !== geometry) {
    routes = [null, planRoutes(1), planRoutes(2)];
    routeGeometry = geometry;
  }
  lastDrawnPosition = NaN;
  cached.fill('');
  draw();
  scheduleMotionFrame();
}

// These paths are measured once per layout. Give pieces that would pass
// through each other a curved detour in the plane of the illustration.
function planRoutes(leg) {
  const origin = leg === 0 ? coverLayout : layouts[leg];
  const target = layouts[leg + 1];
  const center = layout => layout.reduce((sum, p) => sum + p.x, 0) / layout.length;
  const from = center(origin), to = center(target);
  const top = layout => Math.min(...layout.map(p => p.y - p.scale * 50));
  const rise = leg === 0 ? Math.max(0, top(origin) - top(target)) : 0;
  const paths = origin.map((a, i) => {
    const b = target[i];
    return Array.from({length: routeSteps + 1}, (_, k) => {
      const t = k / routeSteps;
      // The blue centre leads the crossing. Open a little space around each
      // turning piece, then let its edges meet the grid again as it lands.
      const turn = Math.sin(Math.PI * t);
      if (leg === 2 && i === orbitIndex) {
        // The small mark grows to its final diameter once. Keep the desktop
        // crossing in step with its neighbours, then let them settle around it.
        const seat = ramp(t, 0, .92);
        const travel = phone.matches ? seat : mix(t, ease(t), .54);
        return {x: mix(a.x, b.x, travel), y: mix(a.y, b.y, travel),
          radius: 50 * mix(a.scale, b.scale, seat)};
      }
      const size = i === orbitIndex ? 1 + .34 * turn : 1 - (leg === 0 ? .45 : .23) * turn;
      const travel = phone.matches || leg === 0 ? t : mix(t, ease(t), .54);
      const relativeX = mix(a.x - from, b.x - to, t);
      const gather = phone.matches ? 1 : 1 - turn * .16;
      return {
        x: mix(from, to, travel) + relativeX * gather,
        // Keep relative paths intact while the cover fades above the board.
        y: mix(a.y, b.y, t) + rise * t * (1 - ease(t)),
        radius: 50 * mix(a.scale, b.scale, t) * size
      };
    });
  });
  // The inner pieces intentionally tuck under the core. Ease out collision
  // detours as they dock to avoid a last-frame snap in either direction.
  const approach = leg === 2 ? paths.map(path => path.map(({x,y}) => ({x,y}))) : null;
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < paths.length; i++) {
      for (let j = i + 1; j < paths.length; j++) {
        const first = paths[i], second = paths[j];
        let deepest = 1, missing = 0;
        for (let k = 1; k < routeSteps; k++) {
          const a = first[k], b = second[k];
          const span = (a.radius + b.radius) * 1.05;
          const limit = span - missing;
          const dx = a.x - b.x, dy = a.y - b.y;
          const squared = dx * dx + dy * dy;
          if (limit > 0 && squared < limit * limit) {
            missing = span - Math.sqrt(squared);
            deepest = k;
          }
        }
        if (missing < 1) continue;
        const k = deepest, a = first[k], b = second[k];
        // Bend across the relative direction of travel so the pieces pass
        // on opposite sides without flipping sides halfway through a gesture.
        const vx = first[k+1].x - first[k-1].x - second[k+1].x + second[k-1].x;
        const vy = first[k+1].y - first[k-1].y - second[k+1].y + second[k-1].y;
        const dx = a.x - b.x, dy = a.y - b.y;
        const speed = Math.hypot(vx, vy);
        let nx = speed > .1 ? -vy / speed : dx / (Math.hypot(dx, dy) || 1);
        let ny = speed > .1 ? vx / speed : dy / (Math.hypot(dx, dy) || 1);
        if (dx * nx + dy * ny < 0) { nx = -nx; ny = -ny; }
        const share = i === orbitIndex ? 0 : j === orbitIndex ? 1 : b.radius / (a.radius + b.radius);
        const start = Math.max(0, k - 13), end = Math.min(routeSteps, k + 13);
        for (let h = start + 1; h < end; h++) {
          const w = h < k ? ease((h-start)/(k-start)) : ease((end-h)/(end-k));
          const shift = missing * w;
          first[h].x += nx * shift * share;
          first[h].y += ny * shift * share;
          second[h].x -= nx * shift * (1-share);
          second[h].y -= ny * shift * (1-share);
        }
      }
    }
  }
  // A detour can bring neighbours closer together. Relax the remaining tight
  // spots along the path and smooth each correction across adjacent samples.
  for (let pass = 0; pass < 8; pass++) {
    for (let k = 1; k < routeSteps; k++) {
      for (let i = 0; i < paths.length; i++) {
        const a = paths[i][k];
        for (let j = i + 1; j < paths.length; j++) {
          const b = paths[j][k];
          let dx = a.x - b.x, dy = a.y - b.y;
          const clearance = (a.radius + b.radius) * 1.07;
          // Two small pieces can trade places between samples. Test the
          // nearest point of that segment as well as each sample itself.
          const nextA = paths[i][k + 1], nextB = paths[j][k + 1];
          const vx = nextA.x - nextB.x - dx, vy = nextA.y - nextB.y - dy;
          if (Math.abs(dx) > clearance + Math.abs(vx) || Math.abs(dy) > clearance + Math.abs(vy)) continue;
          const along = -(vx * dx + vy * dy) / (vx * vx + vy * vy || 1);
          const crossing = along > 0 && along < 1;
          if (crossing) {
            dx += vx * along;
            dy += vy * along;
          }
          if (dx * dx + dy * dy >= clearance * clearance) continue;
          const push = clearance / Math.max(.001, Math.hypot(dx, dy)) - 1;
          const share = i === orbitIndex ? 0 : j === orbitIndex ? 1 : .5;
          a.x += dx * push * share;
          a.y += dy * push * share;
          b.x -= dx * push * (1-share);
          b.y -= dy * push * (1-share);
          if (crossing && k + 1 < routeSteps) {
            nextA.x += dx * push * share;
            nextA.y += dy * push * share;
            nextB.x -= dx * push * (1-share);
            nextB.y -= dy * push * (1-share);
          }
        }
      }
    }
    // Ease off smoothing on the last passes so it doesn't undo clearance.
    const weight = pass < 6 ? .25 : .1;
    for (const path of paths) {
      for (let k = 1; k < routeSteps; k++) {
        const point = path[k];
        point.x += (path[k-1].x + path[k+1].x - 2 * point.x) * weight;
        point.y += (path[k-1].y + path[k+1].y - 2 * point.y) * weight;
      }
    }
  }
  if (approach) paths.forEach((path, i) => {
    for (let k = 1; k < routeSteps; k++) {
      const dock = ramp(k / routeSteps, .64, .98);
      if (!dock) continue;
      const base = approach[i][k];
      path[k].x = mix(path[k].x, base.x, dock);
      path[k].y = mix(path[k].y, base.y, dock);
    }
  });
  return paths;
}

function coverPose(i) {
  const base = layouts[0][i];
  const [dx, dy] = shuffle.offset(i, idleSeconds, 100 * homeScale);
  return {...base, x: base.x + dx, y: base.y + dy};
}

function paintTile(i, x, y, angle, scale) {
  const transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) +
    'px) rotate(' + angle.toFixed(2) + 'deg) scale(' + scale.toFixed(4) + ')';
  if (transform === cached[i]) return;
  tiles[i].style.transform = transform;
  cached[i] = transform;
}

function drawPieces(leg, phase) {
  if (leg === 0 && !routes[0]) {
    // Capture the board once. If a gesture reverses, every tile travels back
    // to the very same point, including a tile halfway through an idle move.
    coverLayout = layouts[0].map((_, i) => coverPose(i));
    routes[0] = planRoutes(0);
  }
  const origin = leg === 0 ? coverLayout : layouts[leg];
  const target = layouts[leg + 1];
  const sample = phase * routeSteps;
  const k = Math.min(Math.floor(sample), routeSteps - 1);
  const fraction = sample - k;
  const bounds = {left: Infinity, right: -Infinity, bottom: -Infinity};
  routes[leg].forEach((path, i) => {
    const a = path[k], b = path[k + 1];
    const x = mix(a.x, b.x, fraction);
    const y = mix(a.y, b.y, fraction);
    const radius = mix(a.radius, b.radius, fraction);
    const start = origin[i].angle;
    const angle = start + turns(start, target[i].angle) * phase;
    paintTile(i, x, y, angle, radius / 50);
    const radians = angle * Math.PI / 180;
    const edge = radius * (Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians)));
    bounds.left = Math.min(bounds.left, x - edge);
    bounds.right = Math.max(bounds.right, x + edge);
    bounds.bottom = Math.max(bounds.bottom, y + edge);
  });
  return bounds;
}

function drawCopy(leg, phase, bounds) {
  // The hero leaves in one piece. Keep the two captions on separate portions
  // of the timeline even when the user turns round during a transition.
  const hero = leg === 0 ? 1 - ramp(phase, .015, .42) : 0;
  const shift = (anchors[1] - anchors[0]) * phase - coverTravel * (1 - hero);
  coverCopy.style.opacity = hero;
  coverLink.style.opacity = leg === 0 ? 1 - ramp(phase, 0, .15) : 0;
  coverCopy.style.transform = hero > 0 ? 'translateY(' + shift + 'px)' : '';
  coverCopy.style.pointerEvents = hero > .5 ? '' : 'none';
  const pause = leg === 0 ? 1 - ramp(phase, 0, .055) : 0;
  pauseButton.style.opacity = pause;
  pauseButton.style.visibility = pause > .05 ? '' : 'hidden';

  captions.forEach((caption, i) => {
    const chapter = i + 1;
    const incoming = chapter === leg + 1;
    let opacity = 0, x = 0, y = 0;
    if (incoming || chapter === leg) {
      const distance = incoming ? 1 - phase : phase;
      const column = captionBounds[i];
      if (phone.matches) {
        const fade = ramp(distance, .045, .5);
        opacity = 1 - fade;
        y = (incoming ? 1 : -1) * 16 * fade;
        if (leg === 0) y = Math.max(y, bounds.bottom + 18 - column.top);
      } else {
        const fade = ramp(distance, .01, .36);
        x = (chapter === 2 ? -1 : 1) * captionSlide * fade;
        const room = chapter === 2 ? bounds.left - column.right - x : column.left + x - bounds.right;
        opacity = (1 - fade) * ramp(room, 0, 60);
      }
    }
    caption.style.opacity = opacity;
    caption.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
}

function draw() {
  const changed = lastDrawnPosition !== current;
  if (!changed && current !== 0) return;
  const leg = Math.min(poses.length - 2, Math.floor(current));
  const phase = current - leg;
  if (current === 0) {
    routes[0] = null;
    const indices = changed ? tiles.keys() : shuffle.changed;
    for (const i of indices) {
      const pose = coverPose(i);
      paintTile(i, pose.x, pose.y, pose.angle, pose.scale);
    }
    if (!changed) return;
    drawCopy(0, 0, {right: Infinity, bottom: 0});
  } else {
    const travel = leg === 0 ? 1 - Math.pow(1 - phase, 1.36) : phase;
    drawCopy(leg, phase, drawPieces(leg, travel));
  }
  lastDrawnPosition = current;
  // Labels and connectors belong to completed groups. Retract them before
  // the groups separate, in exactly the same order on the reverse journey.
  sourceLabels.style.opacity = 1 - ramp(Math.abs(current - 1), .01, .11);
  const lines = 1 - ramp(Math.abs(current - 2), 0, .15);
  wires.style.strokeDashoffset = 1 - lines;
  wires.style.opacity = lines;
  mapLabels.style.opacity = 1 - ramp(Math.abs(current - 2), .01, .11);
  const trim = ramp(current, 2.22, 2.76);
  if (trim !== lastTrim) {
    for (const edge of edges) {
      if (edge) edge.circle.setAttribute('r', mix(edge.openRadius, edge.radius, trim));
    }
    lastTrim = trim;
  }
  material.style.setProperty('--backing', ramp(current, 2.84, 2.99));
  doneLabel.style.opacity = ramp(current, 2.89, 2.99);
  sequence.classList.toggle('can-inquire', current >= 2.98);
}

function scheduleMotionFrame() {
  if (!frame && sequence.classList.contains('is-moving') &&
      !sequence.classList.contains('is-paging') && !document.hidden) {
    frame = requestAnimationFrame(tick);
  }
}

// The scroll driver paints the same frame it moves, including on reversal.
// Native scrolling and the idle grid only take over after a transition ends.
function renderChapter(y) {
  if (!sequence.classList.contains('is-moving')) return;
  cancelAnimationFrame(frame);
  frame = 0;
  lastTime = 0;
  current = progress(y);
  draw();
}

function tick(time) {
  frame = 0;
  current = progress();
  const idle = current === 0 && !paused && !coverObscured;
  if (idle) {
    idleSeconds += lastTime ? Math.min(64, time - lastTime) / 1000 : 0;
    shuffle.advance(idleSeconds, true);
    scheduleMotionFrame();
  }
  lastTime = idle ? time : 0;
  draw();
}
pauseButton.addEventListener('click',()=>{
  paused=!paused;
  const label=paused?'Продолжить движение фигур':'Приостановить движение фигур';
  pauseButton.setAttribute('aria-label',label);pauseButton.title=label;
  pauseButton.querySelector('span').textContent=paused?'▷':'Ⅱ';
  scheduleMotionFrame();
});
window.addEventListener('scroll', () => {
  // Ordinary scrolling below the opening cannot change its final frame.
  if (current !== chapters.length - 1 || scrollY < anchors[chapters.length - 1]) scheduleMotionFrame();
}, {passive:true});
// Do not redraw a blurred mosaic under the menu or form on every frame.
// The manual pause setting survives closing the overlay.
const overlays = new MutationObserver(() => {
  const obscured = !!document.querySelector('.nav-toggle[aria-expanded="true"], dialog[open]');
  if (coverObscured === obscured) return;
  coverObscured = obscured;
  lastTime = 0;
  if (!obscured) scheduleMotionFrame();
});
overlays.observe(header.querySelector('.nav-toggle'),{attributeFilter:['aria-expanded']});
overlays.observe(document.body,{subtree:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frame);frame=0;lastTime=0;
  if (!document.hidden) scheduleMotionFrame();
});
const observer=new ResizeObserver(measure);
[header,...chapters,...slots].forEach(node=>observer.observe(node));
motion.addEventListener('change',measure);
document.fonts.ready.then(measure);
document.fonts.addEventListener('loadingdone',measure);
window.addEventListener('pageshow',measure);
measure();
