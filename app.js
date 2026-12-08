'use strict';
const $ = s => document.querySelector(s);
const ic = Icons.svg;
const CLOSE = '<button class="close" data-act="close" aria-label="Schließen">' + Icons.svg('xmark') + '</button>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Speicher ---------- */
const KEY = 'kk.v1';
function load() {
  const base = KK.defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      const st = Object.assign(base, o);
      st.prefs = Object.assign(KK.defaults().prefs, o.prefs || {});
      st.shop = Sync.fixShop(Object.assign({ checked: {}, extra: [] }, o.shop || {}));
      return st;
    }
  } catch (e) { /* kaputte Daten: neu beginnen */ }
  return base;
}
let S = load();
S.thumbs = S.thumbs || [];
S.customIng = S.customIng || {}; S.over = S.over || {}; S.hidden = S.hidden || []; S.tomb = S.tomb || {}; S.mod = S.mod || {};
Object.keys(S.customIng).forEach(k => { ING[k] = S.customIng[k]; });
function save() {
  /* Datum „bald verbrauchen“ nur für Reste, die noch da sind */
  if (S.useBy) Object.keys(S.useBy).forEach(k => { if (S.athome.indexOf(k) < 0) delete S.useBy[k]; });
  try { if (typeof Sync !== 'undefined') Sync.onSave(); } catch (e) { /* Sync optional */ }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll/privat */ }
}
KK.applyPriors(S);

const UI = { tab: 'today', meal: 'dinner', quick: false, seed: 0, seen: [], shown: [], q: '', filter: 'all', showAll: false, detail: null, portions: 2, useup: false, useN: 6 };
/* „Heute verzichten auf …“ (nur auf diesem Gerät, bleibt bis man es ändert) */
UI.avoid = (() => { try { const a = JSON.parse(localStorage.getItem('kk.avoid') || 'null'); if (a && Array.isArray(a.flags) && Array.isArray(a.ids)) return a; } catch (e) { /* egal */ } return { flags: [], ids: [] }; })();
function saveAvoid() { try { localStorage.setItem('kk.avoid', JSON.stringify(UI.avoid)); } catch (e) { /* privat */ } }
function avoidLabel() {
  const a = UI.avoid, parts = a.flags.map(f => (KK.AVOID.find(x => x[0] === f) || [f, f])[1]).concat(a.ids.map(id => KK.ing(id).name.replace(/ \(.*\)/, '')));
  return parts.length ? 'Ohne ' + (parts.length > 2 ? parts.slice(0, 2).join(', ') + ' +' + (parts.length - 2) : parts.join(', ')) : '';
}
const today = () => KK.isoDay(Date.now());
const month = () => new Date().getMonth() + 1;
const rec = id => KK.byId(S, id);

let toastTimer = null;
function toast(msg, label, fn) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  const hide = () => { clearTimeout(toastTimer); t.classList.remove('show'); toastTimer = setTimeout(() => { t.hidden = true; }, 350); };
  if (label && fn) {
    const b = document.createElement('button');
    b.className = 'toast-act'; b.textContent = label;
    b.addEventListener('click', e => { e.stopPropagation(); hide(); fn(); });
    t.appendChild(b);
  }
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hide, label ? 5000 : 2600);
}
const dateLabel = iso => {
  const t = today(), d = KK.daysBetween(t, iso);
  if (d === 0) return 'Heute';
  if (d === 1) return 'Morgen';
  if (d === -1) return 'Gestern';
  return new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(iso + 'T12:00:00'));
};
const hue = c => ({ italienisch: 8, deutsch: 38, asiatisch: 350, indisch: 28, mexikanisch: 15, orientalisch: 22, griechisch: 205, mediterran: 175, international: 265, französisch: 320 }[c] || 30);
const heroBg = c => 'linear-gradient(150deg,hsl(' + (hue(c) + 18) + ',90%,82%) 0%,hsl(' + hue(c) + ',82%,68%) 100%)';

/* ---------- Sheets ---------- */
let sheetTimer = null;
function openSheet(html) {
  const sh = $('#sheet'), p = $('#sheet .panel');
  clearTimeout(sheetTimer);
  $('#sheetBody').innerHTML = html;
  p.scrollTop = 0; p.style.transform = '';
  if (sh.hidden || !sh.classList.contains('open')) { sh.hidden = false; void p.offsetHeight; sh.classList.add('open'); }
}
function hideSheet(instant) {
  const sh = $('#sheet');
  sh.classList.remove('open', 'dragging'); $('#sheet .panel').style.transform = '';
  clearTimeout(sheetTimer);
  if (instant) sh.hidden = true; else sheetTimer = setTimeout(() => { sh.hidden = true; }, 400);
}
function closeSheet() { hideSheet(false); picker = null; }
/* Am Griff nach unten ziehen schließt das Sheet */
(() => {
  const sh = $('#sheet'), p = $('#sheet .panel');
  let y0 = null, dy = 0, t0 = 0;
  p.addEventListener('pointerdown', e => { if (!e.target.closest('.grab-zone')) return; y0 = e.clientY; dy = 0; t0 = performance.now(); p.setPointerCapture(e.pointerId); sh.classList.add('dragging'); });
  p.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); p.style.transform = 'translateY(' + dy + 'px)'; });
  const end = () => { if (y0 == null) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; sh.classList.remove('dragging'); if (dy > 110 || (dy > 30 && v > 0.6)) closeSheet(); else p.style.transform = ''; };
  p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
  /* Auch vom Inhalt aus herunterziehen, wenn ganz oben gescrollt (nicht im Editor, damit nichts verloren geht) */
  let ty = null, tdy = 0, tt = 0, live = false;
  p.addEventListener('touchstart', e => {
    ty = null;
    if (e.touches.length > 1 || e.target.closest('.grab-zone') || p.scrollTop > 0 || e.target.closest('input, textarea, select, .chips-scroll') || $('#eName')) return;
    ty = e.touches[0].clientY; tdy = 0; tt = performance.now(); live = false;
  }, { passive: true });
  p.addEventListener('touchmove', e => {
    if (ty == null) return;
    tdy = e.touches[0].clientY - ty;
    if (!live) { if (tdy < -4 || p.scrollTop > 0) { ty = null; return; } if (tdy < 8) return; live = true; sh.classList.add('dragging'); }
    e.preventDefault();
    p.style.transform = 'translateY(' + Math.max(0, tdy - 8) + 'px)';
  }, { passive: false });
  const tend = () => {
    if (ty == null) return; ty = null;
    if (!live) return;
    sh.classList.remove('dragging');
    const v = tdy / Math.max(1, performance.now() - tt);
    if (tdy > 130 || (tdy > 50 && v > 0.6)) closeSheet(); else p.style.transform = '';
  };
  p.addEventListener('touchend', tend); p.addEventListener('touchcancel', tend);
})();
function setSheet(html) { const p = $('#sheet .panel'), y = p.scrollTop; $('#sheetBody').innerHTML = html; p.scrollTop = y; }

/* ---------- Heute ---------- */
function ctxToday() {
  const wd = new Date().getDay(), weekday = wd >= 1 && wd <= 5;
  return { today: today(), month: month(), meal: UI.meal, seed: String(UI.seed), exclude: UI.seen,
    maxMin: UI.quick ? 25 : (UI.meal === 'dinner' && weekday ? S.prefs.maxWeek : 0), athome: S.athome, avoid: UI.avoid };
}

function sugCard(x) {
  const r = x.r;
  return '<div class="card sug" data-id="' + r.id + '"><div class="hero" style="background:' + heroBg(r.cuisine) + '" data-act="open" data-id="' + r.id + '">' +
    '<span>' + r.emoji + '</span><span class="match">' + x.match + ' % Treffer</span></div><div class="body">' +
    '<h3 data-act="open" data-id="' + r.id + '">' + esc(r.name) + (x.explore ? '<span class="tagnew">Neu entdecken</span>' : '') + '</h3>' +
    '<div class="meta">' + ic('clock') + ' ' + r.minutes + ' Min. · ' + esc(KK.cap(r.cuisine)) + ' · ' + KK.MEALS[r.meal] + '</div>' +
    (x.reasons.length ? '<div class="why">' + ic('sparkles') + '<span>' + esc(x.reasons.join(' · ')) + '</span></div>' : (x.explore ? '<div class="why">' + ic('sparkles') + '<span>Etwas Neues, das ich noch nicht von dir kenne</span></div>' : '')) +
    '<div class="acts"><button data-act="dislike" data-id="' + r.id + '" aria-label="Nicht heute">' + ic('thumbDown') + '</button><button data-act="like" data-id="' + r.id + '" aria-label="Gefällt mir">' + ic('thumbUp') + '</button>' +
    '<button class="p" data-act="addplan" data-id="' + r.id + '">' + ic('calendar') + 'In den Plan</button></div></div></div>';
}

/* Karte im Modus „Reste verwerten“: wie viele Reste, was verwertet wird, was noch fehlt */
/* ---------- Bald verbrauchen ---------- */
const soonWord = n => n < 0 ? 'überfällig' : n === 0 ? 'heute' : n === 1 ? 'morgen' : n === 2 ? 'übermorgen' : 'in ' + n + ' Tagen';
const soonCls = n => n <= 1 ? 'hot' : n <= 3 ? 'warm' : '';
const soonDate = d => new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });
function openUseBy(id) {
  const name = KK.ing(id).name.replace(/ \(.*\)/, ''), cur = S.useBy && S.useBy[id];
  const opt = (v, label) => '<button class="chip' + (cur && v !== 'none' && KK.daysLeft(S, id) === v ? ' on' : '') + '" data-act="usebyset" data-k="' + esc(id) + '" data-v="' + v + '">' + label + '</button>';
  setOrOpen(CLOSE + '<div class="stitle">' + esc(name) + '</div><p class="meta" style="margin:6px 0 14px;line-height:1.4">Bis wann sollte es verbraucht sein? Was bald weg muss, schlage ich bei Resten und im Wochenplan zuerst vor.</p>' +
    '<div class="chips">' + opt(0, 'Heute') + opt(1, 'Morgen') + opt(2, 'Übermorgen') + opt(3, 'In 3 Tagen') + opt(5, 'In 5 Tagen') + opt(7, 'In 1 Woche') + opt(14, 'In 2 Wochen') + '</div>' +
    '<label class="field-label" for="useByDate" style="margin-top:18px">Oder Datum wählen</label><input id="useByDate" type="date" data-k="' + esc(id) + '" value="' + esc(cur || '') + '" min="' + KK.isoDay(Date.now()) + '">' +
    (cur ? '<button class="btn" data-act="usebyset" data-k="' + esc(id) + '" data-v="none">' + ic('xmark') + 'Kein Datum</button>' : ''));
}
document.addEventListener('change', e => {
  if (e.target.id !== 'useByDate' || !e.target.value) return;
  S.useBy = S.useBy || {}; S.useBy[e.target.dataset.k] = e.target.value; save(); closeSheet(); render();
});

function restCard(x) {
  const r = x.r, nm = id => KK.ing(id).name.replace(/ \(.*\)/, '');
  return '<div class="card sug" data-id="' + r.id + '"><div class="hero" style="background:' + heroBg(r.cuisine) + '" data-act="open" data-id="' + r.id + '">' +
    '<span>' + r.emoji + '</span><span class="match">' + x.used.length + ' von ' + S.athome.length + ' Resten</span></div><div class="body">' +
    '<h3 data-act="open" data-id="' + r.id + '">' + esc(r.name) + '</h3>' +
    '<div class="meta">' + ic('clock') + ' ' + r.minutes + ' Min. · ' + esc(KK.cap(r.cuisine)) + ' · ' + KK.MEALS[r.meal] + '</div>' +
    '<div class="why">' + ic('basket') + '<span>Verwertet: ' + esc(x.used.map(u => nm(u.rest) + (u.rest !== u.ing ? ' (statt ' + nm(u.ing) + ')' : '')).join(', ')) + '</span></div>' +
    '<div class="need' + (x.missing.length ? '' : ' ok') + '">' + (x.missing.length ? ic('cart') + '<span>Dazu brauchst du: ' + esc(x.missing.map(nm).join(', ')) + '</span>' : ic('check') + '<span>Alles andere hast du da</span>') + '</div>' +
    '<div class="acts"><button data-act="dislike" data-id="' + r.id + '" aria-label="Nicht heute">' + ic('thumbDown') + '</button><button data-act="like" data-id="' + r.id + '" aria-label="Gefällt mir">' + ic('thumbUp') + '</button>' +
    '<button class="p" data-act="addplan" data-id="' + r.id + '">' + ic('calendar') + 'In den Plan</button></div></div></div>';
}

function openAvoid() {
  const a = UI.avoid, chip = (on, act, v, label) => '<button class="chip bad ' + (on ? 'on' : '') + '" data-act="' + act + '" data-v="' + esc(v) + '">' + esc(label) + '</button>';
  setOrOpen(CLOSE + '<div class="stitle">Verzichten</div><p class="meta" style="margin:6px 0 14px;line-height:1.4">Gilt für die Vorschläge auf „Heute“, bis du es wieder änderst. Deine festen Einstellungen unter „Ich“ bleiben, wie sie sind.</p>' +
    '<h2>Heute ohne</h2><div class="chips">' + KK.AVOID.map(x => chip(a.flags.indexOf(x[0]) >= 0, 'avflag', x[0], x[1])).join('') + '</div>' +
    '<h2>Bestimmte Zutaten</h2><div class="chips">' + a.ids.map(id => chip(true, 'avid', id, KK.ing(id).name.replace(/ \(.*\)/, ''))).join('') +
    '<button class="chip" data-act="avmore">' + ic('plus') + 'Zutat wählen</button></div>' +
    '<div class="row" style="gap:10px;margin-top:22px">' + (a.flags.length || a.ids.length ? '<button class="btn" data-act="avclear">Alles zurücksetzen</button>' : '') + '<button class="btn primary" data-act="close">Fertig</button></div>');
}
function setOrOpen(html) { if (!$('#sheet').hidden && $('#sheet').classList.contains('open')) setSheet(html); else openSheet(html); }

function renderToday() {
  const t = today();
  const planned = S.plan.find(p => p.date === t && !p.done && p.rid);
  const todayInfo = dayInfo(t);
  let h = syncWarn();
  if (todayInfo.type === 'left' && !todayInfo.r) {
    h += '<div class="banner calm"><div class="eyebrow">' + ic('undo') + 'Heute Resteessen</div><div class="meta" style="margin-top:4px">Laut Plan wird heute der Kühlschrank geleert. Unten gibt es trotzdem Ideen.</div></div>';
  } else if (todayInfo.type === 'left') {
    h += '<div class="banner"><div class="eyebrow">' + ic('undo') + 'Heute gibt es Reste</div><div class="row" style="margin-top:6px"><div class="grow"><b>' + todayInfo.r.emoji + ' ' + esc(todayInfo.r.name) +
      '</b></div><button data-act="open" data-id="' + todayInfo.r.id + '">' + ic('book') + 'Rezept</button></div></div>';
  } else if (todayInfo.type === 'free') {
    h += '<div class="banner calm"><div class="eyebrow">' + ic('moon') + 'Heute kochfrei</div><div class="meta" style="margin-top:4px">Laut Plan kochst du heute nicht. Hunger? Unten gibt es trotzdem Ideen.</div></div>';
  } else if (planned && rec(planned.rid)) {
    const r = rec(planned.rid);
    h += '<div class="banner"><div class="eyebrow">' + ic('calendar') + 'Heute geplant</div><div class="row" style="margin-top:6px"><div class="grow"><b>' + r.emoji + ' ' + esc(r.name) +
      '</b></div><button data-act="cook" data-id="' + r.id + '">' + ic('chef') + 'Kochen</button></div></div>';
  }
  const soon = KK.soonList(S, t);
  if (soon.length && !UI.useup) {
    h += '<div class="card soonbar"><div class="row"><span class="soon-ic">' + ic('clock') + '</span><div class="grow"><b>Bald verbrauchen</b><div class="meta">' +
      esc(soon.map(id => KK.ing(id).name.replace(/ \(.*\)/, '') + ' (' + soonWord(KK.daysLeft(S, id, t)) + ')').join(', ')) + '</div></div>' +
      '<button class="btn small primary" data-act="restmode">Rezepte dafür</button></div></div>';
  }
  h += '<div class="seg" style="margin:4px 0 10px"><button data-act="meal" data-v="dinner" class="' + (UI.meal === 'dinner' ? 'on' : '') + '">Mittag / Abend</button>' +
    '<button data-act="meal" data-v="breakfast" class="' + (UI.meal === 'breakfast' ? 'on' : '') + '">Frühstück</button>' +
    '<button data-act="meal" data-v="dessert" class="' + (UI.meal === 'dessert' ? 'on' : '') + '">Nachtisch</button></div>';
  h += '<div class="chips chips-scroll" style="margin-bottom:14px"><button class="chip ' + (UI.quick ? 'on' : '') + '" data-act="quick">' + ic('bolt') + 'Schnell (bis 25 Min.)</button>' +
    '<button class="chip ' + (UI.useup && S.athome.length ? 'on' : '') + '" data-act="restmode">' + ic('basket') + 'Reste verwerten' + (S.athome.length ? ' (' + S.athome.length + ')' : '') + '</button>' +
    '<button class="chip ' + (avoidLabel() ? 'on' : '') + '" data-act="avoid">' + ic('leaf') + esc(avoidLabel() || 'Verzichten') + '</button>' +
    '<button class="chip" data-act="surprise">' + ic('dice') + 'Überrasch mich</button></div>';
  if (UI.useup && S.athome.length) {
    const nm = id => KK.ing(id).name.replace(/ \(.*\)/, '');
    const res = KK.useUpPick(S, ctxToday(), UI.useN), more = KK.useUp(S, ctxToday()).length > res.length;
    const unused = S.athome.filter(id => !res.some(x => x.used.some(u => u.rest === id)));
    h += '<div class="card restbar"><div class="row"><div class="grow"><b>Deine Reste</b><div class="meta">Sortiert nach: was bald weg muss, möglichst viele Reste, wenig einkaufen</div></div><button class="btn small" data-act="athome">' + ic('pencil') + 'Ändern</button></div>' +
      '<div class="chips">' + S.athome.slice().sort((a, b) => KK.urgency(S, b) - KK.urgency(S, a)).map(id => { const n = KK.daysLeft(S, id);
        return '<span class="chip on static' + (n !== null && n <= 2 ? ' urgent' : '') + '">' + esc(nm(id)) + (n !== null && n <= 4 ? ' · ' + soonWord(n) : '') + '</span>'; }).join('') + '</div></div>';
    UI.shown = res.map(x => x.r.id);
    if (!res.length) h += '<div class="empty">Kein Gericht passt zu diesen Resten.<br><small>' + (avoidLabel() ? 'Vielleicht liegt es an „' + esc(avoidLabel()) + '“. ' : '') + 'Mit weniger oder anderen Resten klappt es eher.</small></div>';
    else h += '<div class="sugs">' + res.map(restCard).join('') + '</div>';
    if (unused.length && res.length) h += '<div class="hint">Für ' + esc(unused.map(nm).join(', ')) + ' ist hier kein Gericht dabei.</div>';
    if (more) h += '<button class="btn" data-act="restmore">' + ic('plus') + 'Mehr Gerichte</button>';
    $('#main').innerHTML = h;
    return;
  }
  const list = KK.suggest(S, ctxToday(), 5);
  UI.shown = list.map(x => x.r.id);
  if (!list.length) {
    const why = {};
    KK.all(S).filter(r => UI.meal === 'breakfast' || UI.meal === 'dessert' ? r.meal === UI.meal : (r.meal !== 'breakfast' && r.meal !== 'dessert')).forEach(r => { const x = KK.excluded(r, S.prefs, month()); if (x) why[x] = (why[x] || 0) + 1; });
    const top = Object.keys(why).sort((x, y) => why[y] - why[x]).slice(0, 3).map(k => why[k] + '× ' + ({ 'Diät': 'wegen Ernährung', 'Laktose': 'wegen Laktose', 'Gluten': 'wegen Gluten', 'Nüsse': 'wegen Nüssen', 'Abneigung': 'wegen „Das mag ich nicht“', 'Saison': 'außerhalb der Saison' }[k] || k));
    h += '<div class="empty">Keine passenden Rezepte gefunden.' + (avoidLabel() ? '<br><small>Aktiv: „' + esc(avoidLabel()) + '“ – oben antippen zum Ändern.</small>' : '') + (top.length ? '<br><small>Aussortiert: ' + esc(top.join(', ')) + '. Unter „Ich“ kannst du die Filter anpassen.</small>' : (S.snooze && Object.keys(S.snooze).length ? '' : '<br><small>Lockere die Filter unter „Ich“.</small>')) + '</div>';
  }
  if (list.length) h += '<div class="sugs">' + list.map(sugCard).join('') + '</div>';
  h += '<button class="btn" data-act="reseed">' + ic('sync') + 'Andere Vorschläge</button>';
  h += '<div class="hint">Je öfter du Daumen hoch oder runter gibst und Gerichte bewertest, desto besser passen die Vorschläge.</div>';
  $('#main').innerHTML = h;
}

/* ---------- Plan ---------- */
/* Ein Eintrag pro Tag: Gericht {date, rid, days: 1|2, locked}, kochfreier Tag {date, free: true}.
   „days: 2“ heißt: doppelte Menge kochen, am Folgetag gibt es Reste (wird nicht gespeichert, sondern abgeleitet). */
const addDays = (iso, n) => KK.isoDay(Date.parse(iso + 'T12:00:00') + n * 86400000);
const planDays = () => S.prefs.planDays || 7;
const wdShort = iso => new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(new Date(iso + 'T12:00:00')).replace('.', '');
const dateLong = iso => new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso + 'T12:00:00'));
function dayInfo(date) {
  const p = S.plan.find(x => x.date === date && (x.free || x.left || rec(x.rid)));
  const y = S.plan.find(x => x.date === addDays(date, -1) && x.rid && rec(x.rid));
  if (p && p.free) return { type: 'free', p };
  /* Resteessen selbst eingetragen: Reste vom Vortag, sonst einfach „Kühlschrank leeren“ */
  if (p && p.left) return y ? { type: 'left', p: y, r: rec(y.rid), e: p } : { type: 'left', p, r: null, e: p };
  if (p) return { type: 'dish', p, r: rec(p.rid) };
  if (y && y.days === 2) return { type: 'left', p: y, r: rec(y.rid) };
  return { type: 'empty' };
}
/* Nach Verschieben/Ändern: „2 Tage“ zurücknehmen, wenn der Folgetag inzwischen belegt ist */
function fixBatches() {
  const msgs = [];
  /* Resteessen eingetragen → am Vortag doppelt kochen */
  S.plan.forEach(e => {
    if (!e.left) return;
    const y = S.plan.find(x => x.date === addDays(e.date, -1) && x.rid && rec(x.rid));
    if (y) y.days = 2;
  });
  S.plan.forEach(p => {
    if (p.days === 2 && S.plan.some(x => x !== p && !x.left && x.date === addDays(p.date, 1))) { p.days = 1; const r = rec(p.rid); if (r) msgs.push(r.name); }
  });
  return msgs;
}
function planChanged() { fixBatches(); pruneShop(); save(); redrawTab(); updateBadge(); }
function redrawTab() { const m = $('#main'), y = m.scrollTop; ({ plan: renderPlan, today: renderToday, me: renderMe, shop: renderShop, recipes: () => {} })[UI.tab](); m.scrollTop = y; }

function renderPlan() {
  const t = today(), y = addDays(t, -1), n = planDays();
  S.plan = S.plan.filter(p => p.done ? KK.daysBetween(p.date, t) <= 7 : (p.date >= t || (p.days === 2 && p.date === y)));
  const days = Array.from({ length: n }, (_, i) => addDays(t, i)).map(d => Object.assign({ d }, dayInfo(d)));
  const cookDays = days.filter(x => x.type === 'dish' && !x.p.done), leftDays = days.filter(x => x.type === 'left');
  const freeDays = days.filter(x => x.type === 'free'), empty = days.filter(x => x.type === 'empty');
  const unlocked = cookDays.filter(x => !x.p.locked).length;
  const mins = cookDays.reduce((s, x) => s + x.r.minutes, 0);
  const hm = m => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' Min.' : '') : m + ' Min.';
  const range = n > 1 ? wdShort(t) + ' ' + new Date(t + 'T12:00:00').getDate() + '. – ' + wdShort(days[n - 1].d) + ' ' + new Date(days[n - 1].d + 'T12:00:00').getDate() + '.' : 'Heute';

  let h = '<div class="card plan-card"><div class="plan-head"><div class="grow"><b>' + (n === 7 ? 'Diese Woche' : 'Nächste ' + n + ' Tage') + '</b><div class="meta">Abendessen · ' + range + '</div></div>' +
    '<span class="stepper"><button data-act="pdays" data-d="-1" aria-label="Weniger Tage">' + ic('minus') + '</button><b>' + n + '</b><button data-act="pdays" data-d="1" aria-label="Mehr Tage">' + ic('plus') + '</button></span></div>';
  const stat = (icon, v, label, show) => show ? '<span class="pstat">' + ic(icon) + '<b>' + v + '</b> ' + label + '</span>' : '';
  h += '<div class="pstats">' + stat('chef', cookDays.length, '× kochen', true) + stat('undo', leftDays.length, '× Reste', leftDays.length) +
    stat('moon', freeDays.length, freeDays.length === 1 ? 'Tag frei' : 'Tage frei', freeDays.length) + stat('clock', hm(mins), 'am Herd', mins) + '</div>';
  if (empty.length) h += '<button class="btn primary" data-act="planfill">' + ic('sparkles') + (empty.length === n ? 'Plan erstellen' : empty.length === 1 ? '1 freien Tag füllen' : empty.length + ' leere Tage füllen') + '</button>';
  else if (unlocked) h += '<button class="btn primary" data-act="planall">' + ic('dice') + 'Neu würfeln</button>';
  if (empty.length && unlocked) h += '<button class="linkbtn center" data-act="planall">Alle nicht festgehaltenen neu würfeln</button>';
  h += '<label class="optrow"><span class="grow">Öfter für 2 Tage kochen<span class="meta" style="display:block;margin-top:2px">Eintöpfe, Currys & Co. doppelt kochen, am nächsten Tag gibt es Reste.</span></span><input type="checkbox" data-act="pbatch"' + (S.prefs.batch !== false ? ' checked' : '') + '></label>' +
    '<label class="optrow"><span class="grow">Abwechslung: nicht dieselbe Hauptzutat hintereinander</span><input type="checkbox" data-act="varmain"' + (S.prefs.varMain !== false ? ' checked' : '') + '></label></div>';

  /* Hinweise: geteilte Zutaten und Einkauf */
  const cnt = {};
  cookDays.forEach(x => new Set(KK.perishable(x.r)).forEach(id => { cnt[id] = (cnt[id] || 0) + 1; }));
  const shared = Object.keys(cnt).filter(id => cnt[id] >= 2).map(id => KK.ing(id).name.replace(/ \(.*\)/, ''));
  const notes = [];
  if (shared.length) notes.push(ic('sparkles') + '<span><b>Weniger Reste:</b> ' + esc(shared.slice(0, 3).join(', ')) + (shared.length > 3 ? ' u. a.' : '') + ' ' + (shared.length === 1 ? 'wird' : 'werden') + ' für mehrere Gerichte genutzt.</span>');
  const restUsed = S.athome.filter(id => cookDays.some(x => x.r.ing.some(i => i.id === id)));
  if (restUsed.length) notes.push(ic('basket') + '<span><b>Reste verwertet:</b> ' + esc(restUsed.slice(0, 3).map(id => KK.ing(id).name.replace(/ \(.*\)/, '')).join(', ')) + (restUsed.length > 3 ? ' u. a.' : '') + ' – wird nicht neu eingekauft.</span>');
  if (cookDays.length) notes.push(ic('cart') + '<span>' + cookDays.length + (cookDays.length === 1 ? ' Gericht' : ' Gerichte') + ' auf der Einkaufsliste. <a href="#" data-act="gotoshop" style="font-weight:600">Zur Liste</a></span>');
  if (notes.length) h += '<div class="pnotes">' + notes.map(x => '<div>' + x + '</div>').join('') + '</div>';

  const row = x => {
    const diff = KK.daysBetween(t, x.d), isT = diff === 0;
    const when = diff === 0 ? 'Heute' : diff === 1 ? 'Morgen' : wdShort(x.d);
    const done = x.type === 'dish' && x.p.done;
    let mid, acts;
    if (x.type === 'dish') {
      mid = '<div class="grow" data-act="open" data-id="' + x.r.id + '"><div class="t">' + x.r.emoji + ' ' + esc(x.r.name) + '</div><div class="meta">' + ic('clock') + ' ' + x.r.minutes + ' Min. · ' + esc(KK.cap(x.r.cuisine)) +
        (x.p.days === 2 ? ' · <span class="tag2">' + ic('undo') + 'für 2 Tage</span>' : '') + (x.p.portions && x.p.portions !== S.prefs.portions ? ' · <span class="tag2">' + ic('people') + x.p.portions + ' Pers.</span>' : '') + (x.p.locked && !done ? ' · <span class="lockmark" aria-label="Festgehalten">' + ic('lock') + '</span>' : '') + (done ? ' · gekocht' : '') + '</div></div>';
      acts = done ? '<button class="ibtn" data-act="rate" data-id="' + x.r.id + '" aria-label="Bewerten">' + ic('star') + '</button>'
        : '<button class="ibtn" data-act="swap" data-date="' + x.d + '" aria-label="Anderes Gericht">' + ic('dice') + '</button><button class="ibtn neutral" data-act="daymenu" data-date="' + x.d + '" aria-label="Mehr">' + ic('more') + '</button>';
    } else if (x.type === 'left' && !x.r) {
      mid = '<div class="grow" data-act="daymenu" data-date="' + x.d + '"><div class="t">' + ic('undo') + ' Resteessen</div><div class="meta">Kühlschrank leeren · nichts zu kochen</div></div>';
      acts = '<button class="ibtn neutral" data-act="daymenu" data-date="' + x.d + '" aria-label="Mehr">' + ic('more') + '</button>';
    } else if (x.type === 'left') {
      mid = '<div class="grow" data-act="open" data-id="' + x.r.id + '"><div class="t">' + ic('undo') + ' Reste: ' + esc(x.r.name) + '</div><div class="meta">Vom Vortag · nichts zu kochen</div></div>';
      acts = '<button class="ibtn neutral" data-act="daymenu" data-date="' + x.d + '" aria-label="Mehr">' + ic('more') + '</button>';
    } else if (x.type === 'free') {
      mid = '<div class="grow" data-act="daymenu" data-date="' + x.d + '"><div class="t">' + ic('moon') + ' Kein Kochen</div><div class="meta">Freier Tag, z. B. auswärts essen</div></div>';
      acts = '<button class="ibtn neutral" data-act="daymenu" data-date="' + x.d + '" aria-label="Mehr">' + ic('more') + '</button>';
    } else {
      mid = '<div class="grow" data-act="daymenu" data-date="' + x.d + '"><div class="t">Noch nichts geplant</div><div class="meta">Vorschlag holen, selbst wählen oder frei lassen</div></div>';
      acts = '<button class="ibtn" data-act="dayfill" data-date="' + x.d + '" aria-label="Vorschlag für diesen Tag">' + ic('sparkles') + '</button><button class="ibtn neutral" data-act="daymenu" data-date="' + x.d + '" aria-label="Mehr">' + ic('more') + '</button>';
    }
    return '<div class="prow ptype-' + x.type + (isT && !done ? ' today' : '') + (done ? ' done' : '') + '" data-pday="' + x.d + '"' + (x.type === 'dish' && !done ? ' data-drag="p"' : '') +
      (x.type !== 'empty' && !done ? ' data-swipe="dayrm" data-swipe-full="1" data-date="' + x.d + '"' : '') + '>' +
      '<div class="pdate"><b>' + esc(when) + '</b><span>' + new Date(x.d + 'T12:00:00').getDate() + '</span></div>' + mid + '<div class="prow-acts">' + acts + '</div></div>';
  };
  const wk1 = days.filter(x => KK.daysBetween(t, x.d) <= 6), wk2 = days.filter(x => KK.daysBetween(t, x.d) > 6);
  h += (wk2.length ? '<h2>Diese Woche</h2>' : '<h2>Tag für Tag</h2>') + '<div class="list plist">' + wk1.map(row).join('') + '</div>';
  if (wk2.length) h += '<h2>Danach</h2><div class="list plist">' + wk2.map(row).join('') + '</div>';
  if (cookDays.length > 1 && !localStorage.getItem('kk.planDragSeen')) h += '<div class="hint" style="margin:-2px 16px 12px">Tipp: Gericht gedrückt halten und auf einen anderen Tag ziehen, um Tage zu tauschen. Ganz nach links wischen entfernt es.</div>';
  const past = S.plan.filter(p => p.done && p.date < t && rec(p.rid)).sort((a, b) => b.date.localeCompare(a.date));
  if (past.length) h += '<h2>Zuletzt gekocht</h2><div class="list">' + past.map(p => { const r = rec(p.rid);
    return '<div class="item" data-act="open" data-id="' + r.id + '"><div class="e">' + r.emoji + '</div><div class="grow"><div class="t">' + esc(r.name) + '</div><div class="meta">' + esc(dateLabel(p.date)) + '</div></div>' +
      '<button class="ibtn" data-act="rate" data-id="' + r.id + '" aria-label="Bewerten">' + ic('star') + '</button></div>'; }).join('') + '</div>';
  $('#main').innerHTML = h;
}

/* Leere Tage füllen (all = auch nicht festgehaltene Gerichte neu würfeln) */
function genPlan(all) {
  const t = today(), n = planDays();
  const keep = S.plan.filter(p => p.done || p.free || p.left || p.locked || p.date < t || (!all && p.rid));
  S.plan = KK.genPlan(S, n, t, keep, { batch: S.prefs.batch !== false });
  if (all) { S.shop.checked = {}; S.shop.hide = {}; S.shop.reset = Date.now(); }
  planChanged();
}
function fillDay(date) {
  const t = today();
  const others = S.plan.filter(p => p.date !== date);
  S.plan = KK.genPlan(S, 1, date, others, { batch: false }).filter(p => p.date >= addDays(t, -1) || p.done);
  planChanged();
}

/* Gericht selbst einplanen. Ohne Datum: erster freier Tag ab heute. Selbst gewählt = festgehalten. */
function addToPlan(rid, date) {
  let d = date;
  if (!d) for (let k = 0; k < 60; k++) { const c = addDays(today(), k); if (dayInfo(c).type === 'empty') { d = c; break; } }
  if (!d) return;
  const info = dayInfo(d);
  if (info.type === 'left') info.p.days = 1;
  S.plan = S.plan.filter(p => p.date !== d || p.done);
  S.plan.push({ date: d, rid, done: false, locked: true });
  Object.keys(S.shop.hide || {}).forEach(k => { if (S.shop.hide[k] === true) delete S.shop.hide[k]; });
  S.plan.sort((a, b) => a.date.localeCompare(b.date));
  planChanged();
  toast('Eingeplant: ' + dateLabel(d));
}

function swapDay(date) {
  const old = S.plan.find(p => p.date === date && p.rid);
  const others = S.plan.filter(p => p !== old);
  if (old) S.snooze[old.rid] = today();
  S.plan = KK.genPlan(S, 1, date, others, { batch: false });
  if (old) { delete S.snooze[old.rid]; const nu = S.plan.find(p => p.date === date && p.rid); if (nu && old.days === 2 && KK.batchable(rec(nu.rid))) nu.days = 2; if (nu && old.portions) nu.portions = old.portions; }
  planChanged();
}

/* Zwei Tage tauschen (Verschieben per Menü oder Ziehen) */
function movePlan(from, to) {
  if (from === to) return;
  const a = S.plan.find(p => p.date === from && !p.done && (p.rid || p.free));
  const b = S.plan.find(p => p.date === to && !p.done && (p.rid || p.free || p.left));
  if (!a) return;
  if (dayInfo(to).type === 'left') { const src = dayInfo(to).p; src.days = 1; }
  a.date = to;
  if (b) b.date = from;
  S.plan.sort((x, y) => x.date.localeCompare(y.date));
  const lost = fixBatches();
  try { localStorage.setItem('kk.planDragSeen', '1'); } catch (e) { /* privat */ }
  pruneShop(); save(); renderPlan(); updateBadge();
  toast(lost.length ? 'Getauscht · ' + lost[0] + ' nur noch für 1 Tag' : 'Getauscht: ' + wdShort(from) + ' ↔ ' + wdShort(to));
}

/* Tag leeren (Wischen oder Menü), mit „Rückgängig“ */
function removeDay(d) {
  const before = JSON.parse(JSON.stringify(S.plan)), info = dayInfo(d);
  const shopBefore = JSON.parse(JSON.stringify({ checked: S.shop.checked || {}, hide: S.shop.hide || {} }));
  if (info.type === 'empty') return;
  let what = info.type === 'dish' ? info.r.name : info.type === 'free' ? 'Freier Tag' : 'Resteessen';
  if (info.type === 'left' && info.r) info.p.days = 1;   /* Vortag nur noch einfach kochen */
  S.plan = S.plan.filter(x => x.date !== d || x.done);
  planChanged();
  toast(what + ' entfernt', 'Rückgängig', () => { S.plan = before; Object.assign(S.shop, shopBefore); planChanged(); toast('Wiederhergestellt'); });
}
function menuItem(act, icon, label, extra, cls) {
  return '<div class="item menu-item' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" ' + (extra || '') + '><span class="mi">' + ic(icon) + '</span><div class="grow t">' + label + '</div></div>';
}
function openDayMenu(date) {
  const x = dayInfo(date), dd = 'data-date="' + date + '"';
  let sub = 'Noch nichts geplant', items = '';
  if (x.type === 'dish') {
    sub = x.r.emoji + ' ' + esc(x.r.name);
    const nextType = dayInfo(addDays(date, 1)).type;
    items = menuItem('open', 'book', 'Rezept ansehen', 'data-id="' + x.r.id + '"') +
      menuItem('swap', 'dice', 'Anderes Gericht vorschlagen', dd) +
      menuItem('daypick', 'search', 'Gericht selbst auswählen', dd) +
      (x.p.days === 2 ? menuItem('daydays', 'undo', 'Nur für 1 Tag kochen', dd + ' data-v="1"')
        : menuItem('daydays', 'undo', 'Für 2 Tage kochen' + (nextType === 'empty' ? '' : '<span class="meta" style="display:block">ersetzt, was ' + esc(wdShort(addDays(date, 1))) + ' geplant ist</span>'), dd + ' data-v="2"')) +
      menuItem('dayppl', 'people', 'Personen: ' + (x.p.portions || S.prefs.portions) + (x.p.portions && x.p.portions !== S.prefs.portions ? '' : ' (Standard)') + '<span class="meta" style="display:block">Gäste? Mengen und Einkauf passen sich an</span>', dd) +
      menuItem('lock', x.p.locked ? 'lockOpen' : 'lock', x.p.locked ? 'Nicht mehr festhalten' : 'Festhalten (bleibt beim Neu-Würfeln)', dd) +
      menuItem('daymove', 'swap', 'Mit anderem Tag tauschen', dd) +
      menuItem('dayfree', 'moon', 'Kein Kochen an diesem Tag', dd) +
      menuItem('dayrm', 'trash', 'Aus dem Plan entfernen', dd, 'danger');
  } else if (x.type === 'left' && !x.r) {
    sub = 'Resteessen';
    items = menuItem('dayfill', 'sparkles', 'Doch etwas vorschlagen', dd) + menuItem('daypick', 'search', 'Gericht selbst auswählen', dd) +
      menuItem('daymove', 'swap', 'Mit anderem Tag tauschen', dd) + menuItem('dayfree', 'moon', 'Kein Kochen an diesem Tag', dd) +
      menuItem('dayrm', 'xmark', 'Resteessen aufheben', dd, 'danger');
  } else if (x.type === 'left') {
    sub = 'Reste: ' + esc(x.r.name);
    items = menuItem('open', 'book', 'Rezept ansehen', 'data-id="' + x.r.id + '"') +
      menuItem('daydays', 'chef', 'Doch frisch kochen', 'data-date="' + x.p.date + '" data-v="1"') +
      menuItem('dayfree', 'moon', 'Kein Kochen an diesem Tag', dd);
  } else if (x.type === 'free') {
    sub = 'Kein Kochen';
    items = menuItem('dayfill', 'sparkles', 'Doch etwas vorschlagen', dd) + menuItem('daypick', 'search', 'Gericht selbst auswählen', dd) +
      menuItem('daymove', 'swap', 'Mit anderem Tag tauschen', dd) + menuItem('dayclear', 'xmark', 'Freien Tag aufheben', dd);
  } else {
    const y = dayInfo(addDays(date, -1));
    const leftMeta = y.type === 'dish' ? y.r.emoji + ' ' + esc(y.r.name) + ' wird am Vortag doppelt gekocht'
      : y.type === 'empty' ? 'Was du am Vortag einplanst, wird doppelt gekocht' : 'Kühlschrank leeren, nichts kochen';
    items = menuItem('dayfill', 'sparkles', 'Vorschlag für diesen Tag', dd) + menuItem('daypick', 'search', 'Gericht selbst auswählen', dd) +
      menuItem('dayleft', 'undo', 'Resteessen vom Vortag<span class="meta" style="display:block">' + leftMeta + '</span>', dd) +
      menuItem('dayfree', 'moon', 'Kein Kochen an diesem Tag', dd);
  }
  openSheet(CLOSE + '<div class="stitle">' + esc(dateLong(date)) + '</div><div class="meta" style="font-size:15px">' + sub + '</div><div class="list" style="margin-top:16px">' + items + '</div>');
}
function openPeople(date) {
  const p = S.plan.find(x => x.date === date && x.rid && !x.done);
  if (!p) return;
  const n = p.portions || S.prefs.portions, r = rec(p.rid);
  openSheet(CLOSE + '<div class="stitle">Wie viele essen mit?</div><div class="meta" style="font-size:15px">' + esc(dateLong(date)) + ' · ' + r.emoji + ' ' + esc(r.name) + '</div>' +
    '<div class="card ppl-card"><span class="stepper big"><button data-act="pplset" data-date="' + date + '" data-v="' + (n - 1) + '" aria-label="Weniger">' + ic('minus') + '</button><b>' + n + '</b><button data-act="pplset" data-date="' + date + '" data-v="' + (n + 1) + '" aria-label="Mehr">' + ic('plus') + '</button></span>' +
    '<div class="meta">' + (n === S.prefs.portions ? 'Wie sonst auch' : 'Sonst ' + S.prefs.portions + ', die Einkaufsliste rechnet mit ' + n) + (p.days === 2 ? ' · plus ' + S.prefs.portions + ' für die Reste am nächsten Tag' : '') + '</div></div>' +
    '<div class="chips" style="justify-content:center">' + [2, 4, 6, 8].map(k => '<button class="chip' + (k === n ? ' on' : '') + '" data-act="pplset" data-date="' + date + '" data-v="' + k + '">' + k + ' Personen</button>').join('') + '</div>' +
    '<button class="btn primary" data-act="close" style="margin-top:18px">Fertig</button>');
}
function openMoveMenu(date) {
  const n = Math.max(planDays(), 7), t = today();
  const opts = Array.from({ length: n }, (_, i) => addDays(t, i)).filter(d => d !== date).map(d => {
    const x = dayInfo(d);
    const what = x.type === 'dish' ? x.r.emoji + ' ' + esc(x.r.name) : x.type === 'free' ? 'Kein Kochen' : x.type === 'left' ? (x.r ? 'Reste: ' + esc(x.r.name) : 'Resteessen') : 'Noch frei';
    return '<div class="item" data-act="daymoveto" data-date="' + date + '" data-v="' + d + '"><div class="grow"><div class="t">' + esc(dateLong(d)) + '</div><div class="meta">' + what + '</div></div><span class="chev">' + ic('chevRight') + '</span></div>';
  }).join('');
  openSheet(CLOSE + '<div class="stitle">Tauschen mit …</div><div class="meta" style="font-size:15px">' + esc(dateLong(date)) + '</div><div class="list" style="margin-top:16px">' + opts + '</div>');
}
function openDayPick(date) {
  const list = KK.all(S).filter(r => r.meal !== 'breakfast' && r.meal !== 'dessert' && !KK.excluded(r, S.prefs, month())).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  openSheet(CLOSE + '<div class="stitle">' + (date ? esc(dateLong(date)) : 'Gericht hinzufügen') + '</div><div class="list" style="margin-top:14px">' +
    list.map(r => '<div class="item" data-act="addplan" data-id="' + r.id + '"' + (date ? ' data-date="' + date + '"' : '') + '><div class="e">' + r.emoji + '</div><div class="grow"><div class="t">' + esc(r.name) + '</div><div class="meta">' + ic('clock') + ' ' + r.minutes + ' Min.' + (KK.batchable(r) ? ' · gut für 2 Tage' : '') + '</div></div><span class="chev">' + ic('plus') + '</span></div>').join('') + '</div>');
}

/* ---------- Einkauf ---------- */
function shopText(sl) {
  let t = 'Einkaufsliste\n';
  sl.groups.forEach(g => { t += '\n' + g.name + '\n'; g.items.forEach(i => { t += '☐ ' + (i.text ? i.text + ' ' : '') + i.name + '\n'; }); });
  if (sl.later.length) { t += '\nSpäter frisch kaufen\n'; sl.later.forEach(i => { t += '☐ ' + i.text + ' ' + i.name + ' (ab ' + wdShort(i.buyFrom) + ')\n'; }); }
  return t;
}

function shopSeg(sl) {
  const n = sl.home.filter(i => !i.confirmed).length;
  return '<div class="seg shop-seg"><button data-act="shopview" data-v="list" class="' + (UI.shopView !== 'pantry' ? 'on' : '') + '">Einkaufsliste</button>' +
    '<button data-act="shopview" data-v="pantry" class="' + (UI.shopView === 'pantry' ? 'on' : '') + '">Vorrat' + (n ? ' <span class="seg-badge">' + n + '</span>' : '') + '</button></div>';
}
function renderShop() {
  if (UI.shopView === 'pantry') return renderPantry();
  const sl = KK.shoppingList(S);
  const open = sl.groups.reduce((n, g) => n + g.items.filter(i => !i.checked).length, 0);
  let h = shopSeg(sl) + '<div class="card"><div class="row"><div class="grow"><b>Einkaufsliste</b><div class="meta">' + S.plan.filter(p => !p.done && !p.shopped && p.rid).length + ' Gerichte auf der Liste · ' + open + ' offen' + (sl.home.some(i => !i.confirmed) ? ' · ' + sl.home.filter(i => !i.confirmed).length + ' im Vorrat prüfen' : '') + '</div></div>' +
    '<button class="ibtn" data-act="shopshare" aria-label="Teilen">' + ic('share') + '</button></div>' +
    '<div class="row" style="margin-top:12px;gap:8px"><button class="btn small grow" data-act="shopdone">Abgehakte entfernen</button><button class="btn small danger grow" data-act="shopclear">Liste leeren</button></div></div>';
  h += '<div class="row" style="margin:12px auto 4px"><input type="text" id="extraIn" placeholder="Etwas hinzufügen …" class="grow" enterkeyhint="done" style="background:var(--bg2)"><button class="ibtn on" data-act="extraadd" aria-label="Hinzufügen" style="width:44px;height:44px;font-size:20px">' + ic('plus') + '</button></div>';
  const chk = sl.home.filter(i => !i.confirmed);
  if (chk.length) h += '<div class="item check-banner" data-act="shopview" data-v="pantry"><span class="mi">' + ic('refrigerator') + '</span><div class="grow"><div class="t">' + chk.length + (chk.length === 1 ? ' Sache' : ' Sachen') + ' im Vorrat prüfen</div><div class="meta">' + esc(chk.slice(0, 3).map(i => i.name.replace(/ \(.*\)/, '')).join(', ')) + (chk.length > 3 ? ' …' : '') + '</div></div><span class="chev">' + ic('chevRight') + '</span></div>';
  if (!sl.groups.length && !sl.home.length) h += '<div class="empty">Die Liste füllt sich automatisch, sobald du Gerichte im Plan hast.</div>';
  sl.groups.forEach(g => {
    h += '<h2>' + esc(g.name) + '</h2><div class="list" data-cat="' + g.cat + '">';
    g.items.slice().sort((a, b) => a.checked - b.checked).forEach(i => {
      if (i.extra) {
        h += '<div class="item ' + (i.checked ? 'done' : '') + '" data-act="extracheck" data-i="' + i.i + '" data-drag="x" data-swipe="extradel"><div class="check">' + (i.checked ? ic('check') : '') + '</div>' +
          '<div class="grow"><div class="t">' + esc(i.name) + '</div><button class="linkbtn" data-act="extracat" data-i="' + i.i + '">Selbst hinzugefügt · Abteilung ändern</button></div>' +
          '<button class="ibtn neutral" data-act="extradel" data-i="' + i.i + '" aria-label="Entfernen">' + ic('xmark') + '</button></div>';
        return;
      }
      h += '<div class="item ' + (i.checked ? 'done' : '') + '" data-act="shopcheck" data-k="' + esc(i.key) + '" data-id="' + i.id + '" data-drag="i" data-swipe="shophide"><div class="check">' + (i.checked ? ic('check') : '') + '</div>' +
        '<div class="grow"><div class="t">' + esc(i.name) + '</div><div class="meta">' + (i.needOnly ? 'Fehlt im Vorrat' : (i.more ? 'Zusätzlich · ' : '') + esc(i.recipes.join(', '))) + '</div></div><div class="amt">' + esc(i.text) + '</div></div>';
    });
    h += '</div>';
  });
  if (sl.groups.length && !localStorage.getItem('kk.gesturesSeen')) h += '<div class="hint" style="margin-bottom:14px">Tipp: Eintrag gedrückt halten und in eine andere Abteilung ziehen. Nach links wischen zum Entfernen.</div>';
  if (sl.later.length) {
    h += '<h2>' + ic('leaf') + 'Später frisch kaufen</h2><div class="meta" style="margin:-4px 4px 8px;line-height:1.35">Hält sich nicht bis zum Kochtag. Rutscht automatisch auf die Liste, wenn es Zeit ist. <button class="linkbtn" data-act="freshoff">Doch alles jetzt kaufen</button></div><div class="list later-list">';
    sl.later.forEach(i => {
      const from = KK.daysBetween(today(), i.buyFrom) <= 0 ? 'heute' : KK.daysBetween(today(), i.buyFrom) === 1 ? 'morgen' : wdShort(i.buyFrom);
      h += '<div class="item ' + (i.checked ? 'done' : '') + '" data-act="shopcheck" data-k="' + esc(i.key) + '" data-id="' + i.id + '" data-swipe="shophide"><div class="check">' + (i.checked ? ic('check') : '') + '</div>' +
        '<div class="grow"><div class="t">' + esc(i.name) + '</div><div class="meta">Ab ' + esc(from) + ' kaufen · für ' + esc(wdShort(i.forDate)) + ', ' + esc(i.recipes.join(', ')) + '</div></div><div class="amt">' + esc(i.text) + '</div></div>';
    });
    h += '</div>';
  }
  $('#main').innerHTML = h;
}

/* ---------- Vorrat: prüfen, Fehlt, Angebrochenes, Grundvorrat ---------- */
function renderPantry() {
  const sl = KK.shoppingList(S), nd = S.shop.need || {}, nm = id => KK.ing(id).name.replace(/ \(.*\)/, '');
  const onList = {};
  sl.groups.forEach(g => g.items.forEach(i => { if (!i.extra) onList[i.id] = i; }));
  let h = shopSeg(sl);
  if (sl.home.length) {
    const chk = sl.home.filter(i => !i.confirmed);
    h += '<h2>Für deinen Plan</h2><div class="meta" style="margin:-4px 4px 8px">' + (chk.length ? 'Kurz nachschauen, ob genug da ist. „Fehlt“ setzt es auf die Einkaufsliste.' : 'Alles geprüft.') + '</div><div class="list">';
    sl.home.slice().sort((a, b) => a.confirmed - b.confirmed).forEach(i => {
      h += '<div class="item' + (i.confirmed ? ' done' : '') + '"><div class="grow"><div class="t">' + esc(i.name) + '</div><div class="meta">' + (i.rest ? '<span class="tag2">Angebrochen</span> · ' : '') + esc(i.text + ' · ' + i.recipes.join(', ')) + '</div></div>' +
        (i.confirmed ? '<span class="ok-mark">' + ic('check') + 'Da</span><button class="btn small" data-act="needit" data-id="' + i.id + '">Fehlt doch</button>'
          : '<button class="btn small" data-act="pantryok" data-id="' + i.id + '">Da</button><button class="btn small danger" data-act="needit" data-id="' + i.id + '">Fehlt</button>') + '</div>';
    });
    h += '</div>';
  }
  const miss = Object.keys(nd).filter(id => nd[id]);
  if (miss.length) {
    h += '<h2>Fehlt</h2><div class="list">' + miss.map(id => { const i = onList[id];
      return '<div class="item"><div class="grow"><div class="t">' + esc(nm(id)) + '</div><div class="meta">' + (i && i.checked ? 'Im Einkaufswagen, ist nach dem Einkauf wieder da' : 'Steht auf der Einkaufsliste') + '</div></div>' +
        '<button class="btn small" data-act="needundo" data-id="' + id + '">Doch da</button></div>'; }).join('') + '</div>';
  }
  const planned = S.plan.filter(p => !p.done && p.rid && rec(p.rid)).map(p => rec(p.rid));
  const restSorted = S.athome.slice().sort((a, b) => { const x = KK.daysLeft(S, a), y = KK.daysLeft(S, b); return (x === null ? 999 : x) - (y === null ? 999 : y); });
  h += '<h2>Angebrochenes & Reste<small class="h2note">Datum antippen: bald verbrauchen</small></h2><div class="list">' + (S.athome.length ? restSorted.map(id => { const r = planned.find(x => x.ing.some(i => i.id === id));
    const n = KK.daysLeft(S, id);
    return '<div class="item" data-swipe="restdel" data-k="' + esc(id) + '"><div class="grow"><div class="t">' + esc(nm(id)) + '</div><div class="meta">' +
      (n !== null ? '<span class="soon ' + soonCls(n) + '">' + ic('clock') + 'Verbrauchen: ' + soonWord(n) + ' (' + soonDate(S.useBy[id]) + ')</span><br>' : '') + (r ? 'Wird verbraucht: ' + esc(r.name) : 'Plane ich bevorzugt ein') + '</div></div>' +
      '<button class="ibtn' + (n !== null ? ' ' + soonCls(n) : ' neutral') + '" data-act="useby" data-k="' + esc(id) + '" aria-label="Bald verbrauchen">' + ic('clock') + '</button>' +
      '<button class="btn small" data-act="restdel" data-k="' + esc(id) + '">Aufgebraucht</button></div>'; }).join('')
    : '<div class="item muted">Nichts Angebrochenes eingetragen.</div>') +
    '<div class="item menu-item" data-act="athome"><span class="mi">' + ic('plus') + '</span><div class="grow t" style="color:var(--tint)">Angebrochenes hinzufügen</div></div></div>';
  h += '<h2>Grundvorrat</h2><div class="meta" style="margin:-4px 4px 8px">Hast du normalerweise immer da, kommt nicht auf die Liste. Geht etwas aus, tippe auf „Fehlt“.</div>';
  CATS.forEach(c => {
    const items = S.pantry.filter(id => ((S.prefs.ingCat && S.prefs.ingCat[id]) || KK.ing(id).cat) === c[0] && !nd[id]).sort((a, b) => nm(a).localeCompare(nm(b), 'de'));
    if (!items.length) return;
    h += '<div class="pantry-cat">' + esc(c[1]) + '</div><div class="list">' + items.map(id => '<div class="item"><div class="grow t">' + esc(nm(id)) + '</div><button class="btn small" data-act="needit" data-id="' + id + '">Fehlt</button></div>').join('') + '</div>';
  });
  h += '<button class="btn" data-act="pantry">' + ic('pencil') + 'Grundvorrat bearbeiten</button>';
  $('#main').innerHTML = h;
}

/* Eintrag als erledigt ausblenden und die Menge merken: kommt später mehr dazu, erscheint nur der Rest */
function hideShop(k, sl) {
  sl = sl || KK.shoppingList(S);
  let it = null;
  sl.groups.concat([{ items: sl.later }]).forEach(g => g.items.forEach(i => { if (!i.extra && i.key === k) it = i; }));
  S.shop.hide = S.shop.hide || {};
  const prev = S.shop.hide[k];
  S.shop.hide[k] = it && it.amount > 0 && prev !== true ? (typeof prev === 'number' ? prev : 0) + it.amount : true;
  if (S.shop.checked) delete S.shop.checked[k];
}
/* Gericht gekocht: was dafür schon eingekauft (erledigt) war, ist verbraucht */
function useUpHidden(mut) {
  const amounts = () => { const m = {}, sl = KK.shoppingList(S, true); sl.groups.concat([{ items: sl.later }]).forEach(g => g.items.forEach(i => { if (!i.extra) m[i.key] = (m[i.key] || 0) + i.amount; })); return m; };
  const a = amounts(); mut(); const b = amounts(), h = S.shop.hide || {};
  Object.keys(h).forEach(k => { if (typeof h[k] !== 'number') return; const used = (a[k] || 0) - (b[k] || 0); if (used > 0) h[k] = Math.max(0, h[k] - used); });
}
function pruneShop() {
  const sl = KK.shoppingList(Object.assign({}, S, { shop: Object.assign({}, S.shop, { hide: {} }) })), live = {};
  sl.groups.forEach(g => g.items.forEach(i => { live[i.key] = 1; }));
  sl.later.forEach(i => { live[i.key] = 1; });
  ['hide', 'checked'].forEach(f => { Object.keys(S.shop[f] || {}).forEach(k => { if (!live[k]) delete S.shop[f][k]; }); });
}

/* Eintrag per Ziehen in eine andere Abteilung verschieben (eigene Einträge und Rezept-Zutaten) */
function moveShopItem(row, cat) {
  const c = CATS.find(x => x[0] === cat);
  if (!c) return;
  if (row.dataset.drag === 'x') {
    const x = S.shop.extra[parseInt(row.dataset.i, 10)];
    if (!x) return;
    x.cat = cat; S.prefs.catMem = S.prefs.catMem || {}; S.prefs.catMem[x.name.trim().toLowerCase()] = cat;
  } else {
    S.prefs.ingCat = S.prefs.ingCat || {}; S.prefs.ingCat[row.dataset.id] = cat;
  }
  save(); renderShop(); toast('Verschoben nach ' + c[1]);
}

function updateBadge() {
  const sl = KK.shoppingList(S);
  const open = sl.groups.reduce((n, g) => n + g.items.filter(i => !i.checked).length, 0);
  ['#shopBadge', '#sideShopBadge'].forEach(s => { const b = $(s); if (b) { b.hidden = open === 0; b.textContent = open; } });
}

/* ---------- Rezepte ---------- */
function renderRecipes() {
  const q = UI.q.trim().toLowerCase();
  const filters = [['all', 'Alle'], ['fav', ic('heartFill') + 'Favoriten'], ['breakfast', 'Frühstück'], ['main', 'Hauptgericht'], ['soup', 'Suppe'], ['salad', 'Salat'], ['dessert', 'Nachtisch'], ['quick', ic('bolt') + 'Schnell']];
  let h = '<button class="btn tinted own-rec" data-act="customnew">' + ic('plus') + 'Eigenes Rezept</button>' +
    '<label class="searchfield">' + ic('search') + '<input type="search" id="recQ" placeholder="Rezept oder Zutat suchen" value="' + esc(UI.q) + '" autocomplete="off"></label>' +
    '<div class="chips chips-scroll" style="margin:12px auto 14px">' + filters.map(f => '<button class="chip ' + (UI.filter === f[0] ? 'on' : '') + '" data-act="rfilter" data-v="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>';
  h += '<div id="recList"></div>';
  $('#main').innerHTML = h;
  fillRecipeList();
}

function fillRecipeList() {
  const q = UI.q.trim().toLowerCase(), ctx = ctxToday();
  let list = KK.all(S).filter(r => {
    if (UI.filter === 'fav' && S.favs.indexOf(r.id) < 0) return false;
    if (['breakfast', 'main', 'soup', 'salad', 'dessert'].indexOf(UI.filter) >= 0 && r.meal !== UI.filter) return false;
    if (UI.filter === 'quick' && r.minutes > 25) return false;
    if (q && r.name.toLowerCase().indexOf(q) < 0 && !r.ing.some(i => KK.ing(i.id).name.toLowerCase().indexOf(q) >= 0)) return false;
    return !KK.excluded(r, S.prefs, month());
  }).map(r => ({ r, m: KK.score(S, r, Object.assign({}, ctx, { athome: [] })).match })).sort((a, b) => b.m - a.m);
  const el = $('#recList');
  if (!el) return;
  el.innerHTML = list.length ? '<div class="list">' + list.map(x => '<div class="item" data-act="open" data-id="' + x.r.id + '"><div class="e">' + x.r.emoji + '</div><div class="grow"><div class="t">' +
    esc(x.r.name) + (S.favs.indexOf(x.r.id) >= 0 ? '<span class="fav-dot">' + ic('heartFill') + '</span>' : '') + '</div><div class="meta">' + ic('clock') + ' ' + x.r.minutes + ' Min. · ' + esc(KK.cap(x.r.cuisine)) + '</div></div><div class="pct' + (x.m >= 75 ? ' hi' : '') + '">' + x.m + ' %</div><span class="chev">' + ic('chevRight') + '</span></div>').join('') + '</div>'
    : '<div class="empty">Nichts gefunden. Rezepte, die nicht zu deiner Ernährung passen, werden ausgeblendet.</div>';
}

/* ---------- Rezept-Detail ---------- */
function detailHtml(rid) {
  const r = rec(rid);
  if (!r) return '';
  const sc = KK.score(S, r, ctxToday());
  const k = UI.portions / r.servings;
  const fav = S.favs.indexOf(r.id) >= 0;
  const lastC = KK.lastCooked(S, r.id);
  let h = CLOSE + '<div class="sheet-emoji" style="background:' + heroBg(r.cuisine) + '">' + r.emoji + '</div><div class="stitle">' + esc(r.name) + '</div>' +
    '<div class="meta">' + ic('clock') + ' ' + r.minutes + ' Min. · ' + esc(KK.cap(r.cuisine)) + ' · ' + KK.MEALS[r.meal] + ' · ' + ['', 'einfach', 'mittel', 'anspruchsvoll'][r.level] + '</div>' +
    '<div class="meta" style="margin-top:6px;line-height:1.4"><b style="color:var(--tint)">' + sc.match + ' % Treffer</b>' + (sc.reasons.length ? ' · ' + esc(sc.reasons.join(' · ')) : '') + (lastC ? ' · zuletzt gekocht ' + dateLabel(lastC).toLowerCase() : '') + '</div>' +
    '<div class="acts" style="margin:16px 0 4px"><button class="' + (fav ? 'on' : '') + '" data-act="fav" data-id="' + r.id + '" aria-pressed="' + fav + '">' + ic(fav ? 'heartFill' : 'heart') + 'Favorit</button>' +
    '<button data-act="addplan" data-id="' + r.id + '">' + ic('calendar') + 'Plan</button><button class="p" data-act="cook" data-id="' + r.id + '">' + ic('chef') + 'Kochen</button></div>' +
    '<h2><span class="grow">Zutaten für ' + UI.portions + (UI.portions === 1 ? ' Portion' : ' Portionen') + '</span><span class="stepper"><button data-act="dportions" data-d="-1" aria-label="Weniger Portionen">' + ic('minus') + '</button><b>' + UI.portions + '</b><button data-act="dportions" data-d="1" aria-label="Mehr Portionen">' + ic('plus') + '</button></span></h2><div class="list">';
  r.ing.forEach(i => {
    const have = S.pantry.indexOf(i.id) >= 0 || S.athome.indexOf(i.id) >= 0;
    h += '<div class="ing"><span>' + esc(KK.ing(i.id).name) + (have ? '<span class="have">' + ic('check') + 'da</span>' : '') + '</span><span class="amt">' + esc(KK.fmtAmount(i.amount * k, i.unit)) + '</span></div>';
  });
  h += '</div><h2>Zubereitung</h2><div class="card" style="padding:4px 16px"><ol class="steps">' + r.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></div>';
  h += '<div class="note">Hinweis zu Allergenen: Die Angaben beruhen auf den Zutaten und sind ohne Gewähr. Bitte Verpackungen prüfen.</div>';
  h += '<button class="btn" data-act="edit" data-id="' + r.id + '">' + ic('pencil') + 'Rezept bearbeiten</button>';
  if (S.over[r.id]) h += '<button class="btn" data-act="restore" data-id="' + r.id + '">' + ic('undo') + 'Original wiederherstellen</button>';
  h += '<button class="btn danger" data-act="customdel" data-id="' + r.id + '">' + ic(r.custom ? 'trash' : 'eye') + (r.custom ? 'Rezept löschen' : 'Rezept ausblenden') + '</button>';
  return h;
}
function openRecipe(rid) { UI.detail = rid; UI.portions = S.prefs.portions; openSheet(detailHtml(rid)); }

/* ---------- Bewerten ---------- */
function openRate(rid) {
  const r = rec(rid);
  if (!r) return;
  openSheet(CLOSE + '<div class="stitle">Wie war „' + esc(r.name) + '“?</div><div class="meta">Deine Bewertung bringt mir bei, was dir schmeckt.</div>' +
    '<div class="stars">' + [1, 2, 3, 4, 5].map(n => '<button data-act="star" data-id="' + rid + '" data-n="' + n + '" aria-label="' + n + (n === 1 ? ' Stern' : ' Sterne') + '">' + ic('starFill') + '</button>').join('') + '</div>' +
    '<div class="muted" style="text-align:center;font-size:13px;margin-bottom:10px">1 = nie wieder · 5 = unbedingt wieder</div>');
}
function rate(rid, n) {
  const r = rec(rid);
  S.history = S.history.filter(h => !(h.rid === rid && h.date === today()));
  S.history.push({ rid, date: today(), stars: n, ts: Date.now() });
  const pi = S.plan.find(p => p.rid === rid && !p.done);
  if (pi) useUpHidden(() => { pi.done = true; });
  KK.applyPriors(S);
  save(); closeSheet(); closeCook();
  toast(n >= 4 ? 'Merke ich mir: ' + r.name + ' gefällt dir' : n <= 2 ? 'Verstanden, davon zeige ich dir weniger' : 'Danke, gespeichert');
  updateBadge(); render();
}

/* Nach dem Kochen: verbrauchte Reste austragen, neu Übriggebliebenes eintragen */
function applyRest() {
  if (!cook) return;
  const r = rec(cook.rid);
  if (!r) return;
  const used = r.ing.map(i => i.id), add = Object.keys(cook.rest).filter(id => cook.rest[id]);
  S.athome = S.athome.filter(id => used.indexOf(id) < 0).concat(add);
  save();
  if (add.length) toast('Gemerkt: ' + add.map(id => KK.ing(id).name.replace(/ \(.*\)/, '')).join(', ') + ' übrig');
}
/* ---------- Kochmodus ---------- */
let cook = null, wake = null, cookTick = null, audioCtx = null;
function openCook(rid) {
  cook = { rid, i: -1, timers: [], checked: {}, big: false, tid: 0, rest: {} };
  const pe = S.plan.find(p => p.rid === rid && !p.done);
  UI.portions = ((pe && pe.portions) || S.prefs.portions) + (pe && pe.days === 2 ? S.prefs.portions : 0);
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wake = l; }).catch(() => {}); } catch (e) { /* ohne Display-Wachhalten */ }
  cookTick = setInterval(tickTimers, 1000);
  closeSheetQuiet(); renderCook();
}
function closeSheetQuiet() { hideSheet(true); }
function closeCook() {
  cook = null; $('#cook').hidden = true;
  if (cookTick) { clearInterval(cookTick); cookTick = null; }
  try { if (wake) { wake.release(); wake = null; } } catch (e) { wake = null; }
}
/* Zeitangaben im Schritt erkennen: "12 Minuten", "10 bis 12 Minuten", "1 Stunde" */
function stepTimes(text) {
  const out = [], re = /(\d+)(?:\s*(?:bis|–|-)\s*(\d+))?\s*(Minuten|Minute|Min\.|Sekunden|Stunden|Stunde)/g;
  let m;
  while ((m = re.exec(text))) {
    const n = parseInt(m[2] || m[1], 10), u = m[3];
    const sec = /^Sek/.test(u) ? n : /^Stund/.test(u) ? n * 3600 : n * 60;
    if (sec >= 30) out.push({ sec, label: m[0] });
  }
  return out;
}
function stepIngs(r, text) {
  const t = text.toLowerCase(), k = UI.portions / r.servings;
  return r.ing.filter(i => {
    if (BASICS.indexOf(i.id) >= 0) return false;
    const w = KK.ing(i.id).name.toLowerCase().replace(/\(.*\)/, '').trim().split(' ')[0];
    return w.length >= 4 && t.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0;
  }).map(i => KK.ing(i.id).name.replace(/ \(.*\)/, '') + ' · ' + KK.fmtAmount(i.amount * k, i.unit));
}
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(d => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.25, audioCtx.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + d + 0.3);
      o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 0.32);
    });
  } catch (e) { /* kein Ton möglich */ }
  try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { /* keine Vibration */ }
}
function fmtClock(sec) { sec = Math.max(0, sec); const m = Math.floor(sec / 60), s = sec % 60; return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); }
function timersHtml() {
  if (!cook || !cook.timers.length) return '';
  const now = Date.now();
  return cook.timers.map(t => {
    const left = Math.round((t.end - now) / 1000), done = left <= 0;
    return '<button class="ctimer' + (done ? ' ring' : '') + '" data-act="timerx" data-id="' + t.id + '">' + ic('timer') + esc(t.label) + '<b>' + (done ? 'Fertig! (tippen)' : fmtClock(left)) + '</b></button>';
  }).join('');
}
function tickTimers() {
  if (!cook) return;
  const box = $('#ctimers'); if (!box) return;
  const now = Date.now();
  cook.timers.forEach(t => { if (!t.fired && t.end <= now) { t.fired = true; beep(); toast('Timer: ' + t.label + ' ist fertig'); } });
  box.innerHTML = timersHtml();
}
function renderCook() {
  const r = rec(cook.rid), n = r.steps.length, el = $('#cook');
  const k = UI.portions / r.servings;
  let body;
  if (cook.i < 0) {
    body = '<div class="step" style="font-size:20px;justify-content:flex-start;overflow:auto"><div class="cook-emoji">' + r.emoji + '</div><div class="stitle">' + esc(r.name) +
      '</div><div class="row" style="margin:8px 0 12px"><div class="grow" style="font:400 15px var(--font);color:var(--label2)">Zutaten bereitlegen und abhaken</div><span class="stepper"><button data-act="cportion" data-d="-1" aria-label="Weniger Portionen">' + ic('minus') + '</button><b>' + UI.portions + '</b><button data-act="cportion" data-d="1" aria-label="Mehr Portionen">' + ic('plus') + '</button></span></div><div class="list">' +
      r.ing.map((i, j) => '<div class="ing cing' + (cook.checked[j] ? ' on' : '') + '" data-act="cingcheck" data-i="' + j + '"><span><i class="cbx">' + (cook.checked[j] ? ic('check') : '') + '</i>' + esc(KK.ing(i.id).name) +
        '</span><span class="amt">' + esc(KK.fmtAmount(i.amount * k, i.unit)) + '</span></div>').join('') + '</div></div>';
  } else if (cook.i < n) {
    const txt = r.steps[cook.i], times = stepTimes(txt), ings = stepIngs(r, txt);
    body = '<div class="step' + (cook.big ? ' big' : '') + '"><div class="meta">Schritt ' + (cook.i + 1) + ' von ' + n + '</div><div>' + esc(txt) + '</div>' +
      (ings.length ? '<div class="chips" style="margin-top:14px">' + ings.map(x => '<span class="chip">' + esc(x) + '</span>').join('') + '</div>' : '') +
      (times.length ? '<div class="timer-btns">' + times.map((t, j) => '<button class="btn small primary" data-act="timer" data-j="' + j + '">' + ic('timer') + 'Timer ' + esc(t.label) + '</button>').join('') + '</div>' : '') + '</div>';
  } else {
    const rest = KK.perishable(r).filter((id, j, a) => a.indexOf(id) === j);
    body = '<div class="step" style="text-align:center;align-items:center"><div class="cook-emoji" style="font-size:72px">' + r.emoji + '</div><div class="stitle">Guten Appetit!</div><div style="font:400 17px var(--font);color:var(--label2)">Sag mir danach, wie es geschmeckt hat.</div>' +
      (rest.length ? '<div class="cook-rest"><div class="meta">Ist etwas übrig geblieben? Dann plane ich es als Nächstes ein.</div><div class="chips" style="justify-content:center">' +
        rest.map(id => '<button class="chip' + (cook.rest[id] ? ' on' : '') + '" data-act="crest" data-id="' + id + '">' + (cook.rest[id] ? ic('check') : '') + esc(KK.ing(id).name.replace(/ \(.*\)/, '')) + '</button>').join('') + '</div></div>' : '') + '</div>';
  }
  const pct = Math.round((cook.i + 1) / (n + 1) * 100);
  const dots = '<div class="cprog"><i style="width:' + pct + '%"></i></div>';
  el.innerHTML = '<div class="row cook-head"><b class="grow">Kochmodus</b>' + (cook.i >= 0 && cook.i < n ? '<button class="ibtn' + (cook.big ? ' on' : '') + '" data-act="cbig" aria-label="Große Schrift">' + ic('textSize') + '</button>' : '') + '<button class="close" data-act="cookclose" aria-label="Kochmodus beenden">' + ic('xmark') + '</button></div>' +
    '<div id="ctimers" class="ctimers">' + timersHtml() + '</div>' + body + dots +
    '<div class="nav">' + (cook.i > -1 ? '<button class="btn" data-act="cookprev" style="margin:0">Zurück</button>' : '') +
    (cook.i < n ? '<button class="btn primary" data-act="cooknext" style="margin:0">' + (cook.i === -1 ? 'Los geht’s' : cook.i === n - 1 ? 'Fertig' : 'Weiter') + '</button>'
      : '<button class="btn primary" data-act="cookrate" style="margin:0">' + ic('starFill') + 'Bewerten</button>') + '</div>';
  el.hidden = false;
}
/* ---------- Zutaten-Auswahl ---------- */
let picker = null;
function openPicker(title, selected, onDone, withBasics) {
  picker = { title, sel: selected.slice(), onDone, basics: !!withBasics, q: '', back: $('#mePage') && !$('#sheet').hidden ? $('#mePage').dataset.page : null };
  openSheet(CLOSE + '<div class="stitle">' + esc(title) + '</div><label class="searchfield" style="display:block;margin:12px 0 14px">' + ic('search') + '<input type="search" id="pickQ" placeholder="Zutat suchen" autocomplete="off"></label><div class="chips" id="pickChips"></div>' +
    '<button class="btn primary" data-act="pickdone" style="margin-top:20px;position:sticky;bottom:0">Fertig</button>');
  fillPicker();
}
function fillPicker() {
  const q = picker.q.trim().toLowerCase();
  const ids = Object.keys(ING).filter(id => (picker.basics || BASICS.indexOf(id) < 0 || picker.sel.indexOf(id) >= 0) && (!q || ING[id].name.toLowerCase().indexOf(q) >= 0))
    .sort((a, b) => ING[a].name.localeCompare(ING[b].name, 'de'));
  $('#pickChips').innerHTML = ids.map(id => '<button class="chip ' + (picker.sel.indexOf(id) >= 0 ? 'on' : '') + '" data-act="pick" data-id="' + id + '">' + esc(ING[id].name) + '</button>').join('');
}

/* ---------- Vorlieben ---------- */
const CUISINES = ['italienisch', 'deutsch', 'asiatisch', 'indisch', 'mexikanisch', 'orientalisch', 'griechisch', 'mediterran', 'französisch', 'international'];
const EXCL = [['gluten', 'Gluten'], ['dairy', 'Laktose / Milch'], ['nuts', 'Nüsse'], ['egg', 'Ei'], ['fish', 'Fisch'], ['shellfish', 'Meeresfrüchte']];
const COMMON_DISLIKES = ['champignons', 'oliven', 'aubergine', 'koriander', 'spinat', 'brokkoli', 'lauch', 'sellerie', 'tofu', 'ingwer', 'kürbis', 'speck', 'feta', 'gorgonzola', 'avocado', 'thunfisch', 'kichererbsen', 'zucchini'];

function prefsHtml(part) {
  const p = S.prefs;
  const chip = (on, act, v, label, cls) => '<button class="chip ' + (cls || '') + ' ' + (on ? 'on' : '') + '" data-act="' + act + '" data-v="' + esc(v) + '">' + esc(label) + '</button>';
  let h = '<h2>Ernährung</h2><div class="seg">' + [['all', 'Alles'], ['pesc', 'Pesco'], ['veg', 'Vegetarisch'], ['vegan', 'Vegan']].map(d => '<button data-act="pdiet" data-v="' + d[0] + '" class="' + (p.diet === d[0] ? 'on' : '') + '">' + d[1] + '</button>').join('') + '</div>' +
    '<h2>Unverträglichkeiten / Allergien</h2><div class="chips">' + EXCL.map(e => chip(p.excl.indexOf(e[0]) >= 0, 'pexcl', e[0], e[1], 'bad')).join('') + '</div>' +
    '<h2>Lieblingsküchen</h2><div class="chips">' + CUISINES.map(c => chip(p.likeCuisines.indexOf(c) >= 0, 'pcuis', c, KK.cap(c))).join('') + '</div>' +
    '<h2>Das mag ich nicht</h2><div class="chips">' + COMMON_DISLIKES.map(id => chip(p.dislikes.indexOf(id) >= 0, 'pdis', id, ING[id].name.replace(/ \(.*\)/, ''), 'bad')).join('') +
    '<button class="chip" data-act="pdismore">' + ic('plus') + 'Weitere</button></div>' +
    '<h2>Das esse ich besonders gern</h2><div class="chips">' + p.likeIng.map(id => chip(true, 'plike', id, ING[id] ? ING[id].name.replace(/ \(.*\)/, '') : id)).join('') +
    '<button class="chip" data-act="plikemore">' + ic('plus') + 'Zutat wählen</button></div>';
  const food = h;
  h = '<h2>Unter der Woche höchstens</h2><div class="chips">' + [20, 30, 45, 60, 90].map(m => chip(p.maxWeek === m, 'pmax', String(m), m + ' Min.')).join('') + '</div>' +
    '<h2>Portionen</h2><div class="card plan-head"><span class="grow">Standard-Portionen</span><span class="stepper"><button data-act="pport" data-d="-1" aria-label="Weniger">' + ic('minus') + '</button><b>' + p.portions + '</b><button data-act="pport" data-d="1" aria-label="Mehr">' + ic('plus') + '</button></span></div>';
  const cook = h;
  h = '<h2>Saison</h2><div class="card"><label class="optrow" style="margin-top:0"><span class="grow">Saisonal kochen<span class="meta" style="display:block;margin-top:2px">' +
    (p.season !== false ? 'Saisongerichte nur zur passenden Zeit, Saisongemüse wird bevorzugt.' : 'Alle Gerichte das ganze Jahr, Saison spielt keine Rolle.') +
    '</span></span><input type="checkbox" data-act="pseason"' + (p.season !== false ? ' checked' : '') + '></label>' +
    '<label class="optrow"><span class="grow">Frisches erst kurz vorher kaufen<span class="meta" style="display:block;margin-top:2px">Fisch, Fleisch, Kräuter & Co. für spätere Tage stehen unter „Später frisch kaufen“.</span></span><input type="checkbox" data-act="pfresh"' + (p.freshLater !== false ? ' checked' : '') + '></label></div>';
  const shop = h;
  return part === 'food' ? food : part === 'cook' ? cook : part === 'shop' ? shop : food + cook + shop;
}

function prefsChanged() { KK.applyPriors(S); save(); }

function openOnboarding() {
  openSheet('<div class="sheet-emoji" style="background:' + heroBg('deutsch') + ';margin-top:10px">🧭</div><div class="stitle">Willkommen im Kochkompass</div><div class="meta">Sag mir kurz, was du magst. Danach lerne ich bei jedem Gericht dazu.</div><div id="obBody"></div>' +
    '<button class="btn primary" data-act="obdone" style="margin-top:24px;position:sticky;bottom:0">Los geht’s</button>');
  $('#obBody').innerHTML = prefsHtml();
}

/* ---------- Ich ---------- */
const KIND = { i: 'Zutat', c: 'Küche', p: 'Hauptzutat', t: 'Art von Gericht' };
function tasteRows(arr, pos) {
  const level = v => { const a = Math.abs(v); const n = a >= 0.45 ? 3 : a >= 0.25 ? 2 : 1;
    return { n, word: pos ? ['', 'Eher gern', 'Gern', 'Sehr gern'][n] : ['', 'Eher nicht', 'Lieber nicht', 'Gar nicht'][n] }; };
  return '<div class="list">' + arr.map(x => { const l = level(x.v);
    return '<div class="item taste-row"><div class="grow"><div class="t">' + esc(x.label) + '</div><div class="meta">' + KIND[x.kind] + '</div></div>' +
      '<div class="lvl ' + (pos ? 'pos' : 'neg') + '"><span class="dots" aria-hidden="true">' + [1, 2, 3].map(k => '<i' + (k <= l.n ? ' class="on"' : '') + '></i>').join('') + '</span>' + l.word + '</div></div>'; }).join('') + '</div>';
}
const stars = n => '<span class="starrow" aria-label="' + n + ' Sterne">' + ic('starFill').repeat(n) + '</span>';
const monday = iso => { const d = new Date(iso + 'T12:00:00'), wd = (d.getDay() + 6) % 7; return KK.isoDay(d.getTime() - wd * 86400000); };

/* Monatsrückblick: Anfang des Monats zeigt den Vormonat, solange noch wenig los war */
function reviewHtml() {
  const t = today(), inMonth = k => S.history.filter(h => h.date.slice(0, 7) === k);
  let key = t.slice(0, 7), list = inMonth(key);
  if (list.length < 3 && +t.slice(8) <= 7) { const d = new Date(t + 'T12:00:00'); d.setDate(0); const pk = KK.isoDay(d.getTime()).slice(0, 7); if (inMonth(pk).length) { key = pk; list = inMonth(pk); } }
  /* Serie: Wochen in Folge mit mindestens 3× gekocht (die laufende Woche zählt erst, wenn sie geschafft ist) */
  const perWeek = {};
  S.history.forEach(h => { const w = monday(h.date); perWeek[w] = (perWeek[w] || 0) + 1; });
  const thisWeek = monday(t), nowCnt = perWeek[thisWeek] || 0;
  let w = nowCnt >= 3 ? thisWeek : KK.isoDay(Date.parse(thisWeek + 'T12:00:00') - 7 * 86400000), streak = 0;
  while ((perWeek[w] || 0) >= 3) { streak++; w = KK.isoDay(Date.parse(w + 'T12:00:00') - 7 * 86400000); }
  if (!list.length && !streak && !nowCnt) return '';
  const mName = new Intl.DateTimeFormat('de-DE', { month: 'long' }).format(new Date(key + '-15T12:00:00'));
  const first = {};
  S.history.forEach(h => { if (!first[h.rid] || h.date < first[h.rid]) first[h.rid] = h.date; });
  const newOnes = new Set(list.filter(h => first[h.rid].slice(0, 7) === key).map(h => h.rid)).size;
  const cu = {};
  list.forEach(h => { const r = rec(h.rid); if (r) cu[r.cuisine] = (cu[r.cuisine] || 0) + 1; });
  const topCu = Object.keys(cu).sort((a, b) => cu[b] - cu[a])[0];
  const best = list.filter(h => h.stars && rec(h.rid)).sort((a, b) => b.stars - a.stars || b.date.localeCompare(a.date))[0];
  const tile = (icon, v, k, c) => '<div class="rv-tile" style="--c:' + c + '"><div class="k">' + ic(icon) + k + '</div><div class="v">' + v + '</div></div>';
  let h = '<h2>Dein ' + esc(mName) + '</h2><div class="card review">';
  if (list.length) {
    h += '<div class="rv-grid">' + tile('chef', list.length + '×', 'Gekocht', 'var(--tint)') + tile('sparkles', newOnes, 'Neu entdeckt', 'var(--purple, #af52de)') + '</div>';
    if (topCu) h += '<div class="rv-line">' + ic('forkKnife') + '<span>Lieblingsküche: <b>' + esc(KK.cap(topCu)) + '</b> (' + cu[topCu] + '×)</span></div>';
    if (best) { const r = rec(best.rid); h += '<div class="item rv-best" data-act="open" data-id="' + r.id + '"><div class="e">' + r.emoji + '</div><div class="grow"><div class="meta">Am besten bewertet</div><div class="t">' + esc(r.name) + '</div></div>' + stars(best.stars) + '</div>'; }
  }
  if (streak >= 1) h += '<div class="rv-streak">' + ic('bolt') + '<span><b>' + streak + (streak === 1 ? ' Woche' : ' Wochen in Folge') + '</b> mindestens 3× gekocht' + (nowCnt < 3 ? ' · diese Woche ' + nowCnt + ' von 3' : '') + '</span></div>';
  else if (nowCnt) h += '<div class="rv-streak">' + ic('bolt') + '<span>Diese Woche <b>' + nowCnt + '× gekocht</b> · noch ' + (3 - nowCnt) + '× für eine Serie</span></div>';
  return h + '</div>';
}

/* Gut bewertet oder Favorit, aber über einen Monat nicht mehr gekocht */
function missedHtml() {
  const t = today(), last = {}, best = {};
  S.history.forEach(h => { if (!last[h.rid] || h.date > last[h.rid]) last[h.rid] = h.date; if (h.stars) best[h.rid] = Math.max(best[h.rid] || 0, h.stars); });
  const planned = new Set(S.plan.filter(p => !p.done && p.rid).map(p => p.rid));
  const list = Object.keys(last).filter(rid => {
    const r = rec(rid);
    return r && ((best[rid] || 0) >= 4 || S.favs.indexOf(rid) >= 0) && KK.daysBetween(last[rid], t) >= 30 && !planned.has(rid) && !KK.excluded(r, S.prefs, month());
  }).sort((a, b) => (best[b] || 0) - (best[a] || 0) || last[a].localeCompare(last[b])).slice(0, 5);
  if (!list.length) return '';
  const ago2 = d => { const n = KK.daysBetween(d, t); return n < 60 ? 'vor ' + Math.round(n / 7) + ' Wochen' : 'vor ' + Math.round(n / 30) + ' Monaten'; };
  return '<h2>Lange nicht gekocht</h2><div class="list">' + list.map(rid => { const r = rec(rid);
    return '<div class="item" data-act="open" data-id="' + rid + '"><div class="e">' + r.emoji + '</div><div class="grow"><div class="t">' + esc(r.name) + '</div><div class="meta">Zuletzt ' + ago2(last[rid]) + (best[rid] ? ' · ' + best[rid] + ' ★' : '') + (S.favs.indexOf(rid) >= 0 ? ' · Favorit' : '') + '</div></div>' +
      '<button class="ibtn" data-act="addplan" data-id="' + rid + '" aria-label="Einplanen">' + ic('calendar') + '</button></div>'; }).join('') + '</div>';
}

const ME_PAGES = {
  taste: ['Das schmeckt dir', 'sparkles', 'var(--tint)'],
  food: ['Ernährung & Vorlieben', 'forkKnife', 'var(--green, #34c759)'],
  cook: ['Zeit & Portionen', 'clock', 'var(--orange, #ff9500)'],
  shop: ['Saison & Einkauf', 'cart', 'var(--teal, #30b0c7)'],
  pantry: ['Vorrat & Reste', 'refrigerator', 'var(--blue, #007aff)'],
  history: ['Verlauf', 'book', 'var(--indigo, #5856d6)'],
  sync: ['Synchronisation', 'sync', 'var(--gray, #8e8e93)']
};
function meValue(page) {
  const p = S.prefs;
  if (page === 'food') return ({ all: 'Alles', pesc: 'Pesco', veg: 'Vegetarisch', vegan: 'Vegan' }[p.diet] || '') + (p.excl.length ? ' · ' + p.excl.length + ' Allergie' + (p.excl.length > 1 ? 'n' : '') : '');
  if (page === 'cook') return (p.maxWeek ? p.maxWeek + ' Min.' : '') + ' · ' + p.portions + ' Pers.';
  if (page === 'shop') return p.season !== false ? 'Saisonal' : 'Ganzjährig';
  if (page === 'pantry') return S.pantry.length + (S.athome.length ? ' · ' + S.athome.length + ' Reste' : '');
  if (page === 'history') return String(S.history.length);
  if (page === 'sync') return !Sync.enabled() ? 'Aus' : Sync.state.error ? 'Fehler' : 'An';
  return '';
}
function mePageHtml(page) {
  if (page === 'taste') {
    const pr = KK.profile(S), nRated = S.history.filter(x => x.stars).length, nThumbs = (S.thumbs || []).length;
    let h = '<div class="meta" style="margin:4px 4px 10px;line-height:1.4">Gelernt aus ' + nRated + (nRated === 1 ? ' Bewertung' : ' Bewertungen') + ', ' + nThumbs + ' Mal Daumen hoch oder runter und deinen Vorlieben. Je weiter oben, desto stärker beeinflusst es die Vorschläge.</div>';
    h += pr.likes.length ? tasteRows(pr.likes, true) : '<div class="card muted">Noch zu wenig Daten.</div>';
    if (pr.dislikes.length) h += '<h2>Eher nicht dein Fall</h2>' + tasteRows(pr.dislikes, false);
    return h;
  }
  if (page === 'food' || page === 'cook' || page === 'shop') return prefsHtml(page);
  if (page === 'history') return '<div class="list" style="margin-top:12px">' + (S.history.length ? S.history.slice().reverse().slice(0, 60).map(x => { const r = rec(x.rid); return r ? '<div class="item" data-act="open" data-id="' + r.id + '"><div class="e">' + r.emoji + '</div><div class="grow"><div class="t">' + esc(r.name) + '</div><div class="meta">' + esc(dateLabel(x.date)) + '</div></div>' + stars(x.stars) + '</div>' : ''; }).join('') : '<div class="item muted">Noch nichts gekocht.</div>') + '</div>' +
    (S.hidden.length ? '<h2>Ausgeblendete Rezepte</h2><div class="list">' + S.hidden.map(id => { const r = RECIPES.find(x => x.id === id); return r ? '<div class="item"><div class="e">' + r.emoji + '</div><div class="grow t">' + esc(r.name) + '</div><button class="btn small" data-act="unhide" data-id="' + id + '">Zeigen</button></div>' : ''; }).join('') + '</div>' : '');
  if (page === 'sync') return syncCard() + '<h2>Gerät</h2><div class="card" style="padding-top:4px;padding-bottom:4px"><button class="btn danger" data-act="reset">' + ic('trash') + 'Alles auf diesem Gerät löschen</button></div><div class="note">' + (Sync.enabled() ? 'Die Daten im Repo bleiben erhalten und lassen sich danach wieder laden.' : 'Ohne Synchronisation sind die Daten danach endgültig weg.') + '</div>';
  return '';
}
function openMePage(page) {
  openSheet(CLOSE + '<div class="stitle">' + esc(ME_PAGES[page][0]) + '</div><div id="mePage" data-page="' + page + '">' + mePageHtml(page) + '</div>');
  if (page === 'sync') syncUi();
}
function refreshMePage() {
  const mp = $('#mePage');
  if (!mp || $('#sheet').hidden || (document.activeElement && mp.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) return;
  const pnl = $('#sheet .panel'), y = pnl.scrollTop;
  mp.innerHTML = mePageHtml(mp.dataset.page); pnl.scrollTop = y;
  if (mp.dataset.page === 'sync') syncUi();
}

function renderMe() {
  const pr = KK.profile(S);
  let h = '<div class="stats"><div class="stat" style="--c:var(--tint)"><div class="k">' + ic('chef') + 'Gekocht</div><div class="v">' + S.history.length + '</div></div>' +
    '<div class="stat" style="--c:var(--pink)"><div class="k">' + ic('heartFill') + 'Favoriten</div><div class="v">' + S.favs.length + '</div></div></div>';
  h += reviewHtml();
  h += '<h2>Das schmeckt dir</h2>';
  h += pr.likes.length ? tasteRows(pr.likes.slice(0, 4), true).replace(/<\/div>$/, '') + '<div class="item more-row" data-act="mepage" data-v="taste"><div class="grow t">Alles ansehen</div><span class="chev">' + ic('chevRight') + '</span></div></div>'
    : '<div class="card muted" style="font-size:15px">Noch zu wenig Daten. Gib bei den Vorschlägen Daumen hoch oder runter und bewerte gekochte Gerichte, dann zeige ich hier, was du magst.</div>';
  h += missedHtml();
  const nav = keys => '<div class="list me-nav">' + keys.map(k => { const pg = ME_PAGES[k];
    return '<div class="item" data-act="mepage" data-v="' + k + '"><span class="me-tile" style="--c:' + pg[2] + '">' + ic(pg[1]) + '</span><div class="grow t">' + esc(pg[0]) + '</div><span class="me-val">' + esc(meValue(k)) + '</span><span class="chev">' + ic('chevRight') + '</span></div>'; }).join('') + '</div>';
  h += '<h2>Einstellungen</h2>' + nav(['food', 'cook', 'shop', 'pantry']) + nav(['history', 'sync']);
  h += '<div class="muted" style="font-size:12px;text-align:center;margin:18px 0 6px">Kochkompass v31 · ' + RECIPES.length + ' Rezepte (' + RECIPES.filter(r => r.meal === 'dessert').length + ' Nachtisch)</div>';
  $('#main').innerHTML = h;
}

/* ---------- Rezept-Editor (neu, bearbeiten, Original wiederherstellen) ---------- */
const UNITS = ['g', 'kg', 'ml', 'l', 'EL', 'TL', 'Stk', 'Dose', 'Bund', 'Zehe', 'Scheibe', 'Prise'];
const MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const TAGS = Object.keys(KK.TAG_LABEL).concat(['schnell', 'vegetarisch', 'vegan']).filter((t, i, a) => a.indexOf(t) === i);
const FLAGS = [['m', 'Fleisch'], ['f', 'Fisch'], ['s', 'Meeresfrüchte'], ['d', 'Milch'], ['e', 'Ei'], ['g', 'Gluten'], ['n', 'Nüsse'], ['a', 'Sonst. Tierisches']];
let E = null;
const isBuiltin = id => RECIPES.some(r => r.id === id);

function recipeToE(r) {
  return { id: r.id, name: r.name, emoji: r.emoji, cuisine: r.cuisine, meal: r.meal, minutes: r.minutes, servings: r.servings, level: r.level,
    tags: r.tags.slice(), months: r.months ? r.months.slice() : null,
    ing: r.ing.map(i => ({ name: ING[i.id] ? ING[i.id].name : i.id, amount: i.amount, unit: i.unit })), steps: r.steps.slice(), newIng: null };
}
function newE() {
  return { id: null, name: '', emoji: '🍲', cuisine: 'international', meal: 'main', minutes: 30, servings: 2, level: 2, tags: [], months: null,
    ing: [{ name: '', amount: 1, unit: 'Stk' }, { name: '', amount: 1, unit: 'Stk' }, { name: '', amount: 1, unit: 'Stk' }], steps: ['', ''], newIng: null };
}
function readE() {
  if (!E || !$('#eName')) return;
  E.name = $('#eName').value; E.emoji = $('#eEmoji').value || '🍲';
  E.minutes = parseInt($('#eMin').value, 10) || 30; E.servings = parseInt($('#eServ').value, 10) || 2;
  E.meal = $('#eMeal').value; E.cuisine = $('#eCuis').value; E.level = parseInt($('#eLevel').value, 10) || 2;
  E.ing = Array.from(document.querySelectorAll('.eing')).map(row => ({
    name: row.querySelector('.in').value, amount: parseAmount(row.querySelector('.ia').value), unit: row.querySelector('.iu').value }));
  E.steps = Array.from(document.querySelectorAll('.estep')).map(x => x.value);
}
function parseAmount(s) { const n = parseFloat(String(s).replace(',', '.')); return isFinite(n) && n > 0 ? n : 1; }
function editorHtml() {
  const opt = (arr, cur) => arr.map(x => { const v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + v + '"' + (v == cur ? ' selected' : '') + '>' + l + '</option>'; }).join('');
  const names = Object.keys(ING).map(id => '<option value="' + esc(ING[id].name) + '">').join('');
  let h = CLOSE + '<div class="stitle">' + (E.id ? 'Rezept bearbeiten' : 'Neues Rezept') + '</div>' +
    (E.id && isBuiltin(E.id) ? '<div class="meta">Deine Änderungen ersetzen das Originalrezept auf diesem Gerät. Du kannst es jederzeit wiederherstellen.</div>' : '') +
    '<h2>Name</h2><div class="row"><input type="text" id="eEmoji" value="' + esc(E.emoji) + '" style="width:64px;text-align:center;font-size:22px"><input type="text" id="eName" class="grow" placeholder="z. B. Omas Gulasch" value="' + esc(E.name) + '"></div>' +
    '<div class="row" style="margin-top:10px"><div class="grow"><small>Minuten</small><input type="number" id="eMin" value="' + E.minutes + '" min="5"></div><div class="grow"><small>Portionen</small><input type="number" id="eServ" value="' + E.servings + '" min="1"></div></div>' +
    '<div class="row" style="margin-top:10px"><div class="grow"><small>Art</small><select id="eMeal">' + opt(Object.keys(KK.MEALS).map(k => [k, KK.MEALS[k]]), E.meal) + '</select></div>' +
    '<div class="grow"><small>Küche</small><select id="eCuis">' + opt(CUISINES, E.cuisine) + '</select></div>' +
    '<div class="grow"><small>Aufwand</small><select id="eLevel">' + opt([[1, 'einfach'], [2, 'mittel'], [3, 'anspruchsvoll']], E.level) + '</select></div></div>' +
    '<h2>Zutaten</h2><datalist id="ingNames">' + names + '</datalist>';
  E.ing.forEach((i, n) => {
    h += '<div class="row eing" style="margin-bottom:8px;gap:6px"><input type="text" class="in grow" list="ingNames" placeholder="Zutat" value="' + esc(i.name) + '" style="min-width:0">' +
      '<input type="text" inputmode="decimal" class="ia" value="' + esc(KK.fmtNum ? KK.fmtNum(i.amount) : i.amount) + '" style="width:62px"><select class="iu" style="width:84px">' + opt(UNITS, i.unit) + '</select>' +
      '<button class="ibtn neutral" data-act="eingdel" data-i="' + n + '" aria-label="Zutat entfernen">' + ic('xmark') + '</button></div>';
  });
  h += '<button class="btn small" data-act="eingadd">' + ic('plus') + 'Zutat</button><h2>Zubereitung</h2>';
  E.steps.forEach((s, n) => { h += '<div class="row" style="margin-bottom:8px;align-items:flex-start"><textarea class="estep grow" placeholder="Schritt ' + (n + 1) + '" style="min-height:64px">' + esc(s) + '</textarea><button class="ibtn neutral" data-act="estepdel" data-i="' + n + '" aria-label="Schritt entfernen">' + ic('xmark') + '</button></div>'; });
  h += '<button class="btn small" data-act="estepadd">' + ic('plus') + 'Schritt</button>' +
    '<h2>Eigenschaften</h2><div class="chips">' + TAGS.map(t => '<button class="chip ' + (E.tags.indexOf(t) >= 0 ? 'on' : '') + '" data-act="etag" data-v="' + t + '">' + esc(KK.TAG_LABEL[t] || KK.cap(t)) + '</button>').join('') + '</div>' +
    '<h2>Saison (leer = ganzjährig)</h2><div class="chips">' + MONTHS.map((m, i) => '<button class="chip ' + (E.months && E.months.indexOf(i + 1) >= 0 ? 'on' : '') + '" data-act="emonth" data-v="' + (i + 1) + '">' + m + '</button>').join('') + '</div>' +
    '<button class="btn primary" data-act="esave" style="margin-top:16px">Speichern</button>';
  return h;
}
function openEditor(rid) {
  const r = rid && rec(rid);
  E = r ? recipeToE(r) : newE();
  openSheet(editorHtml());
}
function reEditor() { readE(); setSheet(editorHtml()); }
const normName = s => s.trim().toLowerCase().replace(/ \(.*\)/, '');
function findIng(name) {
  const n = normName(name);
  return Object.keys(ING).find(id => normName(ING[id].name) === n || id === n);
}
/* Schritt 2: unbekannte Zutaten einordnen (Abteilung + Kennzeichen für Ernährungsfilter) */
function newIngHtml() {
  let h = CLOSE + '<div class="stitle">Neue Zutaten einordnen</div><div class="meta">Damit Einkaufsliste und Ernährungsfilter korrekt arbeiten.</div>';
  E.newIng.forEach((x, n) => {
    h += '<div class="card"><b>' + esc(x.name) + '</b><div class="meta" style="margin:6px 0 2px">Abteilung im Supermarkt</div><select data-ni="' + n + '" class="nicat">' +
      CATS.map(c => '<option value="' + c[0] + '"' + (x.cat === c[0] ? ' selected' : '') + '>' + c[1] + '</option>').join('') + '</select>' +
      '<div class="meta" style="margin:8px 0 2px">Enthält</div><div class="chips">' + FLAGS.map(f => '<button class="chip bad ' + (x.flags.indexOf(f[0]) >= 0 ? 'on' : '') + '" data-act="niflag" data-i="' + n + '" data-v="' + f[0] + '">' + f[1] + '</button>').join('') + '</div></div>';
  });
  return h + '<button class="btn primary" data-act="esave2">Rezept speichern</button><button class="btn" data-act="eback">Zurück</button>';
}
function saveRecipe(final) {
  readE();
  const name = E.name.trim(), rows = E.ing.filter(i => i.name.trim());
  if (!name || !rows.length) { toast('Bitte Name und mindestens eine Zutat eintragen'); return; }
  const unknown = [];
  rows.forEach(i => { if (!findIng(i.name) && !unknown.some(u => normName(u.name) === normName(i.name))) unknown.push({ name: i.name.trim(), cat: 'sonst', flags: '' }); });
  if (unknown.length && !final) { E.newIng = unknown; setSheet(newIngHtml()); return; }
  (E.newIng || []).forEach(x => {
    const id = 'x_' + normName(x.name).replace(/[^a-zäöüß0-9]+/g, '_');
    ING[id] = { id, name: x.name, cat: x.cat, flags: x.flags }; S.customIng[id] = ING[id];
  });
  const r = { id: E.id || 'c' + Date.now(), name, emoji: E.emoji.trim() || '🍲', cuisine: E.cuisine, meal: E.meal, minutes: Math.max(5, E.minutes),
    servings: Math.max(1, E.servings), level: E.level, tags: E.tags.filter(t => t !== 'schnell').concat(E.minutes <= 25 ? ['schnell'] : []),
    months: E.months && E.months.length ? E.months.slice().sort((a, b) => a - b) : null,
    ing: rows.map(i => ({ id: findIng(i.name), amount: i.amount, unit: i.unit })), steps: E.steps.map(s => s.trim()).filter(Boolean), custom: !E.id || !isBuiltin(E.id) };
  if (!r.steps.length) r.steps = ['Nach Belieben zubereiten.'];
  r.updated = Date.now();
  if (E.id && isBuiltin(E.id)) { r.edited = true; S.over[r.id] = r; }
  else if (E.id) S.custom = S.custom.map(x => x.id === r.id ? r : x);
  else S.custom.push(r);
  KK.applyPriors(S); save(); closeSheet(); E = null;
  toast('Rezept gespeichert'); render(); updateBadge();
}

function toggleNiFlag(n, f) { const x = E.newIng[n]; const i = x.flags.indexOf(f); x.flags = i >= 0 ? x.flags.replace(f, '') : x.flags + f; setSheet(newIngHtml()); }


/* ---------- Synchronisation (GitHub) ---------- */
function ago(ts) {
  if (!ts) return 'noch nie';
  const m = Math.round((Date.now() - ts) / 60000);
  return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : 'vor ' + Math.round(m / 60) + ' Std.';
}
function syncCard() {
  const c = Sync.cfg();
  let h = '<h2>Synchronisation</h2><div class="card">';
  if (!Sync.enabled()) {
    h += '<div class="meta" style="margin-bottom:8px">Hält Rezepte, Plan und Einkaufsliste auf allen Geräten gleich, über eine Datei in einem privaten GitHub-Repo.</div>' +
      '<small class="field-label">Repo (Name/Repo)</small><input type="text" id="syRepo" placeholder="fjauert-hub/Kochkompass-Daten" value="' + esc(c.repo) + '" autocapitalize="off" autocorrect="off">' +
      '<div style="height:10px"></div><small class="field-label">Zugangs-Token</small><input type="password" id="syTok" placeholder="github_pat_…" autocapitalize="off" autocorrect="off">' +
      '<button class="btn primary" data-act="syncconnect">Verbinden</button><div class="muted" style="font-size:12px">Anleitung steht in der README.</div>';
  } else {
    h += '<div class="row"><div class="grow"><b>Verbunden</b><div class="meta">' + esc(c.repo) + '</div><div class="meta" id="syStatus"></div></div></div>' +
      '<button class="btn primary" data-act="syncnow">' + ic('sync') + 'Jetzt synchronisieren</button>' +
      '<label class="optrow" style="margin:6px 0 4px"><span class="grow">Geschmacksprofil, Bewertungen und Vorlieben mitsynchronisieren</span><input type="checkbox" id="syTaste" data-act="synctaste"' + (c.taste ? ' checked' : '') + '></label>' +
      '<button class="btn" data-act="syncbackups">' + ic('undo') + 'Früheren Stand wiederherstellen</button>' +
      '<button class="btn danger" data-act="syncoff">Verbindung trennen</button>';
  }
  return h + '</div>';
}
/* Frühere Stände aus dem Repo-Verlauf */
const stamp = iso => new Date(iso).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function openBackups() {
  openSheet(CLOSE + '<div class="stitle">Früherer Stand</div><div class="meta" style="font-size:15px">Jeder Sync wird im Repo gespeichert. Wähle einen Stand, um ihn anzusehen.</div><div id="bkList" style="margin-top:16px"><div class="empty"><div class="spinner"></div>Lade Verlauf …</div></div>');
  Sync.backups().then(list => {
    const el = $('#bkList'); if (!el) return;
    el.innerHTML = list.length ? '<div class="list">' + list.map((x, i) => '<div class="item" data-act="syncpick" data-v="' + x.sha + '"><div class="grow"><div class="t">' + esc(stamp(x.date)) + '</div><div class="meta">' + (i === 0 ? 'Aktueller Stand' : esc(ago(Date.parse(x.date)))) + '</div></div><span class="chev">' + ic('chevRight') + '</span></div>').join('') + '</div>'
      : '<div class="empty">Noch keine Sicherungen im Repo.</div>';
  }).catch(err => { const el = $('#bkList'); if (el) el.innerHTML = '<div class="empty">' + esc((err && err.message) || 'Fehler') + '</div>'; });
}
function openBackup(sha) {
  setSheet(CLOSE + '<div class="stitle">Stand ansehen</div><div id="bkOne" style="margin-top:12px"><div class="empty"><div class="spinner"></div>Lade …</div></div>');
  Sync.loadAt(sha).then(b => {
    const f = b.fields || {}, el = $('#bkOne'); if (!el) return;
    const p = f.prefs || {}, plan = (f.plan || []).filter(x => x.rid && rec(x.rid));
    const row = (k, v) => '<div class="item"><div class="grow t">' + k + '</div><div class="meta">' + v + '</div></div>';
    el.innerHTML = '<div class="meta" style="font-size:15px;margin-bottom:12px">Gespeichert ' + esc(b.saved ? stamp(new Date(b.saved).toISOString()) : 'unbekannt') + '</div><div class="list">' +
      row('Gekochte Gerichte', (f.history || []).length) + row('Daumen hoch/runter', (f.thumbs || []).length) + row('Favoriten', (f.favs || []).length) +
      row('Lieblingszutaten', (p.likeIng || []).length) + row('Mag ich nicht', (p.dislikes || []).length) + row('Gerichte im Plan', plan.length) +
      row('Eigene Rezepte', (f.custom || []).length) + row('Vorrat', (f.pantry || []).length) + '</div>' +
      '<div class="note">Übernimmt Vorlieben, Plan, Vorrat und Einkaufsliste aus diesem Stand. Bewertungen und eigene Rezepte von jetzt bleiben zusätzlich erhalten.</div>' +
      '<button class="btn primary" data-act="syncrestore" data-v="' + sha + '" style="margin-top:16px">Diesen Stand wiederherstellen</button>' +
      '<button class="btn" data-act="syncbackups">Zurück zur Liste</button>';
  }).catch(err => { const el = $('#bkOne'); if (el) el.innerHTML = '<div class="empty">' + esc((err && err.message) || 'Fehler') + '</div>'; });
}
/* Warnhinweis, wenn die Daten nicht (mehr) im Repo gesichert werden */
function syncWarn() {
  if (!Sync.enabled()) return '<button class="card warnbar" data-act="syncsetup">' + ic('warn') + '<span class="grow">Daten nicht gesichert<small>Nur auf diesem Gerät gespeichert. Tippen, um den Sync einzurichten.</small></span>' + ic('chevRight') + '</button>';
  if (Sync.state.error && Date.now() - Sync.state.last > 2 * 864e5) return '<button class="card warnbar" data-act="syncsetup">' + ic('warn') + '<span class="grow">' + (Sync.state.last ? 'Seit ' + Math.max(2, Math.floor((Date.now() - Sync.state.last) / 864e5)) + ' Tagen nicht gesichert' : 'Noch nie gesichert') + '<small>' + esc(Sync.state.error) + '. Tippen für Details.</small></span>' + ic('chevRight') + '</button>';
  return '';
}
function syncUi() {
  const b = $('#syncBtn');
  if (b) {
    const on = Sync.enabled();
    b.hidden = false; b.dataset.act = on ? 'syncnow' : 'syncsetup';
    b.innerHTML = ic(!on || (Sync.state.error && !Sync.state.busy) ? 'warn' : 'sync');
    b.classList.toggle('err', !on || (!!Sync.state.error && !Sync.state.busy));
    b.title = !on ? 'Nicht gesichert – Sync einrichten' : Sync.state.error ? 'Sync-Fehler: ' + Sync.state.error : 'Synchronisieren (zuletzt ' + ago(Sync.state.last) + ')';
    b.classList.toggle('spin', !!Sync.state.busy);
  }
  const st = $('#syStatus');
  if (st) st.textContent = Sync.state.busy ? 'Synchronisiere …' : Sync.state.error ? 'Fehler: ' + Sync.state.error : 'Zuletzt: ' + ago(Sync.state.last);
}
function afterSync() {
  const active = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  /* Still im Hintergrund aktualisieren: kein Hinweis (der kommt nur beim bewussten Sync)
     und die Scrollposition bleibt, damit nichts springt. */
  if (!$('#sheet').hidden || cook || active) { updateBadge(); return; }
  const m = $('#main'), y = m.scrollTop;
  render();
  m.scrollTop = Math.min(y, m.scrollHeight - m.clientHeight);
  $('#top').classList.toggle('scrolled', m.scrollTop > 4);
}

/* ---------- Rendern ---------- */
const TITLES = { today: 'Heute', plan: 'Plan', shop: 'Einkauf', recipes: 'Rezepte', me: 'Ich' };
function render() {
  document.querySelectorAll('#tabbar button, #side nav button').forEach(b => { const on = b.dataset.tab === UI.tab; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const tabChanged = render.last !== UI.tab; render.last = UI.tab;
  $('#title').textContent = TITLES[UI.tab];
  $('#sub').textContent = UI.tab === 'today' ? new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()) : '';
  if (tabChanged) { const m = $('#main'); m.classList.remove('fade'); void m.offsetWidth; m.classList.add('fade'); }
  ({ today: renderToday, plan: renderPlan, shop: renderShop, recipes: renderRecipes, me: renderMe })[UI.tab]();
  $('#main').scrollTop = 0;
  $('#top').classList.remove('scrolled');
  updateBadge();
  syncUi();
  refreshMePage();
}

/* ---------- Ereignisse ---------- */
function toggle(arr, v) { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }

document.addEventListener('click', e => {
  const tb = e.target.closest('#tabbar button, #side nav button');
  if (tb) { UI.tab = tb.dataset.tab; render(); return; }
  if (e.target.classList && e.target.classList.contains('backdrop')) { closeSheet(); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act, id = el.dataset.id, v = el.dataset.v, d = el.dataset.date;
  const inSheet = !!el.closest('#sheet');
  const refreshPrefs = () => { prefsChanged(); if (inSheet && $('#obBody')) $('#obBody').innerHTML = prefsHtml(); else { const y = $('#main').scrollTop; render(); $('#main').scrollTop = y; } };

  switch (a) {
    case 'close': closeSheet(); break;
    case 'open': openRecipe(id); break;
    case 'meal': UI.meal = v; UI.seen = []; render(); break;
    case 'quick': UI.quick = !UI.quick; UI.seen = []; render(); break;
    case 'reseed': UI.seen = UI.seen.concat(UI.shown).slice(-60); UI.seed++; render(); break;
    case 'sidesearch': closeSheetQuiet(); if (cook) closeCook(); UI.tab = 'recipes'; render(); setTimeout(() => { const q = $('#recQ'); if (q) { q.focus(); q.select(); } }, 30); break;
    case 'sideathome': closeSheetQuiet(); UI.tab = 'today'; render(); document.querySelector('[data-act=athome]') ? document.querySelector('[data-act=athome]').click() : openPicker('Was hast du noch da?', S.athome, sel => { S.athome = sel; if (sel.length) UI.useup = true; UI.useN = 6; save(); render(); }); break;
    case 'useby': openUseBy(el.dataset.k); break;
    case 'usebyset': {
      const k = el.dataset.k; S.useBy = S.useBy || {};
      if (el.dataset.v === 'none') delete S.useBy[k]; else S.useBy[k] = KK.isoDay(Date.now() + (+el.dataset.v) * 864e5);
      save(); closeSheet(); render(); break;
    }
    case 'athome': openPicker('Was hast du noch da?', S.athome, sel => { S.athome = sel; if (sel.length && UI.tab === 'today') UI.useup = true; UI.useN = 6; save(); render(); }); break;
    case 'restmode':
      if (!S.athome.length) { openPicker('Was hast du noch da?', S.athome, sel => { S.athome = sel; UI.useup = !!sel.length; UI.useN = 6; save(); render(); }); break; }
      UI.useup = !UI.useup; UI.useN = 6; render(); $('#main').scrollTop = 0; break;
    case 'restmore': UI.useN += 6; render(); break;
    case 'avoid': openAvoid(); break;
    case 'avflag': toggle(UI.avoid.flags, v); saveAvoid(); openAvoid(); render(); break;
    case 'avid': UI.avoid.ids = UI.avoid.ids.filter(x => x !== v); saveAvoid(); openAvoid(); render(); break;
    case 'avclear': UI.avoid = { flags: [], ids: [] }; saveAvoid(); openAvoid(); render(); break;
    case 'avmore': openPicker('Worauf verzichten?', UI.avoid.ids, sel => { UI.avoid.ids = sel; saveAvoid(); render(); setTimeout(openAvoid, 450); }, true); break;
    case 'surprise': {
      const l = KK.suggest(S, ctxToday(), 8);
      if (l.length) openRecipe(l[Math.floor(Math.random() * l.length)].r.id); break;
    }
    case 'like': { const r = rec(id); S.thumbs.push({ rid: id, v: 0.5, ts: Date.now() }); KK.learn(S, r, 0.5); save(); toast('Merke ich mir: gefällt dir'); break; }
    case 'dislike': {
      const r = rec(id); S.thumbs.push({ rid: id, v: -0.6, ts: Date.now() }); KK.learn(S, r, -0.6); S.snooze[id] = today(); save();
      toast('Okay, weniger davon'); render(); break;
    }
    case 'addplan': if (inSheet) closeSheetQuiet(); addToPlan(id, d); break;
    case 'fav': toggle(S.favs, id); save(); setSheet(detailHtml(id)); break;
    case 'dportions': UI.portions = Math.max(1, Math.min(12, UI.portions + parseInt(el.dataset.d, 10))); setSheet(detailHtml(UI.detail)); break;
    case 'cook': openCook(id); break;
    case 'cookclose': if (cook && cook.i >= rec(cook.rid).steps.length) applyRest(); closeCook(); break;
    case 'timer': { const r = rec(cook.rid), t = stepTimes(r.steps[cook.i])[parseInt(el.dataset.j, 10)]; if (t) { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch (x) { /* ok */ } cook.timers.push({ id: ++cook.tid, label: t.label, end: Date.now() + t.sec * 1000 }); toast('Timer gestartet: ' + t.label); renderCook(); } break; }
    case 'timerx': cook.timers = cook.timers.filter(x => String(x.id) !== el.dataset.id); renderCook(); break;
    case 'cportion': UI.portions = Math.max(1, Math.min(12, UI.portions + parseInt(el.dataset.d, 10))); renderCook(); break;
    case 'cingcheck': cook.checked[el.dataset.i] = !cook.checked[el.dataset.i]; renderCook(); break;
    case 'cbig': cook.big = !cook.big; renderCook(); break;
    case 'cooknext': cook.i++; renderCook(); break;
    case 'cookprev': cook.i = Math.max(-1, cook.i - 1); renderCook(); break;
    case 'crest': cook.rest[id] = !cook.rest[id]; renderCook(); break;
    case 'cookrate': { const rid = cook.rid; applyRest(); closeCook(); openRate(rid); break; }
    case 'rate': openRate(id); break;
    case 'star': rate(id, parseInt(el.dataset.n, 10)); break;
    case 'pfresh': S.prefs.freshLater = el.checked; save(); updateBadge(); toast(el.checked ? 'Frisches kaufe ich kurz vorher' : 'Alles auf einmal einkaufen'); break;
    case 'freshoff': e.preventDefault(); e.stopPropagation(); S.prefs.freshLater = false; save(); renderShop(); updateBadge(); toast('Alles auf einmal · unter „Ich“ wieder einschaltbar'); break;
    case 'pseason': S.prefs.season = el.checked; refreshPrefs(); toast(el.checked ? 'Saisonal kochen an' : 'Saisonal kochen aus'); break;
    case 'varmain': S.prefs.varMain = el.checked; save(); toast(el.checked ? 'Abwechslung an' : 'Abwechslung aus'); break;
    case 'gotoshop': e.preventDefault(); UI.tab = 'shop'; render(); break;
    case 'pdays': S.prefs.planDays = Math.max(3, Math.min(14, planDays() + parseInt(el.dataset.d, 10))); save(); renderPlan(); break;
    case 'genplan': case 'planfill': genPlan(false); break;
    case 'planall': genPlan(true); toast('Neu gewürfelt, Festgehaltenes bleibt'); break;
    case 'pbatch': S.prefs.batch = el.checked; save(); toast(el.checked ? 'Ich plane öfter für 2 Tage' : 'Jeden Tag frisch kochen'); break;
    case 'lock': { const p = S.plan.find(x => x.date === d && x.rid); if (p) p.locked = !p.locked; save(); if (inSheet) closeSheet(); renderPlan(); break; }
    case 'swap': if (inSheet) closeSheetQuiet(); swapDay(d); break;
    case 'rmplan': if (inSheet) closeSheetQuiet(); S.plan = S.plan.filter(x => x.date !== d || x.done); planChanged(); break;
    case 'daymenu': openDayMenu(d); break;
    case 'dayfill': if (inSheet) closeSheetQuiet(); fillDay(d); break;
    case 'daypick': openDayPick(d); break;
    case 'pickadd': openDayPick(null); break;
    case 'dayfree': {
      if (inSheet) closeSheetQuiet();
      const info = dayInfo(d);
      if (info.type === 'left') info.p.days = 1;
      S.plan = S.plan.filter(x => x.date !== d || x.done);
      S.plan.push({ date: d, free: true });
      S.plan.sort((x, y) => x.date.localeCompare(y.date));
      planChanged(); toast(wdShort(d) + ': kein Kochen');
      break;
    }
    case 'dayleft': {
      if (inSheet) closeSheetQuiet();
      S.plan = S.plan.filter(x => x.date !== d || x.done);
      S.plan.push({ date: d, left: true });
      S.plan.sort((x, y) => x.date.localeCompare(y.date));
      planChanged();
      const y = dayInfo(addDays(d, -1));
      toast(y.type === 'dish' ? wdShort(d) + ': Reste von ' + y.r.name : wdShort(d) + ': Resteessen');
      break;
    }
    case 'dayrm': if (inSheet) closeSheetQuiet(); removeDay(d); break;
    case 'dayclear': if (inSheet) closeSheetQuiet(); S.plan = S.plan.filter(x => !(x.date === d && x.free)); planChanged(); break;
    case 'daydays': {
      if (inSheet) closeSheetQuiet();
      const p = S.plan.find(x => x.date === d && x.rid && !x.done);
      if (!p) break;
      if (v === '2') {
        const nd = addDays(d, 1);
        S.plan = S.plan.filter(x => x.date !== nd || x.done);
        p.days = 2; p.locked = true;
        toast('Doppelt kochen, ' + wdShort(nd) + ' gibt es Reste');
      } else { p.days = 1; S.plan = S.plan.filter(x => !(x.left && x.date === addDays(d, 1))); toast('Nur für 1 Tag'); }
      planChanged();
      break;
    }
    case 'daymove': openMoveMenu(d); break;
    case 'dayppl': openPeople(d); break;
    case 'pplset': {
      const p = S.plan.find(x => x.date === d && x.rid && !x.done);
      if (!p) break;
      const n = Math.max(1, Math.min(20, parseInt(v, 10)));
      if (n === S.prefs.portions) delete p.portions; else p.portions = n;
      p.locked = true; pruneShop(); save(); renderPlan(); updateBadge(); openPeople(d);
      break;
    }
    case 'daymoveto': closeSheetQuiet(); movePlan(d, v); break;
    case 'shopcheck': S.shop.checked[el.dataset.k] = !S.shop.checked[el.dataset.k]; save(); renderShop(); updateBadge(); break;
    case 'extracheck': { const x = S.shop.extra[parseInt(el.dataset.i, 10)]; if (x) x.done = !x.done; save(); renderShop(); updateBadge(); break; }
    case 'extracat': {
      e.stopPropagation();
      const n = parseInt(el.dataset.i, 10), x = S.shop.extra[n];
      if (!x) break;
      const cur = x.cat || KK.guessCat(x.name, S.prefs.catMem);
      openSheet(CLOSE + '<div class="stitle">Abteilung für „' + esc(x.name) + '“</div><div class="meta">Ich merke mir das für das nächste Mal.</div><div class="list" style="margin-top:14px">' +
        CATS.map(c => '<div class="item" data-act="setcat" data-i="' + n + '" data-v="' + c[0] + '"><div class="grow t">' + esc(c[1]) + '</div>' + (c[0] === cur ? '<span class="chev" style="color:var(--tint)">' + ic('check') + '</span>' : '') + '</div>').join('') + '</div>');
      break;
    }
    case 'setcat': {
      const x = S.shop.extra[parseInt(el.dataset.i, 10)];
      if (x) { x.cat = v; S.prefs.catMem = S.prefs.catMem || {}; S.prefs.catMem[x.name.trim().toLowerCase()] = v; save(); }
      closeSheet(); renderShop(); toast('Verschoben nach ' + CATS.find(c => c[0] === v)[1]);
      break;
    }
    case 'shophide': hideShop(el.dataset.k); save(); renderShop(); updateBadge(); break;
    case 'extradel': e.stopPropagation(); S.shop.extra.splice(parseInt(el.dataset.i, 10), 1); save(); renderShop(); updateBadge(); break;
    case 'extraadd': { const inp = $('#extraIn'); if (inp.value.trim()) { const name = inp.value.trim(), cat = KK.guessCat(name, S.prefs.catMem); S.shop.extra.push({ id: Sync.newId(), name, cat, done: false }); save(); renderShop(); updateBadge();
      const c = CATS.find(x => x[0] === cat); toast(name + ' → ' + (c ? c[1] : 'Sonstiges')); const ni = $('#extraIn'); if (ni) ni.focus(); } break; }
    case 'needit': S.shop.need = S.shop.need || {}; S.shop.need[id] = true; if (S.shop.hide) delete S.shop.hide['n|' + id]; if (S.shop.checked) delete S.shop.checked['n|' + id]; if (S.shop.ok) delete S.shop.ok[id]; save(); renderShop(); updateBadge(); toast(KK.ing(id).name.replace(/ \(.*\)/, '') + ' steht auf der Einkaufsliste'); break;
    case 'needundo': if (S.shop.need) delete S.shop.need[id]; S.shop.ok = S.shop.ok || {}; S.shop.ok[id] = today(); delete S.shop.checked['n|' + id]; save(); renderShop(); updateBadge(); break;
    case 'shopview': UI.shopView = v; render(); break;
    case 'restdel': { const k = el.dataset.k; S.athome = S.athome.filter(x => x !== k); save(); renderShop(); toast(KK.ing(k).name.replace(/ \(.*\)/, '') + ' aufgebraucht'); break; }
    case 'pantryok': S.shop.ok = S.shop.ok || {}; S.shop.ok[id] = today(); save(); renderShop(); break;
    case 'shopdone': {
      const sl = KK.shoppingList(S); let n = 0;
      /* Was im Vorrat gefehlt hat und jetzt gekauft ist, gilt wieder als da */
      sl.groups.forEach(g => g.items.forEach(i => { if (i.checked && !i.extra && S.shop.need && S.shop.need[i.id]) { S.shop.ok = S.shop.ok || {}; S.shop.ok[i.id] = today(); } }));
      sl.groups.concat([{ items: sl.later }]).forEach(g => g.items.forEach(i => { if (i.checked && !i.extra) { hideShop(i.key, sl); if (S.shop.need) delete S.shop.need[i.id]; n++; } }));
      S.shop.extra = S.shop.extra.filter(x => { if (x.done) n++; return !x.done; });
      save(); renderShop(); updateBadge(); toast(n ? n + ' Einträge entfernt' : 'Nichts abgehakt'); break;
    }
    case 'shopclear': if (confirm('Einkaufsliste komplett leeren?\nDie Gerichte bleiben im Plan, nur die Liste wird geleert.')) {
      S.plan.forEach(p => { if (!p.done) p.shopped = true; });
      S.shop.extra = []; S.shop.checked = {}; S.shop.hide = {}; S.shop.need = {}; S.shop.reset = Date.now();
      save(); renderShop(); updateBadge(); toast('Einkaufsliste geleert');
    } break;
    case 'shopshare': {
      const t = shopText(KK.shoppingList(S));
      if (navigator.share) navigator.share({ text: t }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Liste kopiert')).catch(() => toast('Kopieren nicht möglich'));
      break;
    }
    case 'rfilter': UI.filter = v; renderRecipes(); break;
    case 'customnew': openEditor(null); break;
    case 'edit': openEditor(id); break;
    case 'eingadd': readE(); E.ing.push({ name: '', amount: 1, unit: 'Stk' }); setSheet(editorHtml()); break;
    case 'eingdel': readE(); E.ing.splice(parseInt(el.dataset.i, 10), 1); setSheet(editorHtml()); break;
    case 'estepadd': readE(); E.steps.push(''); setSheet(editorHtml()); break;
    case 'estepdel': readE(); E.steps.splice(parseInt(el.dataset.i, 10), 1); setSheet(editorHtml()); break;
    case 'etag': readE(); toggle(E.tags, v); setSheet(editorHtml()); break;
    case 'emonth': { readE(); E.months = E.months || []; toggle(E.months, parseInt(v, 10)); if (!E.months.length) E.months = null; setSheet(editorHtml()); break; }
    case 'esave': saveRecipe(false); break;
    case 'esave2': saveRecipe(true); break;
    case 'eback': setSheet(editorHtml()); break;
    case 'niflag': toggleNiFlag(parseInt(el.dataset.i, 10), v); break;
    case 'customdel': if (confirm('Dieses Rezept löschen?')) {
      if (isBuiltin(id)) { S.hidden.push(id); delete S.over[id]; S.tomb['o:' + id] = Date.now(); } else { S.custom = S.custom.filter(r => r.id !== id); S.tomb['c:' + id] = Date.now(); }
      S.plan = S.plan.filter(p => p.rid !== id); S.favs = S.favs.filter(x => x !== id); KK.applyPriors(S); save(); closeSheet(); render(); updateBadge();
    } break;
    case 'restore': delete S.over[id]; S.tomb['o:' + id] = Date.now(); KK.applyPriors(S); save(); openRecipe(id); toast('Original wiederhergestellt'); break;
    case 'unhide': S.hidden = S.hidden.filter(x => x !== id); save(); renderMe(); refreshMePage(); toast('Rezept wieder da'); break;
    case 'pdiet': S.prefs.diet = v; refreshPrefs(); break;
    case 'pexcl': toggle(S.prefs.excl, v); refreshPrefs(); break;
    case 'pcuis': toggle(S.prefs.likeCuisines, v); refreshPrefs(); break;
    case 'pdis': toggle(S.prefs.dislikes, v); S.prefs.likeIng = S.prefs.likeIng.filter(x => x !== v); refreshPrefs(); break;
    case 'plike': S.prefs.likeIng = S.prefs.likeIng.filter(x => x !== v); refreshPrefs(); break;
    case 'pmax': S.prefs.maxWeek = parseInt(v, 10); refreshPrefs(); break;
    case 'pport': S.prefs.portions = Math.max(1, Math.min(10, S.prefs.portions + parseInt(el.dataset.d, 10))); refreshPrefs(); break;
    case 'pdismore': {
      const ob = !!$('#obBody');
      openPicker('Das mag ich nicht', S.prefs.dislikes, sel => { S.prefs.dislikes = sel; S.prefs.likeIng = S.prefs.likeIng.filter(x => sel.indexOf(x) < 0); prefsChanged(); if (ob) openOnboarding(); else render(); });
      break;
    }
    case 'plikemore': {
      const ob = !!$('#obBody');
      openPicker('Das esse ich besonders gern', S.prefs.likeIng, sel => { S.prefs.likeIng = sel; S.prefs.dislikes = S.prefs.dislikes.filter(x => sel.indexOf(x) < 0); prefsChanged(); if (ob) openOnboarding(); else render(); });
      break;
    }
    case 'pantry': openPicker('Vorrat', S.pantry, sel => { S.pantry = sel; save(); render(); }, true); break;
    case 'pick': if (picker) { toggle(picker.sel, id); fillPicker(); } break;
    case 'pickdone': { const p = picker; if (p && p.back) { picker = null; p.onDone(p.sel); openMePage(p.back); break; } closeSheet(); if (p) p.onDone(p.sel); break; }
    case 'mepage': if (v === 'pantry') { closeSheetQuiet(); UI.tab = 'shop'; UI.shopView = 'pantry'; render(); break; } openMePage(v); break;
    case 'obdone': S.prefs.onboarded = true; prefsChanged(); closeSheet(); render(); break;
    case 'syncconnect': {
      const repo = ($('#syRepo').value || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, ''), tok = ($('#syTok').value || '').trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !tok) { toast('Bitte Repo (Name/Repo) und Token eintragen'); break; }
      el.disabled = true; el.textContent = 'Prüfe …';
      Sync.test(repo, tok).then(r => {
        Sync.setCfg(Object.assign(Sync.cfg(), { repo, token: tok }));
        if (!r.private) toast('Achtung: das Repo ist öffentlich');
        syncUi(); render(); Sync.now(true);
      }).catch(err => { toast((err && err.message === 'Failed to fetch') ? 'Keine Verbindung' : err.message); el.disabled = false; el.textContent = 'Verbinden'; });
      break;
    }
    case 'syncnow': Sync.now(true); break;
    case 'syncsetup': openMePage('sync'); break;
    case 'synctaste': Sync.setCfg(Object.assign(Sync.cfg(), { taste: el.checked })); Sync.now(false); break;
    case 'syncoff': if (confirm('Verbindung trennen? Die Daten auf diesem Gerät bleiben erhalten.')) { Sync.setCfg(Object.assign(Sync.cfg(), { repo: '', token: '', linked: '' })); syncUi(); render(); } break;
    case 'syncbackups': openBackups(); break;
    case 'syncpick': openBackup(v); break;
    case 'syncrestore': {
      el.disabled = true; el.textContent = 'Stelle wieder her …';
      Sync.restore(v).then(() => { closeSheet(); render(); updateBadge(); toast('Früherer Stand wiederhergestellt'); })
        .catch(err => { toast('Wiederherstellen fehlgeschlagen: ' + ((err && err.message) || 'Fehler')); el.disabled = false; el.textContent = 'Diesen Stand wiederherstellen'; });
      break;
    }
    case 'reset': if (confirm('Wirklich alle Daten löschen (Vorlieben, Bewertungen, Plan)?')) { localStorage.removeItem(KEY); location.reload(); } break;
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'recQ') { UI.q = e.target.value; fillRecipeList(); }
  if (e.target.id === 'pickQ' && picker) { picker.q = e.target.value; fillPicker(); }
});
document.addEventListener('change', e => {
  if (e.target.classList && e.target.classList.contains('nicat')) E.newIng[parseInt(e.target.dataset.ni, 10)].cat = e.target.value;
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'extraIn') { const b = document.querySelector('[data-act=extraadd]'); if (b) b.click(); } });

/* ---------- Start ---------- */
(() => {
  const b = document.createElement('button');
  b.id = 'syncBtn'; b.hidden = true; b.setAttribute('data-act', 'syncnow'); b.setAttribute('aria-label', 'Synchronisieren');
  $('#top').appendChild(b);
})();
Icons.hydrate();
$('#main').addEventListener('scroll', e => { $('#top').classList.toggle('scrolled', e.target.scrollTop > 4); }, { passive: true });
/* ⌘K / Strg+K: Rezeptsuche (Mac) */
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); const b = document.querySelector('[data-act=sidesearch]'); if (b) b.click(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (cook) closeCook(); } });
render();
if (!S.prefs.onboarded) openOnboarding();
Sync.snapshot(); syncUi();
window.addEventListener('scroll', () => { if (window.scrollY) window.scrollTo(0, 0); });
window.addEventListener('orientationchange', () => setTimeout(() => window.scrollTo(0, 0), 300));
if (Sync.enabled()) Sync.now(false);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sync.enabled()) Sync.now(false); });
window.addEventListener('online', () => { if (Sync.enabled()) Sync.now(false); });
setInterval(syncUi, 30000);
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(() => {});

/* Neue Version: Sobald der Service Worker eine neue Fassung übernommen hat, einen Hinweis zeigen.
   Beim Zurückkehren in die App und alle 30 Minuten wird nach Updates geschaut. */
(function () {
  if (!('serviceWorker' in navigator) || location.protocol.indexOf('http') !== 0) return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || document.getElementById('updBar')) return;
    const b = document.createElement('button');
    b.id = 'updBar'; b.className = 'glass'; b.setAttribute('role', 'status');
    b.innerHTML = Icons.svg('sync') + '<span>Neue Version verfügbar</span><b>Neu laden</b>';
    b.addEventListener('click', () => location.reload());
    document.body.appendChild(b);
  });
  const check = () => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { /* offline */ });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  setInterval(check, 30 * 60 * 1000);
})();
