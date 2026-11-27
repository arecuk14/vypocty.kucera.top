/* D12 – Klínové a ozubené (synchronní) řemeny */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const V = ['v'], Y = ['sync'];

  /** délka řemenu a úhel opásání (přesně) */
  function geo(d1, d2, a) {
    const g = Math.asin(Math.min(1, Math.abs(d2 - d1) / (2 * a)));
    const L = 2 * a * Math.cos(g) + (PI * (d1 + d2)) / 2 + g * Math.abs(d2 - d1);
    const b1 = PI - 2 * g;
    return { g, L, b1 };
  }
  /** osová vzdálenost pro danou délku */
  const aFromL = (L, d1, d2) => { const B = 2 * L - PI * (d1 + d2); return (B + Math.sqrt(B * B - 8 * (d2 - d1) ** 2)) / 8; };

  SK.register({
    id: 'remen', cat: 'prevody', icon: 'belt', norm: 'ISO 4184, ISO 13050',
    title: 'Klínové a ozubené řemeny',
    sub: 'Klínové, úzké klínové a ozubené řemeny: délka, skutečná osová vzdálenost, úhel opásání, rychlost, síly ve větvích, síla na hřídel, potřebný počet řemenů',
    keys: 'remen klinovy ozubeny synchronni htd spz spa spb remenice opasani eytelwein predpeti delka',
    modes: [['v', 'Klínový řemen'], ['sync', 'Ozubený řemen']],
    inputs: [
      { sec: 'Řemen a řemenice', modes: V },
      { id: 'prof', label: 'Profil řemenu', type: 'select', options: D.vbelts.map((b) => [b.name, b.name + ' (d_min = ' + b.dmin + ' mm)']), value: 'SPA', modes: V },
      { id: 'd1', label: 'Výpočtový průměr malé řemenice', sym: 'd<sub>w1</sub>', unit: 'mm', value: 125, pos: true, modes: V },
      { id: 'd2', label: 'Výpočtový průměr velké řemenice', sym: 'd<sub>w2</sub>', unit: 'mm', value: 315, pos: true, modes: V },
      { id: 'zb', label: 'Počet řemenů', sym: 'z', unit: '–', value: 3, int: true, pos: true, modes: V },
      { id: 'mu', label: 'Účinný součinitel tření', sym: 'μ\'', unit: '–', value: 0.5, pos: true, modes: V, help: 'μ′ = μ / sin(φ/2); pro klínové řemeny cca 0,45–0,55' },
      { sec: 'Řemen a řemenice', modes: Y },
      { id: 'sprof', label: 'Profil ozubeného řemenu', type: 'select', options: D.syncBelts.map((b) => [b.name, b.name + ' (p = ' + b.p + ' mm)']), value: 'HTD 8M', modes: Y },
      { id: 'z1', label: 'Počet zubů malé řemenice', sym: 'z<sub>1</sub>', unit: '–', value: 28, int: true, min: 8, modes: Y },
      { id: 'z2', label: 'Počet zubů velké řemenice', sym: 'z<sub>2</sub>', unit: '–', value: 56, int: true, min: 8, modes: Y },
      { id: 'kap', label: 'Poměr sil F<sub>2</sub> / F<sub>t</sub> (odlehčená větev)', sym: 'κ', unit: '–', value: 0.2, min: 0, max: 1, modes: Y },
      { sec: 'Provoz' },
      { id: 'a0', label: 'Předběžná osová vzdálenost', sym: 'a<sub>0</sub>', unit: 'mm', value: 500, pos: true },
      { id: 'P', label: 'Přenášený výkon', sym: 'P', unit: 'kW', value: 7.5, pos: true },
      { id: 'n1', label: 'Otáčky malé (hnací) řemenice', sym: 'n<sub>1</sub>', unit: 'min⁻¹', value: 1450, pos: true },
      { id: 'KA', label: 'Provozní součinitel', sym: 'c<sub>2</sub>', type: 'select', value: 1.2,
        options: [[1, '1,0 – lehký provoz'], [1.2, '1,2 – střední provoz'], [1.4, '1,4 – těžký provoz'], [1.6, '1,6 – velmi těžký provoz']] },
    ],
    compute(v) { return v._mode === 'v' ? vbelt(v) : sync(v); },
  });

  function vbelt(v) {
    const B = D.vbelts.find((x) => x.name === v.prof) || D.vbelts[1];
    const d1 = Math.min(v.d1, v.d2), d2 = Math.max(v.d1, v.d2);
    if (v.a0 <= (d2 - d1) / 2) throw new Error('Osová vzdálenost je příliš malá.');
    const g0 = geo(d1, d2, v.a0);
    const Ld = D.vbeltLengths.reduce((best, x) => (Math.abs(x - g0.L) < Math.abs(best - g0.L) ? x : best), D.vbeltLengths[0]);
    const a = aFromL(Ld, d1, d2);
    const g = geo(d1, d2, a);
    const vel = (PI * d1 * v.n1) / 60000;
    const Ft = (1000 * v.P * v.KA) / vel, Ftz = Ft / v.zb;
    const e = Math.exp(v.mu * g.b1);
    const F1 = (Ftz * e) / (e - 1), F2 = Ftz / (e - 1);
    const Fc = B.q * vel * vel;
    const F0 = (F1 + F2) / 2 + Fc;
    const Fw = 2 * v.zb * ((F1 + F2) / 2) * Math.sin(g.b1 / 2);
    /* orientační výkon jednoho řemenu z dovolené síly v tažné větvi */
    const FMAX = { SPZ: 400, SPA: 650, SPB: 1100, SPC: 2000, 'Z (10)': 200, 'A (13)': 350, 'B (17)': 600, 'C (22)': 1100 };
    const Fadm = (FMAX[B.name] || 500) * Math.min(1, Math.sqrt(d1 / (1.25 * B.dmin)));
    const cb = 1.25 * (1 - Math.pow(5, -SK.deg(g.b1) / 180));
    const PN = Math.max((Fadm - B.q * vel * vel) * (1 - 1 / e) * vel, 1) / 1000; // kW
    const zreq = Math.ceil((v.P * v.KA) / (PN * cb) - 1e-9);
    const fb = (2 * vel * 1000) / Ld;
    const i = d2 / d1;
    const notes = [];
    if (d1 < B.dmin) notes.push({ type: 'bad', t: `Průměr malé řemenice d<sub>w1</sub> = ${n(d1)} mm je menší než minimální ${B.dmin} mm pro profil ${B.name}.` });
    if (SK.deg(g.b1) < 120) notes.push({ type: 'warn', t: 'Úhel opásání malé řemenice < 120° – zvětšete osovou vzdálenost nebo použijte napínací kladku.' });
    if (vel > 30) notes.push({ type: 'bad', t: 'Rychlost řemenu > 30 m/s – překročena mez pro klínové řemeny.' });
    if (fb > 60) notes.push({ type: 'warn', t: `Frekvence ohybů f<sub>b</sub> = ${n(fb, 1)} s⁻¹ je vysoká (doporučeno ≤ 60 s⁻¹).` });
    if (a < 0.7 * (d1 + d2) || a > 2 * (d1 + d2)) notes.push({ type: 'info', t: `Doporučená osová vzdálenost: 0,7·(d<sub>1</sub>+d<sub>2</sub>) až 2·(d<sub>1</sub>+d<sub>2</sub>) = ${n(0.7 * (d1 + d2))} – ${n(2 * (d1 + d2))} mm.` });
    notes.push({ type: 'info', t: 'Výkon jednoho řemenu P<sub>N</sub> je odhadnut z dovolené síly v tažné větvi – pro závazný návrh použijte výkonové tabulky výrobce (závisí na d<sub>w1</sub>, n<sub>1</sub>, délce a profilu). Délka byla zaokrouhlena na nejbližší normalizovanou délku ISO 4184 (řada R20).' });
    const fm = [
      { t: 'Obvodová rychlost', f: 'v = π·d<sub>w1</sub>·n<sub>1</sub> / 60 000', s: `= π · ${n(d1)} · ${n(v.n1)} / 60 000 = ${n(vel, 3)} m/s` },
      { t: 'Úhel γ', f: 'γ = arcsin((d<sub>2</sub> − d<sub>1</sub>)/(2a))' },
      { t: 'Teoretická délka řemenu', f: 'L = 2a·cos γ + π(d<sub>1</sub>+d<sub>2</sub>)/2 + γ·(d<sub>2</sub>−d<sub>1</sub>)', s: `= ${n(g0.L, 1)} mm (pro a<sub>0</sub> = ${n(v.a0)} mm)` },
      { t: 'Normalizovaná délka a skutečná osová vzdálenost', f: 'a = (B + √(B² − 8(d<sub>2</sub>−d<sub>1</sub>)²))/8 ; B = 2L<sub>d</sub> − π(d<sub>1</sub>+d<sub>2</sub>)', s: `L<sub>d</sub> = ${n(Ld)} mm → a = ${n(a, 1)} mm` },
      { t: 'Úhel opásání malé řemenice', f: 'β<sub>1</sub> = 180° − 2γ', s: `= ${n(SK.deg(g.b1), 2)}°` },
      { t: 'Obvodová síla (celkem / na 1 řemen)', f: 'F<sub>t</sub> = c<sub>2</sub>·P / v', s: `= ${n(v.KA)} · ${n(v.P * 1000)} / ${n(vel, 3)} = ${n(Ft)} N ; F<sub>t</sub>/z = ${n(Ftz)} N` },
      { t: 'Eytelweinův vztah', f: 'F<sub>1</sub> / F<sub>2</sub> = e<sup>μ\'·β₁</sup>', s: `= e<sup>${n(v.mu)} · ${n(g.b1, 3)}</sup> = ${n(e, 3)}` },
      { t: 'Síla v tažné větvi (na 1 řemen)', f: 'F<sub>1</sub> = F<sub>t</sub>·e<sup>μ\'β</sup> / (e<sup>μ\'β</sup> − 1)', s: `= ${n(F1)} N` },
      { t: 'Síla v odlehčené větvi (na 1 řemen)', f: 'F<sub>2</sub> = F<sub>t</sub> / (e<sup>μ\'β</sup> − 1)', s: `= ${n(F2)} N` },
      { t: 'Odstředivá síla', f: 'F<sub>c</sub> = q·v²', s: `= ${n(B.q)} · ${n(vel, 3)}² = ${n(Fc, 2)} N` },
      { t: 'Předpětí jednoho řemenu', f: 'F<sub>0</sub> = (F<sub>1</sub> + F<sub>2</sub>)/2 + F<sub>c</sub>', s: `= ${n(F0)} N` },
      { t: 'Zatížení hřídele', f: 'F<sub>H</sub> = 2·z·(F<sub>1</sub>+F<sub>2</sub>)/2·sin(β<sub>1</sub>/2)', s: `= ${n(Fw)} N` },
      { t: 'Frekvence ohybů', f: 'f<sub>b</sub> = 2·v / L<sub>d</sub>', s: `= ${n(fb, 2)} s⁻¹` },
      { t: 'Výkon jednoho řemenu (z dovolené síly F<sub>1,dov</sub>)', f: 'P<sub>N</sub> = (F<sub>1,dov</sub> − q·v²)·(1 − e<sup>−μ′β</sup>)·v ; c<sub>β</sub> = 1,25·(1 − 5<sup>−β/180°</sup>)', s: `P<sub>N</sub> = ${n(PN, 2)} kW ; c<sub>β</sub> = ${n(cb, 3)}` },
      { t: 'Potřebný počet řemenů', f: 'z = c<sub>2</sub>·P/(P<sub>N</sub>·c<sub>β</sub>)', s: `= ${n((v.P * v.KA) / (PN * cb), 2)} → ${zreq} ks` },
    ];
    return {
      formulas: fm, notes,
      results: [
        { l: 'Normalizovaná délka', s: 'L<sub>d</sub>', v: Ld, u: 'mm', main: true },
        { l: 'Skutečná osová vzdálenost', s: 'a', v: a, u: 'mm', d: 1, main: true },
        { l: 'Úhel opásání', s: 'β<sub>1</sub>', v: SK.deg(g.b1), u: '°', d: 1, main: true },
        { l: 'Obvodová rychlost', s: 'v', v: vel, u: 'm/s' },
        { l: 'Obvodová síla celkem', s: 'F<sub>t</sub>', v: Ft, u: 'N' },
        { l: 'Tažná větev (1 řemen)', s: 'F<sub>1</sub>', v: F1, u: 'N' },
        { l: 'Odlehčená větev (1 řemen)', s: 'F<sub>2</sub>', v: F2, u: 'N' },
        { l: 'Předpětí 1 řemenu', s: 'F<sub>0</sub>', v: F0, u: 'N' },
        { l: 'Zatížení hřídele', s: 'F<sub>H</sub>', v: Fw, u: 'N' },
        { l: 'Převodový poměr', s: 'i', v: i, u: '–', d: 3 },
        { l: 'Otáčky velké řemenice', s: 'n<sub>2</sub>', v: v.n1 / i, u: 'min⁻¹' },
        { l: 'Teoretická délka', s: 'L', v: g0.L, u: 'mm', d: 1 },
        { l: 'Výkon 1 řemenu (orientačně)', s: 'P<sub>N</sub>', v: PN, u: 'kW', d: 2 }, { l: 'Součinitel úhlu opásání', s: 'c<sub>β</sub>', v: cb, u: '–', d: 3 },
        { l: 'Potřebný počet řemenů', s: 'z<sub>req</sub>', v: zreq, u: 'ks', main: true },
      ],
      checks: [
        { l: 'Rychlost řemenu (≤ 30 m/s)', actual: vel, allow: 30, unit: 'm/s' },
        { l: 'Úhel opásání (≥ 120°)', pass: SK.deg(g.b1) >= 120, warn: SK.deg(g.b1) < 140, text: n(SK.deg(g.b1), 1) + '°', u: 120 / SK.deg(g.b1) },
        { l: 'Min. průměr řemenice', pass: d1 >= B.dmin, text: `${n(d1)} ≥ ${B.dmin} mm`, u: B.dmin / d1 },
        { l: 'Počet řemenů z ≥ z<sub>req</sub>', pass: v.zb >= zreq, text: `${v.zb} ≥ ${zreq}`, u: zreq / v.zb },
      ],
      svg: sketch(d1, d2, a, g, v.zb, 'v', { F1, F2 }),
    };
  }

  function sync(v) {
    const B = D.syncBelts.find((x) => x.name === v.sprof) || D.syncBelts[2];
    const z1 = Math.min(v.z1, v.z2), z2 = Math.max(v.z1, v.z2);
    const d1 = (z1 * B.p) / PI, d2 = (z2 * B.p) / PI;
    if (v.a0 <= (d2 - d1) / 2) throw new Error('Osová vzdálenost je příliš malá.');
    const g0 = geo(d1, d2, v.a0);
    const zb = Math.round(g0.L / B.p);
    const Lp = zb * B.p;
    const a = aFromL(Lp, d1, d2);
    const g = geo(d1, d2, a);
    const vel = (PI * d1 * v.n1) / 60000;
    const Ft = (1000 * v.P * v.KA) / vel;
    const F2 = v.kap * Ft, F1 = Ft + F2;
    const Fw = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(PI - g.b1));
    const ze = Math.floor((z1 * SK.deg(g.b1)) / 360);
    const notes = [];
    if (z1 < B.zmin) notes.push({ type: 'bad', t: `Počet zubů malé řemenice z<sub>1</sub> = ${z1} je menší než doporučené minimum ${B.zmin} pro ${B.name}.` });
    notes.push({ type: 'info', t: 'Šířku řemenu určete z katalogového výkonu na jednotku šířky. Počet zubů řemenu je zaokrouhlen na celé číslo – ověřte dostupnost délky v katalogu.' });
    const fm = [
      { t: 'Roztečné průměry řemenic', f: 'd = z·p / π', s: `d<sub>1</sub> = ${n(d1, 2)} mm ; d<sub>2</sub> = ${n(d2, 2)} mm` },
      { t: 'Teoretická roztečná délka', f: 'L = 2a·cos γ + π(d<sub>1</sub>+d<sub>2</sub>)/2 + γ·(d<sub>2</sub>−d<sub>1</sub>)', s: `= ${n(g0.L, 1)} mm` },
      { t: 'Počet zubů řemenu a délka', f: 'z<sub>R</sub> = round(L / p) ; L<sub>p</sub> = z<sub>R</sub>·p', s: `z<sub>R</sub> = ${zb} → L<sub>p</sub> = ${n(Lp)} mm` },
      { t: 'Skutečná osová vzdálenost', f: 'a = (B + √(B² − 8(d<sub>2</sub>−d<sub>1</sub>)²))/8', s: `= ${n(a, 2)} mm` },
      { t: 'Úhel opásání a zuby v záběru', f: 'β<sub>1</sub> = 180° − 2γ ; z<sub>e</sub> = z<sub>1</sub>·β<sub>1</sub>/360°', s: `β<sub>1</sub> = ${n(SK.deg(g.b1), 1)}° ; z<sub>e</sub> = ${ze}` },
      { t: 'Obvodová síla', f: 'F<sub>t</sub> = c<sub>2</sub>·P / v', s: `= ${n(Ft)} N` },
      { t: 'Síly ve větvích', f: 'F<sub>2</sub> = κ·F<sub>t</sub> ; F<sub>1</sub> = F<sub>t</sub> + F<sub>2</sub>', s: `F<sub>1</sub> = ${n(F1)} N ; F<sub>2</sub> = ${n(F2)} N` },
      { t: 'Zatížení hřídele', f: 'F<sub>H</sub> = √(F<sub>1</sub>² + F<sub>2</sub>² − 2F<sub>1</sub>F<sub>2</sub>·cos β<sub>1</sub>)', s: `= ${n(Fw)} N` },
    ];
    return {
      formulas: fm, notes,
      results: [
        { l: 'Počet zubů řemenu', s: 'z<sub>R</sub>', v: zb, u: '–', main: true },
        { l: 'Roztečná délka', s: 'L<sub>p</sub>', v: Lp, u: 'mm', main: true },
        { l: 'Skutečná osová vzdálenost', s: 'a', v: a, u: 'mm', d: 2, main: true },
        { l: 'Úhel opásání', s: 'β<sub>1</sub>', v: SK.deg(g.b1), u: '°', d: 1 },
        { l: 'Zuby v záběru', s: 'z<sub>e</sub>', v: ze, u: '–' },
        { l: 'Obvodová rychlost', s: 'v', v: vel, u: 'm/s' },
        { l: 'Obvodová síla', s: 'F<sub>t</sub>', v: Ft, u: 'N' },
        { l: 'Tažná větev', s: 'F<sub>1</sub>', v: F1, u: 'N' },
        { l: 'Odlehčená větev', s: 'F<sub>2</sub>', v: F2, u: 'N' },
        { l: 'Zatížení hřídele', s: 'F<sub>H</sub>', v: Fw, u: 'N' },
        { l: 'Převodový poměr', s: 'i', v: z2 / z1, u: '–', d: 3 },
        { l: 'Roztečné průměry', t: n(d1, 2) + ' / ' + n(d2, 2), u: 'mm' },
      ],
      checks: [
        { l: 'Zuby v záběru (z<sub>e</sub> ≥ 6)', pass: ze >= 6, text: String(ze), u: 6 / Math.max(ze, 0.1) },
        { l: 'Min. počet zubů řemenice', pass: z1 >= B.zmin, text: `${z1} ≥ ${B.zmin}`, u: B.zmin / z1 },
        { l: 'Rychlost řemenu (≤ 40 m/s)', actual: vel, allow: 40, unit: 'm/s' },
      ],
      svg: sketch(d1, d2, a, g, 1, 'sync', { F1, F2 }),
    };
  }

  function sketch(d1, d2, a, g, z, type, F) {
    const W = 640, H = 290;
    const sc = Math.min((W - 90) / (d1 / 2 + a + d2 / 2), (H - 80) / d2);
    const R1 = (d1 / 2) * sc, R2 = (d2 / 2) * sc, c1x = 45 + R1, c2x = c1x + a * sc, cy = H / 2;
    let b = '';
    const pul = (cx, R) => S.circ(cx, cy, R + 4, 'pt pf') + S.circ(cx, cy, R, 'cl') + S.circ(cx, cy, Math.max(4, R * 0.2), 'pt bgf') +
      S.line(cx - R - 14, cy, cx + R + 14, cy, 'cl') + S.line(cx, cy - R - 14, cx, cy + R + 14, 'cl');
    b += pul(c1x, R1) + pul(c2x, R2);
    const L = S.loop(c1x, c2x, cy, R1 + 2, R2 + 2, type === 'sync' ? 'belt dash' : 'belt');
    b += L.svg;
    b += S.arc(c1x, cy, R1 * 0.6, 200, 330, 'mo') + S.text(c1x, cy + 4, 'n₁', 'txm');
    const lm = [(L.T1l[0] + L.T2l[0]) / 2, (L.T1l[1] + L.T2l[1]) / 2], um = [(L.T1u[0] + L.T2u[0]) / 2, (L.T1u[1] + L.T2u[1]) / 2];
    const ang = Math.atan2(L.T2l[1] - L.T1l[1], L.T2l[0] - L.T1l[0]);
    b += S.arrow(lm[0] + 30 * Math.cos(ang), lm[1] + 30 * Math.sin(ang), lm[0] - 30 * Math.cos(ang), lm[1] - 30 * Math.sin(ang), 'fc', 11) + S.text(lm[0], lm[1] + 22, 'F₁ = ' + n(F.F1) + ' N' + (z > 1 ? ' (1 řemen)' : ''), 'txf');
    const ang2 = Math.atan2(L.T2u[1] - L.T1u[1], L.T2u[0] - L.T1u[0]);
    b += S.arrow(um[0] - 20 * Math.cos(ang2), um[1] - 20 * Math.sin(ang2), um[0] + 20 * Math.cos(ang2), um[1] + 20 * Math.sin(ang2), 'fc', 9) + S.text(um[0], um[1] - 12, 'F₂ = ' + n(F.F2) + ' N', 'txf');
    b += S.text(c1x, cy - R1 - 22, 'β₁ = ' + n(SK.deg(g.b1), 1) + '°', 'dmt');
    b += S.dim(c1x, cy, c2x, cy, 'a = ' + n(a, 1) + ' mm', -(R2 + 30));
    return S.svg(W, H + 26, b);
  }
})();
