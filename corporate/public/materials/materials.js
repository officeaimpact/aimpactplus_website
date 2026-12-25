(() => {
  const root=document.querySelector('.tools');
  if(!root) return;
  const by=id=>document.getElementById(id);
  const review=document.body.classList.contains('desk');
  const list=[...document.querySelectorAll(review?'.proof-card':'.story-link')];
  const fold=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
  const text=list.map(card=>fold([card.querySelector('h2').textContent,card.dataset.keywords||'',card.querySelector('.small')?.textContent||'',card.querySelector('.proof-meta')?.textContent||''].join(' ')));
  const query=by('query'),group=by('audience'),buttons=[...root.querySelectorAll('button[data-filter]')];
  const more=by('more'),stage=by('stage');
  let kind='',limit=review?Infinity:10;
  function show(){
    const words=fold(query.value).split(' ');
    const result=[];
    list.forEach((card,i)=>{
      const matches=(!group.value||card.dataset.group===group.value)&&(!kind||kind===card.dataset.kind)
        &&(!stage||!stage.value||(card.querySelector('select').value||'pending')===stage.value)
        &&words.every(word=>text[i].includes(word));
      if(matches)result.push(card);
      card.hidden=!matches||result.length>limit;
      card.classList.toggle('feature',matches&&result.length===1&&!review&&!query.value);
    });
    by('found').textContent='Найдено · '+result.length;
    document.querySelector('.empty').hidden=result.length!==0;
    if(more) more.hidden=result.length<=limit;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(kind===b.dataset.filter)));
    return result;
  }
  function change(){
    limit=review?Infinity:10;
    const value=group.value||kind;
    history.replaceState(null,'',location.pathname+location.search+(value?'#'+value:''));
    show();
  }
  function load(){
    const key=location.hash.slice(1);
    group.value=[...group.options].some(o=>o.value===key)?key:'';
    kind=buttons.some(b=>b.dataset.filter===key)?key:'';
    if(history.state?.articles){
      const state=history.state.articles;
      group.value=state.group;query.value=state.query;kind=state.kind;limit=state.limit;
    }
    show();
  }
  query.addEventListener('input',change);
  group.addEventListener('change',change);
  stage?.addEventListener('change',change);
  buttons.forEach(btn=>btn.onclick=()=>{kind=btn.dataset.filter;change()});
  by('clear').onclick=()=>{query.value=group.value=kind='';if(stage)stage.value='';change();query.focus()};
  if(more) {
    more.onclick=()=>{const old=limit;limit+=12;const next=show()[old];if(next)next.focus({preventScroll:true})};
    document.addEventListener('click',e=>{
      if(!e.target.closest('.story-link'))return;
      history.replaceState({articles:{query:query.value,kind,group:group.value,limit}},'',location.href);
    });
  }
  window.addEventListener('hashchange',load);
  if(review) {
    const field=card=>'iimpakt.review.'+card.dataset.key+'.'+card.dataset.fp;
    function tally(){
      const votes=list.map(c=>c.querySelector('select').value);
      by('tally').textContent='Выбрано · '+votes.filter(x=>x==='select').length;
    }
    function warn(){by('notice').textContent='Браузер не сохранил выбор. Скачайте решения перед закрытием вкладки.'}
    list.forEach(card=>{
      const sel=card.querySelector('select'),note=card.querySelector('textarea'),btn=card.querySelector('button');
      const reflect=()=>{card.dataset.decision=sel.value;btn.textContent=note.value?'Заметка •':'Заметка'};
      try{
        const saved=JSON.parse(localStorage.getItem(field(card))||'{}');
        sel.value=saved.decision||'';note.value=saved.note||'';
      }catch{warn()}
      reflect();
      const save=()=>{
        try{localStorage.setItem(field(card),JSON.stringify({decision:sel.value,note:note.value}))}catch{warn()}
        reflect();tally();
      };
      sel.onchange=()=>{save();if(sel.value==='revise'&&note.hidden)btn.click();if(stage.value&&!note.value&&note.hidden)show()};
      note.oninput=save;
      btn.onclick=()=>{note.hidden=!note.hidden;btn.setAttribute('aria-expanded',String(!note.hidden));if(!note.hidden)note.focus();else if(stage.value)show()};
    });
    tally();
    by('export').onclick=()=>{
      const rows=list.map(card=>({
        slug:card.dataset.key,title:card.querySelector('h2').textContent,
        version:card.dataset.fp,decision:card.querySelector('select').value,
        note:card.querySelector('textarea').value.trim()
      })).filter(row=>row.decision||row.note);
      if(!rows.length){by('notice').textContent='Сначала выберите материал или оставьте заметку.';return}
      by('notice').textContent='';
      const blob=new Blob([JSON.stringify({reviewedAt:new Date().toISOString(),items:rows},null,2)],{type:'application/json'});
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='iimpakt-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    };
  }
  root.hidden=false;
  load();
})();
