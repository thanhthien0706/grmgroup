/* Vanilla JS (no libraries) — re-creates the original site's scroll/slider effects */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- 1. Scroll reveal: toggles `.hello` like the original scroll_pos() ---------- */
  // [selector, divisor of viewport height]
  const REVEAL = [
    ['#strengths', 1.25], ['#strengths5', 1.25],
    ['#strengths2', 2], ['#strengths4', 2], ['#statistics', 2], ['#videos', 2],
    ['#introduce', 2], ['#bao-hanh', 2], ['#cach-su-dung', 2],
    ['#bl_statistics', 2], ['#bl_strengths2', 2], ['#bl_strengths3', 2],
    ['[class*="block-strengths2-style"]', 2]
  ];
  const targets = [];
  REVEAL.forEach(([sel, rate]) => $$(sel).forEach(el => {
    if (!targets.some(t => t.el === el)) targets.push({ el, rate });
  }));
  const problems = $('#problems_wrapper');
  if (problems) problems.classList.add('hello');

  const reveal = () => {
    const vh = window.innerHeight;
    targets.forEach(({ el, rate }) => {
      const top = el.getBoundingClientRect().top;
      if (top < vh / rate) el.classList.add('hello');
      else if (top > 0) el.classList.remove('hello');
    });
  };

  /* ---------- 2. Header: fixed + slide up/down depending on scroll direction ---------- */
  const wrap = $('.header_wrapper');
  const inner = $('#header_inner');
  let last = 0;
  const header = () => {
    const st = window.scrollY;
    const pc = window.innerWidth > 1024;
    if (pc && wrap) {
      if (st > 200) {
        wrap.classList.remove('slide-run');
        wrap.style.position = 'fixed';
        if (st < last) {
          wrap.classList.remove('slide-down');
          wrap.classList.add('slide-up');
          wrap.style.top = '0px';
        } else {
          wrap.classList.remove('slide-up');
          wrap.classList.add('slide-down');
          wrap.style.top = '-200px';
        }
      } else {
        wrap.classList.remove('slide-up', 'slide-down');
        wrap.classList.add('slide-run');
        wrap.style.position = 'absolute';
        wrap.style.top = '0px';
      }
    } else if (inner) {
      if (st > 1) {
        const up = st < last;
        inner.classList.toggle('slide-up-m', up);
        inner.classList.toggle('slide-down-m', !up);
        inner.style.position = 'fixed';
        inner.style.top = '0px';
      } else {
        inner.classList.remove('slide-up-m', 'slide-down-m');
        inner.style.position = 'relative';
      }
    }
    last = st;
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { reveal(); header(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', reveal);
  reveal();

  /* ---------- 3. Home banner slider (was owlCarousel: autoplay 6s, loop, dots) ---------- */
  const slider = $('.fs-slider-home');
  if (slider) {
    const items = $$(':scope > .item', slider);
    let idx = 0;
    let timer;
    // Same markup as the original carousel (.owl-dots > .owl-dot) so the original CSS styles it
    // (vertical column on the right, white squares, orange active one, hidden under 900px).
    const dotsBox = document.createElement('div');
    dotsBox.className = 'owl-dots';
    const show = i => {
      idx = (i + items.length) % items.length;
      items.forEach((it, n) => {
        it.classList.toggle('hide', n !== idx);
        const cur = $('.stt_curent', it);
        if (cur) cur.textContent = String(idx + 1).padStart(2, '0');
        if (n === idx) {
          it.style.animation = 'none';
          void it.offsetWidth;
          it.style.animation = 'vnFade .8s ease';
        }
      });
      [...dotsBox.children].forEach((d, n) => d.classList.toggle('active', n === idx));
    };
    const restart = () => {
      clearInterval(timer);
      timer = setInterval(() => show(idx + 1), 6000);
    };
    items.forEach((_, n) => {
      const b = document.createElement('div');
      b.className = 'owl-dot';
      b.appendChild(document.createElement('span'));
      b.addEventListener('click', () => { show(n); restart(); });
      dotsBox.appendChild(b);
    });
    slider.appendChild(dotsBox);
    if (items.length > 1) { show(0); restart(); }
  }

  /* ---------- 4. Mobile menu, dropdown arrows, search box, back-to-top ---------- */
  // Like the original: every hamburger toggles the single `.menu_mobile .menu_all` panel.
  const mobileMenu = $('.menu_mobile .menu_all') || $('#megamenu');
  $$('.sb-toggle-left').forEach(toggle => {
    const menu = mobileMenu;
    if (!menu) return;
    toggle.addEventListener('click', e => {
      e.preventDefault();
      const open = getComputedStyle(menu).display !== 'none';
      menu.style.setProperty('display', open ? 'none' : 'block', 'important');
    });
  });
  $$('.drop_down, .drop_down2').forEach(btn => btn.addEventListener('click', () => {
    btn.classList.toggle('transform');
    const sel = btn.classList.contains('drop_down') ? '.highlight' : '.highlight_level2';
    const box = btn.parentElement.querySelector(sel);
    if (box) box.style.display = getComputedStyle(box).display === 'none' ? 'block' : 'none';
  }));
  const sBtn = $('.button_open_search');
  const sBox = $('.bl_search');
  if (sBtn && sBox) {
    sBtn.addEventListener('click', () => {
      sBox.style.display = getComputedStyle(sBox).display === 'none' ? 'block' : 'none';
    });
  }
  const goTop = $('.go-top');
  if (goTop) {
    goTop.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 5. Detail-page carousels ----------
     Vanilla re-implementation of owlCarousel's loop + center mode. It builds the same DOM
     (.owl-stage-outer > .owl-stage > .owl-item[.active][.center][.cloned]) so the original CSS
     (grey overlay on side slides, nav buttons, ...) applies unchanged. */
  const div = cls => {
    const d = document.createElement('div');
    d.className = cls;
    return d;
  };
  // Pick the value for the widest breakpoint that fits the window: [[minWidth, value], ...]
  const responsive = (table, w) => table.reduce((val, [min, v]) => (w >= min ? v : val), table[0][1]);

  const owlLite = (root, cfg) => {
    const real = [...root.children].filter(el => el.classList.contains('item'));
    real.forEach(el => el.classList.remove('item_block', 'hide'));
    const n = real.length;
    if (n < 2) return null;

    root.classList.add('owl-carousel', 'owl-theme', 'owl-loaded');
    if (cfg.center) root.classList.add('owl-center');

    const side = Math.ceil(Math.max(...cfg.items.map(i => i[1]))) + 2; // clones on each side
    const outer = div('owl-stage-outer');
    const stage = div('owl-stage');
    outer.appendChild(stage);

    const wrap = (el, idx, cloned) => {
      const box = div('owl-item' + (cloned ? ' cloned' : ''));
      box.dataset.index = String(idx);
      box.appendChild(el);
      return box;
    };
    const mod = (a, m) => ((a % m) + m) % m;
    const boxes = [];
    for (let i = -side; i < 0; i++) boxes.push(wrap(real[mod(i, n)].cloneNode(true), mod(i, n), true));
    real.forEach((el, i) => boxes.push(wrap(el, i, false)));
    for (let i = 0; i < side; i++) boxes.push(wrap(real[i % n].cloneNode(true), i % n, true));
    boxes.forEach(b => stage.appendChild(b));
    root.appendChild(outer);

    let cur = 0;                 // real index shown in the centre / first position
    let pos = side;              // index inside `boxes`
    let v = 1, m = 0, itemW = 0, timer;

    const layout = () => {
      const w = window.innerWidth;
      v = responsive(cfg.items, w);
      m = responsive(cfg.margin, w);
      const W = outer.clientWidth;
      itemW = (W + m) / v - m;
      boxes.forEach(b => { b.style.width = itemW + 'px'; b.style.marginRight = m + 'px'; });
      stage.style.width = boxes.length * (itemW + m) + 'px';
      place(false);
    };
    const place = animate => {
      const W = outer.clientWidth;
      const x = -(pos * (itemW + m)) + (cfg.center ? (W - itemW) / 2 : 0);
      stage.style.transition = animate ? '0.25s' : '0s';
      stage.style.transform = 'translate3d(' + x + 'px,0,0)';
      const first = cfg.center ? pos - Math.floor((v - 1) / 2) : pos;
      boxes.forEach((b, i) => {
        b.classList.toggle('active', i >= first && i < first + Math.ceil(v));
        b.classList.toggle('center', cfg.center && i === pos);
      });
    };
    const settle = () => {       // jump (without animation) from a clone back to the real item
      if (pos < side || pos >= side + n) {
        pos = side + mod(pos - side, n);
        place(false);
      }
    };
    const move = delta => {
      pos += delta;
      cur = mod(pos - side, n);
      place(true);
      setTimeout(settle, 270);
    };
    const to = i => {
      let d = mod(i, n) - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      move(d);
    };
    const restart = () => {
      clearInterval(timer);
      if (cfg.autoplay) timer = setInterval(() => move(1), cfg.autoplay);
    };

    if (cfg.nav) {
      const nav = div('owl-nav');
      const prev = div('owl-prev');
      const next = div('owl-next');
      prev.textContent = '‹';
      next.textContent = '›';
      prev.addEventListener('click', () => { move(-1); restart(); });
      next.addEventListener('click', () => { move(1); restart(); });
      nav.append(prev, next);
      const controls = div('owl-controls'); // the original CSS targets `.owl-controls .owl-nav`
      controls.appendChild(nav);
      root.appendChild(controls);
    }
    window.addEventListener('resize', layout);
    layout();
    restart();
    return { to: i => { to(i); restart(); }, root };
  };

  const slide = $('.owl_slide');
  const slideCar = slide && owlLite(slide, {
    center: true, items: [[0, 1], [600, 2]], margin: [[0, 0]], autoplay: 4000, nav: false
  });
  const thumb = $('.owl_slide_thumb');
  if (thumb) {
    const thumbCar = owlLite(thumb, {
      center: true, items: [[0, 3], [769, 5]], margin: [[0, 10]], autoplay: 4000, nav: true
    });
    // original markup used onclick="project_slide(i)" on each thumbnail
    if (thumbCar) {
      thumb.addEventListener('click', e => {
        const box = e.target.closest('.owl-item');
        if (box && slideCar) slideCar.to(Number(box.dataset.index));
      });
    }
  }
  $$('.projectlist_slide').forEach(el => owlLite(el, {
    center: false, items: [[0, 1.5], [600, 3]], margin: [[0, 20], [600, 30]], autoplay: 4000, nav: true
  }));

  // 6. Lightbox cho gallery (a[data-lightbox])
  (() => {
    let box, img, cap, cnt, list = [], idx = 0;
    const build = () => {
      box = div('vn-lb');
      box.innerHTML = '<button class="vn-lb-x" aria-label="Đóng">&times;</button><button class="vn-lb-p" aria-label="Trước">&#8249;</button><button class="vn-lb-n" aria-label="Sau">&#8250;</button><figure><img alt=""><figcaption></figcaption></figure><span class="vn-lb-c"></span>';
      img = box.querySelector('img'); cap = box.querySelector('figcaption'); cnt = box.querySelector('.vn-lb-c');
      box.addEventListener('click', e => {
        if (e.target.closest('.vn-lb-p')) go(-1);
        else if (e.target.closest('.vn-lb-n')) go(1);
        else if (!e.target.closest('img')) close();
      });
      document.body.appendChild(box);
    };
    const show = () => {
      const a = list[idx];
      img.src = a.href; cap.textContent = a.title || '';
      cnt.textContent = (idx + 1) + ' / ' + list.length;
      box.classList.toggle('single', list.length < 2);
    };
    const go = d => { idx = (idx + d + list.length) % list.length; show(); };
    const close = () => { box.classList.remove('open'); document.documentElement.style.overflow = ''; img.removeAttribute('src'); };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-lightbox]');
      if (!a || !/\.(jpe?g|png|webp|gif)$/i.test(a.getAttribute('href') || '')) return;
      e.preventDefault();
      if (!box) build();
      const seen = new Set();
      list = $$('a[data-lightbox="' + a.dataset.lightbox + '"]').filter(x => {
        if (x.closest('.cloned') || seen.has(x.href)) return false;
        seen.add(x.href); return true;
      });
      idx = Math.max(0, list.findIndex(x => x.href === a.href));
      show();
      box.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
    });
    document.addEventListener('keydown', e => {
      if (!box || !box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
  })();
})();
