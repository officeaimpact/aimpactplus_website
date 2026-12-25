(() => {
  const options = new URLSearchParams();
  document.documentElement.classList.toggle('fixed-gutter',innerWidth > document.documentElement.clientWidth);
  const split = options.get('hero') === 'split';
  const story = ['core','example'].includes(options.get('story')) ? options.get('story') : 'decision';
  const fullName = options.get('logo') !== 'icon';
  const brand = document.querySelector('.brand');
  if (brand.querySelector('.symbol')) {
    brand.classList.toggle('brand-full', fullName);
  } else if (fullName) {
    const symbol = brand.querySelector('img');
    const word = symbol.cloneNode();
    symbol.className = 'symbol';
    symbol.alt = '';
    word.src = symbol.src.replace('icon-color','word-soft');
    word.width=686;
    word.height=114;
    word.className='word-logo';
    brand.prepend(word);
    brand.classList.add('brand-full');
  }
})();
