(() => {
  const sheets = document.querySelector('.documents');
  const list = [...document.querySelectorAll('.result-list details')];
  list.forEach((element,index) => {
    element.addEventListener('toggle', () => {
      if (!element.open) return;
      sheets.dataset.sheet=String(index);
      list.forEach(other=>{if(other!==element) other.open=false;});
    });
  });
})();
