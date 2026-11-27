/* D10 – Čelní ozubená kola s přímými a šikmými zuby */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const inv = (a) => Math.tan(a) - a;
  const invInv = (y) => { let a = 0.5; for (let i = 0; i < 40; i++) a -= (inv(a) - y) / (Math.tan(a) ** 2); return a; };
  const modList = (s) => (s === 'all' ? [...D.modules.I, ...D.modules.II].sort((a, b) => a - b) : D.modules[s]);
  const YFS = (zn, x) => 3.47 + 13.17 / zn - (27.9 * x) / zn + 0.092 * x * x;

  function calc(v, mn, b) {
    const z1 = v.z1, z2 = v.z2, be = SK.rad(v.beta), an = SK.rad(v.alpha);
    const M1 = SK.mat(v.mat1), M2 = SK.mat(v.mat2);
    const mt = mn / Math.cos(be), at = Math.atan(Math.tan(an) / Math.cos(be));
    const d1 = mt * z1, d2 = mt * z2, db1 = d1 * Math.cos(at), db2 = d2 * Math.cos(at);
    const I = !!v.int;
    if (I && z2 - z1 < 10) throw new Error('U vnitřního ozubení musí být z₂ − z₁ ≥ 10 (interference).');
    const a0 = I ? (d2 - d1) / 2 : (d1 + d2) / 2;
    const awt = I ? invInv(inv(at) + (2 * Math.tan(an) * (v.x2 - v.x1)) / (z2 - z1)) : invInv(inv(at) + (2 * Math.tan(an) * (v.x1 + v.x2)) / (z1 + z2));
    const aw = (a0 * Math.cos(at)) / Math.cos(awt);
    const da1 = d1 + 2 * mn * (1 + v.x1), da2 = I ? d2 - 2 * mn * (1 - v.x2) : d2 + 2 * mn * (1 + v.x2);
    const df1 = d1 - 2 * mn * (1.25 - v.x1), df2 = I ? d2 + 2 * mn * (1.25 + v.x2) : d2 - 2 * mn * (1.25 - v.x2);
    const bb = Math.atan(Math.tan(be) * Math.cos(at));
    const ea = I ? (Math.sqrt((da1 / 2) ** 2 - (db1 / 2) ** 2) - Math.sqrt((da2 / 2) ** 2 - (db2 / 2) ** 2) + aw * Math.sin(awt)) / (PI * mt * Math.cos(at))
      : (Math.sqrt((da1 / 2) ** 2 - (db1 / 2) ** 2) + Math.sqrt((da2 / 2) ** 2 - (db2 / 2) ** 2) - aw * Math.sin(awt)) / (PI * mt * Math.cos(at));
    /* míra přes zuby (normálová) */
    const Wk = (z, x) => { const zn = (z * inv(at)) / inv(an), k = Math.max(2, Math.round((zn * an) / PI + 0.5)); return { k, W: mn * Math.cos(an) * (PI * (k - 0.5) + z * inv(at)) + 2 * x * mn * Math.sin(an) }; };
    const W1 = Wk(z1, v.x1), W2 = I ? null : Wk(z2, v.x2);
    const eb = (b * Math.sin(be)) / (PI * mn);
    const u = z2 / z1;
    const T1 = (9549.3 * v.P) / v.n1; // N·m
    const vel = (PI * d1 * v.n1) / 60000;
    const Ft = (2000 * T1) / d1, Fr = Ft * Math.tan(awt), Fa = Ft * Math.tan(be), Fn = Ft / (Math.cos(an) * Math.cos(be));
    const Qv = 17 - v.q, Bq = 0.25 * (12 - Qv) ** (2 / 3), Aq = 50 + 56 * (1 - Bq);
    const KV = ((Aq + Math.sqrt(200 * vel)) / Aq) ** Bq, K = v.KA * KV;
    const zn1 = z1 / (Math.cos(bb) ** 2 * Math.cos(be)), zn2 = z2 / (Math.cos(bb) ** 2 * Math.cos(be));
    const ean = ea / Math.cos(bb) ** 2;
    const Ye = 0.25 + 0.75 / ean;
    const Yb = Math.max(1 - (Math.min(eb, 1) * v.beta) / 120, 0.75);
    const Y1 = YFS(zn1, v.x1), Y2 = YFS(zn2, v.x2);
    const sF1 = (Ft / (b * mn)) * Y1 * Ye * Yb * K, sF2 = (Ft / (b * mn)) * Y2 * Ye * Yb * K;
    const SF1 = (2 * M1.sFlim) / sF1, SF2 = (2 * M2.sFlim) / sF2;
    const ZE = Math.sqrt(1 / (PI * ((1 - M1.nu ** 2) / M1.E + (1 - M2.nu ** 2) / M2.E)));
    const ZH = Math.sqrt((2 * Math.cos(bb) * Math.cos(awt)) / (Math.cos(at) ** 2 * Math.sin(awt)));
    const Ze = eb >= 1 ? Math.sqrt(1 / ea) : Math.sqrt(((4 - ea) / 3) * (1 - eb) + eb / ea);
    const Zb = Math.sqrt(Math.cos(be));
    const sH = ZE * ZH * Ze * Zb * Math.sqrt((Ft / (b * d1)) * ((I ? u - 1 : u + 1) / u) * K);
    const sHlim = Math.min(M1.sHlim, M2.sHlim);
    const SH = sHlim / sH;
    const zmin = (2 * Math.cos(be) * (1 - v.x1)) / Math.sin(at) ** 2;
    const ok = SF1 >= v.SF && SF2 >= v.SF && SH >= v.SH;
    return { I, W1, W2, mn, b, mt, at, awt, d1, d2, db1, db2, a0, aw, da1, da2, df1, df2, bb, ea, eb, u, T1, vel, Ft, Fr, Fa, Fn, KV, K, zn1, zn2, Ye, Yb, Y1, Y2, sF1, sF2, SF1, SF2, ZE, ZH, Ze, Zb, sH, sHlim, SH, zmin, ok, M1, M2 };
  }

  SK.register({
    id: 'ozubeni', cat: 'prevody', icon: 'gear', norm: 'ISO 54, ISO 6336 (zjednodušeně)',
    title: 'Čelní ozubená kola',
    sub: 'Přímé i šikmé, vnější i vnitřní ozubení – geometrie, korekce, ε<sub>α</sub>, míra přes zuby W<sub>k</sub>, síly F<sub>t</sub>, F<sub>r</sub>, F<sub>a</sub>, pevnost paty zubu σ<sub>F</sub> a dotyku σ<sub>H</sub>',
    keys: 'ozubeni ozubene kolo modul zuby prevod cel ni sikme evolventa osova vzdalenost sila pata zubu iso 6336 iso 54',
    modes: [['check', 'Kontrola'], ['design', 'Návrh modulu']],
    inputs: [
      { sec: 'Ozubení' },
      { id: 'ser', label: 'Řada modulů (ISO 54)', type: 'select', options: [['I', 'Řada I (přednostní)'], ['II', 'Řada II'], ['all', 'Řada I + II']], value: 'I' },
      { id: 'm', label: 'Normálový modul', sym: 'm<sub>n</sub>', unit: 'mm', type: 'select', value: 3, options: (v) => modList(v.ser).map((x) => [x, n(x, 3)]), modes: ['check'] },
      { id: 'z1', label: 'Počet zubů pastorku', sym: 'z<sub>1</sub>', unit: '–', value: 19, int: true, min: 6 },
      { id: 'z2', label: 'Počet zubů kola', sym: 'z<sub>2</sub>', unit: '–', value: 62, int: true, min: 6 },
      { id: 'int', label: 'Kolo s vnitřním ozubením (planetové / korunové kolo)', type: 'checkbox', value: false },
      { id: 'beta', label: 'Úhel sklonu zubů', sym: 'β', unit: '°', value: 12, min: 0, max: 45 },
      { id: 'alpha', label: 'Úhel záběru (normálový)', sym: 'α<sub>n</sub>', unit: '°', value: 20, min: 10, max: 30 },
      { id: 'x1', label: 'Posunutí profilu pastorku', sym: 'x<sub>1</sub>', unit: '–', value: 0, any: true, min: -1, max: 1.5 },
      { id: 'x2', label: 'Posunutí profilu kola', sym: 'x<sub>2</sub>', unit: '–', value: 0, any: true, min: -1, max: 1.5 },
      { id: 'b', label: 'Šířka ozubení', sym: 'b', unit: 'mm', value: 45, pos: true, modes: ['check'] },
      { id: 'psi', label: 'Poměrná šířka b / m<sub>n</sub>', sym: 'ψ<sub>m</sub>', unit: '–', value: 12, pos: true, modes: ['design'], help: 'Běžně 8–15, přesná a tuhá uložení 15–25' },
      { sec: 'Zatížení' },
      { id: 'P', label: 'Přenášený výkon', sym: 'P', unit: 'kW', value: 11, pos: true },
      { id: 'n1', label: 'Otáčky pastorku', sym: 'n<sub>1</sub>', unit: 'min⁻¹', value: 1450, pos: true },
      { id: 'KA', label: 'Součinitel vnějších dynamických sil', sym: 'K<sub>A</sub>', type: 'select', value: 1.25,
        options: [[1, '1,00 – rovnoměrný chod'], [1.25, '1,25 – lehké rázy'], [1.5, '1,50 – střední rázy'], [1.75, '1,75 – silné rázy']] },
      { id: 'q', label: 'Stupeň přesnosti (ISO 1328)', type: 'select', value: 7,
        options: [[5, '5 – broušená, velmi přesná'], [6, '6 – broušená / ševingovaná'], [7, '7 – přesně frézovaná (běžné převodovky)'], [8, '8 – frézovaná'], [9, '9 – hrubší'], [10, '10 – nepřesná']] },
      { sec: 'Materiály a bezpečnost' },
      SK.inMat('mat1', 'Materiál pastorku', '42CrMo4'),
      SK.inMat('mat2', 'Materiál kola', 'C45QT'),
      { id: 'SF', label: 'Min. bezpečnost v ohybu', sym: 'S<sub>F,min</sub>', unit: '–', value: 1.5, pos: true },
      { id: 'SH', label: 'Min. bezpečnost v dotyku', sym: 'S<sub>H,min</sub>', unit: '–', value: 1.15, pos: true },
    ],
    compute(v) {
      const notes = [];
      let r, pick = null, table = null;
      if (v._mode === 'design') {
        const mods = modList(v.ser);
        const all = mods.map((m) => calc(v, m, Math.ceil(v.psi * m)));
        let idx = all.findIndex((x) => x.ok);
        if (idx < 0) { idx = all.length - 1; notes.push({ type: 'bad', t: 'Žádný modul z řady nevyhovuje – zvyšte šířku ozubení, počet zubů nebo zvolte pevnější materiál.' }); }
        r = all[idx];
        const T1 = r.T1 * 1000;
        const mreq = Math.cbrt((2 * T1 * r.Y1 * v.KA * 1.2 * Math.cos(SK.rad(v.beta))) / (v.psi * v.z1 * ((2 * r.M1.sFlim) / v.SF)));
        pick = { l: 'Navržený modul', v: 'm<sub>n</sub> = ' + n(r.mn, 3) + ' mm', s: `b = ${n(r.b)} mm ; odhad z ohybu paty m ≥ ${n(mreq, 2)} mm` };
        const part = all.slice(Math.max(0, idx - 2), idx + 3);
        table = { t: 'Porovnání modulů', head: ['m<sub>n</sub>', 'b', 'a<sub>w</sub>', 'S<sub>F1</sub>', 'S<sub>F2</sub>', 'S<sub>H</sub>', 'Stav'], rows: part.map((x) => [n(x.mn, 3), n(x.b), n(x.aw, 2), n(x.SF1, 2), n(x.SF2, 2), n(x.SH, 2), x.ok ? '✔' : '✘']), hl: part.indexOf(r) };
      } else r = calc(v, Number(v.m), v.b);
      const i = v.z2 / v.z1;
      if (v.z1 < r.zmin - 0.5) notes.push({ type: 'warn', t: `Pastorek z<sub>1</sub> = ${v.z1} je pod mezí podřezání z<sub>min</sub> ≈ ${n(r.zmin, 1)} – použijte kladné posunutí profilu x<sub>1</sub> ≈ ${n((r.zmin - v.z1) / r.zmin, 2)} nebo více zubů.` });
      if (r.ea < 1.1) notes.push({ type: 'bad', t: `Součinitel trvání záběru profilu ε<sub>α</sub> = ${n(r.ea, 3)} < 1,1 – nedostatečný záběr.` });
      if (v.x1 !== 0 || v.x2 !== 0) notes.push({ type: 'info', t: 'Ozubení s posunutím profilu: hlavové průměry nejsou kráceny o změnu hlavové vůle (orientační výpočet).' });
      notes.push({ type: 'info', t: 'Pevnostní kontrola je orientační dle zjednodušené metody ISO 6336 (K<sub>Fβ</sub> = K<sub>Hβ</sub> = K<sub>Fα</sub> = 1; K<sub>V</sub> ze vztahu AGMA 2001 dle stupně přesnosti).' });
      const fm = [
        { sec: 'Geometrie' },
        { t: 'Převodový poměr', f: 'i = z<sub>2</sub> / z<sub>1</sub>', s: `= ${v.z2} / ${v.z1} = ${n(i, 4)}` },
        { t: 'Čelní modul a úhel záběru', f: 'm<sub>t</sub> = m<sub>n</sub> / cos β ; α<sub>t</sub> = arctg(tg α<sub>n</sub> / cos β)', s: `m<sub>t</sub> = ${n(r.mt, 4)} mm ; α<sub>t</sub> = ${n(SK.deg(r.at), 4)}°` },
        { t: 'Roztečné průměry', f: 'd = m<sub>t</sub>·z', s: `d<sub>1</sub> = ${n(r.d1, 3)} mm ; d<sub>2</sub> = ${n(r.d2, 3)} mm` },
        { t: 'Hlavové průměry', f: 'd<sub>a</sub> = d + 2·m<sub>n</sub>·(1 + x)', s: `d<sub>a1</sub> = ${n(r.da1, 3)} mm ; d<sub>a2</sub> = ${n(r.da2, 3)} mm` },
        { t: 'Patní průměry', f: 'd<sub>f</sub> = d − 2·m<sub>n</sub>·(1,25 − x)', s: `d<sub>f1</sub> = ${n(r.df1, 3)} mm ; d<sub>f2</sub> = ${n(r.df2, 3)} mm` },
        { t: 'Základní průměry', f: 'd<sub>b</sub> = d·cos α<sub>t</sub>', s: `d<sub>b1</sub> = ${n(r.db1, 3)} mm ; d<sub>b2</sub> = ${n(r.db2, 3)} mm` },
        { t: 'Míra přes zuby', f: 'W<sub>k</sub> = m<sub>n</sub>·cos α<sub>n</sub>·[π(k − 0,5) + z·inv α<sub>t</sub>] + 2·x·m<sub>n</sub>·sin α<sub>n</sub>', s: `W<sub>k1</sub> = ${n(r.W1.W, 3)} mm (k = ${r.W1.k})` },
        { t: 'Osová vzdálenost', f: (r.I ? 'a = (d<sub>2</sub> − d<sub>1</sub>)/2 (vnitřní)' : 'a = (d<sub>1</sub> + d<sub>2</sub>)/2') + ' ; a<sub>w</sub> = a·cos α<sub>t</sub> / cos α<sub>wt</sub>', s: `a = ${n(r.a0, 3)} mm ; a<sub>w</sub> = ${n(r.aw, 3)} mm (α<sub>wt</sub> = ${n(SK.deg(r.awt), 4)}°)` },
        { t: 'Součinitel trvání záběru profilu', f: 'ε<sub>α</sub> = (√(r<sub>a1</sub>² − r<sub>b1</sub>²) + √(r<sub>a2</sub>² − r<sub>b2</sub>²) − a<sub>w</sub>·sin α<sub>wt</sub>) / (π·m<sub>t</sub>·cos α<sub>t</sub>)', s: `= ${n(r.ea, 3)}` },
        { t: 'Součinitel trvání záběru kroku', f: 'ε<sub>β</sub> = b·sin β / (π·m<sub>n</sub>)', s: `= ${n(r.eb, 3)} ; ε<sub>γ</sub> = ${n(r.ea + r.eb, 3)}` },
        { sec: 'Síly v ozubení' },
        { t: 'Krouticí moment na pastorku', f: 'M<sub>k1</sub> = 9549·P / n<sub>1</sub>', s: `= 9549 · ${n(v.P)} / ${n(v.n1)} = ${n(r.T1)} N·m` },
        { t: 'Obvodová síla', f: 'F<sub>t</sub> = 2·M<sub>k1</sub> / d<sub>1</sub>', s: `= 2 · ${n(r.T1 * 1000)} / ${n(r.d1, 3)} = ${n(r.Ft)} N` },
        { t: 'Radiální síla', f: 'F<sub>r</sub> = F<sub>t</sub>·tg α<sub>wt</sub>', s: `= ${n(r.Ft)} · tg ${n(SK.deg(r.awt), 3)}° = ${n(r.Fr)} N` },
        { t: 'Axiální síla', f: 'F<sub>a</sub> = F<sub>t</sub>·tg β', s: `= ${n(r.Ft)} · tg ${n(v.beta)}° = ${n(r.Fa)} N` },
        { t: 'Obvodová rychlost', f: 'v = π·d<sub>1</sub>·n<sub>1</sub> / 60 000', s: `= ${n(r.vel, 3)} m/s ; K<sub>V</sub> = ((A + √(200·v))/A)<sup>B</sup> = ${n(r.KV, 3)} (stupeň přesnosti ${v.q})` },
        { sec: 'Pevnost' },
        { t: 'Součinitel tvaru a koncentrace napětí (náhradní počet zubů z<sub>n</sub>)', f: 'Y<sub>FS</sub> = 3,47 + 13,17/z<sub>n</sub> − 27,9·x/z<sub>n</sub> + 0,092·x²', s: `z<sub>n1</sub> = ${n(r.zn1, 1)} → Y<sub>FS1</sub> = ${n(r.Y1, 3)} ; z<sub>n2</sub> = ${n(r.zn2, 1)} → Y<sub>FS2</sub> = ${n(r.Y2, 3)}` },
        { t: 'Součinitele záběru a sklonu', f: 'Y<sub>ε</sub> = 0,25 + 0,75/ε<sub>αn</sub> ; Y<sub>β</sub> = 1 − ε<sub>β</sub>·β/120°', s: `Y<sub>ε</sub> = ${n(r.Ye, 3)} ; Y<sub>β</sub> = ${n(r.Yb, 3)}` },
        { t: 'Napětí v patě zubu', f: 'σ<sub>F</sub> = F<sub>t</sub>/(b·m<sub>n</sub>)·Y<sub>FS</sub>·Y<sub>ε</sub>·Y<sub>β</sub>·K<sub>A</sub>·K<sub>V</sub>', s: `σ<sub>F1</sub> = ${n(r.sF1)} MPa ; σ<sub>F2</sub> = ${n(r.sF2)} MPa` },
        { t: 'Bezpečnost v ohybu', f: 'S<sub>F</sub> = σ<sub>Flim</sub>·Y<sub>ST</sub> / σ<sub>F</sub> (Y<sub>ST</sub> = 2)', s: `S<sub>F1</sub> = 2 · ${r.M1.sFlim} / ${n(r.sF1)} = ${n(r.SF1, 3)} ; S<sub>F2</sub> = ${n(r.SF2, 3)}` },
        { t: 'Napětí v dotyku (Hertz)', f: 'σ<sub>H</sub> = Z<sub>E</sub>·Z<sub>H</sub>·Z<sub>ε</sub>·Z<sub>β</sub>·√(F<sub>t</sub>/(b·d<sub>1</sub>)·(u+1)/u·K<sub>A</sub>·K<sub>V</sub>)', s: `Z<sub>E</sub> = ${n(r.ZE, 1)} √MPa, Z<sub>H</sub> = ${n(r.ZH, 3)}, Z<sub>ε</sub> = ${n(r.Ze, 3)}, Z<sub>β</sub> = ${n(r.Zb, 3)} → σ<sub>H</sub> = ${n(r.sH)} MPa` },
        { t: 'Bezpečnost v dotyku', f: 'S<sub>H</sub> = σ<sub>Hlim</sub> / σ<sub>H</sub>', s: `= ${n(r.sHlim)} / ${n(r.sH)} = ${n(r.SH, 3)}` },
      ];
      const res = [
        { l: 'Převodový poměr', s: 'i', v: i, u: '–', d: 4, main: true },
        { l: 'Osová vzdálenost', s: 'a<sub>w</sub>', v: r.aw, u: 'mm', d: 3, main: true },
        { l: 'Obvodová síla', s: 'F<sub>t</sub>', v: r.Ft, u: 'N', main: true },
        { l: 'Radiální síla', s: 'F<sub>r</sub>', v: r.Fr, u: 'N' },
        { l: 'Axiální síla', s: 'F<sub>a</sub>', v: r.Fa, u: 'N' },
        { l: 'Normálová síla', s: 'F<sub>n</sub>', v: r.Fn, u: 'N' },
        { l: 'Krouticí moment pastorku', s: 'M<sub>k1</sub>', v: r.T1, u: 'N·m' },
        { l: 'Krouticí moment kola (η = 1)', s: 'M<sub>k2</sub>', v: r.T1 * i, u: 'N·m' },
        { l: 'Otáčky kola', s: 'n<sub>2</sub>', v: v.n1 / i, u: 'min⁻¹' },
        { l: 'Obvodová rychlost', s: 'v', v: r.vel, u: 'm/s' },
        { l: 'Trvání záběru', s: 'ε<sub>γ</sub>', v: r.ea + r.eb, u: '–', d: 3 },
        { l: 'Šířka ozubení', s: 'b', v: r.b, u: 'mm' },
      ];
      const T = {
        t: 'Rozměry kol [mm]', head: ['Veličina', 'Pastorek 1', 'Kolo 2'],
        rows: [
          ['Počet zubů z', v.z1, v.z2], ['Roztečný průměr d', n(r.d1, 3), n(r.d2, 3)], ['Hlavový průměr d<sub>a</sub>', n(r.da1, 3), n(r.da2, 3)],
          ['Patní průměr d<sub>f</sub>', n(r.df1, 3), n(r.df2, 3)], ['Základní průměr d<sub>b</sub>', n(r.db1, 3), n(r.db2, 3)],
          ['Posunutí profilu x', n(v.x1, 3), n(v.x2, 3)], ['Míra přes zuby W<sub>k</sub> (k zubů)', n(r.W1.W, 3) + ' (k = ' + r.W1.k + ')', r.W2 ? n(r.W2.W, 3) + ' (k = ' + r.W2.k + ')' : '— (vnitřní: měřit přes válečky)'], ['Napětí v patě σ<sub>F</sub> [MPa]', n(r.sF1), n(r.sF2)], ['Bezpečnost S<sub>F</sub>', n(r.SF1, 2), n(r.SF2, 2)],
        ],
      };
      return {
        pick, results: res, formulas: fm, notes, tables: table ? [T, table] : [T],
        checks: [
          { l: 'Ohyb paty zubu – pastorek', k: r.SF1, kmin: v.SF, text: `σ<sub>F1</sub> = ${n(r.sF1)} MPa` },
          { l: 'Ohyb paty zubu – kolo', k: r.SF2, kmin: v.SF, text: `σ<sub>F2</sub> = ${n(r.sF2)} MPa` },
          { l: 'Dotyk boků zubů (pitting)', k: r.SH, kmin: v.SH, text: `σ<sub>H</sub> = ${n(r.sH)} MPa` },
        ],
        svg: sketch(v, r),
      };
    },
  });

  function gearPts(z, mn, mt, at, an, x, cx, cy, sc, rot) {
    const r = (mt * z) / 2, rb = r * Math.cos(at), ra = r + mn * (1 + x), rf = r - mn * (1.25 - x);
    const st = mt * (PI / 2) + 2 * x * mn * Math.tan(an);
    const psi = st / (2 * r), ia = inv(at);
    const r0 = Math.max(rb, rf);
    const eta = (rr) => { const a = Math.acos(Math.min(1, rb / rr)); return Math.max(psi + ia - inv(a), 0.0005); };
    const N = 7, pts = [];
    const P = (rr, a) => [cx + rr * sc * Math.cos(a), cy + rr * sc * Math.sin(a)];
    for (let k = 0; k < z; k++) {
      const th = rot + (k * 2 * PI) / z;
      pts.push(P(rf, th - PI / z));
      pts.push(P(rf, th - eta(r0)));
      for (let i = 0; i <= N; i++) { const rr = r0 + ((ra - r0) * i) / N; pts.push(P(rr, th - eta(rr))); }
      for (let i = N; i >= 0; i--) { const rr = r0 + ((ra - r0) * i) / N; pts.push(P(rr, th + eta(rr))); }
      pts.push(P(rf, th + eta(r0)));
    }
    return pts;
  }

  function sketch(v, r) {
    if (r.I) {
      const W = 640, H = 380, an = SK.rad(v.alpha), sc = (H - 50) / (r.df2 + 8 * r.mn), cx = 320, cy = H / 2;
      const Ro = (r.df2 / 2 + 3 * r.mn) * sc;
      let b = `<path class="gear2" fill-rule="evenodd" d="M${cx - Ro},${cy} a${Ro},${Ro} 0 1,0 ${2 * Ro},0 a${Ro},${Ro} 0 1,0 ${-2 * Ro},0 M${cx - (r.da2 / 2) * sc},${cy} a${(r.da2 / 2) * sc},${(r.da2 / 2) * sc} 0 1,0 ${r.da2 * sc},0 a${(r.da2 / 2) * sc},${(r.da2 / 2) * sc} 0 1,0 ${-r.da2 * sc},0z"/>`;
      for (let k = 0; k < v.z2; k++) { const a = (k * 2 * PI) / v.z2; b += S.line(cx + (r.da2 / 2) * sc * Math.cos(a), cy + (r.da2 / 2) * sc * Math.sin(a), cx + (r.df2 / 2) * sc * Math.cos(a), cy + (r.df2 / 2) * sc * Math.sin(a), 'pt thin'); }
      b += S.circ(cx, cy, (r.d2 / 2) * sc, 'cl');
      const p1x = cx + r.aw * sc;
      b += S.poly(gearPts(v.z1, r.mn, r.mt, r.at, an, v.x1, p1x, cy, sc, 0), 'gear1') + S.circ(p1x, cy, (r.d1 / 2) * sc, 'cl');
      b += S.line(cx - Ro - 10, cy, cx + Ro + 10, cy, 'cl') + S.dim(cx, cy, p1x, cy, 'a = ' + n(r.aw, 2), -(r.d1 / 2) * sc - 16);
      b += S.text(cx, 20, 'vnitřní ozubení z₂ = ' + v.z2 + ', pastorek z₁ = ' + v.z1, 'txs');
      return S.svg(W, H, b);
    }
    const W = 640, H = 360;
    const span = r.da1 / 2 + r.aw + r.da2 / 2;
    const sc = Math.min((W - 60) / span, (H - 70) / Math.max(r.da1, r.da2));
    const c1x = 30 + (r.da1 / 2) * sc, cy = H / 2 + 6, c2x = c1x + r.aw * sc;
    const an = SK.rad(v.alpha);
    let b = '';
    b += S.poly(gearPts(v.z1, r.mn, r.mt, r.at, an, v.x1, c1x, cy, sc, 0), 'gear1');
    b += S.poly(gearPts(v.z2, r.mn, r.mt, r.at, an, v.x2, c2x, cy, sc, PI + PI / v.z2), 'gear2');
    b += S.circ(c1x, cy, (r.d1 / 2) * sc, 'cl') + S.circ(c2x, cy, (r.d2 / 2) * sc, 'cl');
    b += S.circ(c1x, cy, Math.max(3, (r.d1 / 2) * sc * 0.18), 'pt bgf') + S.circ(c2x, cy, Math.max(3, (r.d2 / 2) * sc * 0.12), 'pt bgf');
    b += S.line(c1x - 14, cy, c2x + 14, cy, 'cl');
    b += S.line(c1x, cy - (r.da1 / 2) * sc - 8, c1x, cy + (r.da1 / 2) * sc + 8, 'cl') + S.line(c2x, cy - (r.da2 / 2) * sc - 8, c2x, cy + (r.da2 / 2) * sc + 8, 'cl');
    // přímka záběru
    const px = c1x + (r.aw * sc * r.d1) / (r.d1 + r.d2);
    const L = 70, aw = r.awt;
    b += S.line(px - L * Math.sin(aw), cy - L * Math.cos(aw), px + L * Math.sin(aw), cy + L * Math.cos(aw), 'mk');
    b += S.arrow(px, cy, px, cy - 58, 'fc', 10) + S.text(px + 6, cy - 46, 'F<tspan baseline-shift="sub" font-size="70%">t</tspan>', 'txf', 'start');
    b += S.arrow(px, cy, px - 40, cy, 'fc', 10) + S.text(px - 34, cy + 16, 'F<tspan baseline-shift="sub" font-size="70%">r</tspan>', 'txf', 'end');
    b += S.dim(c1x, cy, c2x, cy, 'aw = ' + n(r.aw, 2) + ' mm', -((Math.max(r.da1, r.da2) / 2) * sc + 18));
    b += S.text(c1x, 22, 'z₁ = ' + v.z1 + ' ; d₁ = ' + n(r.d1, 2), 'txs') + S.text(c2x, 22, 'z₂ = ' + v.z2 + ' ; d₂ = ' + n(r.d2, 2), 'txs');
    return S.svg(W, H + 20, b);
  }
})();
