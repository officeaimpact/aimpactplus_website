(() => {
  const tiles = Array.from(document.querySelectorAll('.work-tile'));
  if (!tiles.length) return;
  const targetOf = tile => document.getElementById(tile.getAttribute('aria-controls'));
  let active;
  function show(tile, align) {
    if (active && active !== tile) targetOf(active).close();
    const dialog = targetOf(tile);
    if (dialog.open) return;
    if (align) tile.scrollIntoView({block:'center',behavior:'instant'});
    active = tile;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function followLocation() {
    const tile = tiles.find(a=>a.hash === location.hash);
    if (tile) show(tile,true);
    else if (active) targetOf(active).close();
  }
  for(const tile of tiles) {
    const dialog = targetOf(tile);
    tile.addEventListener('click', event => {
      if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if(location.hash !== tile.hash)history.pushState({work:tile.id},'',tile.hash);
      show(tile,false);
    });
    let outside = false;
    dialog.addEventListener('pointerdown', e => outside = e.target === dialog);
    dialog.addEventListener('click', e => {
      if (e.target.closest('.dialog-close') || (outside && e.target === dialog)) dialog.close();
      outside = false;
    });
    dialog.addEventListener('close', () => {
      if (active !== tile || dialog.open) return;
      active = null;
      tile.focus({preventScroll:true});
      if (location.hash !== tile.hash) return;
      if (history.state?.work === tile.id) history.back();
      else history.replaceState(null,'','#practice');
    });
  }
  window.addEventListener('hashchange',followLocation);
  window.addEventListener('pageshow',followLocation);
})();
