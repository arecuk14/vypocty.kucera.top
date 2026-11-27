/* ==========================================================================
   Strojařské výpočty – JÁDRO
   Registr kalkulaček, formátování čísel, SVG kreslicí knihovna,
   sdílené průřezové charakteristiky.  (bez závislosti na DOM)
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});

  SK.calcs = [];
  SK.cats = [
    { id: 'svary', title: 'Svary', color: '#e8590c', icon: 'weld', desc: 'Tupé, koutové, obvodové a děrové svary dle ČSN EN 1993-1-8' },
    { id: 'pevnost', title: 'Nosníky a pevnost', color: '#1c7ed6', icon: 'beam', desc: 'Základní namáhání, průřezy, krut, vzpěr, nosníky, síly' },
    { id: 'spoje', title: 'Šrouby a spoje', color: '#7048e8', icon: 'bolt', desc: 'Šroubové spoje, pohybové šrouby, nalisované spoje' },
    { id: 'hridele', title: 'Hřídele, pera a kolíky', color: '#0ca678', icon: 'key', desc: 'Pera, klíny, drážkování, čepy, kolíky, nýty' },
    { id: 'pruziny', title: 'Pružiny', color: '#d6336c', icon: 'spring', desc: 'Tlačné, tažné, zkrutné, talířové a listové pružiny' },
    { id: 'prevody', title: 'Ozubená kola a převody', color: '#f08c00', icon: 'gear', desc: 'Čelní, kuželová a šneková kola, řetězy, řemeny' },
    { id: 'loziska', title: 'Valivá ložiska a lana', color: '#2f9e44', icon: 'bearing', desc: 'Trvanlivost ložisek ISO 281, ocelová lana, kladkostroje' },
    { id: 'plechy', title: 'Rozviny a ohýbání plechů', color: '#5c7cfa', icon: 'sheet', desc: 'Ohyb a stříhání plechů, rozviny plášťů a přechodů' },
    { id: 'tabulky', title: 'Tabulky a normy', color: '#495057', icon: 'table', desc: 'Materiály, profily, spojovací materiál, ložiska, závity' },
    { id: 'tolerance', title: 'Tolerance a uložení ISO', color: '#1098ad', icon: 'tolerance', desc: 'ISO 286 – úchylky, uložení, zpětné hledání, návrh uložení' },
    { id: 'jednotky', title: 'Převody jednotek', color: '#9c36b5', icon: 'units', desc: 'Technické jednotky, SI, číselné soustavy, tvrdosti' },
    { id: 'vlastni', title: 'Vlastní výpočty', color: '#868e96', icon: 'custom', desc: 'Výpočty vytvořené v Tvůrci výpočtů (Admin)' },
  ];

  SK.register = (def) => { SK.calcs.push(def); };
  SK.get = (id) => SK.calcs.find((c) => c.id === id);
  SK.routes = SK.routes || {};      // vlastní stránky (admin, knihovna tabulek…)
  SK.catPages = SK.catPages || {};  // vlastní obsah stránky kategorie
  SK.navExtra = SK.navExtra || {};  // doplňkové odkazy v menu kategorií
  SK.searchProviders = SK.searchProviders || []; // zdroje pro globální vyhledávání

  /* ---------------- čísla ---------------- */
  const LOC = 'cs-CZ';
  /** formát čísla s automatickým počtem desetinných míst (nebo pevně d) */
  SK.n = function (x, d) {
    if (x === null || x === undefined || Number.isNaN(x)) return '—';
    if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
    const a = Math.abs(x);
    if (a !== 0 && (a < 1e-4 || a >= 1e10)) {
      const e = Math.floor(Math.log10(a));
      const m = x / 10 ** e;
      return SK.n(m, 3) + '·10<sup>' + String(e).replace('-', '−') + '</sup>';
    }
    if (d === undefined) d = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 3 : 4;
    return x.toLocaleString(LOC, { minimumFractionDigits: 0, maximumFractionDigits: d }).replace('-', '−');
  };
  /** pevný počet desetinných míst */
  SK.nf = (x, d = 2) => (isFinite(x) ? x.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−') : '—');
  /** číslo se znaménkem (úchylky) */
  SK.ns = (x, d) => (x > 0 ? '+' : '') + SK.n(x, d);
  /** převod textu na číslo (podporuje desetinnou čárku a mezery) */
  SK.num = (s) => {
    if (typeof s === 'number') return s;
    if (s === null || s === undefined) return NaN;
    const t = String(s).replace(/\s/g, '').replace(',', '.');
    return t === '' ? NaN : Number(t);
  };
  SK.rad = (d) => (d * Math.PI) / 180;
  SK.deg = (r) => (r * 180) / Math.PI;
  SK.ceilStd = (x, arr) => { const r = arr.find((a) => a >= x - 1e-9); return r === undefined ? null : r; };
  SK.interp = (x, xs, ys) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
    for (let i = 1; i < xs.length; i++) {
      if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
    }
    return ys[ys.length - 1];
  };
  /** stav využití: ok ≤ 85 %, warn ≤ 100 %, bad > 100 % */
  SK.status = (u) => (u <= 0.85 ? 'ok' : u <= 1.0000001 ? 'warn' : 'bad');

  /* ---------------- materiály ---------------- */
  SK.mat = (key) => SK.data.materials[key] || SK.data.materials.S235JR;
  SK.matOptions = (filter) => Object.values(SK.data.materials)
    .filter(filter || (() => true))
    .map((m) => [m.key, m.name + (m.csn && m.csn !== '—' ? ' · ' + m.csn : '')]);
  SK.inMat = (id = 'mat', label = 'Materiál', value = 'S235JR', extra = {}) =>
    Object.assign({ id, label, type: 'select', options: () => SK.matOptions(), value }, extra);
  /** mezní napětí materiálu pro tah, tlak, smyk */
  SK.limits = (m) => ({
    t: m.brittle ? m.Rm : m.Re, tN: m.brittle ? 'R<sub>m</sub>' : 'R<sub>e</sub>',
    c: m.brittle ? m.Rmd : m.Re, cN: m.brittle ? 'R<sub>md</sub>' : 'R<sub>e</sub>',
    s: m.brittle ? m.tauB : 0.577 * m.Re, sN: m.brittle ? 'τ<sub>B</sub>' : '0,577·R<sub>e</sub>',
  });
  SK.matInfo = (m) => `${m.name} – R<sub>m</sub> = ${m.Rm} MPa, ${m.brittle ? 'křehký materiál (bez meze kluzu)' : 'R<sub>e</sub> = ' + m.Re + ' MPa'}, E = ${SK.n(m.E)} MPa`;

  /* ======================================================================
     SVG KRESLICÍ KNIHOVNA
     třídy: pt (obrys), pf (výplň součásti), hf (šrafy), fc (síla), rx (reakce),
            mo (moment), dm (kóta), cl (osa), tx (text), ax (osa grafu)
     ====================================================================== */
  const r2 = (v) => Math.round(v * 100) / 100;
  const S = (SK.S = {});
  let uid = 0;
  S.svg = (w, h, body, cls = '') => {
    const id = 'h' + ++uid;
    return `<svg class="sk ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">` +
      `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<line x1="0" y1="0" x2="0" y2="7" class="hatch"/></pattern></defs>` +
      body.replace(/url\(#H\)/g, `url(#${id})`) + '</svg>';
  };
  S.line = (x1, y1, x2, y2, c = 'pt') => `<line class="${c}" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"/>`;
  S.rect = (x, y, w, h, c = 'pt pf') => `<rect class="${c}" x="${r2(Math.min(x, x + w))}" y="${r2(Math.min(y, y + h))}" width="${r2(Math.abs(w))}" height="${r2(Math.abs(h))}"/>`;
  S.circ = (cx, cy, r, c = 'pt pf') => `<circle class="${c}" cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(Math.max(r, 0))}"/>`;
  S.path = (d, c = 'pt') => `<path class="${c}" d="${d}"/>`;
  S.pts = (pts) => pts.map((p) => r2(p[0]) + ',' + r2(p[1])).join(' ');
  S.poly = (pts, c = 'pt pf') => `<polygon class="${c}" points="${S.pts(pts)}"/>`;
  S.pline = (pts, c = 'pt') => `<polyline class="${c}" fill="none" points="${S.pts(pts)}"/>`;
  S.text = (x, y, t, c = 'tx', a = 'middle', rot = 0) =>
    `<text class="${c}" x="${r2(x)}" y="${r2(y)}" text-anchor="${a}"${rot ? ` transform="rotate(${r2(rot)} ${r2(x)} ${r2(y)})"` : ''}>${t}</text>`;
  /** šipka – hrot v bodě (x,y) ve směru úhlu ang [rad] */
  S.head = (x, y, ang, c = 'fc', s = 10) => {
    const w = s * 0.38;
    const bx = x - s * Math.cos(ang), by = y - s * Math.sin(ang);
    return S.poly([[x, y], [bx - w * Math.sin(ang), by + w * Math.cos(ang)], [bx + w * Math.sin(ang), by - w * Math.cos(ang)]], c + 'h');
  };
  S.arrow = (x1, y1, x2, y2, c = 'fc', s = 11) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1) return '';
    const k = Math.max(0, L - s * 0.8) / L;
    return S.line(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, c) + S.head(x2, y2, a, c, s);
  };
  /** kóta mezi body s odsazením off (kladné = vlevo od směru 1→2) */
  S.dim = (x1, y1, x2, y2, t, off = 0, c = 'dm', tpos = 0.5) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 0.5) return '';
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const nx = uy, ny = -ux;
    const a1 = [x1 + nx * off, y1 + ny * off], a2 = [x2 + nx * off, y2 + ny * off];
    const sg = off >= 0 ? 1 : -1;
    let o = '';
    if (Math.abs(off) > 0.1) {
      o += S.line(x1 + nx * 2 * sg, y1 + ny * 2 * sg, a1[0] + nx * 4 * sg, a1[1] + ny * 4 * sg, c + ' ext');
      o += S.line(x2 + nx * 2 * sg, y2 + ny * 2 * sg, a2[0] + nx * 4 * sg, a2[1] + ny * 4 * sg, c + ' ext');
    }
    o += S.line(a1[0], a1[1], a2[0], a2[1], c);
    const ang = Math.atan2(uy, ux);
    if (L > 18) {
      o += S.head(a2[0], a2[1], ang, c, 8) + S.head(a1[0], a1[1], ang + Math.PI, c, 8);
    } else {
      o += S.head(a2[0], a2[1], ang + Math.PI, c, 7) + S.head(a1[0], a1[1], ang, c, 7);
    }
    if (t) {
      let deg = SK.deg(ang);
      if (deg > 89.9) deg -= 180;
      if (deg < -90.1) deg += 180;
      const mx = a1[0] + (a2[0] - a1[0]) * tpos, my = a1[1] + (a2[1] - a1[1]) * tpos;
      // text nad kótou (normála „nad“ otočeným textem)
      const rr = SK.rad(deg);
      o += S.text(mx + Math.sin(rr) * 4, my - Math.cos(rr) * 4, t, c + 't', 'middle', deg);
    }
    return o;
  };
  /** oblouková šipka (moment) – úhly ve stupních, kladný směr = ve směru hodin (souřadnice SVG) */
  S.arc = (cx, cy, r, a1, a2, c = 'mo', head = true) => {
    const p = (a) => [cx + r * Math.cos(SK.rad(a)), cy + r * Math.sin(SK.rad(a))];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
    const sweep = a2 > a1 ? 1 : 0;
    let o = `<path class="${c}" fill="none" d="M${r2(x1)},${r2(y1)} A${r2(r)},${r2(r)} 0 ${large} ${sweep} ${r2(x2)},${r2(y2)}"/>`;
    if (head) {
      const t = SK.rad(a2) + (sweep ? Math.PI / 2 : -Math.PI / 2);
      o += S.head(x2, y2, t, c, 10);
    }
    return o;
  };
  /** šrafovaný pás (zem, vetknutí) */
  S.hatchBox = (x, y, w, h) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="url(#H)" class="hbox"/>`;
  S.ground = (x, y, w) => S.hatchBox(x, y, w, 9) + S.line(x, y, x + w, y, 'pt');
  /** kloubová (pevná) podpora – vrchol v (x,y) */
  S.pin = (x, y, s = 16) => S.poly([[x, y], [x - s * 0.7, y + s], [x + s * 0.7, y + s]], 'pt sup') + S.circ(x, y, 3, 'pt bgf') + S.ground(x - s, y + s, 2 * s);
  /** posuvná podpora */
  S.roller = (x, y, s = 16) => S.poly([[x, y], [x - s * 0.7, y + s * 0.8], [x + s * 0.7, y + s * 0.8]], 'pt sup') + S.circ(x, y, 3, 'pt bgf') +
    S.circ(x - s * 0.4, y + s * 0.8 + 3, 3, 'pt bgf') + S.circ(x + s * 0.4, y + s * 0.8 + 3, 3, 'pt bgf') + S.ground(x - s, y + s * 0.8 + 6, 2 * s);
  /** vetknutí – svislá stěna na x, šrafy na straně side ('l' | 'r') */
  S.wall = (x, y1, y2, side = 'l') => (side === 'l' ? S.hatchBox(x - 12, y1, 12, y2 - y1) : S.hatchBox(x, y1, 12, y2 - y1)) + S.line(x, y1, x, y2, 'pt thick');
  S.wallH = (x1, x2, y, side = 'b') => (side === 'b' ? S.hatchBox(x1, y, x2 - x1, 12) : S.hatchBox(x1, y - 12, x2 - x1, 12)) + S.line(x1, y, x2, y, 'pt thick');
  S.label = (x, y, t, c = 'tx', a = 'middle') => S.text(x, y, t, c, a);
  /** uzavřená smyčka řemenu / řetězu kolem dvou kol (středy na společné vodorovné ose) */
  S.loop = (c1x, c2x, cy, ra, rb, c = 'belt') => {
    const a = c2x - c1x;
    const sg = Math.max(-0.999, Math.min(0.999, (rb - ra) / a)), cg = Math.sqrt(1 - sg * sg);
    const T1u = [c1x - ra * sg, cy - ra * cg], T2u = [c2x - rb * sg, cy - rb * cg];
    const T1l = [c1x - ra * sg, cy + ra * cg], T2l = [c2x - rb * sg, cy + rb * cg];
    const big2 = rb >= ra ? 1 : 0;
    const d = `M${S.pts([T1u])} L${S.pts([T2u])} A${r2(rb)},${r2(rb)} 0 ${big2} 1 ${S.pts([T2l])}` +
      ` L${S.pts([T1l])} A${r2(ra)},${r2(ra)} 0 ${1 - big2} 1 ${S.pts([T1u])}Z`;
    return { svg: `<path class="${c}" d="${d}"/>`, T1u, T2u, T1l, T2l };
  };

  /** pěkné kroky os */
  S.ticks = (min, max, n = 5) => {
    const span = max - min || 1;
    const raw = span / n;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const f = raw / mag;
    const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return out;
  };
  /**
   * Graf průběhu y(x): o = {x:[], y:[], w, h, xl, yl, cls, fmt, flip, marks:[{x,t}], pts:[{x,y,t}] }
   */
  S.plot = (o) => {
    const W = o.w || 640, H = o.h || 200;
    const m = { l: 62, r: 18, t: 20, b: 30 };
    const xs = o.x, ys = o.y;
    const x0 = o.xmin !== undefined ? o.xmin : Math.min(...xs), x1 = o.xmax !== undefined ? o.xmax : Math.max(...xs);
    let y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys);
    if (o.ymin !== undefined) y0 = Math.min(y0, o.ymin);
    if (o.ymax !== undefined) y1 = Math.max(y1, o.ymax);
    if (y1 - y0 < 1e-12) { y1 += 1; y0 -= 1; }
    const pad = (y1 - y0) * 0.12; y1 += y1 > 0 ? pad : 0; y0 -= y0 < 0 ? pad : 0;
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const X = (x) => m.l + ((x - x0) / (x1 - x0 || 1)) * pw;
    const Y = o.flip ? (y) => m.t + ((y - y0) / (y1 - y0)) * ph : (y) => m.t + ((y1 - y) / (y1 - y0)) * ph;
    const fmt = o.fmt || ((v) => SK.n(v));
    let b = '';
    S.ticks(y0, y1, 4).forEach((t) => {
      b += S.line(m.l, Y(t), W - m.r, Y(t), 'gr') + S.text(m.l - 6, Y(t) + 4, SK.n(t), 'txs', 'end');
    });
    S.ticks(x0, x1, 6).forEach((t) => {
      b += S.line(X(t), m.t, X(t), H - m.b, 'gr') + S.text(X(t), H - m.b + 14, SK.n(t), 'txs');
    });
    b += S.line(m.l, m.t, m.l, H - m.b, 'ax') + S.line(m.l, Y(0), W - m.r, Y(0), 'ax0');
    (o.marks || []).forEach((mk) => { b += S.line(X(mk.x), m.t, X(mk.x), H - m.b, 'mk'); });
    const P = xs.map((x, i) => [X(x), Y(ys[i])]);
    b += S.poly([[X(xs[0]), Y(0)], ...P, [X(xs[xs.length - 1]), Y(0)]], 'area ' + (o.cls || ''));
    b += S.pline(P, 'crv ' + (o.cls || ''));
    // extrémy
    let iMax = 0, iMin = 0;
    ys.forEach((v, i) => { if (v > ys[iMax]) iMax = i; if (v < ys[iMin]) iMin = i; });
    const lab = (i) => {
      const px = X(xs[i]), py = Y(ys[i]);
      const up = o.flip ? ys[i] < 0 : ys[i] >= 0;
      const anchor = px < m.l + 40 ? 'start' : px > W - m.r - 40 ? 'end' : 'middle';
      return S.circ(px, py, 3, 'dot ' + (o.cls || '')) + S.text(px, py + (up ? -7 : 15), fmt(ys[i]), 'txv', anchor);
    };
    if (Math.abs(ys[iMax]) > 1e-12) b += lab(iMax);
    if (iMin !== iMax && Math.abs(ys[iMin]) > 1e-12) b += lab(iMin);
    (o.pts || []).forEach((p) => {
      b += S.circ(X(p.x), Y(p.y), 4, 'dot hl') + (p.t ? S.text(X(p.x) + 6, Y(p.y) - 6, p.t, 'txv', 'start') : '');
    });
    b += S.text(m.l + 4, m.t - 7, o.yl || '', 'txa', 'start') + S.text(W - m.r, H - 4, o.xl || '', 'txa', 'end');
    return S.svg(W, H, b, 'plot');
  };

  /** XY graf s více křivkami (bez vyplnění): o = {series:[{x,y,cls,label}], xl, yl, pts, xmin,xmax,ymin,ymax, w,h, logx} */
  S.chart = (o) => {
    const W = o.w || 640, H = o.h || 240;
    const m = { l: 62, r: 18, t: 22, b: 32 };
    const all = o.series.flatMap((s) => s.x.map((x, i) => [x, s.y[i]])).filter((p) => isFinite(p[1]));
    const x0 = o.xmin !== undefined ? o.xmin : Math.min(...all.map((p) => p[0]));
    const x1 = o.xmax !== undefined ? o.xmax : Math.max(...all.map((p) => p[0]));
    const y0 = o.ymin !== undefined ? o.ymin : Math.min(...all.map((p) => p[1]));
    const y1 = o.ymax !== undefined ? o.ymax : Math.max(...all.map((p) => p[1])) * 1.08;
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const X = (x) => m.l + ((x - x0) / (x1 - x0 || 1)) * pw;
    const Y = (y) => m.t + ((y1 - Math.min(Math.max(y, y0), y1)) / (y1 - y0 || 1)) * ph;
    let b = '';
    S.ticks(y0, y1, 5).forEach((t) => { b += S.line(m.l, Y(t), W - m.r, Y(t), 'gr') + S.text(m.l - 6, Y(t) + 4, SK.n(t), 'txs', 'end'); });
    S.ticks(x0, x1, 6).forEach((t) => { b += S.line(X(t), m.t, X(t), H - m.b, 'gr') + S.text(X(t), H - m.b + 14, SK.n(t), 'txs'); });
    b += S.line(m.l, m.t, m.l, H - m.b, 'ax') + S.line(m.l, H - m.b, W - m.r, H - m.b, 'ax');
    let ly = m.t + 6;
    o.series.forEach((s) => {
      const P = s.x.map((x, i) => [x, s.y[i]]).filter((p) => isFinite(p[1]) && p[0] >= x0 && p[0] <= x1).map((p) => [X(p[0]), Y(p[1])]);
      if (P.length > 1) b += S.pline(P, 'crv ' + (s.cls || ''));
      if (s.label) {
        b += S.line(W - m.r - 150, ly, W - m.r - 130, ly, 'crv ' + (s.cls || '')) + S.text(W - m.r - 125, ly + 4, s.label, 'txs', 'start');
        ly += 15;
      }
    });
    (o.vlines || []).forEach((v) => { b += S.line(X(v.x), m.t, X(v.x), H - m.b, 'mk') + (v.t ? S.text(X(v.x) + 3, m.t + 10, v.t, 'txs', 'start') : ''); });
    (o.pts || []).forEach((p) => {
      b += S.circ(X(p.x), Y(p.y), 4.5, 'dot hl' + (p.cls ? ' ' + p.cls : '')) + (p.t ? S.text(X(p.x) + 7, Y(p.y) - 7, p.t, 'txv', p.a || 'start') : '');
    });
    b += S.text(m.l + 4, m.t - 8, o.yl || '', 'txa', 'start') + S.text(W - m.r, H - 4, o.xl || '', 'txa', 'end');
    return S.svg(W, H, b, 'plot');
  };

  /* ======================================================================
     PRŮŘEZOVÉ CHARAKTERISTIKY (sdílené moduly 2, 4, 5)
     osa y = vodorovná těžišťová osa (ohyb svislým zatížením), osa z = svislá
     ====================================================================== */
  SK.SEC = {
    kruh: 'Kruh (plný)', mezikruzi: 'Mezikruží (D, d)', trubka: 'Trubka kruhová (D × t)', obdelnik: 'Obdélník',
    jakl: 'Obdélníková trubka (jäkl)', I: 'Profil I (parametrický)', U: 'Profil U (parametrický)', L: 'Úhelník L',
  };
  const DESIGNABLE = ['kruh', 'mezikruzi', 'trubka', 'obdelnik'];
  /** řada tabulkových profilů s daným id (nebo undefined) */
  SK.series = (id) => (SK.data.profileSeries || []).find((x) => x.id === id && SK.data.profiles[id] && SK.data.profiles[id].length);
  SK.secName = (k) => SK.SEC[k] || ((SK.series(k) || {}).id ? k + ' – tabulkový profil' : k);
  SK.secDesignable = (shape) => DESIGNABLE.includes(shape) || !!SK.series(shape);

  /** vstupní pole průřezu; o = {p:prefix, shapes:[], value, design:bool} */
  SK.secInputs = (o = {}) => {
    const p = o.p || 's_';
    const shapesOf = () => {
      const list = o.shapes || [...Object.keys(SK.SEC), '*prof'];
      return list.flatMap((k) => (k === '*prof' ? (SK.data.profileSeries || []).filter((x) => SK.series(x.id) && (x.A !== false)).map((x) => x.id) : [k]));
    };
    const des = (v) => o.design && v._mode === 'design' && SK.secDesignable(v[p + 'shape']);
    const is = (...k) => (v) => k.includes(v[p + 'shape']) && !des(v);
    const isD = (k) => (v) => v[p + 'shape'] === k && des(v);
    return [
      { id: p + 'shape', label: 'Tvar průřezu', type: 'select', options: () => shapesOf().map((k) => [k, SK.secName(k)]), value: o.value || 'kruh' },
      { id: p + 'd', label: 'Průměr', sym: 'd', unit: 'mm', value: 40, pos: true, show: is('kruh') },
      { id: p + 'D', label: 'Vnější průměr', sym: 'D', unit: 'mm', value: 60, pos: true, show: is('mezikruzi', 'trubka') },
      { id: p + 'di', label: 'Vnitřní průměr', sym: 'd', unit: 'mm', value: 40, show: is('mezikruzi') },
      { id: p + 'c', label: 'Poměr d/D (návrh)', sym: 'd/D', unit: '–', value: 0.6, max: 0.95, show: isD('mezikruzi') },
      { id: p + 'b', label: 'Šířka', sym: 'b', unit: 'mm', value: 30, pos: true, show: is('obdelnik', 'jakl', 'I', 'U', 'L') },
      { id: p + 'h', label: 'Výška', sym: 'h', unit: 'mm', value: 60, pos: true, show: is('obdelnik', 'jakl', 'I', 'U', 'L') },
      { id: p + 'r', label: 'Poměr h/b (návrh)', sym: 'h/b', unit: '–', value: 2, pos: true, show: isD('obdelnik') },
      { id: p + 't', label: 'Tloušťka stěny', sym: 't', unit: 'mm', value: 4, pos: true, show: (v) => ['trubka', 'jakl', 'L'].includes(v[p + 'shape']) && !(des(v) && v[p + 'shape'] !== 'trubka') },
      { id: p + 'tw', label: 'Tloušťka stojiny', sym: 't<sub>w</sub>', unit: 'mm', value: 6, pos: true, show: is('I', 'U') },
      { id: p + 'tf', label: 'Tloušťka pásnice', sym: 't<sub>f</sub>', unit: 'mm', value: 9, pos: true, show: is('I', 'U') },
      { id: p + 'prof', label: 'Velikost profilu', type: 'select', value: o.prof || 'IPE 200',
        options: (v) => (SK.data.profiles[v[p + 'shape']] || []).map((x) => [x.name, x.name]),
        show: (v) => !!SK.series(v[p + 'shape']) && !des(v) },
    ];
  };

  /** složený průřez z obdélníků {x,y,w,h} (x zleva, y zdola) */
  function rects(list) {
    let A = 0, Sx = 0, Sy = 0;
    list.forEach((r) => { const a = r.w * r.h; A += a; Sx += a * (r.x + r.w / 2); Sy += a * (r.y + r.h / 2); });
    const zc = Sx / A, yc = Sy / A;
    let Iy = 0, Iz = 0, Iyz = 0;
    list.forEach((r) => {
      const a = r.w * r.h, dx = r.x + r.w / 2 - zc, dy = r.y + r.h / 2 - yc;
      Iy += (r.w * r.h ** 3) / 12 + a * dy * dy;
      Iz += (r.h * r.w ** 3) / 12 + a * dx * dx;
      Iyz += a * dx * dy;
    });
    return { A, zc, yc, Iy, Iz, Iyz };
  }

  /** průřez z tabulkového profilu (I, U, L, T, CHS, RHS, FLAT, jinak obdélníkový obrys) */
  function profileSection(P, shape) {
    const h = P.h || P.D || P.a || P.s || 10, b = P.b || P.D || h, tw = P.tw || P.t || 1, tf = P.tf || P.t || 1;
    let outline = null, zc = b / 2, yc = h / 2, dims = null, sh = 'prof';
    if (shape === 'I') outline = [[0, 0], [b, 0], [b, tf], [(b + tw) / 2, tf], [(b + tw) / 2, h - tf], [b, h - tf], [b, h], [0, h], [0, h - tf], [(b - tw) / 2, h - tf], [(b - tw) / 2, tf], [0, tf]];
    else if (shape === 'U') { outline = [[0, 0], [b, 0], [b, tf], [tw, tf], [tw, h - tf], [b, h - tf], [b, h], [0, h]]; zc = P.ys || b / 3; }
    else if (shape === 'L') { const t = P.t || tw; outline = [[0, 0], [b, 0], [b, t], [t, t], [t, h], [0, h]]; zc = P.zs || P.ys || b / 3.5; yc = P.ys || h / 3.5; }
    else if (shape === 'T') { outline = [[(b - tw) / 2, 0], [(b + tw) / 2, 0], [(b + tw) / 2, h - tf], [b, h - tf], [b, h], [0, h], [0, h - tf], [(b - tw) / 2, h - tf]]; yc = h - (P.ys || h / 3.5); }
    else if (shape === 'CHS') { sh = 'mezikruzi'; dims = { D: P.D, d: P.D - 2 * P.t }; }
    else if (shape === 'RHS') { sh = 'jakl'; dims = { b, h, t: P.t }; }
    else if (shape === 'ROUND') { sh = 'kruh'; dims = { d: P.D }; }
    else if (shape === 'HEX') {
      const sv = P.s, R = sv / Math.sqrt(3);
      outline = [0, 1, 2, 3, 4, 5].map((k) => [R + R * Math.cos((k * Math.PI) / 3), sv / 2 + R * Math.sin((k * Math.PI) / 3)]);
      return { name: P.name, A: P.A, Iy: P.Iy, Iz: P.Iz || P.Iy, Iyz: 0, B: 2 * R, H: sv, zc: R, yc: sv / 2, outline, prof: P, Wy0: P.Wy, Wz0: P.Wz, drawShape: 'prof' };
    } else outline = [[0, 0], [b, 0], [b, h], [0, h]];
    const Iy = P.Iy, Iz = P.Iz || P.Iy;
    return { name: P.name, A: P.A, Iy, Iz, Iyz: P.Iyz || 0, B: b, H: h, zc, yc, outline, prof: P, Wy0: P.Wy, Wz0: shape === 'L' ? null : P.Wz, dims, drawShape: sh };
  }

  /** výpočet průřezu z hodnot v (prefix p) */
  SK.section = (v, p = 's_') => {
    const sh = v[p + 'shape'];
    const g = (k) => v[p + k];
    let s;
    const PI = Math.PI;
    if (sh === 'kruh') {
      const d = g('d');
      const I = (PI * d ** 4) / 64;
      s = { name: '⌀' + SK.n(d) + ' mm', A: (PI * d * d) / 4, Iy: I, Iz: I, Iyz: 0, B: d, H: d, zc: d / 2, yc: d / 2, Ip: 2 * I, dims: { d } };
    } else if (sh === 'mezikruzi' || sh === 'trubka') {
      const D = g('D');
      const d = sh === 'trubka' ? D - 2 * g('t') : g('di');
      if (!(d >= 0 && d < D)) throw new Error('Vnitřní průměr musí být menší než vnější.');
      const I = (PI * (D ** 4 - d ** 4)) / 64;
      s = { name: '⌀' + SK.n(D) + ' / ⌀' + SK.n(d) + ' mm', A: (PI * (D * D - d * d)) / 4, Iy: I, Iz: I, Iyz: 0, B: D, H: D, zc: D / 2, yc: D / 2, Ip: 2 * I, dims: { D, d } };
    } else if (sh === 'obdelnik') {
      const b = g('b'), h = g('h');
      s = { name: SK.n(b) + ' × ' + SK.n(h) + ' mm', A: b * h, Iy: (b * h ** 3) / 12, Iz: (h * b ** 3) / 12, Iyz: 0, B: b, H: h, zc: b / 2, yc: h / 2, dims: { b, h } };
    } else if (sh === 'jakl') {
      const b = g('b'), h = g('h'), t = g('t');
      if (2 * t >= Math.min(b, h)) throw new Error('Tloušťka stěny je příliš velká.');
      const bi = b - 2 * t, hi = h - 2 * t;
      s = { name: SK.n(b) + ' × ' + SK.n(h) + ' × ' + SK.n(t) + ' mm', A: b * h - bi * hi, Iy: (b * h ** 3 - bi * hi ** 3) / 12, Iz: (h * b ** 3 - hi * bi ** 3) / 12, Iyz: 0, B: b, H: h, zc: b / 2, yc: h / 2, dims: { b, h, t } };
    } else if (sh === 'I' || sh === 'U' || sh === 'L') {
      const b = g('b'), h = g('h');
      let list, outline;
      if (sh === 'I') {
        const tw = g('tw'), tf = g('tf');
        if (tw >= b || 2 * tf >= h) throw new Error('Nesprávné rozměry profilu I.');
        list = [{ x: 0, y: 0, w: b, h: tf }, { x: 0, y: h - tf, w: b, h: tf }, { x: (b - tw) / 2, y: tf, w: tw, h: h - 2 * tf }];
        outline = [[0, 0], [b, 0], [b, tf], [(b + tw) / 2, tf], [(b + tw) / 2, h - tf], [b, h - tf], [b, h], [0, h], [0, h - tf], [(b - tw) / 2, h - tf], [(b - tw) / 2, tf], [0, tf]];
      } else if (sh === 'U') {
        const tw = g('tw'), tf = g('tf');
        if (tw >= b || 2 * tf >= h) throw new Error('Nesprávné rozměry profilu U.');
        list = [{ x: 0, y: 0, w: tw, h }, { x: tw, y: 0, w: b - tw, h: tf }, { x: tw, y: h - tf, w: b - tw, h: tf }];
        outline = [[0, 0], [b, 0], [b, tf], [tw, tf], [tw, h - tf], [b, h - tf], [b, h], [0, h]];
      } else {
        const t = g('t');
        if (t >= Math.min(b, h)) throw new Error('Tloušťka ramene je příliš velká.');
        list = [{ x: 0, y: 0, w: t, h }, { x: t, y: 0, w: b - t, h: t }];
        outline = [[0, 0], [b, 0], [b, t], [t, t], [t, h], [0, h]];
      }
      const c = rects(list);
      s = { name: SK.SEC[sh] + ' ' + SK.n(h) + ' × ' + SK.n(b), A: c.A, Iy: c.Iy, Iz: c.Iz, Iyz: c.Iyz, B: b, H: h, zc: c.zc, yc: c.yc, outline };
    } else {
      const ser = SK.series(sh);
      if (!ser) throw new Error('Neznámá řada profilů: ' + sh);
      const rows = SK.data.profiles[sh];
      const P = rows.find((x) => x.name === g('prof')) || rows[0];
      s = profileSection(P, ser.shape);
    }
    s.shape = sh;
    s.Wy = s.Wy0 || s.Iy / Math.max(s.yc, s.H - s.yc);
    s.Wz = s.Wz0 || s.Iz / Math.max(s.zc, s.B - s.zc);
    s.iy = Math.sqrt(s.Iy / s.A);
    s.iz = Math.sqrt(s.Iz / s.A);
    // hlavní centrální momenty
    const avg = (s.Iy + s.Iz) / 2, R = Math.sqrt(((s.Iy - s.Iz) / 2) ** 2 + s.Iyz ** 2);
    s.I1 = avg + R; s.I2 = avg - R;
    s.alpha = Math.abs(s.Iyz) > 1e-9 ? 0.5 * Math.atan2(-2 * s.Iyz, s.Iy - s.Iz) : 0;
    s.Imin = s.I2; s.imin = Math.sqrt(s.Imin / s.A);
    s.draw = (W, H, o = {}) => drawSection(s, W, H, o);
    return s;
  };

  /** kandidáti pro návrh průřezu (vzestupně) */
  SK.secCandidates = (v, p = 's_') => {
    const sh = v[p + 'shape'];
    const mk = (patch) => Object.assign({}, v, patch);
    if (sh === 'kruh') return SK.data.stdD.map((d) => mk({ [p + 'd']: d }));
    if (sh === 'mezikruzi') return SK.data.stdD.map((D) => mk({ [p + 'D']: D, [p + 'di']: Math.round(D * v[p + 'c'] * 10) / 10 }));
    if (sh === 'trubka') return SK.data.stdD.filter((D) => D > 2.5 * v[p + 't']).map((D) => mk({ [p + 'D']: D }));
    if (sh === 'obdelnik') return SK.data.stdFlat.map((b) => mk({ [p + 'b']: b, [p + 'h']: Math.ceil(b * v[p + 'r']) }));
    if (SK.series(sh)) return SK.data.profiles[sh].slice().sort((a, b) => (a.A || 0) - (b.A || 0)).map((x) => mk({ [p + 'prof']: x.name }));
    return [v];
  };
  /** najde první vyhovující průřez; ok(sec, vv) → bool */
  SK.secDesign = (v, p, ok) => {
    const cands = SK.secCandidates(v, p);
    for (const vv of cands) {
      const s = SK.section(vv, p);
      if (ok(s, vv)) return { sec: s, v: vv, found: true };
    }
    const vv = cands[cands.length - 1];
    return { sec: SK.section(vv, p), v: vv, found: false };
  };

  function drawSection(s, W, H, o) {
    const pad = o.pad || 42;
    const sc = Math.min((W - 2 * pad) / s.B, (H - 2 * pad) / s.H);
    const ox = W / 2 - (s.B * sc) / 2, oy = H / 2 + (s.H * sc) / 2;
    const P = (x, y) => [ox + x * sc, oy - y * sc];
    let b = '';
    const sh = s.drawShape && s.drawShape !== 'prof' ? s.drawShape : s.shape;
    if (sh === 'kruh') b += S.circ(ox + (s.B * sc) / 2, oy - (s.H * sc) / 2, (s.B * sc) / 2, 'pt sec');
    else if (sh === 'mezikruzi' || sh === 'trubka') {
      const cx = ox + (s.B * sc) / 2, cy = oy - (s.H * sc) / 2, R = (s.dims.D * sc) / 2, r = (s.dims.d * sc) / 2;
      b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0z"/>`;
    } else if (sh === 'obdelnik') b += S.poly([P(0, 0), P(s.B, 0), P(s.B, s.H), P(0, s.H)], 'pt sec');
    else if (sh === 'jakl') {
      const t = s.dims.t;
      const o1 = [P(0, 0), P(s.B, 0), P(s.B, s.H), P(0, s.H)], o2 = [P(t, t), P(t, s.H - t), P(s.B - t, s.H - t), P(s.B - t, t)];
      b += `<path class="pt sec" fill-rule="evenodd" d="M${S.pts(o1).replace(/ /g, ' L')}Z M${S.pts(o2).replace(/ /g, ' L')}Z"/>`;
    } else b += S.poly(s.outline.map((q) => P(q[0], q[1])), 'pt sec');
    // těžišťové osy
    const [cx, cy] = P(s.zc, s.yc);
    b += S.line(ox - 14, cy, ox + s.B * sc + 14, cy, 'cl') + S.line(cx, oy + 14, cx, oy - s.H * sc - 14, 'cl');
    b += S.text(ox + s.B * sc + 18, cy + 4, 'y', 'txa', 'start') + S.text(cx, oy - s.H * sc - 18, 'z', 'txa');
    b += S.circ(cx, cy, 3.5, 'dot hl') + S.text(cx + 6, cy - 6, 'T', 'txa', 'start');
    if (s.Iyz && Math.abs(s.alpha) > 1e-3) {
      const L = Math.max(s.B, s.H) * sc * 0.55, a = -s.alpha; // SVG y dolů
      b += S.line(cx - L * Math.cos(a), cy - L * Math.sin(a), cx + L * Math.cos(a), cy + L * Math.sin(a), 'cl pr');
      b += S.text(cx + L * Math.cos(a) + 4, cy + L * Math.sin(a), '1', 'txs', 'start');
    }
    if (!o.nodim) {
      if (sh === 'kruh' || sh === 'mezikruzi' || sh === 'trubka') {
        b += S.dim(ox, oy, ox + s.B * sc, oy, '⌀' + SK.n(s.B), -18);
        if (s.dims.d) b += S.dim(ox + (s.B - s.dims.d) / 2 * sc, oy - s.H * sc, ox + (s.B + s.dims.d) / 2 * sc, oy - s.H * sc, '⌀' + SK.n(s.dims.d), 16);
      } else {
        b += S.dim(ox, oy, ox + s.B * sc, oy, SK.n(s.B), -18);
        b += S.dim(ox + s.B * sc, oy, ox + s.B * sc, oy - s.H * sc, SK.n(s.H), -18);
      }
      if (o.name !== false) b += S.text(W / 2, 16, s.name, 'txa');
    }
    return b;
  }
})();
