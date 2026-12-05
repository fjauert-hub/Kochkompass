'use strict';
/* Gesten wie in iOS:
   – Einkaufsliste: Eintrag gedrückt halten und in eine andere Abteilung ziehen
   – Einkaufsliste: nach links wischen legt „Entfernen“ frei, ganz durchwischen entfernt sofort
   – Kochmodus: nach links/rechts wischen blättert die Schritte
   – Oben nach unten ziehen: neue Vorschläge (Heute) bzw. synchronisieren */
(() => {
  const main = document.getElementById('main');
  const ACT_W = 88;
  let blockUntil = 0;   /* Klick direkt nach einer Geste nicht als Tippen werten */
  let noScroll = false; /* während des Ziehens darf die Seite nicht scrollen */

  document.addEventListener('click', e => {
    if (Date.now() < blockUntil) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  document.addEventListener('touchmove', e => { if (noScroll && e.cancelable) e.preventDefault(); }, { passive: false });
  const seen = () => { try { localStorage.setItem('kk.gesturesSeen', '1'); } catch (e) { /* privat */ } };
  const tick = () => { if (navigator.vibrate) navigator.vibrate(8); };

  /* ---------- Wischen nach links ---------- */
  let open = null;
  const LABEL = { extradel: 'Löschen', shophide: 'Entfernen', dayrm: 'Entfernen', restdel: 'Aufgebraucht' };

  function actsFor(row) {
    let b = row.querySelector(':scope > .swipe-act');
    if (!b) {
      b = document.createElement('button');
      b.className = 'swipe-act';
      b.dataset.act = row.dataset.swipe;
      if (row.dataset.i !== undefined) b.dataset.i = row.dataset.i;
      if (row.dataset.k !== undefined) b.dataset.k = row.dataset.k;
      if (row.dataset.date !== undefined) b.dataset.date = row.dataset.date;
      b.innerHTML = '<span>' + (LABEL[row.dataset.swipe] || 'Löschen') + '</span>';
      row.appendChild(b);
    }
    return b;
  }
  /* „Nur ganz durchwischen“ (Plan): erst ab 70 % der Breite, kein halbes Aufdecken */
  const fullAt = row => row.dataset.swipeFull ? 0.7 : 0.6;
  function setX(row, x, anim) {
    row.classList.toggle('sw-anim', !!anim);
    row.style.setProperty('--sx', x + 'px');
    const b = actsFor(row);
    b.style.width = Math.max(0, -x) + 'px';
    const full = -x > row.offsetWidth * fullAt(row);
    if (full && !b.classList.contains('full') && row.dataset.swipeFull) tick();
    b.classList.toggle('full', full);
  }
  function close(row, anim) {
    if (!row) return;
    setX(row, 0, anim !== false);
    setTimeout(() => {
      if (open === row) return;
      row.classList.remove('sw-anim', 'swiped'); row.style.removeProperty('--sx');
      const b = row.querySelector(':scope > .swipe-act'); if (b) b.remove();
    }, 280);
  }

  /* ---------- Gemeinsame Zeiger-Logik (Wischen + Ziehen) ---------- */
  let g = null;

  main.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (open && !e.target.closest('.swipe-act')) {
      const o = open; open = null; close(o); blockUntil = Date.now() + 450;
      if (o.contains(e.target)) return;
    }
    const row = e.target.closest('[data-swipe], [data-drag]');
    if (!row || e.target.closest('.swipe-act')) return;
    g = { row, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, mode: null, id: e.pointerId, timer: null };
    if (row.dataset.drag) g.timer = setTimeout(() => { if (g && !g.mode) startDrag(); }, 380);
  });

  window.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    g.x = e.clientX; g.y = e.clientY;
    const dx = g.x - g.x0, dy = g.y - g.y0;
    if (!g.mode) {
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2 && g.row.dataset.swipe) { g.mode = 'swipe'; clearTimeout(g.timer); g.row.classList.add('swiped'); }
      else if (Math.abs(dy) > 9 || Math.abs(dx) > 9) { clearTimeout(g.timer); g = null; return; }
      else return;
    }
    if (g.mode === 'swipe') {
      let x = Math.min(0, dx);
      const w = g.row.offsetWidth;
      if (x < -w) x = -w - (-w - x) * 0.25;
      setX(g.row, x, false);
    } else if (g.mode === 'drag') moveDrag();
  });

  const end = e => {
    if (!g || (e && e.pointerId !== g.id)) return;
    clearTimeout(g.timer);
    const cancel = e && e.type === 'pointercancel';
    if (g.mode === 'swipe') {
      const row = g.row, x = Math.min(0, g.x - g.x0), w = row.offsetWidth;
      blockUntil = Date.now() + 450;
      if (!cancel && -x > w * fullAt(row)) {
        setX(row, -w, true); seen(); tick();
        setTimeout(() => { blockUntil = 0; actsFor(row).click(); }, 220);
      } else if (!cancel && -x > 44 && !row.dataset.swipeFull) {
        setX(row, -ACT_W, true); open = row; seen();
      } else close(row);
    } else if (g.mode === 'drag') endDrag(cancel);
    g = null;
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  /* ---------- Gedrückt halten und ziehen ---------- */
  let ghost = null, target = null, offY = 0, raf = 0;

  function startDrag() {
    g.mode = 'drag'; noScroll = true; tick();
    const r = g.row.getBoundingClientRect();
    offY = g.y0 - r.top;
    ghost = g.row.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.removeAttribute('data-act');
    Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    document.body.appendChild(ghost);
    g.row.classList.add('drag-src');
    document.body.classList.add('dragging-item');
    if (g.row.dataset.drag !== 'p') main.querySelectorAll('.list[data-cat]').forEach(l => l.classList.add('drop-ok'));
    autoScroll();
  }
  function listAt(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    if (g.row.dataset.drag === 'p') {   /* Plan: auf einen anderen Tag ziehen */
      const d = el.closest('[data-pday]');
      return d && d !== g.row && !d.classList.contains('ptype-left') && !d.classList.contains('done') ? d : null;
    }
    const l = el.closest('.list[data-cat]');
    if (l) return l;
    const h = el.closest('h2');
    return h && h.nextElementSibling && h.nextElementSibling.matches('.list[data-cat]') ? h.nextElementSibling : null;
  }
  function moveDrag() {
    ghost.style.top = (g.y - offY) + 'px';
    const l = listAt(g.x, g.y);
    if (l !== target) {
      if (target) target.classList.remove('drop-target');
      target = l;
      if (target && target !== g.row.parentElement) { target.classList.add('drop-target'); tick(); }
    }
  }
  function autoScroll() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!g || g.mode !== 'drag') return;
      const r = main.getBoundingClientRect();
      const edge = 70;
      let v = 0;
      if (g.y < r.top + edge) v = -Math.ceil((r.top + edge - g.y) / 6);
      else if (g.y > r.bottom - edge) v = Math.ceil((g.y - (r.bottom - edge)) / 6);
      if (v) { main.scrollTop += v; moveDrag(); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function endDrag(cancel) {
    cancelAnimationFrame(raf);
    noScroll = false;
    blockUntil = Date.now() + 450;
    const row = g.row, to = target;
    document.body.classList.remove('dragging-item');
    main.querySelectorAll('.drop-ok, .drop-target').forEach(l => l.classList.remove('drop-ok', 'drop-target'));
    target = null;
    if (!cancel && to && row.dataset.drag === 'p' && typeof movePlan === 'function') {
      if (ghost) ghost.remove(); ghost = null;
      movePlan(row.dataset.pday, to.dataset.pday);
      return;
    }
    if (!cancel && to && to !== row.parentElement && typeof moveShopItem === 'function') {
      if (ghost) ghost.remove(); ghost = null;
      seen(); moveShopItem(row, to.dataset.cat);
      return;
    }
    /* zurückgleiten lassen */
    const r = row.getBoundingClientRect(), gh = ghost;
    ghost = null;
    if (gh) {
      gh.classList.add('back');
      gh.style.top = r.top + 'px';
      setTimeout(() => { gh.remove(); row.classList.remove('drag-src'); }, 220);
    } else row.classList.remove('drag-src');
  }

  /* ---------- Oben nach unten ziehen ---------- */
  const ptr = document.createElement('div');
  ptr.id = 'ptr';
  ptr.innerHTML = Icons.svg('sync');
  document.body.appendChild(ptr);
  let p = null;
  const pullAction = () => {
    if (typeof UI === 'undefined') return null;
    if (UI.tab === 'today') return 'today';
    return (typeof Sync !== 'undefined' && Sync.enabled()) ? 'sync' : null;
  };
  main.addEventListener('touchstart', e => {
    if (main.scrollTop > 0 || e.touches.length !== 1 || !pullAction()) { p = null; return; }
    p = { y0: e.touches[0].clientY, x0: e.touches[0].clientX, d: 0 };
  }, { passive: true });
  main.addEventListener('touchmove', e => {
    if (!p || noScroll || (g && g.mode)) return;
    const d = e.touches[0].clientY - p.y0;
    if (Math.abs(e.touches[0].clientX - p.x0) > Math.abs(d)) { p = null; ptr.classList.remove('show'); return; }
    p.d = d;
    if (d <= 0) { ptr.classList.remove('show'); return; }
    const k = Math.min(1, d / 90);
    ptr.classList.add('show');
    ptr.classList.toggle('ready', k >= 1);
    ptr.style.setProperty('--k', k);
  }, { passive: true });
  main.addEventListener('touchend', () => {
    if (!p) return;
    const ok = p.d >= 90, act = pullAction();
    p = null;
    if (!ok) { ptr.classList.remove('show', 'ready'); return; }
    ptr.classList.add('spin'); tick();
    setTimeout(() => {
      if (act === 'today') {
        UI.seen = UI.seen.concat(UI.shown).slice(-60); UI.seed++; render();
        if (Sync.enabled()) Sync.now(false);
        toast('Neue Vorschläge');
      } else if (act === 'sync') Sync.now(true);
      setTimeout(() => ptr.classList.remove('show', 'ready', 'spin'), 350);
    }, 250);
  });

  /* ---------- Kochmodus: Schritte wischen ---------- */
  const cookEl = document.getElementById('cook');
  let c = null;
  cookEl.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('input, .ctimers')) { c = null; return; }
    c = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  cookEl.addEventListener('touchend', e => {
    if (!c) return;
    const t = e.changedTouches[0], dx = t.clientX - c.x0, dy = t.clientY - c.y0;
    const quick = Date.now() - c.t < 600;
    c = null;
    if (!quick || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const btn = cookEl.querySelector(dx < 0 ? '[data-act=cooknext]' : '[data-act=cookprev]');
    if (!btn) return;
    blockUntil = 0;
    btn.click();
    const st = cookEl.querySelector('.step');
    if (st) { st.classList.remove('in-l', 'in-r'); void st.offsetWidth; st.classList.add(dx < 0 ? 'in-r' : 'in-l'); }
  });
})();
