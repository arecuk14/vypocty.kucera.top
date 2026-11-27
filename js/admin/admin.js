/* ==========================================================================
   Strojařské výpočty – ADMIN REŽIM (kostra, PIN, přehled, export / import)
   Úpravy se ukládají ihned do localStorage; exportem vzniknou JSON soubory
   pro složku data/ v repozitáři (git push → trvale pro všechny návštěvníky).
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const ls = SK.ls;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* jednoduchý hash PINu (FNV-1a) – PIN chrání jen před nechtěnou úpravou, nejde o zabezpečení serveru */
  const hash = (s) => { let h = 0x811c9dc5; for (const ch of 'sk-pin:' + s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
  const unlocked = () => { try { return sessionStorage.getItem('sk:adm:ok') === '1'; } catch (e) { return false; } };
  const setUnlocked = (v) => { try { if (v) sessionStorage.setItem('sk:adm:ok', '1'); else sessionStorage.removeItem('sk:adm:ok'); } catch (e) { /* */ } document.body.classList.toggle('is-admin', !!v); };

  const TABS = [];
  SK.admin = {
    tab(id, title, render, order = 50) { TABS.push({ id, title, render, order }); TABS.sort((a, b) => a.order - b.order); },
    toast(msg, type = 'ok') {
      const t = document.createElement('div');
      t.className = 'toast ' + type;
      t.innerHTML = msg;
      document.body.appendChild(t);
      setTimeout(() => t.classList.add('show'), 10);
      setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3200);
    },
    modal(title, body, opts = {}) {
      const m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = `<div class="modal-box${opts.wide ? ' wide' : ''}"><div class="modal-head"><h2>${title}</h2><button class="icon-btn" data-x aria-label="Zavřít">✕</button></div><div class="modal-body">${body}</div>` +
        (opts.foot ? `<div class="modal-foot">${opts.foot}</div>` : '') + '</div>';
      document.body.appendChild(m);
      const close = () => m.remove();
      m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-x]')) close(); });
      return { el: m, close };
    },
    confirm(text) { return window.confirm(text); },
    sourceBadge(k) {
      const s = SK.store.source[k];
      return s === 'local' ? '<span class="badge warn">lokální neexportované změny</span>' : s === 'json' ? '<span class="badge ok">publikováno (data/*.json)</span>' : '<span class="badge">vestavěná záloha</span>';
    },
    isUnlocked: unlocked,
  };

  function lockScreen(view, next) {
    const pin = ls.get('sk:adm:pin');
    view.innerHTML = `<form class="adm-lock panel" onsubmit="return false"><div class="tile-ico lg">${SK.icon('custom')}</div><h1>Admin režim</h1>
      ${pin ? '<p>Zadejte PIN administrátora.</p><input type="password" id="pinIn" inputmode="numeric" autocomplete="off" placeholder="PIN"><button class="btn primary" id="pinGo">Odemknout</button>'
    : '<p>Admin režim zatím nemá nastavený PIN. Můžete nastavit jednoduchý PIN (uloží se jen v tomto prohlížeči), nebo pokračovat bez něj.</p><input type="password" id="pinNew" inputmode="numeric" autocomplete="new-password" placeholder="nový PIN (nepovinné)"><button class="btn primary" id="pinSet">Vstoupit do Admin režimu</button>'}
      <p class="muted small-p">PIN chrání úpravy dat v tomto prohlížeči před nechtěnou změnou. Web na GitHub Pages nemá server – trvalé změny pro všechny návštěvníky vznikají až exportem JSON a nahráním do repozitáře.</p>
      <p id="pinMsg" class="pin-msg"></p></form>`;
    const go = $('#pinGo'), set = $('#pinSet');
    if (go) {
      const tryPin = () => { if (hash($('#pinIn').value) === pin) { setUnlocked(true); next(); } else $('#pinMsg').textContent = 'Nesprávný PIN.'; };
      go.addEventListener('click', tryPin);
      $('#pinIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryPin(); });
      $('#pinIn').focus();
    }
    if (set) set.addEventListener('click', () => { const p = $('#pinNew').value.trim(); if (p) ls.set('sk:adm:pin', hash(p)); setUnlocked(true); next(); });
  }

  function render(view, args) {
    if (!unlocked()) { lockScreen(view, () => render(view, args)); return; }
    document.body.classList.add('is-admin');
    const tab = TABS.find((t) => t.id === args[0]) || TABS[0];
    document.title = 'Admin – ' + tab.title + ' | Strojařské výpočty';
    view.innerHTML = `<div class="adm">
      <div class="adm-head"><div class="ch-title"><div class="tile-ico">${SK.icon('custom')}</div><h1>Admin režim</h1></div>
        <div class="head-act"><button class="btn ghost" id="admLock">🔒 Zamknout</button></div></div>
      <nav class="adm-tabs">${TABS.map((t) => `<a href="#/admin/${t.id}" class="${t === tab ? 'on' : ''}">${t.title}</a>`).join('')}</nav>
      <div id="admBody"></div></div>`;
    $('#admLock').addEventListener('click', () => { setUnlocked(false); SK.go('#/'); });
    tab.render($('#admBody'), args.slice(1));
  }
  SK.routes.admin = render;
  document.addEventListener('DOMContentLoaded', () => document.body.classList.toggle('is-admin', unlocked()));

  /* ---------------- záložka: přehled, export, import ---------------- */
  SK.admin.tab('data', 'Přehled a export', (el) => {
    const K = SK.store.KINDS;
    const cnt = {
      materials: (SK.store.docs.materials.materials || []).length + ' materiálů',
      profiles: (SK.store.docs.profiles.series || []).length + ' řad, ' + (SK.store.docs.profiles.series || []).reduce((s, x) => s + (x.rows || []).length, 0) + ' rozměrů',
      standards: (SK.store.docs.standards.tables || []).length + ' tabulek',
      custom: (SK.store.docs.custom.calculators || []).length + ' výpočtů',
    };
    el.innerHTML = `
      <div class="adm-grid">
        <section class="panel"><h2 class="p-t">Datové soubory</h2>
          <table class="tbl"><thead><tr><th>Soubor</th><th>Obsah</th><th>Stav</th><th></th></tr></thead><tbody>
          ${Object.entries(K).map(([k, d]) => `<tr><td><code>${d.file}</code><br><small>${d.title}</small></td><td>${cnt[k]}</td><td>${SK.admin.sourceBadge(k)}</td>
            <td class="adm-actions"><button class="btn sm" data-exp="${k}">⬇ Export JSON</button>${SK.store.hasLocal(k) ? `<button class="btn sm ghost" data-rev="${k}">Zahodit změny</button>` : ''}</td></tr>`).join('')}
          </tbody></table>
          <div class="adm-row">
            <button class="btn primary" id="expAll">⬇ Exportovat konfiguraci pro GitHub (JSON)</button>
            <label class="btn">⬆ Importovat konfiguraci<input type="file" id="impFile" accept=".json,application/json" hidden multiple></label>
            <button class="btn ghost" id="expNotes">⬇ Export poznámek</button>
          </div>
          ${SK.store.jsonOk ? '' : '<div class="alert warn">Aplikace běží ze souboru (file://), publikované soubory data/*.json nelze načíst – používá se vestavěná záloha. Admin úpravy přesto fungují a lze je exportovat.</div>'}
        </section>
        <section class="panel"><h2 class="p-t">Postup publikace pro všechny návštěvníky</h2>
          <ol class="adm-steps">
            <li>Proveďte úpravy v záložkách <b>Materiály</b>, <b>Profily a tabulky</b> nebo <b>Tvůrce výpočtů</b>. Změny se okamžitě ukládají do tohoto prohlížeče a jsou hned vidět ve výpočtech.</li>
            <li>Klikněte na <b>Export JSON</b> u změněného souboru (stáhne se např. <code>materials.json</code>), případně na <b>Exportovat konfiguraci</b> – stáhne se jeden balík se vším.</li>
            <li>Soubory nahrajte do složky <code>data/</code> v repozitáři (balík lze rozdělit importem a jednotlivým exportem) a proveďte <code>git commit</code> a <code>git push</code>.</li>
            <li>Po nasazení GitHub Pages se data propíšou všem. Lokální změny pak můžete zahodit tlačítkem <b>Zahodit změny</b>.</li>
          </ol>
          <p class="muted small-p">Import přijímá celý konfigurační balík i jednotlivé soubory <code>materials.json</code>, <code>profiles.json</code>, <code>standards.json</code>, <code>custom-calculators.json</code> a <code>poznamky.json</code>.</p>
        </section>
      </div>`;
    $$('[data-exp]', el).forEach((b) => b.addEventListener('click', () => SK.store.exportKind(b.dataset.exp)));
    $$('[data-rev]', el).forEach((b) => b.addEventListener('click', () => {
      if (!SK.admin.confirm('Zahodit lokální změny souboru ' + K[b.dataset.rev].file + '?')) return;
      SK.store.revert(b.dataset.rev); SK.rerender();
    }));
    $('#expAll', el).addEventListener('click', () => SK.store.exportAll());
    $('#expNotes', el).addEventListener('click', () => SK.notes.export());
    $('#impFile', el).addEventListener('change', async (e) => {
      const done = [];
      for (const f of e.target.files) {
        try { done.push(...SK.store.importText(await f.text())); } catch (er) { SK.admin.toast('Import ' + f.name + ': ' + er.message, 'bad'); }
      }
      if (done.length) { SK.admin.toast('Importováno: ' + done.join(', ')); SK.rerender(); }
    });
  }, 10);

  /* ---------------- záložka: nastavení ---------------- */
  SK.admin.tab('settings', 'Nastavení', (el) => {
    el.innerHTML = `<section class="panel adm-narrow"><h2 class="p-t">PIN administrátora</h2>
      <p>${ls.get('sk:adm:pin') ? 'PIN je nastaven.' : 'PIN není nastaven – admin režim je přístupný bez hesla.'}</p>
      <div class="adm-row"><input type="password" id="pin1" placeholder="nový PIN" autocomplete="new-password"><button class="btn primary" id="pinSave">Uložit PIN</button><button class="btn ghost" id="pinDel">Odebrat PIN</button></div>
      <h2 class="p-t" style="margin-top:22px">Uživatelská data v prohlížeči</h2>
      <p class="muted small-p">Oblíbené, naposledy použité, uložené vstupy kalkulaček a poznámky jsou uloženy v localStorage tohoto prohlížeče.</p>
      <div class="adm-row"><button class="btn ghost" id="clrInputs">Smazat uložené vstupy kalkulaček</button><button class="btn ghost" id="clrFav">Smazat oblíbené a historii</button></div></section>`;
    $('#pinSave', el).addEventListener('click', () => { const p = $('#pin1', el).value.trim(); if (!p) return; ls.set('sk:adm:pin', hash(p)); SK.admin.toast('PIN uložen.'); });
    $('#pinDel', el).addEventListener('click', () => { ls.del('sk:adm:pin'); SK.admin.toast('PIN odebrán.'); });
    $('#clrInputs', el).addEventListener('click', () => {
      try { Object.keys(localStorage).filter((k) => k.startsWith('sk:v:')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ }
      SK.admin.toast('Uložené vstupy smazány.');
    });
    $('#clrFav', el).addEventListener('click', () => { ls.del('sk:fav'); ls.del('sk:recent'); SK.admin.toast('Oblíbené a historie smazány.'); });
  }, 90);
})();
