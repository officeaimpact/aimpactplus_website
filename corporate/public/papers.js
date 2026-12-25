(() => {
  const idx = document.querySelector('.doc-index');
  const menu = idx.querySelector('details');
  const print = idx.querySelector('button');
  const small = matchMedia('(max-width:760px)');
  const sections = [...document.querySelectorAll('.paper-body section')];
  const links = [...idx.querySelectorAll('a')];
  function arrange(){menu.open = !small.matches}
  arrange();
  small.addEventListener('change',arrange);
  print.hidden = false;
  print.addEventListener('click',()=>window.print());
  for (const a of links) a.addEventListener('click', e=>{
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !small.matches) return;
    menu.open = false;
    const dest=document.getElementById(a.hash.slice(1));
    dest.tabIndex=-1;
    dest.focus({preventScroll:true});
  });
  let active=-1, frame;
  function paint() {
    frame=0;
    let here=0;
    const end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
    sections.forEach((s,i)=>{if (end || s.getBoundingClientRect().top<=innerHeight*.32) here=i});
    if (here===active) return;
    links[active]?.removeAttribute('aria-current');
    links[here].setAttribute('aria-current','location');
    active=here;
  }
  function update(){if (!frame) frame=requestAnimationFrame(paint)}
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  paint();
})();
