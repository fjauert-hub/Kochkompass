/* Kochkompass: Filter, Lernen, Vorschläge, Wochenplan, Einkaufsliste (alles lokal im Gerät) */
const KK = (() => {
  const DAY = 86400000;
  const TAG_LABEL = { pasta: 'Pasta', curry: 'Curry', eintopf: 'Eintöpfe', ofen: 'Ofengerichte', pfanne: 'Pfannengerichte', reis: 'Reisgerichte',
    scharf: 'Scharfes', herzhaft: 'Herzhaftes', leicht: 'Leichtes', comfort: 'Wohlfühlessen', bowl: 'Bowls', süß: 'Süßes', schnell: 'Schnelle Gerichte' };
  const PROTEINS = [['hackfleisch', 'Hackfleisch'], ['hähnchen', 'Hähnchen'], ['gulasch', 'Rindfleisch'], ['schweineschnitzel', 'Schwein'],
    ['lachs', 'Lachs'], ['garnelen', 'Garnelen'], ['thunfisch', 'Thunfisch'], ['tofu', 'Tofu']];
  const MEALS = { main: 'Hauptgericht', soup: 'Suppe', salad: 'Salat', breakfast: 'Frühstück', dessert: 'Nachtisch' };

  function defaults() {
    return {
      v: 1,
      prefs: { onboarded: false, diet: 'all', excl: [], dislikes: [], likeCuisines: [], likeIng: [], maxWeek: 40, portions: 2 },
      learn: {}, history: [], favs: [], snooze: {}, plan: [], shop: { checked: {}, extra: [] },
      pantry: BASICS.slice(), custom: [], athome: [], useBy: {}, over: {}, hidden: [], customIng: {}
    };
  }

  const all = st => { const o = st.over || {}, h = st.hidden || []; return RECIPES.filter(r => h.indexOf(r.id) < 0).map(r => o[r.id] || r).concat(st.custom || []); };
  const byId = (st, id) => all(st).find(r => r.id === id);
  const ing = id => ING[id] || { id, name: id, cat: 'sonst', flags: '' };

  /* ---- Häufigkeit der Zutaten (für Gewichtung) ---- */
  const freq = {};
  RECIPES.forEach(r => r.ing.forEach(i => { freq[i.id] = (freq[i.id] || 0) + 1; }));

  function proteinOf(r) {
    for (const p of PROTEINS) if (r.ing.some(i => i.id === p[0])) return p;
    const eggs = r.ing.find(i => i.id === 'eier');
    if (eggs && eggs.amount >= 3) return ['eier', 'Ei'];
    if (r.ing.some(i => ['kichererbsen', 'kidneybohnen', 'linsen_rot', 'linsen_braun'].indexOf(i.id) >= 0)) return ['hülsen', 'Hülsenfrüchte'];
    return ['veg', 'Gemüse & Käse'];
  }

  function features(r) {
    const out = [];
    r.ing.forEach(i => {
      if (BASICS.indexOf(i.id) >= 0) return;
      out.push({ key: 'i:' + i.id, label: ing(i.id).name.replace(/ \(.*\)/, ''), kind: 'i', w: Math.max(0.35, 1.2 - Math.min(0.8, (freq[i.id] || 1) / RECIPES.length * 2)) });
    });
    out.push({ key: 'c:' + r.cuisine, label: cap(r.cuisine), kind: 'c', w: 2 });
    const p = proteinOf(r);
    out.push({ key: 'p:' + p[0], label: p[1], kind: 'p', w: 1.5 });
    r.tags.forEach(t => { if (TAG_LABEL[t]) out.push({ key: 't:' + t, label: TAG_LABEL[t], kind: 't', w: 1 }); });
    return out;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---- Filter ---- */
  function excluded(r, prefs, month) {
    if (prefs.season !== false && r.months && month && r.months.indexOf(month) < 0) return 'Saison';
    for (const i of r.ing) {
      const fl = ing(i.id).flags;
      if (prefs.dislikes.indexOf(i.id) >= 0) return 'Abneigung';
      if (prefs.diet !== 'all') {
        if (fl.indexOf('m') >= 0) return 'Diät';
        if (prefs.diet !== 'pesc' && /[fs]/.test(fl)) return 'Diät';
        if (prefs.diet === 'vegan' && /[deao]/.test(fl.replace('n', ''))) return 'Diät';
      }
      if (prefs.excl.indexOf('gluten') >= 0 && fl.indexOf('g') >= 0) return 'Gluten';
      if (prefs.excl.indexOf('dairy') >= 0 && fl.indexOf('d') >= 0) return 'Laktose';
      if (prefs.excl.indexOf('nuts') >= 0 && fl.indexOf('n') >= 0) return 'Nüsse';
      if (prefs.excl.indexOf('egg') >= 0 && fl.indexOf('e') >= 0) return 'Ei';
      if (prefs.excl.indexOf('fish') >= 0 && fl.indexOf('f') >= 0) return 'Fisch';
      if (prefs.excl.indexOf('shellfish') >= 0 && fl.indexOf('s') >= 0) return 'Meeresfrüchte';
    }
    return null;
  }

  /* ---- Lernen ---- */
  const featScore = (st, key) => { const f = st.learn[key]; return f ? f.s / (f.n + 2) : 0; };

  function taste(st, r) {
    const fs = features(r);
    let sum = 0, wsum = 0;
    const contrib = [];
    fs.forEach(f => {
      const sc = featScore(st, f.key);
      sum += f.w * sc; wsum += f.w;
      if (sc !== 0) contrib.push({ f, v: f.w * sc });
    });
    return { taste: wsum ? sum / wsum : 0, contrib };
  }

  function learn(st, r, rating) {   // rating -1 … +1
    features(r).forEach(f => {
      const e = st.learn[f.key] || (st.learn[f.key] = { s: 0, n: 0 });
      e.s += rating; e.n += 1;
    });
  }

  function applyPriors(st) {
    st.learn = {};
    st.prefs.likeCuisines.forEach(c => { st.learn['c:' + c] = { s: 1.6, n: 1.5 }; });
    st.prefs.likeIng.forEach(i => { st.learn['i:' + i] = { s: 1.6, n: 1.5 }; });
    st.prefs.dislikes.forEach(i => { st.learn['i:' + i] = { s: -2, n: 1 }; });
    st.history.forEach(h => { const r = byId(st, h.rid); if (r) learn(st, r, (h.stars - 3) / 2); });
    (st.thumbs || []).forEach(t => { const r = byId(st, t.rid); if (r) learn(st, r, t.v); });
  }

  function matchPercent(t) { return Math.round(50 + 50 * Math.max(-1, Math.min(1, t * 2.4))); }

  /* ---- Bewertung für Vorschläge ---- */
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const isoDay = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

  function lastCooked(st, rid) {
    let last = null;
    st.history.forEach(h => { if (h.rid === rid && (!last || h.date > last)) last = h.date; });
    return last;
  }

  function score(st, r, ctx) {
    const t = taste(st, r);
    let s = t.taste;
    const reasons = [];
    t.contrib.sort((a, b) => b.v - a.v).slice(0, 6).forEach(c => {
      if (c.v > 0.08 && reasons.length < 2) {
        reasons.push(c.f.kind === 'c' ? cap(r.cuisine) + ' gehört zu deinen Favoriten'
          : c.f.kind === 'i' ? 'Du magst ' + c.f.label
          : c.f.kind === 'p' ? 'Du magst ' + c.f.label
          : 'Du magst ' + c.f.label);
      }
    });
    const last = lastCooked(st, r.id);
    if (!last) s += 0.12;
    else {
      const d = daysBetween(last, ctx.today);
      if (d < 14) s -= 0.6 * (1 - d / 14);
      else if (d > 45) reasons.push('Schon lange nicht gekocht');
    }
    if (st.favs.indexOf(r.id) >= 0) { s += 0.15; reasons.push('Einer deiner Favoriten'); }
    if (st.prefs.season !== false) {
      const sea = SEASON;
      let seasonal = 0;
      r.ing.forEach(i => { if (sea[i.id] && sea[i.id].indexOf(ctx.month) >= 0) seasonal++; });
      if (seasonal) { s += Math.min(0.2, 0.1 * seasonal); }
      if (r.months) { s += 0.1; reasons.push('Gerade Saison'); }
    }
    if (ctx.athome && ctx.athome.length) {
      const key = r.ing.filter(i => BASICS.indexOf(i.id) < 0);
      const have = key.filter(i => ctx.athome.indexOf(i.id) >= 0).length;
      if (have) { s += 0.9 * have / key.length; reasons.unshift(have + ' Zutat' + (have > 1 ? 'en' : '') + ' hast du schon da'); }
      const soon = key.filter(i => ctx.athome.indexOf(i.id) >= 0 && daysLeft(st, i.id, ctx.today) !== null && daysLeft(st, i.id, ctx.today) <= 2);
      if (soon.length) { s += Math.min(0.7, 0.35 * soon.length); reasons.unshift(ing(soon[0].id).name.replace(/ \(.*\)/, '') + ' muss bald weg'); }
    }
    if (r.minutes <= 25) reasons.push('In ' + r.minutes + ' Min. fertig');
    return { s, taste: t.taste, match: matchPercent(t.taste), reasons: reasons.slice(0, 2) };
  }

  function snoozed(st, rid, today) {
    const d = st.snooze[rid];
    return d && daysBetween(d, today) < 3;
  }

  /* Vorübergehend verzichten (Heute-Seite): Kennzeichen wie „m“ (Fleisch) oder einzelne Zutaten */
  const AVOID = [['m', 'Fleisch'], ['fs', 'Fisch & Meeresfrüchte'], ['d', 'Milchprodukte'], ['e', 'Eier'], ['g', 'Gluten'], ['n', 'Nüsse']];
  function avoidHit(r, av) {
    if (!av || (!av.flags.length && !av.ids.length)) return false;
    return r.ing.some(i => av.ids.indexOf(i.id) >= 0 || av.flags.some(f => [...f].some(c => ing(i.id).flags.indexOf(c) >= 0)));
  }

  function candidates(st, ctx) {
    return all(st).filter(r => {
      if (excluded(r, st.prefs, ctx.month)) return false;
      if (avoidHit(r, ctx.avoid)) return false;
      if (ctx.meal === 'breakfast' || ctx.meal === 'dessert' ? r.meal !== ctx.meal : (r.meal === 'breakfast' || r.meal === 'dessert')) return false;
      if (ctx.maxMin && r.minutes > ctx.maxMin) return false;
      if (snoozed(st, r.id, ctx.today)) return false;
      return true;
    });
  }

  function suggest(st, ctx, n) {
    const list = candidates(st, ctx).map(r => {
      const sc = score(st, r, ctx);
      const jitter = (hash(ctx.today + r.id + (ctx.seed || '')) % 100) / 100 * (ctx.seed && ctx.seed !== '0' ? 0.35 : 0.12);
      return Object.assign({ r, rank: sc.s + jitter }, sc);
    }).sort((a, b) => b.rank - a.rank);
    if (ctx.exclude && ctx.exclude.length) {
      const fresh = list.filter(x => ctx.exclude.indexOf(x.r.id) < 0);
      if (fresh.length >= n) { list.length = 0; list.push(...fresh); }
    }
    const top = list.slice(0, Math.max(0, n - 1));
    const rest = list.slice(top.length);
    // Entdecken: bestes Rezept aus noch wenig bekannter Küche oder Hauptzutat
    const unexplored = rest.find(x => {
      const c = st.learn['c:' + x.r.cuisine], p = st.learn['p:' + proteinOf(x.r)[0]];
      return (!c || c.n < 1.6) || (!p || p.n < 1);
    });
    if (unexplored && n > 1) { unexplored.explore = true; top.push(unexplored); }
    else top.push(...rest.slice(0, n - top.length));
    return top;
  }

  /* ---- Reste verwerten ----
     Gerichte, die möglichst viele der eingetragenen Reste verbrauchen und möglichst wenig Neues brauchen.
     Ähnliches zählt mit (Nudelsorten, Reis, Hartkäse …). */
  const SAME = [['spaghetti', 'penne', 'nudeln', 'bandnudeln', 'fusilli', 'rigatoni', 'farfalle', 'vollkornnudeln'], ['reis', 'basmatireis'],
    ['hähnchen', 'hähnchenschenkel', 'putenbrust'], ['tomaten', 'cherrytomaten'], ['zwiebel', 'rote_zwiebeln', 'schalotten'],
    ['gouda', 'emmentaler', 'bergkäse', 'cheddar'], ['sahne', 'creme_fraiche', 'schmand'], ['joghurt', 'griech_joghurt', 'skyr'],
    ['hackfleisch', 'hack_gemischt'], ['brot', 'baguette', 'ciabatta', 'vollkornbrot'], ['spinat', 'tk_spinat'],
    ['beeren', 'tk_beeren', 'himbeeren', 'heidelbeeren', 'erdbeeren'], ['weißkohl', 'spitzkohl'], ['tortillas'], ['linsen_rot', 'linsen_braun', 'belugalinsen']];
  const sameAs = id => SAME.find(g => g.indexOf(id) >= 0) || [id];
  /* ---- Bald verbrauchen: st.useBy[id] = 'JJJJ-MM-TT' ---- */
  function daysLeft(st, id, today) { const d = st.useBy && st.useBy[id]; return d ? daysBetween(today || isoDay(Date.now()), d) : null; }
  /* Gewicht eines Rests: je näher das Datum, desto wichtiger */
  function urgency(st, id, today) { const n = daysLeft(st, id, today); return n === null ? 1 : n <= 0 ? 3 : n === 1 ? 2.5 : n === 2 ? 2 : n <= 4 ? 1.5 : n <= 7 ? 1.2 : 1; }
  /* Reste, die in den nächsten Tagen weg müssen (früheste zuerst) */
  function soonList(st, today, within) {
    const w = within === undefined ? 2 : within;
    return (st.athome || []).filter(id => { const n = daysLeft(st, id, today); return n !== null && n <= w; }).sort((a, b) => daysLeft(st, a, today) - daysLeft(st, b, today));
  }
  function useUp(st, ctx, n) {
    const rest = ctx.athome || [];
    if (!rest.length) return [];
    const have = new Set(st.pantry.concat(BASICS));
    return candidates(st, ctx).map(r => {
      const key = r.ing.filter(i => BASICS.indexOf(i.id) < 0);
      const used = [], taken = new Set();
      rest.forEach(l => {
        const grp = sameAs(l);
        const hit = key.find(i => !taken.has(i.id) && i.id === l) || key.find(i => !taken.has(i.id) && grp.indexOf(i.id) >= 0);
        if (hit) { taken.add(hit.id); used.push({ rest: l, ing: hit.id }); }
      });
      if (!used.length) return null;
      const missing = key.filter(i => !taken.has(i.id) && !have.has(i.id)).map(i => i.id);
      const sc = score(st, r, Object.assign({}, ctx, { athome: [] }));
      /* Hauptsache viele Reste (was bald weg muss, zählt mehr), dann wenig einkaufen, dann Geschmack */
      const usedW = used.reduce((a, u) => a + urgency(st, u.rest, ctx.today), 0);
      const rank = usedW * 1.2 + used.length / Math.max(1, key.length) * 0.8 - missing.length * 0.25 + sc.s * 0.3;
      return Object.assign({ r, rank, used, usedW, missing }, sc);
    }).filter(Boolean).sort((a, b) => b.rank - a.rank);
  }
  /* Auswahl für die Anzeige: jeder Rest kommt möglichst in mindestens einem Gericht vor, der Rest nach Rang */
  function useUpPick(st, ctx, n) {
    const all = useUp(st, ctx), pick = [];
    /* Was bald weg muss, bekommt zuerst ein Gericht */
    (ctx.athome || []).slice().sort((a, b) => urgency(st, b, ctx.today) - urgency(st, a, ctx.today)).forEach(l => {
      if (pick.length >= n || pick.some(x => x.used.some(u => u.rest === l))) return;
      const best = all.find(x => pick.indexOf(x) < 0 && x.used.some(u => u.rest === l));
      if (best) pick.push(best);
    });
    all.forEach(x => { if (pick.length < n && pick.indexOf(x) < 0) pick.push(x); });
    return pick.sort((a, b) => b.usedW - a.usedW || b.used.length - a.used.length || b.rank - a.rank);
  }

  /* ---- Wochenplan ---- */
  function perishable(r) {
    return r.ing.filter(i => ['obst', 'kuehl', 'fleisch'].indexOf(ing(i.id).cat) >= 0 && ['zwiebel', 'knoblauch', 'zitrone', 'petersilie'].indexOf(i.id) < 0).map(i => i.id);
  }

  /* Hauptzutaten-Gruppen für „Abwechslung im Plan“ */
  const MAINGRP = { hackfleisch: 'hack', bratwurst: 'wurst', würstchen: 'wurst', maultaschen: 'wurst', hähnchen: 'huhn', hähnchenschenkel: 'huhn',
    gulasch: 'rind', rindersteak: 'rind', schweineschnitzel: 'schwein', schweinefilet: 'schwein', geschnetzeltes: 'schwein', lachs: 'lachs', räucherlachs: 'lachs',
    kabeljau: 'fisch', garnelen: 'garnelen', thunfisch: 'thunfisch', tofu: 'tofu', kürbis: 'kürbis', blumenkohl: 'blumenkohl', rosenkohl: 'rosenkohl',
    brokkoli: 'brokkoli', aubergine: 'aubergine', zucchini: 'zucchini', spinat: 'spinat', süßkartoffeln: 'süßkartoffel', champignons: 'pilze', spargel: 'spargel',
    kichererbsen: 'hülsen', linsen_rot: 'hülsen', linsen_braun: 'hülsen', kidneybohnen: 'hülsen', weiße_bohnen: 'hülsen', rotkohl: 'kohl', weißkohl: 'kohl', kohlrabi: 'kohlrabi',
    lauch: 'lauch', pak_choi: 'pakchoi', spitzkohl: 'kohl', wirsing: 'kohl', grünkohl: 'kohl', chinakohl: 'kohl', putenbrust: 'pute', kassler: 'schwein',
    schweinebauch: 'schwein', rouladen: 'rind', hack_gemischt: 'hack', chorizo: 'wurst', seelachs: 'fisch', forelle: 'fisch', fischstäbchen: 'fisch',
    schwarze_bohnen: 'hülsen', belugalinsen: 'hülsen', pastinaken: 'wurzel', steckrübe: 'wurzel', pfifferlinge: 'pilze', kräuterseitlinge: 'pilze', mangold: 'mangold' };
  function mainGroups(r) {
    const g = new Set();
    r.ing.forEach(i => { if (MAINGRP[i.id]) g.add(MAINGRP[i.id]); });
    return g;
  }

  /* Gerichte, die sich gut für zwei Tage kochen lassen (aufwärmen schmeckt) */
  function batchable(r) {
    if (!r || r.meal === 'salad' || r.meal === 'breakfast' || r.meal === 'dessert') return false;
    if (['lachs', 'garnelen'].indexOf(proteinOf(r)[0]) >= 0) return false;
    return r.meal === 'soup' || (r.tags || []).some(t => ['eintopf', 'curry', 'ofen', 'comfort'].indexOf(t) >= 0);
  }

  /* opts.batch: passende Gerichte auch mal für 2 Tage einplanen (am Folgetag gibt es Reste) */
  function genPlan(st, count, startDate, keep, opts) {
    const out = (keep || []).slice();
    const used = new Set(out.filter(p => p.rid).map(p => p.rid));
    const today = isoDay(Date.now());
    const month = new Date(startDate).getMonth() + 1;
    const dayOf = k => isoDay(Date.parse(startDate + 'T12:00:00') + k * DAY);
    const taken = d => out.some(p => p.date === d) || out.some(p => p.days === 2 && isoDay(Date.parse(p.date + 'T12:00:00') + DAY) === d);
    let batches = out.filter(p => (p.days === 2 || p.left) && p.date >= startDate).length;
    const maxBatch = Math.max(1, Math.floor(count / 3.5));
    /* Reste & Angebrochenes zuerst verbrauchen: frühe Tage bevorzugen, jede Zutat nur einmal einplanen */
    const leftovers = new Set(st.athome || []);
    out.forEach(p => { const r0 = byId(st, p.rid); if (r0 && p.date >= startDate) r0.ing.forEach(i => leftovers.delete(i.id)); });
    for (let k = 0; k < count; k++) {
      const date = dayOf(k);
      if (taken(date)) continue;
      /* nicht zwei Mal hintereinander „für 2 Tage“ – sonst gibt es ständig Reste */
      const afterBatch = out.some(p => p.days === 2 && p.date === isoDay(Date.parse(date + 'T12:00:00') - 2 * DAY)) ||
        out.some(p => p.left && p.date === isoDay(Date.parse(date + 'T12:00:00') - DAY));   /* selbst eingetragenes Resteessen */
      const wantBatch = !!(opts && opts.batch) && k < count - 1 && !taken(dayOf(k + 1)) && batches < maxBatch && !afterBatch &&
        [1, 2, 3, 4, 5].indexOf(new Date(dayOf(k + 1) + 'T12:00:00').getDay()) >= 0;   /* Reste lieber an Arbeitstagen */
      const wd = new Date(date + 'T12:00:00').getDay();
      const weekday = wd >= 1 && wd <= 5;
      const ctx = { today, month, meal: 'dinner', maxMin: weekday ? st.prefs.maxWeek : 0, seed: 'plan' };
      let pool = all(st).filter(r => r.meal !== 'breakfast' && r.meal !== 'dessert' && !used.has(r.id) && !excluded(r, st.prefs, month) &&
        (!ctx.maxMin || r.minutes <= ctx.maxMin) && !snoozed(st, r.id, today));
      if (!pool.length) pool = all(st).filter(r => r.meal !== 'breakfast' && r.meal !== 'dessert' && !used.has(r.id) && !excluded(r, st.prefs, month));
      if (!pool.length) break;
      const chosen = out.filter(p => p.rid).map(p => byId(st, p.rid)).filter(Boolean);
      const prev = out.filter(p => p.date < date && p.rid).sort((a, b) => b.date.localeCompare(a.date))[0];
      const prevR = prev && byId(st, prev.rid);
      const shared = new Set();
      chosen.forEach(r => perishable(r).forEach(id => shared.add(id)));
      const soups = chosen.filter(r => r.meal === 'soup').length;
      const scored = pool.map(r => {
        let s = score(st, r, ctx).s;
        if (prevR && proteinOf(prevR)[0] === proteinOf(r)[0] && proteinOf(r)[0] !== 'veg') s -= 0.5;
        if (prevR && prevR.cuisine === r.cuisine) s -= 0.25;
        if (chosen.filter(c => c.cuisine === r.cuisine).length >= 2) s -= 0.4;
        if (r.meal === 'soup' && soups >= (count > 5 ? 2 : 1)) s -= 0.5;
        if (st.prefs.varMain !== false) {
          const g = mainGroups(r);
          out.forEach(p => {
            if (p.date < isoDay(Date.parse(startDate) - 3 * DAY)) return;
            const o2 = byId(st, p.rid);
            if (!o2) return;
            mainGroups(o2).forEach(x => { if (g.has(x)) s -= 1.2; });
          });
        }
        const sh = perishable(r).filter(id => shared.has(id)).length;
        s += Math.min(0.24, 0.08 * sh);
        if (wantBatch && batchable(r)) s += 0.3;
        if (!weekday && r.minutes >= 40) s += 0.08;   /* am Wochenende darf es aufwendiger sein */
        if (leftovers.size) {
          const key = r.ing.filter(i => BASICS.indexOf(i.id) < 0);
          const hits = key.filter(i => leftovers.has(i.id));
          if (hits.length) s += (k <= 2 ? 0.7 : 0.35) * Math.min(1, hits.length / 2);
          /* Muss es bald weg, gehört das Gericht vor dieses Datum */
          const off = daysBetween(today, date);
          hits.forEach(i => { const n = daysLeft(st, i.id, today); if (n !== null && n <= 5 && off <= Math.max(0, n)) s += 0.5; });
        }
        return { r, s };
      }).sort((a, b) => b.s - a.s).slice(0, 6);
      // gewichtete Zufallsauswahl unter den Besten
      const w = scored.map(x => Math.exp((x.s - scored[0].s) / 0.18));
      let t = Math.random() * w.reduce((a, b) => a + b, 0), pick = scored[0];
      for (let i = 0; i < scored.length; i++) { t -= w[i]; if (t <= 0) { pick = scored[i]; break; } }
      const two = wantBatch && batchable(pick.r);
      out.push(two ? { date, rid: pick.r.id, done: false, days: 2 } : { date, rid: pick.r.id, done: false });
      if (two) batches++;
      used.add(pick.r.id);
      pick.r.ing.forEach(i => leftovers.delete(i.id));
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }

  /* ---- Mengen ---- */
  const PLURAL = { Dose: 'Dosen', Zehe: 'Zehen', Scheibe: 'Scheiben', Pck: 'Pck.', Stk: 'Stk' };
  function fmtNum(x) {
    const whole = Math.floor(x + 1e-9), frac = x - whole;
    const f = Math.abs(frac - 0.5) < 0.01 ? '½' : Math.abs(frac - 0.25) < 0.01 ? '¼' : Math.abs(frac - 0.75) < 0.01 ? '¾' : '';
    if (f) return (whole ? whole : '') + f;
    if (Math.abs(frac) < 0.01) return String(whole);
    return String(Math.round(x * 10) / 10).replace('.', ',');
  }
  function fmtAmount(amount, unit, shop) {
    let a = amount, u = unit;
    if (u === 'g') {
      if (shop) a = a < 50 ? Math.ceil(a) : a < 500 ? Math.ceil(a / 10) * 10 : Math.ceil(a / 50) * 50; else a = a < 50 ? Math.round(a) : Math.round(a / 5) * 5;
      if (a >= 1000) { a = a / 1000; u = 'kg'; }
    } else if (u === 'ml') {
      if (shop) a = a < 100 ? Math.ceil(a) : Math.ceil(a / 50) * 50; else a = a < 100 ? Math.round(a) : Math.round(a / 10) * 10;
      if (a >= 1000) { a = a / 1000; u = 'l'; }
    } else if (u === 'EL' || u === 'TL') a = Math.round(a * 2) / 2 || 0.5;
    else if (u === 'Prise') return 'eine Prise';
    else a = shop ? Math.ceil(a * 2 - 1e-9) / 2 : Math.round(a * 4) / 4;
    if (u !== 'g' && u !== 'kg' && u !== 'ml' && u !== 'l' && a > 1 && PLURAL[u]) u = PLURAL[u];
    return fmtNum(a) + ' ' + u;
  }

  /* ---- Frische: Tage, die eine Zutat nach dem Einkauf gut bleibt ---- */
  const FRESH = { hackfleisch: 1, geschnetzeltes: 1, lachs: 1, kabeljau: 1, garnelen: 1, hähnchen: 2, hähnchenschenkel: 2, gulasch: 2, schweineschnitzel: 2,
    schweinefilet: 2, rindersteak: 3, bratwurst: 3, rucola: 2, beeren: 2, petersilie: 3, basilikum: 3, koriander: 3, schnittlauch: 3, minze: 3, dill: 3,
    salat: 3, spinat: 3, champignons: 3, avocado: 3, pak_choi: 3, spargel: 3, frühlingszwiebeln: 4, radieschen: 4, banane: 4, mango: 4, rhabarber: 4,
    milch: 5, mozzarella: 5, ricotta: 5, mascarpone: 5, tomaten: 5, cherrytomaten: 5, gurke: 5, zucchini: 6, paprika: 6, aubergine: 5, brokkoli: 5,
    blumenkohl: 5, fenchel: 5, thymian: 5, salbei: 5, rosenkohl: 6, sahne: 7, joghurt: 7, lauch: 7, kohlrabi: 7, quark: 7, schmand: 7, halloumi: 10 };
  const LONG = ['zwiebel', 'knoblauch', 'kartoffeln', 'möhren', 'kürbis', 'süßkartoffeln', 'zitrone', 'limette', 'ingwer', 'rotkohl', 'weißkohl', 'rote_bete', 'apfel', 'orange', 'sellerie'];
  function freshDays(id) {
    if (FRESH[id]) return FRESH[id];
    if (LONG.indexOf(id) >= 0) return 99;
    const c = ing(id).cat;
    return c === 'fleisch' ? 2 : c === 'obst' ? 6 : c === 'kuehl' ? 10 : 99;
  }

  /* ---- Einkaufsliste ---- */
  function shoppingList(st, raw) {
    const pending = st.plan.filter(p => !p.done && !p.shopped), hide = st.shop.hide || {};
    const map = {}, today = isoDay(Date.now()), splitFresh = !st.prefs || st.prefs.freshLater !== false;
    pending.forEach(p => {
      const r = byId(st, p.rid);
      if (!r) return;
      /* Gäste essen nur am Kochtag mit, die Reste am Folgetag sind die normale Menge */
      const k = ((p.portions || st.prefs.portions) + (p.days === 2 ? st.prefs.portions : 0)) / r.servings;
      const inDays = daysBetween(today, p.date);
      r.ing.forEach(i => {
        let amount = i.amount * k, unit = i.unit;
        if (unit === 'kg') { amount *= 1000; unit = 'g'; }
        if (unit === 'l') { amount *= 1000; unit = 'ml'; }
        /* Frisches für spätere Tage erst kurz vorher kaufen */
        const homeish = st.pantry.indexOf(i.id) >= 0 || (st.athome || []).indexOf(i.id) >= 0;
        /* schon früh gekauft (abgehakt) oder weggewischt: bleibt im „Später“-Eintrag, damit der Haken nicht verloren geht */
        const lk = i.id + '|' + unit + '|L', early = !!((st.shop.checked || {})[lk] || hide[lk]);
        const fd = freshDays(i.id), later = splitFresh && !homeish && (inDays > fd || (early && inDays >= 0));
        const key = i.id + '|' + unit + (later ? '|L' : '');
        const e = map[key] || (map[key] = { key, id: i.id, unit, amount: 0, recipes: [], later });
        e.amount += amount;
        if (e.recipes.indexOf(r.name) < 0) e.recipes.push(r.name);
        if (later) {
          const buy = isoDay(Date.parse(p.date + 'T12:00:00') - fd * DAY);
          if (!e.buyFrom || buy < e.buyFrom) { e.buyFrom = buy; e.forDate = p.date; e.fresh = fd; }
        }
      });
    });
    const need = [], home = [], later = [];
    Object.keys(map).forEach(k => {
      const e = map[k];
      e.name = ing(e.id).name; e.cat = (st.prefs && st.prefs.ingCat && st.prefs.ingCat[e.id]) || ing(e.id).cat; e.text = fmtAmount(e.amount, e.unit, true);
      e.checked = !!st.shop.checked[k];
      /* weggewischt/erledigt: Zahl = bis zu dieser Menge erledigt, kommt nur der Mehrbedarf zurück (z. B. neues Gericht) */
      const hv = hide[k];
      if (raw) { /* nur Mengen, nichts ausblenden */ } else if (hv && (typeof hv !== 'number' || e.amount <= hv + 1e-6)) return;
      if (!raw && typeof hv === 'number' && hv > 0) { e.amount -= hv; e.text = fmtAmount(e.amount, e.unit, true); e.more = true; }
      const rest = (st.athome || []).indexOf(e.id) >= 0;
      const inPantry = st.pantry.indexOf(e.id) >= 0 || rest, nd = st.shop.need || {}, okd = st.shop.ok || {};
      if (rest) e.rest = true;
      if (inPantry && !nd[e.id]) {
        e.confirmed = !!okd[e.id] && daysBetween(okd[e.id], isoDay(Date.now())) < 14;
        home.push(e);
      } else if (e.later) later.push(e);
      else { e.fromPantry = inPantry; need.push(e); }
    });
    /* Im Vorrat als „Fehlt“ markiert, aber für kein geplantes Gericht nötig: trotzdem auf die Liste */
    const nd0 = st.shop.need || {}, ids = new Set(Object.keys(map).map(k => map[k].id));
    Object.keys(nd0).forEach(id => {
      if (!nd0[id] || ids.has(id)) return;
      const key = 'n|' + id;
      if (hide[key]) return;
      need.push({ key, id, unit: '', amount: 0, recipes: [], text: '', name: ing(id).name, needOnly: true,
        cat: (st.prefs && st.prefs.ingCat && st.prefs.ingCat[id]) || ing(id).cat, checked: !!st.shop.checked[key] });
    });
    /* selbst eingetragene Dinge in dieselben Abteilungen einsortieren */
    const extras = (st.shop.extra || []).map((x, i) => ({ extra: true, i, key: 'x:' + (x.id || i), name: x.name, text: '', recipes: [], checked: !!x.done,
      cat: x.cat && CATS.some(c => c[0] === x.cat) ? x.cat : guessCat(x.name, st.prefs && st.prefs.catMem) }));
    const order = CATS.map(c => c[0]);
    const groups = CATS.map(c => ({ cat: c[0], name: c[1], items: need.filter(e => e.cat === c[0]).sort((a, b) => a.name.localeCompare(b.name, 'de'))
      .concat(extras.filter(e => e.cat === c[0])) }))
      .filter(g => g.items.length);
    return { groups, home: home.sort((a, b) => a.name.localeCompare(b.name, 'de')), extra: st.shop.extra, count: need.length, order,
      later: later.sort((a, b) => a.buyFrom.localeCompare(b.buyFrom) || a.name.localeCompare(b.name, 'de')) };
  }

  /* ---- Abteilung für selbst eingetragene Dinge erraten ---- */
  const stem = w => w.length > 4 ? w.replace(/(en|n|e|s)$/, '') : w;
  function guessCat(raw, mem) {
    if (mem && mem[String(raw || '').trim().toLowerCase()]) return mem[String(raw).trim().toLowerCase()];
    const s = String(raw || '').toLowerCase()
      .replace(/^[\d.,/½¼]+\s*(x|stk\.?|stück|g|gr|kg|ml|l|liter|pck\.?|packung(en)?|dosen?|gläser|glas|flaschen?|bund|becher|tüten?|beutel|kisten?)?\s+/, '')
      .replace(/\(.*?\)/g, '').trim();
    if (!s) return 'sonst';
    const words = s.split(/[\s,/-]+/).filter(Boolean);
    const last = words[words.length - 1];
    /* 1. bekannte Zutat (genau oder Mehrzahl/Einzahl) */
    let best = null, bestLen = 0;
    Object.keys(ING).forEach(id => {
      const n = ING[id].name.toLowerCase().replace(/\(.*?\)/g, '').trim();
      if (s === n || stem(s) === stem(n) || s === id) { best = ING[id]; bestLen = 999; return; }
      /* zusammengesetzte Wörter: „Vollmilch“ endet auf „milch“, „Erdbeeren“ auf „beeren“ */
      const sn = stem(n);
      if (sn.length >= 4 && sn.length > bestLen && (stem(last).endsWith(sn) || stem(s).endsWith(sn))) { best = ING[id]; bestLen = sn.length; }
    });
    if (bestLen === 999) return best.cat;
    /* 2. Stichwörter (z. B. Klopapier, Wasser, Chips) */
    for (const [cat, list] of CAT_WORDS) {
      for (const w of list.split(' ')) {
        if (w.length <= 3 ? words.indexOf(w) >= 0 : (words.some(x => x.indexOf(w) >= 0))) return cat;
      }
    }
    return best ? best.cat : 'sonst';
  }

  /* ---- Geschmacksprofil ---- */
  function profile(st) {
    const rows = Object.keys(st.learn).map(k => {
      const e = st.learn[k], v = e.s / (e.n + 2);
      let label = k.slice(2), kind = k[0];
      if (kind === 'i') label = ing(k.slice(2)).name.replace(/ \(.*\)/, '');
      else if (kind === 'c') label = cap(label);
      else if (kind === 'p') { const p = PROTEINS.find(x => x[0] === k.slice(2)); label = p ? p[1] : label === 'veg' ? 'Gemüse & Käse' : label === 'hülsen' ? 'Hülsenfrüchte' : cap(label); }
      else if (kind === 't') label = TAG_LABEL[k.slice(2)] || label;
      return { key: k, kind, label, v, n: e.n };
    }).filter(x => Math.abs(x.v) >= 0.12 && x.n >= 1);
    return { likes: rows.filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10), dislikes: rows.filter(x => x.v < 0).sort((a, b) => a.v - b.v).slice(0, 8) };
  }

  return { defaults, all, byId, ing, features, proteinOf, excluded, AVOID, avoidHit, useUp, useUpPick, daysLeft, urgency, soonList, learn, applyPriors, taste, matchPercent, score, suggest, candidates,
    genPlan, batchable, perishable, freshDays, mainGroups, shoppingList, guessCat, fmtAmount, fmtNum, profile, isoDay, daysBetween, lastCooked, cap, MEALS, TAG_LABEL, PROTEINS };
})();
