(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Mobile menu
  const burger = $('.burger');
  const menu = $('#menu');
  if (burger && menu) {
    const setMenu = open => {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', e => { if (!e.target.closest('.nav')) setMenu(false); });
    matchMedia('(min-width:1121px)').addEventListener('change', () => setMenu(false));
  }

  // Scroll reveal
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }), { threshold: 0.08 });
    items.forEach(el => io.observe(el));
    // Guarantee elements already near the viewport never stay hidden
    requestAnimationFrame(() => items.forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * 1.15) el.classList.add('in');
    }));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  // Accordion
  $$('.acc-q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.acc-item');
    const open = !item.classList.contains('open');
    item.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  }));

  // Tabs
  $$('.tabs').forEach(box => {
    const tabs = $$('[role=tab]', box);
    const select = tab => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).classList.toggle('active', on);
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        const n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus();
        select(n);
      });
    });
  });

  // Release notes bottom sheet
  const sheetBackdrop = $('#release-sheet');
  const openBtns = $$('[data-open-release]');
  if (sheetBackdrop && openBtns.length) {
    let lastTrigger = null;
    const closeBtn = $('.sheet-close', sheetBackdrop);
    const setOpen = open => {
      sheetBackdrop.classList.toggle('open', open);
      sheetBackdrop.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('sheet-open', open);
      if (open && closeBtn) closeBtn.focus();
      if (!open && lastTrigger) lastTrigger.focus();
    };
    openBtns.forEach(btn => btn.addEventListener('click', () => {
      lastTrigger = btn;
      setOpen(true);
    }));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    sheetBackdrop.addEventListener('click', e => {
      if (e.target === sheetBackdrop) setOpen(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && sheetBackdrop.classList.contains('open')) setOpen(false);
    });
  }

  // Live GitHub Stars & Total Downloads (silent fallback when offline/rate-limited)
  const starsEl = $('#stat-stars');
  const dlEl = $('#stat-downloads');
  if (starsEl || dlEl) {
    const CACHE_KEY = 'libre_gh_stats_v2';
    const formatNum = n => {
      if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
      if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      return String(n);
    };
    const apply = (stars, dls) => {
      if (starsEl && typeof stars === 'number' && stars >= 0) starsEl.textContent = formatNum(stars);
      if (dlEl && typeof dls === 'number' && dls >= 0) dlEl.textContent = formatNum(dls);
    };
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.ts < 600000) {
        apply(cached.stars, cached.dls);
        return;
      }
    } catch (_) {}

    const repo = 'PolskieWin/libre-launcher';
    Promise.all([
      fetch(`https://api.github.com/repos/${repo}`).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(`https://api.github.com/repos/${repo}/releases?per_page=50`).then(r => r.ok ? r.json() : null).catch(() => null),
    ]).then(([info, rels]) => {
      const stars = info && typeof info.stargazers_count === 'number' ? info.stargazers_count : null;
      let dls = null;
      if (Array.isArray(rels)) {
        dls = 0;
        for (const rel of rels) {
          if (!Array.isArray(rel.assets)) continue;
          for (const a of rel.assets) {
            if (typeof a.download_count === 'number') dls += a.download_count;
          }
        }
      }
      if (stars !== null || dls !== null) {
        apply(stars, dls);
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ stars, dls, ts: Date.now() })); } catch (_) {}
      }
    }).catch(() => {});
  }
})();
