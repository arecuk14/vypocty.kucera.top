/* E16 – Strojařské převodníky: výkon–moment–otáčky, tlak/napětí, tvrdost */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const PW = ['power'], PR = ['pressure'], HD = ['hardness'];
  const PU = [
    ['Pa', 'Pa', 1], ['kPa', 'kPa', 1e3], ['MPa', 'MPa (= N/mm²)', 1e6], ['GPa', 'GPa', 1e9], ['bar', 'bar', 1e5], ['mbar', 'mbar', 100],
    ['atm', 'atm (fyzikální atmosféra)', 101325], ['at', 'at = kp/cm² (technická atm.)', 98066.5], ['psi', 'psi (lbf/in²)', 6894.757293],
    ['ksi', 'ksi', 6894757.293], ['torr', 'mm Hg (torr)', 133.322368], ['mH2O', 'm H₂O', 9806.65],
  ];
  const HS = [['HV', 'Vickers HV', 0], ['HB', 'Brinell HB', 1], ['HRC', 'Rockwell HRC', 2], ['Rm', 'Pevnost v tahu R<sub>m</sub> [MPa]', 3]];

  SK.register({
    id: 'prevodniky', cat: 'jednotky', icon: 'units',
    title: 'Převodníky a rychlé pomůcky',
    sub: 'Výkon ↔ krouticí moment ↔ otáčky, převod tlaků a napětí, orientační převod tvrdostí HRC ↔ HB ↔ HV ↔ R<sub>m</sub>',
    keys: 'prevodnik vykon moment otacky kw nm tlak bar psi mpa tvrdost hrc hb hv pevnost jednotky',
    modes: [['power', 'Výkon – moment – otáčky'], ['pressure', 'Tlak a napětí'], ['hardness', 'Tvrdost']],
    inputs: [
      { sec: 'P = M<sub>k</sub> · ω', modes: PW },
      { id: 'what', label: 'Vypočítat', type: 'select', modes: PW, value: 'Mk', options: [['P', 'Výkon P'], ['Mk', 'Krouticí moment M<sub>k</sub>'], ['n', 'Otáčky n']] },
      { id: 'P', label: 'Výkon', sym: 'P', unit: 'kW', value: 11, pos: true, modes: PW, show: (v) => v.what !== 'P' },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 72, pos: true, modes: PW, show: (v) => v.what !== 'Mk' },
      { id: 'n', label: 'Otáčky', sym: 'n', unit: 'min⁻¹', value: 1460, pos: true, modes: PW, show: (v) => v.what !== 'n' },
      { id: 'eta', label: 'Účinnost převodu (pro výstup)', sym: 'η', unit: '–', value: 1, pos: true, max: 1, modes: PW },
      { id: 'i', label: 'Převodový poměr (pro výstup)', sym: 'i', unit: '–', value: 1, pos: true, modes: PW },
      { sec: 'Převod tlaku / napětí', modes: PR },
      { id: 'pv', label: 'Hodnota', sym: 'p', unit: '', value: 10, any: true, modes: PR },
      { id: 'pu', label: 'Jednotka', type: 'select', modes: PR, value: 'bar', options: PU.map((u) => [u[0], u[1]]) },
      { sec: 'Převod tvrdosti (oceli)', modes: HD },
      { id: 'hs', label: 'Zadaná stupnice', type: 'select', modes: HD, value: 'HRC', options: HS.map((h) => [h[0], h[1]]) },
      { id: 'hv', label: 'Hodnota', unit: '', value: 45, pos: true, modes: HD },
    ],
    compute(v) { return v._mode === 'power' ? power(v) : v._mode === 'pressure' ? pressure(v) : hardness(v); },
  });

  function power(v) {
    let P = v.P, M = v.Mk, N = v.n;
    const K = 30000 / PI; // 9549,3
    if (v.what === 'P') P = (M * N) / K;
    else if (v.what === 'Mk') M = (K * P) / N;
    else N = (K * P) / M;
    const w = (PI * N) / 30;
    const n2 = N / v.i, M2 = M * v.i * v.eta, P2 = P * v.eta;
    const fm = [
      { t: 'Úhlová rychlost', f: 'ω = π·n / 30', s: `= π · ${n(N)} / 30 = ${n(w)} rad/s` },
      { t: 'Výkon', f: 'P = M<sub>k</sub>·ω = M<sub>k</sub>·n / 9549', s: `= ${n(M)} · ${n(N)} / 9549,3 = ${n(P, 4)} kW` },
      { t: 'Krouticí moment', f: 'M<sub>k</sub> = 9549·P / n', s: `= 9549,3 · ${n(P, 4)} / ${n(N)} = ${n(M, 4)} N·m` },
      { t: 'Výstup převodu', f: 'n<sub>2</sub> = n/i ; M<sub>k2</sub> = M<sub>k</sub>·i·η ; P<sub>2</sub> = P·η', s: `n<sub>2</sub> = ${n(n2)} min⁻¹ ; M<sub>k2</sub> = ${n(M2)} N·m ; P<sub>2</sub> = ${n(P2, 4)} kW` },
    ];
    const xs = [], ys = [];
    for (let k = 1; k <= 80; k++) { const nn = (N * 2.2 * k) / 80; xs.push(nn); ys.push((K * P) / nn); }
    return {
      formulas: fm,
      results: [
        { l: 'Výkon', s: 'P', v: P, u: 'kW', d: 4, main: v.what === 'P' },
        { l: 'Krouticí moment', s: 'M<sub>k</sub>', v: M, u: 'N·m', d: 3, main: v.what === 'Mk' },
        { l: 'Otáčky', s: 'n', v: N, u: 'min⁻¹', main: v.what === 'n' },
        { l: 'Úhlová rychlost', s: 'ω', v: w, u: 'rad/s' },
        { l: 'Výkon', s: 'P', v: P * 1000, u: 'W' },
        { l: 'Výkon (metrická koňská síla)', s: 'P', v: (P * 1000) / 735.49875, u: 'k (PS)' },
        { l: 'Výkon (mechanical horsepower)', s: 'P', v: (P * 1000) / 745.69987, u: 'hp' },
        { l: 'Krouticí moment', s: 'M<sub>k</sub>', v: M / D.g, u: 'kp·m' },
        { l: 'Krouticí moment', s: 'M<sub>k</sub>', v: M / 1.3558179, u: 'lbf·ft' },
        { l: 'Otáčky', s: 'n', v: N / 60, u: 's⁻¹' },
        { sec: 'Výstup převodu (i = ' + n(v.i) + ', η = ' + n(v.eta) + ')' },
        { l: 'Výstupní otáčky', s: 'n<sub>2</sub>', v: n2, u: 'min⁻¹' },
        { l: 'Výstupní moment', s: 'M<sub>k2</sub>', v: M2, u: 'N·m' },
        { l: 'Výstupní výkon', s: 'P<sub>2</sub>', v: P2, u: 'kW', d: 4 },
      ],
      svgs: [{ t: 'Krouticí moment při konstantním výkonu P = ' + n(P, 3) + ' kW', svg: S.chart({ w: 620, h: 240, xmin: 0, xmax: xs[xs.length - 1], ymin: 0, ymax: M * 4, xl: 'n [min⁻¹]', yl: 'M<tspan baseline-shift="sub" font-size="70%">k</tspan> [N·m]', series: [{ x: xs, y: ys, cls: 'c2' }], pts: [{ x: N, y: M, t: n(M, 1) + ' N·m @ ' + n(N) + ' min⁻¹' }] }) }],
    };
  }

  function pressure(v) {
    const u = PU.find((x) => x[0] === v.pu) || PU[4];
    const Pa = v.pv * u[2];
    const rows = PU.map((x) => [x[1], n(Pa / x[2], 6)]);
    return {
      results: [
        { l: 'Pa', v: Pa, u: 'Pa', main: true }, { l: 'MPa = N/mm²', v: Pa / 1e6, u: 'MPa', main: true, d: 6 },
        { l: 'bar', v: Pa / 1e5, u: 'bar', main: true, d: 6 }, { l: 'psi', v: Pa / 6894.757293, u: 'psi', d: 4 },
      ],
      tables: [{ t: n(v.pv, 6) + ' ' + u[1] + ' =', head: ['Jednotka', 'Hodnota'], rows, hl: PU.indexOf(u) }],
      formulas: [
        { t: 'Definice', f: '1 Pa = 1 N/m² ; 1 MPa = 1 N/mm² ; 1 bar = 10⁵ Pa' },
        { t: 'Anglosaské jednotky', f: '1 psi = 1 lbf/in² = 6 894,757 Pa ; 1 ksi = 6,895 MPa' },
        { t: 'Technické jednotky', f: '1 at = 1 kp/cm² = 98 066,5 Pa ; 1 atm = 101 325 Pa' },
      ],
    };
  }

  function hardness(v) {
    const sc = HS.find((h) => h[0] === v.hs) || HS[2];
    const ci = sc[2];
    const T = D.hardness;
    const out = HS.map((h) => {
      const rows = T.filter((r) => r[ci] !== null && r[h[2]] !== null);
      const xs = rows.map((r) => r[ci]), ys = rows.map((r) => r[h[2]]);
      if (!rows.length || v.hv < xs[0] - 1e-9 || v.hv > xs[xs.length - 1] + 1e-9) return { h, val: null, range: rows.length ? [xs[0], xs[xs.length - 1]] : null };
      return { h, val: SK.interp(v.hv, xs, ys) };
    });
    const notes = [];
    if (out.some((o) => o.val === null && o.h[2] !== ci)) notes.push({ type: 'warn', t: 'Některé stupnice jsou pro zadanou hodnotu mimo svůj rozsah platnosti (HRC ≥ 20, HB ≤ cca 650, R<sub>m</sub> ≤ cca 2 150 MPa).' });
    notes.push({ type: 'info', t: 'Převod je orientační (ISO 18265, nelegované a nízkolegované oceli). Pro jiné materiály, povrchově kalené či za studena tvářené vrstvy převody neplatí.' });
    const hvVal = out[0].val;
    const pts = hvVal !== null && out[3].val !== null ? [{ x: hvVal, y: out[3].val, t: n(out[3].val, 0) + ' MPa' }] : [];
    const rmRows = T.filter((r) => r[3] !== null);
    return {
      notes,
      results: out.map((o) => ({ l: o.h[1], s: o.h[0] === 'Rm' ? 'R<sub>m</sub>' : o.h[0], t: o.val === null ? 'mimo rozsah' : n(o.val, o.h[0] === 'HRC' ? 1 : 0), u: o.h[0] === 'Rm' ? 'MPa' : '', main: o.h[2] !== ci })),
      formulas: [{ t: 'Lineární interpolace v převodní tabulce', f: 'y = y<sub>i</sub> + (y<sub>i+1</sub> − y<sub>i</sub>)·(x − x<sub>i</sub>)/(x<sub>i+1</sub> − x<sub>i</sub>)' }, { t: 'Přibližný vztah pro oceli', f: 'R<sub>m</sub> ≈ 3,3·HV ≈ 3,4·HB [MPa]' }],
      svgs: [{ t: 'Vztah pevnosti R<sub>m</sub> a tvrdosti HV', svg: S.chart({ w: 620, h: 240, xmin: 80, xmax: 660, ymin: 0, ymax: 2300, xl: 'HV', yl: 'R<tspan baseline-shift="sub" font-size="70%">m</tspan> [MPa]', series: [{ x: rmRows.map((r) => r[0]), y: rmRows.map((r) => r[3]), cls: 'c1' }], pts }) }],
      tables: [{ t: 'Převodní tabulka (výřez)', head: ['HV', 'HB', 'HRC', 'R<sub>m</sub> [MPa]'], rows: T.filter((_, i) => i % 3 === 0).map((r) => r.map((x) => (x === null ? '–' : n(x, 1)))) }],
    };
  }
})();
