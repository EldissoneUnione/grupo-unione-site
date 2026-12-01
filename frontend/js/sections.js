// Comportamentos das páginas Áreas de Negócios, Empreendimentos e Investidores.
// Tudo é progressivo: sem JS o conteúdo continua visível e os links funcionam.
(function () {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deslocamento para o header fixo e a barra de chips.
  function headerOffset() {
    return window.innerWidth <= 768 ? 150 : 190;
  }

  function scrollToTarget(el) {
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - headerOffset();
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(y, { immediate: reduceMotion });
    } else {
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  // ---- Entrada suave dos blocos ----
  function setupReveal() {
    const items = document.querySelectorAll('.gu-reveal');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));
  }

  // ---- Contadores (data-count="12" data-suffix="+") ----
  function setupCounters() {
    const nums = document.querySelectorAll('[data-count]');
    if (!nums.length) return;

    const render = (el, value) => {
      el.textContent = (el.dataset.prefix || '') + value.toLocaleString('pt-PT') + (el.dataset.suffix || '');
    };

    const run = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (reduceMotion) { render(el, target); return; }
      const start = performance.now();
      const duration = 1400;
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        render(el, Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    nums.forEach((el) => io.observe(el));
  }

  // ---- Barra de chips com âncoras + destaque da secção visível ----
  function setupAnchorNav() {
    const bar = document.querySelector('[data-anchor-nav]');
    if (!bar) return;
    const links = Array.from(bar.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);

    const setActive = (id) => {
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) {
          a.setAttribute('aria-current', 'true');
          // Manter o chip activo visível na barra (mobile)
          const left = a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2;
          bar.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
        } else {
          a.removeAttribute('aria-current');
        }
      });
    };

    links.forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.getElementById(a.getAttribute('href').slice(1));
        if (!target) return;
        e.preventDefault();
        history.replaceState(null, '', a.getAttribute('href'));
        scrollToTarget(target);
        setActive(target.id);
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach((s) => io.observe(s));
    }
  }

  // ---- Filtros de cartões (data-filter / data-category) ----
  function setupFilters() {
    const bar = document.querySelector('[data-filter-bar]');
    if (!bar) return;
    const grid = document.querySelector(bar.dataset.filterBar);
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('[data-category]'));
    const empty = document.querySelector('[data-filter-empty]');
    const buttons = Array.from(bar.querySelectorAll('[data-filter]'));

    // Contagem por categoria em cada chip
    buttons.forEach((btn) => {
      const f = btn.dataset.filter;
      const n = f === 'all' ? cards.length : cards.filter((c) => c.dataset.category.split(' ').includes(f)).length;
      const small = document.createElement('small');
      small.textContent = n;
      btn.appendChild(small);
      if (n === 0 && f !== 'all') btn.hidden = true;
    });

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        buttons.forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        let visible = 0;
        cards.forEach((c) => {
          const show = f === 'all' || c.dataset.category.split(' ').includes(f);
          c.hidden = !show;
          if (show) visible++;
        });
        if (empty) empty.classList.toggle('is-visible', visible === 0);
      });
    });
  }

  // ---- Nossa História: carrossel de marcos com trilho de anos ----
  function setupHistory() {
    const root = document.querySelector('.hx');
    if (!root) return;
    const slides = Array.from(root.querySelectorAll('.hx__slide'));
    const tabs = Array.from(root.querySelectorAll('.hx__tab'));
    if (slides.length < 2) return;

    const prev = root.querySelector('[data-hx="prev"]');
    const next = root.querySelector('[data-hx="next"]');
    const counter = root.querySelector('.hx__counter b');
    const progress = root.querySelector('.hx__progress');
    const rail = root.querySelector('.hx__rail');
    let current = 0;

    root.classList.add('hx--js');

    function show(index, focusTab) {
      index = Math.max(0, Math.min(slides.length - 1, index));
      const back = index < current;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
        slide.classList.toggle('is-leaving-back', !back && i < index);
        slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.classList.toggle('is-active', on);
        tab.classList.toggle('is-done', i < index);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
      });
      current = index;
      if (counter) counter.textContent = String(index + 1).padStart(2, '0');
      if (progress) progress.style.width = (index / (slides.length - 1)) * 100 + '%';
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;

      // Carregar já a imagem do marco seguinte para a transição ser imediata
      const upcoming = slides[index + 1] && slides[index + 1].querySelector('img[loading="lazy"]');
      if (upcoming) upcoming.loading = 'eager';

      const tab = tabs[index];
      if (rail && tab && rail.scrollWidth > rail.clientWidth) {
        rail.scrollTo({ left: tab.offsetLeft - rail.clientWidth / 2 + tab.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (focusTab && tab) tab.focus();
    }

    tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
    if (prev) prev.addEventListener('click', () => show(current - 1));
    if (next) next.addEventListener('click', () => show(current + 1));

    // Teclado no trilho (padrão de separadores: setas, Home, End)
    root.querySelector('.hx__tabs').addEventListener('keydown', (e) => {
      const keys = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: slides.length - 1 };
      if (e.key in keys) {
        e.preventDefault();
        show(keys[e.key], true);
      }
    });

    // Deslizar no telemóvel
    const stage = root.querySelector('.hx__stage');
    let startX = null;
    stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });

    show(0);
  }

  // ---- Âncora no URL (ex.: /areas-negocios#energia) ----
  // O salto nativo acontece antes de todas as imagens carregarem; repetir
  // depois do "load" garante que a secção certa fica no topo.
  function fixInitialHash() {
    if (!location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    window.addEventListener('load', () => {
      const y = target.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo(0, y);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupReveal();
    setupCounters();
    setupAnchorNav();
    setupFilters();
    setupHistory();
    fixInitialHash();
  });
})();
