(() => {
  const one = selector => document.querySelector(selector);
  const mast = one('.mast');
  const menu = one('#menu');
  const nav = one('#nav');
  const small = matchMedia('(max-width: 960px)');
  function drawer(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  }
  menu.addEventListener('click', () => drawer(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) drawer(false);
  });
  for (const type of ['click','focusin']) {
    document.addEventListener(type, event => {
      if (!mast.contains(event.target) && nav.classList.contains('open')) drawer(false);
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      drawer(false);
      menu.focus();
    }
  });
  small.addEventListener('change', () => drawer(false));
  window.addEventListener('pageshow', () => drawer(false));

  const top = one('#back-to-top');
  const updateTop = () => { top.hidden = window.scrollY < Math.min(400, window.innerHeight * 0.55); };
  window.addEventListener('scroll', updateTop, {passive:true});
  window.addEventListener('pageshow', updateTop);
  window.addEventListener('resize', updateTop);
  updateTop();
  top.addEventListener('click', event => {
    event.preventDefault();
    mast.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  one('[data-year]').textContent = new Date().getFullYear();

  // Each industry has a bookmarkable section and a corresponding enquiry topic.
  const buttons = [...document.querySelectorAll('[data-sector]')];
  const selector = one('#sector-select');
  function chooseSector(key, updateUrl) {
    if (!buttons.some(button => button.dataset.sector === key)) return;
    for (const button of buttons) {
      const selected = button.dataset.sector === key;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
    selector.value = key;
    if (updateUrl) history.replaceState(null, '', '#' + key);
  }
  for (const button of buttons) button.addEventListener('click', () => chooseSector(button.dataset.sector, true));
  if (selector) selector.addEventListener('change', () => chooseSector(selector.value, true));

  function handleAnchor() {
    const key = location.hash.slice(1);
    const sector = key === 'distribution' ? 'retail' : key;
    const destination = document.getElementById(key);
    if (buttons.some(button => button.dataset.sector === sector)) {
      chooseSector(sector, false);
      one('#examples').scrollIntoView({behavior:'instant'});
    } else if (destination && destination.matches('#capabilities details')) {
      one('#capabilities').querySelectorAll('details').forEach(item => item.open = item === destination);
      destination.scrollIntoView({behavior:'instant', block:'center'});
    } else if (document.body.classList.contains('index')) {
      const old = {products:'products.html', solutions:'solutions.html', digital:'products.html',
                   contact:'contact.html', work:'#divisions', careers:'contact.html?topic=careers',
                   services:'solutions.html', about:'about.html'};
      if (Object.hasOwn(old, key)) location.replace(old[key]);
    }
  }
  window.addEventListener('hashchange', handleAnchor);
  handleAnchor();
})();
