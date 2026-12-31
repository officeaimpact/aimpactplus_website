(() => {
  const one = (selector, node=document) => node.querySelector(selector);
  const items = (selector, node=document) => [...node.querySelectorAll(selector)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const talk = one('.dialogue-card');
  function play() {
    if (!talk || reduce.matches) return;
    talk.classList.remove('playing');
    void talk.offsetWidth;
    talk.classList.add('playing');
  }
  one('.again')?.addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for (const {target,isIntersecting} of entries) if(isIntersecting) {
        observer.unobserve(target);
        if (target===talk) play();
        else target.classList.add('entered');
      }
    }, {threshold:.12});
    items('[data-enter],.dialogue-card').forEach(el=>observer.observe(el));
  }

  const rail=one('#news-strip');
  if (rail) {
    const previous=one('.dispatch .prev'), next=one('.dispatch .next');
    const count=one('.dispatch-end output'), marker=one('.dispatch-track i');
    const tiles=items('.event-tile',rail);
    function size() {return tiles[1].getBoundingClientRect().x-tiles[0].getBoundingClientRect().x}
    function update(){
      const max=rail.scrollWidth-rail.clientWidth, offset=Math.min(max,Math.max(0,rail.scrollLeft));
      const stride=size();
      const shown=Math.max(1,Math.round(rail.clientWidth/stride));
      const first=offset>=max-2 ? tiles.length-shown :
        Math.min(tiles.length-shown-1,Math.round(offset/stride));
      const last=Math.min(tiles.length,first+shown);
      count.value=(first+1)+(shown===1?'':'–'+last)+' / '+tiles.length;
      previous.disabled=offset<2;
      next.disabled=offset>=max-2;
      marker.style.width=100*rail.clientWidth/rail.scrollWidth+'%';
      marker.style.left=100*offset/rail.scrollWidth+'%';
    }
    function by(step){
      const offset=rail.scrollLeft;
      const i=Math.round(offset/size());
      rail.scrollTo({left:(i+step)*size(),behavior:reduce.matches||Math.abs(step)>1?'instant':'smooth'});
    }
    // Native scrolling on touchscreens. In the desktop phone preview a mouse
    // can also pull the strip sideways without opening a photo on release.
    let pull=null, pendingClick=false;
    rail.addEventListener('pointerdown',e=>{
      pendingClick=false;
      if(e.pointerType!=='mouse'||e.button!==0)return;
      pull={id:e.pointerId,x:e.clientX,y:e.clientY,start:rail.scrollLeft,moving:false};
    });
    rail.addEventListener('dragstart',e=>e.preventDefault());
    rail.addEventListener('pointermove',e=>{
      if(!pull||pull.id!==e.pointerId||!(e.buttons&1))return;
      const dx=e.clientX-pull.x,dy=e.clientY-pull.y;
      if(!pull.moving){
        if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
        if(Math.abs(dy)>=Math.abs(dx)){pull=null;return}
        rail.setPointerCapture(pull.id);
        rail.style.scrollSnapType='none';
        pull.moving=true;
      }
      rail.scrollLeft=pull.start-dx;
    });
    function settle(){
      if(pull?.moving){
        pendingClick=true;
        const stride=size(), offset=rail.scrollLeft;
        const moved=offset-pull.start;
        const first=Math.round(pull.start/stride);
        const destination=Math.abs(moved)>Math.min(stride*.2,55)
          ? first+Math.sign(moved)*Math.max(1,Math.round(Math.abs(moved)/stride)) : first;
        rail.style.scrollSnapType='';
        rail.scrollTo({left:stride*destination,behavior:reduce.matches?'instant':'smooth'});
        setTimeout(()=>pendingClick=false,0);
      }
      pull=null;
    }
    rail.addEventListener('pointerup',settle);
    rail.addEventListener('pointercancel',settle);
    rail.addEventListener('lostpointercapture',settle);
    rail.addEventListener('click',e=>{if(pendingClick){e.preventDefault();e.stopPropagation()}},true);
    previous.onclick=()=>by(-1);
    next.onclick=()=>by(1);
    rail.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','End','Home'].includes(e.key))return;
      e.preventDefault();
      const direction=e.key==='Home'?-tiles.length:e.key==='End'?tiles.length:e.key==='ArrowRight'?1:-1;
      if(e.target===rail)by(direction);
      else tiles[Math.max(0,Math.min(tiles.length-1,tiles.indexOf(e.target)+direction))].focus();
    });
    rail.addEventListener('scroll',update,{passive:true});
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(rail);
    else window.addEventListener('resize',update);
    update();
  }

  const sources=items('button[data-view],a.event-tile[data-view]');
  if (!sources.length) return;
  const dialog=document.createElement('dialog');
  dialog.className='media-viewer';
  dialog.setAttribute('aria-labelledby','view-title');
  dialog.innerHTML='<div class="view-top"><output aria-live="polite"></output><div class="view-tools">'+
    '<button type="button" class="round-control prev" aria-label="Назад"></button>'+
    '<button type="button" class="round-control next" aria-label="Далее"></button>'+
    '<button type="button" class="media-close" autofocus aria-label="Закрыть">×</button></div></div>'+
    '<div class="view-composition"><div class="view-pane"><img draggable="false" alt="" tabindex="0" role="button" aria-label="Масштаб изображения" aria-pressed="false"></div>'+
    '<div class="view-details" aria-live="polite"><div class="when"></div><h2 id="view-title"></h2><p></p><small></small><div class="view-links"><a class="folio-link report-link" target="_blank" rel="noopener noreferrer" hidden>Отчёт и презентации →</a><a class="folio-link detail-link"></a></div></div></div>';
  document.body.append(dialog);
  const el=sel=>one(sel,dialog);
  const pane=el('.view-pane'), picture=el('img');
  const box=el('.view-composition'), link=el('.detail-link'), prev=el('.prev'), next=el('.next');
  const report=el('.report-link');
  let group=[], pos=0, enlarged=false, touch, drag, moved=false;
  function fit(){
    enlarged=false;
    picture.setAttribute('aria-pressed','false');
    pane.classList.remove('is-zoomed');
    picture.style.width=picture.style.height='';
    pane.scrollTo(0,0);
  }
  function toggle(e){
    if (enlarged) {fit(); return}
    if (!picture.naturalWidth) return;
    const rect=pane.getBoundingClientRect(), w=rect.width, h=rect.height;
    const scale=Math.min(w/picture.naturalWidth,h/picture.naturalHeight);
    const dx=e.type==='click'?e.clientX-rect.x-w/2:0, dy=e.type==='click'?e.clientY-rect.y-h/2:0;
    const factor=Math.min(4,Math.max(2.15,1/scale));
    const W=picture.naturalWidth*scale*factor, H=picture.naturalHeight*scale*factor;
    picture.style.width=Math.max(w,W)+'px';
    picture.style.height=Math.max(h,H)+'px';
    enlarged=true;
    picture.setAttribute('aria-pressed','true');
    pane.classList.add('is-zoomed');
    pane.scrollTo((W-w)/2+dx*factor,(H-h)/2+dy*factor);
  }
  picture.onclick=e=>{ if (!moved)toggle(e); moved=false; };
  picture.onkeydown=e=>{
    if (e.key!=='Enter' && e.key!==' ') return;
    e.preventDefault();
    if (!e.repeat) toggle(e);
  };
  picture.onpointerdown=e=>{
    moved=false;
    if (enlarged && e.pointerType==='mouse') {
      picture.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,left:pane.scrollLeft,top:pane.scrollTop};
    }
  };
  picture.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>4)moved=true;
    if(moved)pane.scrollTo(drag.left-dx,drag.top-dy);
  };
  picture.onlostpointercapture=()=>drag=null;
  function show(i){
    pos=Math.max(0,Math.min(group.length-1,i));
    const target=group[pos], data=target.dataset;
    if (data.view === 'group') target.dispatchEvent(new Event('galleryview'));
    box.classList.toggle('event-mode',data.view==='events');
    box.scrollTop=0;
    fit();
    const photo=one('img',target), src=photo.src;
    // Reserve the actual frame before decoding so landscape photos fill the mobile width.
    if (data.view==='events') {
      pane.style.setProperty('--shot-ratio',photo.getAttribute('width')+' / '+photo.getAttribute('height'));
    } else pane.style.removeProperty('--shot-ratio');
    picture.alt=data.title;
    picture.src=src;
    el('#view-title').textContent=data.title;
    el('output').value=(pos+1)+' / '+group.length;
    el('p').textContent=data.text||'';
    el('small').textContent=data.caption||'';
    el('.when').textContent=data.when||'';
    box.classList.toggle('has-report',!!data.report);
    report.hidden=!data.report;
    if (data.report) report.href=data.report;
    else report.removeAttribute('href');
    const href=target.getAttribute('href') || data.link;
    link.hidden=!href;
    if (href) {
      link.href=href;
      const label=data.report?'Читать новость':href.startsWith('#')?'К кейсу':'О проекте';
      link.textContent=label+' →';
    } else link.removeAttribute('href');
    prev.disabled=pos===0;
    next.disabled=pos===group.length-1;
    pane.classList.remove('incoming');
    picture.decode().then(()=>{if(src===picture.src)pane.classList.add('incoming')}).catch(()=>{});
  }
  sources.forEach(target=>target.onclick=e=>{
    if (target.matches('a')) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || !dialog.showModal) return;
      e.preventDefault();
    }
    group=sources.filter(item=>item.dataset.view===target.dataset.view);
    show(group.indexOf(target));
    dialog.showModal();
  });
  el('.media-close').onclick=()=>dialog.close();
  link.onclick=()=>dialog.close();
  prev.onclick=()=>show(pos-1);
  next.onclick=()=>show(pos+1);
  dialog.addEventListener('keydown',e=>{
    if (e.key==='Escape' && enlarged){e.preventDefault();fit();return}
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    if(enlarged){
      e.preventDefault();
      pane.scrollBy(...{ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]}[e.key]);
    } else if (['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();show(pos+(e.key==='ArrowLeft'?-1:1));
    }
  });
  pane.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!enlarged?e.touches[0]:null},{passive:true});
  pane.addEventListener('touchend',e=>{
    if(!touch||enlarged)return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5){
      moved=true;
      show(pos+(dx<0?1:-1));
    }
    touch=null;
  },{passive:true});
  pane.addEventListener('touchcancel',()=>touch=null);
  window.addEventListener('resize',()=>{if(enlarged)fit()});
})();
