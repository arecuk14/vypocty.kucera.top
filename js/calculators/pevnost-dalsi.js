/* B – Další pevnostní výpočty: tepelná roztažnost a vlastní tíha, tlakové nádoby (tenko- a silnostěnné),
   Hertzovy tlaky, únavová pevnost hřídele, kritické otáčky hřídele. */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;

  /* ============================ TEPELNÁ ROZTAŽNOST, VLASTNÍ TÍHA ============================ */
  SK.register({
    id: 'teplota', cat: 'pevnost', icon: 'tension', norm: '',
    title: 'Tepelná roztažnost, tepelné napětí a vlastní tíha',
    sub: 'Volná dilatace Δl = α·L·ΔT, napětí při vetknutí (i s vůlí), síla na podpory; napětí a prodloužení svislého prutu od vlastní tíhy',
    keys: 'teplotni roztaznost dilatace tepelne napeti vetknuti vule vlastni tiha visici prut alfa',
    modes: [['temp', 'Teplotní dilatace'], ['self', 'Vlastní tíha prutu']],
    inputs: [
      { sec: 'Prut' },
      { id: 'L', label: 'Délka prutu', sym: 'L', unit: 'mm', value: 2000, pos: true },
      { id: 'A', label: 'Plocha průřezu', sym: 'S', unit: 'mm²', value: 500, pos: true },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 1.5, pos: true },
      { sec: 'Teplota', modes: ['temp'] },
      { id: 'T1', label: 'Teplota při montáži', sym: 't<sub>1</sub>', unit: '°C', value: 20, any: true, modes: ['temp'] },
      { id: 'T2', label: 'Provozní teplota', sym: 't<sub>2</sub>', unit: '°C', value: 120, any: true, modes: ['temp'] },
      { id: 'fix', label: 'Uložení', type: 'select', modes: ['temp'], value: 'fix', options: [['free', 'volný prut (dilatace umožněna)'], ['fix', 'oboustranně vetknutý (dilatace zabráněna)'], ['gap', 'vetknutý s dilatační vůlí s']] },
      { id: 'gap', label: 'Dilatační vůle', sym: 's', unit: 'mm', value: 0.5, min: 0, modes: ['temp'], show: (v) => v.fix === 'gap' },
      { id: 'alpha', label: 'Součinitel roztažnosti (0 = z materiálu)', sym: 'α', unit: '10⁻⁶/K', value: 0, min: 0, modes: ['temp'] },
      { sec: 'Zatížení', modes: ['self'] },
      { id: 'F', label: 'Síla zavěšená na konci', sym: 'F', unit: 'N', value: 5000, min: 0, modes: ['self'] },
    ],
    compute(v) {
      const M = SK.mat(v.mat), lim = SK.limits(M).t;
      if (v._mode === 'self') {
        const g = 9.81, rho = M.rho * 1e-9; // kg/mm³
        const sw = rho * g * v.L, sF = v.F / v.A, smax = sw + sF;
        const dl = (v.F * v.L) / (M.E * v.A) + (rho * g * v.L * v.L) / (2 * M.E);
        const Lkrit = (lim / (rho * g)) / 1000;
        return {
          results: [{ l: 'Max. napětí (v závěsu)', s: 'σ<sub>max</sub>', v: smax, u: 'MPa', main: true }, { l: 'Prodloužení', s: 'Δl', v: dl, u: 'mm', d: 4, main: true },
            { l: 'Napětí od vlastní tíhy', s: 'σ<sub>G</sub>', v: sw, u: 'MPa', d: 4 }, { l: 'Napětí od síly', s: 'σ<sub>F</sub>', v: sF, u: 'MPa' }, { l: 'Hmotnost prutu', s: 'm', v: rho * v.A * v.L, u: 'kg' },
            { l: 'Trhací délka (σ<sub>G</sub> = R<sub>e</sub>)', s: 'L<sub>R</sub>', v: Lkrit, u: 'm' }],
          checks: [{ l: 'Napětí v závěsu', actual: smax, allow: lim / v.k, unit: 'MPa', k: lim / smax, kmin: v.k }],
          formulas: [{ t: 'Napětí od vlastní tíhy (svislý prut)', f: 'σ<sub>G</sub> = ρ·g·L', s: `= ${n(M.rho)} · 9,81 · ${n(v.L / 1000)} = ${n(sw, 4)} MPa` },
            { t: 'Maximální napětí', f: 'σ<sub>max</sub> = F/S + ρ·g·L', s: `= ${n(smax)} MPa` },
            { t: 'Prodloužení', f: 'Δl = F·L/(E·S) + ρ·g·L²/(2E)', s: `= ${n(dl, 4)} mm` },
            { t: 'Trhací (kritická) délka', f: 'L<sub>R</sub> = R<sub>e</sub>/(ρ·g)', s: `= ${n(Lkrit)} m` }],
          svg: S.svg(400, 260, S.wallH(130, 270, 30, 't') + S.rect(185, 30, 30, 170, 'pt pf') + S.arrow(200, 200, 200, 245) + S.text(208, 238, 'F', 'txf', 'start') + S.dim(185, 30, 185, 200, 'L', 16) + S.text(260, 120, 'σ(x) = ρ·g·x + F/S', 'txs', 'start')),
        };
      }
      const a = (v.alpha || M.alpha) * 1e-6, dT = v.T2 - v.T1;
      const dlf = a * v.L * dT;
      let eff = 0;
      if (v.fix === 'fix') eff = dlf;
      else if (v.fix === 'gap') eff = Math.sign(dlf) * Math.max(Math.abs(dlf) - v.gap, 0);
      const sig = (M.E * eff) / v.L, Fr = sig * v.A;
      const res = [{ l: 'Volná dilatace', s: 'Δl', v: dlf, u: 'mm', d: 4, main: true }, { l: 'Tepelné napětí', s: 'σ<sub>T</sub>', v: -sig, u: 'MPa', main: true }, { l: 'Síla na podpory', s: 'F<sub>T</sub>', v: Math.abs(Fr) / 1000, u: 'kN', main: true },
        { l: 'Rozdíl teplot', s: 'ΔT', v: dT, u: 'K' }, { l: 'Poměrné prodloužení', s: 'ε<sub>T</sub>', v: a * dT * 1000, u: '‰', d: 4 }, { l: 'Součinitel roztažnosti', s: 'α', v: a * 1e6, u: '10⁻⁶/K' }];
      const notes = [];
      if (sig > 0 && dT > 0) notes.push({ type: 'warn', t: 'Ohřátý vetknutý prut je tlačený – zkontrolujte jej na <a href="#/vzper">vzpěr</a>.' });
      if (v.fix === 'gap' && Math.abs(dlf) <= v.gap) notes.push({ type: 'ok', t: 'Dilatace je menší než vůle – nevzniká žádné napětí.' });
      return {
        results: res, notes,
        checks: v.fix !== 'free' ? [{ l: 'Tepelné napětí', actual: Math.abs(sig), allow: lim / v.k, unit: 'MPa', k: lim / Math.abs(sig || 1e-9), kmin: v.k }] : [],
        formulas: [{ t: 'Volná teplotní dilatace', f: 'Δl = α·L·(t<sub>2</sub> − t<sub>1</sub>)', s: `= ${n(a * 1e6)}·10⁻⁶ · ${n(v.L)} · ${n(dT)} = ${n(dlf, 4)} mm` },
          { t: 'Zabráněná dilatace', f: v.fix === 'gap' ? 'Δl<sub>ef</sub> = |Δl| − s' : 'Δl<sub>ef</sub> = Δl', s: `= ${n(eff, 4)} mm` },
          { t: 'Tepelné napětí (Hookeův zákon)', f: 'σ<sub>T</sub> = E·Δl<sub>ef</sub>/L' + (v.fix === 'fix' ? ' = E·α·ΔT' : ''), s: `= ${n(M.E)} · ${n(eff, 4)} / ${n(v.L)} = ${n(sig)} MPa (${sig >= 0 ? 'tlak' : 'tah'})` },
          { t: 'Síla na podpory', f: 'F<sub>T</sub> = σ<sub>T</sub>·S', s: `= ${n(Fr / 1000)} kN` }],
        svg: S.svg(560, 200, S.wall(80, 60, 140, 'l') + (v.fix !== 'free' ? S.wall(460 + (v.fix === 'gap' ? 14 : 0), 60, 140, 'r') : '') + S.rect(80, 85, 380, 30, 'pt pf') + S.rect(80, 85, 380 + Math.min(Math.abs(dlf) * 20, 40), 30, 'ghost') +
          S.dim(80, 115, 460, 115, 'L = ' + n(v.L) + ' mm', -30) + S.text(270, 70, 't₁ = ' + n(v.T1) + ' °C → t₂ = ' + n(v.T2) + ' °C', 'tx') + (v.fix === 'gap' ? S.dim(460, 85, 474, 85, 's', 14) : '')),
      };
    },
  });

  /* ============================ TLAKOVÉ NÁDOBY A POTRUBÍ ============================ */
  SK.register({
    id: 'nadoby', cat: 'pevnost', icon: 'vessel', norm: 'ČSN EN 13445-3 (zjednodušeně), Laméovy rovnice',
    title: 'Tlakové nádoby a potrubí',
    sub: 'Tenkostěnný válec, koule a kužel (obvodové a osové napětí, návrh tloušťky se součinitelem svaru a přídavkem na korozi); silnostěnná nádoba – Lamé',
    keys: 'tlakova nadoba potrubi tenkosteny valec koule kuzel tloustka steny soucinitel svaru koroze lame silnostenny kotlova formule',
    modes: [['thin', 'Tenkostěnné'], ['thick', 'Silnostěnné (Lamé)']],
    inputs: [
      { sec: 'Geometrie a tlak' },
      { id: 'shape', label: 'Tvar', type: 'select', value: 'cyl', modes: ['thin'], options: [['cyl', 'Válcový plášť / potrubí'], ['sph', 'Kulová nádoba / kulové dno'], ['cone', 'Kuželový plášť']] },
      { id: 'p', label: 'Výpočtový vnitřní přetlak', sym: 'p', unit: 'MPa', value: 1.6, pos: true },
      { id: 'po', label: 'Vnější tlak', sym: 'p<sub>e</sub>', unit: 'MPa', value: 0, min: 0, modes: ['thick'] },
      { id: 'D', label: 'Vnější průměr', sym: 'D<sub>e</sub>', unit: 'mm', value: 219.1, pos: true },
      { id: 's', label: 'Tloušťka stěny (kontrola)', sym: 'e', unit: 'mm', value: 6.3, pos: true },
      { id: 'cone', label: 'Polovina vrcholového úhlu kužele', sym: 'α', unit: '°', value: 30, min: 0, max: 75, modes: ['thin'], show: (v) => v.shape === 'cone' },
      { id: 'z', label: 'Součinitel hodnoty svaru', sym: 'z', type: 'select', modes: ['thin'], value: 0.85, options: [[1, '1,0 – 100% NDT kontrola'], [0.85, '0,85 – namátková NDT kontrola'], [0.7, '0,7 – pouze vizuální kontrola'], [1.0001, '1,0 – bezešvá trubka']] },
      { id: 'c', label: 'Přídavek na korozi a minus toleranci', sym: 'c', unit: 'mm', value: 1, min: 0, modes: ['thin'] },
      { sec: 'Materiál' },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'sf', label: 'Součinitel bezpečnosti k R_e', sym: 'k', unit: '–', value: 1.5, pos: true, help: 'EN 13445: f = min(R_e/1,5 ; R_m/2,4)' },
    ],
    compute(v) {
      const M = SK.mat(v.mat);
      const f = Math.min((M.Re || M.Rm / 2) / v.sf, M.Rm / 2.4);
      if (v._mode === 'thin') {
        const De = v.D, e = v.s, Di = De - 2 * e, Dm = De - e;
        if (Di <= 0) throw new Error('Tloušťka stěny je větší než poloměr.');
        const z = v.z > 1 ? 1 : v.z, ea = e - v.c;
        if (ea <= 0) throw new Error('Tloušťka po odečtení přídavků je nulová.');
        let st, sa, ereq, label, form;
        const ca = Math.cos(SK.rad(v.cone || 0));
        if (v.shape === 'cyl') {
          st = (v.p * (Di + ea)) / (2 * ea); sa = (v.p * (Di + ea)) / (4 * ea);
          ereq = (v.p * De) / (2 * f * z + v.p); label = 'Válec'; form = 'e = p·D<sub>e</sub>/(2·f·z + p)';
        } else if (v.shape === 'sph') {
          st = (v.p * (Di + ea)) / (4 * ea); sa = st;
          ereq = (v.p * De) / (4 * f * z + v.p); label = 'Koule'; form = 'e = p·D<sub>e</sub>/(4·f·z + p)';
        } else {
          st = (v.p * (Di + ea)) / (2 * ea * ca); sa = (v.p * (Di + ea)) / (4 * ea * ca);
          ereq = ((v.p * De) / (2 * f * z + v.p)) / ca; label = 'Kužel'; form = 'e = p·D<sub>e</sub>/(2·f·z + p) · 1/cos α';
        }
        const etot = ereq + v.c;
        const pmax = v.shape === 'sph' ? (4 * f * z * ea) / (De - ea) : (2 * f * z * ea * (v.shape === 'cone' ? ca : 1)) / (De - ea);
        return {
          pick: { l: 'Potřebná tloušťka stěny', v: 'e ≥ ' + n(etot, 2) + ' mm', s: `výpočtová ${n(ereq, 2)} mm + přídavky c = ${n(v.c)} mm` },
          results: [{ l: 'Obvodové (tečné) napětí', s: 'σ<sub>t</sub>', v: st, u: 'MPa', main: true }, { l: 'Osové (meridiánové) napětí', s: 'σ<sub>a</sub>', v: sa, u: 'MPa', main: true },
            { l: 'Dovolené napětí', s: 'f', v: f, u: 'MPa' }, { l: 'Max. dovolený tlak', s: 'p<sub>max</sub>', v: pmax, u: 'MPa' }, { l: 'Výpočtová tloušťka', s: 'e<sub>req</sub>', v: ereq, u: 'mm', d: 3 },
            { l: 'Účinná tloušťka', s: 'e<sub>a</sub>', v: ea, u: 'mm' }, { l: 'Vnitřní průměr', s: 'D<sub>i</sub>', v: Di, u: 'mm' }, { l: 'Poměr D<sub>e</sub>/D<sub>i</sub>', v: De / Di, u: '–', d: 3 }],
          checks: [{ l: 'Obvodové napětí σ<sub>t</sub> ≤ f·z', actual: st, allow: f * z, unit: 'MPa' }, { l: 'Tloušťka stěny e ≥ e<sub>req</sub> + c', actual: etot, allow: e, unit: 'mm' }],
          formulas: [{ t: 'Dovolené napětí (EN 13445-3, ocel)', f: 'f = min(R<sub>e</sub>/k ; R<sub>m</sub>/2,4)', s: `= min(${n(M.Re || 0)}/${n(v.sf)} ; ${n(M.Rm)}/2,4) = ${n(f)} MPa` },
            { t: label + ' – napětí (kotlová formule se středním průměrem)', f: v.shape === 'sph' ? 'σ = p·(D<sub>i</sub> + e<sub>a</sub>)/(4·e<sub>a</sub>)' : 'σ<sub>t</sub> = p·(D<sub>i</sub> + e<sub>a</sub>)/(2·e<sub>a</sub>' + (v.shape === 'cone' ? '·cos α' : '') + ') ; σ<sub>a</sub> = σ<sub>t</sub>/2', s: `σ<sub>t</sub> = ${n(st)} MPa ; σ<sub>a</sub> = ${n(sa)} MPa` },
            { t: 'Potřebná tloušťka', f: form + ' + c', s: `= ${n(ereq, 3)} + ${n(v.c)} = ${n(etot, 3)} mm` },
            { t: 'Maximální dovolený tlak', f: v.shape === 'sph' ? 'p<sub>max</sub> = 4·f·z·e<sub>a</sub>/(D<sub>e</sub> − e<sub>a</sub>)' : 'p<sub>max</sub> = 2·f·z·e<sub>a</sub>/(D<sub>e</sub> − e<sub>a</sub>)', s: `= ${n(pmax)} MPa` }],
          notes: [{ type: 'info', t: 'Zjednodušený výpočet tlakových částí dle EN 13445-3 (kap. 7). Kužel platí pro α ≤ 60°; přechody, dna a otvory vyžadují samostatné posouzení.' }],
          svg: vesselSketch(v, Di),
        };
      }
      const ro = v.D / 2, ri = ro - v.s;
      if (ri <= 0) throw new Error('Tloušťka stěny je větší než poloměr.');
      const pi = v.p, pe = v.po;
      const A = (pi * ri * ri - pe * ro * ro) / (ro * ro - ri * ri), B = ((pi - pe) * ri * ri * ro * ro) / (ro * ro - ri * ri);
      const st = (r) => A + B / (r * r), sr = (r) => A - B / (r * r);
      const sa = (pi * ri * ri - pe * ro * ro) / (ro * ro - ri * ri);
      const sred = (r) => Math.sqrt(0.5 * ((st(r) - sr(r)) ** 2 + (sr(r) - sa) ** 2 + (sa - st(r)) ** 2));
      const lim = M.Re || M.Rm / 2, k = lim / sred(ri);
      const xs = [], yt = [], yr = [];
      for (let i = 0; i <= 40; i++) { const r = ri + ((ro - ri) * i) / 40; xs.push(r); yt.push(st(r)); yr.push(sr(r)); }
      const pPl = lim / Math.sqrt(3) * 2 * Math.log(ro / ri);
      return {
        results: [{ l: 'Tečné napětí na vnitřním povrchu', s: 'σ<sub>t,i</sub>', v: st(ri), u: 'MPa', main: true }, { l: 'Redukované napětí HMH (vnitřní povrch)', s: 'σ<sub>red</sub>', v: sred(ri), u: 'MPa', main: true },
          { l: 'Radiální napětí na vnitřním povrchu', s: 'σ<sub>r,i</sub>', v: sr(ri), u: 'MPa' }, { l: 'Tečné napětí na vnějším povrchu', s: 'σ<sub>t,e</sub>', v: st(ro), u: 'MPa' },
          { l: 'Osové napětí (uzavřená nádoba)', s: 'σ<sub>a</sub>', v: sa, u: 'MPa' }, { l: 'Bezpečnost k R<sub>e</sub>', s: 'k', v: k, u: '–', d: 2 }, { l: 'Tlak plného zplastizování', s: 'p<sub>pl</sub>', v: pPl, u: 'MPa' }, { l: 'Poměr r<sub>e</sub>/r<sub>i</sub>', v: ro / ri, u: '–', d: 3 }],
        checks: [{ l: 'Redukované napětí na vnitřním povrchu', actual: sred(ri), allow: lim / v.sf, unit: 'MPa', k, kmin: v.sf }],
        formulas: [{ t: 'Laméovy rovnice', f: 'σ<sub>t,r</sub> = A ± B/r² ; A = (p<sub>i</sub>r<sub>i</sub>² − p<sub>e</sub>r<sub>e</sub>²)/(r<sub>e</sub>² − r<sub>i</sub>²) ; B = (p<sub>i</sub> − p<sub>e</sub>)r<sub>i</sub>²r<sub>e</sub>²/(r<sub>e</sub>² − r<sub>i</sub>²)', s: `A = ${n(A, 4)} MPa ; B = ${n(B)} N` },
          { t: 'Osové napětí (uzavřené dno)', f: 'σ<sub>a</sub> = A', s: `= ${n(sa)} MPa` },
          { t: 'Redukované napětí HMH', f: 'σ<sub>red</sub> = √(½[(σ<sub>t</sub>−σ<sub>r</sub>)² + (σ<sub>r</sub>−σ<sub>a</sub>)² + (σ<sub>a</sub>−σ<sub>t</sub>)²])', s: `= ${n(sred(ri))} MPa` },
          { t: 'Tlak plného zplastizování stěny', f: 'p<sub>pl</sub> = (2/√3)·R<sub>e</sub>·ln(r<sub>e</sub>/r<sub>i</sub>)', s: `= ${n(pPl)} MPa` }],
        svgs: [{ t: 'Průběh napětí po tloušťce stěny', svg: S.chart({ w: 600, h: 230, xmin: ri, xmax: ro, xl: 'r [mm]', yl: 'σ [MPa]', series: [{ x: xs, y: yt, cls: 'c2', label: 'σ_t (tečné)' }, { x: xs, y: yr, cls: 'c1', label: 'σ_r (radiální)' }], ymin: Math.min(0, ...yr) * 1.1, ymax: Math.max(...yt) * 1.15 }) }],
      };
    },
  });
  function vesselSketch(v, Di) {
    const W = 520, H = 240;
    let b = '';
    if (v.shape === 'sph') b += S.circ(200, 120, 90, 'pt pf') + S.circ(200, 120, 80, 'pt bgf');
    else if (v.shape === 'cone') b += S.poly([[120, 40], [280, 40], [240, 200], [160, 200]], 'pt pf');
    else b += `<path class="pt pf" d="M100,60 L300,60 A40,60 0 0 1 300,180 L100,180 A40,60 0 0 1 100,60 Z"/>`;
    b += S.text(200, 125, 'p = ' + n(v.p) + ' MPa', 'txa') + S.dim(370, 180, 370, 60, 'D_e = ' + n(v.D), -12) + S.text(420, 210, 'e = ' + n(v.s) + ' mm', 'tx');
    return S.svg(W, H, b);
  }

  /* ============================ HERTZOVY TLAKY ============================ */
  const HC = [['ss', 'Koule – koule'], ['sp', 'Koule – rovina'], ['sc', 'Koule v kulové misce (konkávní)'], ['cc', 'Válec – válec (rovnoběžné osy)'], ['cp', 'Válec – rovina'], ['ci', 'Válec ve válcovém lůžku (konkávní)']];
  SK.register({
    id: 'hertz', cat: 'pevnost', icon: 'contact', norm: 'Hertzova teorie dotyku',
    title: 'Hertzovy tlaky (dotykové namáhání)',
    sub: 'Koule–koule, koule–rovina, válec–válec, válec–rovina i konkávní dotyky: max. tlak p_H, rozměr stykové plochy, přiblížení a max. smykové napětí pod povrchem',
    keys: 'hertz hertzuv tlak dotykove napeti kontakt koule valec rovina styk pitting',
    inputs: [
      { sec: 'Dotyk' },
      { id: 'c', label: 'Typ dotyku', type: 'select', value: 'cc', options: HC },
      { id: 'F', label: 'Přítlačná síla', sym: 'F', unit: 'N', value: 5000, pos: true },
      { id: 'd1', label: 'Průměr tělesa 1', sym: 'd<sub>1</sub>', unit: 'mm', value: 40, pos: true },
      { id: 'd2', label: 'Průměr tělesa 2 (lůžka)', sym: 'd<sub>2</sub>', unit: 'mm', value: 60, pos: true, show: (v) => !['sp', 'cp'].includes(v.c) },
      { id: 'L', label: 'Délka styku válců', sym: 'L', unit: 'mm', value: 20, pos: true, show: (v) => v.c[0] === 'c' },
      { sec: 'Materiály' },
      SK.inMat('m1', 'Materiál tělesa 1', '16MnCr5'),
      SK.inMat('m2', 'Materiál tělesa 2', '16MnCr5'),
      { id: 'pD', label: 'Dovolený Hertzův tlak (0 = z materiálu σ_Hlim)', sym: 'p<sub>H,D</sub>', unit: 'MPa', value: 0, min: 0 },
    ],
    compute(v) {
      const M1 = SK.mat(v.m1), M2 = SK.mat(v.m2);
      const Es = 1 / ((1 - M1.nu ** 2) / M1.E + (1 - M2.nu ** 2) / M2.E);
      const r1 = v.d1 / 2, r2 = v.d2 / 2;
      let invR;
      if (v.c === 'ss' || v.c === 'cc') invR = 1 / r1 + 1 / r2;
      else if (v.c === 'sp' || v.c === 'cp') invR = 1 / r1;
      else { if (r2 <= r1) throw new Error('Průměr lůžka musí být větší než průměr tělesa.'); invR = 1 / r1 - 1 / r2; }
      const R = 1 / invR;
      const pD = v.pD || Math.min(M1.sHlim, M2.sHlim) * 1.0;
      let pH, a, delta, tmax, zmax, res, fm;
      if (v.c[0] === 's') {
        a = Math.cbrt((3 * v.F * R) / (4 * Es)); pH = (3 * v.F) / (2 * PI * a * a); delta = (a * a) / R; tmax = 0.31 * pH; zmax = 0.48 * a;
        fm = [{ t: 'Poloměr kruhové stykové plošky', f: 'a = ∛(3·F·R/(4·E*))', s: `= ${n(a, 4)} mm` }, { t: 'Maximální tlak', f: 'p<sub>H</sub> = 3·F/(2·π·a²)', s: `= ${n(pH)} MPa` }, { t: 'Přiblížení těles', f: 'δ = a²/R', s: `= ${n(delta * 1000, 3)} µm` }];
        res = [{ l: 'Poloměr stykové plošky', s: 'a', v: a, u: 'mm', d: 4 }];
      } else {
        a = Math.sqrt((4 * v.F * R) / (PI * v.L * Es)); pH = (2 * v.F) / (PI * a * v.L); tmax = 0.30 * pH; zmax = 0.786 * a; delta = null;
        fm = [{ t: 'Polovina šířky stykového pásku', f: 'b = √(4·F·R/(π·L·E*))', s: `= ${n(a, 4)} mm` }, { t: 'Maximální tlak', f: 'p<sub>H</sub> = 2·F/(π·b·L)', s: `= ${n(pH)} MPa` }];
        res = [{ l: 'Polovina šířky pásku', s: 'b', v: a, u: 'mm', d: 4 }, { l: 'Šířka stykového pásku', s: '2b', v: 2 * a, u: 'mm', d: 4 }];
      }
      fm.unshift({ t: 'Náhradní modul pružnosti', f: '1/E* = (1 − μ₁²)/E₁ + (1 − μ₂²)/E₂', s: `E* = ${n(Es)} MPa` }, { t: 'Náhradní poloměr křivosti', f: '1/R = 1/r₁ ± 1/r₂', s: `R = ${n(R, 3)} mm` });
      fm.push({ t: 'Maximální smykové napětí pod povrchem', f: v.c[0] === 's' ? 'τ<sub>max</sub> ≈ 0,31·p<sub>H</sub> v hloubce 0,48·a' : 'τ<sub>max</sub> ≈ 0,30·p<sub>H</sub> v hloubce 0,786·b', s: `= ${n(tmax)} MPa v hloubce ${n(zmax, 3)} mm` });
      return {
        results: [{ l: 'Maximální Hertzův tlak', s: 'p<sub>H</sub>', v: pH, u: 'MPa', main: true }, ...res, ...(delta ? [{ l: 'Přiblížení těles', s: 'δ', v: delta * 1000, u: 'µm', d: 3 }] : []),
          { l: 'Max. smykové napětí pod povrchem', s: 'τ<sub>max</sub>', v: tmax, u: 'MPa' }, { l: 'Hloubka τ<sub>max</sub>', s: 'z', v: zmax, u: 'mm', d: 3 },
          { l: 'Náhradní modul', s: 'E*', v: Es, u: 'MPa' }, { l: 'Náhradní poloměr', s: 'R', v: R, u: 'mm' }],
        checks: [{ l: 'Hertzův tlak p<sub>H</sub> ≤ p<sub>H,D</sub>', actual: pH, allow: pD, unit: 'MPa' }],
        formulas: fm,
        notes: [{ type: 'info', t: 'Dovolený tlak bez zadání = σ<sub>Hlim</sub> měkčího materiálu (únava v dotyku). Pro valivá ložiska z kalené oceli statický limit cca 4 200 MPa (koule) / 4 000 MPa (válec).' }],
        svg: hertzSketch(v, a),
      };
    },
  });
  function hertzSketch(v, a) {
    const W = 520, H = 260, cx = 200;
    let b = '';
    const sph = v.c[0] === 's';
    const conc = v.c === 'sc' || v.c === 'ci', plane = v.c === 'sp' || v.c === 'cp';
    b += S.circ(cx, 90, 60, 'pt pf');
    if (plane) b += S.rect(60, 150, 280, 30, 'pt sec');
    else if (conc) b += `<path class="pt sec" d="M60,150 L110,150 A92,92 0 0 0 290,150 L340,150 L340,250 L60,250 Z"/>`;
    else b += S.circ(cx, 230, 80, 'pt sec');
    b += S.arrow(cx, 0, cx, 28) + S.text(cx + 8, 18, 'F', 'txf', 'start');
    const xs = [], ys = [];
    for (let i = -20; i <= 20; i++) { const t = i / 20; xs.push(cx + t * 60); ys.push(150 + 30 * Math.sqrt(Math.max(0, 1 - t * t))); }
    b += S.pline(xs.map((x, i) => [x, ys[i]]), 'crv c2');
    b += S.text(cx + 70, 175, 'p(x) – ' + (sph ? 'elipsoidní' : 'eliptické') + ' rozložení', 'txs', 'start');
    b += S.text(400, 90, sph ? 'a = ' + n(a, 3) + ' mm' : 'b = ' + n(a, 3) + ' mm', 'txa');
    return S.svg(W, H, b);
  }

  /* ============================ ÚNAVOVÁ PEVNOST HŘÍDELE ============================ */
  const NOTCH = [[1, 'hladký hřídel (bez vrubu)'], [1.6, 'osazení s velkým rádiusem (r/d ≈ 0,1)'], [2.0, 'osazení s malým rádiusem (r/d ≈ 0,03)'], [1.8, 'drážka pro pero – frézovaná kotoučem'],
    [2.3, 'drážka pro pero – frézovaná stopkovou frézou'], [2.5, 'drážka pro pojistný kroužek'], [2.2, 'nalisovaný náboj (H7/r6)'], [1.6, 'příčný otvor (d₀/d ≈ 0,1)'], [2.6, 'závit']];
  SK.register({
    id: 'unava-hridel', cat: 'hridele', icon: 'shaft', norm: 'ČSN 01 4995 (metodika), Goodman / Gough–Pollard',
    title: 'Únavová pevnost hřídele',
    sub: 'Střídavý ohyb + statický / míjivý krut: vrubový součinitel β, součinitel velikosti a povrchu, bezpečnost k mezi únavy; návrh průměru',
    keys: 'unava unavova pevnost hridel mez unavy vrub beta soucinitel velikosti povrch goodman gough pollard bezpecnost',
    modes: [['check', 'Kontrola'], ['design', 'Návrh průměru']],
    inputs: [
      { sec: 'Zatížení v kritickém průřezu' },
      { id: 'Mo', label: 'Střídavý ohybový moment (amplituda)', sym: 'M<sub>o,a</sub>', unit: 'N·m', value: 300, min: 0 },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 500, min: 0 },
      { id: 'mk', label: 'Průběh krouticího momentu', type: 'select', value: 'stat', options: [['stat', 'statický (konstantní)'], ['pulse', 'míjivý (0 → M_k)'], ['alt', 'střídavý (±M_k)']] },
      { sec: 'Průřez a vrub' },
      { id: 'd', label: 'Průměr hřídele v kritickém průřezu', sym: 'd', unit: 'mm', value: 45, pos: true, show: (v) => v._mode === 'check' },
      { id: 'beta', label: 'Vrub', type: 'select', value: 1.8, options: NOTCH.map((x) => [x[0], x[1] + ' (β ≈ ' + String(x[0]).replace('.', ',') + ')']) },
      { id: 'surf', label: 'Povrch', type: 'select', value: 0.85, options: [[1, 'leštěný (η = 1,0)'], [0.92, 'broušený (0,92)'], [0.85, 'jemně soustružený (0,85)'], [0.75, 'hrubě soustružený (0,75)'], [0.6, 'surový válcovaný / kovaný (0,6)']] },
      SK.inMat('mat', 'Materiál hřídele', 'C45QT'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 1.8, pos: true },
    ],
    compute(v) {
      const M = SK.mat(v.mat);
      const sC = M.sigC || 0.45 * M.Rm, tC = 0.58 * sC, tK = 0.577 * (M.Re || M.Rm / 2);
      const run = (d) => {
        const eps = d <= 7.5 ? 1 : Math.max(0.6, 1.24 * Math.pow(d, -0.107)); // součinitel velikosti (Marin, ohyb)
        const sCx = (sC * eps * v.surf) / v.beta, tCx = (tC * eps * v.surf) / (0.6 * (v.beta - 1) + 1);
        const Wo = (PI * d ** 3) / 32, Wk = 2 * Wo;
        const sa = (v.Mo * 1000) / Wo, tau = (v.Mk * 1000) / Wk;
        let ks, kt;
        ks = sa > 0 ? sCx / sa : Infinity;
        if (v.mk === 'stat') kt = tau > 0 ? tK / tau : Infinity;
        else if (v.mk === 'alt') kt = tau > 0 ? tCx / tau : Infinity;
        else { const ta = tau / 2, tm = tau / 2; kt = ta > 0 ? 1 / (ta / tCx + tm / (0.577 * M.Rm)) : Infinity; }
        const k = isFinite(ks) && isFinite(kt) ? (ks * kt) / Math.sqrt(ks * ks + kt * kt) : Math.min(ks, kt);
        return { d, eps, sCx, tCx, sa, tau, ks, kt, k };
      };
      let d = v.d, pick = null;
      if (v._mode === 'design') { d = SK.data.stdD.find((x) => run(x).k >= v.k); if (!d) throw new Error('Žádný průměr do 500 mm nevyhovuje.'); pick = { l: 'Navržený průměr', v: '⌀ ' + n(d) + ' mm', s: 'nejmenší normalizovaný průměr s k ≥ ' + n(v.k) }; }
      const r = run(d);
      return {
        pick,
        results: [{ l: 'Výsledná bezpečnost', s: 'k', v: r.k, u: '–', d: 2, main: true }, { l: 'Bezpečnost v ohybu', s: 'k<sub>σ</sub>', v: r.ks, u: '–', d: 2 }, { l: 'Bezpečnost v krutu', s: 'k<sub>τ</sub>', v: r.kt, u: '–', d: 2 },
          { l: 'Amplituda ohybového napětí', s: 'σ<sub>a</sub>', v: r.sa, u: 'MPa' }, { l: 'Napětí v krutu', s: 'τ<sub>k</sub>', v: r.tau, u: 'MPa' },
          { l: 'Mez únavy vzorku', s: 'σ<sub>Co</sub>', v: sC, u: 'MPa' }, { l: 'Mez únavy součásti', s: 'σ<sub>Co</sub>*', v: r.sCx, u: 'MPa' }, { l: 'Součinitel velikosti', s: 'ε<sub>v</sub>', v: r.eps, u: '–', d: 3 }],
        checks: [{ l: 'Únavová bezpečnost (Gough–Pollard)', k: r.k, kmin: v.k }],
        formulas: [
          { t: 'Mez únavy součásti', f: 'σ<sub>Co</sub>* = σ<sub>Co</sub>·ε<sub>v</sub>·η<sub>p</sub>/β', s: `= ${n(sC)} · ${n(r.eps, 3)} · ${n(v.surf)} / ${n(v.beta)} = ${n(r.sCx)} MPa` },
          { t: 'Součinitel velikosti (d > 7,5 mm)', f: 'ε<sub>v</sub> = 1,24·d<sup>−0,107</sup>', s: `= ${n(r.eps, 3)}` },
          { t: 'Napětí', f: 'σ<sub>a</sub> = M<sub>o,a</sub>/W<sub>o</sub> ; τ<sub>k</sub> = M<sub>k</sub>/W<sub>k</sub>', s: `σ<sub>a</sub> = ${n(r.sa)} MPa ; τ<sub>k</sub> = ${n(r.tau)} MPa` },
          { t: 'Dílčí bezpečnosti', f: 'k<sub>σ</sub> = σ<sub>Co</sub>*/σ<sub>a</sub> ; k<sub>τ</sub> = ' + (v.mk === 'stat' ? 'τ<sub>K</sub>/τ<sub>k</sub>' : v.mk === 'alt' ? 'τ<sub>Co</sub>*/τ<sub>a</sub>' : '1/(τ<sub>a</sub>/τ<sub>Co</sub>* + τ<sub>m</sub>/τ<sub>Pt</sub>) (Goodman)'), s: `k<sub>σ</sub> = ${n(r.ks, 3)} ; k<sub>τ</sub> = ${n(r.kt, 3)}` },
          { t: 'Výsledná bezpečnost (Gough–Pollard)', f: 'k = k<sub>σ</sub>·k<sub>τ</sub>/√(k<sub>σ</sub>² + k<sub>τ</sub>²)', s: `= ${n(r.k, 3)}` },
        ],
        notes: [{ type: 'info', t: 'Orientační metodika; vrubové součinitele a součinitele velikosti pro konkrétní geometrii ověřte v literatuře (Peterson, FKM-Richtlinie). Mez únavy materiálu σ<sub>Co</sub> se bere z databáze materiálů.' }],
      };
    },
  });

  /* ============================ KRITICKÉ OTÁČKY HŘÍDELE ============================ */
  const MI = [1, 2, 3];
  SK.register({
    id: 'kriticke-otacky', cat: 'hridele', icon: 'shaft', norm: 'Dunkerleyova metoda',
    title: 'Kritické otáčky hřídele',
    sub: 'Ohybové kritické otáčky hřídele na dvou podporách s až třemi koly (Dunkerley, vlastní hmotnost hřídele), kontrola rezonance',
    keys: 'kriticke otacky hridel rezonance dunkerley ohybove kmitani vlastni frekvence',
    inputs: [
      { sec: 'Hřídel' },
      { id: 'L', label: 'Vzdálenost ložisek', sym: 'L', unit: 'mm', value: 600, pos: true },
      { id: 'd', label: 'Průměr hřídele', sym: 'd', unit: 'mm', value: 40, pos: true },
      SK.inMat('mat', 'Materiál', 'C45N'),
      { id: 'own', label: 'Zahrnout vlastní hmotnost hřídele', type: 'checkbox', value: true },
      { sec: 'Kola (soustředěné hmotnosti)' },
      { id: 'nm', label: 'Počet kol', type: 'select', value: 1, options: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] },
      ...MI.flatMap((i) => [
        { id: 'm' + i, label: 'Hmotnost kola ' + i, sym: 'm<sub>' + i + '</sub>', unit: 'kg', value: [20, 10, 5][i - 1], min: 0, show: (v) => v.nm >= i },
        { id: 'a' + i, label: 'Vzdálenost kola ' + i + ' od ložiska A', sym: 'a<sub>' + i + '</sub>', unit: 'mm', value: [300, 150, 450][i - 1], min: 0, show: (v) => v.nm >= i }]),
      { sec: 'Provoz' },
      { id: 'n', label: 'Provozní otáčky', sym: 'n', unit: 'min⁻¹', value: 1450, pos: true },
    ],
    compute(v) {
      const M = SK.mat(v.mat);
      const I = (PI * v.d ** 4) / 64, EI = M.E * I; // N·mm²
      let inv = 0;
      const parts = [];
      for (let i = 1; i <= v.nm; i++) {
        const a = v['a' + i], b = v.L - a;
        if (a < 0 || b < 0) throw new Error('Kolo ' + i + ' leží mimo ložiska.');
        const alpha = (a * a * b * b) / (3 * EI * v.L); // mm/N
        const w2 = 1 / (v['m' + i] * alpha * 1e-3); // (rad/s)² ; m[kg], α[mm/N] → m·α·1e-3 [s²]
        inv += 1 / w2;
        parts.push({ i, nkr: (30 / PI) * Math.sqrt(w2), alpha });
      }
      let nShaft = null;
      if (v.own) {
        const mL = ((PI * v.d * v.d) / 4) * M.rho * 1e-6; // kg/m
        const wS = (PI / (v.L / 1000)) ** 2 * Math.sqrt((EI * 1e-6) / mL); // rad/s
        nShaft = (30 / PI) * wS;
        inv += 1 / (wS * wS);
      }
      if (!inv) throw new Error('Zadejte alespoň jedno kolo nebo zahrňte hmotnost hřídele.');
      const nkr = (30 / PI) / Math.sqrt(inv);
      const ratio = v.n / nkr;
      const ok = ratio <= 0.7 || ratio >= 1.3;
      return {
        results: [{ l: 'Kritické otáčky (Dunkerley)', s: 'n<sub>kr</sub>', v: nkr, u: 'min⁻¹', main: true }, { l: 'Poměr n / n<sub>kr</sub>', v: ratio, u: '–', d: 3, main: true },
          ...parts.map((p) => ({ l: 'Kritické otáčky – jen kolo ' + p.i, s: 'n<sub>kr,' + p.i + '</sub>', v: p.nkr, u: 'min⁻¹' })),
          ...(nShaft ? [{ l: 'Kritické otáčky – samotný hřídel', s: 'n<sub>kr,h</sub>', v: nShaft, u: 'min⁻¹' }] : []),
          { l: 'Ohybová tuhost', s: 'E·I', v: EI / 1e6, u: 'N·m²' }],
        checks: [{ l: 'Odstup od rezonance (n ≤ 0,7·n<sub>kr</sub> nebo n ≥ 1,3·n<sub>kr</sub>)', pass: ok, text: `n/n<sub>kr</sub> = ${n(ratio, 3)}`, u: ok ? (ratio <= 0.7 ? ratio / 0.7 : 1.3 / ratio) : 1.5 }],
        formulas: [{ t: 'Poddajnost hřídele v místě kola (prostě uložený)', f: 'α<sub>i</sub> = a²·b²/(3·E·I·L)', s: parts.map((p) => `α<sub>${p.i}</sub> = ${n(p.alpha * 1000, 4)} µm/N`).join(' ; ') || '—' },
          { t: 'Dílčí kritická úhlová rychlost', f: 'ω<sub>i</sub>² = 1/(m<sub>i</sub>·α<sub>i</sub>) ; hřídel: ω<sub>h</sub> = (π/L)²·√(E·I/m′)' },
          { t: 'Dunkerleyova rovnice', f: '1/ω<sub>kr</sub>² = Σ 1/ω<sub>i</sub>²', s: `n<sub>kr</sub> = ${n(nkr)} min⁻¹` }],
        notes: [{ type: 'info', t: 'Dunkerleyova metoda dává dolní odhad první kritické rychlosti. Vliv poddajnosti ložisek a gyroskopický efekt nejsou uvažovány.' }],
        svg: (() => {
          const W = 560, H = 200, x0 = 60, x1 = 500, y = 100, sx = (x) => x0 + ((x1 - x0) * x) / v.L;
          let b = S.rect(x0, y - 6, x1 - x0, 12, 'pt pf') + S.pin(x0, y + 6) + S.roller(x1, y + 6) + S.line(x0 - 20, y, x1 + 20, y, 'cl');
          for (let i = 1; i <= v.nm; i++) { const X = sx(v['a' + i]), hh = 20 + Math.min(v['m' + i], 60); b += S.rect(X - 8, y - hh, 16, 2 * hh, 'pt sec') + S.text(X, y - hh - 6, 'm' + i + ' = ' + n(v['m' + i]) + ' kg', 'txs'); }
          b += S.dim(x0, y + 30, x1, y + 30, 'L = ' + n(v.L), -36);
          return S.svg(W, H, b);
        })(),
      };
    },
  });
})();
