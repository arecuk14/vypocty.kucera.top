/* ==========================================================================
   TABULKY A NORMY (TDS-Tabulky) – knihovna normalizovaných prvků
   Strom skupin (skrývání), vyhledávání podle normy / ČSN / názvu / poznámky,
   oblíbené a poslední položky, SVG výkres součásti, poznámky, přenos do výpočtu.
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, ls = SK.ls;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => SK.esc(s === undefined || s === null ? '' : s);
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const sub = (s) => esc(s).replace(/_([A-Za-z0-9,]+)/g, '<sub>$1</sub>');
  const GROUP_ORDER = ['Materiály', 'Hutní profily', 'Spojovací materiál', 'Závity, díry a drážky', 'Hřídelové prvky', 'Převodové prvky', 'Lana a vázací prostředky', 'Potrubí a armatury', 'Svařování', 'Tolerance a uložení', 'Převodní tabulky'];

  /* ---------------- sestavení seznamu tabulek ---------------- */
  function allTables() {
    const out = [];
    // materiály po kategoriích
    const mats = Object.values(SK.data.materials);
    [...new Set(mats.map((m) => m.cat || 'Ostatní'))].forEach((cat) => {
      out.push({
        id: 'mat-' + norm(cat).replace(/[^a-z0-9]+/g, '-'), name: 'Materiály – ' + cat, group: 'Materiály', sub: cat, norm: 'EN 10025, EN 10083, EN 10084, EN 10088, EN 1561/1563, EN 573/755, EN 1982', csn: '',
        keywords: 'material ocel ' + cat, draw: 'none', kind: 'material', use: 'Mechanické a fyzikální vlastnosti (minimální hodnoty, polotovary cca 16–40 mm). Dovolená napětí pro statické zatížení.',
        cols: [{ k: 'name', t: 'Materiál' }, { k: 'csn', t: 'ČSN' }, { k: 'en', t: 'EN / W.Nr.' }, { k: 'din', t: 'DIN' }, { k: 'Rm', t: 'R_m', u: 'MPa' }, { k: 'Re', t: 'R_e', u: 'MPa' }, { k: 'A5', t: 'A₅', u: '%' },
          { k: 'HB', t: 'HB' }, { k: 'E', t: 'E', u: 'MPa' }, { k: 'G', t: 'G', u: 'MPa' }, { k: 'rho', t: 'ρ', u: 'kg/m³' }, { k: 'sigC', t: 'σ_Co', u: 'MPa' }, { k: 'aT', t: 'σ_Dt', u: 'MPa' }, { k: 'aS', t: 'τ_Ds', u: 'MPa' }, { k: 'pD', t: 'p_D', u: 'MPa' }],
        rows: mats.filter((m) => (m.cat || 'Ostatní') === cat).map((m) => Object.assign({}, m, { Re: m.Re === null ? '–' : m.Re, aT: m.allow.t, aS: m.allow.s, HB: m.HB === null ? '–' : m.HB })),
      });
    });
    // profily (surové katalogové hodnoty)
    const P = SK.store && SK.store.merged ? SK.store.merged('profiles') : SK.fallback.profiles;
    (P.series || []).forEach((s) => out.push(Object.assign({ kind: 'profile', draw: 'profile' }, s, { group: s.group || 'Hutní profily', sub: s.sub || '' })));
    // normalizované tabulky
    (SK.data.standards || []).forEach((t) => out.push(Object.assign({ kind: 'std' }, t, { group: t.group || 'Vlastní tabulky' })));
    // ISO 286 – základní tolerance
    const I = SK.data.iso286;
    out.push({
      id: 'iso-it', name: 'Základní tolerance IT01 až IT18', group: 'Tolerance a uložení', sub: 'ISO 286', norm: 'ISO 286-1', csn: '01 4201', keywords: 'it tolerance zakladni stupen presnosti', draw: 'none', kind: 'iso',
      use: 'Hodnoty v µm; IT01–IT0 jen do 500 mm.', cols: [{ k: 'name', t: 'Rozměr [mm]' }, ...I.GRADES.map((g) => ({ k: 'g' + g, t: 'IT' + g }))],
      rows: I.MAIN.map((m, i) => Object.assign({ name: (i ? I.MAIN[i - 1] : 0) + ' – ' + m }, Object.fromEntries(I.GRADES.map((g) => [`g${g}`, I.IT[g][i] === null ? '–' : I.IT[g][i]])))),
    });
    out.push({
      id: 'iso-fits', name: 'Doporučená uložení – použití', group: 'Tolerance a uložení', sub: 'ISO 286', norm: 'ISO 286-2, ČSN EN 20286', csn: '01 4205', keywords: 'ulozeni h7 doporucene pouziti', draw: 'none', kind: 'iso',
      use: 'Úchylky pro konkrétní rozměr spočítá modul Tolerance a uložení ISO.', cols: [{ k: 'name', t: 'Uložení' }, { k: 'use', t: 'Použití' }], rows: SK.data.fits.map((f) => ({ name: f.id, use: f.use })),
    });
    out.push({
      id: 'hardness', name: 'Převodní tabulka tvrdostí a pevnosti', group: 'Převodní tabulky', sub: 'Tvrdost', norm: 'ISO 18265, DIN 50150', csn: '42 0379', keywords: 'tvrdost hrc hb hv pevnost prevod', draw: 'none', kind: 'iso',
      use: 'Orientační převod pro nelegované a nízkolegované oceli.', cols: [{ k: 'name', t: 'HV' }, { k: 'HB', t: 'HB' }, { k: 'HRC', t: 'HRC' }, { k: 'Rm', t: 'R_m', u: 'MPa' }],
      rows: SK.data.hardness.map((r) => ({ name: String(r[0]), HB: r[1] ?? '–', HRC: r[2] ?? '–', Rm: r[3] ?? '–' })),
    });
    return out;
  }
  const groupsOf = (tabs) => {
    const g = [...new Set(tabs.map((t) => t.group))];
    return g.sort((a, b) => ((GROUP_ORDER.indexOf(a) + 1 || 99) - (GROUP_ORDER.indexOf(b) + 1 || 99)) || a.localeCompare(b, 'cs'));
  };
  const hidden = () => new Set(ls.get('sk:lib:hidden', []));
  const rowName = (t, r) => String(r[(t.cols[0] || { k: 'name' }).k] ?? r.name ?? '');
  const favs = () => ls.get('sk:lib:fav', []);
  const isFav = (tid, rn) => favs().some((f) => f.t === tid && f.r === rn);
  function toggleFav(tid, rn) {
    const a = favs(); const i = a.findIndex((f) => f.t === tid && f.r === rn);
    if (i >= 0) a.splice(i, 1); else a.unshift({ t: tid, r: rn });
    ls.set('sk:lib:fav', a.slice(0, 100));
    return i < 0;
  }
  function pushRecent(tid, rn) {
    const a = ls.get('sk:lib:recent', []).filter((f) => !(f.t === tid && f.r === rn));
    a.unshift({ t: tid, r: rn });
    ls.set('sk:lib:recent', a.slice(0, 16));
  }

  /* ---------------- přenos do výpočtu ---------------- */
  function transfers(t, r) {
    const out = [];
    const add = (calc, label, vals) => { if (SK.get(calc)) out.push({ calc, label, vals }); };
    if (t.kind === 'profile') ['prurezy', 'nosniky', 'vzper'].forEach((c) => add(c, (SK.get(c) || {}).title, { s_shape: t.id, s_prof: r.name }));
    if (t.kind === 'material') ['namahani', 'prurezy', 'krut', 'vzper', 'nosniky', 'teplota'].forEach((c) => add(c, (SK.get(c) || {}).title, { mat: r.key, _mode: 'check' }));
    if (['thr-m', 'bolt-4014', 'bolt-4762', 'bolt-10642', 'rod-975', 'nut-4032'].includes(t.id)) { add('sroub', 'Šroubové spoje', { thr: 'M' + (r.d || ''), _mode: 'check' }); add('sroub-skupina', 'Skupina šroubů', { thr: 'M' + (r.d || '') }); }
    if (t.id === 'bolt-class') add('sroub', 'Šroubové spoje', { cls: r.name });
    if (t.id === 'thr-tr') add('pohybovy-sroub', 'Pohybové šrouby', { thr: r.name, _mode: 'check' });
    if (t.id === 'key-6885') add('pero', 'Těsná pera', { d: Math.min(r.dmax, Math.round((r.dmin + r.dmax) / 2)) });
    if (t.id === 'key-6888') add('klin', 'Úsečová pera a klíny', { _mode: 'woodruff', wk: r.name });
    if (t.id === 'spline-14') add('drazkovani', 'Drážkové spoje', { _mode: 'iso14', spl: r.name });
    if (t.id === 'seeger-471') add('seeger', 'Pojistné kroužky', { typ: 'shaft', d471: r.d1 });
    if (t.id === 'seeger-472') add('seeger', 'Pojistné kroužky', { typ: 'bore', d472: r.d1 });
    if (['pin-2338', 'pin-8752', 'pin-2339'].includes(t.id)) add('cepy', 'Čepy a kolíky', { d: r.d, pdes: 'check' });
    if (/^brg-/.test(t.id)) add('lozisko', 'Valivá ložiska', Object.assign({ _mode: 'bearing', C: r.C, C0: r.C0, typ: t.type === 'ball' ? 'ball' : t.type === 'angular' ? 'ball' : 'roller', load: t.type === 'ball' ? 'auto' : 'xy' }, r.d && r.D ? { dm: (Number(r.d) + Number(r.D)) / 2 } : {}));
    if (['brg-72B', 'brg-73B', 'brg-302', 'brg-322'].includes(t.id)) add('lozisko', 'Dvojice ložisek O / X', { _mode: 'pair', pb: r.name });
    if (t.id === 'chain-b') add('retez', 'Řetězové převody', { ch: r.name, _mode: 'check' });
    if (t.id === 'vbelt') add('remen', 'Řemenové převody', { prof: r.name, _mode: 'v' });
    if (/^rope-/.test(t.id)) add('lana', 'Ocelová lana a kladkostroje', { rope: t.id, d: r.d, _mode: 'check' });
    if (t.id === 'pipe-10220') add('nadoby', 'Tlakové nádoby a potrubí', { _mode: 'thin', D: r.D, s: r.t });
    return out;
  }
  SK.transfer = (calc, vals) => {
    const cur = ls.get('sk:v:' + calc, {});
    ls.set('sk:v:' + calc, Object.assign(cur, vals));
    SK.go('#/' + calc);
  };

  /* ---------------- výkresy součástí ---------------- */
  function drawing(t, r) {
    const W = 420, H = 260;
    const num = (k, d = 0) => { const v = Number(r[k]); return isFinite(v) ? v : d; };
    let b = '';
    const dt = t.draw;
    if (dt === 'profile') {
      try { const s = SK.section({ s_shape: t.id, s_prof: r.name }, 's_'); return S.svg(W, H, s.draw(W, H, { pad: 46 })); } catch (e) { return ''; }
    }
    if (dt === 'thread') {
      const d = num('d') || 20, P = num('P') || d / 8, d3 = num('d3') || d - 1.23 * P;
      const sc = 150 / d, x0 = 60, y0 = 130, L = 300;
      const R = (d * sc) / 2, r3 = (d3 * sc) / 2, p = Math.max(P * sc, 6);
      const top = [], bot = [];
      for (let x = 0; x <= L; x += p) { top.push([x0 + x, y0 - R], [x0 + x + p / 2, y0 - r3]); bot.push([x0 + x, y0 + R], [x0 + x + p / 2, y0 + r3]); }
      b += S.rect(x0, y0 - r3, L, 2 * r3, 'pt pf') + S.pline(top, 'pt') + S.pline(bot, 'pt') + S.line(x0 - 15, y0, x0 + L + 15, y0, 'cl');
      b += S.dim(x0 + L + 20, y0 + R, x0 + L + 20, y0 - R, 'd = ' + n(d), -12) + S.dim(x0 - 20, y0 + r3, x0 - 20, y0 - r3, 'd₃ = ' + n(d3, 2), 12) + S.dim(x0, y0 - R - 6, x0 + p, y0 - R - 6, 'P', 14);
      return S.svg(W, H, b);
    }
    if (dt === 'bolt' || dt === 'socket' || dt === 'csk') {
      const d = num('d', 12), sc = 120 / Math.max(num('s', 0) || num('dk', 0) || d * 1.6, d), x0 = 150, y0 = 70;
      const dd = d * sc, L = 150;
      if (dt === 'bolt') { const s = num('s') * sc, k = num('k') * sc; b += S.rect(x0 - s / 2, y0 - k, s, k, 'pt pf') + S.line(x0 - s / 6, y0 - k, x0 - s / 6, y0, 'pt thin') + S.line(x0 + s / 6, y0 - k, x0 + s / 6, y0, 'pt thin') + S.dim(x0 + s / 2, y0, x0 + s / 2, y0 - k, 'k', -12) + S.dim(x0 - s / 2, y0 - k, x0 + s / 2, y0 - k, 's = ' + n(num('s')), 14); }
      if (dt === 'socket') { const dk = num('dk') * sc, k = num('k') * sc; b += S.rect(x0 - dk / 2, y0 - k, dk, k, 'pt pf') + S.rect(x0 - (num('s') * sc) / 2, y0 - k, num('s') * sc, k * 0.6, 'pt bgf') + S.dim(x0 - dk / 2, y0 - k, x0 + dk / 2, y0 - k, 'd_k = ' + n(num('dk')), 14) + S.dim(x0 + dk / 2, y0, x0 + dk / 2, y0 - k, 'k', -12); }
      if (dt === 'csk') { const dk = num('dk') * sc, k = num('k') * sc; b += S.poly([[x0 - dk / 2, y0 - k], [x0 + dk / 2, y0 - k], [x0 + dd / 2, y0], [x0 - dd / 2, y0]], 'pt pf') + S.dim(x0 - dk / 2, y0 - k, x0 + dk / 2, y0 - k, 'd_k = ' + n(num('dk')), 14) + S.text(x0 + dk / 2 + 6, y0 - k / 2, '90°', 'txs', 'start'); }
      b += S.rect(x0 - dd / 2, y0, dd, L, 'pt sec');
      for (let y = y0 + L * 0.45; y < y0 + L; y += 5) b += S.line(x0 - dd / 2, y, x0 + dd / 2, y + 2.5, 'pt thin');
      b += S.line(x0, y0 - 50, x0, y0 + L + 14, 'cl') + S.dim(x0 - dd / 2, y0 + L, x0 + dd / 2, y0 + L, r.name || 'd', -14);
      b += S.text(300, 90, esc(r.name || ''), 'txa', 'start') + S.text(300, 112, t.norm.split(',')[0], 'txs', 'start');
      return S.svg(W, H, b);
    }
    if (dt === 'nut') {
      const s = num('s', 24), m = num('m', 12), e = s / Math.cos(Math.PI / 6), sc = 110 / e, cx = 110, cy = 130;
      const R = (e * sc) / 2;
      b += S.poly([0, 1, 2, 3, 4, 5].map((k) => [cx + R * Math.cos(k * Math.PI / 3), cy + R * Math.sin(k * Math.PI / 3)]), 'pt pf') + S.circ(cx, cy, (num('d', 12) * sc) / 2, 'pt bgf');
      b += S.dim(cx + R + 8, cy + (s * sc) / 2, cx + R + 8, cy - (s * sc) / 2, 's = ' + n(s), -10);
      const x2 = 270, w = e * sc, hh = m * sc;
      b += S.rect(x2, cy - hh / 2, w, hh, 'pt pf') + S.line(x2 + w / 4, cy - hh / 2, x2 + w / 4, cy + hh / 2, 'pt thin') + S.line(x2 + (3 * w) / 4, cy - hh / 2, x2 + (3 * w) / 4, cy + hh / 2, 'pt thin');
      b += S.dim(x2 + w, cy + hh / 2, x2 + w, cy - hh / 2, 'm = ' + n(m), -12);
      return S.svg(W, H, b);
    }
    if (dt === 'washer') {
      const d1 = num('d1'), d2 = num('d2'), h = num('h'), sc = 160 / d2, cx = 120, cy = 130;
      b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - (d2 * sc) / 2},${cy} a${(d2 * sc) / 2},${(d2 * sc) / 2} 0 1,0 ${d2 * sc},0 a${(d2 * sc) / 2},${(d2 * sc) / 2} 0 1,0 ${-d2 * sc},0 M${cx - (d1 * sc) / 2},${cy} a${(d1 * sc) / 2},${(d1 * sc) / 2} 0 1,0 ${d1 * sc},0 a${(d1 * sc) / 2},${(d1 * sc) / 2} 0 1,0 ${-d1 * sc},0z"/>`;
      b += S.dim(cx - (d2 * sc) / 2, cy + (d2 * sc) / 2 + 6, cx + (d2 * sc) / 2, cy + (d2 * sc) / 2 + 6, 'd₂ = ' + n(d2), -10);
      b += S.dim(cx - (d1 * sc) / 2, cy, cx + (d1 * sc) / 2, cy, 'd₁ = ' + n(d1), 0);
      const hh = Math.max(h * sc, 4);
      b += S.rect(300, cy - hh / 2, 40, hh, 'pt sec') + S.dim(340, cy + hh / 2, 340, cy - hh / 2, 'h = ' + n(h), -12);
      return S.svg(W, H, b);
    }
    if (dt === 'hole' || dt === 'cbore') {
      const dh = num('med') || num('dh') || 10, sc = 7, cx = 200, y0 = 70, tt = 120;
      const w = dh * sc;
      if (dt === 'cbore') { const d1 = num('d1') * sc, tc = num('t') * sc; b += S.rect(40, y0, cx - d1 / 2 - 40, tc) + S.rect(cx + d1 / 2, y0, 360 - cx - d1 / 2, tc) + S.dim(cx - d1 / 2, y0 - 4, cx + d1 / 2, y0 - 4, 'Ø' + n(num('d1')), 12) + S.dim(cx + d1 / 2 + 10, y0, cx + d1 / 2 + 10, y0 + tc, 't = ' + n(num('t')), -12); b += S.rect(40, y0 + tc, cx - w / 2 - 40, tt - tc) + S.rect(cx + w / 2, y0 + tc, 360 - cx - w / 2, tt - tc); }
      else b += S.rect(40, y0, cx - w / 2 - 40, tt) + S.rect(cx + w / 2, y0, 360 - cx - w / 2, tt);
      b += S.line(cx, y0 - 20, cx, y0 + tt + 20, 'cl') + S.dim(cx - w / 2, y0 + tt, cx + w / 2, y0 + tt, 'Ø' + n(dh), -14);
      return S.svg(W, H, b);
    }
    if (dt === 'tslot') {
      const sc = 4.5, a = num('a') * sc, bb = num('b') * sc, c = num('c') * sc, h = num('h') * sc, cx = 210, y0 = 50;
      b += S.poly([[30, y0], [cx - a / 2, y0], [cx - a / 2, y0 + h - c], [cx - bb / 2, y0 + h - c], [cx - bb / 2, y0 + h], [cx + bb / 2, y0 + h], [cx + bb / 2, y0 + h - c], [cx + a / 2, y0 + h - c], [cx + a / 2, y0], [390, y0], [390, y0 + h + 40], [30, y0 + h + 40]], 'pt pf');
      b += S.dim(cx - a / 2, y0, cx + a / 2, y0, 'a = ' + n(num('a')), 12) + S.dim(cx - bb / 2, y0 + h, cx + bb / 2, y0 + h, 'b = ' + n(num('b')), -12) + S.dim(cx + bb / 2 + 10, y0 + h, cx + bb / 2 + 10, y0 + h - c, 'c', -10) + S.dim(cx - bb / 2 - 14, y0 + h, cx - bb / 2 - 14, y0, 'h', 10);
      return S.svg(W, H, b);
    }
    if (dt === 'key' || dt === 'woodruff') {
      const bk = num('b', 8), hk = num('h', 7), t1 = num('t1', 4), t2 = num('t2', 3);
      const d = dt === 'key' ? (num('dmin') + num('dmax')) / 2 : num('Dk', 20) * 1.5;
      const sc = 200 / (d * 1.5), cx = 210, cy = 140, R = (d * sc) / 2;
      b += S.circ(cx, cy, R * 1.45, 'pt pf') + S.rect(cx - (bk * sc) / 2, cy - R - t2 * sc, bk * sc, (t2 + 0.5) * sc, 'pt bgf') + S.circ(cx, cy, R, 'pt sec') + S.rect(cx - (bk * sc) / 2, cy - R, bk * sc, t1 * sc, 'pt bgf');
      b += S.rect(cx - (bk * sc) / 2, cy - R + t1 * sc - hk * sc, bk * sc, hk * sc, 'pt pf');
      b += S.dim(cx - (bk * sc) / 2, cy - R - t2 * sc, cx + (bk * sc) / 2, cy - R - t2 * sc, 'b = ' + n(bk), 12) + S.dim(cx + (bk * sc) / 2, cy - R + t1 * sc, cx + (bk * sc) / 2, cy - R + t1 * sc - hk * sc, 'h = ' + n(hk), -32);
      b += S.line(cx - R * 1.6, cy, cx + R * 1.6, cy, 'cl');
      return S.svg(W, H, b);
    }
    if (dt === 'spline') {
      const N = num('N', 6), d = num('d', 23), Dd = num('D', 26), B = num('B', 6), sc = 200 / Dd, cx = 210, cy = 130;
      const Ri = (d * sc) / 2, Ro = (Dd * sc) / 2, hb = (B * sc) / 2;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a0 = (i * 2 * Math.PI) / N;
        const ang = (r0, side) => a0 + side * Math.asin(Math.min(1, hb / r0));
        pts.push([cx + Ri * Math.cos(ang(Ri, -1)), cy + Ri * Math.sin(ang(Ri, -1))], [cx + Ro * Math.cos(ang(Ro, -1)), cy + Ro * Math.sin(ang(Ro, -1))],
          [cx + Ro * Math.cos(ang(Ro, 1)), cy + Ro * Math.sin(ang(Ro, 1))], [cx + Ri * Math.cos(ang(Ri, 1)), cy + Ri * Math.sin(ang(Ri, 1))]);
        const a1 = a0 + Math.PI / N;
        pts.push([cx + Ri * Math.cos(a1), cy + Ri * Math.sin(a1)]);
      }
      b += S.poly(pts, 'pt sec') + S.dim(cx - Ro, cy + Ro + 10, cx + Ro, cy + Ro + 10, 'D = ' + n(Dd), -8) + S.line(cx - Ro - 14, cy, cx + Ro + 14, cy, 'cl');
      b += S.text(cx, 20, `${N} drážek, d = ${n(d)}, B = ${n(B)}`, 'txa');
      return S.svg(W, H, b);
    }
    if (dt === 'seeger-shaft' || dt === 'seeger-bore') {
      const d = num('d1', 30), sc = 170 / d, cx = 210, cy = 135, R = (d * sc) / 2, w = Math.max(num('s', 1) * sc * 3, 9);
      const shaftR = dt === 'seeger-shaft' ? R * 0.92 : R * 1.08;
      b += `<path class="pt sec" d="M${cx + shaftR * Math.cos(-1.2)},${cy + shaftR * Math.sin(-1.2)} A${shaftR},${shaftR} 0 1,0 ${cx + shaftR * Math.cos(-1.94)},${cy + shaftR * Math.sin(-1.94)}" fill="none" style="stroke-width:${w}"/>`;
      b += S.circ(cx + shaftR * Math.cos(-1.3), cy + shaftR * Math.sin(-1.3), 4, 'pt bgf') + S.circ(cx + shaftR * Math.cos(-1.84), cy + shaftR * Math.sin(-1.84), 4, 'pt bgf');
      b += S.dim(cx - R, cy + R + 12, cx + R, cy + R + 12, 'd₁ = ' + n(d), -8) + S.text(cx, cy, dt === 'seeger-shaft' ? 'DIN 471' : 'DIN 472', 'txa');
      return S.svg(W, H, b);
    }
    if (dt === 'pin' || dt === 'springpin' || dt === 'rivet') {
      const d = num('d', 8), sc = 60 / d, x0 = 80, cy = 120, L = 260, dd = d * sc;
      if (dt === 'rivet') { const dk = num('dk') * sc, k = num('k') * sc; b += `<path class="pt pf" d="M${x0},${cy - dk / 2} A${k},${dk / 2} 0 0,0 ${x0},${cy + dk / 2} Z"/>`; b += S.rect(x0, cy - dd / 2, L, dd, 'pt sec') + S.dim(x0 - k, cy + dk / 2 + 8, x0, cy + dk / 2 + 8, 'k', -8); }
      else b += S.rect(x0, cy - dd / 2, L, dd, 'pt sec');
      if (dt === 'springpin') { b += S.line(x0, cy - dd * 0.35, x0 + L, cy - dd * 0.35, 'pt thin dash') + S.circ(370, cy, dd / 2, 'pt sec') + S.circ(370, cy, dd / 2 - Math.max(num('s') * sc, 2), 'pt bgf') + S.rect(366, cy - dd / 2 - 1, 8, Math.max(num('s') * sc, 3) + 2, 'pt bgf'); }
      b += S.line(x0 - 20, cy, x0 + L + 20, cy, 'cl') + S.dim(x0 + L + 10, cy + dd / 2, x0 + L + 10, cy - dd / 2, 'd = ' + n(d), -10);
      return S.svg(W, H, b);
    }
    if (dt === 'bearing') {
      const d = num('d'), Dd = num('D'), B = num('B'), sc = 200 / Dd, cx = 150, cy = 130;
      const Ro = (Dd * sc) / 2, Ri = (d * sc) / 2, w = B * sc, rm = (Ro + Ri) / 2, rb = (Ro - Ri) * 0.28;
      [[cy - Ro, cy - rm - rb * 0.6], [cy - rm + rb * 0.6, cy - Ri], [cy + rm + rb * 0.6, cy + Ro], [cy + Ri, cy + rm - rb * 0.6]].forEach(([a, c]) => { b += S.rect(cx - w / 2, Math.min(a, c), w, Math.abs(c - a), 'pt pf'); });
      if (t.type === 'taper') b += S.poly([[cx - rb, cy - rm - rb], [cx + rb, cy - rm - rb * 0.6], [cx + rb, cy - rm + rb * 0.6], [cx - rb, cy - rm + rb]], 'pt sec') + S.poly([[cx - rb, cy + rm - rb], [cx + rb, cy + rm - rb * 0.6], [cx + rb, cy + rm + rb * 0.6], [cx - rb, cy + rm + rb]], 'pt sec');
      else b += S.circ(cx, cy - rm, rb, 'pt sec') + S.circ(cx, cy + rm, rb, 'pt sec');
      b += S.line(cx - w, cy, cx + w, cy, 'cl') + S.dim(cx + w / 2 + 14, cy + Ro, cx + w / 2 + 14, cy - Ro, 'D = ' + n(Dd), -10) + S.dim(cx - w / 2 - 14, cy + Ri, cx - w / 2 - 14, cy - Ri, 'd = ' + n(d), 10) + S.dim(cx - w / 2, cy + Ro + 6, cx + w / 2, cy + Ro + 6, 'B', -10);
      b += S.text(320, 110, esc(r.name), 'txa', 'start') + S.text(320, 132, 'C = ' + n(num('C')) + ' kN', 'tx', 'start') + S.text(320, 152, 'C₀ = ' + n(num('C0')) + ' kN', 'tx', 'start');
      return S.svg(W, H, b);
    }
    if (dt === 'chain') {
      const p = num('p', 12.7), d1 = num('d1', 8), sc = 90 / p, y = 130, x0 = 60;
      for (let i = 0; i < 4; i++) {
        const xa = x0 + i * p * sc, xb = xa + p * sc, rr = (d1 * sc) / 2;
        b += `<rect class="pt pf" x="${xa - rr * 1.2}" y="${y - rr * 1.3}" width="${p * sc + 2.4 * rr}" height="${2.6 * rr}" rx="${rr * 1.2}"/>`;
        b += S.circ(xa, y, rr, 'pt sec') + S.circ(xb, y, rr, 'pt sec');
      }
      b += S.dim(x0, y + 50, x0 + p * sc, y + 50, 'p = ' + n(p), -10) + S.dim(x0 + 3 * p * sc + 30, y + (d1 * sc) / 2, x0 + 3 * p * sc + 30, y - (d1 * sc) / 2, 'd₁', -8);
      return S.svg(W, H, b);
    }
    if (dt === 'vbelt') {
      const bw = num('bw', 11), h = num('h', 10), sc = 14, cx = 210, y0 = 70;
      const top = bw * sc * 1.13, bot = top - 2 * h * sc * Math.tan((20 * Math.PI) / 180);
      b += S.poly([[cx - top / 2, y0], [cx + top / 2, y0], [cx + bot / 2, y0 + h * sc], [cx - bot / 2, y0 + h * sc]], 'pt sec');
      b += S.dim(cx - top / 2, y0, cx + top / 2, y0, 'b ≈ ' + n(bw * 1.13, 1), 12) + S.dim(cx + top / 2 + 10, y0 + h * sc, cx + top / 2 + 10, y0, 'h = ' + n(h), -12) + S.text(cx, y0 + h * sc + 30, '40°', 'txs');
      return S.svg(W, H, b);
    }
    if (dt === 'pipe' || dt === 'rope' || dt === 'flange') {
      const cx = 210, cy = 130;
      if (dt === 'pipe') { const Dp = num('D'), t0 = num('t'), sc = 190 / Dp, R = (Dp * sc) / 2, ri = ((Dp - 2 * t0) * sc) / 2; b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 M${cx - ri},${cy} a${ri},${ri} 0 1,0 ${2 * ri},0 a${ri},${ri} 0 1,0 ${-2 * ri},0z"/>` + S.dim(cx - R, cy + R + 10, cx + R, cy + R + 10, 'D = ' + n(Dp), -8); }
      if (dt === 'rope') { const R = 90, rs = R / 3; b += S.circ(cx, cy, rs * 0.95, 'pt pf'); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, sx = cx + 2 * rs * Math.cos(a), sy = cy + 2 * rs * Math.sin(a); b += S.circ(sx, sy, rs, 'pt sec'); for (let j = 0; j < 6; j++) b += S.circ(sx + rs * 0.62 * Math.cos(j * Math.PI / 3), sy + rs * 0.62 * Math.sin(j * Math.PI / 3), rs * 0.3, 'pt thin'); } b += S.dim(cx - R, cy + R + 8, cx + R, cy + R + 8, 'd = ' + n(num('d')), -8); }
      if (dt === 'flange') { const Dd = num('D'), k = num('k'), nn = num('n', 4), dh = num('d2', 18), sc = 200 / Dd; b += S.circ(cx, cy, (Dd * sc) / 2, 'pt pf') + S.circ(cx, cy, (k * sc) / 2, 'cl') + S.circ(cx, cy, (Dd * sc) / 4, 'pt bgf'); for (let i = 0; i < nn; i++) { const a = (i * 2 * Math.PI) / nn + Math.PI / nn; b += S.circ(cx + (k * sc) / 2 * Math.cos(a), cy + (k * sc) / 2 * Math.sin(a), (dh * sc) / 2, 'pt bgf'); } b += S.dim(cx - (Dd * sc) / 2, cy + (Dd * sc) / 2 + 8, cx + (Dd * sc) / 2, cy + (Dd * sc) / 2 + 8, 'D = ' + n(Dd), -8) + S.text(cx, 18, `${nn} × ${esc(r.bolt)} na Ø k = ${n(k)}`, 'txa'); }
      return S.svg(W, H, b);
    }
    return '';
  }

  /* ---------------- vykreslení ---------------- */
  function cellVal(v) { return v === null || v === undefined || v === '' ? '–' : typeof v === 'number' ? n(v, 3) : esc(v); }

  function render(view, args) {
    const tabs = allTables();
    const hid = hidden();
    const groups = groupsOf(tabs);
    let tid = args[0] || '', rsel = args[1] || '';
    let gsel = '';
    if (tid.startsWith('@')) { gsel = tid.slice(1); tid = ''; }
    const t = tabs.find((x) => x.id === tid);
    document.title = (t ? t.name + ' | ' : '') + 'Tabulky a normy | Strojařské výpočty';
    view.innerHTML = `<div class="lib">
      <div class="cat-head" style="--c:#495057"><a href="#/" class="crumb">← Přehled výpočtů</a>
        <div class="cat-title"><div class="tile-ico lg">${SK.icon('table')}</div><div><h1>Tabulky a normy</h1><p class="sub">Databanka materiálů, hutních profilů a normalizovaných prvků dle ČSN, EN, ISO a DIN – ${tabs.length} tabulek, ${tabs.reduce((s, x) => s + x.rows.length, 0)} položek</p></div></div></div>
      <div class="lib-grid">
        <aside class="panel lib-tree">
          <input type="search" id="libQ" placeholder="Norma, ČSN, název, rozměr, poznámka…" autocomplete="off">
          <div id="libTree"></div>
          <details class="lib-hide"><summary>Skrýt / zobrazit skupiny</summary><div>${groups.map((g) => `<label class="f-chk"><input type="checkbox" data-hg="${esc(g)}"${hid.has(g) ? '' : ' checked'}> ${esc(g)}</label>`).join('')}</div></details>
        </aside>
        <section class="lib-main" id="libMain"></section>
      </div></div>`;
    const tree = $('#libTree', view), main = $('#libMain', view);
    const paintTree = (q) => {
      const words = norm(q).split(/\s+/).filter(Boolean);
      let h = '';
      groups.filter((g) => !hid.has(g)).forEach((g) => {
        const inG = tabs.filter((x) => x.group === g && (!words.length || words.every((w) => norm([x.name, x.norm, x.csn, x.keywords, x.sub, SK.notes.get('tab:' + x.id)].join(' ')).includes(w))));
        if (!inG.length) return;
        const subs = [...new Set(inG.map((x) => x.sub || ''))];
        h += `<details class="lt-g"${words.length || g === (t && t.group) || g === gsel ? ' open' : ''}><summary>${esc(g)} <small>${inG.length}</small></summary>`;
        subs.forEach((s) => {
          if (s) h += `<div class="lt-s">${esc(s)}</div>`;
          inG.filter((x) => (x.sub || '') === s).forEach((x) => { h += `<a href="#/tabulky/${encodeURIComponent(x.id)}" class="${x.id === tid ? 'on' : ''}">${esc(x.name.replace(/^Materiály – /, ''))}<small>${esc(x.norm.split(',')[0])}</small></a>`; });
        });
        h += '</details>';
      });
      tree.innerHTML = h || '<p class="muted small-p">Nic nenalezeno.</p>';
    };
    const q = $('#libQ', view);
    q.value = ls.get('sk:lib:q', '') || '';
    paintTree(q.value);
    q.addEventListener('input', () => { ls.set('sk:lib:q', q.value); paintTree(q.value); if (!t) paintHome(q.value); });
    $$('[data-hg]', view).forEach((c) => c.addEventListener('change', () => {
      const s = hidden(); if (c.checked) s.delete(c.dataset.hg); else s.add(c.dataset.hg);
      ls.set('sk:lib:hidden', [...s]); render(view, args);
    }));

    const itemLink = (f) => {
      const tt = tabs.find((x) => x.id === f.t);
      return tt ? `<a class="lib-item" href="#/tabulky/${encodeURIComponent(f.t)}/${encodeURIComponent(f.r)}"><b>${esc(f.r)}</b><small>${esc(tt.name)}</small></a>` : '';
    };
    function paintHome(qv) {
      const words = norm(qv || '').split(/\s+/).filter(Boolean);
      let h = '';
      if (words.length) {
        const hits = [];
        tabs.filter((x) => !hid.has(x.group)).forEach((x) => {
          const tableHit = words.every((w) => norm([x.name, x.norm, x.csn, x.keywords, SK.notes.get('tab:' + x.id)].join(' ')).includes(w));
          if (tableHit) hits.push(`<a class="lib-item" href="#/tabulky/${encodeURIComponent(x.id)}"><b>${esc(x.name)}</b><small>${esc(x.norm)}${x.csn ? ' · ČSN ' + esc(x.csn) : ''}</small></a>`);
          x.rows.forEach((r) => {
            const rn = rowName(x, r);
            if (words.every((w) => norm(rn + ' ' + SK.notes.get('row:' + x.id + '|' + rn) + ' ' + (r.note || '')).includes(w))) hits.push(itemLink({ t: x.id, r: rn }));
          });
        });
        h += `<section class="panel"><h2 class="p-t">Výsledky hledání (${hits.length})</h2><div class="lib-items">${hits.slice(0, 120).join('') || '<p class="muted">Nic nenalezeno.</p>'}</div></section>`;
      }
      const fv = favs(), rc = ls.get('sk:lib:recent', []);
      h += `<section class="panel"><h2 class="p-t">★ Oblíbené položky</h2><div class="lib-items">${fv.map(itemLink).join('') || '<p class="muted small-p">Položku přidáte hvězdičkou v řádku tabulky.</p>'}</div></section>`;
      if (rc.length) h += `<section class="panel"><h2 class="p-t">🕘 Naposledy vybrané součásti</h2><div class="lib-items">${rc.map(itemLink).join('')}</div></section>`;
      h += '<div class="tile-grid cats">' + groups.filter((g) => !hid.has(g) && (!gsel || g === gsel)).map((g) => {
        const inG = tabs.filter((x) => x.group === g);
        return `<a class="tile cat" href="#/tabulky/${encodeURIComponent(inG[0].id)}" style="--c:#495057"><div class="tile-body"><h3>${esc(g)}</h3><ul class="tile-sub">${[...new Set(inG.map((x) => x.sub).filter(Boolean))].slice(0, 8).map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div><span class="tile-count">${inG.length} tabulek · ${inG.reduce((s, x) => s + x.rows.length, 0)} položek</span></a>`;
      }).join('') + '</div>';
      main.innerHTML = h;
    }
    if (!t) { paintHome(q.value); return; }

    // tabulka
    const rows = t.rows;
    let sel = rows.find((r) => rowName(t, r) === rsel) || rows[0];
    const paintTable = () => {
      const sn = sel ? rowName(t, sel) : '';
      const draw = sel ? drawing(t, sel) : '';
      const tr = sel ? transfers(t, sel) : [];
      main.innerHTML = `
        <section class="panel lib-head">
          <div class="lib-h1"><h2>${esc(t.name)}</h2><div class="lib-badges">${t.norm ? `<span class="tile-norm">${esc(t.norm)}</span>` : ''}${t.csn ? `<span class="tile-norm">ČSN ${esc(t.csn)}</span>` : ''}<span class="tile-norm">${esc(t.group)}${t.sub ? ' › ' + esc(t.sub) : ''}</span></div></div>
          ${t.use ? `<p class="muted">${esc(t.use)}</p>` : ''}
          <div class="lib-act"><button class="btn sm" id="libCsv">⬇ CSV</button><button class="btn sm ghost" id="libPrint">⎙ Tisk tabulky</button></div>
          <details class="lib-note"${SK.notes.get('tab:' + t.id) ? ' open' : ''}><summary>📝 Moje poznámka k tabulce</summary><textarea id="tabNote" rows="2" placeholder="Vlastní poznámka (ukládá se v prohlížeči, export v Admin režimu)">${esc(SK.notes.get('tab:' + t.id))}</textarea></details>
        </section>
        ${sel ? `<section class="panel lib-sel">
          <div class="lib-sel-draw">${draw || '<div class="muted small-p">Bez výkresu.</div>'}</div>
          <div class="lib-sel-info"><h3>${esc(sn)} ${`<button class="star${isFav(t.id, sn) ? ' on' : ''}" id="selFav" title="Oblíbené">★</button>`}</h3>
            <table class="tbl">${t.cols.slice(1).map((c) => `<tr><td>${sub(c.t)}</td><td class="num">${cellVal(sel[c.k])} ${c.u ? esc(c.u) : ''}</td></tr>`).join('')}</table>
            ${sel.note ? `<p class="muted small-p">${esc(sel.note)}</p>` : ''}
            ${tr.length ? `<div class="lib-transfer"><b>Přenést do výpočtu:</b>${tr.map((x, i) => `<button class="btn sm primary" data-tr="${i}">${esc(x.label)} →</button>`).join('')}</div>` : ''}
            <textarea id="rowNote" rows="2" placeholder="Poznámka k položce ${esc(sn)}">${esc(SK.notes.get('row:' + t.id + '|' + sn))}</textarea>
          </div></section>` : ''}
        <section class="panel"><div class="tbl-wrap lib-tbl-wrap"><table class="tbl data lib-tbl"><thead><tr><th></th>${t.cols.map((c) => `<th>${sub(c.t)}${c.u ? `<br><small>${esc(c.u)}</small>` : ''}</th>`).join('')}</tr></thead><tbody>
          ${rows.map((r, i) => { const rn = rowName(t, r); return `<tr data-ri="${i}" class="${r === sel ? 'hl' : ''}"><td><button class="star sm${isFav(t.id, rn) ? ' on' : ''}" data-fv="${i}">★</button></td>${t.cols.map((c) => `<td>${cellVal(r[c.k])}</td>`).join('')}</tr>`; }).join('')}
        </tbody></table></div></section>`;
      $$('tr[data-ri]', main).forEach((trEl) => trEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-fv]')) return;
        sel = rows[Number(trEl.dataset.ri)];
        pushRecent(t.id, rowName(t, sel));
        history.replaceState(null, '', '#/tabulky/' + encodeURIComponent(t.id) + '/' + encodeURIComponent(rowName(t, sel)));
        const y = window.scrollY; paintTable(); window.scrollTo(0, y);
      }));
      $$('[data-fv]', main).forEach((b) => b.addEventListener('click', () => { const r = rows[Number(b.dataset.fv)]; b.classList.toggle('on', toggleFav(t.id, rowName(t, r))); }));
      const sf = $('#selFav', main);
      if (sf) sf.addEventListener('click', () => { sf.classList.toggle('on', toggleFav(t.id, sn)); paintTable(); });
      $$('[data-tr]', main).forEach((b) => b.addEventListener('click', () => { const x = tr[Number(b.dataset.tr)]; SK.transfer(x.calc, x.vals); }));
      $('#tabNote', main).addEventListener('input', (e) => SK.notes.set('tab:' + t.id, e.target.value));
      const rn = $('#rowNote', main);
      if (rn) rn.addEventListener('input', (e) => SK.notes.set('row:' + t.id + '|' + sn, e.target.value));
      $('#libCsv', main).addEventListener('click', () => {
        const lines = [t.cols.map((c) => c.t + (c.u ? ' [' + c.u + ']' : '')).join(';'), ...rows.map((r) => t.cols.map((c) => String(r[c.k] ?? '').replace('.', ',')).join(';'))];
        SK.store.download(t.id + '.csv', '﻿' + lines.join('\r\n'), 'text/csv');
      });
      $('#libPrint', main).addEventListener('click', () => window.print());
    };
    if (sel && rsel) pushRecent(t.id, rowName(t, sel));
    paintTable();
  }

  SK.routes.tabulky = render;
  SK.catPages.tabulky = (view) => render(view, []);
  SK.libTables = allTables;

  /* vyhledávání na úvodní stránce: tabulky a položky */
  SK.searchProviders.push((words, hit) => {
    const out = [];
    const hid = hidden();
    allTables().forEach((t) => {
      if (hid.has(t.group)) return;
      if (hit([t.name, t.norm, t.csn, t.keywords].join(' '))) out.push({ href: '#/tabulky/' + encodeURIComponent(t.id), title: t.name, sub: t.norm + (t.csn ? ' · ČSN ' + t.csn : ''), icon: 'table', color: '#495057', kind: 'Tabulka' });
      t.rows.forEach((r) => {
        const rn = rowName(t, r);
        if (out.length < 60 && words.length && hit(rn) && words.some((w) => /\d/.test(w))) out.push({ href: '#/tabulky/' + encodeURIComponent(t.id) + '/' + encodeURIComponent(rn), title: rn, sub: t.name, icon: 'table', color: '#495057', kind: 'Položka' });
      });
    });
    return out;
  });
  SK.catInfo = SK.catInfo || {};
  SK.catInfo.tabulky = () => { const t = allTables(); return { count: t.length + ' tabulek', subs: groupsOf(t) }; };
  SK.navExtra.tabulky = [{ id: 'tabulky', href: '#/tabulky', title: 'Knihovna tabulek a norem', sub: 'Materiály, profily, spojovací materiál, ložiska…', icon: 'table' }];
})();
