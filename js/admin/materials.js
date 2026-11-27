/* ==========================================================================
   Admin – SPRÁVCE MATERIÁLŮ
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => SK.esc(s === undefined || s === null ? '' : s);
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const CATS = ['Konstrukční ocel', 'Ocel k zušlechťování', 'Ocel k cementování', 'Nástrojová ocel', 'Korozivzdorná ocel', 'Pružinová ocel',
    'Litina', 'Tvárná litina', 'Hliníková slitina', 'Měděná slitina', 'Technický plast', 'Ostatní'];
  /* [klíč, popisek, jednotka, typ, nápověda] */
  const FIELDS = [
    ['__', 'Identifikace'],
    ['key', 'Kód (jedinečný)', '', 'text', 'Interní identifikátor bez mezer, např. S355J2'],
    ['name', 'Název', '', 'text'],
    ['cat', 'Kategorie', '', 'cat'],
    ['csn', 'Norma / číslo ČSN', '', 'text', 'např. 11 523'],
    ['en', 'Číslo EN (W.Nr.)', '', 'text', 'např. 1.0577'],
    ['din', 'Označení DIN', '', 'text', 'např. St 52-3'],
    ['__', 'Pevnostní vlastnosti'],
    ['Rm', 'Mez pevnosti R_m', 'MPa', 'num'],
    ['Re', 'Mez kluzu R_e (prázdné = křehký)', 'MPa', 'num'],
    ['Rmd', 'Pevnost v tlaku R_md (křehké)', 'MPa', 'num'],
    ['tauB', 'Pevnost ve smyku τ_B (křehké)', 'MPa', 'num'],
    ['sigC', 'Mez únavy v ohybu σ_Co', 'MPa', 'num'],
    ['A5', 'Tažnost A₅', '%', 'num'],
    ['HB', 'Tvrdost HB', '', 'num'],
    ['HRC', 'Tvrdost HRC', '', 'num'],
    ['__', 'Fyzikální vlastnosti'],
    ['E', 'Modul pružnosti E', 'MPa', 'num'],
    ['G', 'Modul pružnosti ve smyku G', 'MPa', 'num'],
    ['nu', 'Poissonovo číslo μ', '–', 'num'],
    ['rho', 'Hustota ρ', 'kg/m³', 'num'],
    ['alpha', 'Součinitel tepelné roztažnosti α', '10⁻⁶/K', 'num'],
    ['__', 'Dovolená napětí – statické zatížení (prázdné = automaticky)'],
    ['allow.t', 'Tah σ_Dt', 'MPa', 'num'],
    ['allow.c', 'Tlak σ_Dd', 'MPa', 'num'],
    ['allow.o', 'Ohyb σ_Do', 'MPa', 'num'],
    ['allow.k', 'Krut τ_Dk', 'MPa', 'num'],
    ['allow.s', 'Střih τ_Ds', 'MPa', 'num'],
    ['pD', 'Otlačení p_D', 'MPa', 'num'],
    ['__', 'Ozubení'],
    ['sHlim', 'Mez únavy v dotyku σ_Hlim', 'MPa', 'num'],
    ['sFlim', 'Mez únavy v ohybu zubu σ_Flim', 'MPa', 'num'],
    ['__', 'Poznámka'],
    ['note', 'Uživatelská poznámka', '', 'area'],
  ];
  const get = (o, k) => k.split('.').reduce((a, p) => (a ? a[p] : undefined), o);
  const set = (o, k, v) => { const p = k.split('.'); let t = o; while (p.length > 1) { const q = p.shift(); t[q] = t[q] || {}; t = t[q]; } t[p[0]] = v; };

  function editor(m, isNew, onSave) {
    const auto = SK.normMaterial(Object.assign({}, m, { allow: {} }));
    const rows = FIELDS.map(([k, l, u, t, help]) => {
      if (k === '__') return `<div class="f-sec">${l}</div>`;
      let v = get(m, k);
      if ((v === undefined || v === null) && ['E', 'G', 'nu', 'rho', 'alpha'].includes(k)) v = auto[k];
      const ph = k.startsWith('allow.') ? 'auto ' + auto.allow[k.slice(6)] : k === 'pD' && !m.pD ? 'auto' : '';
      let ctl;
      if (t === 'cat') ctl = `<input list="matCats" data-k="${k}" value="${esc(v)}"><datalist id="matCats">${CATS.map((c) => `<option value="${c}">`).join('')}</datalist>`;
      else if (t === 'area') ctl = `<textarea data-k="${k}" rows="3">${esc(v)}</textarea>`;
      else ctl = `<input data-k="${k}" type="text" ${t === 'num' ? 'inputmode="decimal"' : ''} value="${esc(v === null || v === undefined ? '' : String(v).replace('.', t === 'num' ? ',' : '.'))}" placeholder="${ph}">`;
      return `<label class="f-row${t === 'area' ? ' f-wide' : ''}"${help ? ` title="${esc(help)}"` : ''}><span class="f-l">${l}</span><span class="f-c">${ctl}</span><span class="f-u">${u || ''}</span></label>`;
    }).join('');
    const md = SK.admin.modal(isNew ? 'Nový materiál' : 'Úprava materiálu ' + esc(m.name), `<form class="adm-form two" onsubmit="return false">${rows}</form><p class="pin-msg" data-err></p>`,
      { wide: true, foot: '<button class="btn ghost" data-x>Zrušit</button><button class="btn primary" data-save>💾 Uložit materiál</button>' });
    md.el.querySelector('[data-save]').addEventListener('click', () => {
      const o = {};
      let err = '';
      $$('[data-k]', md.el).forEach((inp) => {
        const k = inp.dataset.k, f = FIELDS.find((x) => x[0] === k);
        let v = inp.value.trim();
        if (f[3] === 'num') {
          if (v === '') v = null;
          else { v = SK.num(v); if (!isFinite(v)) err = 'Neplatné číslo v poli „' + f[1] + '“.'; }
          if (v === null && k.startsWith('allow.')) return;
        }
        set(o, k, v);
      });
      if (!o.key || /\s/.test(o.key)) err = 'Kód materiálu je povinný a nesmí obsahovat mezery.';
      if (!o.name) err = err || 'Vyplňte název materiálu.';
      if (!(o.Rm > 0)) err = err || 'Mez pevnosti R_m musí být kladná.';
      if (o.Re !== null && o.Re > o.Rm) err = err || 'Mez kluzu nemůže být větší než mez pevnosti.';
      if (err) { md.el.querySelector('[data-err]').textContent = err; return; }
      if (o.Re === null) o.brittle = true;
      Object.keys(o).forEach((k) => { if (o[k] === null || o[k] === '') delete o[k]; });
      if (o.Re === undefined) o.Re = null;
      if (onSave(o) !== false) md.close();
      else md.el.querySelector('[data-err]').textContent = 'Materiál s tímto kódem již existuje.';
    });
  }

  SK.admin.tab('materials', 'Materiály', (el) => {
    const doc = SK.store.doc('materials');
    const list = doc.materials || (doc.materials = []);
    const unremove = (k) => { doc.removed = (doc.removed || []).filter((x) => x !== k); };
    const save = () => { SK.store.save('materials', doc); paint(); SK.admin.toast('Materiály uloženy (lokálně). Nezapomeňte exportovat JSON.'); };
    el.innerHTML = `<section class="panel">
      <div class="adm-toolbar"><h2 class="p-t">Databáze materiálů</h2>${SK.admin.sourceBadge('materials')}
        <input type="search" id="mq" placeholder="Hledat (název, ČSN, EN, poznámka)…"><select id="mc"><option value="">všechny kategorie</option>${CATS.map((c) => `<option>${c}</option>`).join('')}</select>
        <button class="btn primary" id="mAdd">+ Nový materiál</button><button class="btn" id="mExp">⬇ materials.json</button></div>
      <div class="tbl-wrap"><table class="tbl adm-tbl"><thead><tr><th>Kód</th><th>Název</th><th>Kategorie</th><th>ČSN</th><th>EN</th><th>R<sub>m</sub></th><th>R<sub>e</sub></th><th>E</th><th>ρ</th><th></th></tr></thead><tbody id="mBody"></tbody></table></div></section>`;
    const paint = () => {
      const q = norm($('#mq', el).value), c = $('#mc', el).value;
      $('#mBody', el).innerHTML = list.map((m, i) => ({ m, i }))
        .filter(({ m }) => (!c || (m.cat || '') === c) && (!q || norm([m.key, m.name, m.csn, m.en, m.din, m.note, m.cat].join(' ')).includes(q)))
        .map(({ m, i }) => `<tr><td><code>${esc(m.key)}</code></td><td>${esc(m.name)}${m.note ? ' <span title="' + esc(m.note) + '">📝</span>' : ''}</td><td>${esc(m.cat || '')}</td><td>${esc(m.csn || '')}</td><td>${esc(m.en || '')}</td>` +
          `<td class="num">${m.Rm ?? ''}</td><td class="num">${m.Re ?? '—'}</td><td class="num">${SK.n(m.E || 210000)}</td><td class="num">${m.rho || 7850}</td>` +
          `<td class="adm-actions"><button class="btn sm" data-e="${i}">Upravit</button><button class="btn sm ghost" data-d="${i}" title="Duplikovat">⧉</button><button class="btn sm ghost danger" data-r="${i}" title="Smazat">🗑</button></td></tr>`).join('') ||
        '<tr><td colspan="10" class="muted">Žádný materiál neodpovídá filtru.</td></tr>';
      $$('[data-e]', el).forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.e);
        editor(list[i], false, (o) => { if (o.key !== list[i].key && list.some((x) => x.key === o.key)) return false; list[i] = o; unremove(o.key); save(); return true; });
      }));
      $$('[data-d]', el).forEach((b) => b.addEventListener('click', () => {
        const m = JSON.parse(JSON.stringify(list[Number(b.dataset.d)]));
        m.key += '-kopie'; m.name += ' (kopie)';
        editor(m, true, (o) => { if (list.some((x) => x.key === o.key)) return false; unremove(o.key); list.push(o); save(); return true; });
      }));
      $$('[data-r]', el).forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.r);
        if (list.length <= 1) { SK.admin.toast('Databáze musí obsahovat alespoň jeden materiál.', 'bad'); return; }
        if (!SK.admin.confirm('Smazat materiál ' + list[i].name + '?')) return;
        doc.removed = [...new Set([...(doc.removed || []), list[i].key])];
        list.splice(i, 1); save();
      }));
    };
    $('#mq', el).addEventListener('input', paint);
    $('#mc', el).addEventListener('change', paint);
    $('#mAdd', el).addEventListener('click', () => editor({ cat: 'Konstrukční ocel', E: 210000, G: 81000, nu: 0.3, rho: 7850, alpha: 12 }, true,
      (o) => { if (list.some((x) => x.key === o.key)) return false; unremove(o.key); list.push(o); save(); return true; }));
    $('#mExp', el).addEventListener('click', () => SK.store.exportKind('materials'));
    paint();
  }, 20);
})();
