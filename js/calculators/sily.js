/* B6 – Rozklad a skládání sil, nakloněná rovina, tření, samosvornost */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n;
  const NF = 5;
  const defs = [[1200, 30], [800, 135], [500, 250], [400, 0], [300, 300]];

  const forceInputs = [];
  for (let i = 1; i <= NF; i++) {
    forceInputs.push(
      { id: 'F' + i, label: 'Síla F' + i, sym: 'F<sub>' + i + '</sub>', unit: 'N', value: defs[i - 1][0], min: 0, modes: ['sum'], show: ((k) => (v) => v.nf >= k)(i) },
      { id: 'a' + i, label: 'Úhel síly F' + i + ' od osy +x', sym: 'α<sub>' + i + '</sub>', unit: '°', value: defs[i - 1][1], any: true, modes: ['sum'], show: ((k) => (v) => v.nf >= k)(i) },
    );
  }

  SK.register({
    id: 'sily', cat: 'pevnost', icon: 'force',
    title: 'Síly, výslednice a nakloněná rovina',
    sub: 'Skládání a rozklad sil do os X, Y; třecí síla, pohyb po nakloněné rovině, samosvornost',
    keys: 'sila vyslednice rozklad slozky skladani nakonena rovina treni samosvornost uhel treni',
    modes: [['sum', 'Výslednice sil'], ['incline', 'Nakloněná rovina']],
    inputs: [
      { sec: 'Soustava sil v rovině (společné působiště)', modes: ['sum'] },
      { id: 'nf', label: 'Počet sil', type: 'select', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], value: 3, modes: ['sum'] },
      ...forceInputs,
      { sec: 'Těleso na nakloněné rovině', modes: ['incline'] },
      { id: 'm', label: 'Hmotnost tělesa', sym: 'm', unit: 'kg', value: 200, pos: true, modes: ['incline'] },
      { id: 'alpha', label: 'Úhel sklonu roviny', sym: 'α', unit: '°', value: 20, min: 0, max: 89.9, modes: ['incline'] },
      { id: 'beta', label: 'Úhel tažné síly vůči rovině', sym: 'β', unit: '°', value: 0, min: -80, max: 80, modes: ['incline'] },
      { id: 'fsrc', label: 'Dvojice materiálů', type: 'select', options: [...SK.data.friction, ['user', 'Zadat součinitel ručně']], value: 0.15, modes: ['incline'] },
      { id: 'f', label: 'Součinitel smykového tření', sym: 'f', unit: '–', value: 0.2, min: 0, modes: ['incline'], show: (v) => v.fsrc === 'user' },
    ],
    compute(v) { return v._mode === 'sum' ? sum(v) : incline(v); },
  });

  function sum(v) {
    const F = [];
    for (let i = 1; i <= v.nf; i++) F.push({ i, F: v['F' + i], a: v['a' + i] });
    let Rx = 0, Ry = 0;
    const rows = F.map((f) => {
      const fx = f.F * Math.cos(SK.rad(f.a)), fy = f.F * Math.sin(SK.rad(f.a));
      Rx += fx; Ry += fy;
      return ['F<sub>' + f.i + '</sub>', n(f.F), n(f.a, 2), n(fx), n(fy)];
    });
    const R = Math.hypot(Rx, Ry);
    let aR = SK.deg(Math.atan2(Ry, Rx));
    if (aR < 0) aR += 360;
    rows.push(['<b>Výslednice R</b>', '<b>' + n(R) + '</b>', '<b>' + n(aR, 2) + '</b>', '<b>' + n(Rx) + '</b>', '<b>' + n(Ry) + '</b>']);
    const fm = [
      { t: 'Složky sil do os', f: 'F<sub>ix</sub> = F<sub>i</sub>·cos α<sub>i</sub> ; F<sub>iy</sub> = F<sub>i</sub>·sin α<sub>i</sub>' },
      { t: 'Součet složek', f: 'R<sub>x</sub> = Σ F<sub>ix</sub> ; R<sub>y</sub> = Σ F<sub>iy</sub>', s: `R<sub>x</sub> = ${n(Rx)} N ; R<sub>y</sub> = ${n(Ry)} N` },
      { t: 'Velikost výslednice', f: 'R = √(R<sub>x</sub>² + R<sub>y</sub>²)', s: `= √(${n(Rx)}² + ${n(Ry)}²) = ${n(R)} N` },
      { t: 'Směr výslednice', f: 'α<sub>R</sub> = atan2(R<sub>y</sub>, R<sub>x</sub>)', s: `= ${n(aR, 2)}°` },
      { t: 'Rovnovážná síla (equilibranta)', f: 'E = −R', s: `|E| = ${n(R)} N pod úhlem ${n((aR + 180) % 360, 2)}°` },
    ];
    return {
      results: [
        { l: 'Výslednice', s: 'R', v: R, u: 'N', main: true },
        { l: 'Směr výslednice od osy +x', s: 'α<sub>R</sub>', v: aR, u: '°', d: 2, main: true },
        { l: 'Složka v ose x', s: 'R<sub>x</sub>', v: Rx, u: 'N' },
        { l: 'Složka v ose y', s: 'R<sub>y</sub>', v: Ry, u: 'N' },
        { l: 'Rovnovážná síla – směr', s: 'α<sub>E</sub>', v: (aR + 180) % 360, u: '°', d: 2 },
      ],
      tables: [{ t: 'Rozklad sil do os', head: ['Síla', 'F [N]', 'α [°]', 'F<sub>x</sub> [N]', 'F<sub>y</sub> [N]'], rows, hl: rows.length - 1 }],
      formulas: fm,
      svg: vectors(F, Rx, Ry),
    };
  }

  function vectors(F, Rx, Ry) {
    const W = 560, H = 340, cx = 200, cy = 175;
    const mx = Math.max(...F.map((f) => f.F), Math.hypot(Rx, Ry), 1);
    const sc = 125 / mx;
    let b = '';
    b += S.arrow(cx - 150, cy, cx + 160, cy, 'ax', 8) + S.arrow(cx, cy + 150, cx, cy - 160, 'ax', 8);
    b += S.text(cx + 160, cy + 16, 'x', 'txa') + S.text(cx + 10, cy - 152, 'y', 'txa', 'start');
    const cls = ['c1', 'c3', 'c4', 'c1', 'c3'];
    F.forEach((f, i) => {
      const ex = cx + f.F * sc * Math.cos(SK.rad(f.a)), ey = cy - f.F * sc * Math.sin(SK.rad(f.a));
      b += S.arrow(cx, cy, ex, ey, 'dm', 10) + S.text(ex + 8 * Math.cos(SK.rad(f.a)), ey - 8 * Math.sin(SK.rad(f.a)) + 4, 'F<tspan baseline-shift="sub" font-size="70%">' + f.i + '</tspan>', 'txa', Math.cos(SK.rad(f.a)) >= 0 ? 'start' : 'end');
      void cls;
    });
    const rx = cx + Rx * sc, ry = cy - Ry * sc;
    b += S.line(rx, ry, rx, cy, 'mk') + S.line(rx, ry, cx, ry, 'mk');
    b += S.arrow(cx, cy, rx, ry, 'fc', 13) + S.text(rx + (Rx >= 0 ? 8 : -8), ry - 6, 'R', 'txf', Rx >= 0 ? 'start' : 'end');
    // silový obrazec
    const px = 430, py = 250, sc2 = 70 / mx;
    let x = px, y = py;
    b += S.text(px + 40, 26, 'silový obrazec', 'txs');
    F.forEach((f) => {
      const nx = x + f.F * sc2 * Math.cos(SK.rad(f.a)), ny = y - f.F * sc2 * Math.sin(SK.rad(f.a));
      b += S.arrow(x, y, nx, ny, 'dm', 8);
      x = nx; y = ny;
    });
    b += S.arrow(px, py, x, y, 'fc', 9);
    return S.svg(W, H, b);
  }

  function incline(v) {
    const g = SK.data.g, f = v.fsrc === 'user' ? v.f : Number(v.fsrc);
    const al = SK.rad(v.alpha), be = SK.rad(v.beta);
    const G = v.m * g, phi = Math.atan(f);
    const N0 = G * Math.cos(al), Gt = G * Math.sin(al), Ft0 = f * N0;
    const den1 = Math.cos(be) + f * Math.sin(be);
    const Fup = (G * (Math.sin(al) + f * Math.cos(al))) / den1;
    const Fdn = (G * (f * Math.cos(al) - Math.sin(al))) / den1;
    const den2 = Math.cos(be) - f * Math.sin(be);
    const Fhold = (G * (Math.sin(al) - f * Math.cos(al))) / den2;
    const self = Math.tan(al) <= f;
    const eta = (G * Math.sin(al)) / (Fup * Math.cos(be));
    const acc = self ? 0 : g * (Math.sin(al) - f * Math.cos(al));
    const fm = [
      { t: 'Tíhová síla', f: 'G = m·g', s: `= ${n(v.m)} · ${n(g, 5)} = ${n(G)} N` },
      { t: 'Rozklad tíhy – kolmo k rovině', f: 'G<sub>n</sub> = G·cos α', s: `= ${n(G)} · cos ${n(v.alpha)}° = ${n(N0)} N` },
      { t: 'Rozklad tíhy – rovnoběžně s rovinou', f: 'G<sub>t</sub> = G·sin α', s: `= ${n(G)} · sin ${n(v.alpha)}° = ${n(Gt)} N` },
      { t: 'Třecí síla (bez tažné síly)', f: 'F<sub>t</sub> = f·N = f·G·cos α', s: `= ${n(f)} · ${n(N0)} = ${n(Ft0)} N` },
      { t: 'Úhel tření', f: 'φ = arctg f', s: `= arctg ${n(f)} = ${n(SK.deg(phi), 2)}°` },
      { t: 'Síla pro rovnoměrný pohyb NAHORU', f: 'F<sub>↑</sub> = G·(sin α + f·cos α) / (cos β + f·sin β)', s: `= ${n(Fup)} N` },
      { t: 'Síla pro rovnoměrný pohyb DOLŮ', f: 'F<sub>↓</sub> = G·(f·cos α − sin α) / (cos β + f·sin β)', s: `= ${n(Fdn)} N` + (Fdn < 0 ? ' (záporná → těleso sjíždí samo)' : '') },
      { t: 'Podmínka samosvornosti', f: 'tg α ≤ f  ⇔  α ≤ φ', s: `tg ${n(v.alpha)}° = ${n(Math.tan(al), 4)} ${self ? '≤' : '>'} ${n(f)} → ${self ? 'SAMOSVORNÉ' : 'NENÍ samosvorné'}` },
      { t: 'Účinnost zdvihu po rovině', f: 'η = G·sin α / (F<sub>↑</sub>·cos β)', s: `= ${n(eta * 100, 1)} %` },
    ];
    if (!self) fm.push({ t: 'Brzdná (přidržovací) síla', f: 'F<sub>B</sub> = G·(sin α − f·cos α) / (cos β − f·sin β)', s: `= ${n(Fhold)} N` }, { t: 'Zrychlení volně puštěného tělesa', f: 'a = g·(sin α − f·cos α)', s: `= ${n(acc, 3)} m/s²` });
    const res = [
      { l: 'Síla pro pohyb nahoru', s: 'F<sub>↑</sub>', v: Fup, u: 'N', main: true },
      { l: 'Síla pro pohyb dolů', s: 'F<sub>↓</sub>', v: Fdn, u: 'N', main: true },
      { l: 'Samosvornost', t: self ? 'ANO (α ≤ φ)' : 'NE (α > φ)', st: self ? 'ok' : 'warn' },
      { l: 'Tíhová síla', s: 'G', v: G, u: 'N' },
      { l: 'Normálová síla', s: 'N', v: N0, u: 'N' },
      { l: 'Třecí síla', s: 'F<sub>t</sub>', v: Ft0, u: 'N' },
      { l: 'Úhel tření', s: 'φ', v: SK.deg(phi), u: '°', d: 2 },
      { l: 'Účinnost zdvihu', s: 'η', v: eta * 100, u: '%', d: 1 },
    ];
    if (!self) res.push({ l: 'Přidržovací síla', s: 'F<sub>B</sub>', v: Fhold, u: 'N' }, { l: 'Zrychlení při sjíždění', s: 'a', v: acc, u: 'm/s²', d: 3 });
    const notes = [];
    if (den1 <= 0 || den2 <= 0) notes.push({ type: 'warn', t: 'Pro zadaný úhel β je přítlak tažné síly extrémní – zkontrolujte vstupy.' });
    notes.push({ type: 'info', t: 'Výpočet předpokládá suché (Coulombovo) tření se stejným součinitelem pro klid i pohyb.' });
    return { results: res, formulas: fm, notes, svg: inclineSketch(v, f, { G, Fup }) };
  }

  function inclineSketch(v, f, r) {
    const W = 560, H = 300;
    const al = SK.rad(Math.min(v.alpha, 60)), be = SK.rad(v.beta);
    const x0 = 50, y0 = 260, Lb = 430;
    const x1 = x0 + Lb, y1 = y0 - Lb * Math.tan(al);
    const yTop = Math.max(y1, 40);
    const xTop = x0 + (y0 - yTop) / Math.tan(al || 1e-6);
    let b = '';
    b += S.poly([[x0, y0], [Math.min(x1, xTop), y0], [Math.min(x1, xTop), yTop]], 'pt pf') + S.ground(x0 - 10, y0, Math.min(x1, xTop) - x0 + 30);
    b += S.arc(x0, y0, 60, -SK.deg(al), 0, 'dm', false) + S.text(x0 + 70, y0 - 10, 'α = ' + n(v.alpha) + '°', 'dmt', 'start');
    // těleso
    const s = 0.55, cx0 = x0 + (Math.min(x1, xTop) - x0) * s, cy0 = y0 - (Math.min(x1, xTop) - x0) * s * Math.tan(al);
    const ux = Math.cos(al), uy = -Math.sin(al), nx = -Math.sin(al), ny = -Math.cos(al);
    const w = 70, h = 44;
    const P = (a, c) => [cx0 + ux * a + nx * c, cy0 + uy * a + ny * c];
    b += S.poly([P(-w / 2, 0), P(w / 2, 0), P(w / 2, h), P(-w / 2, h)], 'pt sec');
    const C = P(0, h / 2);
    b += S.arrow(C[0], C[1], C[0], C[1] + 80, 'fc') + S.text(C[0] + 6, C[1] + 78, 'G', 'txf', 'start');
    const Nn = P(0, 0);
    b += S.arrow(Nn[0], Nn[1], Nn[0] + nx * 70, Nn[1] + ny * 70, 'rx') + S.text(Nn[0] + nx * 76 - 4, Nn[1] + ny * 76, 'N', 'txr', 'end');
    const Ft = P(-w / 2, 2);
    b += S.arrow(Ft[0], Ft[1], Ft[0] - ux * 50, Ft[1] - uy * 50, 'rx') + S.text(Ft[0] - ux * 56, Ft[1] - uy * 56 + 14, 'F<tspan baseline-shift="sub" font-size="70%">t</tspan>', 'txr', 'end');
    const Fp = P(w / 2, h / 2);
    const dx = Math.cos(al + be) * 1, dy = -Math.sin(al + be);
    b += S.arrow(Fp[0], Fp[1], Fp[0] + dx * 80, Fp[1] + dy * 80, 'mo', 12) + S.text(Fp[0] + dx * 86, Fp[1] + dy * 86, 'F<tspan baseline-shift="sub" font-size="70%">↑</tspan>', 'txm', 'start');
    b += S.text(W - 20, 24, 'f = ' + n(f) + ' ; φ = ' + n(SK.deg(Math.atan(f)), 2) + '°', 'tx', 'end');
    return S.svg(W, H, b);
  }
})();
