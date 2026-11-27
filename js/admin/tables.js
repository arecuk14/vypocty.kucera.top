/* ==========================================================================
   Admin – SPRÁVCE PROFILŮ A NORMALIZOVANÝCH TABULEK
   profiles.json  … hutní profily (řady s průřezovými charakteristikami)
   standards.json … obecné normalizované tabulky (šrouby, ložiska, pera…)
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => SK.esc(s === undefined || s === null ? '' : s);

  const SHAPES = [['I', 'I / H profil (h, b, t_w, t_f)'], ['U', 'U profil (h, b, t_w, t_f, y_s)'], ['L', 'Úhelník L (h, b, t, y_s, z_s)'], ['T', 'T profil (h, b, t_w, t_f, y_s)'],
    ['CHS', 'Kruhová trubka (D, t)'], ['RHS', 'Obdélníková trubka – jekl (h, b, t)'], ['FLAT', 'Pásovina / tyč (h, b)'], ['X', 'jiný tvar (jen tabulkové hodnoty)']];
  const PROFILE_COLS = {
    I: ['name|Označení|', 'h|h|mm', 'b|b|mm', 'tw|t_w|mm', 'tf|t_f|mm', 'r|r|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'Iz|I_z|cm⁴', 'Wz|W_oz|cm³', 'm|m|kg/m'],
    U: ['name|Označení|', 'h|h|mm', 'b|b|mm', 'tw|t_w|mm', 'tf|t_f|mm', 'r|r|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'Iz|I_z|cm⁴', 'Wz|W_oz|cm³', 'ys|y_s|cm', 'm|m|kg/m'],
    L: ['name|Označení|', 'h|a|mm', 'b|b|mm', 't|t|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'Iz|I_z|cm⁴', 'Wz|W_oz|cm³', 'ys|e_y|cm', 'zs|e_z|cm', 'm|m|kg/m'],
    T: ['name|Označení|', 'h|h|mm', 'b|b|mm', 'tw|t_w|mm', 'tf|t_f|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'Iz|I_z|cm⁴', 'Wz|W_oz|cm³', 'ys|e|cm', 'm|m|kg/m'],
    CHS: ['name|Označení|', 'D|D|mm', 't|t|mm', 'A|S|cm²', 'Iy|I|cm⁴', 'Wy|W_o|cm³', 'm|m|kg/m'],
    RHS: ['name|Označení|', 'h|h|mm', 'b|b|mm', 't|t|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'Iz|I_z|cm⁴', 'Wz|W_oz|cm³', 'm|m|kg/m'],
    FLAT: ['name|Označení|', 'h|h|mm', 'b|b|mm', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'm|m|kg/m'],
    X: ['name|Označení|', 'A|S|cm²', 'Iy|I_y|cm⁴', 'Wy|W_oy|cm³', 'm|m|kg/m'],
  };
  const colsFrom = (arr) => arr.map((s) => { const [k, t, u] = s.split('|'); return u ? { k, t, u } : { k, t }; });

  let selKind = 'profiles', selId = null;

  SK.admin.tab('tables', 'Profily a tabulky', (el) => {
    const docs = { profiles: SK.store.doc('profiles'), standards: SK.store.doc('standards') };
    docs.profiles.series = docs.profiles.series || [];
    docs.standards.tables = docs.standards.tables || [];
    const listOf = (k) => (k === 'profiles' ? docs.profiles.series : docs.standards.tables);
    const save = (k, msg) => { SK.store.save(k, docs[k]); SK.admin.toast((msg || 'Uloženo') + ' (lokálně). Exportujte ' + SK.store.KINDS[k].file.split('/').pop() + '.'); };

    el.innerHTML = `<div class="adm-split">
      <aside class="panel adm-side">
        <div class="adm-toolbar"><h2 class="p-t">Hutní profily</h2>${SK.admin.sourceBadge('profiles')}</div>
        <div id="lp" class="adm-list"></div>
        <button class="btn sm" data-new="profiles">+ Nová řada profilů</button>
        <div class="adm-toolbar" style="margin-top:16px"><h2 class="p-t">Normalizované tabulky</h2>${SK.admin.sourceBadge('standards')}</div>
        <div id="ls" class="adm-list"></div>
        <button class="btn sm" data-new="standards">+ Nová tabulka</button>
        <div class="adm-row" style="margin-top:14px"><button class="btn sm ghost" data-exp="profiles">⬇ profiles.json</button><button class="btn sm ghost" data-exp="standards">⬇ standards.json</button></div>
      </aside>
      <section class="panel adm-main" id="ted"></section></div>`;

    const paintLists = () => {
      ['profiles', 'standards'].forEach((k) => {
        const box = $(k === 'profiles' ? '#lp' : '#ls', el);
        const L = listOf(k);
        box.innerHTML = L.length ? L.map((t) => `<a href="#" data-sel="${k}|${esc(t.id)}" class="${selKind === k && selId === t.id ? 'on' : ''}"><b>${esc(t.id)}</b><small>${esc(t.name || '')} · ${(t.rows || []).length} řádků</small></a>`).join('') : '<p class="muted small-p">Zatím žádná položka.</p>';
      });
      $$('[data-sel]', el).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); [selKind, selId] = a.dataset.sel.split('|'); paintLists(); paintEditor(); }));
    };

    const paintEditor = () => {
      const box = $('#ted', el);
      const L = listOf(selKind);
      const t = L.find((x) => x.id === selId);
      if (!t) { box.innerHTML = '<div class="empty">Vyberte řadu profilů nebo tabulku vlevo, nebo vytvořte novou.</div>'; return; }
      const isP = selKind === 'profiles';
      t.cols = t.cols || [{ k: 'name', t: 'Označení' }];
      t.rows = t.rows || [];
      box.innerHTML = `
        <div class="adm-toolbar"><h2 class="p-t">${isP ? 'Řada profilů' : 'Tabulka'} ${esc(t.id)}</h2>
          <button class="btn primary" id="tSave">💾 Uložit</button><button class="btn ghost danger" id="tDel">🗑 Smazat ${isP ? 'řadu' : 'tabulku'}</button></div>
        <form class="adm-form two" onsubmit="return false">
          <label class="f-row"><span class="f-l">ID (zkratka)</span><span class="f-c"><input data-m="id" value="${esc(t.id)}"></span><span></span></label>
          <label class="f-row"><span class="f-l">Název</span><span class="f-c"><input data-m="name" value="${esc(t.name)}"></span><span></span></label>
          <label class="f-row"><span class="f-l">Skupina</span><span class="f-c"><input data-m="group" value="${esc(t.group)}" placeholder="např. Spojovací materiál"></span><span></span></label>
          <label class="f-row"><span class="f-l">Podskupina</span><span class="f-c"><input data-m="sub" value="${esc(t.sub)}" placeholder="např. Šrouby"></span><span></span></label>
          <label class="f-row"><span class="f-l">Norma (EN/ISO/DIN)</span><span class="f-c"><input data-m="norm" value="${esc(t.norm)}" placeholder="např. ISO 4014"></span><span></span></label>
          <label class="f-row"><span class="f-l">Třídicí znak ČSN</span><span class="f-c"><input data-m="csn" value="${esc(t.csn)}" placeholder="např. 02 1101"></span><span></span></label>
          ${isP ? `<label class="f-row"><span class="f-l">Tvar průřezu</span><span class="f-c"><select data-m="shape">${SHAPES.map((s) => `<option value="${s[0]}"${t.shape === s[0] ? ' selected' : ''}>${s[1]}</option>`).join('')}</select></span><span></span></label>` : ''}
          <label class="f-row"><span class="f-l">Klíčová slova</span><span class="f-c"><input data-m="keywords" value="${esc(t.keywords)}"></span><span></span></label>
          <label class="f-row f-wide"><span class="f-l">Doporučené použití / poznámka</span><span class="f-c"><textarea data-m="use" rows="2">${esc(t.use)}</textarea></span><span></span></label>
        </form>
        <h3 class="o-t">Sloupce</h3>
        <div class="adm-cols" id="tCols"></div>
        <div class="adm-row"><button class="btn sm" id="cAdd">+ Sloupec</button>${isP ? '<button class="btn sm ghost" id="cStd">Nastavit sloupce podle tvaru</button>' : ''}
          <span class="muted small-p">${isP ? 'Jednotky cm, cm², cm³, cm⁴ se při výpočtech automaticky převádí na mm. Pro výpočty jsou nutné sloupce A, Iy, Wy (případně Iz, Wz).' : 'První sloupec slouží jako označení řádku (výběr ve výpočtech).'}</span></div>
        <h3 class="o-t">Řádky (${t.rows.length})</h3>
        <div class="tbl-wrap adm-grid-wrap"><table class="tbl adm-cells" id="tRows"></table></div>
        <div class="adm-row"><button class="btn sm" id="rAdd">+ Řádek</button><button class="btn sm ghost" id="rPaste">📋 Vložit z Excelu / CSV</button><button class="btn sm ghost" id="rCsv">⬇ CSV</button></div>`;

      const paintCols = () => {
        $('#tCols', box).innerHTML = t.cols.map((c, i) => `<div class="adm-col"><input data-ck="${i}" value="${esc(c.k)}" title="klíč (proměnná ve výrazech)" placeholder="klíč"><input data-ct="${i}" value="${esc(c.t)}" placeholder="záhlaví"><input data-cu="${i}" value="${esc(c.u || '')}" placeholder="jedn."><button class="btn sm ghost" data-cl="${i}" title="doleva">←</button><button class="btn sm ghost danger" data-cx="${i}" title="odebrat">✕</button></div>`).join('');
        $$('[data-ck],[data-ct],[data-cu]', box).forEach((inp) => inp.addEventListener('change', () => {
          const i = Number(inp.dataset.ck ?? inp.dataset.ct ?? inp.dataset.cu);
          const c = t.cols[i];
          if (inp.dataset.ck !== undefined) {
            const old = c.k, nw = inp.value.trim().replace(/\s+/g, '_');
            if (nw && nw !== old) { t.rows.forEach((r) => { r[nw] = r[old]; delete r[old]; }); c.k = nw; }
          } else if (inp.dataset.ct !== undefined) c.t = inp.value; else { if (inp.value) c.u = inp.value; else delete c.u; }
          paintRows();
        }));
        $$('[data-cx]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.cx); if (i === 0) return; t.cols.splice(i, 1); paintCols(); paintRows(); }));
        $$('[data-cl]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.cl); if (i < 2) return; [t.cols[i - 1], t.cols[i]] = [t.cols[i], t.cols[i - 1]]; paintCols(); paintRows(); }));
      };
      const paintRows = () => {
        $('#tRows', box).innerHTML = `<thead><tr>${t.cols.map((c) => `<th>${esc(c.t)}${c.u ? ' [' + esc(c.u) + ']' : ''}</th>`).join('')}<th></th></tr></thead><tbody>` +
          t.rows.map((r, i) => `<tr>${t.cols.map((c) => `<td><input data-r="${i}" data-k="${esc(c.k)}" value="${esc(r[c.k] === undefined || r[c.k] === null ? '' : r[c.k])}"></td>`).join('')}` +
            `<td class="adm-actions"><button class="btn sm ghost" data-rd="${i}" title="duplikovat">⧉</button><button class="btn sm ghost danger" data-rx="${i}" title="smazat">✕</button></td></tr>`).join('') + '</tbody>';
        $$('[data-r]', box).forEach((inp) => inp.addEventListener('change', () => {
          const r = t.rows[Number(inp.dataset.r)], k = inp.dataset.k, v = inp.value.trim();
          const num = SK.num(v);
          r[k] = k === t.cols[0].k || v === '' || !isFinite(num) ? v : num;
        }));
        $$('[data-rx]', box).forEach((b) => b.addEventListener('click', () => { t.rows.splice(Number(b.dataset.rx), 1); paintRows(); }));
        $$('[data-rd]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.rd); t.rows.splice(i + 1, 0, JSON.parse(JSON.stringify(t.rows[i]))); paintRows(); }));
      };
      paintCols(); paintRows();

      $$('[data-m]', box).forEach((inp) => inp.addEventListener('change', () => {
        const k = inp.dataset.m;
        if (k === 'id') {
          const nw = inp.value.trim();
          if (!nw || L.some((x) => x !== t && x.id === nw)) { SK.admin.toast('ID musí být jedinečné a neprázdné.', 'bad'); inp.value = t.id; return; }
          t.id = nw; selId = nw; paintLists();
        } else t[k] = inp.value;
      }));
      $('#cAdd', box).addEventListener('click', () => { t.cols.push({ k: 'c' + t.cols.length, t: 'Nový sloupec' }); paintCols(); paintRows(); });
      const cStd = $('#cStd', box);
      if (cStd) cStd.addEventListener('click', () => { if (!SK.admin.confirm('Nahradit definici sloupců standardní sadou pro tvar ' + t.shape + '? Hodnoty se stejnými klíči zůstanou.')) return; t.cols = colsFrom(PROFILE_COLS[t.shape || 'X']); paintCols(); paintRows(); });
      $('#rAdd', box).addEventListener('click', () => { const r = {}; t.cols.forEach((c) => { r[c.k] = ''; }); t.rows.push(r); paintRows(); });
      $('#rCsv', box).addEventListener('click', () => {
        const lines = [t.cols.map((c) => c.t + (c.u ? ' [' + c.u + ']' : '')).join(';'), ...t.rows.map((r) => t.cols.map((c) => String(r[c.k] ?? '').replace('.', ',')).join(';'))];
        SK.store.download(t.id + '.csv', '﻿' + lines.join('\r\n'), 'text/csv');
      });
      $('#rPaste', box).addEventListener('click', () => {
        const md = SK.admin.modal('Vložit řádky z Excelu / CSV', `<p>Vložte buňky zkopírované z Excelu (oddělené tabulátorem) nebo CSV se středníkem. Pořadí sloupců: <b>${t.cols.map((c) => esc(c.t)).join(' · ')}</b></p>
          <textarea id="pasteTxt" rows="12" style="width:100%;font-family:var(--mono)"></textarea><label class="f-chk"><input type="checkbox" id="pasteHead"> první řádek je záhlaví (přeskočit)</label><label class="f-chk"><input type="checkbox" id="pasteRepl"> nahradit stávající řádky</label>`,
        { wide: true, foot: '<button class="btn ghost" data-x>Zrušit</button><button class="btn primary" id="pasteGo">Vložit</button>' });
        $('#pasteGo', md.el).addEventListener('click', () => {
          const rows = $('#pasteTxt', md.el).value.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(l.includes('\t') ? '\t' : ';'));
          if ($('#pasteHead', md.el).checked) rows.shift();
          const parsed = rows.map((cells) => {
            const r = {};
            t.cols.forEach((c, i) => { const v = (cells[i] || '').trim(); const num = SK.num(v); r[c.k] = i === 0 || v === '' || !isFinite(num) ? v : num; });
            return r;
          });
          if ($('#pasteRepl', md.el).checked) t.rows = parsed; else t.rows.push(...parsed);
          md.close(); paintEditor();
          SK.admin.toast('Vloženo ' + parsed.length + ' řádků – nezapomeňte uložit.');
        });
      });
      $('#tSave', box).addEventListener('click', () => {
        if (isP && !t.cols.some((c) => c.k === 'A') ) { SK.admin.toast('Řada profilů musí mít sloupec A (plocha průřezu).', 'bad'); return; }
        save(selKind, (isP ? 'Řada ' : 'Tabulka ') + t.id + ' uložena');
        paintLists();
      });
      $('#tDel', box).addEventListener('click', () => {
        if (!SK.admin.confirm('Smazat ' + t.id + ' včetně všech řádků?')) return;
        docs[selKind].removed = [...new Set([...(docs[selKind].removed || []), t.id])];
        L.splice(L.indexOf(t), 1); selId = null;
        save(selKind, 'Smazáno'); paintLists(); paintEditor();
      });
    };

    $$('[data-new]', el).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.new, L = listOf(k);
      let id = k === 'profiles' ? 'NOVA' : 'nova-tabulka', i = 1;
      while (L.some((x) => x.id === id + (i > 1 ? i : ''))) i++;
      id += i > 1 ? i : '';
      L.push(k === 'profiles'
        ? { id, name: 'Nová řada profilů', group: 'Hutní profily', sub: '', norm: '', csn: '', shape: 'I', cols: colsFrom(PROFILE_COLS.I), rows: [] }
        : { id, name: 'Nová tabulka', group: 'Vlastní tabulky', sub: '', norm: '', csn: '', cols: [{ k: 'name', t: 'Označení' }, { k: 'd', t: 'd', u: 'mm' }], rows: [] });
      docs[k].removed = (docs[k].removed || []).filter((x) => x !== id);
      selKind = k; selId = id; paintLists(); paintEditor();
    }));
    $$('[data-exp]', el).forEach((b) => b.addEventListener('click', () => SK.store.exportKind(b.dataset.exp)));
    paintLists(); paintEditor();
  }, 30);
})();
