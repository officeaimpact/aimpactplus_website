(() => {
  const options={
    operator:['turoperatoram','Туроператорам','Туроператор'],
    agency:['turagentstvam','Турагентствам и сетям','Турагентство или сеть'],
    hotel:['razmeshcheniyu','Средствам размещения','Средство размещения'],
    region:['regionam','Регионам и ТИЦ','Регион или ТИЦ']
  };
  const nav=document.body.dataset.source==='navilet';
  const key=new URLSearchParams(location.hash.startsWith('#for=') ? location.hash.slice(1) : location.search).get('for');
  if (!(nav?['operator','agency']:['region','hotel']).includes(key))return;
  const [slug,label,org]=options[key];
  const back=document.querySelector('.project-back');
  back.href='../../solutions/'+slug+'/#services';
  back.lastChild.textContent=' '+label;

  for (const a of document.querySelectorAll('a[href*="#contact"]'))a.href='#contact-local';
  document.body.dataset.topic=key;
  const product=nav?'Навылет! AI':'ИИ-туризм.рф';
  window.topicData={name:org+' · '+product,heading:nav?'Обсудим внедрение':'Обсудим проект',
    label:'Какую задачу хотите решить?',example:'',
    intro:nav?'Расскажите, в каком канале вы принимаете обращения и когда подключается сотрудник.':
        key==='hotel'?'Укажите объект и что хотите проверить в информации для гостей.':'Назовите территорию и задачу для команды региона.'};
  for (const a of document.querySelectorAll('header nav a[href*="/services/"], header nav a[href*="/education/"]')) {
    const url=new URL(a.href);
    url.hash='for='+key;
    a.href=url.href;
  }
})();
