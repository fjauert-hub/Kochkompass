'use strict';
/* Synchronisation über eine JSON-Datei in einem (privaten) GitHub-Repo.
   Zusammenführen: Rezepte (eigene/angepasste) einzeln nach Änderungszeit, Bewertungen vereinigt,
   Einkaufsliste pro Eintrag (Abhaken auf einem Gerät geht nie durch ein anderes verloren),
   Plan/Vorrat usw. als Ganzes nach „zuletzt geändert gewinnt“. */
const Sync = (() => {
  const CFG_KEY = 'kk.sync';
  const LWW = ['plan', 'shop', 'pantry', 'athome', 'useBy', 'hidden'];
  const TASTE = ['prefs', 'favs', 'snooze'];
  const clone = x => JSON.parse(JSON.stringify(x));
  const state = { busy: false, last: 0, error: '', dirty: false };
  try { state.last = +localStorage.getItem('kk.synced') || 0; } catch (e) { /* privat */ }
  let lastJson = {};
  let timer = null;

  function cfg() {
    try { return Object.assign({ repo: '', token: '', file: 'kochkompass-daten.json', taste: true }, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); }
    catch (e) { return { repo: '', token: '', file: 'kochkompass-daten.json', taste: true }; }
  }
  function setCfg(c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) { /* voll/privat */ } }
  const enabled = () => { const c = cfg(); return !!(c.repo && c.token); };
  /* Welches Repo/welche Datei dieses Gerät schon einmal erfolgreich abgeglichen hat */
  const linkKey = c => c.repo.trim().toLowerCase() + '|' + c.file;
  (() => { const c0 = cfg(); if (c0.repo && c0.token && c0.linked === undefined) setCfg(Object.assign(c0, { linked: linkKey(c0) })); })();
  const fields = c => LWW.concat(c.taste ? TASTE : []);

  /* ---- Einkaufsliste: jeder Eintrag bekommt seinen eigenen Änderungszeitpunkt ----
     shop.ts['c:zwiebel|g'] = wann zuletzt ab-/angehakt, shop.ts['x:<id>'] = wann Extra geändert/gelöscht.
     shop.reset = wann die Liste neu aufgebaut wurde (älteres Abhaken gilt dann nicht mehr). */
  const SHOP_MAPS = [['checked', 'c:'], ['hide', 'h:'], ['need', 'n:'], ['ok', 'o:']];
  const RESET_MAPS = ['checked', 'hide'];
  const TOMB_AGE = 45 * 86400000;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function fixShop(sh) {
    if (!sh) return sh;
    sh.extra = sh.extra || [];
    const seen = {};
    sh.extra.forEach(e => {
      if (e.id) return;
      /* alte Einträge ohne ID: aus dem Namen ableiten, damit beide Geräte dieselbe ID vergeben */
      const n = (seen[e.name] = (seen[e.name] || 0) + 1);
      e.id = 'n-' + e.name + '#' + n;
    });
    return sh;
  }

  function stampShop(prev, cur) {
    if (!prev || !cur) return;
    const now = Date.now();
    cur.ts = cur.ts || {};
    SHOP_MAPS.forEach(([f, p]) => {
      const a = prev[f] || {}, b = cur[f] || {};
      Object.keys(Object.assign({}, a, b)).forEach(k => {
        if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) cur.ts[p + k] = now;
      });
    });
    fixShop(cur);
    const ea = {}, eb = {};
    (prev.extra || []).forEach(e => { if (e.id) ea[e.id] = e; });
    cur.extra.forEach(e => { eb[e.id] = e; });
    Object.keys(Object.assign({}, ea, eb)).forEach(id => {
      if (JSON.stringify(ea[id]) !== JSON.stringify(eb[id])) cur.ts['x:' + id] = now;
    });
  }

  function mergeShop(A, B) {
    A = fixShop(clone(A || {})); B = fixShop(clone(B || {}));
    const ta = A.ts || {}, tb = B.ts || {};
    const reset = Math.max(A.reset || 0, B.reset || 0);
    const old = Date.now() - TOMB_AGE;
    const out = Object.assign({}, B, A, { ts: {}, reset });
    const pick = (key, va, vb, resettable) => {
      const a = ta[key] || 0, b = tb[key] || 0, t = Math.max(a, b);
      if (resettable && t < reset) return undefined;
      let v;
      if (b > a) v = vb;
      else if (a > b) v = va;
      else v = va ? va : (vb !== undefined ? vb : va);   /* gleich alt: abgehakt gewinnt */
      if (t && (v !== undefined || t > old)) out.ts[key] = t;
      return v;
    };
    SHOP_MAPS.forEach(([f, p]) => {
      const a = A[f] || {}, b = B[f] || {}, res = RESET_MAPS.indexOf(f) >= 0;
      out[f] = {};
      Object.keys(Object.assign({}, a, b)).forEach(k => {
        const v = pick(p + k, a[k], b[k], res);
        if (v !== undefined) out[f][k] = v;
      });
    });
    const ea = {}, eb = {};
    A.extra.forEach(e => { ea[e.id] = e; });
    B.extra.forEach(e => { eb[e.id] = e; });
    const ids = A.extra.map(e => e.id).concat(B.extra.map(e => e.id).filter(id => !ea[id]));
    out.extra = [];
    ids.forEach(id => { const v = pick('x:' + id, ea[id], eb[id], false); if (v) out.extra.push(v); });
    /* Löschvermerke (Eintrag weg, Zeitstempel bleibt) übernehmen, bis sie alt sind */
    [ta, tb].forEach(ts => Object.keys(ts).forEach(k => {
      if (out.ts[k] !== undefined || ts[k] <= old) return;
      if ((k[0] === 'c' || k[0] === 'h') && ts[k] < reset) return;
      out.ts[k] = Math.max(ta[k] || 0, tb[k] || 0);
    }));
    return out;
  }

  /* ---- Änderungen erkennen: pro Feld Zeitstempel setzen, wenn sich der Inhalt geändert hat ---- */
  function track() {
    const all = LWW.concat(TASTE);
    if (lastJson.shop !== undefined && S.shop) { try { stampShop(JSON.parse(lastJson.shop), S.shop); } catch (e) { /* egal */ } }
    all.forEach(f => {
      const j = JSON.stringify(S[f]);
      if (lastJson[f] !== undefined && j !== lastJson[f]) S.mod[f] = Date.now();
      lastJson[f] = j;
    });
  }
  function snapshot() { LWW.concat(TASTE).forEach(f => { lastJson[f] = JSON.stringify(S[f]); }); }

  /* ---- Zusammenführen ---- */
  function mergeById(localList, remoteList, tomb, prefix) {
    const map = {};
    (localList || []).forEach(r => { map[r.id] = r; });
    (remoteList || []).forEach(r => {
      const cur = map[r.id];
      if (!cur || (r.updated || 0) > (cur.updated || 0)) map[r.id] = r;
    });
    return Object.keys(map).filter(id => !((tomb[prefix + id] || 0) > (map[id].updated || 0))).map(id => map[id]);
  }

  function merge(L, R, c) {
    const out = {};
    const tomb = Object.assign({}, R.tomb || {});
    Object.keys(L.tomb || {}).forEach(k => { tomb[k] = Math.max(tomb[k] || 0, L.tomb[k]); });
    const rf = R.fields || {}, rm = R.mod || {};
    out.mod = Object.assign({}, L.mod || {});
    const keep = fields(c);
    LWW.concat(TASTE).forEach(f => {
      if (keep.indexOf(f) < 0) { out[f] = clone(L[f]); return; }
      if (f === 'shop' && rf.shop !== undefined) {
        out.shop = mergeShop(L.shop, rf.shop);
        out.mod.shop = Math.max((L.mod || {}).shop || 0, rm.shop || 0);
        return;
      }
      if (rf[f] !== undefined && (rm[f] || 0) > ((L.mod || {})[f] || 0)) { out[f] = clone(rf[f]); out.mod[f] = rm[f]; }
      else out[f] = clone(L[f]);
    });
    out.custom = mergeById(L.custom, rf.custom, tomb, 'c:');
    const overL = Object.keys(L.over || {}).map(k => L.over[k]), overR = Object.keys(rf.over || {}).map(k => rf.over[k]);
    out.over = {};
    mergeById(overL, overR, tomb, 'o:').forEach(r => { out.over[r.id] = r; });
    out.customIng = Object.assign({}, rf.customIng || {}, L.customIng || {});
    if (c.taste) {
      const hist = {};
      (rf.history || []).concat(L.history || []).forEach(h => {
        const k = h.rid + '|' + h.date;
        if (!hist[k] || (h.ts || 0) >= (hist[k].ts || 0)) hist[k] = h;
      });
      out.history = Object.keys(hist).map(k => hist[k]).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
      const th = {};
      (rf.thumbs || []).concat(L.thumbs || []).forEach(t => { th[t.rid + '|' + (t.ts || 0) + '|' + t.v] = t; });
      out.thumbs = Object.keys(th).map(k => th[k]);
    } else { out.history = L.history; out.thumbs = L.thumbs; }
    out.tomb = tomb;
    return out;
  }

  function payload(M, c) {
    const f = {};
    LWW.concat(c.taste ? TASTE : []).forEach(k => { f[k] = M[k]; });
    f.custom = M.custom; f.over = M.over; f.customIng = M.customIng;
    if (c.taste) { f.history = M.history; f.thumbs = M.thumbs; }
    const mod = {};
    Object.keys(M.mod || {}).forEach(k => { if (f[k] !== undefined) mod[k] = M.mod[k]; });
    return { format: 'kochkompass-sync', v: 1, saved: Date.now(), fields: f, mod, tomb: M.tomb || {} };
  }

  /* ---- GitHub ---- */
  const b64enc = s => { const b = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64dec = s => { const bin = atob(s.replace(/\s/g, '')); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new TextDecoder().decode(b); };

  async function gh(c, method, body, ref, raw) {
    const url = 'https://api.github.com/repos/' + c.repo.trim() + '/contents/' + c.file.split('/').map(encodeURIComponent).join('/') + (ref ? '?ref=' + encodeURIComponent(ref) : '');
    const res = await fetch(url, {
      method, cache: 'no-store',
      headers: Object.assign({ Authorization: 'Bearer ' + c.token.trim(), Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    return res;
  }
  function explain(res) {
    if (res.status === 401) return 'Token ungültig oder abgelaufen';
    if (res.status === 403) return 'Keine Berechtigung (Token braucht „Contents: Read and write“)';
    if (res.status === 404) return 'Repo nicht gefunden (Name prüfen, Token muss Zugriff darauf haben)';
    return 'GitHub-Fehler ' + res.status;
  }

  function localState() {
    return { plan: S.plan, shop: S.shop, pantry: S.pantry, athome: S.athome, useBy: S.useBy, hidden: S.hidden, prefs: S.prefs, favs: S.favs, snooze: S.snooze,
      custom: S.custom, over: S.over, customIng: S.customIng, history: S.history, thumbs: S.thumbs, mod: S.mod, tomb: S.tomb };
  }
  function applyMerged(M) {
    Object.keys(M).forEach(k => { S[k] = M[k]; });
    Object.keys(S.customIng || {}).forEach(k => { ING[k] = S.customIng[k]; });
    KK.applyPriors(S);
    snapshot();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll/privat */ }
  }

  async function readFile(res, ref) {
    const j = await res.json();
    let text = j.content ? b64dec(j.content) : '';
    /* Dateien über 1 MB liefert die API ohne Inhalt: dann roh und mit Token nachladen */
    if (!text && j.sha) { const r2 = await gh(cfg(), 'GET', null, ref, true); if (!r2.ok) throw new Error(explain(r2)); text = await r2.text(); }
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('Datei im Repo ist kein gültiges JSON'); }
    if (!data || data.format !== 'kochkompass-sync') throw new Error('Datei im Repo ist keine Kochkompass-Sicherung');
    return { data, sha: j.sha };
  }

  /* Hat dieses Gerät eigene Daten, die man nicht stillschweigend verwerfen sollte? */
  const hasOwnData = () => (S.history || []).length > 0 || (S.custom || []).length > 0 || (S.favs || []).length > 0 || (S.plan || []).some(p => p.rid);

  async function run(attempt) {
    const c = cfg();
    const res = await gh(c, 'GET');
    let remote = null, sha = null;
    if (res.status === 200) ({ data: remote, sha } = await readFile(res));
    else if (res.status !== 404) throw new Error(explain(res));
    const first = c.linked !== linkKey(c);
    if (!remote) LWW.concat(TASTE).forEach(f => { if (!S.mod[f]) S.mod[f] = Date.now(); });
    track();
    const L = localState();
    /* Erstes Verbinden (z. B. nach Neuinstallation): die Daten im Repo haben Vorrang.
       Sonst würden frisch angelegte Einstellungen dieses Geräts als „neuer“ gelten und alles überschreiben.
       Bewertungen, Verlauf und eigene Rezepte werden ohnehin zusammengeführt. */
    if (remote && first && attempt === 0) {
      const when = remote.saved ? new Date(remote.saved).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : 'unbekannt';
      const n = ((remote.fields || {}).history || []).length;
      const adopt = !hasOwnData() || confirm('Im Repo liegen schon Kochkompass-Daten (Stand ' + when + ', ' + n + ' gekochte Gerichte).\n\nOK: Diese Daten übernehmen (empfohlen). Bewertungen und eigene Rezepte von diesem Gerät bleiben zusätzlich erhalten.\n\nAbbrechen: Die Einstellungen dieses Geräts behalten und ins Repo schreiben.');
      if (adopt) { L.mod = {}; if ((remote.fields || {}).shop) L.shop = clone(remote.fields.shop); }
      state.adopted = adopt;
    }
    if (first && attempt === 0) state.firstLink = true;
    const M = remote ? merge(L, remote, c) : Object.assign(clone(L), { tomb: L.tomb || {} });
    const changedLocal = JSON.stringify(payload(M, c).fields) !== JSON.stringify(payload(L, c).fields) || JSON.stringify(M.tomb) !== JSON.stringify(L.tomb || {});
    const out = payload(M, c);
    const same = remote && JSON.stringify(out.fields) === JSON.stringify(remote.fields) && JSON.stringify(out.tomb) === JSON.stringify(remote.tomb || {});
    if (changedLocal) applyMerged(M);
    if (!same) {
      const put = await gh(c, 'PUT', { message: 'Kochkompass Sync', content: b64enc(JSON.stringify(out)), sha: sha || undefined });
      if (put.status === 409 || put.status === 422) {
        if (attempt < 2) return run(attempt + 1);
        throw new Error('Konflikt beim Speichern, bitte nochmal versuchen');
      }
      if (!put.ok) throw new Error(explain(put));
    }
    if (first) setCfg(Object.assign(cfg(), { linked: linkKey(c) }));
    return { changedLocal, pushed: !same };
  }

  async function now(manual) {
    if (!enabled()) return;
    if (state.busy) { state.dirty = true; return; }
    state.busy = true; state.error = ''; ui();
    try {
      const r = await run(0);
      state.last = Date.now();
      try { localStorage.setItem('kk.synced', String(state.last)); } catch (e) { /* privat */ }
      if (r.changedLocal && typeof afterSync === 'function') afterSync();
      if (state.adopted && typeof toast === 'function') toast('Daten aus dem Repo übernommen');
      else if (manual && typeof toast === 'function') toast(r.changedLocal ? 'Neue Daten geladen' : (r.pushed ? 'Gespeichert' : 'Alles aktuell'));
      state.adopted = false; state.firstLink = false;
    } catch (e) {
      state.error = (e && e.message === 'Failed to fetch') ? 'Keine Verbindung' : (e && e.message) || 'Unbekannter Fehler';
      if (manual && typeof toast === 'function') toast('Sync fehlgeschlagen: ' + state.error);
    }
    state.busy = false; ui();
    if (state.dirty) { state.dirty = false; schedule(1500); }
  }

  function schedule(ms) {
    if (!enabled()) return;
    clearTimeout(timer);
    timer = setTimeout(() => now(false), ms || 4000);
  }
  function onSave() { track(); if (enabled()) schedule(4000); }

  async function test(repo, token, file) {
    const c = Object.assign(cfg(), { repo, token, file: file || 'kochkompass-daten.json' });
    const res = await fetch('https://api.github.com/repos/' + repo.trim(), { headers: { Authorization: 'Bearer ' + token.trim(), Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!res.ok) throw new Error(explain(res));
    const j = await res.json();
    if (j.permissions && j.permissions.push === false) throw new Error('Token darf nicht schreiben (Contents: Read and write fehlt)');
    return { private: !!j.private };
  }

  /* ---- Frühere Stände (jeder Sync ist ein Commit im Repo) ---- */
  async function backups() {
    const c = cfg();
    const url = 'https://api.github.com/repos/' + c.repo.trim() + '/commits?per_page=100&path=' + encodeURIComponent(c.file);
    const res = await fetch(url, { cache: 'no-store', headers: { Authorization: 'Bearer ' + c.token.trim(), Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(explain(res));
    const list = (await res.json()).map(x => ({ sha: x.sha, date: x.commit.committer.date }));
    /* pro Tag den letzten Stand, dazu die letzten Stände von heute einzeln */
    const today = new Date().toDateString(), out = [], days = {};
    list.forEach(x => {
      const d = new Date(x.date).toDateString();
      if (d === today) { if (out.filter(y => new Date(y.date).toDateString() === today).length < 8) out.push(x); }
      else if (!days[d]) { days[d] = 1; out.push(x); }
    });
    return out;
  }
  async function loadAt(sha) {
    const res = await gh(cfg(), 'GET', null, sha);
    if (res.status !== 200) throw new Error(explain(res));
    return (await readFile(res, sha)).data;
  }
  /* Stand übernehmen: Einstellungen, Plan, Vorrat usw. aus der Sicherung; Bewertungen und eigene Rezepte werden ergänzt */
  async function restore(sha) {
    const b = await loadAt(sha), c = Object.assign(cfg(), { taste: true });
    track();
    const L = localState(), t = Date.now(), prevShop = clone(S.shop || {});
    const R = { fields: b.fields || {}, mod: {}, tomb: b.tomb || {} };
    LWW.concat(TASTE).forEach(f => { R.mod[f] = t + 1; });
    const M = merge(Object.assign({}, L, { mod: {} }), R, c);
    if ((b.fields || {}).shop) M.shop = clone(b.fields.shop);
    LWW.concat(TASTE).forEach(f => { M.mod[f] = t + 1; });
    applyMerged(M);
    /* Wiederhergestellte Einkaufsliste als neuesten Stand stempeln, sonst verwirft der nächste Sync
       das Abhaken (älter als reset) bzw. holt seither Gelöschtes oder Hinzugefügtes vom anderen Stand zurück */
    if (S.shop) {
      const sh = fixShop(S.shop), ts = {}, stamp = t + 1;
      sh.reset = t;
      SHOP_MAPS.forEach(([f, p]) => { Object.keys(Object.assign({}, prevShop[f] || {}, sh[f] || {})).forEach(k => { ts[p + k] = stamp; }); });
      (prevShop.extra || []).concat(sh.extra).forEach(e => { if (e && e.id) ts['x:' + e.id] = stamp; });
      sh.ts = ts;
      snapshot();
    }
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll/privat */ }
    await now(false);
    return b;
  }

  function ui() { if (typeof syncUi === 'function') syncUi(); }

  return { cfg, setCfg, enabled, state, now, schedule, onSave, snapshot, test, fixShop, newId, mergeShop, backups, loadAt, restore };
})();
