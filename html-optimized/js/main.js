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
})();
