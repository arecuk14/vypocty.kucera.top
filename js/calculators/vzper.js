/* A4 – Vzpěr prutů (Euler, Tetmajer) */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;

  const CASES = {
    vv: { nu: 2, t: 'Vetknutý – volný konec', s: '(ν = 2)' },
    kk: { nu: 1, t: 'Kloub – kloub', s: '(ν = 1)' },
    vk: { nu: 0.699, t: 'Vetknutý – kloub', s: '(ν = 0,7)' },
    vvt: { nu: 0.5, t: 'Vetknutý – vetknutý (posuvně)', s: '(ν = 0,5)' },
  };

  /** Tetmajerova (resp. lineární) oblast nepružného vzpěru */
  function tetmajer(M) {
    if (M.key === 'S235JR') return { a: 310, b: 1.14, c: 0, lm: 105, cap: M.Re, txt: 'σ<sub>kr</sub> = 310 − 1,14·λ', src: 'Tetmajer (ocel S235)' };
    if (M.brittle) return { a: 776, b: 12, c: 0.053, lm: 80, cap: M.Rmd, txt: 'σ<sub>kr</sub> = 776 − 12·λ + 0,053·λ²', src: 'Tetmajer (šedá litina)' };
    const sU = 0.8 * M.Re, a = 1.32 * M.Re, lm = PI * Math.sqrt(M.E / sU), b = (a - sU) / lm;
    return { a, b, c: 0, lm, cap: M.Re, txt: `σ<sub>kr</sub> = ${n(a, 1)} − ${n(b, 3)}·λ`, src: 'lineární náhrada Tetmajer (σ<sub>U</sub> ≈ 0,8·R<sub>e</sub>)' };
  }
  function sigmaKr(lam, M, T) {
    if (lam >= T.lm) return { s: (PI * PI * M.E) / (lam * lam), reg: 'euler' };
    const st = T.a - T.b * lam + T.c * lam * lam;
    if (st >= T.cap) return { s: T.cap, reg: 'tlak' };
    return { s: st, reg: 'tet' };
  }

  SK.register({
    id: 'vzper', cat: 'pevnost', icon: 'buckling', norm: 'Euler, Tetmajer',
    title: 'Vzpěr prutů',
    sub: 'Štíhlost λ, mezní štíhlost, Euler a Tetmajer, vzpěrné křivky ČSN EN 1993-1-1 (a₀–d), excentrický tlak; 4 způsoby uložení',
    keys: 'vzper euler tetmajer stihlost kriticka sila tlak prut sloup',
    modes: [['check', 'Kontrola'], ['design', 'Návrh průřezu']],
    inputs: [
      { sec: 'Uložení a zatížení' },
      { id: 'case', label: 'Uložení konců', type: 'select', options: Object.entries(CASES).map(([k, c]) => [k, c.t + ' ' + c.s]), value: 'kk' },
      { id: 'F', label: 'Osová tlaková síla', sym: 'F', unit: 'N', value: 35000, pos: true },
      { id: 'L', label: 'Délka prutu', sym: 'L', unit: 'mm', value: 2000, pos: true },
      { sec: 'Průřez' },
      ...SK.secInputs({ design: true, value: 'trubka', shapes: ['kruh', 'mezikruzi', 'trubka', 'obdelnik', 'jakl', 'L', '*prof'] }),
      { sec: 'Materiál' },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'met', label: 'Metoda posouzení', type: 'select', value: 'csn', options: [['csn', 'Euler / Tetmajer (strojírenská, bezpečnost k)'], ['en', 'Vzpěrné křivky ČSN EN 1993-1-1 (součinitel χ)']] },
      { id: 'k', label: 'Požadovaná bezpečnost ke vzpěru', sym: 'k<sub>v</sub>', unit: '–', value: 3, pos: true, show: (v) => v.met !== 'en' },
      { id: 'curve', label: 'Křivka vzpěrnosti', type: 'select', value: 'b', show: (v) => v.met === 'en', options: [['a0', 'a₀ (α = 0,13) – S460 válcované I'], ['a', 'a (α = 0,21) – za tepla válcované trubky, I h/b > 1,2 osa y'], ['b', 'b (α = 0,34) – I osa z, svařované I, za studena tvarované trubky'], ['c', 'c (α = 0,49) – U, L, T, plné průřezy'], ['d', 'd (α = 0,76) – svařované skříně s tlustými svary']] },
      { id: 'gM1', label: 'Dílčí součinitel', sym: 'γ<sub>M1</sub>', unit: '–', value: 1.0, pos: true, show: (v) => v.met === 'en' },
      { id: 'e', label: 'Excentricita síly (0 = centrický tlak)', sym: 'e', unit: 'mm', value: 0, min: 0 },
      { type: 'note', text: 'Doporučená bezpečnost: Euler k = 3 až 5, Tetmajer k = 2 až 3 (strojní součásti).' },
    ],
    compute(v) {
      const M = SK.mat(v.mat), T = tetmajer(M), C = CASES[v.case];
      const fm = [], notes = [];
      let pick = null;
      const calc = (s) => {
        const Lk = C.nu * v.L, lam = Lk / s.imin, kr = sigmaKr(lam, M, T);
        return { Lk, lam, kr, Fkr: kr.s * s.A };
      };
      const ALPHA = { a0: 0.13, a: 0.21, b: 0.34, c: 0.49, d: 0.76 };
      const fy = M.Re || M.Rm;
      const enCheck = (s, c0) => {
        const Ncr = (PI * PI * M.E * s.Imin) / c0.Lk ** 2, lb = Math.sqrt((s.A * fy) / Ncr), al = ALPHA[v.curve] || 0.34;
        const ph = 0.5 * (1 + al * (lb - 0.2) + lb * lb), chi = Math.min(1, 1 / (ph + Math.sqrt(Math.max(ph * ph - lb * lb, 0))));
        const Nb = (chi * s.A * fy) / v.gM1;
        return { Ncr, lb, al, ph, chi, Nb, u: v.F / Nb };
      };
      const eccCheck = (s, c0) => {
        if (!(v.e > 0)) return { ok: true };
        const cmax = Math.min(s.B, s.H) / 2, i = s.imin, arg = (c0.Lk / (2 * i)) * Math.sqrt(v.F / (M.E * s.A));
        if (arg >= PI / 2) return { ok: false, unstable: true, arg };
        const smax = (v.F / s.A) * (1 + ((v.e * cmax) / (i * i)) / Math.cos(arg));
        return { ok: fy / smax >= 1.5, smax, arg, cmax, k: fy / smax };
      };
      let sec;
      if (v._mode === 'design' && SK.secDesignable(v.s_shape)) {
        const r = SK.secDesign(v, 's_', (s) => (v.met === 'en' ? enCheck(s, calc(s)).u <= 1 : calc(s).Fkr >= v.k * v.F) && eccCheck(s, calc(s)).ok);
        sec = r.sec;
        pick = { l: 'Navržený průřez', v: sec.name, s: `F<sub>kr</sub> ≥ k·F = ${n(v.k * v.F)} N` };
        if (!r.found) notes.push({ type: 'bad', t: 'Žádný průřez z vestavěné řady nevyhovuje.' });
      } else sec = SK.section(v, 's_');
      const c = calc(sec);
      const sig = v.F / sec.A, k = c.Fkr / v.F;
      const en = enCheck(sec, c), ec = eccCheck(sec, c);
      const regName = { euler: 'pružný vzpěr – Euler', tet: 'nepružný vzpěr – ' + T.src, tlak: 'prostý tlak (krátký prut)' }[c.kr.reg];
      fm.push({ t: 'Minimální kvadratický moment a poloměr setrvačnosti', f: 'i<sub>min</sub> = √(I<sub>min</sub> / S)', s: `= √(${n(sec.Imin)} / ${n(sec.A)}) = ${n(sec.imin)} mm` });
      fm.push({ t: 'Vzpěrná (redukovaná) délka', f: 'L<sub>k</sub> = ν·L', s: `= ${n(C.nu, 3)} · ${n(v.L)} = ${n(c.Lk)} mm` });
      fm.push({ t: 'Štíhlost prutu', f: 'λ = L<sub>k</sub> / i<sub>min</sub>', s: `= ${n(c.Lk)} / ${n(sec.imin)} = ${n(c.lam)}` });
      fm.push({ t: 'Mezní štíhlost (hranice platnosti Eulera)', f: 'λ<sub>m</sub> = π·√(E / σ<sub>U</sub>)', s: `= ${n(T.lm, 1)}` });
      if (c.kr.reg === 'euler') {
        fm.push({ t: 'Kritické napětí – Euler', f: 'σ<sub>kr</sub> = π²·E / λ²', s: `= π² · ${n(M.E)} / ${n(c.lam)}² = ${n(c.kr.s)} MPa` });
        fm.push({ t: 'Kritická síla – Euler', f: 'F<sub>kr</sub> = π²·E·I<sub>min</sub> / L<sub>k</sub>²', s: `= π² · ${n(M.E)} · ${n(sec.Imin)} / ${n(c.Lk)}² = ${n(c.Fkr)} N` });
      } else if (c.kr.reg === 'tet') {
        fm.push({ t: 'Kritické napětí – ' + T.src, f: T.txt, s: `= ${n(c.kr.s)} MPa` });
        fm.push({ t: 'Kritická síla', f: 'F<sub>kr</sub> = σ<sub>kr</sub>·S', s: `= ${n(c.kr.s)} · ${n(sec.A)} = ${n(c.Fkr)} N` });
      } else {
        fm.push({ t: 'Krátký prut – rozhoduje mez kluzu v tlaku', f: 'σ<sub>kr</sub> = ' + (M.brittle ? 'R<sub>md</sub>' : 'R<sub>e</sub>'), s: `= ${n(c.kr.s)} MPa ; F<sub>kr</sub> = ${n(c.Fkr)} N` });
      }
      fm.push({ t: 'Bezpečnost ke vzpěru', f: 'k = F<sub>kr</sub> / F', s: `= ${n(c.Fkr)} / ${n(v.F)} = ${n(k)}` });
      const Fe = (PI * PI * M.E * sec.Imin) / c.Lk ** 2;
      fm.push({ sec: 'Vzpěrné křivky ČSN EN 1993-1-1 (6.3.1)' },
        { t: 'Poměrná štíhlost', f: 'λ̄ = √(A·f<sub>y</sub>/N<sub>cr</sub>)', s: `= √(${n(sec.A)}·${n(fy)}/${n(en.Ncr)}) = ${n(en.lb, 3)}` },
        { t: 'Součinitel vzpěrnosti (křivka ' + v.curve + ', α = ' + n(en.al) + ')', f: 'Φ = 0,5[1 + α(λ̄ − 0,2) + λ̄²] ; χ = 1/(Φ + √(Φ² − λ̄²))', s: `Φ = ${n(en.ph, 4)} ; χ = ${n(en.chi, 4)}` },
        { t: 'Vzpěrná únosnost', f: 'N<sub>b,Rd</sub> = χ·A·f<sub>y</sub>/γ<sub>M1</sub>', s: `= ${n(en.Nb / 1000)} kN` });
      if (v.e > 0 && !ec.unstable) fm.push({ sec: 'Excentrický tlak' }, { t: 'Sečnový vzorec', f: 'σ<sub>max</sub> = F/A·[1 + (e·c/i²)·sec(L<sub>k</sub>/(2i)·√(F/(E·A)))]', s: `c = ${n(ec.cmax)} mm ; σ<sub>max</sub> = ${n(ec.smax)} MPa ; k = R<sub>e</sub>/σ<sub>max</sub> = ${n(ec.k, 3)}` });
      const res = [
        { l: 'Kritická síla', s: 'F<sub>kr</sub>', v: c.Fkr, u: 'N', main: true },
        { l: 'Bezpečnost ke vzpěru', s: 'k', v: k, u: '–', d: 2, main: true },
        { l: 'Štíhlost', s: 'λ', v: c.lam, u: '–', d: 1 },
        { l: 'Mezní štíhlost', s: 'λ<sub>m</sub>', v: T.lm, u: '–', d: 1 },
        { l: 'Oblast', t: regName, u: '' },
        { l: 'Kritické napětí', s: 'σ<sub>kr</sub>', v: c.kr.s, u: 'MPa' },
        { l: 'Tlakové napětí', s: 'σ<sub>d</sub>', v: sig, u: 'MPa' },
        { l: 'Vzpěrná délka', s: 'L<sub>k</sub>', v: c.Lk, u: 'mm' },
        { l: 'Eulerova síla (informativně)', s: 'F<sub>E</sub>', v: Fe, u: 'N' },
        { l: 'Poměrná štíhlost (EN)', s: 'λ̄', v: en.lb, u: '–', d: 3 }, { l: 'Součinitel vzpěrnosti (EN)', s: 'χ', v: en.chi, u: '–', d: 3 }, { l: 'Vzpěrná únosnost (EN)', s: 'N<sub>b,Rd</sub>', v: en.Nb / 1000, u: 'kN' },
        ...(v.e > 0 && !ec.unstable ? [{ l: 'Max. napětí při excentricitě', s: 'σ<sub>max</sub>', v: ec.smax, u: 'MPa' }] : []),
        { sec: 'Průřez ' + sec.name },
        { l: 'Plocha', s: 'S', v: sec.A, u: 'mm²' },
        { l: 'Minimální kvadratický moment', s: 'I<sub>min</sub>', v: sec.Imin, u: 'mm⁴' },
        { l: 'Minimální poloměr setrvačnosti', s: 'i<sub>min</sub>', v: sec.imin, u: 'mm' },
      ];
      if (c.kr.reg !== 'euler') notes.push({ type: 'info', t: `λ = ${n(c.lam, 1)} < λ<sub>m</sub> = ${n(T.lm, 1)} – Eulerův vztah neplatí, použito ${c.kr.reg === 'tet' ? 'Tetmajerovo řešení' : 'řešení prostého tlaku'}.` });
      if (c.lam > 250) notes.push({ type: 'warn', t: 'Velmi štíhlý prut (λ > 250) – citlivý na imperfekce, doporučuje se zvětšit průřez nebo přidat podporu.' });
      return {
        pick, results: res, formulas: fm, notes,
        checks: [
          v.met === 'en' ? { l: 'Vzpěrná únosnost N<sub>Ed</sub> ≤ N<sub>b,Rd</sub> (EN 1993-1-1)', actual: v.F / 1000, allow: en.Nb / 1000, unit: 'kN' } : { l: 'Vzpěrná stabilita (k = F<sub>kr</sub> / F)', k, kmin: v.k, text: `${n(v.F)} / ${n(c.Fkr)} N` },
          ...(v.e > 0 ? [ec.unstable ? { l: 'Excentrický tlak – stabilita', pass: false, text: 'F ≥ F<sub>kr</sub> (sec → ∞)', u: 2 } : { l: 'Excentrický tlak – σ<sub>max</sub> (sečnová metoda), k ≥ 1,5', k: ec.k, kmin: 1.5, text: `σ<sub>max</sub> = ${n(ec.smax)} MPa` }] : []),
        ],
        svgs: [{ t: 'Schéma vzpěru', svg: sketch(v, C, sec, c) }, { t: 'Diagram kritického napětí σ<sub>kr</sub>(λ)', svg: chart(M, T, c, sig) }],
      };
    },
  });

  function shape(cs, s) {
    if (cs === 'vv') return 1 - Math.cos((PI * s) / 2);
    if (cs === 'kk') return Math.sin(PI * s);
    if (cs === 'vvt') return (1 - Math.cos(2 * PI * s)) / 2;
    const bl = 4.4934;
    return (Math.sin(bl * s) - bl * Math.cos(bl * s) - bl * s + bl) / 7.5;
  }

  function sketch(v, C, sec, c) {
    const W = 560, H = 320, x = 150, yb = 280, yt = 60, Lp = yb - yt;
    let b = '';
    b += S.line(x, yb, x, yt, 'ghost');
    const pts = [];
    let mx = 0;
    for (let i = 0; i <= 60; i++) { const s = i / 60; mx = Math.max(mx, Math.abs(shape(v.case, s))); }
    for (let i = 0; i <= 60; i++) { const s = i / 60; pts.push([x + (shape(v.case, s) / mx) * 34, yb - s * Lp]); }
    b += S.pline(pts, 'pt thick');
    const top = pts[pts.length - 1];
    // podpory
    if (v.case === 'kk') b += S.pin(x, yb);
    else b += S.wallH(x - 34, x + 34, yb, 'b');
    if (v.case === 'kk' || v.case === 'vk') {
      b += S.poly([[top[0], yt], [top[0] - 10, yt - 15], [top[0] + 10, yt - 15]], 'pt sup') + S.line(top[0] - 24, yt - 15, top[0] - 24, yt - 40, 'pt') + S.line(top[0] + 24, yt - 15, top[0] + 24, yt - 40, 'pt');
    } else if (v.case === 'vvt') {
      b += S.wallH(x - 34, x + 34, yt, 't');
    }
    b += S.arrow(top[0], yt - 62, top[0], yt - (v.case === 'vv' ? 2 : v.case === 'vvt' ? 14 : 17)) + S.text(top[0] + 8, yt - 44, 'F', 'txf', 'start');
    b += S.dim(x - 40, yb, x - 40, yt, 'L = ' + n(v.L) + ' mm', 0);
    b += S.text(x + 60, (yb + yt) / 2, 'L<tspan baseline-shift="sub" font-size="70%">k</tspan> = ' + n(C.nu, 2) + '·L', 'txa', 'start');
    b += S.text(x + 60, (yb + yt) / 2 + 18, '= ' + n(c.Lk) + ' mm', 'tx', 'start');
    b += S.text(x, H - 6, C.t, 'txs');
    b += `<g transform="translate(330,40)">${sec.draw(220, 240, { pad: 34 })}</g>`;
    return S.svg(W, H, b);
  }

  function chart(M, T, c, sig) {
    const lmax = Math.max(200, c.lam * 1.25);
    const xs = [], eu = [], te = [];
    for (let l = 1; l <= lmax; l += lmax / 200) {
      xs.push(l);
      eu.push(l >= T.lm * 0.55 ? (PI * PI * M.E) / (l * l) : NaN);
      te.push(l <= T.lm ? Math.min(T.cap, T.a - T.b * l + T.c * l * l) : NaN);
    }
    const ymax = Math.max(T.cap * 1.15, c.kr.s * 1.1);
    return S.chart({
      w: 640, h: 250, xmin: 0, xmax: lmax, ymin: 0, ymax, xl: 'λ [–]', yl: 'σ [MPa]',
      series: [
        { x: xs, y: eu, cls: 'c1', label: 'Euler' },
        { x: xs, y: te, cls: 'c2', label: 'Tetmajer / mez' },
      ],
      vlines: [{ x: T.lm, t: 'λ<tspan baseline-shift="sub" font-size="70%">m</tspan>' }],
      pts: [{ x: c.lam, y: c.kr.s, t: 'σ<tspan baseline-shift="sub" font-size="70%">kr</tspan>' }, { x: c.lam, y: sig, t: 'σ<tspan baseline-shift="sub" font-size="70%">d</tspan>', cls: 'c3' }],
    });
  }
})();
