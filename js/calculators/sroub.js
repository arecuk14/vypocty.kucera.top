/* C7 – Šroubové spoje: předpětí, utahovací moment, střih, návrh závitu */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const des = (v) => v._mode === 'design';

  /** kompletní výpočet pro jeden závit */
  function bolt(v, th) {
    const C = D.boltClasses.find((c) => c.name === v.cls) || D.boltClasses[2];
    const Re = th.d > 16 && C.name === '8.8' ? 660 : C.Re; // ISO 898-1: 8.8 nad M16
    const gam = Math.atan(th.P / (PI * th.d2));
    const phi = Math.atan(v.muz / Math.cos(SK.rad(30)));
    /* poddajnost šroubu a sevřených dílů (VDI 2230, zjednodušeně) */
    let Phi = v.Phi, dS = null, dP = null, fZ = 0, dFz = 0;
    if (v.phiMode === 'geom') {
      const Es = 205000, Ep = v.Ep || 210000;
      const AN = (PI * th.d * th.d) / 4, lg = Math.min(v.lg, v.lk);
      dS = (0.5 * th.d) / (Es * AN) + (v.lk - lg) / (Es * AN) + lg / (Es * th.A3) + (0.5 * th.d) / (Es * th.A3) + (0.4 * th.d) / (Es * AN);
      const dw = th.s, dh = th.dh, DA = Math.min(v.DA, dw + v.lk);
      const x = Math.cbrt((v.lk * dw) / (v.DA * v.DA));
      const Aers = (PI / 4) * (dw * dw - dh * dh) + (PI / 8) * dw * Math.max(DA - dw, 0) * ((x + 1) ** 2 - 1);
      dP = v.lk / (Ep * Aers);
      Phi = v.nld * (dP / (dS + dP));
      fZ = 3.29e-3 * Math.pow(v.lk / th.d, 0.34);
      dFz = fZ / (dS + dP);
    }
    const FVreq = v.shear === 'friction' ? (v.kq * v.Fq) / (v.fz * v.i) : 0;
    let FV;
    if (v.pre === 'ratio') FV = Math.max(v.chi * v.F, FVreq + (1 - Phi) * v.F);
    else if (v.pre === 'nu') FV = (v.nu / 100) * Re * th.As;
    else FV = v.FVm;
    const Fmax = FV + Phi * v.F;
    const FK = FV - dFz - (1 - Phi) * v.F;
    const sig = Fmax / th.As;
    const k = Re / sig;
    const ds = (th.d2 + th.d3) / 2;
    const Mz = (FV * th.d2) / 2 * Math.tan(gam + phi);
    const tau = Mz / ((PI * ds ** 3) / 16);
    const sV = FV / th.As;
    const sred = Math.sqrt(sV * sV + 3 * tau * tau);
    const Dm = (th.s + th.dh) / 2;
    const Mh = (FV * v.muh * Dm) / 2;
    const Mu = Mz + Mh;
    const o = { C, Re, gam, phi, FV, FVreq, Fmax, FK, sig, k, ds, Mz, tau, sV, sred, Dm, Mh, Mu, Phi, dS, dP, fZ, dFz };
    if (v.shear === 'fit') {
      o.tq = v.Fq / ((v.i * PI * th.d ** 2) / 4);
      o.tqD = (0.577 * Re) / v.kmin;
      o.pq = v.Fq / (th.d * v.t);
      o.pD = SK.mat(v.pmat).pD;
    }
    o.ok = k >= v.kmin && sred <= 0.9 * Re && FK > 0 && FK >= FVreq - 1e-9 && (v.shear !== 'fit' || (o.tq <= o.tqD && o.pq <= o.pD));
    return o;
  }

  SK.register({
    id: 'sroub', cat: 'spoje', icon: 'bolt2', norm: 'ISO 898-1, ISO 724',
    title: 'Šroubové spoje',
    sub: 'Osově předepjatý spoj: předpětí, poddajnost šroubu a příruby (VDI 2230), sednutí, utahovací moment M<sub>u</sub>, střih / tření, návrh závitu',
    keys: 'sroub zavit predpeti utahovaci moment pevnostni trida 8.8 10.9 strih spoj matice trecí',
    modes: [['check', 'Kontrola'], ['design', 'Návrh závitu']],
    inputs: [
      { sec: 'Šroub' },
      { id: 'thr', label: 'Závit', type: 'select', options: D.threads.map((t) => [t.name, t.name + ' × ' + SK.n(t.P)]), value: 'M12', show: (v) => !des(v) },
      { id: 'cls', label: 'Pevnostní třída', type: 'select', options: D.boltClasses.map((c) => [c.name, c.name + ' (Rm ' + c.Rm + ', Re ' + c.Re + ' MPa)']), value: '8.8' },
      { sec: 'Zatížení (na 1 šroub)' },
      { id: 'F', label: 'Provozní osová síla', sym: 'F', unit: 'N', value: 12000, min: 0 },
      { id: 'shear', label: 'Příčné zatížení', type: 'select', options: [['none', 'bez příčné síly'], ['friction', 'třecí spoj (přenos třením)'], ['fit', 'lícovaný šroub (střih dříku)']], value: 'none' },
      { id: 'Fq', label: 'Příčná síla', sym: 'F<sub>Q</sub>', unit: 'N', value: 3000, min: 0, show: (v) => v.shear !== 'none' },
      { id: 'i', label: 'Počet třecích / střižných ploch', sym: 'i', unit: '–', value: 1, pos: true, int: true, show: (v) => v.shear !== 'none' },
      { id: 'fz', label: 'Součinitel tření ve styku dílů', sym: 'f', unit: '–', value: 0.15, pos: true, show: (v) => v.shear === 'friction' },
      { id: 'kq', label: 'Bezpečnost proti prokluzu', sym: 'k<sub>s</sub>', unit: '–', value: 1.3, pos: true, show: (v) => v.shear === 'friction' },
      { id: 't', label: 'Nejmenší tloušťka dílu', sym: 't<sub>min</sub>', unit: 'mm', value: 10, pos: true, show: (v) => v.shear === 'fit' },
      SK.inMat('pmat', 'Materiál spojovaných dílů', 'S235JR', { show: (v) => v.shear === 'fit' }),
      { sec: 'Předpětí a tření' },
      { id: 'pre', label: 'Stanovení předpětí', type: 'select', options: [['ratio', 'F<sub>V</sub> = χ · F (+ požadavek tření)'], ['nu', 'z využití meze kluzu ν'], ['manual', 'zadat F<sub>V</sub> ručně']], value: 'ratio' },
      { id: 'chi', label: 'Součinitel předpětí', sym: 'χ', unit: '–', value: 1.6, pos: true, show: (v) => v.pre === 'ratio', help: 'Běžné spoje 1,2–2; těsnicí spoje 2–3,5' },
      { id: 'nu', label: 'Využití meze kluzu', sym: 'ν', unit: '%', value: 70, pos: true, max: 95, show: (v) => v.pre === 'nu' },
      { id: 'FVm', label: 'Předpětí', sym: 'F<sub>V</sub>', unit: 'N', value: 25000, pos: true, show: (v) => v.pre === 'manual' },
      { id: 'phiMode', label: 'Součinitel zatížení spoje Φ', type: 'select', value: 'given', options: [['given', 'zadat Φ'], ['geom', 'vypočítat z poddajností (VDI 2230) + sednutí']] },
      { id: 'Phi', label: 'Součinitel zatížení spoje', sym: 'Φ', unit: '–', value: 0.25, min: 0, max: 1, help: 'Φ = c_š / (c_š + c_d), běžně 0,1 až 0,3', show: (v) => v.phiMode !== 'geom' },
      { id: 'lk', label: 'Svěrná délka (tloušťka sevřených dílů)', sym: 'l<sub>k</sub>', unit: 'mm', value: 30, pos: true, show: (v) => v.phiMode === 'geom' },
      { id: 'lg', label: 'Délka volného závitu v sevření', sym: 'l<sub>G</sub>', unit: 'mm', value: 5, min: 0, show: (v) => v.phiMode === 'geom' },
      { id: 'DA', label: 'Vnější průměr sevřených dílů', sym: 'D<sub>A</sub>', unit: 'mm', value: 40, pos: true, show: (v) => v.phiMode === 'geom' },
      { id: 'Ep', label: 'Modul pružnosti sevřených dílů', sym: 'E<sub>p</sub>', unit: 'MPa', value: 210000, pos: true, show: (v) => v.phiMode === 'geom' },
      { id: 'nld', label: 'Součinitel zavedení síly', sym: 'n', unit: '–', value: 0.5, pos: true, max: 1, show: (v) => v.phiMode === 'geom', help: 'n = 1 síla pod hlavou a maticí, n ≈ 0,5 síla uprostřed sevření' },
      { id: 'muz', label: 'Tření v závitu', sym: 'μ<sub>z</sub>', type: 'select', options: D.threadFriction, value: 0.12 },
      { id: 'muh', label: 'Tření pod hlavou', sym: 'μ<sub>h</sub>', type: 'select', options: D.threadFriction, value: 0.12 },
      { id: 'kmin', label: 'Požadovaná bezpečnost (provoz)', sym: 'k<sub>min</sub>', unit: '–', value: 1.25, pos: true },
    ],
    compute(v) {
      const notes = [];
      let th, r, pick = null, table = null;
      if (des(v)) {
        const all = D.threads.map((t) => ({ t, r: bolt(v, t) }));
        const idx = all.findIndex((x) => x.r.ok);
        const sel = idx >= 0 ? all[idx] : all[all.length - 1];
        th = sel.t; r = sel.r;
        pick = { l: 'Navržený závit', v: th.name + ' – ' + v.cls, s: idx >= 0 ? 'nejmenší vyhovující velikost' : 'žádná velikost do M64 nevyhovuje!' };
        if (idx < 0) notes.push({ type: 'bad', t: 'Žádný závit do M64 nevyhovuje – zvyšte pevnostní třídu nebo počet šroubů.' });
        const from = Math.max(0, (idx >= 0 ? idx : all.length - 1) - 2);
        const part = all.slice(from, from + 5);
        table = {
          t: 'Porovnání velikostí',
          head: ['Závit', 'A<sub>s</sub> [mm²]', 'F<sub>V</sub> [N]', 'F<sub>max</sub> [N]', 'k', 'M<sub>u</sub> [N·m]', 'Stav'],
          rows: part.map((x) => [x.t.name, n(x.t.As), n(x.r.FV), n(x.r.Fmax), n(x.r.k, 2), n(x.r.Mu / 1000, 1), x.r.ok ? '✔' : '✘']),
          hl: part.indexOf(sel),
        };
      } else {
        th = D.threads.find((t) => t.name === v.thr) || D.threads[6];
        r = bolt(v, th);
      }
      const fm = [
        { sec: 'Geometrie závitu ' + th.name },
        { t: 'Střední průměr a průměr jádra', f: 'd<sub>2</sub> = d − 0,6495·P ; d<sub>3</sub> = d − 1,2269·P', s: `d<sub>2</sub> = ${n(th.d2, 3)} mm ; d<sub>3</sub> = ${n(th.d3, 3)} mm` },
        { t: 'Výpočtový průřez', f: 'A<sub>s</sub> = π/4 · ((d<sub>2</sub> + d<sub>3</sub>)/2)²', s: `= ${n(th.As, 1)} mm²` },
        { t: 'Úhel stoupání závitu', f: 'γ = arctg(P / (π·d<sub>2</sub>))', s: `= arctg(${n(th.P)} / (π · ${n(th.d2, 3)})) = ${n(SK.deg(r.gam), 3)}°` },
        { t: 'Redukovaný úhel tření (metrický závit 60°)', f: 'φ\' = arctg(μ<sub>z</sub> / cos 30°)', s: `= arctg(${n(v.muz)} / 0,866) = ${n(SK.deg(r.phi), 3)}°` },
        { sec: 'Síly ve spoji' },
      ];
      if (v.pre === 'ratio') fm.push({ t: 'Předpětí', f: 'F<sub>V</sub> = χ·F' + (v.shear === 'friction' ? ' (min. F<sub>V,tř</sub> + (1 − Φ)·F)' : ''), s: `= ${n(r.FV)} N` });
      else if (v.pre === 'nu') fm.push({ t: 'Předpětí z využití meze kluzu', f: 'F<sub>V</sub> = ν·R<sub>e</sub>·A<sub>s</sub>', s: `= ${n(v.nu / 100)} · ${n(r.Re)} · ${n(th.As, 1)} = ${n(r.FV)} N` });
      else fm.push({ t: 'Předpětí (zadáno)', f: 'F<sub>V</sub>', s: `= ${n(r.FV)} N` });
      if (v.shear === 'friction') fm.push({ t: 'Potřebná svěrná síla pro přenos příčné síly třením', f: 'F<sub>V,tř</sub> = k<sub>s</sub>·F<sub>Q</sub> / (f·i)', s: `= ${n(v.kq)} · ${n(v.Fq)} / (${n(v.fz)} · ${n(v.i)}) = ${n(r.FVreq)} N` });
      fm.push(
        ...(r.dS ? [{ t: 'Poddajnost šroubu (hlava, dřík, závit, matice)', f: 'δ<sub>S</sub> = Σ l<sub>i</sub>/(E<sub>S</sub>·A<sub>i</sub>)', s: `= ${n(r.dS * 1e6, 4)}·10⁻⁶ mm/N` },
          { t: 'Poddajnost sevřených dílů (tlakový kužel)', f: 'δ<sub>P</sub> = l<sub>k</sub>/(E<sub>P</sub>·A<sub>ers</sub>)', s: `= ${n(r.dP * 1e6, 4)}·10⁻⁶ mm/N` },
          { t: 'Součinitel zatížení', f: 'Φ = n·δ<sub>P</sub>/(δ<sub>S</sub> + δ<sub>P</sub>)', s: `= ${n(r.Phi, 4)}` },
          { t: 'Ztráta předpětí sednutím (VDI 2230)', f: 'f<sub>Z</sub> = 3,29·(l<sub>k</sub>/d)<sup>0,34</sup>·10⁻³ mm ; ΔF<sub>Z</sub> = f<sub>Z</sub>/(δ<sub>S</sub> + δ<sub>P</sub>)', s: `f<sub>Z</sub> = ${n(r.fZ * 1000, 2)} µm ; ΔF<sub>Z</sub> = ${n(r.dFz)} N` }] : []),
        { t: 'Maximální síla ve šroubu', f: 'F<sub>max</sub> = F<sub>V</sub> + Φ·F', s: `= ${n(r.FV)} + ${n(r.Phi, 4)} · ${n(v.F)} = ${n(r.Fmax)} N` },
        { t: 'Zbytková svěrná síla', f: 'F<sub>K</sub> = F<sub>V</sub> − ΔF<sub>Z</sub> − (1 − Φ)·F', s: `= ${n(r.FV)} − ${n(r.dFz)} − ${n(1 - r.Phi, 4)} · ${n(v.F)} = ${n(r.FK)} N` },
        { t: 'Napětí v tahu za provozu', f: 'σ = F<sub>max</sub> / A<sub>s</sub>', s: `= ${n(r.Fmax)} / ${n(th.As, 1)} = ${n(r.sig)} MPa` },
        { t: 'Bezpečnost k mezi kluzu', f: 'k = R<sub>e</sub> / σ', s: `= ${n(r.Re)} / ${n(r.sig)} = ${n(r.k)}` },
        { sec: 'Utahování' },
        { t: 'Moment v závitu', f: 'M<sub>z</sub> = F<sub>V</sub>·(d<sub>2</sub>/2)·tg(γ + φ\')', s: `= ${n(r.FV)} · ${n(th.d2 / 2, 3)} · tg(${n(SK.deg(r.gam + r.phi), 3)}°) = ${n(r.Mz / 1000, 3)} N·m` },
        { t: 'Moment tření pod hlavou', f: 'M<sub>h</sub> = F<sub>V</sub>·μ<sub>h</sub>·D<sub>m</sub>/2 ; D<sub>m</sub> = (s + d<sub>h</sub>)/2', s: `= ${n(r.FV)} · ${n(v.muh)} · ${n(r.Dm, 2)} / 2 = ${n(r.Mh / 1000, 3)} N·m` },
        { t: 'Utahovací moment', f: 'M<sub>u</sub> = M<sub>z</sub> + M<sub>h</sub>', s: `= ${n(r.Mu / 1000, 2)} N·m` },
        { t: 'Smykové napětí při utahování', f: 'τ = 16·M<sub>z</sub> / (π·d<sub>s</sub>³)', s: `= ${n(r.tau)} MPa` },
        { t: 'Redukované napětí při utahování (HMH)', f: 'σ<sub>red</sub> = √((F<sub>V</sub>/A<sub>s</sub>)² + 3τ²) ≤ 0,9·R<sub>e</sub>', s: `= √(${n(r.sV)}² + 3 · ${n(r.tau)}²) = ${n(r.sred)} MPa` },
      );
      const res = [
        { l: 'Utahovací moment', s: 'M<sub>u</sub>', v: r.Mu / 1000, u: 'N·m', d: 1, main: true },
        { l: 'Předpětí', s: 'F<sub>V</sub>', v: r.FV, u: 'N', main: true },
        { l: 'Max. síla ve šroubu', s: 'F<sub>max</sub>', v: r.Fmax, u: 'N' },
        { l: 'Zbytková svěrná síla', s: 'F<sub>K</sub>', v: r.FK, u: 'N', st: r.FK > 0 ? 'ok' : 'bad' },
        { l: 'Napětí za provozu', s: 'σ', v: r.sig, u: 'MPa' },
        { l: 'Redukované napětí (utahování)', s: 'σ<sub>red</sub>', v: r.sred, u: 'MPa' },
        { l: 'Mez kluzu šroubu', s: 'R<sub>e</sub>', v: r.Re, u: 'MPa' },
        { l: 'Součinitel zatížení spoje', s: 'Φ', v: r.Phi, u: '–', d: 3 },
        ...(r.dS ? [{ l: 'Ztráta předpětí sednutím', s: 'ΔF<sub>Z</sub>', v: r.dFz, u: 'N' }] : []),
        { l: 'Samosvornost závitu', t: r.gam < r.phi ? 'ANO (γ < φ\')' : 'NE', st: r.gam < r.phi ? 'ok' : 'warn' },
        { sec: 'Závit ' + th.name + ' × ' + n(th.P) },
        { l: 'Střední průměr', s: 'd<sub>2</sub>', v: th.d2, u: 'mm', d: 3 },
        { l: 'Průměr jádra', s: 'd<sub>3</sub>', v: th.d3, u: 'mm', d: 3 },
        { l: 'Výpočtový průřez', s: 'A<sub>s</sub>', v: th.As, u: 'mm²', d: 1 },
        { l: 'Otvor klíče', s: 's', v: th.s, u: 'mm' },
      ];
      const checks = [
        { l: 'Tah za provozu (k = R<sub>e</sub>/σ)', actual: r.sig, allow: r.Re / v.kmin, unit: 'MPa', k: r.k, kmin: v.kmin },
        { l: 'Utahování – σ<sub>red</sub> ≤ 0,9·R<sub>e</sub>', actual: r.sred, allow: 0.9 * r.Re, unit: 'MPa' },
        { l: 'Rozevření spoje (F<sub>K</sub> > 0)', pass: r.FK > 0, text: `F<sub>K</sub> = ${n(r.FK)} N`, u: r.FK > 0 ? Math.max(0, 1 - r.FK / r.FV) : 1.5 },
      ];
      if (v.shear === 'friction') checks.push({ l: 'Přenos příčné síly třením (F<sub>K</sub> ≥ F<sub>V,tř</sub>)', actual: r.FVreq, allow: Math.max(r.FK, 1e-9), unit: 'N' });
      if (v.shear === 'fit') {
        checks.push({ l: 'Střih dříku', actual: r.tq, allow: r.tqD, unit: 'MPa', k: (0.577 * r.Re) / r.tq, kmin: v.kmin });
        checks.push({ l: 'Otlačení dílu', actual: r.pq, allow: r.pD, unit: 'MPa' });
        fm.push({ sec: 'Příčné zatížení – lícovaný šroub' }, { t: 'Střih dříku', f: 'τ = F<sub>Q</sub> / (i·π·d²/4)', s: `= ${n(v.Fq)} / (${n(v.i)} · π · ${n(th.d)}² / 4) = ${n(r.tq)} MPa` }, { t: 'Otlačení', f: 'p = F<sub>Q</sub> / (d·t<sub>min</sub>)', s: `= ${n(v.Fq)} / (${n(th.d)} · ${n(v.t)}) = ${n(r.pq)} MPa` });
      }
      notes.push({ type: 'info', t: 'Utahovací moment platí pro šroub se šestihrannou hlavou a průchozím otvorem střední řady (ISO 273). Rozptyl utahovacího momentu (momentový klíč ±20 %) zohledněte volbou ν, resp. χ.' });
      if (r.Mu > 0 && v.muz !== v.muh) notes.push({ type: 'info', t: 'Součinitele tření v závitu a pod hlavou jsou odlišné.' });
      return {
        pick, results: res, checks, formulas: fm, notes, tables: table ? [table] : [],
        svgs: [{ t: 'Šroubový spoj', svg: jointSketch(v, th) }, { t: 'Diagram předepjatého spoje', svg: diagram(v, r) }],
      };
    },
  });

  function jointSketch(v, th) {
    const W = 560, H = 290, cx = 170;
    const sc = 46 / th.d;
    const d = th.d * sc, sw = th.s * sc, hh = 0.65 * th.d * sc, mh = 0.8 * th.d * sc;
    const y1 = 95, y2 = 145, y3 = 195;
    let b = '';
    b += S.rect(cx - 130, y1, 260, y2 - y1, 'pt pf') + S.rect(cx - 130, y2, 260, y3 - y2, 'pt pf');
    b += S.rect(cx - th.dh * sc / 2, y1, th.dh * sc, y3 - y1, 'pt bgf');
    b += S.rect(cx - d / 2, y1 - 6, d, y3 - y1 + mh + 22, 'pt sec');
    b += S.rect(cx - sw / 2, y1 - hh, sw, hh, 'pt pf') + S.line(cx - sw / 6, y1 - hh, cx - sw / 6, y1, 'pt thin') + S.line(cx + sw / 6, y1 - hh, cx + sw / 6, y1, 'pt thin');
    b += S.rect(cx - sw / 2, y3, sw, mh, 'pt pf') + S.line(cx - sw / 6, y3, cx - sw / 6, y3 + mh, 'pt thin') + S.line(cx + sw / 6, y3, cx + sw / 6, y3 + mh, 'pt thin');
    for (let y = y3 + mh + 2; y < y3 + mh + 18; y += 4) b += S.line(cx - d / 2, y, cx + d / 2, y + 2, 'pt thin');
    b += S.line(cx, y1 - hh - 14, cx, y3 + mh + 30, 'cl');
    if (v.F > 0) {
      b += S.arrow(cx - 100, y1 + 4, cx - 100, y1 - 50) + S.arrow(cx - 100, y3 - 4, cx - 100, y3 + 50);
      b += S.arrow(cx + 100, y1 + 4, cx + 100, y1 - 50) + S.arrow(cx + 100, y3 - 4, cx + 100, y3 + 50);
      b += S.text(cx - 92, y1 - 36, 'F/2', 'txf', 'start') + S.text(cx + 108, y1 - 36, 'F/2', 'txf', 'start');
    }
    if (v.shear !== 'none') {
      b += S.arrow(cx + 130, (y1 + y2) / 2, cx + 185, (y1 + y2) / 2) + S.arrow(cx - 130, (y2 + y3) / 2, cx - 185, (y2 + y3) / 2);
      b += S.text(cx + 158, (y1 + y2) / 2 - 8, 'F<tspan baseline-shift="sub" font-size="70%">Q</tspan>', 'txf') + S.text(cx - 158, (y2 + y3) / 2 - 8, 'F<tspan baseline-shift="sub" font-size="70%">Q</tspan>', 'txf');
    }
    b += S.dim(cx - d / 2, y3 + mh + 22, cx + d / 2, y3 + mh + 22, th.name, -14);
    b += S.dim(cx + sw / 2, y1 - hh, cx + sw / 2, y1, '', -12);
    b += S.text(400, 70, th.name + ' × ' + n(th.P) + ' – ' + v.cls, 'txa', 'start');
    b += S.text(400, 92, 'd₂ = ' + n(th.d2, 3) + ' mm', 'tx', 'start') + S.text(400, 110, 'd₃ = ' + n(th.d3, 3) + ' mm', 'tx', 'start');
    b += S.text(400, 128, 'Aₛ = ' + n(th.As, 1) + ' mm²', 'tx', 'start') + S.text(400, 146, 's = ' + n(th.s) + ' mm', 'tx', 'start');
    b += S.text(400, 164, 'dₕ = ' + n(th.dh) + ' mm', 'tx', 'start');
    return S.svg(W, H, b);
  }

  function diagram(v, r) {
    const W = 560, H = 270, ox = 60, oy = 235;
    const Phi = Math.min(Math.max(r.Phi, 0.02), 0.98), cb = Phi, cp = 1 - Phi;
    const lb = r.FV / cb, lp = r.FV / cp, dF = v.F;
    const Xmax = Math.max(lb + lp, lb + dF) * 1.05, Ymax = Math.max(r.Fmax, r.FV) * 1.18;
    const X = (x) => ox + (x / Xmax) * (W - ox - 30), Y = (y) => oy - (y / Ymax) * (oy - 25);
    let b = '';
    b += S.arrow(ox, oy, W - 15, oy, 'ax', 8) + S.arrow(ox, oy, ox, 12, 'ax', 8);
    b += S.text(W - 15, oy + 16, 'deformace λ', 'txs', 'end') + S.text(ox + 6, 18, 'síla', 'txs', 'start');
    b += S.line(X(0), Y(0), X(lb), Y(r.FV), 'crv c1') + S.line(X(lb), Y(r.FV), X(lb + lp), Y(0), 'crv c3');
    b += S.line(X(lb), Y(r.FV), X(lb + dF), Y(r.Fmax), 'crv c1 dsh');
    b += S.line(X(lb), Y(r.FV), X(0), Y(r.FV), 'mk') + S.text(ox - 4, Y(r.FV) + 4, 'F<tspan baseline-shift="sub" font-size="70%">V</tspan>', 'txa', 'end');
    if (dF > 0) {
      const xx = X(lb + dF);
      b += S.line(xx, Y(Math.max(r.FK, 0)), xx, Y(r.Fmax), 'fc');
      b += S.line(xx, Y(r.Fmax), X(0), Y(r.Fmax), 'mk') + S.text(ox - 4, Y(r.Fmax) + 4, 'F<tspan baseline-shift="sub" font-size="70%">max</tspan>', 'txa', 'end');
      b += S.text(xx + 6, (Y(r.Fmax) + Y(Math.max(r.FK, 0))) / 2, 'F = ' + n(v.F) + ' N', 'txf', 'start');
      if (r.FK > 0) b += S.line(xx, Y(r.FK), X(0), Y(r.FK), 'mk') + S.text(ox - 4, Y(r.FK) + 4, 'F<tspan baseline-shift="sub" font-size="70%">K</tspan>', 'txa', 'end');
    }
    b += S.text(X(lb * 0.45), Y(r.FV * 0.45) - 10, 'šroub', 'txs', 'end') + S.text(X(lb + lp * 0.55) + 6, Y(r.FV * 0.45), 'spojované díly', 'txs', 'start');
    return S.svg(W, H, b);
  }
})();
