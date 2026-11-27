/* ==========================================================================
   Strojařské výpočty – APLIKACE
   Rozcestník s dlaždicemi, kategorie, vyhledávání, oblíbené/poslední,
   pracovní plocha kalkulačky, napojení na výpočtovou zprávu a Admin.
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const ls = SK.ls;
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const strip = (s) => String(s).replace(/<\/?[a-zA-Z][^>]*>/g, '');
  const STATUS = { ok: 'Vyhovuje', warn: 'Na hraně', bad: 'Nevyhovuje' };
  const plural = (k, a, b, c) => (k === 1 ? a : k >= 2 && k <= 4 ? b : c);
  const catOf = (id) => SK.cats.find((c) => c.id === id) || { id, title: id, color: '#868e96', icon: 'custom' };
  const calcsIn = (cat) => SK.calcs.filter((c) => c.cat === cat);
  const visibleCats = () => SK.cats.filter((c) => calcsIn(c.id).length || c.id === 'vlastni' || (SK.catPages && SK.catPages[c.id]));

  /* ---------------- motiv ---------------- */
  function initTheme() {
    const t = ls.get('sk:theme');
    if (t) document.documentElement.dataset.theme = t;
    $('#themeBtn').addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      ls.set('sk:theme', next);
    });
  }

  /* ---------------- vyhledávání ---------------- */
  SK.searchProviders = SK.searchProviders || [];
  function searchAll(q) {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hit = (txt) => { const t = norm(txt); return words.every((w) => t.includes(w)); };
    const out = SK.calcs.filter((c) => hit([c.title, strip(c.sub || ''), c.keys || '', c.norm || '', catOf(c.cat).title].join(' ')))
      .map((c) => ({ href: '#/' + c.id, title: c.title, sub: strip(c.sub || ''), icon: c.icon || catOf(c.cat).icon, color: catOf(c.cat).color, kind: 'Výpočet' }));
    SK.searchProviders.forEach((p) => { try { out.push(...p(words, hit)); } catch (e) { console.error(e); } });
    return out.slice(0, 40);
  }

  /* ---------------- navigace ---------------- */
  function buildNav() {
    const nav = $('#nav');
    let h = `<a href="#/" class="nav-home" data-id=""><span class="nav-ico">${SK.icon('table')}</span><span>Přehled výpočtů</span></a>`;
    visibleCats().forEach((cat) => {
      const items = calcsIn(cat.id);
      h += `<div class="nav-cat" data-cat="${cat.id}" style="--c:${cat.color}"><a class="nav-cat-t" href="#/k/${cat.id}" data-cat-link="${cat.id}"><span class="nav-dot"></span>${cat.title}</a>`;
      items.forEach((c) => {
        const key = norm([c.title, strip(c.sub || ''), c.keys, c.norm, cat.title].join(' '));
        h += `<a href="#/${c.id}" data-id="${c.id}" data-key="${key}"><span class="nav-tt">${c.title}</span></a>`;
      });
      (SK.navExtra && SK.navExtra[cat.id] || []).forEach((x) => { h += `<a href="${x.href}" data-id="${x.id}" data-key="${norm(x.title)}"><span class="nav-tt">${x.title}</span></a>`; });
      h += '</div>';
    });
    nav.innerHTML = h;
    filterNav();
  }
  function filterNav() {
    const q = $('#search');
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    $$('#nav a[data-key]').forEach((a) => a.classList.toggle('hidden', !words.every((w) => a.dataset.key.includes(w))));
    $$('#nav .nav-cat').forEach((c) => c.classList.toggle('hidden', words.length > 0 && !$$('a[data-key]:not(.hidden)', c).length));
  }
  function initSearch() {
    const q = $('#search');
    q.addEventListener('input', filterNav);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const a = $('#nav a[data-key]:not(.hidden)'); if (a) { location.hash = a.getAttribute('href'); q.blur(); } }
      if (e.key === 'Escape') { q.value = ''; filterNav(); q.blur(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/input|select|textarea/i.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) {
        e.preventDefault();
        const hs = $('#heroSearch');
        (hs || q).focus();
      }
    });
    $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    $('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
  }

  /* ---------------- router ---------------- */
  SK.routes = SK.routes || {};
  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    const [head, ...rest] = hash.split('/');
    document.body.classList.remove('nav-open');
    $$('#nav a').forEach((a) => a.classList.toggle('active', (a.dataset.id !== undefined && a.dataset.id === hash) || a.dataset.catLink === rest[0] && head === 'k'));
    cur = null;
    const c = SK.get(decodeURIComponent(head));
    if (!head) renderHome();
    else if (head === 'k') renderCategory(rest[0]);
    else if (SK.routes[head]) SK.routes[head]($('#view'), rest.map(decodeURIComponent));
    else if (c) renderCalc(c);
    else renderHome();
    window.scrollTo(0, 0);
  }
  SK.go = (h) => { if (location.hash === h) route(); else location.hash = h; };

  /* ---------------- dlaždice ---------------- */
  const favBtn = (id) => `<button class="star${SK.fav.has(id) ? ' on' : ''}" data-fav="${id}" title="Oblíbené" aria-label="Přidat do oblíbených">★</button>`;
  function calcTile(c, small) {
    const cat = catOf(c.cat);
    return `<div class="tile calc${small ? ' sm' : ''}" style="--c:${cat.color}"><a class="tile-link" href="#/${c.id}">` +
      `<div class="tile-ico">${SK.icon(c.icon || cat.icon)}</div><div class="tile-body"><h4>${c.title}</h4>${small ? `<small>${cat.title}</small>` : `<p>${c.sub || ''}</p>`}` +
      `${c.norm && !small ? `<span class="tile-norm">${SK.esc(c.norm)}</span>` : ''}</div></a>${favBtn(c.id)}</div>`;
  }
  function bindFav(root) {
    $$('[data-fav]', root).forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const on = SK.fav.toggle(b.dataset.fav);
      $$(`[data-fav="${b.dataset.fav}"]`).forEach((x) => x.classList.toggle('on', on));
      if (!cur && !location.hash.replace(/^#\/?/, '')) renderFavRecent();
    }));
  }

  function renderHome() {
    document.title = 'Strojařské výpočty | vypocty.kucera.top';
    const cats = visibleCats();
    const tiles = cats.map((cat) => {
      const items = calcsIn(cat.id);
      const extra = (SK.navExtra && SK.navExtra[cat.id]) || [];
      const info = SK.catInfo && SK.catInfo[cat.id] ? SK.catInfo[cat.id]() : null;
      const cnt = items.length + extra.length;
      const subs = info ? info.subs.slice(0, 5) : [...items.map((c) => c.title), ...extra.map((x) => x.title)].slice(0, 5);
      return `<a class="tile cat" href="#/k/${cat.id}" style="--c:${cat.color}"><div class="tile-ico lg">${SK.icon(cat.icon)}</div>` +
        `<div class="tile-body"><h3>${cat.title}</h3><p>${cat.desc || ''}</p>` +
        (subs.length ? `<ul class="tile-sub">${subs.map((s) => `<li>${s}</li>`).join('')}${cnt > 5 ? '<li>…</li>' : ''}</ul>` : '') +
        `</div><span class="tile-count">${info ? info.count : cnt ? cnt + ' ' + plural(cnt, 'modul', 'moduly', 'modulů') : 'vytvořte v Adminu'}</span></a>`;
    }).join('');
    $('#view').innerHTML = `
      <section class="hub-hero">
        <div class="hub-hero-txt">
          <h1>Strojírenský výpočetní portál</h1>
          <p>Výpočty strojních součástí, databanka normalizovaných tabulek ČSN / EN / ISO / DIN, tolerance ISO 286 a převody jednotek.
          Režim Návrh / Kontrola, živé náčrtky, semafor bezpečnosti a vícejazyčná výpočtová zpráva.</p>
        </div>
        <div class="hub-search">
          <input id="heroSearch" type="search" autocomplete="off" placeholder="Hledat výpočet, normu, tabulku…  (např. pero, DIN 6885, svar, H7)" aria-label="Hledat">
          <div class="hub-results hidden" id="heroResults"></div>
        </div>
      </section>
      <div id="favRecent"></div>
      <h2 class="hub-h">Oblasti výpočtů</h2>
      <div class="tile-grid cats">${tiles}</div>
      <p class="home-note">Výpočty jsou orientační pomůckou pro konstruktéry. Závazné hodnoty ověřte v platných normách a katalozích výrobců.
      Klávesou <kbd>/</kbd> otevřete vyhledávání.${SK.store.jsonOk ? '' : ' <b>Poznámka:</b> aplikace běží ze souboru (file://) – načtena vestavěná záložní data; publikovaná data z <code>data/*.json</code> se načtou na webu nebo přes lokální server.'}</p>`;
    renderFavRecent();
    const inp = $('#heroSearch'), box = $('#heroResults');
    let sel = -1;
    const show = () => {
      const res = searchAll(inp.value);
      sel = -1;
      if (!inp.value.trim()) { box.classList.add('hidden'); return; }
      box.innerHTML = res.length ? res.map((r, i) => `<a href="${r.href}" data-i="${i}" style="--c:${r.color || '#868e96'}"><span class="hr-ico">${SK.icon(r.icon || 'table')}</span><span class="hr-t"><b>${r.title}</b><small>${r.kind}${r.sub ? ' · ' + r.sub : ''}</small></span></a>`).join('')
        : '<div class="hr-none">Nic nenalezeno.</div>';
      box.classList.remove('hidden');
    };
    inp.addEventListener('input', show);
    inp.addEventListener('keydown', (e) => {
      const items = $$('a', box);
      if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); e.preventDefault(); }
      else if (e.key === 'Enter') { const a = items[Math.max(sel, 0)]; if (a) location.hash = a.getAttribute('href'); return; }
      else if (e.key === 'Escape') { inp.value = ''; show(); return; }
      items.forEach((a, i) => a.classList.toggle('sel', i === sel));
    });
  }
  function renderFavRecent() {
    const el = $('#favRecent');
    if (!el) return;
    const fav = SK.fav.list().map(SK.get).filter(Boolean);
    const rec = SK.recent.list().map(SK.get).filter(Boolean).slice(0, 8);
    let h = '';
    h += `<div class="hub-row"><h2 class="hub-h">★ Oblíbené výpočty</h2>${fav.length ? `<div class="tile-grid small">${fav.map((c) => calcTile(c, true)).join('')}</div>` : '<p class="muted small-p">Zatím nic – výpočet připnete hvězdičkou ★ v jeho dlaždici nebo záhlaví.</p>'}</div>`;
    if (rec.length) h += `<div class="hub-row"><h2 class="hub-h">🕘 Naposledy použité <button class="link-btn" id="clrRecent">vymazat</button></h2><div class="tile-grid small">${rec.map((c) => calcTile(c, true)).join('')}</div></div>`;
    el.innerHTML = h;
    bindFav(el);
    const clr = $('#clrRecent');
    if (clr) clr.addEventListener('click', () => { SK.recent.clear(); renderFavRecent(); });
  }

  function renderCategory(id) {
    const cat = catOf(id);
    if (SK.catPages && SK.catPages[id]) { SK.catPages[id]($('#view'), cat); return; }
    const items = calcsIn(id);
    const extra = (SK.navExtra && SK.navExtra[id]) || [];
    document.title = cat.title + ' | Strojařské výpočty';
    let body = items.map((c) => calcTile(c)).join('') + extra.map((x) => `<div class="tile calc" style="--c:${cat.color}"><a class="tile-link" href="${x.href}"><div class="tile-ico">${SK.icon(x.icon || cat.icon)}</div><div class="tile-body"><h4>${x.title}</h4><p>${x.sub || ''}</p></div></a></div>`).join('');
    if (!body) body = `<div class="empty">V této oblasti zatím nejsou žádné výpočty.${id === 'vlastni' ? ' Vytvořte vlastní výpočet v <a href="#/admin/builder">Admin → Tvůrce výpočtů</a>.' : ''}</div>`;
    $('#view').innerHTML = `
      <div class="cat-head" style="--c:${cat.color}">
        <a href="#/" class="crumb">← Přehled výpočtů</a>
        <div class="cat-title"><div class="tile-ico lg">${SK.icon(cat.icon)}</div><div><h1>${cat.title}</h1><p class="sub">${cat.desc || ''}</p></div></div>
      </div>
      <div class="tile-grid calcs">${body}</div>`;
    bindFav($('#view'));
  }

  /* ---------------- kalkulačka ---------------- */
  let cur = null;
  let pending = 0;
  const allDefs = (c) => c.inputs.filter((d) => d.id);
  const optionsOf = (d, v) => (typeof d.options === 'function' ? d.options(v) : d.options) || [];

  function renderCalc(c) {
    const saved = ls.get('sk:v:' + c.id) || {};
    const raw = {};
    allDefs(c).forEach((d) => { raw[d.id] = saved[d.id] !== undefined ? saved[d.id] : d.value; });
    raw._mode = saved._mode && c.modes && c.modes.some((m) => m[0] === saved._mode) ? saved._mode : c.modes ? c.modes[0][0] : '';
    cur = { c, raw };
    SK.recent.push(c.id);
    const cat = catOf(c.cat);
    document.title = c.title + ' | Strojařské výpočty';
    $$('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.id === c.id));
    const modes = c.modes ? `<div class="seg" role="tablist">${c.modes.map((m) => `<button data-mode="${m[0]}" role="tab">${m[1]}</button>`).join('')}</div>` : '';
    $('#view').innerHTML = `
      <div class="calc" style="--c:${cat.color}">
        <div class="calc-head">
          <div class="ch-left">
            <a class="crumb" href="#/k/${cat.id}">← ${cat.title}</a>
            <div class="ch-title"><div class="tile-ico">${SK.icon(c.icon || cat.icon)}</div><h1>${c.title}</h1>${favBtn(c.id)}</div>
            ${c.sub ? `<p class="sub">${c.sub}</p>` : ''}${c.norm ? `<span class="tile-norm">${SK.esc(c.norm)}</span>` : ''}
          </div>
          <div class="head-act">
            ${modes}
            <button class="btn ghost" id="resetBtn" title="Obnovit výchozí hodnoty">↺ Výchozí</button>
            <button class="btn" id="repBtn" title="Výpočtová zpráva – jazyk, rozsah, export">📄 Výpočtová zpráva</button>
            <button class="btn primary" id="printBtn" title="Rychlý tisk pracovní plochy">⎙ Tisk</button>
          </div>
        </div>
        ${c.theory ? `<details class="theory"><summary>Teoretický úvod</summary><div>${SK.esc(c.theory).replace(/\n/g, '<br>')}</div></details>` : ''}
        <div class="print-head">
          <div class="ph-top"><span>STROJAŘSKÉ VÝPOČTY · technický protokol</span><span>vypocty.kucera.top</span></div>
          <h1>${c.title}</h1>
          <div class="ph-meta"><span id="phMode"></span><span>Datum: ${new Date().toLocaleString('cs-CZ')}</span></div>
        </div>
        <div class="calc-grid">
          <section class="panel p-in">
            <h2 class="p-t">Vstupní údaje</h2>
            <form id="form" autocomplete="off" onsubmit="return false"></form>
            <div class="print-inputs" id="printInputs"></div>
          </section>
          <div class="p-right">
            <section class="panel p-sk"><h2 class="p-t">Technický náčrtek</h2><div id="sketch" class="sketch"></div></section>
            <section class="panel p-out"><h2 class="p-t">Výsledky</h2><div id="out"></div></section>
          </div>
        </div>
      </div>`;
    buildForm();
    $$('.seg button').forEach((b) => b.addEventListener('click', () => { cur.raw._mode = b.dataset.mode; refresh(); save(); schedule(); }));
    $('#printBtn').addEventListener('click', () => window.print());
    $('#repBtn').addEventListener('click', () => { if (cur && cur.last) SK.report.open(reportCtx()); });
    $('#resetBtn').addEventListener('click', () => { ls.del('sk:v:' + c.id); renderCalc(c); });
    bindFav($('.calc-head'));
    refresh();
    update();
  }

  function buildForm() {
    const { c } = cur;
    const f = $('#form');
    let h = '';
    c.inputs.forEach((d, i) => {
      if (d.sec) { h += `<div class="f-sec" data-i="${i}">${d.sec}</div>`; return; }
      if (d.type === 'note') { h += `<div class="f-note" data-i="${i}"></div>`; return; }
      const sym = d.sym ? `<i class="sym">${d.sym}</i>` : '';
      const help = d.help ? ` title="${strip(d.help).replace(/"/g, '&quot;')}"` : '';
      if (d.type === 'checkbox') { h += `<label class="f-row f-chk" data-i="${i}"${help}><input type="checkbox" data-id="${d.id}"><span>${d.label}</span></label>`; return; }
      const ctl = d.type === 'select' ? `<select data-id="${d.id}"></select>` : d.type === 'text' ? `<input type="text" class="txt" data-id="${d.id}" spellcheck="false">` : `<input type="text" inputmode="decimal" data-id="${d.id}" spellcheck="false">`;
      h += `<label class="f-row" data-i="${i}"${help}><span class="f-l">${d.label}${sym}${d.help ? '<span class="f-help">?</span>' : ''}</span><span class="f-c">${ctl}</span><span class="f-u">${d.unit || ''}</span></label>`;
    });
    f.innerHTML = h;
    $$('[data-id]', f).forEach((el) => {
      const id = el.dataset.id;
      const d = c.inputs.find((x) => x.id === id);
      if (el.type === 'checkbox') el.checked = !!cur.raw[id];
      else if (el.tagName === 'INPUT') el.value = fmtRaw(cur.raw[id]);
      el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => {
        cur.raw[id] = el.type === 'checkbox' ? el.checked : el.value;
        if (d.type === 'select' || d.type === 'checkbox') refresh();
        save();
        schedule();
      });
    });
  }
  const fmtRaw = (x) => (typeof x === 'number' ? String(x).replace('.', ',') : x === undefined || x === null ? '' : String(x));

  function parse() {
    const { c, raw } = cur;
    const v = { _mode: raw._mode };
    allDefs(c).forEach((d) => {
      const r = raw[d.id];
      if (d.type === 'select') { const hit = optionsOf(d, v).find((o) => String(o[0]) === String(r)); v[d.id] = hit ? hit[0] : r; }
      else if (d.type === 'checkbox') v[d.id] = !!r;
      else if (d.type === 'text') v[d.id] = r === undefined || r === null ? '' : String(r);
      else v[d.id] = SK.num(r);
    });
    return v;
  }

  function refresh() {
    if (!cur) return;
    const { c, raw } = cur;
    let v = parse();
    c.inputs.forEach((d, i) => {
      const row = $(`#form [data-i="${i}"]`);
      if (!row || d.type !== 'select') return;
      const sel = $('select', row);
      const opts = optionsOf(d, v);
      const sig = opts.map((o) => o[0] + '|' + o[1]).join('§');
      if (sel.dataset.sig !== sig) {
        sel.innerHTML = opts.map((o) => `<option value="${String(o[0]).replace(/"/g, '&quot;')}">${strip(o[1])}</option>`).join('');
        sel.dataset.sig = sig;
      }
      if (!opts.some((o) => String(o[0]) === String(raw[d.id]))) raw[d.id] = opts.some((o) => String(o[0]) === String(d.value)) ? d.value : opts.length ? opts[0][0] : '';
      sel.value = String(raw[d.id]);
      v = parse();
    });
    v = parse();
    c.inputs.forEach((d, i) => {
      const row = $(`#form [data-i="${i}"]`);
      if (!row) return;
      let vis = true;
      if (d.modes) vis = d.modes.includes(v._mode);
      if (vis && d.show) { try { vis = !!d.show(v); } catch (e) { vis = true; } }
      row.classList.toggle('hidden', !vis);
      if (d.type === 'note' && vis) row.innerHTML = typeof d.text === 'function' ? d.text(v) : d.text;
    });
    $$('#form .f-sec').forEach((s) => {
      let el = s.nextElementSibling, any = false;
      while (el && !el.classList.contains('f-sec')) { if (!el.classList.contains('hidden')) { any = true; break; } el = el.nextElementSibling; }
      s.classList.toggle('hidden', !any);
    });
    $$('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === raw._mode));
  }

  function save() { if (cur) ls.set('sk:v:' + cur.c.id, cur.raw); }
  function schedule() { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => { refresh(); update(); }); }
  const visibleDefs = () => cur.c.inputs.map((d, i) => [d, $(`#form [data-i="${i}"]`)]).filter(([d, row]) => d.id && row && !row.classList.contains('hidden'));

  function update() {
    if (!cur) return;
    const { c } = cur;
    const v = parse();
    const bad = [];
    visibleDefs().forEach(([d, row]) => {
      let ok = true;
      if (!d.type || d.type === 'number') {
        const x = v[d.id];
        if (!isFinite(x)) ok = false;
        else if (d.min !== undefined && d.min !== null && x < d.min) ok = false;
        else if (d.max !== undefined && x > d.max) ok = false;
        else if (d.pos && !(x > 0)) ok = false;
        else if (!d.any && d.min === undefined && x < 0) ok = false;
        if (d.int && !Number.isInteger(x)) ok = false;
      }
      row.classList.toggle('invalid', !ok);
      if (!ok) bad.push(d);
    });
    const mode = c.modes ? (c.modes.find((m) => m[0] === v._mode) || [])[1] : '';
    $('#phMode').textContent = mode ? 'Režim: ' + mode : '';
    renderPrintInputs(v);
    if (bad.length) {
      $('#out').innerHTML = `<div class="alert bad">Zkontrolujte vstupní hodnoty: ${bad.map((d) => '<b>' + d.label + '</b>' + (d.min !== undefined ? ` (min. ${d.min})` : '') + (d.max !== undefined ? ` (max. ${d.max})` : '')).join(', ')}.</div>`;
      cur.last = null;
      return;
    }
    let r;
    try { r = c.compute(v) || {}; } catch (e) { console.error(e); r = { error: e.message || 'Výpočet nelze provést.' }; }
    cur.v = v;
    cur.last = r;
    renderOut(r);
    renderSketch(r);
  }

  function inputRows(v) {
    return visibleDefs().map(([d]) => {
      let val = v[d.id];
      if (d.type === 'select') { const o = optionsOf(d, v).find((x) => String(x[0]) === String(val)); val = o ? strip(o[1]) : val; }
      else if (d.type === 'checkbox') val = val ? 'ano' : 'ne';
      else if (d.type === 'text') val = SK.esc(val);
      else val = SK.n(val, 6);
      return { label: d.label, sym: d.sym || '', val, unit: d.unit || '', kind: d.type || 'number', raw: v[d.id] };
    });
  }
  function renderPrintInputs(v) {
    $('#printInputs').innerHTML = `<table class="tbl">${inputRows(v).map((x) => `<tr><td>${x.label}${x.sym ? ' <i>' + x.sym + '</i>' : ''}</td><td class="num">${x.val}</td><td>${x.unit}</td></tr>`).join('')}</table>`;
  }
  function svgList(r) { return r.svgs || (r.svg ? [{ svg: r.svg }] : []); }
  function renderSketch(r) {
    const el = $('#sketch');
    const list = svgList(r);
    el.innerHTML = list.map((s) => `<figure>${s.t ? `<figcaption>${s.t}</figcaption>` : ''}${s.svg}</figure>`).join('');
    el.closest('.panel').classList.toggle('hidden', !list.length);
  }
  function checkStatus(ch) {
    if (ch.pass !== undefined) return { st: ch.pass ? (ch.warn ? 'warn' : 'ok') : 'bad', u: ch.u };
    let u = ch.u;
    if (u === undefined) u = ch.actual !== undefined ? ch.actual / ch.allow : ch.kmin / ch.k;
    const w = ch.warnAt || 0.85;
    return { st: !isFinite(u) ? 'bad' : u <= w ? 'ok' : u <= 1.0000001 ? 'warn' : 'bad', u };
  }
  function summary(r) {
    const checks = (r.checks || []).map((ch) => Object.assign({}, ch, checkStatus(ch)));
    if (!checks.length) return { checks, worst: null, kGov: null, uMax: null };
    const rank = { ok: 0, warn: 1, bad: 2 };
    const worstC = checks.reduce((a, b) => (rank[b.st] > rank[a.st] ? b : a));
    const ks = checks.filter((x) => x.k !== undefined && isFinite(x.k));
    const kGov = ks.length ? ks.reduce((a, b) => (b.k / (b.kmin || 1) < a.k / (a.kmin || 1) ? b : a)) : null;
    const us = checks.filter((x) => isFinite(x.u));
    return { checks, worst: worstC.st, worstC, kGov, uMax: us.length ? Math.max(...us.map((x) => x.u)) : null };
  }
  function reportCtx() {
    const sm = summary(cur.last);
    const mode = cur.c.modes ? (cur.c.modes.find((m) => m[0] === cur.v._mode) || [])[1] : '';
    return { calc: cur.c, r: cur.last, inputs: inputRows(cur.v), checks: sm.checks, worst: sm.worst, kGov: sm.kGov, uMax: sm.uMax, svgs: svgList(cur.last), mode, modeId: cur.v._mode };
  }

  function renderOut(r) {
    const n = SK.n;
    let h = '';
    if (r.error) h += `<div class="alert bad">${r.error}</div>`;
    const sm = summary(r);
    if (sm.worst) {
      const vt = r.verdictText || {};
      h += `<div class="verdict ${sm.worst}"><div class="v-badge"><span class="v-dot"></span>${SK.esc(vt[sm.worst] || STATUS[sm.worst])}</div><div class="v-txt">` +
        (sm.kGov ? `Rozhodující bezpečnost <b>k = ${n(sm.kGov.k, 2)}</b>${sm.kGov.kmin ? ` (požadováno ${n(sm.kGov.kmin, 2)})` : ''} · ` : '') +
        (sm.uMax !== null ? `max. využití <b>${n(sm.uMax * 100, 0)} %</b>` : '') + (sm.worst !== 'ok' ? ` · rozhoduje: ${sm.worstC.l}` : '') + '</div></div>';
    }
    if (r.pick) h += `<div class="pick"><div class="pick-l">${r.pick.l || 'Navrženo'}</div><div class="pick-v">${r.pick.v}</div>${r.pick.s ? `<div class="pick-s">${r.pick.s}</div>` : ''}${r.pick.act || ''}</div>`;
    if (r.results && r.results.length) {
      h += '<div class="res-grid">';
      r.results.forEach((x) => {
        if (x.sec) { h += `<div class="res-sec">${x.sec}</div>`; return; }
        const val = x.t !== undefined ? x.t : n(x.v, x.d);
        h += `<div class="res${x.main ? ' main' : ''}${x.st ? ' st-' + x.st : ''}"><div class="res-l">${x.l}</div><div class="res-v">${x.s ? `<i>${x.s}</i> = ` : ''}<b>${val}</b> <span>${x.u || ''}</span></div></div>`;
      });
      h += '</div>';
    }
    if (sm.checks.length) {
      h += '<h3 class="o-t">Kontrola bezpečnosti</h3><div class="tbl-wrap"><table class="tbl checks"><thead><tr><th>Kontrola</th><th>Hodnota / mez</th><th>k</th><th>Využití</th><th>Stav</th></tr></thead><tbody>';
      sm.checks.forEach((ch) => {
        const vv = ch.text !== undefined ? ch.text : ch.actual !== undefined ? `${n(ch.actual)} / ${n(ch.allow)} ${ch.unit || ''}` : '';
        const kk = ch.k !== undefined && isFinite(ch.k) ? `${n(ch.k, 2)}${ch.kmin ? ' <small>≥ ' + n(ch.kmin, 2) + '</small>' : ''}` : '—';
        const uu = isFinite(ch.u) ? `<div class="bar ${ch.st}"><span style="width:${Math.min(100, Math.max(0, ch.u) * 100).toFixed(1)}%"></span></div><small>${n(ch.u * 100, 0)} %</small>` : '—';
        h += `<tr><td>${ch.l}</td><td class="num">${vv}</td><td class="num">${kk}</td><td class="u">${uu}</td><td><span class="badge ${ch.st}">${STATUS[ch.st]}</span></td></tr>`;
      });
      h += '</tbody></table></div>';
    }
    (r.tables || []).forEach((t) => {
      h += `${t.t ? `<h3 class="o-t">${t.t}</h3>` : ''}<div class="tbl-wrap"><table class="tbl data"><thead><tr>${t.head.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>` +
        t.rows.map((row, i) => `<tr${(Array.isArray(t.hl) ? t.hl.includes(i) : t.hl === i) ? ' class="hl"' : ''}>${row.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('') +
        `</tbody></table></div>${t.note ? `<p class="t-note">${t.note}</p>` : ''}`;
    });
    (r.notes || []).forEach((x) => { const o = typeof x === 'string' ? { t: x, type: 'info' } : x; h += `<div class="alert ${o.type || 'info'}">${o.t}</div>`; });
    if (r.formulas && r.formulas.length) {
      h += `<details class="formulas"><summary>Použité vzorce a dosazení (${r.formulas.filter((f) => !f.sec).length})</summary><ol>` +
        r.formulas.map((f) => (f.sec ? `<li class="fl-sec">${f.sec}</li>` : `<li><div class="fl-t">${f.t || ''}</div><div class="fl-f">${f.f || ''}</div>${f.s ? `<div class="fl-s">${f.s}</div>` : ''}</li>`)).join('') + '</ol></details>';
    }
    $('#out').innerHTML = h;
    if (r.onRender) r.onRender($('#out'));
  }

  window.addEventListener('beforeprint', () => { $$('details.formulas').forEach((d) => { d.dataset.wasOpen = d.open ? '1' : ''; d.open = true; }); });
  window.addEventListener('afterprint', () => { $$('details.formulas').forEach((d) => { d.open = d.dataset.wasOpen === '1'; }); });

  /* změna dat (Admin) → přestavět menu a aktuální stránku */
  SK.onDataChange = () => { buildNav(); };
  SK.rerender = () => { buildNav(); route(); };

  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initSearch();
    await SK.store.load();
    buildNav();
    const adm = $('#adminBtn');
    if (adm) adm.addEventListener('click', () => SK.go('#/admin'));
    window.addEventListener('hashchange', route);
    route();
  });
})();
