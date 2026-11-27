/* ==========================================================================
   Admin – TVŮRCE VLASTNÍCH VÝPOČTŮ (Calculator Builder)
   Definice se ukládá do custom-calculators.json (localStorage → export).
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const S = SK.S;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => SK.esc(s === undefined || s === null ? '' : s);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ---------------- šablony ---------------- */
  const TEMPLATES = {
    empty: () => ({ id: 'novy-vypocet', cat: 'vlastni', title: 'Nový výpočet', sub: '', icon: 'custom', norm: '', theory: '', notes: '',
      inputs: [{ type: 'number', id: 'F', label: 'Síla', sym: 'F', unit: 'kN', value: 10, min: 0 }],
      vars: [], results: [{ id: 'X', label: 'Výsledek', sym: 'X', unit: '', expr: 'F * 2', main: true }], checks: [], design: null, verdict: {}, svg: '' }),
    tah: () => ({
      id: 'tah-prutu', cat: 'vlastni', title: 'Tah kruhového prutu', sub: 'Napětí v tahu, bezpečnost a prodloužení kruhové tyče', icon: 'tension', norm: '',
      theory: 'Normálové napětí v tahu σ = F / S. Bezpečnost k mezi kluzu k = Re / σ. Prodloužení podle Hookeova zákona Δl = F·L / (E·S).', notes: '',
      inputs: [
        { type: 'number', id: 'F', label: 'Osová síla', sym: 'F', unit: 'kN', value: 30, min: 0, group: 'Zatížení' },
        { type: 'number', id: 'L', label: 'Délka prutu', sym: 'L', unit: 'mm', value: 800, min: 0, group: 'Zatížení' },
        { type: 'number', id: 'd', label: 'Průměr prutu', sym: 'd', unit: 'mm', value: 20, min: 1, group: 'Průřez a materiál' },
        { type: 'material', id: 'mat', label: 'Materiál', value: 'S235JR', group: 'Průřez a materiál' },
        { type: 'number', id: 'kmin', label: 'Požadovaná bezpečnost', sym: 'k_min', unit: '–', value: 1.5, min: 1, group: 'Průřez a materiál' },
      ],
      vars: [{ id: 'S', label: 'Plocha průřezu', sym: 'S', unit: 'mm²', expr: 'pi * d^2 / 4', show: true }],
      results: [
        { id: 'sigma', label: 'Napětí v tahu', sym: 'σ', unit: 'MPa', expr: 'F * 1000 / S', main: true },
        { id: 'k', label: 'Bezpečnost', sym: 'k', unit: '–', expr: 'mat.Re / sigma', main: true, digits: 2 },
        { id: 'dl', label: 'Prodloužení', sym: 'Δl', unit: 'mm', expr: 'F * 1000 * L / (mat.E * S)', digits: 4 },
      ],
      checks: [{ label: 'Pevnost v tahu (k ≥ k_min)', kind: 'k', a: 'k', b: 'kmin', warn: 0.85 }],
      design: null, verdict: {},
      svg: '<svg viewBox="0 0 600 220">\n  <rect class="pt pf" x="120" y="85" width="{{=min(360, 200 + L/10)}}" height="{{=min(60, 10 + d)}}"/>\n  <line class="cl" x1="100" y1="{{=85 + min(60,10+d)/2}}" x2="{{=140 + min(360,200+L/10)}}" y2="{{=85 + min(60,10+d)/2}}"/>\n  <text class="txf" x="40" y="80">F = {{F}} kN</text>\n  <text class="txf" x="{{=130 + min(360,200+L/10)}}" y="80">F</text>\n  <text class="dmt" x="300" y="190" text-anchor="middle">L = {{L}} mm ; d = {{d}} mm ; σ = {{sigma}} MPa</text>\n</svg>',
    }),
    ohyb: () => ({
      id: 'nosnik-ipe', cat: 'vlastni', title: 'Prostý nosník z IPE – návrh', sub: 'Spojité zatížení, návrh profilu IPE z tabulky podle ohybového napětí a průhybu', icon: 'beam', norm: '',
      theory: 'Prostý nosník se spojitým zatížením q: M_max = q·L²/8, y_max = 5·q·L⁴/(384·E·I). V režimu Návrh se vybere nejmenší profil řady IPE splňující podmínku.', notes: '',
      inputs: [
        { type: 'number', id: 'q', label: 'Spojité zatížení', sym: 'q', unit: 'kN/m', value: 8, min: 0 },
        { type: 'number', id: 'L', label: 'Rozpětí', sym: 'L', unit: 'm', value: 4, min: 0.1 },
        { type: 'table', id: 'prof', label: 'Profil', source: 'profile:IPE', value: 'IPE 200' },
        { type: 'material', id: 'mat', label: 'Materiál', value: 'S235JR' },
        { type: 'number', id: 'kmin', label: 'Požadovaná bezpečnost', sym: 'k_min', unit: '–', value: 1.5, min: 1 },
        { type: 'number', id: 'yr', label: 'Dovolený průhyb L/…', sym: 'L/y', unit: '–', value: 300, min: 1 },
      ],
      vars: [
        { id: 'M', label: 'Max. ohybový moment', sym: 'M_max', unit: 'N·mm', expr: 'q * (L*1000)^2 / 8' },
        { id: 'yD', label: 'Dovolený průhyb', sym: 'y_D', unit: 'mm', expr: 'L * 1000 / yr', show: true },
      ],
      results: [
        { id: 'sigma', label: 'Ohybové napětí', sym: 'σ_o', unit: 'MPa', expr: 'M / prof.Wy', main: true },
        { id: 'k', label: 'Bezpečnost', sym: 'k', unit: '–', expr: 'mat.Re / sigma', digits: 2, main: true },
        { id: 'y', label: 'Průhyb uprostřed', sym: 'y_max', unit: 'mm', expr: '5 * q * (L*1000)^4 / (384 * mat.E * prof.Iy)', digits: 3, main: true },
        { id: 'm', label: 'Hmotnost nosníku', sym: 'm', unit: 'kg', expr: 'prof.m * L' },
      ],
      checks: [
        { label: 'Pevnost v ohybu', kind: 'k', a: 'k', b: 'kmin' },
        { label: 'Průhyb', kind: 'util', a: 'y', b: 'yD', unit: 'mm' },
      ],
      design: { input: 'prof', cond: 'k >= kmin && y <= yD' },
      verdict: {},
      svg: '<svg viewBox="0 0 600 200">\n  <rect class="pt pf" x="60" y="90" width="480" height="12"/>\n  <polygon class="pt sup" points="60,102 48,122 72,122"/>\n  <polygon class="pt sup" points="540,102 528,122 552,122"/>\n  <line class="fc" x1="60" y1="60" x2="540" y2="60"/>\n  <text class="txf" x="300" y="50" text-anchor="middle">q = {{q}} kN/m</text>\n  <text class="dmt" x="300" y="150" text-anchor="middle">L = {{L}} m ; {{prof.name}} ; y = {{y|2}} mm</text>\n</svg>',
    }),
  };

  SK.builderTemplates = TEMPLATES;

  /* ---------------- knihovna SVG bloků ---------------- */
  const BLOCKS = [
    ['Hřídel', () => S.rect(150, 90, 300, 50, 'pt pf') + S.line(130, 115, 470, 115, 'cl')],
    ['Nosník', () => S.rect(80, 100, 440, 12, 'pt pf')],
    ['Kloubová podpora', () => S.pin(80, 112)],
    ['Posuvná podpora', () => S.roller(520, 112)],
    ['Vetknutí', () => S.wall(80, 60, 160, 'l')],
    ['Šipka síly ↓', () => S.arrow(300, 30, 300, 98, 'fc', 12) + S.text(308, 46, 'F = {{F}} kN', 'txf', 'start')],
    ['Šipka síly →', () => S.arrow(40, 115, 140, 115, 'fc', 12) + S.text(60, 105, 'F', 'txf', 'start')],
    ['Dynamická šipka', () => '<line class="fc" x1="300" y1="20" x2="300" y2="{{=20 + min(F, 80)}}"/>'],
    ['Moment', () => S.arc(300, 115, 30, 200, 330, 'mo') + S.text(300, 75, 'M', 'txm')],
    ['Kóta vodorovná', () => S.dim(80, 160, 520, 160, 'L = {{L}} mm', -14)],
    ['Kóta svislá', () => S.dim(560, 140, 560, 90, 'd = {{d}}', -12)],
    ['Spojité zatížení', () => S.line(80, 70, 520, 70, 'fc') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => S.arrow(80 + i * 55, 70, 80 + i * 55, 98, 'fc', 7)).join('') + S.text(520, 62, 'q', 'txf', 'end')],
    ['Koutový svar', () => S.rect(150, 140, 300, 14, 'pt pf') + S.rect(290, 60, 14, 80, 'pt sec') + S.poly([[304, 140], [324, 140], [304, 120]], 'weld') + S.poly([[290, 140], [270, 140], [290, 120]], 'weld')],
    ['Šroub', () => S.rect(270, 70, 60, 22, 'pt pf') + S.rect(288, 92, 24, 90, 'pt sec') + S.line(300, 60, 300, 192, 'cl')],
    ['Pružina', () => S.pline([[300, 180], [280, 170], [320, 155], [280, 140], [320, 125], [280, 110], [320, 95], [280, 80], [300, 70]], 'pt thick')],
    ['Osa', () => S.line(40, 115, 560, 115, 'cl')],
    ['Kruh / průřez', () => S.circ(300, 110, 50, 'pt sec') + S.line(240, 110, 360, 110, 'cl') + S.line(300, 50, 300, 170, 'cl')],
    ['Text s hodnotou', () => S.text(300, 30, 'σ = {{sigma}} MPa', 'txa')],
  ];

  let edit = null; // upravovaná definice
  let editIdx = -1;

  /* výchozí vstupy pro test */
  function testValues(calc, mode) {
    const v = { _mode: mode };
    calc.inputs.forEach((d) => {
      if (!d.id) return;
      if (d.type === 'select') {
        const opts = (typeof d.options === 'function' ? d.options(v) : d.options) || [];
        const hit = opts.find((o) => String(o[0]) === String(d.value)) || opts[0];
        v[d.id] = hit ? hit[0] : d.value;
      } else if (d.type === 'checkbox') v[d.id] = !!d.value;
      else v[d.id] = SK.num(d.value);
    });
    return v;
  }

  /* nápověda proměnných */
  function varHelp(def) {
    const out = [];
    (def.inputs || []).forEach((i) => {
      if (!i.id) return;
      if (i.type === 'material') out.push(`<code>${i.id}.Re</code> <code>${i.id}.Rm</code> <code>${i.id}.E</code> <code>${i.id}.G</code> <code>${i.id}.rho</code> <code>${i.id}.nu</code> <code>${i.id}.sigC</code> <code>${i.id}.pD</code> <code>${i.id}.allow.t</code> <code>${i.id}.allow.o</code> <code>${i.id}.allow.k</code> <code>${i.id}.allow.s</code>`);
      else if (i.type === 'table') {
        const rows = SK.custom.sourceRows(i.source);
        const keys = rows[0] ? Object.keys(rows[0]).filter((k) => k !== 'series') : [];
        if (/^profile:/.test(i.source || '')) keys.push('S', 'Wo', 'Woy', 'Woz');
        out.push([...new Set(keys)].map((k) => `<code>${i.id}.${k}</code>`).join(' '));
      } else out.push(`<code>${i.id}</code>`);
    });
    (def.vars || []).concat(def.results || []).forEach((x) => { if (x.id) out.push(`<code>${x.id}</code>`); });
    return out.join(' ');
  }

  function sources() {
    const o = [['profile:*', 'Všechny hutní profily']];
    (SK.data.profileSeries || []).forEach((s) => o.push(['profile:' + s.id, 'Profily ' + s.id + ' – ' + (s.name || '')]));
    (SK.data.standards || []).forEach((t) => o.push(['table:' + t.id, 'Tabulka ' + t.id + ' – ' + (t.name || '')]));
    return o;
  }

  /* obecný editor seznamu řádků */
  function listEditor(box, arr, fields, onChange, addTpl) {
    const paint = () => {
      box.innerHTML = `<div class="tbl-wrap"><table class="tbl bld-tbl"><thead><tr>${fields.map((f) => `<th${f.w ? ` style="min-width:${f.w}px"` : ''}>${f.t}</th>`).join('')}<th></th></tr></thead><tbody>` +
        arr.map((row, i) => `<tr>${fields.map((f) => `<td>${cell(f, row, i)}</td>`).join('')}<td class="adm-actions nowrap"><button class="btn sm ghost" data-up="${i}" title="nahoru">↑</button><button class="btn sm ghost" data-dn="${i}" title="dolů">↓</button><button class="btn sm ghost danger" data-del="${i}" title="odebrat">✕</button></td></tr>`).join('') +
        `</tbody></table></div><button class="btn sm" data-add>+ Přidat řádek</button>`;
      $$('[data-f]', box).forEach((inp) => {
        const ev = inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input';
        inp.addEventListener(ev, () => {
          const [i, k] = inp.dataset.f.split('|');
          const f = fields.find((x) => x.k === k);
          let v = inp.type === 'checkbox' ? inp.checked : inp.value;
          if (f.type === 'num') v = v === '' ? '' : SK.num(v);
          arr[Number(i)][k] = v;
          if (f.type === 'expr') markExpr(inp);
          if (f.repaint) paint();
          onChange();
        });
        if (inp.dataset.expr !== undefined) markExpr(inp);
      });
      $$('[data-up]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.up); if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; paint(); onChange(); } }));
      $$('[data-dn]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.dn); if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; paint(); onChange(); } }));
      $$('[data-del]', box).forEach((b) => b.addEventListener('click', () => { arr.splice(Number(b.dataset.del), 1); paint(); onChange(); }));
      $('[data-add]', box).addEventListener('click', () => { arr.push(addTpl(arr.length)); paint(); onChange(); });
    };
    const cell = (f, row, i) => {
      const key = `${i}|${f.k}`;
      const val = row[f.k] === undefined || row[f.k] === null ? '' : row[f.k];
      if (f.show && !f.show(row)) return '<span class="muted">–</span>';
      if (f.type === 'check') return `<input type="checkbox" data-f="${key}"${val ? ' checked' : ''}>`;
      if (f.type === 'select') { const opts = typeof f.options === 'function' ? f.options(row) : f.options; return `<select data-f="${key}">${opts.map((o) => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`; }
      return `<input type="text" data-f="${key}" value="${esc(String(val))}" placeholder="${f.ph || ''}"${f.type === 'expr' ? ' data-expr class="expr"' : ''}>`;
    };
    paint();
  }
  function markExpr(inp) {
    const v = inp.value.trim();
    const err = v ? SK.expr.check(v) : null;
    inp.classList.toggle('bad-expr', !!err);
    inp.title = err ? 'Chyba: ' + err : '';
  }

  SK.admin.tab('builder', 'Tvůrce výpočtů', (el) => {
    const doc = SK.store.doc('custom');
    doc.calculators = doc.calculators || [];
    doc.categories = doc.categories || [];
    const persist = (msg) => { SK.store.save('custom', doc); SK.admin.toast(msg + ' (lokálně). Exportujte custom-calculators.json.'); };

    const paintList = () => {
      el.innerHTML = `<section class="panel">
        <div class="adm-toolbar"><h2 class="p-t">Vlastní výpočty</h2>${SK.admin.sourceBadge('custom')}
          <select id="bTpl"><option value="empty">Prázdný výpočet</option><option value="tah">Vzor: tah prutu (materiál, náčrtek)</option><option value="ohyb">Vzor: nosník z IPE s návrhem z tabulky</option></select>
          <button class="btn primary" id="bNew">+ Nový výpočet</button><button class="btn" id="bExp">⬇ custom-calculators.json</button></div>
        <div class="tile-grid calcs" id="bList"></div></section>`;
      $('#bList', el).innerHTML = doc.calculators.length ? doc.calculators.map((d, i) => {
        const cat = SK.cats.find((c) => c.id === d.cat) || { title: d.cat, color: '#868e96' };
        return `<div class="tile calc" style="--c:${cat.color}"><a class="tile-link" href="#" data-ed="${i}"><div class="tile-ico">${SK.icon(d.icon)}</div><div class="tile-body"><h4>${esc(d.title)}</h4><p>${esc(d.sub || '')}</p><span class="tile-norm">${esc(cat.title)} · ${esc(d.id)}</span></div></a>` +
          `<div class="tile-acts"><a class="btn sm" href="#/${esc(d.id)}">Otevřít</a><button class="btn sm ghost" data-dup="${i}">⧉</button><button class="btn sm ghost danger" data-rm="${i}">🗑</button></div></div>`;
      }).join('') : '<div class="empty">Zatím nejsou vytvořeny žádné vlastní výpočty. Zvolte šablonu a klikněte na „Nový výpočet“.</div>';
      $$('[data-ed]', el).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); editIdx = Number(a.dataset.ed); edit = clone(doc.calculators[editIdx]); paintEditor(); }));
      $$('[data-dup]', el).forEach((b) => b.addEventListener('click', () => { const d = clone(doc.calculators[Number(b.dataset.dup)]); d.id += '-kopie'; d.title += ' (kopie)'; editIdx = -1; edit = d; paintEditor(); }));
      $$('[data-rm]', el).forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.rm);
        if (!SK.admin.confirm('Smazat výpočet „' + doc.calculators[i].title + '“?')) return;
        doc.calculators.splice(i, 1); persist('Výpočet smazán'); paintList();
      }));
      $('#bNew', el).addEventListener('click', () => { edit = TEMPLATES[$('#bTpl', el).value](); editIdx = -1; let n = 1; const base = edit.id; while (doc.calculators.some((x) => x.id === edit.id)) edit.id = base + '-' + ++n; paintEditor(); });
      $('#bExp', el).addEventListener('click', () => SK.store.exportKind('custom'));
    };

    const paintEditor = () => {
      const d = edit;
      d.inputs = d.inputs || []; d.vars = d.vars || []; d.results = d.results || []; d.checks = d.checks || []; d.verdict = d.verdict || {};
      const catOpts = SK.cats.filter((c) => c.id !== 'tabulky' && c.id !== 'tolerance' && c.id !== 'jednotky').map((c) => [c.id, c.title]);
      el.innerHTML = `<div class="bld">
        <div class="bld-main">
          <div class="adm-toolbar"><button class="btn ghost" id="bBack">← Seznam výpočtů</button><h2 class="p-t">${editIdx < 0 ? 'Nový výpočet' : 'Úprava výpočtu'}</h2>
            <button class="btn primary" id="bSave">💾 Uložit</button><button class="btn" id="bOpen">Otevřít výpočet ↗</button><button class="btn ghost" id="bJson">{ } JSON</button></div>
          <section class="panel"><h3 class="o-t">1. Základní údaje a dlaždice</h3>
            <form class="adm-form two" onsubmit="return false">
              <label class="f-row"><span class="f-l">ID (v URL)</span><span class="f-c"><input data-b="id" value="${esc(d.id)}"></span><span></span></label>
              <label class="f-row"><span class="f-l">Název výpočtu</span><span class="f-c"><input data-b="title" value="${esc(d.title)}"></span><span></span></label>
              <label class="f-row"><span class="f-l">Kategorie</span><span class="f-c"><select data-b="cat">${catOpts.map((o) => `<option value="${o[0]}"${o[0] === d.cat ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}<option value="__new">+ nová kategorie…</option></select></span><span></span></label>
              <label class="f-row"><span class="f-l">Norma / podklad</span><span class="f-c"><input data-b="norm" value="${esc(d.norm)}"></span><span></span></label>
              <label class="f-row f-wide"><span class="f-l">Krátký popis (dlaždice)</span><span class="f-c"><input data-b="sub" value="${esc(d.sub)}"></span><span></span></label>
              <label class="f-row f-wide"><span class="f-l">Klíčová slova (vyhledávání)</span><span class="f-c"><input data-b="keys" value="${esc(d.keys)}"></span><span></span></label>
              <label class="f-row f-wide"><span class="f-l">Teoretický úvod</span><span class="f-c"><textarea data-b="theory" rows="3">${esc(d.theory)}</textarea></span><span></span></label>
              <label class="f-row f-wide"><span class="f-l">Poznámka pod výsledky</span><span class="f-c"><textarea data-b="notes" rows="2">${esc(d.notes)}</textarea></span><span></span></label>
            </form>
            <div id="newCat" class="adm-form two hidden">
              <label class="f-row"><span class="f-l">ID nové kategorie</span><span class="f-c"><input id="ncId" placeholder="např. hydraulika"></span><span></span></label>
              <label class="f-row"><span class="f-l">Název kategorie</span><span class="f-c"><input id="ncTitle" placeholder="Hydraulika"></span><span></span></label>
              <label class="f-row"><span class="f-l">Barva</span><span class="f-c"><input id="ncColor" type="color" value="#0b7285"></span><span></span></label>
            </div>
            <div class="f-l" style="margin-top:8px">Ikona dlaždice</div>
            <div class="icon-pick">${SK.iconNames.map((nm) => `<button type="button" class="${nm === d.icon ? 'on' : ''}" data-ico="${nm}" title="${nm}">${SK.icon(nm)}</button>`).join('')}</div>
          </section>
          <section class="panel"><h3 class="o-t">2. Vstupní pole a napojení na databázi</h3><div id="eIn"></div>
            <p class="muted small-p">Typy: číslo, výběr (možnosti „hodnota|popis“ oddělené středníkem), materiál z databáze (<code>id.Re</code>, <code>id.E</code>…), položka tabulky/profilu (<code>id.Wy</code>, <code>id.Iy</code>, <code>id.S</code>…), přepínač (1/0). Skupina vytvoří nadpis sekce ve formuláři.</p></section>
          <section class="panel"><h3 class="o-t">3. Mezivýpočty (závislé proměnné)</h3><div id="eVars"></div></section>
          <section class="panel"><h3 class="o-t">4. Výsledky</h3><div id="eRes"></div>
            <p class="muted small-p">Výrazy: + − * / ^ %, porovnání, <code>a ? b : c</code>, <code>if(podm, a, podm2, b, jinak)</code>, funkce ${SK.expr.FN.map((f) => `<code>${f}</code>`).join(' ')}; konstanty <code>pi</code>, <code>g</code>. Proměnná <code>design</code> = 1 v režimu Návrh.</p>
            <div class="bld-vars"><b>Dostupné proměnné:</b> <span id="eHelp"></span></div></section>
          <section class="panel"><h3 class="o-t">5. Kontrola bezpečnosti (semafor)</h3><div id="eChk"></div>
            <p class="muted small-p"><b>k</b>: A = skutečná bezpečnost, B = požadovaná (využití = B/A) · <b>util</b>: A = skutečná hodnota, B = dovolená (využití = A/B) · <b>bool</b>: A = podmínka. Práh varování „na hraně“ (výchozí 0,85 = 85 % využití).</p>
            <div class="adm-form two">
              <label class="f-row"><span class="f-l">Text verdiktu – vyhovuje</span><span class="f-c"><input data-vd="ok" value="${esc(d.verdict.ok)}" placeholder="Vyhovuje"></span><span></span></label>
              <label class="f-row"><span class="f-l">– na hraně</span><span class="f-c"><input data-vd="warn" value="${esc(d.verdict.warn)}" placeholder="Na hraně"></span><span></span></label>
              <label class="f-row"><span class="f-l">– nevyhovuje</span><span class="f-c"><input data-vd="bad" value="${esc(d.verdict.bad)}" placeholder="Nevyhovuje"></span><span></span></label>
            </div></section>
          <section class="panel"><h3 class="o-t">6. Automatický návrh z tabulky (režim Návrh / Kontrola)</h3>
            <div class="adm-form two">
              <label class="f-row"><span class="f-l">Navrhovat položku</span><span class="f-c"><select id="dIn"></select></span><span></span></label>
              <label class="f-row"><span class="f-l">Podmínka vyhovění</span><span class="f-c"><input id="dCond" class="expr" value="${esc(d.design ? d.design.cond : '')}" placeholder="např. k >= kmin && y <= yD"></span><span></span></label>
            </div><p class="muted small-p">V režimu Návrh se postupně zkouší řádky zvolené tabulky (profily od nejmenší plochy, tabulky v pořadí řádků) a vybere se první, který splní podmínku.</p></section>
          <section class="panel"><h3 class="o-t">7. Parametrický SVG náčrtek</h3>
            <div class="bld-blocks">${BLOCKS.map((b, i) => `<button class="btn sm" data-blk="${i}">${b[0]}</button>`).join('')}</div>
            <div class="bld-svg"><textarea id="eSvg" spellcheck="false" rows="14">${esc(d.svg)}</textarea><div id="eSvgPrev" class="sketch"></div></div>
            <p class="muted small-p"><code>{{výraz}}</code> vloží formátovanou hodnotu (např. <code>{{F}} kN</code>, <code>{{sigma|1}}</code>), <code>{{=výraz}}</code> vloží číslo pro souřadnice (např. <code>x2="{{=100 + F*2}}"</code>). Třídy stylů: <code>pt pf sec</code> (součást), <code>fc</code> (síla), <code>dm dmt</code> (kóta), <code>cl</code> (osa), <code>mo</code> (moment), <code>tx txa txf</code> (texty).</p></section>
        </div>
        <aside class="bld-side panel"><h3 class="o-t">Živý test</h3>
          <div class="seg" id="tMode"><button data-m="check" class="on">Kontrola</button><button data-m="design">Návrh</button></div>
          <div id="tOut"></div></aside>
      </div>`;

      let tmode = 'check';
      let timer = 0;
      const test = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const box = $('#tOut', el);
          let html = '';
          try {
            const calc = SK.custom.build(d);
            const r = calc.compute(testValues(calc, tmode));
            if (r.pick) html += `<div class="pick"><div class="pick-l">${r.pick.l}</div><div class="pick-v">${esc(r.pick.v)}</div></div>`;
            html += '<table class="tbl">' + (r.results || []).map((x) => (x.sec ? `<tr><th colspan="2">${x.sec}</th></tr>` : `<tr><td>${esc(x.l)} <i>${esc(x.s || '')}</i></td><td class="num">${x.t !== undefined ? esc(x.t) : SK.n(x.v, x.d)} ${esc(x.u || '')}</td></tr>`)).join('') + '</table>';
            (r.checks || []).forEach((c) => {
              const u = c.u !== undefined ? c.u : c.actual !== undefined ? c.actual / c.allow : c.kmin / c.k;
              const st = c.pass !== undefined ? (c.pass ? 'ok' : 'bad') : !isFinite(u) ? 'bad' : u <= (c.warnAt || 0.85) ? 'ok' : u <= 1 ? 'warn' : 'bad';
              html += `<div class="t-chk"><span class="badge ${st}">${{ ok: 'OK', warn: 'hrana', bad: 'NE' }[st]}</span> ${esc(c.l)} ${isFinite(u) ? '· ' + SK.n(u * 100, 0) + ' %' : ''}</div>`;
            });
            (r.notes || []).forEach((x) => { html += `<div class="alert ${x.type}">${x.t}</div>`; });
            $('#eSvgPrev', el).innerHTML = r.svg || '<p class="muted">Bez náčrtku.</p>';
          } catch (e) { html += `<div class="alert bad">${esc(e.message)}</div>`; }
          box.innerHTML = html;
          $('#eHelp', el).innerHTML = varHelp(d);
        }, 120);
      };

      $$('[data-b]', el).forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
        const k = inp.dataset.b;
        if (k === 'cat') { $('#newCat', el).classList.toggle('hidden', inp.value !== '__new'); if (inp.value === '__new') return; }
        d[k] = inp.value;
        test();
      }));
      $$('[data-vd]', el).forEach((inp) => inp.addEventListener('input', () => { if (inp.value) d.verdict[inp.dataset.vd] = inp.value; else delete d.verdict[inp.dataset.vd]; }));
      $$('[data-ico]', el).forEach((b) => b.addEventListener('click', () => { d.icon = b.dataset.ico; $$('[data-ico]', el).forEach((x) => x.classList.toggle('on', x === b)); }));

      const TYPES = [['number', 'číslo'], ['select', 'výběr'], ['material', 'materiál'], ['table', 'tabulka/profil'], ['checkbox', 'přepínač']];
      listEditor($('#eIn', el), d.inputs, [
        { k: 'type', t: 'Typ', w: 120, type: 'select', options: TYPES, repaint: true },
        { k: 'id', t: 'Proměnná', w: 70, ph: 'F' },
        { k: 'label', t: 'Popisek', w: 150 },
        { k: 'sym', t: 'Symbol', w: 60, show: (r) => r.type !== 'material' && r.type !== 'table' },
        { k: 'unit', t: 'Jedn.', w: 50, show: (r) => r.type === 'number' },
        { k: 'value', t: 'Výchozí', w: 80 },
        { k: 'min', t: 'Min', w: 50, show: (r) => r.type === 'number' },
        { k: 'max', t: 'Max', w: 50, show: (r) => r.type === 'number' },
        { k: 'opts', t: 'Možnosti / zdroj', w: 170, show: (r) => r.type === 'select' },
        { k: 'source', t: 'Zdroj dat', type: 'select', options: () => sources(), show: (r) => r.type === 'table' },
        { k: 'group', t: 'Skupina', w: 90 },
        { k: 'help', t: 'Nápověda', w: 120 },
      ], () => { d.inputs.forEach((i) => { if (i.type === 'select' && typeof i.opts === 'string') i.options = i.opts.split(';').map((s) => s.split('|').map((x) => x.trim())).filter((o) => o[0] !== ''); if (i.type === 'select' && !i.opts && i.options) i.opts = i.options.map((o) => o.join('|')).join('; '); if (i.type === 'table' && !i.source) i.source = 'profile:IPE'; }); paintDesign(); test(); },
      (n) => ({ type: 'number', id: 'x' + (n + 1), label: 'Nový vstup', unit: '', value: 0 }));
      d.inputs.forEach((i) => { if (i.type === 'select' && i.options && !i.opts) i.opts = i.options.map((o) => o.join('|')).join('; '); });
      const exprFields = (main) => [
        { k: 'id', t: 'Proměnná', w: 70 }, { k: 'label', t: 'Popisek', w: 150 }, { k: 'sym', t: 'Symbol', w: 60 }, { k: 'unit', t: 'Jedn.', w: 50 },
        { k: 'expr', t: 'Výraz', type: 'expr', w: 240 }, { k: 'digits', t: 'Des. míst', w: 40, type: 'num' },
        main ? { k: 'main', t: 'Hlavní', type: 'check' } : { k: 'show', t: 'Zobrazit', type: 'check' },
      ];
      listEditor($('#eVars', el), d.vars, exprFields(false), test, (n) => ({ id: 'v' + (n + 1), label: 'Mezivýpočet', expr: '' }));
      listEditor($('#eRes', el), d.results, exprFields(true), test, (n) => ({ id: 'r' + (n + 1), label: 'Výsledek', expr: '', main: false }));
      listEditor($('#eChk', el), d.checks, [
        { k: 'label', t: 'Popisek', w: 170 }, { k: 'kind', t: 'Typ', type: 'select', options: [['k', 'k ≥ kmin'], ['util', 'využití A/B'], ['bool', 'podmínka']] },
        { k: 'a', t: 'Výraz A', type: 'expr', w: 120 }, { k: 'b', t: 'Výraz B', type: 'expr', w: 120 }, { k: 'unit', t: 'Jedn.', w: 50 }, { k: 'warn', t: 'Práh', w: 50, type: 'num', ph: '0,85' },
      ], test, () => ({ label: 'Kontrola', kind: 'k', a: '', b: '' }));

      const paintDesign = () => {
        const sel = $('#dIn', el);
        const tabs = d.inputs.filter((i) => i.type === 'table');
        sel.innerHTML = '<option value="">— bez návrhu —</option>' + tabs.map((i) => `<option value="${esc(i.id)}"${d.design && d.design.input === i.id ? ' selected' : ''}>${esc(i.label || i.id)}</option>`).join('');
      };
      paintDesign();
      const setDesign = () => { const inp = $('#dIn', el).value; d.design = inp ? { input: inp, cond: $('#dCond', el).value.trim() || '1' } : null; markExpr($('#dCond', el)); test(); };
      $('#dIn', el).addEventListener('change', setDesign);
      $('#dCond', el).addEventListener('input', setDesign);

      const ta = $('#eSvg', el);
      ta.addEventListener('input', () => { d.svg = ta.value; test(); });
      $$('[data-blk]', el).forEach((b) => b.addEventListener('click', () => {
        const snip = '  ' + BLOCKS[Number(b.dataset.blk)][1]() + '\n';
        if (!ta.value.trim()) ta.value = '<svg viewBox="0 0 600 220">\n</svg>';
        const pos = ta.value.lastIndexOf('</svg>');
        const at = ta.selectionStart && ta.selectionStart < pos ? ta.selectionStart : pos;
        ta.value = ta.value.slice(0, at) + snip + ta.value.slice(at);
        d.svg = ta.value; test();
      }));
      $$('#tMode button', el).forEach((b) => b.addEventListener('click', () => { tmode = b.dataset.m; $$('#tMode button', el).forEach((x) => x.classList.toggle('on', x === b)); test(); }));

      const doSave = () => {
        if (!/^[a-z0-9][a-z0-9-]*$/.test(d.id)) { SK.admin.toast('ID smí obsahovat jen malá písmena bez diakritiky, číslice a pomlčky.', 'bad'); return false; }
        if (SK.calcs.some((c) => c.id === d.id && !c.custom) || doc.calculators.some((c, i) => c.id === d.id && i !== editIdx)) { SK.admin.toast('Výpočet s tímto ID již existuje.', 'bad'); return false; }
        if (!d.title) { SK.admin.toast('Vyplňte název výpočtu.', 'bad'); return false; }
        if ($('[data-b="cat"]', el).value === '__new') {
          const id = $('#ncId', el).value.trim(), title = $('#ncTitle', el).value.trim();
          if (!/^[a-z0-9-]+$/.test(id) || !title) { SK.admin.toast('Vyplňte ID (a–z, 0–9, -) a název nové kategorie.', 'bad'); return false; }
          if (!doc.categories.some((c) => c.id === id) && !SK.cats.some((c) => c.id === id)) doc.categories.push({ id, title, color: $('#ncColor', el).value, icon: d.icon || 'custom', desc: '' });
          d.cat = id;
        }
        const clean = clone(d);
        clean.inputs.forEach((i) => { delete i.opts; Object.keys(i).forEach((k) => { if (i[k] === '' && k !== 'value') delete i[k]; }); if (i.type === 'number') i.value = SK.num(i.value); });
        if (editIdx < 0) { doc.calculators.push(clean); editIdx = doc.calculators.length - 1; } else doc.calculators[editIdx] = clean;
        persist('Výpočet „' + d.title + '“ uložen');
        return true;
      };
      $('#bSave', el).addEventListener('click', doSave);
      $('#bOpen', el).addEventListener('click', () => { if (doSave()) SK.go('#/' + d.id); });
      $('#bBack', el).addEventListener('click', () => { edit = null; paintList(); });
      $('#bJson', el).addEventListener('click', () => {
        const md = SK.admin.modal('Definice výpočtu (JSON)', `<textarea id="jTxt" rows="22" style="width:100%;font-family:var(--mono);font-size:12px">${esc(JSON.stringify(d, null, 2))}</textarea>`,
          { wide: true, foot: '<button class="btn ghost" data-x>Zavřít</button><button class="btn primary" id="jApply">Použít upravený JSON</button>' });
        $('#jApply', md.el).addEventListener('click', () => {
          try { edit = JSON.parse($('#jTxt', md.el).value); md.close(); paintEditor(); } catch (e) { SK.admin.toast('Neplatný JSON: ' + e.message, 'bad'); }
        });
      });
      test();
    };

    if (edit) paintEditor(); else paintList();
  }, 40);
})();
