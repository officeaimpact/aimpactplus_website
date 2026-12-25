// Run before the shared navigation and form bind their audience.
(()=>{
 const selected=new URLSearchParams(location.hash.startsWith('#for=') ? location.hash.slice(1) : location.search).get('for');
 const school=window.groups?.find(g=>g[0]==='school');
 if(school)school[1]='Образовательная организация';
 const partner=window.groups?.find(g=>g[0]==='partner');
 if(partner)partner[1]='Платформа или партнёр';
 if(!window.serviceCopy || !Object.hasOwn(window.serviceCopy,selected)) return;
 const data=window.serviceCopy[selected];
 if(Array.isArray(data)){
   document.querySelectorAll('.catalog-row').forEach(row=>row.querySelector('p').textContent=data[row.dataset.id]);
   return;
 }
 document.title=data.title+' для '+data.audience+' | ИИМПАКТ+';
 const write=(selector,str)=>document.querySelector(selector).textContent=str;
 write('.geo-type p',data.hero);
 write('.open-brief p',data.custom);
 if (data.scopeHeading) write('#signals',data.scopeHeading);
 write('#route-title',data.route);
 write('.conversation p',data.prep);
 if(selected==='partner' && ['svc3','svc4'].includes(document.body.dataset.topic)){
   const demo=document.createElement('a');
   demo.href='../../projects/obmen/#for=partner&from='+document.body.dataset.topic;
   demo.className='reflink';
   demo.textContent='Проверить обмен данными на примере брони →';
   demo.style.cssText='max-width:36ch;margin-top:18px;line-height:1.4';
   document.querySelector('.conversation').append(demo);
 }
 if(selected==='school' && document.body.dataset.topic==='svc5'){
   const demo=document.createElement('a');
   demo.href='../projects/laboratoriya/#for=school';
   demo.className='reflink';
   demo.textContent='Задание для группы и партнёрство с Лабораторией →';
   demo.style.cssText='max-width:36ch;margin-top:18px;line-height:1.4';
   document.querySelector('.conversation').append(demo);
 }
 function list(selector,values){
   document.querySelectorAll(selector).forEach((el,i)=>{
     const [title,copy]=values[i];
     const h=el.querySelector('h3,summary');
     if(h.querySelector('span[aria-hidden]'))h.lastChild.textContent=' '+title;
     else h.textContent=title;
     el.querySelector('p').textContent=copy;
   });
 }
 list('.areas li',data.areas);
 list('.timeline li',data.steps);
 list('.objects li',data.outputs);
 list('.questions details',data.faq);
 Object.assign(window.topicData,data.form);
})();

(()=>{
 const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.body.dataset.root;
 const buttons=all('.picks button'), panels=all('.outcome');
 const choose=(index)=>{
   if(buttons[index].getAttribute('aria-pressed')==='true')return;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index));
   panels.forEach((p,j)=>p.hidden=index!==j);
 };
 buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
 const params=new URLSearchParams(location.hash.startsWith('#for=') ? location.hash.slice(1) : location.search);
 const groups=window.groups;
 const topic=window.topicData.name;
 const who=q('#who'),picker=q('#forwho');
 const select=(key,manual)=>{
   const chosen=groups.find(a=>a[0]===key), [,short,question,slug,title]=chosen||groups[0];
   const id=chosen?key:groups[0][0];
   document.body.dataset.audience=chosen?id:'';
   window.topicData.name=chosen?short+' · '+topic:topic;
   if(picker){picker.value=id;q('#question').textContent='«'+question+'»'}
   if(who)who.value=id;
   all('.applied').forEach(ap=>ap.hidden=ap.dataset.key!==id);
   all('[data-alt]').forEach(a=>{const url=new URL(a.href);if(chosen)url.hash='for='+id;else url.hash='';a.href=url.href});
   if(manual)return setAddress(id);
   const crumb=q('.return');
   crumb.href=root+(chosen?slug+'#services':'services/');
   crumb.lastChild.textContent=chosen?title:'Все услуги';
 };
 const setAddress=(id)=>{
     const u=new URL(location.href);
     u.searchParams.delete('for'); u.hash='for='+id;
     history.replaceState(history.state,'',u.href);
 };
 if(who || document.body.classList.contains('geo-service')){
   select(params.get('for'));
   [who,picker].filter(Boolean).forEach(s=>s.addEventListener('change',()=>select(s.value,true)));
 }
 const graphics=q('.graphics');
 const setGraphic=i=>{
   graphics.classList.add('seen');
   all('.picture').forEach((p,j)=>p.classList.toggle('current',j===i));
 };
 all('.catalog-row').forEach((a,i)=>{for(const t of ['focus','pointerenter'])a.addEventListener(t,()=>setGraphic(i))});
 if(graphics)setGraphic(0);
})();

// Keep the normal service URL for new tabs, shared links and browsers without dialogs.
for (const link of document.querySelectorAll('a.offering[data-panel]')) {
 const panel=document.getElementById(link.dataset.panel);
 if (!panel?.showModal) continue;
 link.setAttribute('aria-haspopup','dialog');
 link.setAttribute('aria-controls',panel.id);
 link.setAttribute('aria-expanded','false');
 link.addEventListener('click',event=>{
   if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
   event.preventDefault();
   link.setAttribute('aria-expanded','true');
   panel.showModal();
   panel.scrollTop=0;
 });
 panel.querySelector('.dialog-close').addEventListener('click',()=>panel.close());
 let outside=false;
 panel.addEventListener('pointerdown',e=>{outside=e.target===panel});
 panel.addEventListener('click',e=>{if(outside && e.target===panel)panel.close()});
 panel.addEventListener('close',()=>{
   link.setAttribute('aria-expanded','false');
   if (!document.querySelector('dialog[open]')) link.focus({preventScroll:true});
 });
}

// Services, catalogue, organisation pages share one history-free context.
(() => {
  const b=document.body;
  if (!b.matches('.segment,.geo-service,.all'))return;
  const key=b.matches('.all') ? new URLSearchParams(location.hash.startsWith('#for=') ? location.hash.slice(1) : location.search).get('for') : b.dataset.audience;
  const item=window.groups?.find(a=>a[0]===key);
  if(!item) return;

  const links=document.querySelectorAll('.catalog-row,.offer-heading .reflink,header nav a,footer a');
  for(const a of links){
    const u=new URL(a.href);
    if(u.origin===location.origin && /\/(services|education)\/(.*\/)?(?:index\.html)?$/.test(u.pathname) && !u.hash){
      u.hash='for='+key;
      a.href=u.href;
    }
  }
  if(b.matches('.all')){
    const back=document.querySelector('.return');
    back.href=b.dataset.root+item[3]+'#services';
    back.lastChild.textContent=item[4];
    window.topicData.name=item[1]; b.dataset.topic=key;
  }
})();
