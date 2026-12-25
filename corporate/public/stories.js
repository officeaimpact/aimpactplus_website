document.querySelectorAll('.measure-series,.route-series').forEach(box=>{
  const route=box.classList.contains('route-series');
  const strip=box.querySelector('.paper-track'), list=Array.from(strip.children);
  const indicator=box.querySelector('output'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fmt=n=>String(n).padStart(2,'0');
  let current=0, start=null, ignoreClick=false;
  function show(index,direction=0) {
    const old=list[current], next=list[index];
    list.forEach((card,i)=>{
      card.getAnimations().forEach(a=>a.cancel());
      if(i!==index)card.querySelectorAll('details[open]').forEach(x=>x.open=false);
      if(i===index){card.removeAttribute('aria-hidden');card.inert=false}
      else {card.setAttribute('aria-hidden','true');card.inert=true}
    });
    if(direction && !reduce.matches && old!==next){
      const params={duration:520,easing:'cubic-bezier(.22,.72,.2,1)'};
      old.animate([{transform:'translateX(0)',opacity:1,visibility:'visible'},{transform:'translateX('+(-direction*22)+'%)',opacity:0,visibility:'visible',offset:.65},{opacity:0}],params);
      next.animate([{transform:'translateX('+(direction*20)+'%)',opacity:0},{transform:'translateX('+(direction*12)+'%)',opacity:0,offset:.21},{transform:'translateX(0)',opacity:1}],params);
    }
    current=index;
    indicator.value=fmt(index+1)+' / '+fmt(list.length);
    box.dataset[route?'trip':'study']=String(current+1);
  }
  function move(delta){show((current+delta+list.length)%list.length,delta)}
  box.querySelector('.prev').onclick=()=>move(-1);
  box.querySelector('.next').onclick=()=>move(1);
  box.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      const direction=e.key==='ArrowRight'?1:-1;
      box.querySelector(direction===1?'.next':'.prev').focus({preventScroll:true});
      move(direction)
    }
  });
  strip.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('a:not(.route-picture),button,summary')){start=null;return}
    ignoreClick=false;start=[e.clientX,e.clientY,e.pointerId]
  });
  strip.addEventListener('pointercancel',()=>start=null);
  strip.addEventListener('pointerup',e=>{
    if(!start||start[2]!==e.pointerId)return;
    const dx=e.clientX-start[0], dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.5)){
      ignoreClick=true;setTimeout(()=>ignoreClick=false,250);
      move(dx>0?-1:1);
    }
  });
  strip.addEventListener('click',e=>{if(ignoreClick)e.preventDefault()},true);
  let wheelTime=0;
  strip.addEventListener('wheel',e=>{
    if(e.ctrlKey || Math.abs(e.deltaX)<=Math.max(3,Math.abs(e.deltaY)*1.6))return;
    if(e.cancelable)e.preventDefault();
    let now=performance.now();if(!wheelTime||now-wheelTime>260)move(Math.sign(e.deltaX));wheelTime=now
  },{passive:false});
  const study=Number(new URLSearchParams(location.search).get(route?'trip':'study'));
  show(Number.isInteger(study)&&study>=1&&study<=list.length?study-1:0);
});
