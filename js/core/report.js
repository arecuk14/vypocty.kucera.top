/* ==========================================================================
   Strojařské výpočty – VÍCEJAZYČNÁ VÝPOČTOVÁ ZPRÁVA
   Stručný / podrobný protokol; tisk/PDF, HTML, TXT, kopírování pro Word.
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const strip = (s) => String(s === undefined || s === null ? '' : s).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<\/?[a-zA-Z][^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const n = (x, d) => SK.n(x, d);

  const CSS = `body{font:10.5pt/1.45 Arial,Helvetica,sans-serif;color:#111;margin:0;padding:18px 22px}
h1{font-size:17pt;margin:4px 0 2px}h2{font-size:12pt;margin:16px 0 6px;padding-bottom:3px;border-bottom:1.5px solid #0b4f99;color:#0b4f99}
table{border-collapse:collapse;width:100%;margin:4px 0}th,td{border:1px solid #9aa5b1;padding:3px 6px;text-align:left;vertical-align:top;font-size:9.5pt}
th{background:#e9eff6}td.num{text-align:right;font-family:Consolas,monospace}.head{border-bottom:2.5px solid #111;padding-bottom:6px;margin-bottom:6px}
.meta{font-size:9pt;color:#333}.meta td{border:0;padding:1px 10px 1px 0}.ok{color:#0b7a3e;font-weight:700}.warn{color:#b07800;font-weight:700}.bad{color:#c4161c;font-weight:700}
.verdict{border:2px solid;padding:6px 10px;margin:8px 0;font-weight:700}.verdict.ok{border-color:#0b7a3e;background:#eaf7ef}.verdict.warn{border-color:#b07800;background:#fdf6e3}.verdict.bad{border-color:#c4161c;background:#fbeaea}
.f{font-family:Georgia,serif;font-style:italic}.s{font-family:Consolas,monospace;color:#0b4f99;font-size:9pt}.small{font-size:8.5pt;color:#555}
svg{max-width:100%;height:auto;max-height:90mm}svg .pt{stroke:#000;stroke-width:1.5;fill:none}svg .pf{fill:rgba(0,0,0,.05)}svg .sec{fill:rgba(0,0,0,.12)}svg .fc{stroke:#c4161c;stroke-width:2;fill:none}
svg .fch{fill:#c4161c}svg .rx{stroke:#0b7a3e;stroke-width:2;fill:none}svg .rxh{fill:#0b7a3e}svg .mo{stroke:#6a2fa8;stroke-width:2;fill:none}svg .moh{fill:#6a2fa8}
svg .dm{stroke:#0b4f99;stroke-width:1;fill:none}svg .dmh,svg .dmt{fill:#0b4f99}svg .dmt{font-size:12px}svg .cl{stroke:#8a4b1f;stroke-dasharray:14 3 2 3;stroke-width:1;fill:none}
svg text{font-family:Arial,sans-serif;font-size:12px}svg .txs{fill:#555;font-size:11px}svg .txf{fill:#c4161c}svg .txr{fill:#0b7a3e}svg .txm{fill:#6a2fa8}svg .txv{font-weight:700;font-size:11px}
svg .gr{stroke:#e2e2e2}svg .ax,svg .ax0{stroke:#555}svg .mk{stroke:#888;stroke-dasharray:3 3}svg .crv{stroke:#0b4f99;stroke-width:2;fill:none}svg .area{fill:#0b4f99;opacity:.12}
svg .c2.crv{stroke:#c4161c}svg .c2.area{fill:#c4161c}svg .c3.crv{stroke:#0b7a3e}svg .c3.area{fill:#0b7a3e}svg .dot{fill:#0b4f99}svg .hatch{stroke:#666}svg .ghost{stroke:#888;stroke-dasharray:5 4;fill:none}
svg .bgf{fill:#fff}svg .weld{fill:rgba(196,22,28,.25);stroke:#c4161c}svg .tf-h{fill:rgba(11,79,153,.25);stroke:#0b4f99}svg .tf-s{fill:rgba(196,22,28,.25);stroke:#c4161c}
svg .gear1,svg .gear2{fill:rgba(0,0,0,.05);stroke:#000}svg .chain{stroke:#0b4f99;stroke-width:3;fill:none;stroke-dasharray:5 2}svg .belt{stroke:#333;stroke-width:4;fill:none}
@page{size:A4;margin:14mm 12mm}@media print{body{padding:0}h2{break-after:avoid}tr,svg{break-inside:avoid}}`;

  /** sestavení obsahu zprávy z kontextu výpočtu */
  function build(ctx, o) {
    const L = o.lang, T = (s) => SK.i18n.t(s, L), U = (k) => SK.i18n.ui(k, L);
    const detailed = o.scope === 'detailed';
    const c = ctx.calc, r = ctx.r;
    const stTxt = (st) => `<span class="${st}">${U(st)}</span>`;
    let h = `<div class="head"><div class="small">${U('report')} · vypocty.kucera.top</div><h1>${T(c.title)}</h1>`;
    h += `<table class="meta"><tr><td><b>${U('project')}:</b> ${SK.esc(o.project || '—')}</td><td><b>${U('author')}:</b> ${SK.esc(o.author || '—')}</td>` +
      `<td><b>${U('date')}:</b> ${new Date().toLocaleDateString(L === 'en' ? 'en-GB' : L === 'de' ? 'de-DE' : L === 'pl' ? 'pl-PL' : L === 'sk' ? 'sk-SK' : 'cs-CZ')}</td>` +
      (ctx.mode ? `<td><b>${U('mode')}:</b> ${ctx.modeId === 'design' ? U('design') : ctx.modeId === 'check' ? U('check') : T(ctx.mode)}</td>` : '') + '</tr></table>';
    if (c.norm || ctx.norms) h += `<div class="small">${U('norms')}: ${SK.esc(c.norm || ctx.norms)}</div>`;
    h += '</div>';
    // vstupy
    h += `<h2>${U('input')}</h2><table><tr><th>${U('quantity')}</th><th>${U('symbol')}</th><th>${U('value')}</th><th>${U('unit')}</th></tr>`;
    ctx.inputs.forEach((x) => {
      const val = x.kind === 'checkbox' ? U(x.raw ? 'yes' : 'no') : x.kind === 'select' ? T(x.val) : x.val;
      h += `<tr><td>${T(x.label)}</td><td class="f">${x.sym || ''}</td><td class="num">${val}</td><td>${x.unit || ''}</td></tr>`;
    });
    h += '</table>';
    // výsledky
    if (r.pick) h += `<p><b>${U('picked')}:</b> ${r.pick.v} <span class="small">${T(r.pick.s || '')}</span></p>`;
    const all = r.results || [];
    const mains = all.filter((x) => x.main);
    const res = detailed ? all : mains.length ? mains : all.filter((x) => !x.sec).slice(0, 8);
    if (res.length) {
      h += `<h2>${U('results')}</h2><table><tr><th>${U('quantity')}</th><th>${U('symbol')}</th><th>${U('value')}</th><th>${U('unit')}</th></tr>`;
      res.forEach((x) => {
        if (x.sec) { h += `<tr><th colspan="4">${T(x.sec)}</th></tr>`; return; }
        h += `<tr><td>${T(x.l)}</td><td class="f">${x.s || ''}</td><td class="num">${x.t !== undefined ? T(x.t) : n(x.v, x.d)}</td><td>${x.u || ''}</td></tr>`;
      });
      h += '</table>';
    }
    // kontroly
    const checks = ctx.checks || [];
    if (checks.length) {
      h += `<h2>${U('checks')}</h2><table><tr><th>${U('check')}</th><th>${U('limit')}</th><th>${U('safety')}</th><th>${U('util')}</th><th>${U('status')}</th></tr>`;
      checks.forEach((ch) => {
        const vv = ch.text !== undefined ? ch.text : ch.actual !== undefined ? `${n(ch.actual)} / ${n(ch.allow)} ${ch.unit || ''}` : '';
        const kk = ch.k !== undefined && isFinite(ch.k) ? n(ch.k, 2) + (ch.kmin ? ' ≥ ' + n(ch.kmin, 2) : '') : '—';
        h += `<tr><td>${T(ch.l)}</td><td class="num">${vv}</td><td class="num">${kk}</td><td class="num">${isFinite(ch.u) ? n(ch.u * 100, 0) + ' %' : '—'}</td><td>${stTxt(ch.st)}</td></tr>`;
      });
      h += '</table>';
    }
    // vzorce
    if (detailed && (r.formulas || []).length) {
      h += `<h2>${U('formulas')}</h2><table>`;
      r.formulas.forEach((f) => {
        if (f.sec) { h += `<tr><th colspan="2">${T(f.sec)}</th></tr>`; return; }
        h += `<tr><td style="width:34%">${T(f.t || '')}</td><td><div class="f">${f.f || ''}</div>${f.s ? `<div class="s">${f.s}</div>` : ''}</td></tr>`;
      });
      h += '</table>';
    }
    if (detailed) (r.tables || []).forEach((t) => {
      h += `<h2>${T(t.t || U('tables'))}</h2><table><tr>${t.head.map((x) => `<th>${T(x)}</th>`).join('')}</tr>` +
        t.rows.map((row) => `<tr>${row.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('') + '</table>';
    });
    if (detailed && ctx.svgs.length) h += `<h2>${U('sketch')}</h2>` + ctx.svgs.map((s) => `<div>${s.t ? `<div class="small"><b>${T(strip(s.t))}</b></div>` : ''}${s.svg}</div>`).join('');
    const notes = (r.notes || []).map((x) => (typeof x === 'string' ? { t: x } : x));
    if (detailed && notes.length) h += `<h2>${U('notes')}</h2><ul>` + notes.map((x) => `<li>${T(x.t)}</li>`).join('') + '</ul>';
    // závěr
    h += `<h2>${U('conclusion')}</h2>`;
    if (ctx.worst) {
      h += `<div class="verdict ${ctx.worst}">${U(ctx.worst)} – ${U(ctx.worst === 'ok' ? 'concOk' : ctx.worst === 'warn' ? 'concWarn' : 'concBad')}`;
      if (ctx.kGov) h += `<br><span style="font-weight:400">${U('governing')} k = ${n(ctx.kGov.k, 2)}${ctx.kGov.kmin ? ` (${U('required')} ${n(ctx.kGov.kmin, 2)})` : ''}${ctx.uMax !== null ? ` · ${U('maxutil')} ${n(ctx.uMax * 100, 0)} %` : ''}</span>`;
      h += '</div>';
    } else h += `<p>${U('concNone')}</p>`;
    h += `<p class="small">${U('disclaimer')}</p>`;
    return h;
  }
  const doc = (body, title) => `<!doctype html><html><head><meta charset="utf-8"><title>${strip(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;

  /** textová verze */
  function toText(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    div.querySelectorAll('svg').forEach((s) => s.remove());
    const out = [];
    const walk = (el) => {
      el.childNodes.forEach((nd) => {
        if (nd.nodeType === 3) { const t = nd.textContent.trim(); if (t) out.push(t); return; }
        if (nd.nodeType !== 1) return;
        const tag = nd.tagName;
        if (tag === 'H1') { out.push('\n' + nd.textContent.toUpperCase() + '\n' + '='.repeat(Math.min(70, nd.textContent.length))); return; }
        if (tag === 'H2') { out.push('\n' + nd.textContent + '\n' + '-'.repeat(Math.min(70, nd.textContent.length))); return; }
        if (tag === 'TABLE') {
          const rows = [...nd.querySelectorAll('tr')].map((tr) => [...tr.children].map((td) => td.textContent.replace(/\s+/g, ' ').trim()));
          const w = [];
          rows.forEach((r) => r.forEach((c, i) => { w[i] = Math.min(46, Math.max(w[i] || 0, c.length)); }));
          rows.forEach((r) => out.push(r.map((c, i) => (r.length === 1 ? c : c.padEnd(w[i]))).join('  ').trimEnd()));
          return;
        }
        if (tag === 'LI') { out.push(' • ' + nd.textContent.trim()); return; }
        if (tag === 'DIV' && nd.classList.contains('verdict')) { out.push('>>> ' + nd.textContent.trim()); return; }
        walk(nd);
      });
    };
    walk(div);
    return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
  }

  async function copyWord(html, text) {
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([`<style>${CSS}</style>` + html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
        return true;
      }
    } catch (e) { /* fallback níže */ }
    const box = document.createElement('div');
    box.contentEditable = 'true';
    box.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;color:#000';
    box.innerHTML = html;
    document.body.appendChild(box);
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    sel.removeAllRanges(); box.remove();
    return ok;
  }

  /** modální okno zprávy */
  SK.report = {
    build, toText, doc,
    open(ctx) {
      const opt = Object.assign({ lang: 'cz', scope: 'detailed', project: '', author: '' }, SK.ls.get('sk:report', {}));
      const m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = `<div class="modal-box wide" role="dialog" aria-label="Výpočtová zpráva">
        <div class="modal-head"><h2>Výpočtová zpráva</h2><button class="icon-btn" data-x aria-label="Zavřít">✕</button></div>
        <div class="rep-opts">
          <label>Jazyk <select data-o="lang">${SK.i18n.LANGS.map((l) => `<option value="${l[0]}">${l[1]}</option>`).join('')}</select></label>
          <label>Rozsah <select data-o="scope"><option value="brief">Stručný protokol</option><option value="detailed">Podrobný protokol</option></select></label>
          <label>Projekt <input data-o="project" type="text" placeholder="název / číslo zakázky"></label>
          <label>Zpracoval <input data-o="author" type="text" placeholder="jméno"></label>
        </div>
        <div class="rep-act">
          <button class="btn primary" data-a="print">⎙ Tisk / PDF</button>
          <button class="btn" data-a="html">⬇ Stáhnout .html</button>
          <button class="btn" data-a="txt">⬇ Stáhnout .txt</button>
          <button class="btn" data-a="word">⧉ Kopírovat pro Word / LibreOffice</button>
          <span class="rep-msg" data-msg></span>
        </div>
        <div class="rep-preview"><iframe title="Náhled zprávy"></iframe></div>
      </div>`;
      document.body.appendChild(m);
      const frame = m.querySelector('iframe');
      let html = '';
      const render = () => {
        html = build(ctx, opt);
        frame.srcdoc = doc(html, ctx.calc.title);
        SK.ls.set('sk:report', opt);
      };
      m.querySelectorAll('[data-o]').forEach((el) => {
        el.value = opt[el.dataset.o] || '';
        el.addEventListener('input', () => { opt[el.dataset.o] = el.value; render(); });
      });
      const msg = (t) => { const e = m.querySelector('[data-msg]'); e.textContent = t; setTimeout(() => { e.textContent = ''; }, 3500); };
      const name = () => 'protokol-' + ctx.calc.id + '-' + opt.lang;
      m.addEventListener('click', async (e) => {
        if (e.target === m || e.target.closest('[data-x]')) { m.remove(); return; }
        const a = e.target.closest('[data-a]');
        if (!a) return;
        if (a.dataset.a === 'print') { frame.contentWindow.focus(); frame.contentWindow.print(); }
        if (a.dataset.a === 'html') SK.store.download(name() + '.html', doc(html, ctx.calc.title), 'text/html');
        if (a.dataset.a === 'txt') SK.store.download(name() + '.txt', toText(html), 'text/plain');
        if (a.dataset.a === 'word') msg((await copyWord(html, toText(html))) ? '✔ Zkopírováno – vložte do Wordu (Ctrl+V)' : '✘ Kopírování se nezdařilo');
      });
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { m.remove(); document.removeEventListener('keydown', esc); } });
      render();
    },
  };
})();
