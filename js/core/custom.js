/* ==========================================================================
   Strojařské výpočty – VLASTNÍ VÝPOČTY (definice z Tvůrce výpočtů / JSON)
   Převádí deklarativní definici na standardní kalkulačku SK.register().
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const n = (x, d) => SK.n(x, d);

  /** řádky zdroje dat pro výběrové pole: 'profile:IPE', 'profile:*', 'table:<id>' */
  function sourceRows(src) {
    if (!src) return [];
    const [kind, id] = String(src).split(':');
    if (kind === 'profile') {
      if (id === '*') return Object.values(SK.data.profiles).flat();
      return (SK.data.profiles[id] || []).slice();
    }
    if (kind === 'table') {
      const t = (SK.data.standards || []).find((x) => x.id === id);
      if (!t) return [];
      const key = (t.cols || [])[0] ? t.cols[0].k : 'name';
      return (t.rows || []).map((r) => Object.assign({ name: String(r[key]) }, r));
    }
    return [];
  }
  /** objekt řádku pro výrazy (+ aliasy S, Wo, Woy, Woz) */
  function rowScope(r) {
    if (!r) return {};
    const o = Object.assign({}, r);
    if (o.A !== undefined && o.S === undefined) o.S = o.A;
    if (o.Wy !== undefined) { if (o.Wo === undefined) o.Wo = o.Wy; if (o.Woy === undefined) o.Woy = o.Wy; }
    if (o.Wz !== undefined && o.Woz === undefined) o.Woz = o.Wz;
    return o;
  }
  const matScope = (m) => Object.assign({}, m, { allow: Object.assign({}, m.allow) });

  /** dosazení hodnot do zápisu výrazu (pro protokol) */
  function substitute(expr, sc) {
    return String(expr).replace(/[A-Za-z_À-ɏ][\wÀ-ɏ]*(\.[A-Za-z_]\w*)*(?!\s*\()/g, (m) => {
      if (SK.expr.FN.includes(m) || m === 'if') return m;
      try { const v = SK.expr.eval(m, sc); return typeof v === 'number' && isFinite(v) ? n(v) : m; } catch (e) { return m; }
    });
  }

  /** vyhodnocení definice pro dané vstupy */
  function evaluate(def, v, row) {
    const sc = {};
    const errs = [];
    (def.inputs || []).forEach((i) => {
      if (!i.id) return;
      if (i.type === 'material') sc[i.id] = matScope(SK.mat(v[i.id]));
      else if (i.type === 'table') {
        const rows = sourceRows(i.source);
        const r = row && row.input === i.id ? row.row : rows.find((x) => x.name === v[i.id]) || rows[0];
        sc[i.id] = rowScope(r);
      } else if (i.type === 'checkbox') sc[i.id] = v[i.id] ? 1 : 0;
      else sc[i.id] = v[i.id];
    });
    sc.design = v._mode === 'design' ? 1 : 0;
    const out = { vars: [], results: [] };
    const run = (list, into) => (list || []).forEach((x) => {
      if (!x.id || !x.expr) return;
      let val;
      try { val = SK.expr.eval(x.expr, sc); } catch (e) { errs.push(`${x.label || x.id}: ${e.message}`); val = NaN; }
      sc[x.id] = val;
      into.push(Object.assign({}, x, { val }));
    });
    run(def.vars, out.vars);
    run(def.results, out.results);
    out.checks = (def.checks || []).map((c) => {
      try {
        const a = c.a ? SK.expr.eval(c.a, sc) : NaN, b = c.b ? SK.expr.eval(c.b, sc) : NaN;
        if (c.kind === 'bool') return { c, pass: !!a, u: a ? 0.5 : 1.5 };
        if (c.kind === 'k') return { c, k: a, kmin: b, u: b / a };
        return { c, actual: a, allow: b, u: a / b };
      } catch (e) { errs.push(`${c.label}: ${e.message}`); return { c, pass: false, u: NaN }; }
    });
    out.sc = sc;
    out.errs = errs;
    return out;
  }

  /** vložení živých hodnot do SVG šablony: {{výraz}} formátovaně, {{=výraz}} číslo */
  function svgTemplate(tpl, sc) {
    return String(tpl || '').replace(/\{\{\s*(=?)([^}]+?)\s*\}\}/g, (m, raw, e) => {
      let digits;
      const mm = /^(.*)\|\s*(\d+)$/.exec(e);
      if (mm) { e = mm[1]; digits = Number(mm[2]); }
      try {
        const val = SK.expr.eval(e, sc);
        if (typeof val !== 'number') return String(val);
        if (!isFinite(val)) return raw ? '0' : '—';
        return raw ? String(Math.round(val * 1000) / 1000) : SK.n(val, digits).replace(/<[^>]+>/g, '');
      } catch (er) { return raw ? '0' : '⚠'; }
    });
  }
  /** očištění SVG (skripty, události, externí odkazy) */
  function sanitizeSvg(src) {
    if (!src || !src.trim()) return '';
    let txt = src.trim();
    if (!/^<svg[\s>]/i.test(txt)) txt = `<svg viewBox="0 0 600 260" xmlns="http://www.w3.org/2000/svg">${txt}</svg>`;
    if (typeof DOMParser === 'undefined') return txt;
    const doc = new DOMParser().parseFromString(txt.replace(/^<svg(?![^>]*xmlns=)/i, '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml');
    if (doc.querySelector('parsererror')) return '<p class="muted">SVG náčrtek obsahuje chybu syntaxe.</p>';
    doc.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video,animate,set,image').forEach((e) => e.remove());
    doc.querySelectorAll('*').forEach((e) => {
      [...e.attributes].forEach((a) => {
        const nm = a.name.toLowerCase();
        if (nm.startsWith('on') || ((nm === 'href' || nm === 'xlink:href') && !/^#/.test(a.value)) || /javascript:/i.test(a.value)) e.removeAttribute(a.name);
      });
    });
    const root = doc.documentElement;
    root.setAttribute('class', ('sk ' + (root.getAttribute('class') || '')).trim());
    if (!root.querySelector('pattern#H')) {
      const defs = doc.createElementNS('http://www.w3.org/2000/svg', 'defs');
      defs.innerHTML = '<pattern id="H" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="hatch"/></pattern>';
      root.insertBefore(defs, root.firstChild);
    }
    return new XMLSerializer().serializeToString(root);
  }

  /** převod definice na kalkulačku */
  function build(def) {
    const inputs = [];
    let lastGroup = null;
    (def.inputs || []).forEach((i) => {
      if (i.group && i.group !== lastGroup) { inputs.push({ sec: i.group }); lastGroup = i.group; }
      const base = { id: i.id, label: i.label || i.id, sym: SK.symHtml(i.sym || ''), unit: i.unit || '', help: i.help || '' };
      const hideDesign = i.type === 'table' && def.design && def.design.input === i.id;
      if (hideDesign) base.show = (v) => v._mode !== 'design';
      if (i.type === 'material') inputs.push(Object.assign(base, { type: 'select', value: i.value || 'S235JR', options: () => SK.matOptions() }));
      else if (i.type === 'table') inputs.push(Object.assign(base, { type: 'select', value: i.value, options: () => sourceRows(i.source).map((r) => [r.name, r.name]) }));
      else if (i.type === 'select') inputs.push(Object.assign(base, { type: 'select', value: i.value, options: (i.options || []).map((o) => [isFinite(Number(o[0])) && String(o[0]).trim() !== '' ? Number(o[0]) : o[0], o[1]]) }));
      else if (i.type === 'checkbox') inputs.push(Object.assign(base, { type: 'checkbox', value: !!i.value }));
      else {
        const o = Object.assign(base, { value: i.value === undefined ? 0 : i.value });
        if (i.min !== undefined && i.min !== null && i.min !== '') o.min = Number(i.min); else o.any = true;
        if (i.max !== undefined && i.max !== null && i.max !== '') o.max = Number(i.max);
        inputs.push(o);
      }
    });
    return {
      id: def.id, cat: def.cat || 'vlastni', title: def.title || def.id, sub: def.sub || '', icon: def.icon || 'custom',
      keys: [def.keys, def.norm].filter(Boolean).join(' '), norm: def.norm || '', theory: def.theory || '',
      custom: true, def,
      modes: def.design && def.design.input ? [['check', 'Kontrola'], ['design', 'Návrh']] : null,
      inputs,
      compute(v) {
        let ev;
        let pick = null;
        if (v._mode === 'design' && def.design && def.design.input) {
          const inp = (def.inputs || []).find((x) => x.id === def.design.input);
          let rows = inp ? sourceRows(inp.source) : [];
          if (inp && /^profile:/.test(inp.source)) rows = rows.slice().sort((a, b) => (a.A || 0) - (b.A || 0));
          let found = null;
          for (const row of rows) {
            const e = evaluate(def, v, { input: inp.id, row });
            let ok = false;
            try { ok = !!SK.expr.eval(def.design.cond || '1', e.sc); } catch (er) { ok = false; }
            if (ok) { found = { row, e }; break; }
          }
          if (found) { ev = found.e; pick = { l: 'Navrženo z tabulky', v: found.row.name, s: 'nejmenší vyhovující položka (' + (def.design.cond || '') + ')' }; }
          else { ev = evaluate(def, v); pick = { l: 'Návrh', v: '—', s: 'žádná položka tabulky nevyhovuje podmínce ' + (def.design.cond || '') }; }
        } else ev = evaluate(def, v);
        const fmtRes = (x) => ({ l: x.label || x.id, s: SK.symHtml(x.sym || x.id), v: x.val, u: x.unit || '', d: x.digits === '' || x.digits === undefined ? undefined : Number(x.digits), main: !!x.main, t: typeof x.val === 'string' ? x.val : undefined });
        const results = [...ev.results.map(fmtRes)];
        const shownVars = ev.vars.filter((x) => x.show);
        if (shownVars.length) results.push({ sec: 'Mezivýsledky' }, ...shownVars.map(fmtRes));
        const formulas = [...ev.vars, ...ev.results].map((x) => ({
          t: x.label || x.id,
          f: SK.symHtml(x.sym || x.id) + ' = ' + SK.esc(String(x.expr)).replace(/\*/g, '·'),
          s: '= ' + substitute(x.expr, ev.sc).replace(/\*/g, '·') + ' = ' + (typeof x.val === 'number' ? n(x.val, x.digits === '' || x.digits === undefined ? undefined : Number(x.digits)) : x.val) + ' ' + (x.unit || ''),
        }));
        const checks = ev.checks.map((c) => {
          const o = { l: c.c.label || 'Kontrola' };
          if (c.pass !== undefined) Object.assign(o, { pass: c.pass, u: c.u, text: c.pass ? (def.verdict && def.verdict.ok) || 'splněno' : (def.verdict && def.verdict.bad) || 'nesplněno' });
          else if (c.k !== undefined) Object.assign(o, { k: c.k, kmin: c.kmin, text: 'k = ' + n(c.k, 3) });
          else Object.assign(o, { actual: c.actual, allow: c.allow, unit: c.c.unit || '' });
          if (c.c.warn) o.warnAt = Number(c.c.warn);
          return o;
        });
        const notes = ev.errs.map((t) => ({ type: 'bad', t: 'Chyba ve výrazu – ' + t }));
        if (def.notes) notes.push({ type: 'info', t: SK.esc(def.notes) });
        const svg = def.svg ? sanitizeSvg(svgTemplate(def.svg, ev.sc)) : '';
        return { pick, results, checks, formulas, notes, svg, verdictText: def.verdict };
      },
    };
  }

  /** „σ_o“, „k_min“, „F_{t,1}“ → dolní index */
  SK.symHtml = (s) => SK.esc(s || '').replace(/_\{([^}]*)\}|_([^\s_·()=+\-*/]+)/g, (m, a, b) => '<sub>' + (a || b) + '</sub>');
  SK.esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  SK.custom = {
    sourceRows, evaluate, svgTemplate, sanitizeSvg, build,
    /** vyřazení a nové zaregistrování vlastních výpočtů a kategorií */
    sync(doc) {
      SK.calcs = SK.calcs.filter((c) => !c.custom);
      SK.cats = SK.cats.filter((c) => !c.custom);
      (doc.categories || []).forEach((c) => {
        if (c && c.id && !SK.cats.some((x) => x.id === c.id)) SK.cats.splice(SK.cats.length - 1, 0, Object.assign({ color: '#6b7a8c', icon: 'custom', desc: '' }, c, { custom: true }));
      });
      (doc.calculators || []).forEach((d) => {
        if (!d || !d.id) return;
        try { SK.register(build(d)); } catch (e) { console.error('Vlastní výpočet', d.id, e); }
      });
    },
  };
})();
