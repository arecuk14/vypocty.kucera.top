/* E – Soustava tolerancí a uložení ISO 286 (1 až 3150 mm)
   Režimy: zobrazení úchylek a uložení, zpětné hledání tolerance, návrh uložení. */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n;
  const D = SK.data, ISO = D.iso286;
  const um = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + n(Math.abs(x), 1);
  const mm = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + SK.nf(Math.abs(x) / 1000, 3);
  const TYPE = { vule: 'S vůlí', presah: 'S přesahem', prechod: 'Přechodné' };
  const SH = ISO.SHAFT_L, HO = ISO.HOLE_L;
  const GR = ISO.GRADES;
  const PREF = new Set(D.fits.map((f) => f.id));

  /* ---------- diagram tolerančních polí ---------- */
  function diagram(Dn, h, s, title) {
    const W = 600, H = 330, top = 34, bot = 296;
    const vals = [0];
    if (h) vals.push(h.ES, h.EI);
    if (s) vals.push(s.es, s.ei);
    const vmax = Math.max(...vals), vmin = Math.min(...vals);
    const pad = (vmax - vmin) * 0.14 || 5;
    const y0 = vmax + pad, y1 = vmin - pad;
    const Y = (u) => top + ((y0 - u) / (y0 - y1)) * (bot - top);
    let b = '';
    S.ticks(y1, y0, 6).forEach((t) => { b += S.line(70, Y(t), W - 20, Y(t), 'gr') + S.text(64, Y(t) + 4, SK.ns(t), 'txs', 'end'); });
    b += S.line(70, top - 6, 70, bot + 6, 'ax') + S.text(74, top - 12, 'µm', 'txs', 'start');
    b += S.line(70, Y(0), W - 20, Y(0), 'ax0') + S.text(W - 22, Y(0) - 6, 'nulová čára (⌀' + n(Dn) + ')', 'txs', 'end');
    const hx = 190, sx = 330, w = 90;
    if (h) {
      b += S.rect(hx, Y(h.ES), w, Math.max(Y(h.EI) - Y(h.ES), 1.5), 'tf-h') + S.text(hx + w / 2, (Y(h.ES) + Y(h.EI)) / 2 + 5, h.name, 'txa');
      b += S.text(hx - 4, Y(h.ES) + 4, 'ES ' + um(h.ES), 'txv', 'end') + S.text(hx - 4, Y(h.EI) + 4, 'EI ' + um(h.EI), 'txv', 'end');
      b += S.text(hx + w / 2, bot + 22, 'díra', 'txs');
    }
    if (s) {
      b += S.rect(sx, Y(s.es), w, Math.max(Y(s.ei) - Y(s.es), 1.5), 'tf-s') + S.text(sx + w / 2, (Y(s.es) + Y(s.ei)) / 2 + 5, s.name, 'txa');
      b += S.text(sx + w + 4, Y(s.es) + 4, 'es ' + um(s.es), 'txv', 'start') + S.text(sx + w + 4, Y(s.ei) + 4, 'ei ' + um(s.ei), 'txv', 'start');
      b += S.text(sx + w / 2, bot + 22, 'hřídel', 'txs');
    }
    if (h && s) {
      const f = ISO.fitType(h, s);
      const ax = 540;
      b += S.line(hx + w, Y(h.ES), ax + 6, Y(h.ES), 'mk') + S.line(sx + w, Y(s.ei), ax + 6, Y(s.ei), 'mk');
      if (Math.abs(Y(h.ES) - Y(s.ei)) > 4) b += S.dim(ax, Y(h.ES), ax, Y(s.ei), '', 0);
      b += S.text(ax + 8, (Y(h.ES) + Y(s.ei)) / 2 + 4, (f.Vmax >= 0 ? 'V' : 'P') + '<tspan baseline-shift="sub" font-size="70%">' + (f.Vmax >= 0 ? 'max' : 'min') + '</tspan>', 'dmt', 'start');
      const ax2 = 490;
      b += S.line(hx + w, Y(h.EI), ax2 + 6, Y(h.EI), 'mk') + S.line(sx + w, Y(s.es), ax2 + 6, Y(s.es), 'mk');
      if (Math.abs(Y(h.EI) - Y(s.es)) > 4) b += S.dim(ax2, Y(h.EI), ax2, Y(s.es), '', 0);
      b += S.text(ax2 - 4, Math.min(Y(h.EI), Y(s.es)) - 6, (f.Vmin >= 0 ? 'V' : 'P') + '<tspan baseline-shift="sub" font-size="70%">' + (f.Vmin >= 0 ? 'min' : 'max') + '</tspan>', 'dmt', 'end');
    }
    b += S.text(W / 2, 18, title, 'txa');
    return S.svg(W, H + 16, b);
  }

  /* ---------- režimy ---------- */
  function show(v) {
    let Dn = v.D, hl = v.hl, hg = v.hg, sl = v.sl, sg = v.sg;
    if (v.how === 'text') {
      const p = ISO.parse(v.txt);
      if (!p) throw new Error('Zápis nelze přečíst. Použijte např. „50 H7/g6“, „50 H7“ nebo „120 k6“.');
      if (p.D) Dn = p.D;
      hl = sl = ''; hg = sg = '';
      const put = (L, Gr) => { if (!L) return; if (L === L.toUpperCase()) { hl = L; hg = Gr; } else { sl = L; sg = Gr; } };
      put(p.a, p.ag); put(p.b, p.bg);
    }
    if (!(Dn > 0 && Dn <= 3150)) throw new Error('Jmenovitý rozměr musí být v rozsahu 0 až 3150 mm.');
    const h = hl && hl !== '-' ? ISO.hole(hl, hg, Dn) : null;
    const s = sl && sl !== '-' ? ISO.shaft(sl, sg, Dn) : null;
    if (hl && hl !== '-' && !h) throw new Error(`Tolerance díry ${hl}${hg} není pro ⌀${n(Dn)} mm v ISO 286 definována.`);
    if (sl && sl !== '-' && !s) throw new Error(`Tolerance hřídele ${sl}${sg} není pro ⌀${n(Dn)} mm v ISO 286 definována.`);
    if (!h && !s) throw new Error('Zadejte alespoň jednu toleranci (díru nebo hřídel).');
    const res = [], fm = [{ t: 'Rozměrový interval', f: 'ISO 286-1', s: ISO.rangeLabel(Dn) }], notes = [];
    let f = null;
    if (h && s) {
      f = ISO.fitType(h, s);
      res.push({ l: 'Typ uložení', t: TYPE[f.type], main: true, st: f.type === 'vule' ? 'ok' : f.type === 'presah' ? 'bad' : 'warn' },
        { l: f.Vmax >= 0 ? 'Maximální vůle' : 'Minimální přesah', s: f.Vmax >= 0 ? 'V<sub>max</sub>' : 'P<sub>min</sub>', v: Math.abs(f.Vmax), u: 'µm', main: true },
        { l: f.Vmin >= 0 ? 'Minimální vůle' : 'Maximální přesah', s: f.Vmin >= 0 ? 'V<sub>min</sub>' : 'P<sub>max</sub>', v: Math.abs(f.Vmin), u: 'µm', main: true },
        { l: 'Tolerance uložení', s: 'T<sub>U</sub>', v: h.T + s.T, u: 'µm' });
      fm.push({ t: 'Maximální vůle (záporná = přesah)', f: 'V<sub>max</sub> = ES − ei', s: `= ${um(h.ES)} − (${um(s.ei)}) = ${um(f.Vmax)} µm` },
        { t: 'Minimální vůle (záporná = přesah)', f: 'V<sub>min</sub> = EI − es', s: `= ${um(h.EI)} − (${um(s.es)}) = ${um(f.Vmin)} µm` },
        { t: 'Střední vůle / přesah', f: 'V<sub>s</sub> = (V<sub>max</sub> + V<sub>min</sub>)/2', s: `= ${um((f.Vmax + f.Vmin) / 2)} µm` });
      const pf = D.fits.find((x) => x.id === `${hl}${hg}/${sl}${sg}`);
      if (pf) notes.push({ type: 'info', t: '<b>Použití:</b> ' + pf.use });
      notes.push({ type: 'info', t: `<b>Zápis na výkrese:</b> ⌀${n(Dn)} ${h.name}/${s.name} – díra ⌀${n(Dn)} ${h.name} (${mm(h.ES)} / ${mm(h.EI)}), hřídel ⌀${n(Dn)} ${s.name} (${mm(s.es)} / ${mm(s.ei)})` });
    }
    if (h) {
      res.push({ sec: 'Díra ⌀' + n(Dn) + ' ' + h.name }, { l: 'Horní úchylka', s: 'ES', t: um(h.ES), u: 'µm' }, { l: 'Dolní úchylka', s: 'EI', t: um(h.EI), u: 'µm' },
        { l: 'Největší rozměr', s: 'D<sub>max</sub>', t: SK.nf(Dn + h.ES / 1000, 4), u: 'mm' }, { l: 'Nejmenší rozměr', s: 'D<sub>min</sub>', t: SK.nf(Dn + h.EI / 1000, 4), u: 'mm' },
        { l: 'Tolerance IT' + hg, s: 'T<sub>D</sub>', v: h.T, u: 'µm' });
      fm.push({ t: 'Úchylky díry', f: 'A–H: EI = −es (hřídel) ; K, M, N, P–ZC: ES = −ei + Δ ; ES − EI = IT', s: `ES = ${um(h.ES)} µm ; EI = ${um(h.EI)} µm` });
    }
    if (s) {
      res.push({ sec: 'Hřídel ⌀' + n(Dn) + ' ' + s.name }, { l: 'Horní úchylka', s: 'es', t: um(s.es), u: 'µm' }, { l: 'Dolní úchylka', s: 'ei', t: um(s.ei), u: 'µm' },
        { l: 'Největší rozměr', s: 'd<sub>max</sub>', t: SK.nf(Dn + s.es / 1000, 4), u: 'mm' }, { l: 'Nejmenší rozměr', s: 'd<sub>min</sub>', t: SK.nf(Dn + s.ei / 1000, 4), u: 'mm' },
        { l: 'Tolerance IT' + sg, s: 'T<sub>d</sub>', v: s.T, u: 'µm' });
      fm.push({ t: 'Úchylky hřídele', f: 'a–h: es = základní úchylka, ei = es − IT ; j–zc: ei = základní úchylka, es = ei + IT', s: `es = ${um(s.es)} µm ; ei = ${um(s.ei)} µm` });
    }
    const rows = D.fits.map((x) => {
      const hh = ISO.hole(x.h[0], x.h[1], Dn), ss = ISO.shaft(x.s[0], x.s[1], Dn);
      if (!hh || !ss) return null;
      const q = ISO.fitType(hh, ss);
      return [x.id, `${um(hh.ES)} / ${um(hh.EI)}`, `${um(ss.es)} / ${um(ss.ei)}`, um(q.Vmax), um(q.Vmin), TYPE[q.type]];
    }).filter(Boolean);
    const tables = [{ t: 'Doporučená uložení pro ⌀' + n(Dn) + ' mm (' + ISO.rangeLabel(Dn) + ')', head: ['Uložení', 'Díra ES / EI [µm]', 'Hřídel es / ei [µm]', 'V<sub>max</sub> [µm]', 'V<sub>min</sub> [µm]', 'Typ'], rows, hl: rows.findIndex((r) => h && s && r[0] === `${hl}${hg}/${sl}${sg}`) }];
    return { results: res, formulas: fm, notes, tables, svg: diagram(Dn, h, s, '⌀' + n(Dn) + ' ' + [h && h.name, s && s.name].filter(Boolean).join('/') + (f ? ' – ' + TYPE[f.type].toLowerCase() + ' uložení' : '')) };
  }

  function reverse(v) {
    const Dn = v.D, U = v.up, L = v.lo;
    if (!(U > L)) throw new Error('Horní úchylka musí být větší než dolní.');
    const hole = v.kind === 'hole';
    const grades = GR.filter((g) => { const k = Number(g); return k >= v.gmin && k <= v.gmax; });
    const cands = [];
    (hole ? HO : SH).forEach((L0) => grades.forEach((g) => {
      const t = hole ? ISO.hole(L0, g, Dn) : ISO.shaft(L0, g, Dn);
      if (!t) return;
      const up = hole ? t.ES : t.es, lo = hole ? t.EI : t.ei;
      cands.push({ name: L0 + g, up, lo, T: t.T, err: Math.abs(up - U) + Math.abs(lo - L), inside: up <= U + 1e-9 && lo >= L - 1e-9 });
    }));
    if (!cands.length) throw new Error('Pro zadaný rozměr nejsou dostupné žádné tolerance.');
    cands.sort((a, b) => a.err - b.err);
    const inside = cands.filter((c) => c.inside).sort((a, b) => b.T - a.T || a.err - b.err);
    const best = cands[0], bin = inside[0];
    const row = (c) => [c.name, um(c.up), um(c.lo), n(c.T, 1), n(c.err, 1), c.inside ? '✔' : ''];
    const mk = (c) => (hole ? { ES: c.up, EI: c.lo, T: c.T, name: c.name } : { es: c.up, ei: c.lo, T: c.T, name: c.name });
    return {
      pick: { l: 'Nejbližší normalizovaná tolerance', v: '⌀' + n(Dn) + ' ' + best.name, s: `${um(best.up)} / ${um(best.lo)} µm · odchylka od zadání ${n(best.err, 1)} µm` },
      results: [
        { l: 'Zadané meze', t: `${um(U)} / ${um(L)}`, u: 'µm', main: true },
        { l: 'Nejbližší tolerance', t: best.name, main: true },
        { l: 'Největší tolerance uvnitř zadaných mezí', t: bin ? bin.name + ` (${um(bin.up)} / ${um(bin.lo)})` : '— žádná', main: true },
        { l: 'Zadaná tolerance', s: 'T', v: U - L, u: 'µm' },
        { l: 'Rozměrový interval', t: ISO.rangeLabel(Dn) },
      ],
      tables: [{ t: 'Nejbližší tolerance (podle součtu odchylek mezních úchylek)', head: ['Tolerance', hole ? 'ES' : 'es', hole ? 'EI' : 'ei', 'IT [µm]', 'odchylka [µm]', 'uvnitř'], rows: cands.slice(0, 12).map(row), hl: 0 },
        { t: 'Tolerance celé uvnitř zadaných mezí (od největší)', head: ['Tolerance', hole ? 'ES' : 'es', hole ? 'EI' : 'ei', 'IT [µm]', 'odchylka [µm]', ''], rows: inside.slice(0, 8).map(row), hl: 0 }],
      formulas: [{ t: 'Kritérium shody', f: 'Δ = |ES − ES<sub>zad</sub>| + |EI − EI<sub>zad</sub>|', s: 'prohledány všechny polohy ' + (hole ? 'A–ZC' : 'a–zc') + ' a stupně IT' + v.gmin + ' až IT' + v.gmax }],
      notes: [{ type: 'info', t: 'Tolerance „uvnitř“ zaručuje, že díl vyrobený v této toleranci splní zadané (naměřené / požadované) meze.' }],
      svg: diagram(Dn, hole ? mk(best) : null, hole ? null : mk(best), 'Nejbližší: ⌀' + n(Dn) + ' ' + best.name),
    };
  }

  function design(v) {
    const Dn = v.D, Vmin = v.vmin, Vmax = v.vmax;
    if (!(Vmax > Vmin)) throw new Error('Maximální vůle musí být větší než minimální (přesah zadávejte záporně).');
    const out = { H: [], h: [] };
    const hgr = [6, 7, 8, 9, 10, 11], sgr = [5, 6, 7, 8, 9, 10, 11];
    hgr.forEach((hg) => SH.forEach((sl) => sgr.forEach((sg) => {
      if (Math.abs(hg - sg) > 1) return;
      const h = ISO.hole('H', hg, Dn), s = ISO.shaft(sl, sg, Dn);
      if (!h || !s) return;
      const f = ISO.fitType(h, s);
      if (f.Vmin >= Vmin - 1e-9 && f.Vmax <= Vmax + 1e-9) out.H.push({ id: `H${hg}/${sl}${sg}`, h, s, f });
    })));
    sgr.forEach((sg) => HO.forEach((hl) => hgr.forEach((hg) => {
      if (Math.abs(hg - sg) > 1) return;
      const h = ISO.hole(hl, hg, Dn), s = ISO.shaft('h', sg, Dn);
      if (!h || !s) return;
      const f = ISO.fitType(h, s);
      if (f.Vmin >= Vmin - 1e-9 && f.Vmax <= Vmax + 1e-9) out.h.push({ id: `${hl}${hg}/h${sg}`, h, s, f });
    })));
    const center = (Vmin + Vmax) / 2;
    const rank = (a, b) => (PREF.has(b.id) - PREF.has(a.id)) || ((b.h.T + b.s.T) - (a.h.T + a.s.T)) || (Math.abs((a.f.Vmax + a.f.Vmin) / 2 - center) - Math.abs((b.f.Vmax + b.f.Vmin) / 2 - center));
    out.H.sort(rank); out.h.sort(rank);
    const row = (x) => [x.id + (PREF.has(x.id) ? ' ★' : ''), um(x.f.Vmax), um(x.f.Vmin), n(x.h.T + x.s.T, 1), TYPE[x.f.type]];
    const best = out.H[0] || out.h[0];
    const notes = [{ type: 'info', t: '★ = doporučené uložení dle ISO 286. Řazeno: doporučená uložení, pak největší tolerance (nejlevnější výroba) a nejlepší vystředění vůči požadavku.' }];
    if (!best) notes.unshift({ type: 'bad', t: 'Žádná kombinace IT6–IT11 nesplňuje požadovaný rozsah – rozsah je příliš úzký (zvětšete jej nebo použijte selektivní montáž).' });
    return {
      pick: best ? { l: 'Doporučené uložení', v: '⌀' + n(Dn) + ' ' + best.id, s: `vůle ${um(best.f.Vmax)} až ${um(best.f.Vmin)} µm (${TYPE[best.f.type].toLowerCase()})` } : null,
      results: [
        { l: 'Požadovaný rozsah', t: `${um(Vmin)} až ${um(Vmax)}`, u: 'µm', main: true },
        { l: 'Vyhovujících uložení – jednotná díra', v: out.H.length, u: '', main: true },
        { l: 'Vyhovujících uložení – jednotný hřídel', v: out.h.length, u: '', main: true },
        { l: 'Požadovaná tolerance uložení', s: 'T<sub>U</sub>', v: Vmax - Vmin, u: 'µm' },
      ],
      tables: [
        { t: 'Soustava jednotné díry (H)', head: ['Uložení', 'V<sub>max</sub> [µm]', 'V<sub>min</sub> [µm]', 'T<sub>U</sub> [µm]', 'Typ'], rows: out.H.slice(0, 10).map(row), hl: 0 },
        { t: 'Soustava jednotného hřídele (h)', head: ['Uložení', 'V<sub>max</sub> [µm]', 'V<sub>min</sub> [µm]', 'T<sub>U</sub> [µm]', 'Typ'], rows: out.h.slice(0, 10).map(row), hl: 0 },
      ],
      formulas: [{ t: 'Podmínka návrhu', f: 'V<sub>min</sub> ≥ V<sub>min,req</sub> ∧ V<sub>max</sub> ≤ V<sub>max,req</sub>', s: 'kombinace děr IT6–IT11 a hřídelů IT5–IT11 (rozdíl stupňů nejvýše 1)' }],
      notes,
      svg: best ? diagram(Dn, best.h, best.s, 'Doporučeno: ⌀' + n(Dn) + ' ' + best.id) : '',
    };
  }

  SK.register({
    id: 'tolerance', cat: 'tolerance', icon: 'fit', norm: 'ISO 286-1, ISO 286-2 (ČSN EN ISO 286)',
    title: 'Tolerance a uložení ISO 286',
    sub: 'IT01–IT18, úchylky a–zc / A–ZC pro 1–3150 mm, zpětné hledání tolerance a návrh uložení z požadované vůle',
    keys: 'tolerance ulozeni iso 286 h7 g6 k6 vule presah prechodne mezni uchylky it zpetne hledani navrh ulozeni',
    modes: [['show', 'Úchylky a uložení'], ['reverse', 'Zpětné hledání'], ['design', 'Návrh uložení']],
    inputs: [
      { sec: 'Zadání', modes: ['show'] },
      { id: 'how', label: 'Způsob zadání', type: 'select', modes: ['show'], value: 'text', options: [['text', 'Zápis (např. 50 H7/g6)'], ['sel', 'Výběr ze seznamů']] },
      { id: 'txt', label: 'Zápis tolerance / uložení', type: 'text', value: '50 H7/g6', modes: ['show'], show: (v) => v.how === 'text', help: 'Např. 50 H7/g6, 120 k6, 30 JS7, 800 H8/f7' },
      { id: 'D', label: 'Jmenovitý rozměr', sym: 'D', unit: 'mm', value: 50, pos: true, max: 3150, show: (v) => v._mode !== 'show' || v.how === 'sel' },
      { id: 'hl', label: 'Poloha pole díry', type: 'select', modes: ['show'], value: 'H', options: [['-', '— bez díry —'], ...HO.map((x) => [x, x])], show: (v) => v.how === 'sel' },
      { id: 'hg', label: 'Stupeň přesnosti díry', type: 'select', modes: ['show'], value: '7', options: GR.map((g) => [g, 'IT' + g]), show: (v) => v.how === 'sel' && v.hl !== '-' },
      { id: 'sl', label: 'Poloha pole hřídele', type: 'select', modes: ['show'], value: 'g', options: [['-', '— bez hřídele —'], ...SH.map((x) => [x, x])], show: (v) => v.how === 'sel' },
      { id: 'sg', label: 'Stupeň přesnosti hřídele', type: 'select', modes: ['show'], value: '6', options: GR.map((g) => [g, 'IT' + g]), show: (v) => v.how === 'sel' && v.sl !== '-' },
      { sec: 'Zadané / naměřené mezní úchylky', modes: ['reverse'] },
      { id: 'kind', label: 'Prvek', type: 'select', modes: ['reverse'], value: 'shaft', options: [['shaft', 'Hřídel (vnější rozměr)'], ['hole', 'Díra (vnitřní rozměr)']] },
      { id: 'up', label: 'Horní úchylka', sym: 'es / ES', unit: 'µm', value: -10, any: true, modes: ['reverse'] },
      { id: 'lo', label: 'Dolní úchylka', sym: 'ei / EI', unit: 'µm', value: -28, any: true, modes: ['reverse'] },
      { id: 'gmin', label: 'Prohledávat od stupně IT', type: 'select', modes: ['reverse'], value: 4, options: [1, 2, 3, 4, 5, 6, 7].map((g) => [g, 'IT' + g]) },
      { id: 'gmax', label: 'do stupně IT', type: 'select', modes: ['reverse'], value: 13, options: [9, 10, 11, 12, 13, 14, 16, 18].map((g) => [g, 'IT' + g]) },
      { sec: 'Požadovaná vůle (přesah = záporná vůle)', modes: ['design'] },
      { id: 'vmin', label: 'Minimální vůle', sym: 'V<sub>min,req</sub>', unit: 'µm', value: 10, any: true, modes: ['design'] },
      { id: 'vmax', label: 'Maximální vůle', sym: 'V<sub>max,req</sub>', unit: 'µm', value: 60, any: true, modes: ['design'] },
    ],
    compute(v) { return v._mode === 'reverse' ? reverse(v) : v._mode === 'design' ? design(v) : show(v); },
  });
})();
