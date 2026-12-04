'use strict';
/* Synchronisation über eine JSON-Datei in einem (privaten) GitHub-Repo.
   Zusammenführen: Rezepte (eigene/angepasste) einzeln nach Änderungszeit, Bewertungen vereinigt,
   Plan/Einkauf/Vorrat usw. als Ganzes nach „zuletzt geändert gewinnt“. */
const Sync = (() => {
  const CFG_KEY = 'kk.sync';
  const LWW = ['plan', 'shop', 'pantry', 'athome', 'hidden'];
  const TASTE = ['prefs', 'favs', 'snooze'];
  const clone = x => JSON.parse(JSON.stringify(x));
  const state = { busy: false, last: 0, error: '', dirty: false };
  let lastJson = {};
  let timer = null;

  function cfg() {
    try { return Object.assign({ repo: '', token: '', file: 'kochkompass-daten.json', taste: true }, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); }
    catch (e) { return { repo: '', token: '', file: 'kochkompass-daten.json', taste: true }; }
  }
  function setCfg(c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) { /* voll/privat */ } }
  const enabled = () => { const c = cfg(); return !!(c.repo && c.token); };
  const fields = c => LWW.concat(c.taste ? TASTE : []);

  /* ---- Änderungen erkennen: pro Feld Zeitstempel setzen, wenn sich der Inhalt geändert hat ---- */
  function track() {
    const all = LWW.concat(TASTE);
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

  async function gh(c, method, body) {
    const url = 'https://api.github.com/repos/' + c.repo.trim() + '/contents/' + c.file.split('/').map(encodeURIComponent).join('/');
    const res = await fetch(url, {
      method, cache: 'no-store',
      headers: Object.assign({ Authorization: 'Bearer ' + c.token.trim(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}),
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
    return { plan: S.plan, shop: S.shop, pantry: S.pantry, athome: S.athome, hidden: S.hidden, prefs: S.prefs, favs: S.favs, snooze: S.snooze,
      custom: S.custom, over: S.over, customIng: S.customIng, history: S.history, thumbs: S.thumbs, mod: S.mod, tomb: S.tomb };
  }
  function applyMerged(M) {
    Object.keys(M).forEach(k => { S[k] = M[k]; });
    Object.keys(S.customIng || {}).forEach(k => { ING[k] = S.customIng[k]; });
    KK.applyPriors(S);
    snapshot();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll/privat */ }
  }

  async function run(attempt) {
    const c = cfg();
    const res = await gh(c, 'GET');
    let remote = null, sha = null;
    if (res.status === 200) {
      const j = await res.json();
      sha = j.sha;
      let text = j.content ? b64dec(j.content) : '';
      if (!text && j.download_url) text = await (await fetch(j.download_url, { cache: 'no-store' })).text();
      try { remote = JSON.parse(text); } catch (e) { throw new Error('Datei im Repo ist kein gültiges JSON'); }
      if (!remote || remote.format !== 'kochkompass-sync') throw new Error('Datei im Repo ist keine Kochkompass-Sicherung');
    } else if (res.status !== 404) {
      throw new Error(explain(res));
    }
    if (!remote) LWW.concat(TASTE).forEach(f => { if (!S.mod[f]) S.mod[f] = Date.now(); });
    track();
    const L = localState();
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
    return { changedLocal, pushed: !same };
  }

  async function now(manual) {
    if (!enabled()) return;
    if (state.busy) { state.dirty = true; return; }
    state.busy = true; state.error = ''; ui();
    try {
      const r = await run(0);
      state.last = Date.now();
      if (r.changedLocal && typeof afterSync === 'function') afterSync();
      if (manual && typeof toast === 'function') toast(r.changedLocal ? 'Neue Daten geladen' : (r.pushed ? 'Gespeichert' : 'Alles aktuell'));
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

  function ui() { if (typeof syncUi === 'function') syncUi(); }

  return { cfg, setCfg, enabled, state, now, schedule, onSave, snapshot, test };
})();
