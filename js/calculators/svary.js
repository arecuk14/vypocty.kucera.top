/* A – SVARY (ČSN EN 1993-1-8): tupé, koutové přímé, obvodové, obrazce, děrové a bodové */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const SQ2 = Math.SQRT2;
  /* oceli dle EN 1993-1-1 tab. 3.1 (t ≤ 40 mm) a β_w dle EN 1993-1-8 tab. 4.1 */
  const STEEL = {
    S235: { fy: 235, fu: 360, bw: 0.8 }, S275: { fy: 275, fu: 430, bw: 0.85 }, S355: { fy: 355, fu: 490, bw: 0.9 },
    S420: { fy: 420, fu: 520, bw: 1.0 }, S460: { fy: 460, fu: 540, bw: 1.0 },
  };
  const steelIn = (extra = {}) => [
    { sec: 'Materiál a součinitele' },
    Object.assign({ id: 'st', label: 'Ocel základního materiálu', type: 'select', value: 'S235', options: [...Object.entries(STEEL).map(([k, s]) => [k, `${k} (f_y = ${s.fy}, f_u = ${s.fu} MPa, β_w = ${String(s.bw).replace('.', ',')})`]), ['user', 'Zadat ručně']] }, extra),
    { id: 'fu', label: 'Mez pevnosti', sym: 'f<sub>u</sub>', unit: 'MPa', value: 360, pos: true, show: (v) => v.st === 'user' },
    { id: 'fy', label: 'Mez kluzu', sym: 'f<sub>y</sub>', unit: 'MPa', value: 235, pos: true, show: (v) => v.st === 'user' },
    { id: 'bw', label: 'Korelační součinitel', sym: 'β<sub>w</sub>', unit: '–', value: 0.8, pos: true, show: (v) => v.st === 'user' },
    { id: 'gM2', label: 'Dílčí součinitel svarů', sym: 'γ<sub>M2</sub>', unit: '–', value: 1.25, pos: true },
  ];
  const steel = (v) => (v.st === 'user' ? { fy: v.fy, fu: v.fu, bw: v.bw } : STEEL[v.st] || STEEL.S235);
  const MODES = [['check', 'Kontrola'], ['design', 'Návrh svaru']];
  const aStd = (a) => Math.max(3, Math.ceil(a * 2 - 1e-9) / 2);

  /** srovnávací napětí ve svaru – směrná metoda */
  function directional(sp, st, gM2) {
    const seq = Math.sqrt(sp.sn ** 2 + 3 * (sp.tn ** 2 + sp.tp ** 2));
    const fwd = st.fu / (st.bw * gM2), s1 = (0.9 * st.fu) / gM2;
    return { seq, fwd, s1 };
  }
  const weldChecks = (d, sp) => [
    { l: 'Srovnávací napětí √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ f<sub>u</sub>/(β<sub>w</sub>γ<sub>M2</sub>)', actual: d.seq, allow: d.fwd, unit: 'MPa', k: d.fwd / d.seq },
    { l: 'Kolmé napětí σ⊥ ≤ 0,9·f<sub>u</sub>/γ<sub>M2</sub>', actual: Math.abs(sp.sn), allow: d.s1, unit: 'MPa' },
  ];
  const dirFormulas = (sp, d, st, gM2) => [
    { t: 'Složky napětí v účinném průřezu svaru', f: 'σ⊥, τ⊥, τ∥', s: `σ⊥ = ${n(sp.sn)} MPa ; τ⊥ = ${n(sp.tn)} MPa ; τ∥ = ${n(sp.tp)} MPa` },
    { t: 'Srovnávací napětí (EN 1993-1-8, 4.5.3.2)', f: 'σ<sub>w,ekv</sub> = √(σ⊥² + 3(τ⊥² + τ∥²))', s: `= ${n(d.seq)} MPa ≤ f<sub>u</sub>/(β<sub>w</sub>·γ<sub>M2</sub>) = ${n(st.fu)}/(${n(st.bw)}·${n(gM2)}) = ${n(d.fwd)} MPa` },
    { t: 'Podmínka pro kolmé napětí', f: 'σ⊥ ≤ 0,9·f<sub>u</sub>/γ<sub>M2</sub>', s: `${n(Math.abs(sp.sn))} ≤ ${n(d.s1)} MPa` },
  ];
  /** univerzální návrh: nejmenší a z řady 3; 3,5; … (ok(a) → bool) */
  function designA(ok, amax = 30) {
    for (let a = 3; a <= amax + 1e-9; a += 0.5) if (ok(a)) return a;
    return null;
  }
  function designL(ok, lmin = 10, lmax = 5000) {
    for (let l = lmin; l <= lmax; l += l < 100 ? 5 : 10) if (ok(l)) return l;
    return null;
  }
  const notesFillet = (a, tmin) => {
    const o = [{ type: 'info', t: 'Zatížení zadávejte jako návrhová (se součiniteli zatížení, např. 1,35 stálé / 1,5 proměnné). Odvěsna koutového svaru z = a·√2.' }];
    if (a < 3) o.push({ type: 'warn', t: 'Účinná výška koutového svaru má být alespoň 3 mm (EN 1993-1-8, 4.5.2).' });
    if (tmin && a > 0.7 * tmin) o.push({ type: 'warn', t: `Účinná výška a = ${n(a)} mm je větší než 0,7·t<sub>min</sub> = ${n(0.7 * tmin)} mm – hrozí přehřátí tenkého dílu.` });
    return o;
  };

  /* =============================== TUPÝ SVAR =============================== */
  const PREP = { I: 'I – bez úpravy (t ≤ 4 mm)', V: 'V – jednostranná (t 3–20 mm)', Y: 'Y – V s otupením (t 5–40 mm)', X: 'X – oboustranná (t > 12 mm)', U: 'U – (t > 20 mm)', HV: 'HV / ½V – T-spoj' };
  function grooveArea(prep, t, al, b, c) {
    const tg = Math.tan(SK.rad(al / 2));
    if (prep === 'I') return b * t;
    if (prep === 'V' || prep === 'HV') return (prep === 'HV' ? 0.5 : 1) * t * t * tg + b * t;
    if (prep === 'Y') return (t - c) ** 2 * tg + b * t;
    if (prep === 'X') return 2 * (t / 2) ** 2 * tg + b * t;
    return 0.75 * t * t * tg + b * t + 0.3 * t * 4;
  }
  SK.register({
    id: 'svar-tupy', cat: 'svary', icon: 'weld-butt', norm: 'ČSN EN 1993-1-8, ČSN EN ISO 9692-1',
    title: 'Tupé svary',
    sub: 'Tah/tlak, smyk, ohyb v rovině i z roviny a jejich kombinace; úplný i neúplný průvar, příprava V, X, U, Y; spotřeba přídavného materiálu',
    keys: 'tupy svar pruvar v svar x svar u svar y svar priprava svarovych ploch spotreba elektrod',
    modes: MODES,
    inputs: [
      { sec: 'Geometrie svaru' },
      { id: 'pen', label: 'Průvar', type: 'select', value: 'full', options: [['full', 'Úplný průvar'], ['part', 'Neúplný průvar (účinná výška a)']] },
      { id: 'prep', label: 'Příprava svarových ploch', type: 'select', value: 'V', options: Object.entries(PREP) },
      { id: 't', label: 'Tloušťka (tenčího) plechu', sym: 't', unit: 'mm', value: 10, pos: true },
      { id: 'a', label: 'Účinná výška (hloubka průvaru)', sym: 'a', unit: 'mm', value: 6, pos: true, show: (v) => v.pen === 'part' },
      { id: 'l', label: 'Délka svaru', sym: 'l', unit: 'mm', value: 200, pos: true, show: (v) => v._mode === 'check' },
      { id: 'run', label: 'S náběhovými a výběhovými plechy (l_ef = l)', type: 'checkbox', value: false },
      { id: 'al', label: 'Úhel rozevření', sym: 'α', unit: '°', value: 60, min: 0, max: 120, show: (v) => v.prep !== 'I' },
      { id: 'gap', label: 'Mezera v kořeni', sym: 'b', unit: 'mm', value: 2, min: 0 },
      { id: 'c', label: 'Otupení', sym: 'c', unit: 'mm', value: 2, min: 0, show: (v) => v.prep === 'Y' },
      { sec: 'Návrhové zatížení' },
      { id: 'N', label: 'Normálová síla kolmo na svar', sym: 'N<sub>Ed</sub>', unit: 'kN', value: 300, any: true },
      { id: 'V', label: 'Smyková síla podél svaru', sym: 'V<sub>Ed</sub>', unit: 'kN', value: 50, any: true },
      { id: 'Mi', label: 'Ohybový moment v rovině plechu', sym: 'M<sub>Ed,1</sub>', unit: 'kN·m', value: 2, any: true },
      { id: 'Mo', label: 'Ohybový moment z roviny plechu', sym: 'M<sub>Ed,2</sub>', unit: 'kN·m', value: 0, any: true },
      ...steelIn(),
      { id: 'gM0', label: 'Dílčí součinitel', sym: 'γ<sub>M0</sub>', unit: '–', value: 1.0, pos: true },
      { id: 'aw', label: 'Redukce dle jakosti svaru', type: 'select', value: 1, options: [[1, 'bez redukce (kontrolovaný svar, EN)'], [0.85, '0,85 – vizuální kontrola'], [0.7, '0,70 – montážní svar bez kontroly']] },
    ],
    compute(v) {
      const st = steel(v);
      const full = v.pen === 'full';
      const run = (l) => {
        const lef = v.run ? l : l - 2 * (full ? v.t : v.a);
        if (lef <= 0) return null;
        const th = full ? v.t : v.a;
        const A = th * lef, Wi = (th * lef * lef) / 6, Wo = (lef * th * th) / 6;
        const sig = (v.N * 1e3) / A + (Math.abs(v.Mi) * 1e6) / Wi + (full ? (Math.abs(v.Mo) * 1e6) / Wo : 0);
        const tau = (Math.abs(v.V) * 1e3) / A;
        if (full) { const seq = Math.sqrt(sig * sig + 3 * tau * tau), fd = (v.aw * st.fy) / v.gM0; return { lef, A, Wi, Wo, sig, tau, seq, fd, u: seq / fd }; }
        const sp = { sn: sig / SQ2, tn: sig / SQ2, tp: tau };
        const d = directional(sp, st, v.gM2);
        return { lef, A, Wi, Wo, sig, tau, sp, d, u: Math.max(d.seq / d.fwd, Math.abs(sp.sn) / d.s1) };
      };
      let l = v.l, pick = null;
      if (v._mode === 'design') {
        l = designL((L) => { const r = run(L); return r && r.u <= 1; });
        if (!l) throw new Error('Ani délka 5 m nevyhovuje – zvětšete tloušťku nebo snižte zatížení.');
        pick = { l: 'Minimální délka svaru', v: 'l = ' + n(l) + ' mm', s: full ? 'úplný průvar t = ' + n(v.t) + ' mm' : 'účinná výška a = ' + n(v.a) + ' mm' };
      }
      const r = run(l);
      if (!r) throw new Error('Účinná délka svaru vychází nulová – zvětšete délku l.');
      const Ag = grooveArea(v.prep, v.t, v.al, v.gap, v.c);
      const mFill = (Ag * 1.1 * r.lef * 7.85e-6);
      const fm = [
        { t: 'Účinná délka', f: v.run ? 'l<sub>ef</sub> = l' : 'l<sub>ef</sub> = l − 2·' + (full ? 't' : 'a'), s: `= ${n(r.lef)} mm` },
        { t: 'Průřez svaru', f: 'A<sub>w</sub> = ' + (full ? 't' : 'a') + '·l<sub>ef</sub> ; W<sub>1</sub> = ' + (full ? 't' : 'a') + '·l<sub>ef</sub>²/6 ; W<sub>2</sub> = l<sub>ef</sub>·t²/6', s: `A<sub>w</sub> = ${n(r.A)} mm² ; W<sub>1</sub> = ${n(r.Wi)} mm³ ; W<sub>2</sub> = ${n(r.Wo)} mm³` },
        { t: 'Normálové napětí', f: 'σ = N/A<sub>w</sub> + M<sub>1</sub>/W<sub>1</sub> + M<sub>2</sub>/W<sub>2</sub>', s: `= ${n(r.sig)} MPa` },
        { t: 'Smykové napětí', f: 'τ = V / A<sub>w</sub>', s: `= ${n(r.tau)} MPa` },
      ];
      let checks, res;
      if (full) {
        fm.push({ t: 'Úplný průvar – únosnost rovna základnímu materiálu (EN 1993-1-8, 4.7.1)', f: 'σ<sub>ekv</sub> = √(σ² + 3τ²) ≤ α<sub>w</sub>·f<sub>y</sub>/γ<sub>M0</sub>', s: `${n(r.seq)} ≤ ${n(r.fd)} MPa` });
        checks = [{ l: 'Srovnávací napětí ve svaru (plný průvar)', actual: r.seq, allow: r.fd, unit: 'MPa', k: r.fd / r.seq }];
        res = [{ l: 'Srovnávací napětí', s: 'σ<sub>ekv</sub>', v: r.seq, u: 'MPa', main: true }, { l: 'Návrhová pevnost', s: 'f<sub>d</sub>', v: r.fd, u: 'MPa', main: true }];
      } else {
        fm.push({ t: 'Neúplný průvar – posouzení jako koutový svar s hlubokým průvarem (4.7.2)', f: 'σ⊥ = τ⊥ = σ/√2 ; τ∥ = τ' }, ...dirFormulas(r.sp, r.d, st, v.gM2));
        checks = weldChecks(r.d, r.sp);
        res = [{ l: 'Srovnávací napětí', s: 'σ<sub>w,ekv</sub>', v: r.d.seq, u: 'MPa', main: true }, { l: 'Pevnost svaru', s: 'f<sub>u</sub>/(β<sub>w</sub>γ<sub>M2</sub>)', v: r.d.fwd, u: 'MPa', main: true }];
      }
      fm.push({ t: 'Plocha úkosu a hmotnost svarového kovu (vč. převýšení 10 %)', f: 'A<sub>úkos</sub> ; m = 1,1·A·l<sub>ef</sub>·ρ', s: `A = ${n(Ag)} mm² ; m = ${n(mFill, 3)} kg` });
      res.push({ l: 'Normálové napětí', s: 'σ', v: r.sig, u: 'MPa' }, { l: 'Smykové napětí', s: 'τ', v: r.tau, u: 'MPa' }, { l: 'Účinná délka', s: 'l<sub>ef</sub>', v: r.lef, u: 'mm' },
        { l: 'Plocha úkosu', s: 'A<sub>úkos</sub>', v: Ag, u: 'mm²' }, { l: 'Hmotnost svarového kovu', s: 'm', v: mFill, u: 'kg', d: 3 }, { l: 'Spotřeba na 1 m svaru', s: 'm/l', v: (Ag * 1.1 * 1000 * 7.85e-6), u: 'kg/m', d: 3 });
      const notes = [{ type: 'info', t: 'Doporučená příprava (EN ISO 9692-1): ' + PREP[v.prep] + '. Hmotnost přídavného materiálu dále zvyšte o ztráty (elektrody ×1,6, drát MAG ×1,1).' }];
      if (v.prep === 'I' && v.t > 4) notes.push({ type: 'warn', t: 'Svar I bez úpravy hran je vhodný jen do tloušťky cca 4 mm (oboustranně 8 mm).' });
      return { pick, results: res, checks, formulas: fm, notes, svg: buttSketch(v, l, r) };
    },
  });
  function buttSketch(v, l, r) {
    const W = 600, H = 300;
    let b = S.rect(30, 50, 220, 110) + S.rect(270, 50, 220, 110);
    b += S.poly([[250, 50], [270, 50], [270, 160], [250, 160]], 'weld');
    if (v.N) b += S.arrow(30, 105, -10, 105) + S.arrow(490, 105, 540, 105) + S.text(518, 95, 'N', 'txf');
    if (v.V) b += S.arrow(380, 145, 380, 70, 'fc', 10) + S.text(388, 80, 'V', 'txf', 'start');
    if (v.Mi) b += S.arc(420, 105, 28, 150, 300, 'mo') + S.text(452, 76, 'M₁', 'txm', 'start');
    b += S.dim(270, 160, 270, 50, 'l = ' + n(l), -14);
    // řez úkosem
    const x0 = 200, y0 = 220, t = 40, al = SK.rad((v.al || 0) / 2), g = 6;
    const half = v.prep === 'X' ? t / 2 : v.prep === 'Y' ? t - 10 : t;
    const w = v.prep === 'I' ? 0 : half * Math.tan(al);
    b += S.poly([[x0 - 160, y0], [x0 - g / 2 - w, y0], [x0 - g / 2, y0 + (v.prep === 'X' ? t / 2 : half)], [x0 - g / 2, y0 + t], [x0 - 160, y0 + t]], 'pt pf');
    b += S.poly([[x0 + 160, y0], [x0 + g / 2 + w, y0], [x0 + g / 2, y0 + (v.prep === 'X' ? t / 2 : half)], [x0 + g / 2, y0 + t], [x0 + 160, y0 + t]], 'pt pf');
    if (v.prep === 'X') { b += S.line(x0 - g / 2, y0 + t / 2, x0 - g / 2 - w, y0 + t, 'pt'); b += S.line(x0 + g / 2, y0 + t / 2, x0 + g / 2 + w, y0 + t, 'pt'); }
    b += S.dim(x0 + 160, y0 + t, x0 + 160, y0, 't = ' + n(v.t), -14) + S.text(x0, y0 - 8, 'řez – příprava ' + v.prep + (v.prep !== 'I' ? ', α = ' + n(v.al) + '°' : ''), 'txs');
    b += S.text(460, 230, 'σ = ' + n(r.sig) + ' MPa', 'tx', 'start') + S.text(460, 250, 'τ = ' + n(r.tau) + ' MPa', 'tx', 'start');
    return S.svg(W, H, b);
  }

  /* =============================== KOUTOVÉ SVARY – PŘÍMÉ =============================== */
  SK.register({
    id: 'svar-koutovy', cat: 'svary', icon: 'weld-fillet', norm: 'ČSN EN 1993-1-8',
    title: 'Koutové svary – přímé',
    sub: 'Čelní, boční a šikmý svar, T-spoj zatížený N, V a ohybem; σ⊥, τ⊥, τ∥, σ_ekv; návrh a nebo délky l',
    keys: 'koutovy svar celni bocni sikmy t spoj ucinna vyska a odvesna z sigma tau smerna metoda zjednodusena',
    modes: MODES,
    inputs: [
      { sec: 'Uspořádání' },
      { id: 'arr', label: 'Typ spoje', type: 'select', value: 'bocni', options: [['celni', 'Čelní svar – síla kolmo k ose svaru'], ['bocni', 'Boční svar – síla rovnoběžně s osou svaru'], ['sikmy', 'Šikmý svar – síla pod úhlem θ'], ['T', 'T-spoj – oboustranný svar (N, V, M)']] },
      { id: 'dtarget', label: 'Navrhovat', type: 'select', modes: ['design'], value: 'a', options: [['a', 'účinnou výšku a (při dané délce)'], ['l', 'délku l (při daném a)']] },
      { id: 'a', label: 'Účinná výška svaru', sym: 'a', unit: 'mm', value: 5, pos: true, show: (v) => v._mode === 'check' || v.dtarget === 'l' },
      { id: 'l', label: 'Délka jednoho svaru', sym: 'l', unit: 'mm', value: 150, pos: true, show: (v) => v._mode === 'check' || v.dtarget === 'a' },
      { id: 'nw', label: 'Počet svarů', sym: 'n', unit: '–', value: 2, pos: true, int: true, show: (v) => v.arr !== 'T' },
      { id: 'tw', label: 'Tloušťka připojené stěny (stojiny)', sym: 't', unit: 'mm', value: 10, pos: true },
      { id: 'crat', label: 'Odečíst koncové krátery (l_ef = l − 2a)', type: 'checkbox', value: true },
      { sec: 'Návrhové zatížení' },
      { id: 'F', label: 'Síla', sym: 'F<sub>Ed</sub>', unit: 'kN', value: 150, any: true, show: (v) => v.arr !== 'T' },
      { id: 'th', label: 'Úhel síly k ose svaru', sym: 'θ', unit: '°', value: 45, min: 0, max: 90, show: (v) => v.arr === 'sikmy' },
      { id: 'N', label: 'Normálová síla (tah stěny)', sym: 'N<sub>Ed</sub>', unit: 'kN', value: 80, any: true, show: (v) => v.arr === 'T' },
      { id: 'V', label: 'Smyková síla podél svarů', sym: 'V<sub>Ed</sub>', unit: 'kN', value: 40, any: true, show: (v) => v.arr === 'T' },
      { id: 'M', label: 'Ohybový moment stěny', sym: 'M<sub>Ed</sub>', unit: 'kN·m', value: 1.5, any: true, show: (v) => v.arr === 'T' },
      ...steelIn(),
    ],
    compute(v) {
      const st = steel(v);
      const run = (a, l) => {
        const lef = v.crat ? l - 2 * a : l;
        if (lef <= 0) return null;
        let sp, Aw, extra = {};
        if (v.arr === 'T') {
          Aw = 2 * a * lef;
          const I = 2 * lef * (a ** 3 / 12 + a * ((v.tw + a) / 2) ** 2);
          const sw = (v.N * 1e3) / Aw + (Math.abs(v.M) * 1e6 * (v.tw / 2 + a)) / I;
          sp = { sn: sw / SQ2, tn: sw / SQ2, tp: (Math.abs(v.V) * 1e3) / Aw };
          extra = { I, sw };
        } else {
          Aw = v.nw * a * lef;
          const th = v.arr === 'celni' ? 90 : v.arr === 'bocni' ? 0 : v.th;
          const F = Math.abs(v.F) * 1e3, Fper = F * Math.sin(SK.rad(th)), Fpar = F * Math.cos(SK.rad(th));
          sp = { sn: Fper / (SQ2 * Aw), tn: Fper / (SQ2 * Aw), tp: Fpar / Aw };
          extra = { th, Fper, Fpar };
        }
        const d = directional(sp, st, v.gM2);
        const FwRd = (a * st.fu) / (Math.sqrt(3) * st.bw * v.gM2);
        const FwEd = Math.sqrt((sp.sn * SQ2) ** 2 + sp.tp ** 2) * a; // výslednice na jednotku délky (zjednodušeně)
        return Object.assign({ a, l, lef, Aw, sp, d, FwRd, FwEd, u: Math.max(d.seq / d.fwd, Math.abs(sp.sn) / d.s1) }, extra);
      };
      let a = v.a, l = v.l, pick = null;
      if (v._mode === 'design') {
        if (v.dtarget === 'a') { a = designA((x) => { const r = run(x, l); return r && r.u <= 1; }); if (!a) throw new Error('Ani a = 30 mm nevyhovuje – prodlužte svar.'); pick = { l: 'Navržená účinná výška', v: 'a = ' + n(a) + ' mm', s: 'odvěsna z = ' + n(a * SQ2, 1) + ' mm (zaokrouhleno na 0,5 mm, min. 3 mm)' }; }
        else { l = designL((x) => { const r = run(a, x); return r && r.u <= 1; }, Math.max(30, 6 * a)); if (!l) throw new Error('Ani délka 5 m nevyhovuje.'); pick = { l: 'Minimální délka svaru', v: 'l = ' + n(l) + ' mm', s: 'pro a = ' + n(a) + ' mm' }; }
      }
      const r = run(a, l);
      if (!r) throw new Error('Účinná délka je nulová – zvětšete délku svaru.');
      const fm = [
        { t: 'Účinná délka a plocha svarů', f: 'l<sub>ef</sub> = l' + (v.crat ? ' − 2a' : '') + ' ; A<sub>w</sub> = ' + (v.arr === 'T' ? '2' : 'n') + '·a·l<sub>ef</sub>', s: `l<sub>ef</sub> = ${n(r.lef)} mm ; A<sub>w</sub> = ${n(r.Aw)} mm²` },
      ];
      if (v.arr === 'T') {
        fm.push({ t: 'Kvadratický moment svarového průřezu (sklopeného do roviny styku)', f: 'I<sub>w</sub> = 2·l<sub>ef</sub>·[a³/12 + a·((t + a)/2)²]', s: `= ${n(r.I)} mm⁴` },
          { t: 'Napětí kolmé k rovině styku', f: 'σ<sub>w</sub> = N/A<sub>w</sub> + M·(t/2 + a)/I<sub>w</sub>', s: `= ${n(r.sw)} MPa → σ⊥ = τ⊥ = σ<sub>w</sub>/√2` },
          { t: 'Smyk podél svaru', f: 'τ∥ = V / A<sub>w</sub>', s: `= ${n(r.sp.tp)} MPa` });
      } else fm.push({ t: 'Rozklad síly', f: 'F⊥ = F·sin θ ; F∥ = F·cos θ ; σ⊥ = τ⊥ = F⊥/(√2·A<sub>w</sub>) ; τ∥ = F∥/A<sub>w</sub>', s: `θ = ${n(r.th)}° → F⊥ = ${n(r.Fper / 1000)} kN, F∥ = ${n(r.Fpar / 1000)} kN` });
      fm.push(...dirFormulas(r.sp, r.d, st, v.gM2),
        { t: 'Zjednodušená metoda (4.5.3.3)', f: 'F<sub>w,Rd</sub> = a·f<sub>u</sub>/(√3·β<sub>w</sub>·γ<sub>M2</sub>)', s: `= ${n(r.FwRd)} N/mm ≥ F<sub>w,Ed</sub> = ${n(r.FwEd)} N/mm` });
      return {
        pick, formulas: fm, notes: notesFillet(a, v.tw),
        results: [
          { l: 'Srovnávací napětí', s: 'σ<sub>w,ekv</sub>', v: r.d.seq, u: 'MPa', main: true },
          { l: 'Pevnost svaru', s: 'f<sub>u</sub>/(β<sub>w</sub>γ<sub>M2</sub>)', v: r.d.fwd, u: 'MPa', main: true },
          { l: 'Kolmé napětí', s: 'σ⊥', v: r.sp.sn, u: 'MPa' }, { l: 'Smyk kolmý', s: 'τ⊥', v: r.sp.tn, u: 'MPa' }, { l: 'Smyk rovnoběžný', s: 'τ∥', v: r.sp.tp, u: 'MPa' },
          { l: 'Účinná výška', s: 'a', v: a, u: 'mm' }, { l: 'Odvěsna', s: 'z', v: a * SQ2, u: 'mm', d: 1 }, { l: 'Účinná délka', s: 'l<sub>ef</sub>', v: r.lef, u: 'mm' },
          { l: 'Únosnost na 1 mm', s: 'F<sub>w,Rd</sub>', v: r.FwRd, u: 'N/mm' }, { l: 'Plocha svarů', s: 'A<sub>w</sub>', v: r.Aw, u: 'mm²' },
        ],
        checks: [...weldChecks(r.d, r.sp), { l: 'Zjednodušená metoda F<sub>w,Ed</sub> ≤ F<sub>w,Rd</sub>', actual: r.FwEd, allow: r.FwRd, unit: 'N/mm' },
          { l: 'Minimální délka l<sub>ef</sub> ≥ max(30 mm; 6a)', pass: r.lef >= Math.max(30, 6 * a), text: `${n(r.lef)} ≥ ${n(Math.max(30, 6 * a))} mm`, u: Math.max(30, 6 * a) / r.lef }],
        svg: filletSketch(v, a, r),
      };
    },
  });
  function filletSketch(v, a, r) {
    const W = 600, H = 290;
    let b = '';
    if (v.arr === 'T') {
      b += S.rect(60, 200, 300, 22) + S.rect(200, 60, 22, 140, 'pt sec');
      b += S.poly([[222, 200], [244, 200], [222, 178]], 'weld') + S.poly([[200, 200], [178, 200], [200, 178]], 'weld');
      if (v.N) b += S.arrow(211, 60, 211, 20) + S.text(220, 32, 'N', 'txf', 'start');
      if (v.M) b += S.arc(211, 100, 34, 200, 330, 'mo') + S.text(250, 80, 'M', 'txm', 'start');
      b += S.dim(200, 120, 222, 120, 't', 26);
    } else {
      b += S.rect(30, 70, 230, 120) + S.rect(160, 95, 220, 70, 'pt sec');
      const ws = v.arr === 'celni' ? [[156, 95, 6, 70]] : [[160, 89, 100, 6], [160, 165, 100, 6]];
      ws.forEach((w) => { b += S.rect(w[0], w[1], w[2], w[3], 'weld'); });
      const th = SK.rad(v.arr === 'celni' ? 90 : v.arr === 'bocni' ? 0 : v.th);
      b += S.arrow(380, 130, 380 + 70 * Math.cos(th) * 0 + 70, 130 - 0, 'fc', 12);
      b += S.text(420, 118, 'F', 'txf') + S.text(210, 230, n(v.nw) + ' × svar a' + n(a) + ', l<tspan baseline-shift="sub" font-size="70%">ef</tspan> = ' + n(r.lef) + ' mm', 'tx');
      if (v.arr === 'sikmy') b += S.text(420, 150, 'θ = ' + n(v.th) + '° k ose svaru', 'dmt', 'start');
    }
    // řez koutovým svarem
    const x0 = 470, y0 = 240, s = 70;
    b += S.rect(x0 - 10, y0, 110, 16) + S.rect(x0 - 10, y0 - s - 4, 14, s + 4, 'pt sec');
    b += S.poly([[x0 + 4, y0], [x0 + 4 + s * 0.8, y0], [x0 + 4, y0 - s * 0.8]], 'weld');
    const mx = x0 + 4 + s * 0.2, my = y0 - s * 0.2;
    b += S.line(x0 + 4, y0, mx + 1, my - 1, 'dm') + S.text(mx + 5, my + 16, 'a', 'dmt', 'start') + S.dim(x0 + 4, y0 + 16, x0 + 4 + s * 0.8, y0 + 16, 'z', -10);
    b += S.text(x0 + 40, 30, 'řez svarem', 'txs');
    return S.svg(W, H, b);
  }

  /* =============================== OBVODOVÝ SVAR TRUBKY / ČEPU =============================== */
  SK.register({
    id: 'svar-trubka', cat: 'svary', icon: 'weld-tube', norm: 'ČSN EN 1993-1-8',
    title: 'Obvodový svar kruhové trubky / čepu',
    sub: 'Kruhový koutový nebo tupý svar namáhaný tahem, ohybem, krutem a střihem; návrh účinné výšky a',
    keys: 'obvodovy svar trubka cep kruhovy koutovy svar krut ohyb strih priruba',
    modes: MODES,
    inputs: [
      { sec: 'Geometrie' },
      { id: 'kind', label: 'Typ svaru', type: 'select', value: 'fillet', options: [['fillet', 'Koutový svar trubky / čepu k desce'], ['butt', 'Tupý svar trubky (plný průvar)']] },
      { id: 'D', label: 'Vnější průměr trubky / čepu', sym: 'D', unit: 'mm', value: 76.1, pos: true },
      { id: 't', label: 'Tloušťka stěny trubky', sym: 't', unit: 'mm', value: 4, pos: true },
      { id: 'a', label: 'Účinná výška svaru', sym: 'a', unit: 'mm', value: 4, pos: true, show: (v) => v.kind === 'fillet' && v._mode === 'check' },
      { sec: 'Návrhové zatížení' },
      { id: 'N', label: 'Osová síla', sym: 'N<sub>Ed</sub>', unit: 'kN', value: 20, any: true },
      { id: 'V', label: 'Posouvající síla', sym: 'V<sub>Ed</sub>', unit: 'kN', value: 10, any: true },
      { id: 'Mo', label: 'Ohybový moment', sym: 'M<sub>o,Ed</sub>', unit: 'kN·m', value: 2, any: true },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k,Ed</sub>', unit: 'kN·m', value: 1, any: true },
      ...steelIn(),
      { id: 'gM0', label: 'Dílčí součinitel (tupý svar)', sym: 'γ<sub>M0</sub>', unit: '–', value: 1.0, pos: true, show: (v) => v.kind === 'butt' },
    ],
    compute(v) {
      const st = steel(v);
      if (v.kind === 'butt') {
        const d = v.D - 2 * v.t;
        if (d < 0) throw new Error('Tloušťka stěny je větší než poloměr.');
        const A = (PI / 4) * (v.D ** 2 - d ** 2), I = (PI / 64) * (v.D ** 4 - d ** 4), W = I / (v.D / 2), Wk = 2 * W;
        const sig = Math.abs(v.N * 1e3) / A + Math.abs(v.Mo * 1e6) / W, tau = (2 * Math.abs(v.V * 1e3)) / A + Math.abs(v.Mk * 1e6) / Wk;
        const seq = Math.sqrt(sig * sig + 3 * tau * tau), fd = st.fy / v.gM0;
        return {
          results: [{ l: 'Srovnávací napětí', s: 'σ<sub>ekv</sub>', v: seq, u: 'MPa', main: true }, { l: 'Návrhová pevnost', s: 'f<sub>y</sub>/γ<sub>M0</sub>', v: fd, u: 'MPa', main: true }, { l: 'Normálové napětí', s: 'σ', v: sig, u: 'MPa' }, { l: 'Smykové napětí', s: 'τ', v: tau, u: 'MPa' }],
          checks: [{ l: 'Tupý obvodový svar (plný průvar)', actual: seq, allow: fd, unit: 'MPa', k: fd / seq }],
          formulas: [{ t: 'Průřez trubky = průřez svaru', f: 'A, W<sub>o</sub>, W<sub>k</sub> = 2W<sub>o</sub>', s: `A = ${n(A)} mm² ; W<sub>o</sub> = ${n(W)} mm³` }, { t: 'Napětí', f: 'σ = N/A + M<sub>o</sub>/W<sub>o</sub> ; τ = 2V/A + M<sub>k</sub>/W<sub>k</sub>', s: `σ = ${n(sig)} ; τ = ${n(tau)} MPa` }, { t: 'Podmínka', f: '√(σ² + 3τ²) ≤ f<sub>y</sub>/γ<sub>M0</sub>', s: `${n(seq)} ≤ ${n(fd)} MPa` }],
          notes: [{ type: 'info', t: 'Tupý svar s plným průvarem má únosnost základního materiálu; kontroluje se proto napětí v průřezu trubky.' }],
          svg: tubeSketch(v, v.t),
        };
      }
      const run = (a) => {
        const Dw = v.D + a; // průměr těžiště účinného průřezu svaru (sklopeného)
        const A = PI * Dw * a, Wo = (PI * Dw * Dw * a) / 4, Wk = (PI * Dw * Dw * a) / 2;
        const sw = Math.abs(v.N * 1e3) / A + Math.abs(v.Mo * 1e6) / Wo;
        const tp = (2 * Math.abs(v.V * 1e3)) / A + Math.abs(v.Mk * 1e6) / Wk;
        const sp = { sn: sw / SQ2, tn: sw / SQ2, tp };
        const d = directional(sp, st, v.gM2);
        return { a, Dw, A, Wo, Wk, sw, sp, d, u: Math.max(d.seq / d.fwd, Math.abs(sp.sn) / d.s1) };
      };
      let a = v.a, pick = null;
      if (v._mode === 'design') { a = designA((x) => run(x).u <= 1); if (!a) throw new Error('Ani a = 30 mm nevyhovuje.'); pick = { l: 'Navržená účinná výška', v: 'a = ' + n(a) + ' mm', s: 'z = ' + n(a * SQ2, 1) + ' mm' }; }
      const r = run(a);
      return {
        pick, notes: notesFillet(a, v.t),
        results: [
          { l: 'Srovnávací napětí', s: 'σ<sub>w,ekv</sub>', v: r.d.seq, u: 'MPa', main: true }, { l: 'Pevnost svaru', s: 'f<sub>vw</sub>', v: r.d.fwd, u: 'MPa', main: true },
          { l: 'Napětí kolmé k rovině styku', s: 'σ<sub>w</sub>', v: r.sw, u: 'MPa' }, { l: 'Smyk ve svaru', s: 'τ∥', v: r.sp.tp, u: 'MPa' },
          { l: 'Plocha svaru', s: 'A<sub>w</sub>', v: r.A, u: 'mm²' }, { l: 'Průřezový modul v ohybu', s: 'W<sub>w</sub>', v: r.Wo, u: 'mm³' }, { l: 'Průřezový modul v krutu', s: 'W<sub>k,w</sub>', v: r.Wk, u: 'mm³' },
        ],
        checks: weldChecks(r.d, r.sp),
        formulas: [
          { t: 'Charakteristiky prstencového svaru (tenký prstenec průměru D<sub>w</sub> = D + a)', f: 'A<sub>w</sub> = π·D<sub>w</sub>·a ; W<sub>w</sub> = π·D<sub>w</sub>²·a/4 ; W<sub>k,w</sub> = π·D<sub>w</sub>²·a/2', s: `D<sub>w</sub> = ${n(r.Dw)} mm ; A<sub>w</sub> = ${n(r.A)} mm²` },
          { t: 'Napětí kolmé k rovině styku', f: 'σ<sub>w</sub> = N/A<sub>w</sub> + M<sub>o</sub>/W<sub>w</sub> → σ⊥ = τ⊥ = σ<sub>w</sub>/√2', s: `= ${n(r.sw)} MPa` },
          { t: 'Smyk v rovině styku (konzervativně jako τ∥)', f: 'τ∥ = 2V/A<sub>w</sub> + M<sub>k</sub>/W<sub>k,w</sub>', s: `= ${n(r.sp.tp)} MPa` },
          ...dirFormulas(r.sp, r.d, st, v.gM2),
        ],
        svg: tubeSketch(v, a),
      };
    },
  });
  function tubeSketch(v, a) {
    const W = 600, H = 300, cx = 160, sc = 150 / v.D, R = (v.D * sc) / 2, aw = Math.max(a * sc, 4);
    let b = S.rect(30, 230, 260, 18) + S.rect(cx - R, 70, 2 * R, 160, 'pt sec');
    if (v.kind !== 'butt') b += S.poly([[cx + R, 230], [cx + R + aw * 1.4, 230], [cx + R, 230 - aw * 1.4]], 'weld') + S.poly([[cx - R, 230], [cx - R - aw * 1.4, 230], [cx - R, 230 - aw * 1.4]], 'weld');
    else b += S.rect(cx - R, 140, 2 * R, 8, 'weld');
    b += S.line(cx, 50, cx, 260, 'cl');
    if (v.N) b += S.arrow(cx, 70, cx, 30) + S.text(cx + 8, 42, 'N', 'txf', 'start');
    if (v.Mo) b += S.arc(cx, 110, R + 16, 200, 330, 'mo') + S.text(cx + R + 26, 92, 'M<tspan baseline-shift="sub" font-size="70%">o</tspan>', 'txm', 'start');
    if (v.V) b += S.arrow(cx - R - 60, 120, cx - R - 4, 120, 'fc', 10) + S.text(cx - R - 50, 110, 'V', 'txf', 'start');
    b += S.dim(cx - R, 260, cx + R, 260, '⌀' + n(v.D), -12);
    const px = 450, py = 150, Rp = 80;
    b += `<ellipse class="pt" cx="${px}" cy="${py}" rx="${Rp}" ry="${Rp}" fill="none"/>` + S.circ(px, py, Rp, 'weld') + S.circ(px, py, Rp - 10, 'pt bgf') + S.circ(px, py, Rp - 10 - Math.max(v.t * sc, 3), 'pt pf');
    if (v.Mk) b += S.arc(px, py, Rp + 14, 200, 340, 'mo') + S.text(px, py - Rp - 22, 'M<tspan baseline-shift="sub" font-size="70%">k</tspan>', 'txm');
    b += S.text(px, py + 4, v.kind === 'butt' ? 'tupý svar' : 'a = ' + n(a) + ' mm', 'txa');
    return S.svg(W, H, b);
  }

  /* =============================== OBVODOVÝ SVAR OBDÉLNÍKOVÉHO PROFILU =============================== */
  SK.register({
    id: 'svar-obdelnik', cat: 'svary', icon: 'weld-rect', norm: 'ČSN EN 1993-1-8',
    title: 'Obvodový svar obdélníkového profilu',
    sub: 'Jekl, pásovina, profil obvařený koutovým svarem – N, V_y, V_z, M_y, M_z, M_k; svarový obrazec po obvodu nebo jen po stranách',
    keys: 'obvodovy svar jekl obdelnikovy profil pasovina koutovy svar ohyb krut bredt',
    modes: MODES,
    inputs: [
      { sec: 'Geometrie' },
      { id: 'h', label: 'Výška profilu (směr y)', sym: 'h', unit: 'mm', value: 120, pos: true },
      { id: 'b', label: 'Šířka profilu (směr z)', sym: 'b', unit: 'mm', value: 80, pos: true },
      { id: 'sides', label: 'Svary', type: 'select', value: 'all', options: [['all', 'po celém obvodu'], ['h', 'jen svislé strany (délka h)'], ['b', 'jen vodorovné strany (délka b)']] },
      { id: 'a', label: 'Účinná výška svaru', sym: 'a', unit: 'mm', value: 4, pos: true, show: (v) => v._mode === 'check' },
      { id: 'tw', label: 'Tloušťka stěny profilu', sym: 't', unit: 'mm', value: 5, pos: true },
      { sec: 'Návrhové zatížení' },
      { id: 'N', label: 'Osová síla', sym: 'N<sub>Ed</sub>', unit: 'kN', value: 30, any: true },
      { id: 'Vy', label: 'Posouvající síla ve směru y', sym: 'V<sub>y,Ed</sub>', unit: 'kN', value: 20, any: true },
      { id: 'Vz', label: 'Posouvající síla ve směru z', sym: 'V<sub>z,Ed</sub>', unit: 'kN', value: 0, any: true },
      { id: 'My', label: 'Ohybový moment M_y (ohyb ve svislé rovině)', sym: 'M<sub>y,Ed</sub>', unit: 'kN·m', value: 4, any: true },
      { id: 'Mz', label: 'Ohybový moment M_z', sym: 'M<sub>z,Ed</sub>', unit: 'kN·m', value: 0, any: true },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k,Ed</sub>', unit: 'kN·m', value: 0.5, any: true },
      ...steelIn(),
    ],
    compute(v) {
      const st = steel(v);
      const run = (a) => {
        const Lh = v.sides !== 'b' ? v.h : 0, Lb = v.sides !== 'h' ? v.b : 0;
        const A = 2 * a * (Lh + Lb);
        const Iy = 2 * (a * Lh ** 3) / 12 + 2 * a * Lb * (v.h / 2) ** 2;
        const Iz = 2 * (a * Lb ** 3) / 12 + 2 * a * Lh * (v.b / 2) ** 2;
        const sw = Math.abs(v.N * 1e3) / A + (Lh || Lb ? Math.abs(v.My * 1e6) * (v.h / 2) / Iy : 0) + Math.abs(v.Mz * 1e6) * (v.b / 2) / Iz;
        const tVy = Lh ? Math.abs(v.Vy * 1e3) / (2 * a * Lh) : Math.abs(v.Vy * 1e3) / A * 1.5;
        const tVz = Lb ? Math.abs(v.Vz * 1e3) / (2 * a * Lb) : Math.abs(v.Vz * 1e3) / A * 1.5;
        let tT;
        if (v.sides === 'all') tT = Math.abs(v.Mk * 1e6) / (2 * v.b * v.h * a);
        else { const Ip = Iy + Iz, rmax = Math.hypot(v.b / 2, v.h / 2); tT = (Math.abs(v.Mk * 1e6) * rmax) / Ip; }
        const tp = tT + Math.hypot(tVy, tVz);
        const sp = { sn: sw / SQ2, tn: sw / SQ2, tp };
        const d = directional(sp, st, v.gM2);
        return { a, A, Iy, Iz, sw, tVy, tVz, tT, sp, d, u: Math.max(d.seq / d.fwd, Math.abs(sp.sn) / d.s1) };
      };
      let a = v.a, pick = null;
      if (v._mode === 'design') { a = designA((x) => run(x).u <= 1); if (!a) throw new Error('Ani a = 30 mm nevyhovuje.'); pick = { l: 'Navržená účinná výška', v: 'a = ' + n(a) + ' mm', s: 'z = ' + n(a * SQ2, 1) + ' mm' }; }
      const r = run(a);
      return {
        pick, notes: notesFillet(a, v.tw).concat([{ type: 'info', t: 'Napětí se posuzuje v nejvíce namáhaném rohu obrazce (konzervativní součet složek). Krut obvodového svaru dle Bredta: τ = M<sub>k</sub>/(2·b·h·a).' }]),
        results: [
          { l: 'Srovnávací napětí', s: 'σ<sub>w,ekv</sub>', v: r.d.seq, u: 'MPa', main: true }, { l: 'Pevnost svaru', s: 'f<sub>vw</sub>', v: r.d.fwd, u: 'MPa', main: true },
          { l: 'Napětí kolmé k rovině styku', s: 'σ<sub>w</sub>', v: r.sw, u: 'MPa' }, { l: 'Smyk od V<sub>y</sub>', s: 'τ<sub>Vy</sub>', v: r.tVy, u: 'MPa' }, { l: 'Smyk od V<sub>z</sub>', s: 'τ<sub>Vz</sub>', v: r.tVz, u: 'MPa' },
          { l: 'Smyk od krutu', s: 'τ<sub>T</sub>', v: r.tT, u: 'MPa' }, { l: 'Plocha svarů', s: 'A<sub>w</sub>', v: r.A, u: 'mm²' }, { l: 'Kvadratický moment I<sub>y</sub>', s: 'I<sub>y,w</sub>', v: r.Iy, u: 'mm⁴' }, { l: 'Kvadratický moment I<sub>z</sub>', s: 'I<sub>z,w</sub>', v: r.Iz, u: 'mm⁴' },
        ],
        checks: weldChecks(r.d, r.sp),
        formulas: [
          { t: 'Charakteristiky svarového obrazce (čárový model)', f: 'A<sub>w</sub> = 2a(h + b) ; I<sub>y</sub> = a·h³/6 + a·b·h²/2 ; I<sub>z</sub> = a·b³/6 + a·h·b²/2', s: `A<sub>w</sub> = ${n(r.A)} mm² ; I<sub>y</sub> = ${n(r.Iy)} mm⁴ ; I<sub>z</sub> = ${n(r.Iz)} mm⁴` },
          { t: 'Napětí kolmé k rovině styku v rohu', f: 'σ<sub>w</sub> = N/A<sub>w</sub> + M<sub>y</sub>·(h/2)/I<sub>y</sub> + M<sub>z</sub>·(b/2)/I<sub>z</sub>', s: `= ${n(r.sw)} MPa` },
          { t: 'Smyk', f: 'τ∥ = τ<sub>T</sub> + √(τ<sub>Vy</sub>² + τ<sub>Vz</sub>²) ; τ<sub>Vy</sub> = V<sub>y</sub>/(2·a·h)', s: `= ${n(r.sp.tp)} MPa` },
          ...dirFormulas(r.sp, r.d, st, v.gM2),
        ],
        svg: rectSketch(v, a),
      };
    },
  });
  function rectSketch(v, a) {
    const W = 600, H = 300, sc = Math.min(200 / v.h, 260 / v.b), cx = 200, cy = 150, w = v.b * sc, h = v.h * sc, aw = Math.max(a * sc, 4);
    let b = S.rect(cx - w / 2, cy - h / 2, w, h, 'pt pf') + S.rect(cx - w / 2 + v.tw * sc, cy - h / 2 + v.tw * sc, w - 2 * v.tw * sc, h - 2 * v.tw * sc, 'pt bgf');
    if (v.sides !== 'b') b += S.rect(cx - w / 2 - aw, cy - h / 2, aw, h, 'weld') + S.rect(cx + w / 2, cy - h / 2, aw, h, 'weld');
    if (v.sides !== 'h') b += S.rect(cx - w / 2, cy - h / 2 - aw, w, aw, 'weld') + S.rect(cx - w / 2, cy + h / 2, w, aw, 'weld');
    b += S.line(cx - w / 2 - 30, cy, cx + w / 2 + 30, cy, 'cl') + S.line(cx, cy - h / 2 - 30, cx, cy + h / 2 + 30, 'cl') + S.text(cx + w / 2 + 34, cy + 4, 'z', 'txa', 'start') + S.text(cx, cy - h / 2 - 34, 'y', 'txa');
    b += S.dim(cx - w / 2, cy + h / 2 + aw + 6, cx + w / 2, cy + h / 2 + aw + 6, 'b = ' + n(v.b), -10) + S.dim(cx + w / 2 + aw + 6, cy + h / 2, cx + w / 2 + aw + 6, cy - h / 2, 'h = ' + n(v.h), -10);
    b += S.circ(cx + w / 2, cy - h / 2, 5, 'dot hl') + S.text(cx + w / 2 + 8, cy - h / 2 - 8, 'kritický roh', 'txs', 'start');
    b += S.text(470, 120, 'svar a' + n(a), 'txa') + S.text(470, 145, v.sides === 'all' ? 'po obvodu' : v.sides === 'h' ? 'svislé strany' : 'vodorovné strany', 'txs');
    return S.svg(W, H, b);
  }

  /* =============================== SVAROVÝ OBRAZEC – EXCENTRICKÉ ZATÍŽENÍ =============================== */
  const PRESETS = [['II', 'Dvě svislé svary (přeplátovaný / T-spoj)'], ['=', 'Dva vodorovné svary'], ['C', 'Obrazec C (3 strany)'], ['L', 'Obrazec L'], ['box', 'Obvodový obdélník (4 strany)'], ['X', 'Křížový spoj (4 svary)'], ['custom', 'Vlastní – 4 úsečky']];
  function segments(v) {
    const b = v.b, h = v.h;
    switch (v.pre) {
      case 'II': return [[0, 0, 0, h], [b, 0, b, h]];
      case '=': return [[0, 0, b, 0], [0, h, b, h]];
      case 'C': return [[0, 0, b, 0], [0, 0, 0, h], [0, h, b, h]];
      case 'L': return [[0, 0, b, 0], [0, 0, 0, h]];
      case 'box': return [[0, 0, b, 0], [b, 0, b, h], [b, h, 0, h], [0, h, 0, 0]];
      case 'X': return [[0, 0, 0, h], [b, 0, b, h], [0, 0, b, 0], [0, h, b, h]].map((s, i) => (i < 2 ? s : [s[0] + b * 0.2, s[1], s[2] - b * 0.2, s[3]]));
      default: return [1, 2, 3, 4].map((i) => [v['x' + i + 'a'], v['y' + i + 'a'], v['x' + i + 'b'], v['y' + i + 'b']]).filter((s) => Math.hypot(s[2] - s[0], s[3] - s[1]) > 0);
    }
  }
  function groupProps(segs, a) {
    const pts = [];
    segs.forEach(([x1, y1, x2, y2]) => {
      const L = Math.hypot(x2 - x1, y2 - y1), k = Math.max(8, Math.ceil(L / 5));
      for (let i = 0; i < k; i++) { const t = (i + 0.5) / k; pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, dA: (a * L) / k }); }
      pts.push({ x: x1, y: y1, dA: 0 }, { x: x2, y: y2, dA: 0 });
    });
    const A = pts.reduce((s, p) => s + p.dA, 0);
    const xc = pts.reduce((s, p) => s + p.x * p.dA, 0) / A, yc = pts.reduce((s, p) => s + p.y * p.dA, 0) / A;
    let Ix = 0, Iy = 0, Ixy = 0;
    pts.forEach((p) => { Ix += (p.y - yc) ** 2 * p.dA; Iy += (p.x - xc) ** 2 * p.dA; Ixy += (p.x - xc) * (p.y - yc) * p.dA; });
    return { pts, A, xc, yc, Ix, Iy, Ixy, Ip: Ix + Iy };
  }
  const segIn = [];
  [1, 2, 3, 4].forEach((i) => ['x', 'y'].forEach((c) => ['a', 'b'].forEach((e) => segIn.push({ id: c + i + e, label: `Úsečka ${i}: ${c}${e === 'a' ? '₁' : '₂'}`, unit: 'mm', value: { x1a: 0, y1a: 0, x1b: 0, y1b: 150, x2a: 100, y2a: 0, x2b: 100, y2b: 150, x3a: 0, y3a: 0, x3b: 0, y3b: 0, x4a: 0, y4a: 0, x4b: 0, y4b: 0 }[c + i + e], any: true, show: (v) => v.pre === 'custom' }))));
  SK.register({
    id: 'svar-obrazec', cat: 'svary', icon: 'weld', norm: 'ČSN EN 1993-1-8',
    title: 'Svarový obrazec – excentrické zatížení',
    sub: 'T-spoj, křížový a přeplátovaný spoj: těžiště, polární moment I_ps, excentrická síla v rovině i mimo rovinu svaru',
    keys: 'svarovy obrazec excentricke zatizeni polarni moment ip t spoj krizovy preplatovany konzola',
    modes: MODES,
    inputs: [
      { sec: 'Svarový obrazec' },
      { id: 'pre', label: 'Tvar obrazce', type: 'select', value: 'C', options: PRESETS },
      { id: 'b', label: 'Šířka obrazce', sym: 'b', unit: 'mm', value: 100, pos: true, show: (v) => v.pre !== 'custom' },
      { id: 'h', label: 'Výška obrazce', sym: 'h', unit: 'mm', value: 160, pos: true, show: (v) => v.pre !== 'custom' },
      ...segIn,
      { id: 'a', label: 'Účinná výška svarů', sym: 'a', unit: 'mm', value: 5, pos: true, show: (v) => v._mode === 'check' },
      { id: 'tmin', label: 'Nejmenší tloušťka spojovaných dílů', sym: 't<sub>min</sub>', unit: 'mm', value: 10, pos: true },
      { sec: 'Návrhové zatížení (působiště v souřadnicích obrazce)' },
      { id: 'Fx', label: 'Síla v rovině – vodorovná složka', sym: 'F<sub>x</sub>', unit: 'kN', value: 0, any: true },
      { id: 'Fy', label: 'Síla v rovině – svislá složka', sym: 'F<sub>y</sub>', unit: 'kN', value: -40, any: true },
      { id: 'Fz', label: 'Síla kolmo k rovině obrazce', sym: 'F<sub>z</sub>', unit: 'kN', value: 0, any: true },
      { id: 'xF', label: 'Působiště x', sym: 'x<sub>F</sub>', unit: 'mm', value: 250, any: true },
      { id: 'yF', label: 'Působiště y', sym: 'y<sub>F</sub>', unit: 'mm', value: 80, any: true },
      ...steelIn(),
    ],
    compute(v) {
      const st = steel(v);
      const segs = segments(v);
      if (!segs.length) throw new Error('Obrazec neobsahuje žádný svar – zadejte úsečky.');
      const run = (a) => {
        const g = groupProps(segs, a);
        const Fx = v.Fx * 1e3, Fy = v.Fy * 1e3, Fz = v.Fz * 1e3;
        const ex = v.xF - g.xc, ey = v.yF - g.yc;
        const T = Fy * ex - Fx * ey;
        const Mx = Fz * ey, My = Fz * ex; // ohyb od síly mimo rovinu
        const det = g.Ix * g.Iy - g.Ixy ** 2;
        let worst = null;
        g.pts.forEach((p) => {
          const dx = p.x - g.xc, dy = p.y - g.yc;
          const tx = Fx / g.A - (T * dy) / g.Ip, ty = Fy / g.A + (T * dx) / g.Ip;
          const tau = Math.hypot(tx, ty);
          const sw = Fz / g.A + ((Mx * g.Iy - My * g.Ixy) * dy + (My * g.Ix - Mx * g.Ixy) * dx) / (det || 1);
          const sp = { sn: Math.abs(sw) / SQ2, tn: Math.abs(sw) / SQ2, tp: tau };
          const d = directional(sp, st, v.gM2);
          const u = Math.max(d.seq / d.fwd, sp.sn / d.s1);
          if (!worst || u > worst.u) worst = { p, tau, sw, sp, d, u };
        });
        return Object.assign({ g, T, ex, ey, Mx, My }, worst);
      };
      let a = v.a, pick = null;
      if (v._mode === 'design') { a = designA((x) => run(x).u <= 1); if (!a) throw new Error('Ani a = 30 mm nevyhovuje.'); pick = { l: 'Navržená účinná výška', v: 'a = ' + n(a) + ' mm', s: 'z = ' + n(a * SQ2, 1) + ' mm' }; }
      const r = run(a);
      const Lsum = segs.reduce((s, q) => s + Math.hypot(q[2] - q[0], q[3] - q[1]), 0);
      return {
        pick, notes: notesFillet(a, v.tmin).concat([{ type: 'info', t: 'Výpočet čárovým modelem svarového obrazce: přímý smyk F/A<sub>w</sub>, kroucení T·r/I<sub>p</sub>, ohyb od síly mimo rovinu σ = F<sub>z</sub>/A + M·y/I (obecný ohyb vč. D<sub>xy</sub>). Posouzen kritický bod obrazce.' }]),
        results: [
          { l: 'Srovnávací napětí v kritickém bodě', s: 'σ<sub>w,ekv</sub>', v: r.d.seq, u: 'MPa', main: true }, { l: 'Pevnost svaru', s: 'f<sub>vw</sub>', v: r.d.fwd, u: 'MPa', main: true },
          { l: 'Výsledný smyk v kritickém bodě', s: 'τ<sub>res</sub>', v: r.tau, u: 'MPa' }, { l: 'Normálové napětí (síla mimo rovinu)', s: 'σ<sub>w</sub>', v: r.sw, u: 'MPa' },
          { sec: 'Svarový obrazec' }, { l: 'Plocha svarů', s: 'A<sub>w</sub>', v: r.g.A, u: 'mm²' }, { l: 'Celková délka svarů', s: 'Σl', v: Lsum, u: 'mm' },
          { l: 'Těžiště x', s: 'x<sub>T</sub>', v: r.g.xc, u: 'mm' }, { l: 'Těžiště y', s: 'y<sub>T</sub>', v: r.g.yc, u: 'mm' },
          { l: 'Kvadratický moment I<sub>x</sub>', s: 'I<sub>x,w</sub>', v: r.g.Ix, u: 'mm⁴' }, { l: 'Kvadratický moment I<sub>y</sub>', s: 'I<sub>y,w</sub>', v: r.g.Iy, u: 'mm⁴' },
          { l: 'Polární moment obrazce', s: 'I<sub>ps</sub>', v: r.g.Ip, u: 'mm⁴' }, { l: 'Krouticí moment k těžišti', s: 'T', v: r.T / 1e6, u: 'kN·m', d: 3 },
          { l: 'Kritický bod', t: `x = ${n(r.p.x, 1)} ; y = ${n(r.p.y, 1)}`, u: 'mm' },
        ],
        checks: weldChecks(r.d, r.sp),
        formulas: [
          { t: 'Těžiště obrazce', f: 'x<sub>T</sub> = Σ x<sub>i</sub>·A<sub>i</sub> / Σ A<sub>i</sub> ; y<sub>T</sub> = Σ y<sub>i</sub>·A<sub>i</sub> / Σ A<sub>i</sub>', s: `x<sub>T</sub> = ${n(r.g.xc)} mm ; y<sub>T</sub> = ${n(r.g.yc)} mm` },
          { t: 'Polární moment setrvačnosti obrazce', f: 'I<sub>ps</sub> = I<sub>x</sub> + I<sub>y</sub> = Σ a·∫ r² ds', s: `= ${n(r.g.Ix)} + ${n(r.g.Iy)} = ${n(r.g.Ip)} mm⁴` },
          { t: 'Kroucení obrazce od excentrické síly', f: 'T = F<sub>y</sub>·e<sub>x</sub> − F<sub>x</sub>·e<sub>y</sub>', s: `e<sub>x</sub> = ${n(r.ex)} mm ; e<sub>y</sub> = ${n(r.ey)} mm ; T = ${n(r.T / 1e6, 4)} kN·m` },
          { t: 'Smyk v bodě (vektorový součet)', f: 'τ<sub>x</sub> = F<sub>x</sub>/A − T·Δy/I<sub>ps</sub> ; τ<sub>y</sub> = F<sub>y</sub>/A + T·Δx/I<sub>ps</sub> ; τ = √(τ<sub>x</sub>² + τ<sub>y</sub>²)', s: `τ = ${n(r.tau)} MPa (kritický bod)` },
          ...dirFormulas(r.sp, r.d, st, v.gM2),
        ],
        svg: patternSketch(v, segs, r, a),
      };
    },
  });
  function patternSketch(v, segs, r, a) {
    const W = 600, H = 340;
    const xs = segs.flatMap((s) => [s[0], s[2]]).concat([v.xF, r.g.xc]), ys = segs.flatMap((s) => [s[1], s[3]]).concat([v.yF, r.g.yc]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((W - 120) / ((x1 - x0) || 1), (H - 100) / ((y1 - y0) || 1));
    const X = (x) => 60 + (x - x0) * sc, Y = (y) => H - 50 - (y - y0) * sc;
    let b = '';
    segs.forEach((s) => { b += `<line class="weld" x1="${X(s[0])}" y1="${Y(s[1])}" x2="${X(s[2])}" y2="${Y(s[3])}" style="stroke-width:${Math.max(4, a * sc * 0.8)}"/>`; });
    b += S.circ(X(r.g.xc), Y(r.g.yc), 4, 'dot') + S.text(X(r.g.xc) + 6, Y(r.g.yc) - 6, 'T', 'txa', 'start');
    b += S.line(X(r.g.xc) - 20, Y(r.g.yc), X(r.g.xc) + 20, Y(r.g.yc), 'cl') + S.line(X(r.g.xc), Y(r.g.yc) - 20, X(r.g.xc), Y(r.g.yc) + 20, 'cl');
    const fl = 60, F = Math.hypot(v.Fx, v.Fy) || 1;
    if (v.Fx || v.Fy) b += S.arrow(X(v.xF) - (v.Fx / F) * fl, Y(v.yF) + (v.Fy / F) * fl, X(v.xF), Y(v.yF), 'fc', 12) + S.text(X(v.xF) + 8, Y(v.yF) - 8, 'F', 'txf', 'start');
    if (v.Fz) b += S.circ(X(v.xF), Y(v.yF), 8, 'pt bgf') + S.circ(X(v.xF), Y(v.yF), 2.5, 'dot hl') + S.text(X(v.xF) + 12, Y(v.yF) + 16, 'F<tspan baseline-shift="sub" font-size="70%">z</tspan>', 'txf', 'start');
    b += S.line(X(r.g.xc), Y(r.g.yc), X(v.xF), Y(v.yF), 'mk');
    b += S.circ(X(r.p.x), Y(r.p.y), 6, 'dot hl') + S.text(X(r.p.x) + 8, Y(r.p.y) + 16, 'kritický bod', 'txs', 'start');
    b += S.text(W - 10, 20, 'a = ' + n(a) + ' mm ; I_ps = ' + n(r.g.Ip / 1e4, 1) + ' cm⁴', 'tx', 'end');
    return S.svg(W, H, b);
  }

  /* =============================== DĚROVÉ, ŽLÁBKOVÉ A BODOVÉ SVARY =============================== */
  SK.register({
    id: 'svar-derovy', cat: 'svary', icon: 'weld-plug', norm: 'ČSN EN 1993-1-8 (4.3.5), ČSN EN 1993-1-3 (8.5)',
    title: 'Děrové, žlábkové a bodové svary',
    sub: 'Smyková únosnost děrových a žlábkových svarů, odporové bodové svary tenkých plechů, kontrola roztečí a okrajových vzdáleností',
    keys: 'derovy svar zlabkovy svar bodovy svar odporovy plug slot spot roztec okrajova vzdalenost',
    modes: [['plug', 'Děrový svar'], ['slot', 'Žlábkový svar'], ['spot', 'Bodový svar']],
    inputs: [
      { sec: 'Geometrie' },
      { id: 't', label: 'Tloušťka připojovaného (horního) plechu', sym: 't', unit: 'mm', value: 8, pos: true },
      { id: 't1', label: 'Tloušťka spodního plechu', sym: 't<sub>1</sub>', unit: 'mm', value: 1.5, pos: true, modes: ['spot'] },
      { id: 'd', label: 'Průměr otvoru', sym: 'd', unit: 'mm', value: 18, pos: true, modes: ['plug'] },
      { id: 'ls', label: 'Délka žlábku', sym: 'l', unit: 'mm', value: 60, pos: true, modes: ['slot'] },
      { id: 'ws', label: 'Šířka žlábku', sym: 'w', unit: 'mm', value: 18, pos: true, modes: ['slot'] },
      { id: 'ds', label: 'Průměr bodu (čočky)', sym: 'd<sub>s</sub>', unit: 'mm', value: 6, pos: true, modes: ['spot'], help: 'Doporučeno d_s ≈ 5·√t' },
      { id: 'nn', label: 'Počet svarů', sym: 'n', unit: '–', value: 4, pos: true, int: true },
      { id: 'p', label: 'Rozteč svarů', sym: 'p', unit: 'mm', value: 80, pos: true },
      { id: 'e', label: 'Vzdálenost od okraje', sym: 'e', unit: 'mm', value: 40, pos: true },
      { sec: 'Návrhové zatížení' },
      { id: 'F', label: 'Smyková síla na spoj', sym: 'F<sub>Ed</sub>', unit: 'kN', value: 120, pos: true },
      ...steelIn(),
    ],
    compute(v) {
      const st = steel(v);
      const fvw = st.fu / (Math.sqrt(3) * st.bw * v.gM2);
      const F1 = (v.F * 1e3) / v.nn;
      const notes = [], fm = [], checks = [];
      let FRd, Aw, res;
      if (v._mode === 'spot') {
        const Fv = (PI * v.ds ** 2 / 4) * st.fu / v.gM2;
        const tr = v.t1 / v.t;
        const Ftb = (tr <= 1 ? 2.7 : 2.7) * Math.sqrt(Math.min(v.t, v.t1)) * v.ds * st.fu / v.gM2;
        const Fe = 1.4 * Math.min(v.t, v.t1) * v.e * st.fu / v.gM2;
        FRd = Math.min(Fv / 1.25, Ftb, Fe);
        fm.push({ t: 'Únosnost v otlačení / vytržení (EN 1993-1-3, tab. 8.5)', f: 'F<sub>tb,Rd</sub> = 2,7·√t·d<sub>s</sub>·f<sub>u</sub>/γ<sub>M2</sub>', s: `= ${n(Ftb / 1000)} kN` },
          { t: 'Únosnost na konci', f: 'F<sub>e,Rd</sub> = 1,4·t·e<sub>1</sub>·f<sub>u</sub>/γ<sub>M2</sub>', s: `= ${n(Fe / 1000)} kN` },
          { t: 'Smyková únosnost svarové čočky (podmínka F<sub>v,Rd</sub> ≥ 1,25·F<sub>tb,Rd</sub>)', f: 'F<sub>v,Rd</sub> = π·d<sub>s</sub>²/4·f<sub>u</sub>/γ<sub>M2</sub>', s: `= ${n(Fv / 1000)} kN` });
        checks.push({ l: 'Únosnost jednoho bodu', actual: F1 / 1000, allow: FRd / 1000, unit: 'kN' },
          { l: 'Rozteč p ≥ 3·d<sub>s</sub>', pass: v.p >= 3 * v.ds, text: `${n(v.p)} ≥ ${n(3 * v.ds)} mm`, u: (3 * v.ds) / v.p },
          { l: 'Okrajová vzdálenost e ≥ 2·d<sub>s</sub>', pass: v.e >= 2 * v.ds, text: `${n(v.e)} ≥ ${n(2 * v.ds)} mm`, u: (2 * v.ds) / v.e },
          { l: 'Rozteč p ≤ 8·d<sub>s</sub>', pass: v.p <= 8 * v.ds, text: `${n(v.p)} ≤ ${n(8 * v.ds)} mm`, u: v.p / (8 * v.ds) });
        if (Math.abs(v.ds - 5 * Math.sqrt(Math.min(v.t, v.t1))) > 2) notes.push({ type: 'info', t: `Doporučený průměr čočky d<sub>s</sub> ≈ 5·√t = ${n(5 * Math.sqrt(Math.min(v.t, v.t1)), 1)} mm.` });
        res = [{ l: 'Návrhová únosnost bodu', s: 'F<sub>Rd</sub>', v: FRd / 1000, u: 'kN', main: true }, { l: 'Síla na bod', s: 'F<sub>1,Ed</sub>', v: F1 / 1000, u: 'kN', main: true },
          { l: 'Únosnost spoje', s: 'n·F<sub>Rd</sub>', v: (v.nn * FRd) / 1000, u: 'kN' }];
      } else {
        Aw = v._mode === 'plug' ? (PI * v.d ** 2) / 4 : v.ws * (v.ls - v.ws) + (PI * v.ws ** 2) / 4;
        FRd = fvw * Aw;
        const wmin = v.t + 8;
        fm.push({ t: 'Plocha děrového / žlábkového svaru', f: v._mode === 'plug' ? 'A<sub>w</sub> = π·d²/4' : 'A<sub>w</sub> = w·(l − w) + π·w²/4', s: `= ${n(Aw)} mm²` },
          { t: 'Návrhová pevnost svaru ve smyku', f: 'f<sub>vw,d</sub> = f<sub>u</sub>/(√3·β<sub>w</sub>·γ<sub>M2</sub>)', s: `= ${n(fvw)} MPa` },
          { t: 'Únosnost jednoho svaru (4.3.5)', f: 'F<sub>w,Rd</sub> = f<sub>vw,d</sub>·A<sub>w</sub>', s: `= ${n(FRd / 1000)} kN` });
        const wv = v._mode === 'plug' ? v.d : v.ws;
        checks.push({ l: 'Únosnost jednoho svaru', actual: F1 / 1000, allow: FRd / 1000, unit: 'kN' },
          { l: (v._mode === 'plug' ? 'Průměr otvoru' : 'Šířka žlábku') + ' ≥ t + 8 mm', pass: wv >= wmin, text: `${n(wv)} ≥ ${n(wmin)} mm`, u: wmin / wv },
          { l: 'Rozteč p ≥ 4·' + (v._mode === 'plug' ? 'd' : 'w') + ' (doporučení)', pass: v.p >= 4 * wv, warn: v.p < 4 * wv, text: `${n(v.p)} ≥ ${n(4 * wv)} mm`, u: (4 * wv) / v.p },
          { l: 'Okrajová vzdálenost e ≥ 2·' + (v._mode === 'plug' ? 'd' : 'w'), pass: v.e >= 2 * wv, text: `${n(v.e)} ≥ ${n(2 * wv)} mm`, u: (2 * wv) / v.e });
        if (v._mode === 'slot' && v.ls < 2 * v.ws) notes.push({ type: 'warn', t: 'Délka žlábku by měla být alespoň dvojnásobkem šířky; konce žlábku musí být půlkruhové.' });
        notes.push({ type: 'info', t: 'Děrové svary dle EN 1993-1-8 přenášejí pouze smyk; nesmí přenášet tah kolmo k rovině plechů. Hloubka výplně u plechů t > 16 mm alespoň t/2 nebo 16 mm.' });
        res = [{ l: 'Únosnost jednoho svaru', s: 'F<sub>w,Rd</sub>', v: FRd / 1000, u: 'kN', main: true }, { l: 'Síla na svar', s: 'F<sub>1,Ed</sub>', v: F1 / 1000, u: 'kN', main: true },
          { l: 'Únosnost spoje', s: 'n·F<sub>w,Rd</sub>', v: (v.nn * FRd) / 1000, u: 'kN' }, { l: 'Plocha svaru', s: 'A<sub>w</sub>', v: Aw, u: 'mm²' }, { l: 'Pevnost ve smyku', s: 'f<sub>vw,d</sub>', v: fvw, u: 'MPa' }];
      }
      fm.unshift({ t: 'Síla na jeden svar (rovnoměrné rozdělení)', f: 'F<sub>1,Ed</sub> = F<sub>Ed</sub>/n', s: `= ${n(v.F)}/${v.nn} = ${n(F1 / 1000)} kN` });
      return { results: res, checks, formulas: fm, notes, svg: plugSketch(v) };
    },
  });
  function plugSketch(v) {
    const W = 600, H = 250, sc = Math.min(1.6, 460 / ((v.nn - 1) * v.p + 2 * v.e));
    let b = S.rect(40, 60, 520, 120, 'pt pf') + S.rect(70, 80, ((v.nn - 1) * v.p + 2 * v.e) * sc, 80, 'pt sec');
    for (let i = 0; i < v.nn; i++) {
      const x = 70 + (v.e + i * v.p) * sc, y = 120;
      if (v._mode === 'slot') b += `<rect class="weld" x="${x - (v.ls * sc) / 2}" y="${y - (v.ws * sc) / 2}" width="${v.ls * sc}" height="${v.ws * sc}" rx="${(v.ws * sc) / 2}"/>`;
      else b += S.circ(x, y, ((v._mode === 'plug' ? v.d : v.ds) * sc) / 2, 'weld');
    }
    b += S.dim(70, 160, 70 + v.e * sc, 160, 'e', -14);
    if (v.nn > 1) b += S.dim(70 + v.e * sc, 80, 70 + (v.e + v.p) * sc, 80, 'p = ' + n(v.p), 14);
    b += S.arrow(70 + ((v.nn - 1) * v.p + 2 * v.e) * sc, 120, 70 + ((v.nn - 1) * v.p + 2 * v.e) * sc + 60, 120) + S.text(70 + ((v.nn - 1) * v.p + 2 * v.e) * sc + 40, 110, 'F', 'txf');
    return S.svg(W, H, b);
  }
})();
