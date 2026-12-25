(()=>{
 const body=document.body, audience=body.dataset.audience;
 if (window.groups?.some(row=>row[0]===audience)) {
   for (const a of document.querySelectorAll('a.personal')) a.hash='contact-'+audience;
 }
 const route=document.querySelector('.timeline');
 if(!route)return;
 const small=matchMedia('(max-width:1000px)'), phone=matchMedia('(max-width:760px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const outputs=document.querySelector('.objects');
 let pending=[], observers=[];
 function setup(){
   observers.forEach(ob=>ob.disconnect());observers=[];
   pending.forEach(clearTimeout);pending=[];
   const vertical=small.matches;
   for(const p of route.querySelectorAll('.connector path')){
     p.setAttribute('d', vertical?'M100 0 C25 22 175 48 100 70':'M0 35 C65 -21 135 91 200 35');
   }
   for (const list of [route,outputs]){
     const plain=reduced.matches||!('IntersectionObserver' in window);
     list.classList.toggle('live',!plain);
     if(plain)continue;
     const isRoute=list===route, rows=isRoute?vertical:phone.matches;
     const items=Array.from(list.children);
     function arrive(i){
       const el=items[i];
       el.classList.add('reached');
       if(isRoute)el.classList.add('linked');
     }
     // On deep links the path leading to a visible step is already complete.
     const watch=new IntersectionObserver(entries=>{
       const entering=entries.filter(e=>e.isIntersecting).map(e=>items.indexOf(e.target)).sort((a,b)=>a-b);
       if(!entering.length)return;
       const start=entering[0];
       for (let i=0;i<start;i++)arrive(i);
       const show=rows?entering:items.map((_,i)=>i);
       show.forEach((i,j)=>{
         watch.unobserve(items[i]);
         if(!items[i].classList.contains('reached'))pending.push(setTimeout(()=>arrive(i),j*(isRoute?(rows?290:480):145)));
       });
     },{rootMargin:'0px 0px -9% 0px',threshold:.12});
     observers.push(watch);
     items.forEach(item=>watch.observe(item));
   }
 }
 setup();
 for(const mq of [small,phone,reduced])mq.addEventListener('change',setup);
 for(const d of document.querySelectorAll('.questions details')){
   const a=d.querySelector('.answer');
   let current=null;
   d.querySelector('summary').addEventListener('click',e=>{
     if(reduced.matches||!a.animate)return;
     e.preventDefault();
     const open=!d.open || d.classList.contains('closing-now');
     const height=d.open?a.getBoundingClientRect().height:0;
     const alpha=height?parseFloat(getComputedStyle(a).opacity):0;
     current?.cancel();
     d.classList.toggle('closing-now',!open);
     d.open=true;
     current=a.animate([{height:height+'px',opacity:alpha},{height:(open?a.scrollHeight:0)+'px',opacity:open?1:0}],{duration:open?330:255,easing:'cubic-bezier(.24,.69,.24,1)',fill:'both'});
     current.onfinish=()=>{
       d.open=open;d.classList.remove('closing-now');current.cancel();current=null;
     };
   });
 }
})();
