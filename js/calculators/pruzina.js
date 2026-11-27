/* E15 – Válcové šroubové pružiny tlačné a tažné (EN 13906-1) */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const des = (v) => v._mode === 'design';
  const tl = (v) => v.typ === 'tl';

  function core(v, g) {
    const M = D.springMat.find((m) => m.key === v.mat) || D.springMat[0];
    const { d, Dm, nA, L0 } = g;
    const k = (M.G * d ** 4) / (8 * Dm ** 3 * nA);
    const w = Dm / d, kt = (w + 0.5) / (w - 0.75);
    const Rm = SK.interp(d, M.d, M.Rm);
    const tz = (tl(v) ? 0.5 : 0.45) * Rm;
    const tau = (F) => (8 * F * Dm) / (PI * d ** 3);
    const o = { M, d, Dm, nA, L0, k, w, kt, Rm, tz, tau };
    if (tl(v)) {
      const nt = nA + 2;
      const Lc = v.ends === 'g' ? nt * d : (nt + 1.5) * d;
      const Sa = nA * (0.0015 * (Dm * Dm) / d + 0.1 * d);
      let F1, F2, f1, f2;
      if (v.zad === 'F' || des(v)) { F1 = v.F1; F2 = v.F2; f1 = F1 / k; f2 = F2 / k; }
      else { f1 = L0 - v.L1; f2 = L0 - v.L2; F1 = k * f1; F2 = k * f2; }
      const sc = L0 - Lc, Fc = k * sc;
      const GE = M.G / M.E;
      const lam = (PI * Dm) / (v.nu * L0);
      const rad = 1 - ((1 - GE) / (0.5 + GE)) * lam * lam;
      const sK = rad < 0 ? null : ((L0 * 0.5) / (1 - GE)) * (1 - Math.sqrt(rad));
      Object.assign(o, { nt, Lc, Sa, F1, F2, f1, f2, L1: L0 - f1, L2: L0 - f2, sc, Fc, sK, GE });
    } else {
      const F0 = v.F0;
      const nt = nA;
      const LK = (nA + 1) * d;
      const L0t = LK + 2 * v.LH;
      const f1 = Math.max(0, (v.F1 - F0) / k), f2 = Math.max(0, (v.F2 - F0) / k);
      Object.assign(o, { nt, LK, L0: L0t, F0, F1: v.F1, F2: v.F2, f1, f2, L1: L0t + f1, L2: L0t + f2 });
    }
    const rho = M.rho;
    o.fe = (d / 1000 / (2 * PI * Math.SQRT2 * (Dm / 1000) ** 2 * nA)) * Math.sqrt((M.G * 1e6) / rho);
    o.Lw = PI * Dm * o.nt;
    o.mass = (rho * PI * d * d * o.Lw) / 4 / 1e9;
    return o;
  }

  SK.register({
    id: 'pruzina', cat: 'pruziny', icon: 'spring', norm: 'EN 13906-1/-2',
    title: 'Válcové šroubové pružiny tlačné a tažné',
    sub: 'Tlačné a tažné pružiny – tuhost, pracovní síly, smykové napětí s korekcí zakřivení, vzpěr, vlastní frekvence, napětí v okách (německé / anglické oko)',
    keys: 'pruzina tlacna tazna tuhost stlaceni draty smykove napeti vzper wahl bergstrasser en 13906',
    modes: [['check', 'Kontrola'], ['design', 'Návrh pružiny']],
    inputs: [
      { sec: 'Pružina' },
      { id: 'typ', label: 'Typ pružiny', type: 'select', options: [['tl', 'Tlačná'], ['ta', 'Tažná (s háky)']], value: 'tl' },
      { id: 'mat', label: 'Materiál drátu', type: 'select', options: D.springMat.map((m) => [m.key, m.name]), value: 'DH' },
      { id: 'd', label: 'Průměr drátu', sym: 'd', unit: 'mm', value: 3, pos: true, show: (v) => !des(v) },
      { id: 'Dm', label: 'Střední průměr pružiny', sym: 'D', unit: 'mm', value: 24, pos: true },
      { id: 'nA', label: 'Počet činných závitů', sym: 'n', unit: '–', value: 8.5, pos: true, show: (v) => !des(v) },
      { id: 'L0', label: 'Volná délka', sym: 'L<sub>0</sub>', unit: 'mm', value: 70, pos: true, show: (v) => !des(v) && tl(v) },
      { id: 'ends', label: 'Konce', type: 'select', options: [['g', 'přiložené a broušené (n<sub>t</sub> = n + 2)'], ['u', 'přiložené, nebroušené']], value: 'g', show: tl },
      { id: 'nu', label: 'Uložení konců (vzpěr)', sym: 'ν', type: 'select', show: tl, value: 0.5,
        options: [[0.5, 'ν = 0,5 – oba konce vedené rovnoběžně'], [0.7, 'ν = 0,7 – jeden vedený, druhý kloubový'], [1, 'ν = 1 – oba konce kloubové'], [2, 'ν = 2 – jeden konec volný']] },
      { id: 'LH', label: 'Vnitřní délka háku', sym: 'L<sub>H</sub>', unit: 'mm', value: 20, pos: true, show: (v) => !tl(v) },
      { id: 'F0', label: 'Počáteční předpětí', sym: 'F<sub>0</sub>', unit: 'N', value: 20, min: 0, show: (v) => !tl(v) },
      { id: 'hook', label: 'Tvar oka', type: 'select', value: 'de', show: (v) => !tl(v), options: [['de', 'Německé oko (celé, vyhnuté v ose)'], ['en', 'Anglické oko (přes střed, s přechodovým ohybem)'], ['half', 'Poloviční oko']] },
      { id: 'r2', label: 'Poloměr přechodového ohybu oka (k ose drátu)', sym: 'r<sub>2</sub>', unit: 'mm', value: 6, pos: true, show: (v) => !tl(v) },
      { sec: 'Pracovní stav' },
      { id: 'zad', label: 'Zadání', type: 'select', options: [['F', 'Pracovní síly F₁, F₂'], ['L', 'Pracovní délky L₁, L₂']], value: 'F', show: (v) => tl(v) && !des(v) },
      { id: 'F1', label: 'Síla v předpjatém stavu', sym: 'F<sub>1</sub>', unit: 'N', value: 80, min: 0, show: (v) => !tl(v) || v.zad === 'F' || des(v) },
      { id: 'F2', label: 'Síla v plně zatíženém stavu', sym: 'F<sub>2</sub>', unit: 'N', value: 200, pos: true, show: (v) => !tl(v) || v.zad === 'F' || des(v) },
      { id: 'L1', label: 'Délka v předpjatém stavu', sym: 'L<sub>1</sub>', unit: 'mm', value: 58, pos: true, show: (v) => tl(v) && v.zad === 'L' && !des(v) },
      { id: 'L2', label: 'Délka v zatíženém stavu', sym: 'L<sub>2</sub>', unit: 'mm', value: 42, pos: true, show: (v) => tl(v) && v.zad === 'L' && !des(v) },
      { id: 'h', label: 'Pracovní zdvih h = f₂ − f₁', sym: 'h', unit: 'mm', value: 15, pos: true, show: des },
    ],
    compute(v) {
      if (v.F1 > v.F2 && (!tl(v) || v.zad === 'F' || des(v))) throw new Error('Síla F₁ musí být menší než F₂.');
      const notes = [];
      let g, pick = null;
      if (des(v)) {
        const M = D.springMat.find((m) => m.key === v.mat) || D.springMat[0];
        const kreq = (v.F2 - v.F1) / v.h;
        let dSel = null;
        for (const d of D.stdWire) {
          const w = v.Dm / d;
          if (w > 20) continue;
          if (w < 4) break;
          const tz = (tl(v) ? 0.5 : 0.45) * SK.interp(d, M.d, M.Rm);
          if ((8 * 1.15 * v.F2 * v.Dm) / (PI * d ** 3) <= tz) { dSel = d; break; }
        }
        if (!dSel) throw new Error('Pro zadaný střední průměr nelze navrhnout drát (index pružiny mimo rozsah 4–20). Změňte D.');
        let nA = Math.max(2, Math.round(((M.G * dSel ** 4) / (8 * v.Dm ** 3 * kreq)) * 2) / 2);
        let L0 = 0;
        if (tl(v)) {
          const k = (M.G * dSel ** 4) / (8 * v.Dm ** 3 * nA);
          const nt = nA + 2, Lc = v.ends === 'g' ? nt * dSel : (nt + 1.5) * dSel;
          const Sa = nA * (0.0015 * (v.Dm * v.Dm) / dSel + 0.1 * dSel);
          L0 = Math.ceil((Lc + Sa + v.F2 / k) * 2) / 2;
        }
        g = { d: dSel, Dm: v.Dm, nA, L0 };
        pick = { l: 'Navržená pružina', v: `d = ${n(dSel)} ; D = ${n(v.Dm)} ; n = ${n(nA)}${tl(v) ? ' ; L₀ = ' + n(L0) : ''} mm`, s: `požadovaná tuhost k = ${n(kreq, 3)} N/mm` };
      } else g = { d: v.d, Dm: v.Dm, nA: v.nA, L0: v.L0 };
      const o = core(v, g);
      const t1 = o.tau(o.F1), t2 = o.tau(o.F2);
      const fm = [
        { t: 'Index pružiny a korekční součinitel (Bergsträsser)', f: 'w = D/d ; k<sub>τ</sub> = (w + 0,5)/(w − 0,75)', s: `w = ${n(o.w, 3)} ; k<sub>τ</sub> = ${n(o.kt, 3)}` },
        { t: 'Tuhost pružiny', f: 'k = G·d⁴ / (8·D³·n)', s: `= ${n(o.M.G)} · ${n(o.d)}⁴ / (8 · ${n(o.Dm)}³ · ${n(o.nA)}) = ${n(o.k, 4)} N/mm` },
        { t: 'Smykové napětí v drátu', f: 'τ = 8·F·D / (π·d³)', s: `τ<sub>1</sub> = ${n(t1)} MPa ; τ<sub>2</sub> = ${n(t2)} MPa ; τ<sub>k2</sub> = k<sub>τ</sub>·τ<sub>2</sub> = ${n(o.kt * t2)} MPa` },
        { t: 'Pevnost drátu a dovolené napětí', f: tl(v) ? 'τ<sub>zul</sub> = 0,5·R<sub>m</sub>(d)' : 'τ<sub>zul</sub> = 0,45·R<sub>m</sub>(d)', s: `R<sub>m</sub> = ${n(o.Rm)} MPa → τ<sub>zul</sub> = ${n(o.tz)} MPa` },
      ];
      const res = [
        { l: 'Tuhost pružiny', s: 'k', v: o.k, u: 'N/mm', d: 3, main: true },
        { l: 'Napětí při F<sub>2</sub>', s: 'τ<sub>2</sub>', v: t2, u: 'MPa', main: true },
        { l: 'Síla F₁', s: 'F<sub>1</sub>', v: o.F1, u: 'N' },
        { l: 'Síla F₂', s: 'F<sub>2</sub>', v: o.F2, u: 'N' },
        { l: tl(v) ? 'Stlačení f₁' : 'Prodloužení f₁', s: 'f<sub>1</sub>', v: o.f1, u: 'mm', d: 2 },
        { l: tl(v) ? 'Stlačení f₂' : 'Prodloužení f₂', s: 'f<sub>2</sub>', v: o.f2, u: 'mm', d: 2 },
        { l: 'Délka L₁', s: 'L<sub>1</sub>', v: o.L1, u: 'mm', d: 2 },
        { l: 'Délka L₂', s: 'L<sub>2</sub>', v: o.L2, u: 'mm', d: 2 },
        { l: 'Korigované napětí', s: 'τ<sub>k2</sub>', v: o.kt * t2, u: 'MPa' },
        { l: 'Dovolené napětí', s: 'τ<sub>zul</sub>', v: o.tz, u: 'MPa' },
        { l: 'Index pružiny', s: 'w', v: o.w, u: '–', d: 2 },
        { l: 'Vlastní frekvence', s: 'f<sub>e</sub>', v: o.fe, u: 'Hz' },
        { l: 'Délka drátu', s: 'L<sub>d</sub>', v: o.Lw, u: 'mm' },
        { l: 'Hmotnost pružiny', s: 'm', v: o.mass * 1000, u: 'g' },
      ];
      const checks = [{ l: 'Smykové napětí při F<sub>2</sub>', actual: t2, allow: o.tz, unit: 'MPa' }];
      if (o.w < 4 || o.w > 20) notes.push({ type: 'warn', t: `Index pružiny w = ${n(o.w, 2)} je mimo doporučený rozsah 4 až 20 (výrobní obtížnost).` });
      if (tl(v)) {
        if (!des(v) && v.zad === 'L' && !(v.L1 > v.L2)) throw new Error('Musí platit L₁ > L₂.');
        const tc = o.tau(o.Fc);
        fm.push(
          { t: 'Celkový počet závitů a délka na doraz', f: 'n<sub>t</sub> = n + 2 ; L<sub>c</sub> = ' + (v.ends === 'g' ? 'n<sub>t</sub>·d' : '(n<sub>t</sub> + 1,5)·d'), s: `n<sub>t</sub> = ${n(o.nt)} ; L<sub>c</sub> = ${n(o.Lc, 2)} mm` },
          { t: 'Součet minimálních mezer mezi závity', f: 'S<sub>a</sub> = n·(0,0015·D²/d + 0,1·d)', s: `= ${n(o.Sa, 2)} mm → L<sub>2</sub> ≥ L<sub>c</sub> + S<sub>a</sub> = ${n(o.Lc + o.Sa, 2)} mm` },
          { t: 'Síla a napětí na doraz', f: 'F<sub>c</sub> = k·(L<sub>0</sub> − L<sub>c</sub>) ; τ<sub>c</sub> = 8·F<sub>c</sub>·D/(π·d³)', s: `F<sub>c</sub> = ${n(o.Fc)} N ; τ<sub>c</sub> = ${n(tc)} MPa` },
          { t: 'Kritické stlačení pro vzpěr (EN 13906-1)', f: 's<sub>K</sub> = L<sub>0</sub>·0,5/(1 − G/E)·[1 − √(1 − (1 − G/E)/(0,5 + G/E)·(π·D/(ν·L<sub>0</sub>))²)]', s: o.sK === null ? 'odmocnina záporná → pružina je stabilní (nevybočí)' : `= ${n(o.sK, 2)} mm` },
        );
        res.splice(8, 0, { l: 'Délka na doraz', s: 'L<sub>c</sub>', v: o.Lc, u: 'mm', d: 2 }, { l: 'Síla na doraz', s: 'F<sub>c</sub>', v: o.Fc, u: 'N' }, { l: 'Napětí na doraz', s: 'τ<sub>c</sub>', v: tc, u: 'MPa' },
          { l: 'Vzpěr', t: o.sK === null ? 'stabilní' : 's<sub>K</sub> = ' + n(o.sK, 1) + ' mm', st: o.sK === null || o.sK > o.f2 ? 'ok' : 'bad' });
        checks.push({ l: 'Napětí na doraz τ<sub>c</sub> (doporučení)', actual: tc, allow: o.tz, unit: 'MPa' });
        checks.push({ l: 'Mezery mezi závity (L<sub>2</sub> ≥ L<sub>c</sub> + S<sub>a</sub>)', pass: o.L2 >= o.Lc + o.Sa - 1e-9, text: `${n(o.L2, 2)} ≥ ${n(o.Lc + o.Sa, 2)} mm`, u: (o.L0 - o.L2) / Math.max(o.L0 - o.Lc - o.Sa, 1e-9) });
        checks.push({ l: 'Stabilita (vzpěr)', pass: o.sK === null || o.f2 < o.sK, text: o.sK === null ? 'stabilní' : `f<sub>2</sub> = ${n(o.f2, 1)} < s<sub>K</sub> = ${n(o.sK, 1)} mm`, u: o.sK === null ? 0 : o.f2 / o.sK });
        if (o.sK !== null && o.f2 >= o.sK) notes.push({ type: 'bad', t: 'Pružina vybočí – použijte vedení na trnu nebo v pouzdře, zmenšete L₀/D nebo změňte uložení konců.' });
        if (o.L2 < o.Lc) notes.push({ type: 'bad', t: 'Pracovní délka L₂ je menší než délka na doraz L<sub>c</sub> – pružina dosedne.' });
      } else {
        fm.push(
          { t: 'Délka tělesa a volná délka', f: 'L<sub>K</sub> = (n + 1)·d ; L<sub>0</sub> = L<sub>K</sub> + 2·L<sub>H</sub>', s: `L<sub>K</sub> = ${n(o.LK, 2)} mm ; L<sub>0</sub> = ${n(o.L0, 2)} mm` },
          { t: 'Prodloužení (s počátečním předpětím)', f: 'f = (F − F<sub>0</sub>) / k', s: `f<sub>1</sub> = ${n(o.f1, 2)} mm ; f<sub>2</sub> = ${n(o.f2, 2)} mm` },
        );
        res.push({ l: 'Volná délka (vč. háků)', s: 'L<sub>0</sub>', v: o.L0, u: 'mm', d: 2 });
        // napětí v oku: ohyb v místě A (oblouk oka) a krut v přechodovém ohybu B (Wahl / Shigley)
        const C1 = o.Dm / o.d, KA = (4 * C1 * C1 - C1 - 1) / (4 * C1 * (C1 - 1));
        const C2 = Math.max((2 * v.r2) / o.d, 1.2), KB = (4 * C2 - 1) / (4 * C2 - 4);
        const hookF = v.hook === 'half' ? 1.1 : 1;
        const sA = o.F2 * ((16 * o.Dm) / (PI * o.d ** 3) * KA + 4 / (PI * o.d * o.d)) * hookF;
        const tB = ((8 * o.F2 * o.Dm) / (PI * o.d ** 3)) * KB;
        const sAz = 0.65 * o.Rm;
        fm.push({ t: 'Ohybové napětí v oku (místo A)', f: 'σ<sub>A</sub> = F·[16·D·K<sub>A</sub>/(π·d³) + 4/(π·d²)] ; K<sub>A</sub> = (4C₁² − C₁ − 1)/(4C₁(C₁ − 1)), C₁ = D/d', s: `K<sub>A</sub> = ${n(KA, 3)} → σ<sub>A</sub> = ${n(sA)} MPa` },
          { t: 'Smykové napětí v přechodovém ohybu (místo B)', f: 'τ<sub>B</sub> = 8·F·D·K<sub>B</sub>/(π·d³) ; K<sub>B</sub> = (4C₂ − 1)/(4C₂ − 4), C₂ = 2r₂/d', s: `K<sub>B</sub> = ${n(KB, 3)} → τ<sub>B</sub> = ${n(tB)} MPa` });
        res.push({ l: 'Ohybové napětí v oku', s: 'σ<sub>A</sub>', v: sA, u: 'MPa' }, { l: 'Krut v přechodu oka', s: 'τ<sub>B</sub>', v: tB, u: 'MPa' });
        checks.push({ l: 'Ohyb v oku σ<sub>A</sub> ≤ 0,65·R<sub>m</sub>', actual: sA, allow: sAz, unit: 'MPa' }, { l: 'Krut v přechodu oka τ<sub>B</sub> ≤ τ<sub>zul</sub>', actual: tB, allow: o.tz, unit: 'MPa' });
        if (v.F1 < v.F0) notes.push({ type: 'info', t: 'Síla F₁ je menší než počáteční předpětí F₀ – pružina se v poloze 1 ještě neprodlužuje.' });
        notes.push({ type: 'info', t: 'U tažných pružin bývá kritické napětí v ohybu háků – u dynamicky zatížených pružin háky zkontrolujte dle EN 13906-2.' });
      }
      fm.push({ t: 'Vlastní frekvence (oba konce vedené)', f: 'f<sub>e</sub> = d / (2π·√2·D²·n) · √(G/ρ)', s: `= ${n(o.fe)} Hz` });
      return {
        pick, results: res, formulas: fm, notes, checks,
        svgs: [{ t: 'Pružina ve stavech 0 – 1 – 2', svg: springs(v, o) }, { t: 'Pracovní diagram F – f', svg: diag(v, o) }],
      };
    },
  });

  function coil(cx, yb, L, w, nt, sw) {
    const pts = [];
    const N = Math.max(2, Math.round(nt * 2));
    for (let i = 0; i <= N; i++) pts.push([cx + (i % 2 ? w / 2 : -w / 2) * (i === 0 || i === N ? 0.2 : 1), yb - (L * i) / N]);
    return `<polyline class="pt" fill="none" style="stroke-width:${sw}" points="${S.pts(pts)}"/>`;
  }

  function springs(v, o) {
    const W = 560, H = 300, yb = 270;
    const Lmax = tl(v) ? o.L0 : o.L2;
    const sc = 220 / Math.max(Lmax, o.Dm * 1.5);
    const w = Math.min(o.Dm * sc, 70), sw = Math.max(1.3, Math.min(o.d * sc, 6));
    let b = S.line(40, yb, W - 40, yb, 'pt thick') + S.hatchBox(40, yb, W - 80, 10);
    const states = [['L₀', o.L0, 0], ['L₁', o.L1, o.F1], ['L₂', o.L2, o.F2]];
    states.forEach(([lab, L, F], i) => {
      const cx = 130 + i * 160;
      const Lp = tl(v) ? L * sc : (L - 2 * v.LH) * sc;
      const yTop = yb - L * sc;
      if (tl(v)) {
        b += coil(cx, yb, Lp, w, o.nt, sw);
        b += S.rect(cx - w / 2 - 10, yTop - 6, w + 20, 6, 'pt pf');
        if (F > 0) b += S.arrow(cx, yTop - 50, cx, yTop - 8, 'fc', 10) + S.text(cx + 6, yTop - 36, 'F = ' + n(F), 'txf', 'start');
      } else {
        const hp = v.LH * sc;
        b += S.line(cx, yb, cx, yb - hp, 'pt') + coil(cx, yb - hp, Lp, w, o.nt, sw) + S.line(cx, yb - hp - Lp, cx, yTop, 'pt');
        if (F > 0) b += S.arrow(cx, yTop, cx, yTop - 40, 'fc', 10) + S.text(cx + 6, yTop - 26, 'F = ' + n(F), 'txf', 'start');
      }
      b += S.dim(cx + w / 2 + 14, yb, cx + w / 2 + 14, yTop, lab + ' = ' + n(L, 1), -10);
    });
    return S.svg(W, H, b);
  }

  function diag(v, o) {
    if (tl(v)) {
      const xs = [0, o.sc], ys = [0, o.Fc];
      return S.chart({ w: 600, h: 230, xmin: 0, xmax: o.sc * 1.05, ymin: 0, ymax: o.Fc * 1.12, xl: 'stlačení f [mm]', yl: 'F [N]',
        series: [{ x: xs, y: ys, cls: 'c1', label: 'F = k·f' }],
        vlines: o.sK !== null ? [{ x: Math.min(o.sK, o.sc * 1.05), t: 's<tspan baseline-shift="sub" font-size="70%">K</tspan>' }] : [],
        pts: [{ x: o.f1, y: o.F1, t: 'F₁' }, { x: o.f2, y: o.F2, t: 'F₂' }, { x: o.sc, y: o.Fc, t: 'F<tspan baseline-shift="sub" font-size="70%">c</tspan>', a: 'end' }] });
    }
    const fmax = o.f2 * 1.2 || 1;
    return S.chart({ w: 600, h: 230, xmin: 0, xmax: fmax, ymin: 0, ymax: (o.F0 + o.k * fmax) * 1.1, xl: 'prodloužení f [mm]', yl: 'F [N]',
      series: [{ x: [0, fmax], y: [o.F0, o.F0 + o.k * fmax], cls: 'c1', label: 'F = F₀ + k·f' }],
      pts: [{ x: o.f1, y: Math.max(o.F1, o.F0), t: 'F₁' }, { x: o.f2, y: o.F2, t: 'F₂' }] });
  }
})();
