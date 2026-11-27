/* D – Další pružiny: zkrutné (EN 13906-3), talířové (DIN 2093 / EN 16983), spirálové a listové */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const wireMat = (key) => D.springMat.find((m) => m.key === key) || D.springMat[0];
  const matOpt = D.springMat.map((m) => [m.key, m.name]);

  /* =========================== ZKRUTNÁ PRUŽINA =========================== */
  SK.register({
    id: 'pruzina-zkrutna', cat: 'pruziny', icon: 'torsionspring', norm: 'EN 13906-3',
    title: 'Zkrutné (torzní) pružiny',
    sub: 'Úhel natočení φ, tuhost v krutu (vč. vlivu ramen), ohybové napětí s korekcí zakřivení, zmenšení vnitřního průměru při navíjení; návrh drátu',
    keys: 'zkrutna pruzina torzni pruzina uhel natoceni tuhost ramena ohybove napeti en 13906-3',
    modes: [['check', 'Kontrola'], ['design', 'Návrh pružiny']],
    inputs: [
      { sec: 'Pružina' },
      { id: 'mat', label: 'Materiál drátu', type: 'select', value: 'DH', options: matOpt },
      { id: 'd', label: 'Průměr drátu', sym: 'd', unit: 'mm', value: 3, pos: true, show: (v) => v._mode === 'check' },
      { id: 'Dm', label: 'Střední průměr vinutí', sym: 'D', unit: 'mm', value: 24, pos: true },
      { id: 'nA', label: 'Počet činných závitů', sym: 'n', unit: '–', value: 6.25, pos: true, show: (v) => v._mode === 'check' },
      { id: 'l1', label: 'Délka ramene 1', sym: 'l<sub>1</sub>', unit: 'mm', value: 30, min: 0 },
      { id: 'l2', label: 'Délka ramene 2', sym: 'l<sub>2</sub>', unit: 'mm', value: 30, min: 0 },
      { sec: 'Zatížení' },
      { id: 'M2', label: 'Max. pracovní moment', sym: 'M<sub>2</sub>', unit: 'N·mm', value: 3000, pos: true },
      { id: 'M1', label: 'Moment v předpjaté poloze', sym: 'M<sub>1</sub>', unit: 'N·mm', value: 1000, min: 0 },
      { id: 'dphi', label: 'Pracovní úhel (návrh)', sym: 'Δφ', unit: '°', value: 60, pos: true, show: (v) => v._mode === 'design' },
      { id: 'Dd', label: 'Průměr trnu (vedení)', sym: 'D<sub>d</sub>', unit: 'mm', value: 18, min: 0 },
    ],
    compute(v) {
      const M = wireMat(v.mat);
      const E = M.E;
      let d = v.d, nA = v.nA, pick = null;
      if (v._mode === 'design') {
        d = D.stdWire.find((x) => { const w = v.Dm / x; if (w > 20 || w < 4) return false; const q = (w + 0.07) / (w - 0.75); return (32 * v.M2 * q) / (PI * x ** 3) <= 0.7 * SK.interp(x, M.d, M.Rm); });
        if (!d) throw new Error('Pro zadaný průměr vinutí nelze navrhnout drát – změňte D.');
        const kreq = (v.M2 - v.M1) / SK.rad(v.dphi);
        nA = Math.max(2, Math.round(((E * d ** 4) / (64 * v.Dm * kreq) - (v.l1 + v.l2) / (3 * PI * v.Dm)) * 4) / 4);
        pick = { l: 'Navržená pružina', v: `d = ${n(d)} ; D = ${n(v.Dm)} ; n = ${n(nA)}`, s: 'požadovaná tuhost ' + n(kreq, 3) + ' N·mm/rad' };
      }
      const w = v.Dm / d, q = (w + 0.07) / (w - 0.75);
      const ne = nA + (v.l1 + v.l2) / (3 * PI * v.Dm);
      const k = (E * d ** 4) / (64 * v.Dm * ne); // N·mm/rad
      const phi1 = v.M1 / k, phi2 = v.M2 / k;
      const Rm = SK.interp(d, M.d, M.Rm), sz = 0.7 * Rm;
      const s2 = (32 * v.M2 * q) / (PI * d ** 3);
      const Di2 = (v.Dm * nA) / (nA + phi2 / (2 * PI)) - d;
      const Lk = (nA + 1.5) * d;
      return {
        pick,
        results: [{ l: 'Tuhost v krutu', s: 'k<sub>φ</sub>', v: k * SK.rad(1), u: 'N·mm/°', d: 3, main: true }, { l: 'Úhel při M₂', s: 'φ<sub>2</sub>', v: SK.deg(phi2), u: '°', d: 1, main: true }, { l: 'Ohybové napětí při M₂', s: 'σ<sub>2</sub>', v: s2, u: 'MPa', main: true },
          { l: 'Úhel při M₁', s: 'φ<sub>1</sub>', v: SK.deg(phi1), u: '°', d: 1 }, { l: 'Pracovní úhel', s: 'Δφ', v: SK.deg(phi2 - phi1), u: '°', d: 1 }, { l: 'Korekční součinitel', s: 'q', v: q, u: '–', d: 3 },
          { l: 'Dovolené napětí (0,7·R<sub>m</sub>)', s: 'σ<sub>zul</sub>', v: sz, u: 'MPa' }, { l: 'Vnitřní průměr při M₂', s: 'D<sub>i2</sub>', v: Di2, u: 'mm', d: 2 }, { l: 'Délka tělesa', s: 'L<sub>K</sub>', v: Lk, u: 'mm', d: 1 }, { l: 'Činné závity vč. ramen', s: 'n<sub>ef</sub>', v: ne, u: '–', d: 2 }],
        checks: [{ l: 'Ohybové napětí σ<sub>2</sub> ≤ 0,7·R<sub>m</sub>', actual: s2, allow: sz, unit: 'MPa' },
          ...(v.Dd > 0 ? [{ l: 'Vůle na trnu při M₂ (D<sub>i2</sub> ≥ 1,1·D<sub>d</sub>)', pass: Di2 >= 1.1 * v.Dd, text: `${n(Di2, 2)} ≥ ${n(1.1 * v.Dd, 2)} mm`, u: (1.1 * v.Dd) / Di2 }] : [])],
        formulas: [{ t: 'Činné závity včetně vlivu ramen', f: 'n<sub>ef</sub> = n + (l₁ + l₂)/(3·π·D)', s: `= ${n(ne, 3)}` },
          { t: 'Tuhost v krutu', f: 'k<sub>φ</sub> = E·d⁴/(64·D·n<sub>ef</sub>) [N·mm/rad]', s: `= ${n(k)} N·mm/rad = ${n(k * SK.rad(1), 3)} N·mm/°` },
          { t: 'Ohybové napětí s korekcí zakřivení', f: 'σ = 32·M·q/(π·d³) ; q = (w + 0,07)/(w − 0,75)', s: `= ${n(s2)} MPa` },
          { t: 'Vnitřní průměr po navinutí', f: 'D<sub>i2</sub> = D·n/(n + φ/2π) − d', s: `= ${n(Di2, 2)} mm` }],
        notes: [{ type: 'info', t: 'Pružinu zatěžujte ve směru navíjení (zmenšování průměru). Trn volte cca o 10 % menší, než je vnitřní průměr při plném zatížení.' }],
        svg: (() => {
          const W = 460, H = 240, cx = 160, cy = 120, R = 60;
          let b = '';
          for (let i = 0; i < 5; i++) b += S.circ(cx, cy, R - i * 1.5, 'pt thin');
          b += S.line(cx - R, cy, cx - R - 90, cy + 40, 'pt thick') + S.line(cx + R * Math.cos(-0.6), cy + R * Math.sin(-0.6), cx + 160, cy - 80, 'pt thick');
          b += S.arc(cx, cy, R + 30, -40, 20, 'mo') + S.text(cx + R + 40, cy, 'M, φ', 'txm', 'start') + S.circ(cx, cy, (v.Dd / v.Dm) * R, 'pt sec');
          b += S.text(330, 200, 'D = ' + n(v.Dm) + ' ; d = ' + n(d), 'tx');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== TALÍŘOVÁ PRUŽINA =========================== */
  const DISCS = {
    A: [[8, 4.2, 0.4, 0.2], [10, 5.2, 0.5, 0.25], [12.5, 6.2, 0.7, 0.3], [16, 8.2, 0.9, 0.35], [20, 10.2, 1.1, 0.45], [25, 12.2, 1.5, 0.55], [31.5, 16.3, 1.75, 0.7], [40, 20.4, 2.25, 0.9], [50, 25.4, 3, 1.1], [63, 31, 3.5, 1.4], [80, 41, 5, 1.7], [100, 51, 6, 2.2], [125, 64, 8, 2.6], [160, 82, 10, 3.5]],
    B: [[8, 4.2, 0.3, 0.25], [10, 5.2, 0.4, 0.3], [12.5, 6.2, 0.5, 0.35], [16, 8.2, 0.6, 0.45], [20, 10.2, 0.8, 0.55], [25, 12.2, 0.9, 0.7], [31.5, 16.3, 1.25, 0.9], [40, 20.4, 1.5, 1.15], [50, 25.4, 2, 1.4], [63, 31, 2.5, 1.75], [80, 41, 3, 2.3], [100, 51, 3.5, 2.8], [125, 64, 5, 3.5], [160, 82, 6, 4.5]],
    C: [[8, 4.2, 0.2, 0.25], [10, 5.2, 0.25, 0.3], [12.5, 6.2, 0.35, 0.45], [16, 8.2, 0.4, 0.5], [20, 10.2, 0.5, 0.65], [25, 12.2, 0.7, 0.9], [31.5, 16.3, 0.8, 1.05], [40, 20.4, 1, 1.3], [50, 25.4, 1.25, 1.6], [63, 31, 1.8, 2.35], [80, 41, 2.25, 2.95], [100, 51, 2.7, 3.5], [125, 64, 3.5, 4.5], [160, 82, 4.3, 5.6]],
  };
  const discName = (r) => `${String(r[0]).replace('.', ',')} × ${String(r[1]).replace('.', ',')} × ${String(r[2]).replace('.', ',')}`;
  function disc(De, Di, t, h0, E, mu) {
    const dl = De / Di, ln = Math.log(dl);
    const K1 = (1 / PI) * ((dl - 1) / dl) ** 2 / ((dl + 1) / (dl - 1) - 2 / ln);
    const K2 = (6 / PI) * ((dl - 1) / ln - 1) / ln, K3 = (3 / PI) * (dl - 1) / ln;
    const c = (4 * E) / (1 - mu * mu), A = (c * t ** 4) / (K1 * De * De), B = (c * t * t) / (K1 * De * De);
    const F = (s) => A * (s / t) * ((h0 / t - s / t) * (h0 / t - s / (2 * t)) + 1);
    const sOM = (s) => -B * (s / t) * (3 / PI);
    const sI = (s) => -B * (s / t) * (K2 * (h0 / t - s / (2 * t)) + K3);
    const sII = (s) => -B * (s / t) * (K2 * (h0 / t - s / (2 * t)) - K3);
    const sIII = (s) => -B * (1 / dl) * (s / t) * ((K2 - 2 * K3) * (h0 / t - s / (2 * t)) - K3);
    return { dl, K1, K2, K3, F, sOM, sI, sII, sIII, Fc: F(h0) };
  }
  SK.register({
    id: 'pruzina-talirova', cat: 'pruziny', icon: 'disc', norm: 'DIN 2093 / EN 16983, DIN 2092',
    title: 'Talířové pružiny a jejich sady',
    sub: 'Jednotlivá pružina (Almen–László): síla, napětí σ_OM, σ_I…σ_III; skládání do sad paralelně a sériově – výsledná charakteristika síla/zdvih',
    keys: 'talirova pruzina din 2093 almen laszlo sada paralelne seriove charakteristika belleville',
    inputs: [
      { sec: 'Pružina' },
      { id: 'ser', label: 'Řada DIN 2093', type: 'select', value: 'B', options: [['A', 'Řada A (D/t ≈ 18, h₀/t ≈ 0,4)'], ['B', 'Řada B (D/t ≈ 28, h₀/t ≈ 0,75)'], ['C', 'Řada C (D/t ≈ 40, h₀/t ≈ 1,3)'], ['user', 'Vlastní rozměry']] },
      { id: 'sz', label: 'Velikost D_e × D_i × t', type: 'select', value: '40 × 20,4 × 1,5', show: (v) => v.ser !== 'user', options: (v) => (DISCS[v.ser] || DISCS.B).map((r) => [discName(r), discName(r) + ' (h₀ = ' + String(r[3]).replace('.', ',') + ')']) },
      { id: 'De', label: 'Vnější průměr', sym: 'D<sub>e</sub>', unit: 'mm', value: 40, pos: true, show: (v) => v.ser === 'user' },
      { id: 'Di', label: 'Vnitřní průměr', sym: 'D<sub>i</sub>', unit: 'mm', value: 20.4, pos: true, show: (v) => v.ser === 'user' },
      { id: 't', label: 'Tloušťka', sym: 't', unit: 'mm', value: 1.5, pos: true, show: (v) => v.ser === 'user' },
      { id: 'h0', label: 'Výška kužele (volná)', sym: 'h<sub>0</sub>', unit: 'mm', value: 1.15, pos: true, show: (v) => v.ser === 'user' },
      { sec: 'Sada a stlačení' },
      { id: 'np', label: 'Pružin paralelně v jedné skupině', sym: 'n<sub>p</sub>', unit: '–', value: 1, pos: true, int: true },
      { id: 'ns', label: 'Skupin sériově (střídavě)', sym: 'n<sub>s</sub>', unit: '–', value: 4, pos: true, int: true },
      { id: 'sr', label: 'Stlačení jedné pružiny (podíl h₀)', sym: 's/h<sub>0</sub>', unit: '–', value: 0.6, pos: true, max: 1 },
      { id: 'E', label: 'Modul pružnosti', sym: 'E', unit: 'MPa', value: 206000, pos: true },
      { id: 'fric', label: 'Tření mezi paralelními pružinami', sym: 'f<sub>M</sub>', unit: '–', value: 0.03, min: 0 },
    ],
    compute(v) {
      let De, Di, t, h0;
      if (v.ser === 'user') { De = v.De; Di = v.Di; t = v.t; h0 = v.h0; }
      else { const r = (DISCS[v.ser] || DISCS.B).find((x) => discName(x) === v.sz) || DISCS.B[7]; [De, Di, t, h0] = r; }
      if (!(De > Di)) throw new Error('Vnější průměr musí být větší než vnitřní.');
      const ds = disc(De, Di, t, h0, v.E, 0.3);
      const s = v.sr * h0;
      const F1 = ds.F(s), Fp = F1 * v.np * (1 + v.fric * (v.np - 1));
      const xs = [], ys = [], ysS = [];
      for (let i = 0; i <= 40; i++) { const si = (h0 * i) / 40; xs.push(si * v.ns); ys.push(ds.F(si) * v.np); }
      const L0 = v.ns * (v.np * t + h0) + 0, Ls = L0 - v.ns * s;
      const sOM = ds.sOM(s), sI = ds.sI(s), sII = ds.sII(s), sIII = ds.sIII(s);
      const kst = (ds.F(s * 1.01) - ds.F(s * 0.99)) / (0.02 * s);
      void ysS;
      return {
        results: [{ l: 'Síla jedné pružiny', s: 'F', v: F1, u: 'N', main: true }, { l: 'Síla sady', s: 'F<sub>sada</sub>', v: Fp, u: 'N', main: true }, { l: 'Zdvih sady', s: 's<sub>sada</sub>', v: s * v.ns, u: 'mm', d: 3, main: true },
          { l: 'Síla na doraz (s = h₀)', s: 'F<sub>c</sub>', v: ds.Fc, u: 'N' }, { l: 'Tuhost (lokální, 1 pružina)', s: 'k', v: kst, u: 'N/mm' }, { l: 'Napětí σ<sub>OM</sub>', v: sOM, u: 'MPa' },
          { l: 'Napětí σ<sub>I</sub> (horní vnitřní hrana)', v: sI, u: 'MPa' }, { l: 'Napětí σ<sub>II</sub> (dolní vnitřní hrana)', v: sII, u: 'MPa' }, { l: 'Napětí σ<sub>III</sub> (dolní vnější hrana)', v: sIII, u: 'MPa' },
          { l: 'Volná délka sady', s: 'L<sub>0</sub>', v: L0, u: 'mm', d: 2 }, { l: 'Délka sady ve stlačení', s: 'L', v: Ls, u: 'mm', d: 2 }, { l: 'Rozměry', t: `${n(De)} × ${n(Di)} × ${n(t)}`, u: 'mm' }, { l: 'Výška kužele (volná)', s: 'h<sub>0</sub>', v: h0, u: 'mm', d: 2 }],
        checks: [{ l: 'Statické napětí ‖σ<sub>OM</sub>‖ ≤ 1600 MPa (51CrV4)', actual: Math.abs(sOM), allow: 1600, unit: 'MPa' }, { l: 'Stlačení s ≤ 0,75·h₀ (doporučení DIN 2093)', actual: v.sr, allow: 0.75, unit: '·h₀' }],
        formulas: [{ t: 'Součinitele (Almen–László)', f: 'δ = D<sub>e</sub>/D<sub>i</sub> ; K<sub>1</sub>, K<sub>2</sub>, K<sub>3</sub>', s: `δ = ${n(ds.dl, 3)} ; K₁ = ${n(ds.K1, 4)} ; K₂ = ${n(ds.K2, 4)} ; K₃ = ${n(ds.K3, 4)}` },
          { t: 'Síla pružiny', f: 'F = 4E/(1−μ²) · t⁴/(K₁·D<sub>e</sub>²) · (s/t)·[(h₀/t − s/t)(h₀/t − s/2t) + 1]', s: `= ${n(F1)} N` },
          { t: 'Napětí na vnitřní horní hraně', f: 'σ<sub>I</sub> = −4E/(1−μ²) · t²/(K₁D<sub>e</sub>²) · (s/t)·[K₂(h₀/t − s/2t) + K₃]', s: `= ${n(sI)} MPa` },
          { t: 'Sada', f: 'F<sub>sada</sub> = n<sub>p</sub>·F·(1 ± f<sub>M</sub>(n<sub>p</sub> − 1)) ; s<sub>sada</sub> = n<sub>s</sub>·s', s: `= ${n(Fp)} N ; ${n(s * v.ns, 3)} mm` }],
        notes: [{ type: 'info', t: 'Pro dynamické zatížení kontrolujte σ<sub>II</sub> a σ<sub>III</sub> v Goodmanově diagramu dle DIN 2093; doporučené předpětí s₁ ≥ 0,15–0,2·h₀. Sady vést na trnu s vůlí.' }],
        svgs: [{ t: 'Charakteristika sady F – s', svg: S.chart({ w: 600, h: 230, xmin: 0, xmax: xs[xs.length - 1], ymin: 0, xl: 's [mm]', yl: 'F [N]', series: [{ x: xs, y: ys, cls: 'c1', label: 'sada ' + v.np + '× par., ' + v.ns + '× sér.' }], pts: [{ x: s * v.ns, y: F1 * v.np, t: n(F1 * v.np, 0) + ' N' }] }) },
          { t: 'Řez sadou', svg: (() => { const W = 460, H = 200, sc = 120 / De; let b = ''; for (let g = 0; g < Math.min(v.ns, 8); g++) for (let p = 0; p < Math.min(v.np, 3); p++) { const y0 = 40 + g * (h0 + v.np * t) * sc * 2.5 + p * t * sc * 2.5, up = g % 2 === 0; const ya = up ? y0 : y0 + h0 * sc * 2.5, yb = up ? y0 + h0 * sc * 2.5 : y0; b += S.poly([[230 - (De * sc) / 2, yb], [230 - (Di * sc) / 2, ya], [230 - (Di * sc) / 2, ya + t * sc * 2.5], [230 - (De * sc) / 2, yb + t * sc * 2.5]], 'pt sec') + S.poly([[230 + (De * sc) / 2, yb], [230 + (Di * sc) / 2, ya], [230 + (Di * sc) / 2, ya + t * sc * 2.5], [230 + (De * sc) / 2, yb + t * sc * 2.5]], 'pt sec'); } b += S.line(230, 20, 230, H - 10, 'cl'); return S.svg(W, H, b); })() }],
      };
    },
  });

  /* =========================== SPIRÁLOVÁ A LISTOVÁ PRUŽINA =========================== */
  SK.register({
    id: 'pruzina-listova', cat: 'pruziny', icon: 'leaf', norm: '',
    title: 'Spirálové a listové pružiny',
    sub: 'Plochá spirálová pružina (moment, počet otáček, ohybové napětí); jednolistová (obdélník / trojúhelník) a vrstvená půleliptická listová pružina',
    keys: 'spiralova pruzina plocha hodinova listova pruzina pul elipticka vrstvena list ohybove napeti pruhyb',
    modes: [['spiral', 'Spirálová'], ['leaf', 'Jednolistová'], ['semi', 'Vrstvená půleliptická']],
    inputs: [
      { sec: 'Pásek / list' },
      { id: 'b', label: 'Šířka pásku / listu', sym: 'b', unit: 'mm', value: 10, pos: true },
      { id: 't', label: 'Tloušťka', sym: 't', unit: 'mm', value: 0.5, pos: true },
      { id: 'Ls', label: 'Činná délka pásku', sym: 'L', unit: 'mm', value: 1500, pos: true, modes: ['spiral'] },
      { id: 'turns', label: 'Počet otáček (navinutí)', sym: 'n<sub>ot</sub>', unit: '–', value: 4, pos: true, modes: ['spiral'] },
      { id: 'L', label: 'Délka ramene / rozpětí', sym: 'L', unit: 'mm', value: 300, pos: true, modes: ['leaf', 'semi'] },
      { id: 'shape', label: 'Tvar listu', type: 'select', value: 'rect', modes: ['leaf'], options: [['rect', 'obdélníkový (konst. šířka)'], ['tri', 'trojúhelníkový (pevnost stejného odporu)']] },
      { id: 'nl', label: 'Počet listů', sym: 'n', unit: '–', value: 6, pos: true, int: true, modes: ['semi'] },
      { id: 'F', label: 'Síla (u vrstvené uprostřed)', sym: 'F', unit: 'N', value: 200, pos: true, modes: ['leaf', 'semi'] },
      { id: 'mat', label: 'Materiál', type: 'select', value: '51CrV4', options: () => SK.matOptions((m) => m.cat === 'Pružinová ocel' || m.cat === 'Korozivzdorná ocel' || m.cat === 'Ocel k zušlechťování') },
      { id: 'kz', label: 'Dovolené napětí / R<sub>m</sub>', sym: 'σ<sub>D</sub>/R<sub>m</sub>', unit: '–', value: 0.7, pos: true, max: 1 },
    ],
    compute(v) {
      const M = SK.mat(v.mat), E = M.E, sz = v.kz * M.Rm;
      if (v._mode === 'spiral') {
        const phi = 2 * PI * v.turns;
        const Mt = (E * v.b * v.t ** 3 * phi) / (12 * v.Ls), sig = (6 * Mt) / (v.b * v.t * v.t), kphi = Mt / phi;
        const turnsMax = (sz * v.b * v.t * v.t / 6) * 12 * v.Ls / (E * v.b * v.t ** 3) / (2 * PI);
        return {
          results: [{ l: 'Moment při navinutí', s: 'M', v: Mt, u: 'N·mm', main: true }, { l: 'Ohybové napětí', s: 'σ', v: sig, u: 'MPa', main: true }, { l: 'Tuhost', s: 'k<sub>φ</sub>', v: kphi, u: 'N·mm/rad' },
            { l: 'Max. počet otáček (σ = σ<sub>D</sub>)', s: 'n<sub>max</sub>', v: turnsMax, u: 'ot', d: 2 }, { l: 'Energie pružiny', s: 'W', v: (Mt * phi) / 2 / 1000, u: 'J', d: 3 }],
          checks: [{ l: 'Ohybové napětí', actual: sig, allow: sz, unit: 'MPa' }],
          formulas: [{ t: 'Moment spirálové pružiny (pásek vetknutý na obou koncích)', f: 'M = E·b·t³·φ/(12·L) ; φ = 2π·n', s: `= ${n(Mt)} N·mm` }, { t: 'Ohybové napětí', f: 'σ = 6·M/(b·t²)', s: `= ${n(sig)} MPa` }],
          notes: [{ type: 'info', t: 'Moment spirálové pružiny je úměrný úhlu natočení, dokud se závity nedotýkají; v úchytu je vhodné napětí snížit (koncentrace).' }],
          svg: S.svg(400, 240, (() => { let b = ''; const pts = []; for (let a = 0; a < v.turns * 2 * PI && a < 40; a += 0.1) { const r = 15 + 8 * a; pts.push([200 + r * Math.cos(a), 120 + r * Math.sin(a)]); } b += S.pline(pts, 'pt'); b += S.circ(200, 120, 12, 'pt sec'); return b; })()),
        };
      }
      if (v._mode === 'leaf') {
        const tri = v.shape === 'tri';
        const sig = (6 * v.F * v.L) / (v.b * v.t * v.t), f = ((tri ? 6 : 4) * v.F * v.L ** 3) / (E * v.b * v.t ** 3);
        return {
          results: [{ l: 'Ohybové napětí ve vetknutí', s: 'σ', v: sig, u: 'MPa', main: true }, { l: 'Průhyb konce', s: 'f', v: f, u: 'mm', d: 3, main: true }, { l: 'Tuhost', s: 'k', v: v.F / f, u: 'N/mm' },
            { l: 'Max. síla (σ = σ<sub>D</sub>)', s: 'F<sub>max</sub>', v: (sz * v.b * v.t * v.t) / (6 * v.L), u: 'N' }],
          checks: [{ l: 'Ohybové napětí', actual: sig, allow: sz, unit: 'MPa' }],
          formulas: [{ t: 'Napětí', f: 'σ = 6·F·L/(b·t²)', s: `= ${n(sig)} MPa` }, { t: 'Průhyb ' + (tri ? 'trojúhelníkového' : 'obdélníkového') + ' listu', f: tri ? 'f = 6·F·L³/(E·b·t³)' : 'f = 4·F·L³/(E·b·t³)', s: `= ${n(f, 3)} mm` }],
          svg: S.svg(460, 200, S.wall(60, 70, 130, 'l') + (tri ? S.poly([[60, 90], [400, 100], [60, 110]], 'pt pf') : S.rect(60, 95, 340, 10, 'pt pf')) + S.arrow(400, 40, 400, 92) + S.text(408, 56, 'F', 'txf', 'start') + S.dim(60, 120, 400, 120, 'L = ' + n(v.L), -20)),
        };
      }
      const sig = (3 * v.F * v.L) / (2 * v.nl * v.b * v.t * v.t), f = (3 * v.F * v.L ** 3) / (8 * E * v.nl * v.b * v.t ** 3);
      return {
        results: [{ l: 'Ohybové napětí', s: 'σ', v: sig, u: 'MPa', main: true }, { l: 'Průhyb uprostřed', s: 'f', v: f, u: 'mm', d: 3, main: true }, { l: 'Tuhost', s: 'k', v: v.F / f, u: 'N/mm' },
          { l: 'Max. síla (σ = σ<sub>D</sub>)', s: 'F<sub>max</sub>', v: (sz * 2 * v.nl * v.b * v.t * v.t) / (3 * v.L), u: 'N' }],
        checks: [{ l: 'Ohybové napětí', actual: sig, allow: sz, unit: 'MPa' }],
        formulas: [{ t: 'Vrstvená půleliptická pružina (odstupňované listy, náhrada trojúhelníkovou deskou)', f: 'σ = 3·F·L/(2·n·b·t²) ; f = 3·F·L³/(8·E·n·b·t³)', s: `σ = ${n(sig)} MPa ; f = ${n(f, 3)} mm` }],
        notes: [{ type: 'info', t: 'L = rozpětí mezi oky, F = síla uprostřed. Tření mezi listy zvyšuje tuhost při zatěžování (hystereze 5–15 %).' }],
        svg: S.svg(460, 200, (() => { let b = ''; for (let i = 0; i < Math.min(v.nl, 8); i++) { const w = 380 - i * 40; b += `<path class="pt pf" d="M${230 - w / 2},${80 + i * 8} Q230,${120 + i * 8} ${230 + w / 2},${80 + i * 8}"/>`; } b += S.arrow(230, 180, 230, 130, 'fc') + S.text(238, 170, 'F', 'txf', 'start') + S.dim(40, 70, 420, 70, 'L', 12); return b; })()),
      };
    },
  });
})();
