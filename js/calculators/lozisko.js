/* D13 – Valivá ložiska (ISO 281) a předběžný návrh hřídele na krut */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const B = ['bearing'], H = ['shaft'];
  const BORES = [10, 12, 15, 17, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];

  SK.register({
    id: 'lozisko', cat: 'loziska', icon: 'bearing', norm: 'ISO 281',
    title: 'Valivá ložiska a hřídele',
    sub: 'Trvanlivost L<sub>10</sub>, L<sub>10h</sub> a modifikovaná L<sub>nmh</sub> (a<sub>ISO</sub>) dle ISO 281, ekvivalentní zatížení P a P₀, dvojice kosoúhlých a kuželíkových ložisek O/X, návrh hřídele',
    keys: 'lozisko valive kulickove valeckove trvanlivost l10 l10h dynamicka unosnost ekvivalentni zatizeni hridel navrh prumeru krut iso 281',
    modes: [['bearing', 'Trvanlivost ložiska'], ['pair', 'Dvojice ložisek O / X'], ['shaft', 'Návrh hřídele na krut']],
    inputs: [
      { sec: 'Ložisko', modes: B },
      { id: 'typ', label: 'Typ ložiska', type: 'select', modes: B, value: 'ball', options: [['ball', 'Kuličkové (p = 3)'], ['roller', 'Válečkové / kuželíkové (p = 10/3)']] },
      { id: 'C', label: 'Dynamická únosnost', sym: 'C', unit: 'kN', value: 30.7, pos: true, modes: B },
      { id: 'C0', label: 'Statická únosnost', sym: 'C<sub>0</sub>', unit: 'kN', value: 16.6, pos: true, modes: B },
      { sec: 'Zatížení ložiska', modes: B },
      { id: 'load', label: 'Ekvivalentní zatížení', type: 'select', modes: B, value: 'auto',
        options: [['auto', 'Kuličkové radiální – X, Y automaticky (ISO 281)'], ['xy', 'Zadat součinitele X, Y'], ['P', 'Zadat P přímo']] },
      { id: 'Fr', label: 'Radiální síla', sym: 'F<sub>r</sub>', unit: 'N', value: 2000, min: 0, modes: B, show: (v) => v.load !== 'P' },
      { id: 'Fa', label: 'Axiální síla', sym: 'F<sub>a</sub>', unit: 'N', value: 500, min: 0, modes: B, show: (v) => v.load !== 'P' },
      { id: 'X', label: 'Radiální součinitel', sym: 'X', unit: '–', value: 0.56, min: 0, modes: B, show: (v) => v.load === 'xy' },
      { id: 'Y', label: 'Axiální součinitel', sym: 'Y', unit: '–', value: 1.6, min: 0, modes: B, show: (v) => v.load === 'xy' },
      { id: 'P', label: 'Ekvivalentní dynamické zatížení', sym: 'P', unit: 'N', value: 4000, pos: true, modes: B, show: (v) => v.load === 'P' },
      { id: 'fd', label: 'Provozní součinitel (rázy)', sym: 'f<sub>d</sub>', type: 'select', modes: B, value: 1.2,
        options: [[1, '1,0 – klidný chod'], [1.2, '1,2 – lehké rázy (převodovky)'], [1.5, '1,5 – střední rázy'], [2, '2,0 – silné rázy']] },
      { sec: 'Provoz', modes: B },
      { id: 'n', label: 'Otáčky', sym: 'n', unit: 'min⁻¹', value: 1450, pos: true, modes: B },
      { id: 'rel', label: 'Spolehlivost', type: 'select', modes: B, value: 90, options: D.reliability.map(([r, a]) => [r, r + ' % (a₁ = ' + String(a).replace('.', ',') + ')']) },
      { id: 'aiso', label: 'Modifikovaná trvanlivost L_nmh (součinitel a_ISO)', type: 'checkbox', value: true, modes: B },
      { id: 'visc', label: 'Viskozita oleje při provozní teplotě', sym: 'ν', unit: 'mm²/s', value: 20, pos: true, modes: B, show: (v) => v.aiso },
      { id: 'dm', label: 'Střední průměr ložiska (d + D)/2', sym: 'd<sub>m</sub>', unit: 'mm', value: 38.5, pos: true, modes: B, show: (v) => v.aiso },
      { id: 'eC', label: 'Čistota maziva', sym: 'e<sub>C</sub>', type: 'select', value: 0.5, modes: B, show: (v) => v.aiso, options: [[1, '1,0 – extrémní čistota'], [0.8, '0,8 – vysoká čistota (jemná filtrace)'], [0.6, '0,6 – normální čistota (uzavřená ložiska s mazivem)'], [0.5, '0,5 – mírné znečištění'], [0.3, '0,3 – typické znečištění (bez filtrace)'], [0.1, '0,1 – silné znečištění']] },
      { id: 'Lreq', label: 'Požadovaná trvanlivost', sym: 'L<sub>h,req</sub>', unit: 'h', value: 15000, pos: true, modes: ['bearing', 'pair'], help: 'Domácí spotřebiče 1–3 tis. h; stroje v 8h provozu 20–30 tis. h; nepřetržitý provoz 50–100 tis. h' },

      { sec: 'Dvojice ložisek', modes: ['pair'] },
      { id: 'pb', label: 'Ložisko', type: 'select', modes: ['pair'], value: '30207', options: () => (SK.data.standards || []).filter((t) => ['brg-72B', 'brg-73B', 'brg-302', 'brg-322'].includes(t.id)).flatMap((t) => t.rows.map((r) => [r.name, r.name + ' – ' + (t.taper ? 'kuželíkové' : 'kosoúhlé 40°') + ', C = ' + String(r.C).replace('.', ',') + ' kN'])) },
      { id: 'arr', label: 'Uspořádání', type: 'select', modes: ['pair'], value: 'O', options: [['O', 'do O (zády k sobě)'], ['X', 'do X (čely k sobě)']] },
      { id: 'FrA', label: 'Radiální síla na ložisko A', sym: 'F<sub>rA</sub>', unit: 'N', value: 4000, min: 0, modes: ['pair'] },
      { id: 'FrB', label: 'Radiální síla na ložisko B', sym: 'F<sub>rB</sub>', unit: 'N', value: 2500, min: 0, modes: ['pair'] },
      { id: 'Ka', label: 'Vnější axiální síla (směr od A k B)', sym: 'K<sub>a</sub>', unit: 'N', value: 1500, any: true, modes: ['pair'] },
      { id: 'np', label: 'Otáčky', sym: 'n', unit: 'min⁻¹', value: 1000, pos: true, modes: ['pair'] },
      { id: 'fdp', label: 'Provozní součinitel', sym: 'f<sub>d</sub>', unit: '–', value: 1.2, pos: true, modes: ['pair'] },
      { sec: 'Zatížení hřídele', modes: H },
      { id: 'zad', label: 'Zadání', type: 'select', modes: H, value: 'Pn', options: [['Pn', 'Výkon a otáčky'], ['Mk', 'Krouticí moment']] },
      { id: 'Ps', label: 'Výkon', sym: 'P', unit: 'kW', value: 15, pos: true, modes: H, show: (v) => v.zad === 'Pn' },
      { id: 'ns', label: 'Otáčky', sym: 'n', unit: 'min⁻¹', value: 960, pos: true, modes: H, show: (v) => v.zad === 'Pn' },
      { id: 'Mks', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 150, pos: true, modes: H, show: (v) => v.zad === 'Mk' },
      { sec: 'Materiál a požadavky', modes: H },
      SK.inMat('mat', 'Materiál hřídele', 'C45N', { modes: H }),
      { id: 'ks', label: 'Bezpečnost (zahrnuje vliv ohybu a únavy)', sym: 'k', unit: '–', value: 5, pos: true, modes: H, help: 'Pro předběžný návrh na čistý krut se volí vysoká bezpečnost 4–8 (nízké τD = 20–40 MPa)' },
      { id: 'c', label: 'Poměr d/D (0 = plná hřídel)', sym: 'c', unit: '–', value: 0, min: 0, max: 0.9, modes: H },
      { id: 'stiff', label: 'Kontrolovat torzní tuhost', type: 'checkbox', value: true, modes: H },
      { id: 'phiD', label: 'Dovolený úhel zkroucení', sym: 'φ<sub>D</sub>\'', unit: '°/m', value: 0.25, pos: true, modes: H, show: (v) => v.stiff },
    ],
    compute(v) { return v._mode === 'bearing' ? bearing(v) : v._mode === 'pair' ? pair(v) : shaft(v); },
  });

  const n0txt = (nn) => (nn < 1000 ? 'ν₁ = 45 000·n<sup>−0,83</sup>·d<sub>m</sub><sup>−0,5</sup>' : 'ν₁ = 4 500·n<sup>−0,5</sup>·d<sub>m</sub><sup>−0,5</sup>');

  /* dvojice kosoúhlých / kuželíkových ložisek */
  function pair(v) {
    const tabs = (SK.data.standards || []).filter((t) => ['brg-72B', 'brg-73B', 'brg-302', 'brg-322'].includes(t.id));
    let t = null, r = null;
    tabs.forEach((tt) => { const x = tt.rows.find((q) => q.name === v.pb); if (x) { t = tt; r = x; } });
    if (!r) throw new Error('Vyberte ložisko.');
    const taper = !!t.taper, e = taper ? r.e : 1.14, Y = taper ? r.Y : 0.57, X = taper ? 0.4 : 0.35, p = taper ? 10 / 3 : 3;
    const ind = (Fr) => (taper ? Fr / (2 * Y) : 1.14 * Fr);
    const FiA = ind(v.FrA), FiB = ind(v.FrB);
    let FaA, FaB;
    if (FiA + v.Ka >= FiB) { FaA = FiA; FaB = FiA + v.Ka; } else { FaB = FiB; FaA = FiB - v.Ka; }
    const P = (Fr, Fa) => v.fdp * (Fa / Math.max(Fr, 1e-9) <= e ? Fr : X * Fr + Y * Fa);
    const PA = P(v.FrA, FaA), PB = P(v.FrB, FaB);
    const L = (Pp) => ((r.C * 1000) / Pp) ** p, Lh = (Pp) => (L(Pp) * 1e6) / (60 * v.np);
    const LhA = Lh(PA), LhB = Lh(PB);
    return {
      results: [{ l: 'Trvanlivost ložiska A', s: 'L<sub>10h,A</sub>', v: LhA, u: 'h', main: true }, { l: 'Trvanlivost ložiska B', s: 'L<sub>10h,B</sub>', v: LhB, u: 'h', main: true },
        { l: 'Indukovaná axiální síla A', s: 'F<sub>iA</sub>', v: FiA, u: 'N' }, { l: 'Indukovaná axiální síla B', s: 'F<sub>iB</sub>', v: FiB, u: 'N' },
        { l: 'Axiální zatížení A', s: 'F<sub>aA</sub>', v: FaA, u: 'N' }, { l: 'Axiální zatížení B', s: 'F<sub>aB</sub>', v: FaB, u: 'N' },
        { l: 'Ekvivalentní zatížení A', s: 'P<sub>A</sub>', v: PA, u: 'N' }, { l: 'Ekvivalentní zatížení B', s: 'P<sub>B</sub>', v: PB, u: 'N' },
        { l: 'Ložisko', t: r.name + ' (C = ' + n(r.C) + ' kN, e = ' + n(e) + ', Y = ' + n(Y) + ')' }],
      checks: [{ l: 'Trvanlivost ložiska A', k: LhA / v.Lreq, kmin: 1, u: v.Lreq / LhA, text: n(LhA) + ' h' }, { l: 'Trvanlivost ložiska B', k: LhB / v.Lreq, kmin: 1, u: v.Lreq / LhB, text: n(LhB) + ' h' }],
      formulas: [
        { t: 'Indukovaná (vnitřní) axiální síla', f: taper ? 'F<sub>i</sub> = F<sub>r</sub>/(2·Y)' : 'F<sub>i</sub> = 1,14·F<sub>r</sub> (α = 40°)', s: `F<sub>iA</sub> = ${n(FiA)} N ; F<sub>iB</sub> = ${n(FiB)} N` },
        { t: 'Rozdělení axiálních sil (' + (v.arr === 'O' ? 'uspořádání O' : 'uspořádání X') + ')', f: 'F<sub>iA</sub> + K<sub>a</sub> ≥ F<sub>iB</sub> ⇒ F<sub>aA</sub> = F<sub>iA</sub>, F<sub>aB</sub> = F<sub>iA</sub> + K<sub>a</sub> ; jinak F<sub>aB</sub> = F<sub>iB</sub>, F<sub>aA</sub> = F<sub>iB</sub> − K<sub>a</sub>', s: `F<sub>aA</sub> = ${n(FaA)} N ; F<sub>aB</sub> = ${n(FaB)} N` },
        { t: 'Ekvivalentní zatížení', f: `F<sub>a</sub>/F<sub>r</sub> ≤ e ⇒ P = F<sub>r</sub> ; jinak P = ${n(X)}·F<sub>r</sub> + ${n(Y)}·F<sub>a</sub>`, s: `P<sub>A</sub> = ${n(PA)} N ; P<sub>B</sub> = ${n(PB)} N` },
        { t: 'Trvanlivost', f: 'L<sub>10h</sub> = (C/P)<sup>p</sup>·10⁶/(60·n)' }],
      notes: [{ type: 'info', t: 'Vnější axiální síla K<sub>a</sub> je kladná ve směru od ložiska A k ložisku B, které ji zachycuje. Ložisko A je to, jehož indukovaná síla působí směrem k B (vhodně označte podle uspořádání).' }],
      svg: (() => {
        const W = 520, H = 220, y = 110;
        let b = S.rect(60, y - 14, 400, 28, 'pt pf') + S.line(40, y, 480, y, 'cl');
        [[130, 'A', v.FrA], [390, 'B', v.FrB]].forEach(([x, l, Fr]) => {
          const sgn = (v.arr === 'O') === (l === 'A') ? 1 : -1;
          b += S.poly([[x - 16, y - 34], [x + 16, y - 46], [x + 16, y - 16], [x - 16, y - 16]].map((q) => [x + (q[0] - x) * sgn, q[1]]), 'pt sec');
          b += S.poly([[x - 16, y + 34], [x + 16, y + 46], [x + 16, y + 16], [x - 16, y + 16]].map((q) => [x + (q[0] - x) * sgn, q[1]]), 'pt sec');
          b += S.arrow(x, y + 100, x, y + 52, 'rx') + S.text(x + 6, y + 96, 'F<tspan baseline-shift="sub" font-size="70%">r' + l + '</tspan>', 'txr', 'start') + S.text(x, y - 60, l, 'txa');
        });
        if (v.Ka) b += S.arrow(220, y, 220 + 70 * Math.sign(v.Ka), y, 'fc', 12) + S.text(255, y - 20, 'K<tspan baseline-shift="sub" font-size="70%">a</tspan>', 'txf');
        b += S.text(260, 20, 'uspořádání ' + v.arr, 'txa');
        return S.svg(W, H, b);
      })(),
    };
  }

  function bearing(v) {
    const p = v.typ === 'ball' ? 3 : 10 / 3;
    const C = v.C * 1000, C0 = v.C0 * 1000;
    const a1 = (D.reliability.find((r) => r[0] === v.rel) || [90, 1])[1];
    const fm = [], notes = [];
    let X = v.X, Y = v.Y, P0, Pb;
    if (v.load === 'auto') {
      const ratio = v.Fa / C0;
      const e = SK.interp(ratio, D.ballXY.fa, D.ballXY.e);
      const Yt = SK.interp(ratio, D.ballXY.fa, D.ballXY.Y);
      if (v.Fr > 0 && v.Fa / v.Fr <= e) { X = 1; Y = 0; } else { X = 0.56; Y = Yt; }
      fm.push({ t: 'Součinitele X, Y (ISO 281, radiální kuličková ložiska)', f: 'F<sub>a</sub>/C<sub>0</sub> → e ; F<sub>a</sub>/F<sub>r</sub> ≤ e ⇒ X = 1, Y = 0 ; jinak X = 0,56', s: `F<sub>a</sub>/C<sub>0</sub> = ${n(ratio, 4)} → e = ${n(e, 3)} ; F<sub>a</sub>/F<sub>r</sub> = ${n(v.Fr > 0 ? v.Fa / v.Fr : Infinity, 3)} → X = ${n(X, 2)}, Y = ${n(Y, 3)}` });
      if (v.typ !== 'ball') notes.push({ type: 'warn', t: 'Automatické X, Y platí pro radiální kuličková ložiska – pro válečková ložiska zadejte X, Y ručně.' });
    }
    if (v.load === 'P') Pb = v.fd * v.P;
    else {
      Pb = v.fd * (X * v.Fr + Y * v.Fa);
      fm.push({ t: 'Ekvivalentní dynamické zatížení', f: 'P = f<sub>d</sub>·(X·F<sub>r</sub> + Y·F<sub>a</sub>)', s: `= ${n(v.fd)} · (${n(X, 3)} · ${n(v.Fr)} + ${n(Y, 3)} · ${n(v.Fa)}) = ${n(Pb)} N` });
    }
    if (v.load === 'P') fm.push({ t: 'Ekvivalentní dynamické zatížení', f: 'P = f<sub>d</sub>·P<sub>zad</sub>', s: `= ${n(Pb)} N` });
    if (!(Pb > 0)) throw new Error('Ekvivalentní zatížení musí být větší než nula.');
    let aIso = 1, kappa = null, nu1 = null;
    if (v.aiso) {
      const Pu = (v.typ === 'ball' ? C0 / 27 : C0 / 22);
      nu1 = v.n < 1000 ? 45000 * Math.pow(v.n, -0.83) * Math.pow(v.dm, -0.5) : 4500 * Math.pow(v.n, -0.5) * Math.pow(v.dm, -0.5);
      kappa = Math.min(Math.max(v.visc / nu1, 0.1), 4);
      const x = (v.eC * Pu) / Pb;
      let core;
      if (v.typ === 'ball') {
        const c = kappa < 0.4 ? 2.2649 / Math.pow(kappa, 0.054381) : kappa < 1 ? 1.9987 / Math.pow(kappa, 0.019087) : 1.9987 / Math.pow(kappa, 0.071739);
        core = 1 - Math.pow(Math.max(2.5671 - c, 0), 0.83) * Math.pow(x, 1 / 3);
        aIso = 0.1 * Math.pow(Math.max(core, 1e-6), -9.3);
      } else {
        const c = kappa < 0.4 ? 1.3993 / Math.pow(kappa, 0.054381) : kappa < 1 ? 1.2348 / Math.pow(kappa, 0.19087) : 1.2348 / Math.pow(kappa, 0.071739);
        core = 1 - (1.5859 - c) * Math.pow(x, 0.4);
        aIso = 0.1 * Math.pow(Math.max(core, 1e-6), -9.185);
      }
      aIso = Math.min(Math.max(aIso, 0.1), 50);
    }
    const L10 = (C / Pb) ** p, Lna = a1 * aIso * L10;
    const Lh = (Lna * 1e6) / (60 * v.n);
    const Creq = Pb * ((v.Lreq * 60 * v.n) / 1e6 / (a1 * aIso)) ** (1 / p);
    P0 = v.load === 'P' ? v.P : v.typ === 'ball' ? Math.max(v.Fr, 0.6 * v.Fr + 0.5 * v.Fa) : v.Fr;
    const s0 = C0 / P0;
    fm.push(
      { t: 'Základní trvanlivost', f: 'L<sub>10</sub> = (C / P)<sup>p</sup>', s: `= (${n(C)} / ${n(Pb)})<sup>${p === 3 ? '3' : '10/3'}</sup> = ${n(L10, 2)} mil. otáček` },
      { t: 'Upravená trvanlivost pro spolehlivost ' + v.rel + ' %', f: 'L<sub>n</sub> = a<sub>1</sub>·L<sub>10</sub>', s: `= ${n(a1)} · ${n(L10, 2)} = ${n(Lna, 2)} mil. otáček` },
      ...(v.aiso ? [{ t: 'Potřebná viskozita (ISO 281, příloha)', f: n0txt(v.n), s: `ν₁ = ${n(nu1, 2)} mm²/s ; κ = ν/ν₁ = ${n(kappa, 3)}` },
        { t: 'Součinitel a<sub>ISO</sub> (ISO 281:2007)', f: v.typ === 'ball' ? 'a<sub>ISO</sub> = 0,1·[1 − (2,5671 − c(κ))<sup>0,83</sup>·(e<sub>C</sub>·C<sub>u</sub>/P)<sup>1/3</sup>]<sup>−9,3</sup>' : 'a<sub>ISO</sub> = 0,1·[1 − (1,5859 − c(κ))·(e<sub>C</sub>·C<sub>u</sub>/P)<sup>0,4</sup>]<sup>−9,185</sup>', s: `C<sub>u</sub> ≈ C<sub>0</sub>/${v.typ === 'ball' ? 27 : 22} ; a<sub>ISO</sub> = ${n(aIso, 3)} ; L<sub>nm</sub> = a₁·a<sub>ISO</sub>·L<sub>10</sub> = ${n(Lna, 2)} mil. ot.` }] : []),
      { t: 'Trvanlivost v hodinách', f: 'L<sub>h</sub> = 10⁶·L<sub>n</sub> / (60·n)', s: `= 10⁶ · ${n(Lna, 2)} / (60 · ${n(v.n)}) = ${n(Lh)} h` },
      { t: 'Potřebná dynamická únosnost', f: 'C<sub>req</sub> = P·(60·n·L<sub>h,req</sub> / (10⁶·a<sub>1</sub>))<sup>1/p</sup>', s: `= ${n(Creq / 1000, 2)} kN` },
      { t: 'Statická bezpečnost', f: 's<sub>0</sub> = C<sub>0</sub> / P<sub>0</sub> ; P<sub>0</sub> = max(F<sub>r</sub>; 0,6·F<sub>r</sub> + 0,5·F<sub>a</sub>)', s: `= ${n(C0)} / ${n(P0)} = ${n(s0, 2)}` },
    );
    // graf L_h(P)
    const xs = [], ys = [], yr = [];
    for (let k = 0; k <= 60; k++) { const P = Pb * (0.5 + (1.5 * k) / 60); xs.push(P); ys.push((a1 * (C / P) ** p * 1e6) / (60 * v.n)); yr.push(v.Lreq); }
    const ch = S.chart({ w: 640, h: 230, xmin: xs[0], xmax: xs[xs.length - 1], ymin: 0, ymax: Math.max(Math.min(ys[0], Lh * 4), v.Lreq * 1.3), xl: 'P [N]', yl: 'L<tspan baseline-shift="sub" font-size="70%">h</tspan> [h]',
      series: [{ x: xs, y: ys, cls: 'c1', label: 'L<tspan baseline-shift="sub" font-size="70%">h</tspan>(P)' }, { x: xs, y: yr, cls: 'c2 dsh', label: 'požadavek' }],
      pts: [{ x: Pb, y: Lh, t: n(Lh) + ' h' }] });
    return {
      formulas: fm, notes,
      results: [
        { l: v.aiso ? 'Modifikovaná trvanlivost v hodinách' : 'Trvanlivost v hodinách', s: 'L<sub>' + (v.rel === 90 ? '10' : v.rel === 99 ? '1' : String(100 - v.rel)) + (v.aiso ? 'm' : '') + 'h</sub>', v: Lh, u: 'h', main: true },
        ...(v.aiso ? [{ l: 'Součinitel modifikace trvanlivosti', s: 'a<sub>ISO</sub>', v: aIso, u: '–', d: 3 }, { l: 'Poměr viskozit', s: 'κ = ν/ν₁', v: kappa, u: '–', d: 3 }, { l: 'Potřebná viskozita', s: 'ν₁', v: nu1, u: 'mm²/s', d: 1 }] : []),
        { l: 'Základní trvanlivost', s: 'L<sub>10</sub>', v: L10, u: 'mil. ot.', main: true },
        { l: 'Ekvivalentní zatížení', s: 'P', v: Pb, u: 'N' },
        { l: 'Potřebná únosnost', s: 'C<sub>req</sub>', v: Creq / 1000, u: 'kN' },
        { l: 'Poměr C / P', s: 'C/P', v: C / Pb, u: '–', d: 2 },
        { l: 'Statická bezpečnost', s: 's<sub>0</sub>', v: s0, u: '–', d: 2 },
        { l: 'Exponent trvanlivosti', s: 'p', t: p === 3 ? '3' : '10/3' },
        { l: 'Součinitel spolehlivosti', s: 'a<sub>1</sub>', v: a1, u: '–' },
      ],
      checks: [
        { l: 'Trvanlivost (L<sub>h</sub> ≥ L<sub>h,req</sub>)', k: Lh / v.Lreq, kmin: 1, text: `${n(Lh)} / ${n(v.Lreq)} h`, u: v.Lreq / Lh },
        { l: 'Únosnost (C ≥ C<sub>req</sub>)', actual: Creq / 1000, allow: v.C, unit: 'kN' },
        { l: 'Statická bezpečnost s<sub>0</sub> ≥ 1', k: s0, kmin: 1, text: 's₀ = ' + n(s0, 2) },
      ],
      svgs: [{ t: 'Ložisko a zatížení', svg: bearingSketch(v) }, { t: 'Trvanlivost v závislosti na zatížení', svg: ch }],
    };
  }

  function bearingSketch(v) {
    const W = 560, Hh = 260, cx = 200, cy = 130;
    let b = '';
    const Ro = 100, Ri = 52, w = 70;
    const ring = (y1, y2) => S.rect(cx - w / 2, y1, w, y2 - y1, 'pt pf');
    b += ring(cy - Ro, cy - Ro + 18) + ring(cy - Ri - 18, cy - Ri) + ring(cy + Ro - 18, cy + Ro) + ring(cy + Ri, cy + Ri + 18);
    const rm = (Ro + Ri) / 2, rb = (Ro - Ri) / 2 - 12;
    if (v.typ === 'ball') b += S.circ(cx, cy - rm, rb, 'pt sec') + S.circ(cx, cy + rm, rb, 'pt sec');
    else b += S.rect(cx - rb, cy - rm - rb, 2 * rb, 2 * rb, 'pt sec') + S.rect(cx - rb, cy + rm - rb, 2 * rb, 2 * rb, 'pt sec');
    b += S.rect(cx - 150, cy - Ri, 300, 2 * Ri, 'pt pf');
    b += S.line(cx - 170, cy, cx + 170, cy, 'cl') + S.line(cx, cy - Ro - 14, cx, cy + Ro + 14, 'cl');
    if (v.load === 'P') b += S.arrow(cx, cy - Ro - 60, cx, cy - Ro - 2) + S.text(cx + 8, cy - Ro - 40, 'P', 'txf', 'start');
    else {
      if (v.Fr > 0) b += S.arrow(cx + 100, cy - 92, cx + 100, cy - 8, 'fc', 12) + S.text(cx + 108, cy - 70, 'F<tspan baseline-shift="sub" font-size="70%">r</tspan> = ' + n(v.Fr) + ' N', 'txf', 'start');
      if (v.Fa > 0) b += S.arrow(cx + 230, cy + 20, cx + 152, cy + 20, 'fc', 12) + S.text(cx + 230, cy + 40, 'F<tspan baseline-shift="sub" font-size="70%">a</tspan> = ' + n(v.Fa) + ' N', 'txf', 'end');
    }
    b += S.text(470, 210, 'C = ' + n(v.C) + ' kN', 'tx') + S.text(470, 228, 'C₀ = ' + n(v.C0) + ' kN', 'tx');
    return S.svg(W, Hh, b);
  }

  function shaft(v) {
    const M = SK.mat(v.mat), L = SK.limits(M);
    const Mk = v.zad === 'Pn' ? (9549.3 * v.Ps) / v.ns : v.Mks;
    const tD = L.s / v.ks;
    const c4 = 1 - v.c ** 4;
    const dt = Math.cbrt((16 * Mk * 1000) / (PI * tD * c4));
    const dp = v.stiff ? Math.pow((32 * Mk * 1000 * 180 * 1000) / (PI * PI * M.G * v.phiD * c4), 0.25) : 0;
    const dreq = Math.max(dt, dp);
    const d = SK.ceilStd(dreq, D.stdD) || Math.ceil(dreq);
    const di = v.c * d;
    const Wk = (PI * d ** 3 * (1 - (di / d) ** 4)) / 16, Ip = (PI * d ** 4 * (1 - (di / d) ** 4)) / 32;
    const tau = (Mk * 1000) / Wk, phi = SK.deg((Mk * 1000 * 1000) / (M.G * Ip));
    const key = D.keys.find((k) => d > k.dmin && d <= k.dmax);
    const bore = BORES.find((x) => x >= d) || null;
    const fm = [];
    if (v.zad === 'Pn') fm.push({ t: 'Krouticí moment', f: 'M<sub>k</sub> = 9549·P / n', s: `= 9549 · ${n(v.Ps)} / ${n(v.ns)} = ${n(Mk)} N·m` });
    fm.push(
      { t: 'Dovolené napětí v krutu', f: `τ<sub>D</sub> = ${L.sN} / k`, s: `= ${n(L.s)} / ${n(v.ks)} = ${n(tD)} MPa` },
      { t: 'Průměr z pevnosti v krutu', f: 'd<sub>τ</sub> = ∛(16·M<sub>k</sub> / (π·τ<sub>D</sub>' + (v.c ? '·(1 − c⁴)' : '') + '))', s: `= ∛(16 · ${n(Mk * 1000)} / (π · ${n(tD)}${v.c ? ' · ' + n(c4, 4) : ''})) = ${n(dt, 2)} mm` },
    );
    if (v.stiff) fm.push({ t: 'Průměr z torzní tuhosti', f: 'd<sub>φ</sub> = ⁴√(32·M<sub>k</sub>·180·10³ / (π²·G·φ<sub>D</sub>\'' + (v.c ? '·(1 − c⁴)' : '') + '))', s: `= ${n(dp, 2)} mm` });
    fm.push({ t: 'Zvolený normalizovaný průměr', f: 'd ≥ max(d<sub>τ</sub>, d<sub>φ</sub>)', s: `= ${n(dreq, 2)} → d = ${n(d)} mm` });
    fm.push({ t: 'Kontrola', f: 'τ<sub>k</sub> = M<sub>k</sub>/W<sub>k</sub> ; φ\' = M<sub>k</sub>·10³/(G·I<sub>p</sub>)', s: `τ<sub>k</sub> = ${n(tau)} MPa ; φ\' = ${n(phi, 3)} °/m` });
    const checks = [{ l: 'Pevnost v krutu', actual: tau, allow: tD, unit: 'MPa', k: L.s / tau, kmin: v.ks }];
    if (v.stiff) checks.push({ l: 'Torzní tuhost', actual: phi, allow: v.phiD, unit: '°/m' });
    return {
      pick: { l: 'Navržený průměr hřídele', v: '⌀ ' + n(d) + ' mm' + (v.c ? ' / ⌀ ' + n(di, 1) : ''), s: `požadováno ${n(dreq, 2)} mm (rozhoduje ${dp > dt ? 'tuhost' : 'pevnost'})` },
      formulas: fm, checks,
      results: [
        { l: 'Krouticí moment', s: 'M<sub>k</sub>', v: Mk, u: 'N·m', main: true },
        { l: 'Průměr z pevnosti', s: 'd<sub>τ</sub>', v: dt, u: 'mm', d: 2 },
        { l: 'Průměr z tuhosti', s: 'd<sub>φ</sub>', v: v.stiff ? dp : NaN, u: 'mm', d: 2 },
        { l: 'Dovolené napětí', s: 'τ<sub>D</sub>', v: tD, u: 'MPa' },
        { l: 'Napětí v krutu', s: 'τ<sub>k</sub>', v: tau, u: 'MPa' },
        { l: 'Poměrný úhel zkroucení', s: 'φ\'', v: phi, u: '°/m', d: 3 },
        { l: 'Doporučené pero (ČSN 02 2562)', t: key ? key.name : '—', u: 'mm' },
        { l: 'Nejbližší vrtání ložiska', t: bore ? String(bore) : '—', u: 'mm' },
      ],
      notes: [{ type: 'info', t: 'Předběžný návrh na čistý krut se sníženým τ<sub>D</sub>. Po návrhu konstrukce hřídele proveďte kontrolu na kombinované namáhání (<a href="#/krut">modul 3</a>) a únavu v místech vrubů (osazení, drážky pro pera).' }],
      svg: shaftSketch(v, d, di, Mk),
    };
  }

  function shaftSketch(v, d, di, Mk) {
    const W = 560, H = 200, y = 100, h = 60;
    let b = S.rect(60, y - h / 2, 360, h, 'pt pf');
    if (di > 0) b += S.line(60, y - (h * di) / d / 2, 420, y - (h * di) / d / 2, 'pt thin dash') + S.line(60, y + (h * di) / d / 2, 420, y + (h * di) / d / 2, 'pt thin dash');
    b += S.rect(150, y - h / 2, 70, 9, 'pt sec');
    b += S.line(40, y, 440, y, 'cl');
    b += `<path class="mo" fill="none" d="M450,${y - 34} A14,34 0 1,1 450,${y + 34}"/>` + S.head(450, y + 34, Math.PI * 0.95, 'mo', 10);
    b += `<path class="mo" fill="none" d="M40,${y + 34} A14,34 0 1,1 40,${y - 34}"/>` + S.head(40, y - 34, -Math.PI * 0.05, 'mo', 10);
    b += S.text(470, y - 30, 'M<tspan baseline-shift="sub" font-size="70%">k</tspan> = ' + n(Mk) + ' N·m', 'txm', 'start');
    b += S.dim(300, y + h / 2, 300, y - h / 2, '⌀' + n(d), -16);
    return S.svg(W, H, b);
  }
})();
