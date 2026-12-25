(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Header: solid background after scroll, mobile menu */
  const nav = $('#nav'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('is-stuck', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $('#menu').addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });

  /* Highlight the menu link of the section in view */
  const links = $$('#menu a');
  const spy = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    links.forEach(a => a.hash === '#' + target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  /* Scroll reveals: which elements move, and how */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Object.entries({
      '.about__copy, .why__intro, .specs__img, .shop__copy': 'left',
      '.about__side .card, .why__img, .specs dl div, .faq__list details': 'right',
      '.why__grid li': 'draw',
      '.tile--dark, .tile--mint, .plan, .steps .card, .box .card, .reviews blockquote': 'zoom',
      'figure.tile, .uses figure': 'photo',
      '.about__img': 'float',
      '.pin': 'pin',
      '.cta': ''
    }).forEach(([sel, kind]) => $$(sel).forEach(el => {
      el.classList.add('rv');
      if (kind) el.classList.add('rv--' + kind);
    }));

    const land = target => {
      io.unobserve(target);
      target.classList.add('in');
      // Hand the element back to its normal hover styles once it has landed
      if (target.classList.contains('rv')) setTimeout(() => {
        target.classList.remove('in', ...[...target.classList].filter(c => c.startsWith('rv')));
      }, 2200);
    };
    const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      // Swipeable reviews arrive together, including the ones still off to the side
      const row = target.closest('.reviews__row');
      (row ? [...row.children] : [target]).forEach(land);
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });

    $$('.rv, .shop__script').forEach(el => {
      const group = [...el.parentNode.children].filter(c => c.classList.contains('rv'));
      const step = el.matches('.pin') ? .07 : .09;
      el.style.setProperty('--d', Math.min(Math.max(group.indexOf(el), 0) * step, .6).toFixed(2) + 's');
      io.observe(el);
    });
  } else {
    $$('.rv').forEach(el => el.classList.remove('rv'));
  }

  /* Cart count */
  const count = $('#cartCount'), cart = $('#cart'), toast = $('#toast');
  let items = 0, toastTimer;
  $$('.add').forEach(btn => btn.addEventListener('click', () => {
    items++;
    count.textContent = items;
    count.hidden = false;
    cart.setAttribute('aria-label', `Cart, ${items} item${items > 1 ? 's' : ''}`);
    toast.textContent = `Soundix ${btn.dataset.plan} added to cart`;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  }));

  /* Review carousel dots (small screens) */
  const row = $('#reviewRow'), dots = $$('#dots button'), cards = $$('blockquote', row);
  const start = i => cards[i].offsetLeft - cards[0].offsetLeft;
  dots.forEach((d, i) => d.addEventListener('click', () => row.scrollTo({ left: start(i), behavior: 'smooth' })));
  row.addEventListener('scroll', () => {
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    let on = atEnd ? cards.length - 1 : 0;
    if (!atEnd) cards.forEach((_, i) => { if (Math.abs(start(i) - row.scrollLeft) < Math.abs(start(on) - row.scrollLeft)) on = i; });
    dots.forEach((d, i) => i === on ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  }, { passive: true });

  /* FAQ: open or close all */
  const faqs = $$('.faq details'), all = $('#faqAll'), allText = $('span', all);
  const syncFaq = () => { allText.textContent = faqs.every(d => d.open) ? 'Close All FAQs' : 'View All FAQs'; };
  faqs.forEach(d => d.addEventListener('toggle', syncFaq));
  all.addEventListener('click', () => {
    const open = !faqs.every(d => d.open);
    faqs.forEach(d => { d.open = open; });
  });

  /* Search: headings, plans and questions on this page */
  const dialog = $('#search'), input = $('#searchInput'), list = $('#searchList');
  const index = $$('main h2, main h3, main summary').map(el => ({ el, text: el.textContent.trim() }));
  const render = () => {
    const q = input.value.trim().toLowerCase();
    const hits = index.filter(x => x.text.toLowerCase().includes(q));
    list.replaceChildren(...(hits.length ? hits : [null]).map(hit => {
      const li = document.createElement('li');
      const node = document.createElement(hit ? 'a' : 'p');
      node.textContent = hit ? hit.text : 'No matches on this page.';
      if (hit) {
        node.href = '#' + (hit.el.closest('section[id]')?.id || 'main');
        node.addEventListener('click', e => {
          e.preventDefault();
          dialog.close();
          const d = hit.el.closest('details');
          if (d) d.open = true;
          hit.el.scrollIntoView({ block: 'center' });
        });
      }
      li.append(node);
      return li;
    }));
  };
  $('#searchOpen').addEventListener('click', () => { input.value = ''; render(); dialog.showModal(); input.focus(); });
  $('#searchClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => e.target === dialog && dialog.close());
  input.addEventListener('input', render);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('a', list)?.click(); } });
})();
