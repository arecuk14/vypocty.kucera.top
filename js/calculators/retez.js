/* D11 – Řetězové převody (válečkové řetězy ISO 606 / DIN 8187) */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;

  function calc(v, ch0) {
    const rows = Number(v.rows) || 1, fac = [1, 1.7, 2.5][rows - 1];
    const tr = ((SK.data.standards || []).find((t) => t.id === 'chain-b') || { rows: [] }).rows.find((r) => r.name === ch0.name);
    const ch = Object.assign({}, ch0, { name: ch0.name + '-' + rows, Fu: rows === 1 || !tr ? ch0.Fu * (rows === 1 ? 1 : fac) : tr['Fu' + rows] * 1000, A: ch0.A * fac, q: ch0.q * rows });
    const p = ch.p, z1 = v.z1, z2 = v.z2;
    const d1 = p / Math.sin(PI / z1), d2 = p / Math.sin(PI / z2);
    const vel = (z1 * p * v.n1) / 60000;
    const Ft = (1000 * v.P) / vel;
    const Fc = ch.q * vel * vel;
    const Ftot = v.KA * Ft + Fc;
    const k = ch.Fu / Ftot;
    const pr = (v.KA * Ft) / ch.A;
    const pD = SK.interp(vel, D.chainPressure.v, D.chainPressure.p);
    const c = ((z2 - z1) / (2 * PI)) ** 2;
    const X0 = (2 * v.a0) / p + (z1 + z2) / 2 + (c * p) / v.a0;
    let X = Math.ceil(X0 - 1e-9);
    if (X % 2) X += 1;
    const m = X - (z1 + z2) / 2;
    const a = (p / 4) * (m + Math.sqrt(m * m - 8 * c));
    const beta1 = 180 - 2 * SK.deg(Math.asin(Math.min(1, (d2 - d1) / (2 * a))));
    const ok = k >= v.kmin && pr <= pD;
    return { ch, p, d1, d2, vel, Ft, Fc, Ftot, k, pr, pD, X0, X, a, beta1, L: X * p, ok };
  }
  function lube(vel) {
    if (vel <= 1) return 'I – ruční mazání (olejnička, štětec) v pravidelných intervalech';
    if (vel <= 4) return 'II – kapkové mazání (4–14 kapek/min) nebo olejem napuštěný knot';
    if (vel <= 10) return 'III – olejová lázeň nebo rozstřik kotoučem, uzavřená skříň';
    return 'IV – tlakové oběhové mazání s chlazením oleje';
  }

  SK.register({
    id: 'retez', cat: 'prevody', icon: 'chain', norm: 'ISO 606, DIN 8187',
    title: 'Řetězové převody',
    sub: 'Výběr válečkového řetězu ISO 606 (jedno- až třířadý), sudý počet článků, přesná osová vzdálenost, rychlost, odstředivá a tahová síla, tlak v kloubech, mazání',
    keys: 'retez retezovy prevod valeckovy iso 606 din 8187 roztec clanky retezove kolo mazani',
    modes: [['check', 'Kontrola'], ['design', 'Návrh řetězu']],
    inputs: [
      { sec: 'Převod' },
      { id: 'P', label: 'Přenášený výkon', sym: 'P', unit: 'kW', value: 3, pos: true },
      { id: 'n1', label: 'Otáčky hnacího kola', sym: 'n<sub>1</sub>', unit: 'min⁻¹', value: 400, pos: true },
      { id: 'z1', label: 'Počet zubů hnacího kola', sym: 'z<sub>1</sub>', unit: '–', value: 19, int: true, min: 7 },
      { id: 'z2', label: 'Počet zubů hnaného kola', sym: 'z<sub>2</sub>', unit: '–', value: 57, int: true, min: 7 },
      { id: 'a0', label: 'Předběžná osová vzdálenost', sym: 'a<sub>0</sub>', unit: 'mm', value: 600, pos: true, help: 'Doporučeno 30 až 50 roztečí' },
      { sec: 'Řetěz' },
      { id: 'ch', label: 'Řetěz (ISO 606 – řada B)', type: 'select', options: D.chains.map((c) => [c.name, `${c.name} – p = ${n(c.p, 3)} mm, F_u = ${n(c.Fu / 1000, 1)} kN`]), value: '12B', modes: ['check'] },
      { id: 'rows', label: 'Počet řad řetězu', type: 'select', value: 1, options: [[1, 'jednořadý (simplex)'], [2, 'dvouřadý (duplex)'], [3, 'třířadý (triplex)']] },
      { id: 'KA', label: 'Provozní součinitel', sym: 'K<sub>A</sub>', type: 'select', value: 1.3,
        options: [[1, '1,0 – rovnoměrný chod (elektromotor, ventilátor)'], [1.3, '1,3 – mírné rázy (dopravníky, obráběcí stroje)'], [1.6, '1,6 – střední rázy (pístové stroje)'], [2, '2,0 – silné rázy (drtiče, lisy)']] },
      { id: 'kmin', label: 'Min. statická bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 7, pos: true },
    ],
    compute(v) {
      const notes = [];
      let r, pick = null, table = null;
      if (v._mode === 'design') {
        const all = D.chains.map((c) => calc(v, c));
        let idx = all.findIndex((x) => x.ok);
        if (idx < 0) { idx = all.length - 1; notes.push({ type: 'bad', t: 'Žádný jednořadý řetěz do 20B nevyhovuje – použijte víceřadý řetěz nebo zvětšete z<sub>1</sub>.' }); }
        r = all[idx];
        pick = { l: 'Navržený řetěz', v: r.ch.name + ' × ' + r.X + ' článků', s: `ISO 606 ; p = ${n(r.p, 3)} mm ; délka ${n(r.L)} mm` };
        table = {
          t: 'Porovnání řetězů', head: ['Řetěz', 'p [mm]', 'F<sub>u</sub> [kN]', 'v [m/s]', 'k', 'p [MPa]', 'p<sub>D</sub> [MPa]', 'Stav'],
          rows: all.map((x) => [x.ch.name, n(x.p, 3), n(x.ch.Fu / 1000, 1), n(x.vel, 2), n(x.k, 1), n(x.pr, 1), n(x.pD, 1), x.ok ? '✔' : '✘']), hl: idx,
        };
      } else r = calc(v, D.chains.find((c) => c.name === v.ch) || D.chains[4]);
      const i = v.z2 / v.z1;
      if (v.z1 < 17) notes.push({ type: 'warn', t: 'z<sub>1</sub> < 17 – nerovnoměrný chod (polygonový efekt), vyšší opotřebení. Doporučeno z<sub>1</sub> = 17 až 25.' });
      if (v.z2 > 120) notes.push({ type: 'warn', t: 'z<sub>2</sub> > 120 – při opotřebení řetězu hrozí přeskakování.' });
      if (i > 7) notes.push({ type: 'warn', t: 'Převodový poměr i > 7 – zvažte dvoustupňový převod.' });
      if (v.a0 < 30 * r.p || v.a0 > 80 * r.p) notes.push({ type: 'warn', t: `Osová vzdálenost mimo doporučený rozsah 30p až 80p (${n(30 * r.p)} – ${n(80 * r.p)} mm).` });
      if (r.beta1 < 120) notes.push({ type: 'warn', t: 'Úhel opásání malého kola < 120°.' });
      notes.push({ type: 'info', t: '<b>Doporučené mazání:</b> ' + lube(r.vel) });
      const fm = [
        { t: 'Roztečné průměry řetězových kol', f: 'd = p / sin(180°/z)', s: `d<sub>1</sub> = ${n(r.d1, 2)} mm ; d<sub>2</sub> = ${n(r.d2, 2)} mm` },
        { t: 'Střední rychlost řetězu', f: 'v = z<sub>1</sub>·p·n<sub>1</sub> / 60 000', s: `= ${v.z1} · ${n(r.p, 3)} · ${n(v.n1)} / 60 000 = ${n(r.vel, 3)} m/s` },
        { t: 'Tahová (užitečná) síla', f: 'F<sub>t</sub> = P / v', s: `= ${n(v.P * 1000)} / ${n(r.vel, 3)} = ${n(r.Ft)} N` },
        { t: 'Odstředivá síla', f: 'F<sub>c</sub> = q·v²', s: `= ${n(r.ch.q)} · ${n(r.vel, 3)}² = ${n(r.Fc, 2)} N` },
        { t: 'Statická bezpečnost', f: 'k = F<sub>u</sub> / (K<sub>A</sub>·F<sub>t</sub> + F<sub>c</sub>)', s: `= ${n(r.ch.Fu)} / (${n(v.KA)} · ${n(r.Ft)} + ${n(r.Fc, 2)}) = ${n(r.k, 2)}` },
        { t: 'Tlak v kloubu', f: 'p = K<sub>A</sub>·F<sub>t</sub> / A', s: `= ${n(v.KA)} · ${n(r.Ft)} / ${n(r.ch.A)} = ${n(r.pr, 2)} MPa (p<sub>D</sub>(v) = ${n(r.pD, 1)} MPa)` },
        { t: 'Počet článků', f: 'X = 2a<sub>0</sub>/p + (z<sub>1</sub>+z<sub>2</sub>)/2 + ((z<sub>2</sub>−z<sub>1</sub>)/2π)²·p/a<sub>0</sub>', s: `= ${n(r.X0, 3)} → zaokrouhleno na sudý počet X = ${r.X}` },
        { t: 'Skutečná osová vzdálenost', f: 'a = p/4·[(X − (z<sub>1</sub>+z<sub>2</sub>)/2) + √((X − (z<sub>1</sub>+z<sub>2</sub>)/2)² − 8((z<sub>2</sub>−z<sub>1</sub>)/2π)²)]', s: `= ${n(r.a, 2)} mm` },
        { t: 'Úhel opásání malého kola', f: 'β<sub>1</sub> = 180° − 2·arcsin((d<sub>2</sub> − d<sub>1</sub>)/(2a))', s: `= ${n(r.beta1, 1)}°` },
      ];
      return {
        pick, formulas: fm, notes, tables: table ? [table] : [],
        results: [
          { l: 'Počet článků (sudý)', s: 'X', v: r.X, u: '–', main: true },
          { l: 'Skutečná osová vzdálenost', s: 'a', v: r.a, u: 'mm', d: 1, main: true },
          { l: 'Rychlost řetězu', s: 'v', v: r.vel, u: 'm/s', main: true },
          { l: 'Tahová síla', s: 'F<sub>t</sub>', v: r.Ft, u: 'N' },
          { l: 'Statická bezpečnost', s: 'k', v: r.k, u: '–', d: 2 },
          { l: 'Tlak v kloubu', s: 'p', v: r.pr, u: 'MPa' },
          { l: 'Převodový poměr', s: 'i', v: i, u: '–', d: 3 },
          { l: 'Otáčky hnaného kola', s: 'n<sub>2</sub>', v: v.n1 / i, u: 'min⁻¹' },
          { l: 'Délka řetězu', s: 'L', v: r.L, u: 'mm' },
          { l: 'Zatížení hřídele (≈ 1,15·F<sub>t</sub>)', s: 'F<sub>H</sub>', v: 1.15 * r.Ft, u: 'N' },
          { l: 'Roztečný průměr kola 1', s: 'd<sub>1</sub>', v: r.d1, u: 'mm' },
          { l: 'Roztečný průměr kola 2', s: 'd<sub>2</sub>', v: r.d2, u: 'mm' },
          { l: 'Úhel opásání', s: 'β<sub>1</sub>', v: r.beta1, u: '°', d: 1 },
          { l: 'Řetěz', t: `${r.ch.name} (p = ${n(r.p, 3)}, b₁ = ${n(r.ch.b1, 2)} mm)` },
        ],
        checks: [
          { l: 'Statická bezpečnost (lom řetězu)', k: r.k, kmin: v.kmin, text: `${n(r.Ftot)} / ${n(r.ch.Fu)} N` },
          { l: 'Tlak v kloubu (opotřebení)', actual: r.pr, allow: r.pD, unit: 'MPa' },
        ],
        svg: sketch(v, r),
      };
    },
  });

  function sketch(v, r) {
    const W = 640, H = 300;
    const span = r.d1 / 2 + r.a + r.d2 / 2;
    const sc = Math.min((W - 80) / span, (H - 80) / Math.max(r.d1, r.d2));
    const R1 = (r.d1 / 2) * sc, R2 = (r.d2 / 2) * sc;
    const c1x = 40 + R1, c2x = c1x + r.a * sc, cy = H / 2;
    let b = '';
    const spr = (cx, R, z) => {
      let o = S.circ(cx, cy, R + 0.32 * r.p * sc, 'pt pf');
      const rr = Math.max(1, (r.ch.d1 / 2) * sc);
      if (z <= 140) for (let k = 0; k < z; k++) { const a = (k / z) * 2 * PI; o += S.circ(cx + R * Math.cos(a), cy + R * Math.sin(a), rr, 'pt thin bgf'); }
      o += S.circ(cx, cy, R, 'cl') + S.circ(cx, cy, Math.max(4, R * 0.18), 'pt bgf');
      o += S.line(cx - R - 14, cy, cx + R + 14, cy, 'cl') + S.line(cx, cy - R - 14, cx, cy + R + 14, 'cl');
      return o;
    };
    b += spr(c1x, R1, v.z1) + spr(c2x, R2, v.z2);
    const L = S.loop(c1x, c2x, cy, R1, R2, 'chain');
    b += L.svg;
    const mx = (L.T1u[0] + L.T2u[0]) / 2, my = (L.T1u[1] + L.T2u[1]) / 2;
    b += S.arrow(mx - 30, my - 14, mx + 30, my - 14 + ((L.T2u[1] - L.T1u[1]) / (L.T2u[0] - L.T1u[0])) * 60, 'fc', 10) + S.text(mx, my - 24, 'F<tspan baseline-shift="sub" font-size="70%">t</tspan> ; v = ' + n(r.vel, 2) + ' m/s', 'txf');
    b += S.arc(c1x, cy, R1 * 0.55, 200, 320, 'mo') + S.text(c1x, cy + 4, 'n₁', 'txm');
    b += S.dim(c1x, cy, c2x, cy, 'a = ' + n(r.a, 1) + ' mm', -(Math.max(R1, R2) + 22));
    b += S.text(c1x, 18, 'z₁ = ' + v.z1, 'txs') + S.text(c2x, 18, 'z₂ = ' + v.z2, 'txs');
    b += S.text(W / 2, H - 4, r.ch.name + ' – ' + r.X + ' článků, β₁ = ' + n(r.beta1, 1) + '°', 'tx');
    return S.svg(W, H + 20, b);
  }
})();
