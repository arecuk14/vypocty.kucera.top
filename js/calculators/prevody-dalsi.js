/* E – Kuželová a šneková soukolí, ocelová lana a kladkostroje */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const modList = (s) => (s === 'all' ? [...D.modules.I, ...D.modules.II].sort((a, b) => a - b) : D.modules[s || 'I']);
  const YFS = (zn, x) => 3.47 + 13.17 / zn - (27.9 * x) / zn + 0.092 * x * x;

  /* =========================== KUŽELOVÁ KOLA =========================== */
  SK.register({
    id: 'kuzelova', cat: 'prevody', icon: 'bevel', norm: 'ISO 23509, ISO 10300 (zjednodušeně)',
    title: 'Kuželová ozubená kola (přímé zuby)',
    sub: 'Geometrie (úhly roztečných kuželů, průměry, délka površky), převodový poměr, síly F_t, F_r, F_a na obou kolech, orientační pevnost paty zubu na náhradním čelním kole',
    keys: 'kuzelove kolo kuzelove soukoli uhel kuzele povrska delka sily axialni radialni bevel',
    inputs: [
      { sec: 'Geometrie' },
      { id: 'm', label: 'Vnější modul', sym: 'm<sub>e</sub>', unit: 'mm', type: 'select', value: 3, options: () => modList('I').map((x) => [x, n(x, 3)]) },
      { id: 'z1', label: 'Počet zubů pastorku', sym: 'z<sub>1</sub>', unit: '–', value: 18, int: true, min: 6 },
      { id: 'z2', label: 'Počet zubů kola', sym: 'z<sub>2</sub>', unit: '–', value: 40, int: true, min: 6 },
      { id: 'Sig', label: 'Úhel os', sym: 'Σ', unit: '°', value: 90, min: 10, max: 170 },
      { id: 'b', label: 'Šířka ozubení', sym: 'b', unit: 'mm', value: 20, pos: true },
      { id: 'al', label: 'Úhel záběru', sym: 'α', unit: '°', value: 20, min: 14, max: 25 },
      { sec: 'Zatížení a materiál' },
      { id: 'P', label: 'Výkon', sym: 'P', unit: 'kW', value: 5.5, pos: true },
      { id: 'n1', label: 'Otáčky pastorku', sym: 'n<sub>1</sub>', unit: 'min⁻¹', value: 960, pos: true },
      { id: 'KA', label: 'Provozní součinitel', sym: 'K<sub>A</sub>', unit: '–', value: 1.25, pos: true },
      SK.inMat('mat', 'Materiál kol', '16MnCr5'),
      { id: 'SF', label: 'Min. bezpečnost v ohybu', sym: 'S<sub>F</sub>', unit: '–', value: 1.5, pos: true },
    ],
    compute(v) {
      const Sg = SK.rad(v.Sig), u = v.z2 / v.z1, al = SK.rad(v.al);
      const d1 = Math.atan(Math.sin(Sg) / (u + Math.cos(Sg))), d2 = Sg - d1;
      const de1 = v.m * v.z1, de2 = v.m * v.z2, Re = de1 / (2 * Math.sin(d1));
      const dm1 = de1 * (1 - (0.5 * v.b) / Re), dm2 = de2 * (1 - (0.5 * v.b) / Re), mm = v.m * (1 - (0.5 * v.b) / Re);
      const da1 = de1 + 2 * v.m * Math.cos(d1), da2 = de2 + 2 * v.m * Math.cos(d2);
      const T1 = (9549.3 * v.P) / v.n1, Ft = (2000 * T1) / dm1;
      const Fr1 = Ft * Math.tan(al) * Math.cos(d1), Fa1 = Ft * Math.tan(al) * Math.sin(d1);
      const zv1 = v.z1 / Math.cos(d1), zv2 = v.z2 / Math.cos(d2);
      const vel = (PI * dm1 * v.n1) / 60000, KV = 1 + vel / 20;
      const M = SK.mat(v.mat);
      const sF1 = ((Ft * YFS(zv1, 0)) / (0.85 * v.b * mm)) * v.KA * KV, sF2 = ((Ft * YFS(zv2, 0)) / (0.85 * v.b * mm)) * v.KA * KV;
      const SF1 = (2 * M.sFlim) / sF1, SF2 = (2 * M.sFlim) / sF2;
      const notes = [];
      if (v.b > Re / 3) notes.push({ type: 'warn', t: `Šířka ozubení b = ${n(v.b)} mm překračuje doporučených R<sub>e</sub>/3 = ${n(Re / 3, 1)} mm.` });
      notes.push({ type: 'info', t: 'Síly na kole 2 (Σ = 90°): F<sub>r2</sub> = F<sub>a1</sub>, F<sub>a2</sub> = F<sub>r1</sub>. Pevnost orientačně na náhradním čelním kole se zubním počtem z<sub>v</sub> = z/cos δ (součinitel nosné šířky 0,85).' });
      return {
        results: [{ l: 'Převodový poměr', s: 'u', v: u, u: '–', d: 4, main: true }, { l: 'Úhel roztečného kužele pastorku', s: 'δ<sub>1</sub>', v: SK.deg(d1), u: '°', d: 3, main: true }, { l: 'Úhel roztečného kužele kola', s: 'δ<sub>2</sub>', v: SK.deg(d2), u: '°', d: 3, main: true },
          { l: 'Vnější roztečné průměry', t: n(de1, 3) + ' / ' + n(de2, 3), u: 'mm' }, { l: 'Hlavové průměry', t: n(da1, 3) + ' / ' + n(da2, 3), u: 'mm' }, { l: 'Střední roztečné průměry', t: n(dm1, 3) + ' / ' + n(dm2, 3), u: 'mm' },
          { l: 'Vnější délka površky', s: 'R<sub>e</sub>', v: Re, u: 'mm', d: 3 }, { l: 'Střední modul', s: 'm<sub>m</sub>', v: mm, u: 'mm', d: 4 }, { l: 'Náhradní počty zubů', t: n(zv1, 1) + ' / ' + n(zv2, 1) },
          { l: 'Obvodová síla', s: 'F<sub>t</sub>', v: Ft, u: 'N' }, { l: 'Radiální síla pastorku', s: 'F<sub>r1</sub>', v: Fr1, u: 'N' }, { l: 'Axiální síla pastorku', s: 'F<sub>a1</sub>', v: Fa1, u: 'N' },
          { l: 'Napětí v patě (pastorek / kolo)', t: n(sF1) + ' / ' + n(sF2), u: 'MPa' }],
        checks: [{ l: 'Ohyb paty zubu – pastorek', k: SF1, kmin: v.SF }, { l: 'Ohyb paty zubu – kolo', k: SF2, kmin: v.SF }],
        formulas: [{ t: 'Úhly roztečných kuželů', f: 'tg δ<sub>1</sub> = sin Σ/(u + cos Σ) ; δ<sub>2</sub> = Σ − δ<sub>1</sub>', s: `δ₁ = ${n(SK.deg(d1), 3)}° ; δ₂ = ${n(SK.deg(d2), 3)}°` },
          { t: 'Vnější délka površky', f: 'R<sub>e</sub> = d<sub>e1</sub>/(2·sin δ<sub>1</sub>)', s: `= ${n(Re, 3)} mm` }, { t: 'Střední průměr', f: 'd<sub>m</sub> = d<sub>e</sub>·(1 − 0,5·b/R<sub>e</sub>)', s: `d<sub>m1</sub> = ${n(dm1, 3)} mm` },
          { t: 'Síly v ozubení (na středním průměru)', f: 'F<sub>t</sub> = 2T<sub>1</sub>/d<sub>m1</sub> ; F<sub>r1</sub> = F<sub>t</sub>·tg α·cos δ<sub>1</sub> ; F<sub>a1</sub> = F<sub>t</sub>·tg α·sin δ<sub>1</sub>', s: `= ${n(Ft)} ; ${n(Fr1)} ; ${n(Fa1)} N` },
          { t: 'Napětí v patě (náhradní čelní kolo)', f: 'σ<sub>F</sub> = F<sub>t</sub>·Y<sub>FS</sub>(z<sub>v</sub>)/(0,85·b·m<sub>m</sub>)·K<sub>A</sub>·K<sub>V</sub>', s: `σ<sub>F1</sub> = ${n(sF1)} MPa` }],
        notes,
        svg: (() => {
          // řez roztečnými kužely v rovině os: vrchol O, pastorek podél osy 1 (vodorovně), kolo podél osy 2 (pod úhlem Σ)
          const P = (ang, r) => [r * Math.cos(ang), r * Math.sin(ang)];
          const Ri = Re - v.b;
          const band = (g1, g2) => [P(g1, Re), P(g1, Ri), P(g2, Ri), P(g2, Re)];
          const pin = band(d1, -d1), whl = band(d1, Sg + d2);
          const pts = [[0, 0], ...pin, ...whl, P(0, Re * 1.15), P(Sg, Re * 1.15)];
          const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
          const W = 460, H = 320, m = 40;
          const sc = Math.min((W - 2 * m) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * m) / (Math.max(...ys) - Math.min(...ys)));
          const T = (q) => [m + (q[0] - Math.min(...xs)) * sc, H - m - (q[1] - Math.min(...ys)) * sc];
          let b = S.line(...T([0, 0]), ...T(P(0, Re * 1.15)), 'cl') + S.line(...T([0, 0]), ...T(P(Sg, Re * 1.15)), 'cl');
          b += S.line(...T([0, 0]), ...T(P(d1, Re)), 'pt thin') + S.line(...T([0, 0]), ...T(P(-d1, Re)), 'pt thin') + S.line(...T([0, 0]), ...T(P(Sg + d2, Re)), 'pt thin');
          b += S.poly(pin.map(T), 'gear1') + S.poly(whl.map(T), 'gear2');
          b += S.text(...T(P(0, Re * 1.15)).map((q, i) => q + (i ? -8 : 0)), 'osa pastorku', 'txs', 'end') + S.text(...T(P(Sg, Re * 1.15)).map((q, i) => q + (i ? 0 : 8)), 'osa kola', 'txs', 'start');
          b += S.text(...T([0, 0]).map((q, i) => q + (i ? 16 : -4)), 'O', 'txa', 'end');
          b += S.text(W - 10, 24, 'δ₁ = ' + n(SK.deg(d1), 2) + '°', 'tx', 'end') + S.text(W - 10, 44, 'δ₂ = ' + n(SK.deg(d2), 2) + '°', 'tx', 'end') + S.text(W - 10, 64, 'Rₑ = ' + n(Re, 1) + ' mm', 'tx', 'end');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== ŠNEKOVÝ PŘEVOD =========================== */
  const MUV = { v: [0.1, 0.25, 0.5, 1, 2, 3, 5, 8, 10, 15], mu: [0.085, 0.07, 0.055, 0.045, 0.035, 0.03, 0.024, 0.02, 0.018, 0.016] };
  SK.register({
    id: 'snekovy', cat: 'prevody', icon: 'worm', norm: 'ISO/TR 14521 (zjednodušeně), DIN 3975',
    title: 'Šnekové soukolí',
    sub: 'Geometrie šneku a kola, kluzná rychlost, tření, účinnost při chodu i zpětném chodu, samosvornost, síly a tepelná bilance skříně',
    keys: 'sneku snekove soukoli snek kolo ucinnost samosvornost kluzna rychlost tepelna bilance olej skrin bronz',
    inputs: [
      { sec: 'Geometrie' },
      { id: 'm', label: 'Osový modul šneku', sym: 'm<sub>x</sub>', unit: 'mm', type: 'select', value: 4, options: () => [1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5, 16].map((x) => [x, n(x, 3)]) },
      { id: 'q', label: 'Součinitel průměru šneku', sym: 'q', unit: '–', value: 10, pos: true, help: 'q = d₁/m, běžně 8–16' },
      { id: 'z1', label: 'Počet chodů šneku', sym: 'z<sub>1</sub>', unit: '–', value: 2, int: true, pos: true, max: 6 },
      { id: 'z2', label: 'Počet zubů kola', sym: 'z<sub>2</sub>', unit: '–', value: 40, int: true, min: 20 },
      { id: 'al', label: 'Úhel záběru (normálový)', sym: 'α<sub>n</sub>', unit: '°', value: 20, min: 14, max: 25 },
      { sec: 'Provoz' },
      { id: 'P1', label: 'Příkon na šneku', sym: 'P<sub>1</sub>', unit: 'kW', value: 3, pos: true },
      { id: 'n1', label: 'Otáčky šneku', sym: 'n<sub>1</sub>', unit: 'min⁻¹', value: 1450, pos: true },
      { id: 'muK', label: 'Korekce tření (materiál, mazání)', sym: 'k<sub>μ</sub>', unit: '–', value: 1, pos: true, help: '1,0 = kalený broušený šnek / cínový bronz, olej; 1,3 = nebroušený; 1,6 = šedá litina' },
      { id: 'A', label: 'Ochlazovaná plocha skříně (0 = odhad)', sym: 'A', unit: 'm²', value: 0, min: 0 },
      { id: 'hk', label: 'Součinitel přestupu tepla', sym: 'α<sub>t</sub>', unit: 'W/(m²·K)', value: 20, pos: true, help: '10–14 přirozené proudění, 20–30 s ventilátorem na šneku' },
      { id: 'Ta', label: 'Teplota okolí', sym: 't<sub>0</sub>', unit: '°C', value: 25, any: true },
      { id: 'Tmax', label: 'Max. teplota oleje', sym: 't<sub>max</sub>', unit: '°C', value: 85, any: true },
    ],
    compute(v) {
      const d1 = v.m * v.q, d2 = v.m * v.z2, a = (d1 + d2) / 2, i = v.z2 / v.z1;
      const gam = Math.atan(v.z1 / v.q);
      const vs = (PI * d1 * v.n1) / (60000 * Math.cos(gam));
      const mu = SK.interp(vs, MUV.v, MUV.mu) * v.muK;
      const phi = Math.atan(mu / Math.cos(SK.rad(v.al)));
      const eta = Math.tan(gam) / Math.tan(gam + phi), etaB = gam > phi ? Math.tan(gam - phi) / Math.tan(gam) : 0;
      const etaTot = eta * 0.98;
      const P2 = v.P1 * etaTot, Ploss = (v.P1 - P2) * 1000;
      const T1 = (9549.3 * v.P1) / v.n1, n2 = v.n1 / i, T2 = (9549.3 * P2) / n2;
      const Ft1 = (2000 * T1) / d1, Ft2 = (2000 * T2) / d2, Fr = Ft2 * Math.tan(SK.rad(v.al)) / Math.cos(gam);
      const A = v.A || 9e-5 * Math.pow(a, 1.85);
      const dT = Ploss / (v.hk * A), Toil = v.Ta + dT;
      const da1 = d1 + 2 * v.m, df1 = d1 - 2.4 * v.m, da2 = d2 + 2 * v.m, df2 = d2 - 2.4 * v.m;
      return {
        results: [{ l: 'Účinnost soukolí (šnek hnací)', s: 'η', v: eta * 100, u: '%', d: 1, main: true }, { l: 'Samosvornost', t: gam < phi ? 'ANO (γ &lt; φ′)' : 'NE', st: gam < phi ? 'ok' : 'warn', main: true },
          { l: 'Teplota oleje', s: 't<sub>oil</sub>', v: Toil, u: '°C', d: 1, main: true },
          { l: 'Převodový poměr', s: 'i', v: i, u: '–', d: 3 }, { l: 'Osová vzdálenost', s: 'a', v: a, u: 'mm' }, { l: 'Úhel stoupání šneku', s: 'γ', v: SK.deg(gam), u: '°', d: 3 },
          { l: 'Kluzná rychlost', s: 'v<sub>s</sub>', v: vs, u: 'm/s', d: 3 }, { l: 'Součinitel tření', s: 'μ', v: mu, u: '–', d: 4 }, { l: 'Účinnost zpětného chodu', s: 'η′', v: etaB * 100, u: '%', d: 1 },
          { l: 'Výkon na kole (vč. ložisek 0,98)', s: 'P<sub>2</sub>', v: P2, u: 'kW', d: 3 }, { l: 'Ztrátový výkon', s: 'P<sub>z</sub>', v: Ploss, u: 'W' }, { l: 'Moment na kole', s: 'T<sub>2</sub>', v: T2, u: 'N·m' },
          { l: 'Otáčky kola', s: 'n<sub>2</sub>', v: n2, u: 'min⁻¹' }, { l: 'F<sub>t1</sub> = F<sub>a2</sub>', v: Ft1, u: 'N' }, { l: 'F<sub>t2</sub> = F<sub>a1</sub>', v: Ft2, u: 'N' }, { l: 'Radiální síla', s: 'F<sub>r</sub>', v: Fr, u: 'N' },
          { l: 'Průměry šneku d₁ / d<sub>a1</sub> / d<sub>f1</sub>', t: `${n(d1)} / ${n(da1)} / ${n(df1)}`, u: 'mm' }, { l: 'Průměry kola d₂ / d<sub>a2</sub> / d<sub>f2</sub>', t: `${n(d2)} / ${n(da2)} / ${n(df2)}`, u: 'mm' }, { l: 'Ochlazovaná plocha', s: 'A', v: A, u: 'm²', d: 3 }],
        checks: [{ l: 'Tepelná bilance (t<sub>oil</sub> ≤ t<sub>max</sub>)', actual: Toil, allow: v.Tmax, unit: '°C' }],
        formulas: [{ t: 'Geometrie', f: 'd<sub>1</sub> = q·m ; d<sub>2</sub> = z<sub>2</sub>·m ; a = (d<sub>1</sub> + d<sub>2</sub>)/2 ; tg γ = z<sub>1</sub>/q', s: `γ = ${n(SK.deg(gam), 3)}°` },
          { t: 'Kluzná rychlost', f: 'v<sub>s</sub> = π·d<sub>1</sub>·n<sub>1</sub>/(60 000·cos γ)', s: `= ${n(vs, 3)} m/s → μ = ${n(mu, 4)}` },
          { t: 'Účinnost a samosvornost', f: 'η = tg γ/tg(γ + φ′) ; η′ = tg(γ − φ′)/tg γ ; φ′ = arctg(μ/cos α<sub>n</sub>)', s: `φ′ = ${n(SK.deg(phi), 3)}° ; η = ${n(eta * 100, 1)} %` },
          { t: 'Síly', f: 'F<sub>t1</sub> = 2T<sub>1</sub>/d<sub>1</sub> = F<sub>a2</sub> ; F<sub>t2</sub> = 2T<sub>2</sub>/d<sub>2</sub> = F<sub>a1</sub> ; F<sub>r</sub> = F<sub>t2</sub>·tg α<sub>n</sub>/cos γ' },
          { t: 'Tepelná bilance', f: 'Δt = P<sub>z</sub>/(α<sub>t</sub>·A) ; A ≈ 9·10⁻⁵·a<sup>1,85</sup> [m²]', s: `Δt = ${n(dT, 1)} K → t = ${n(Toil, 1)} °C` }],
        notes: [{ type: 'info', t: 'Součinitel tření dle kluzné rychlosti pro kalený broušený šnek a cínový bronz (orientačně dle ISO/TR 14521). Samosvornost za klidu je spolehlivá jen při γ < φ′ za klidu (μ₀ ≈ 0,1); otřesy ji mohou zrušit.' }],
        svg: (() => {
          const W = 460, H = 280, sc = 200 / (d2 + 2 * d1), cx = 230, c2y = 170 - 0, R2 = (d2 * sc) / 2, R1 = (d1 * sc) / 2;
          let b = S.circ(cx, c2y, R2 + v.m * sc, 'gear2') + S.circ(cx, c2y, R2, 'cl');
          const y1 = c2y - (a * sc);
          b += `<rect class="gear1" x="${cx - 110}" y="${y1 - R1 - v.m * sc}" width="220" height="${2 * (R1 + v.m * sc)}" rx="4"/>`;
          for (let x = -100; x < 100; x += Math.max(PI * v.m * sc, 6)) b += S.line(cx + x, y1 - R1, cx + x + 8, y1 + R1, 'pt thin');
          b += S.line(cx - 130, y1, cx + 130, y1, 'cl') + S.dim(cx + 140, c2y, cx + 140, y1, 'a = ' + n(a), -12);
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== OCELOVÁ LANA A KLADKOSTROJE =========================== */
  const ropeTabs = () => (SK.data.standards || []).filter((t) => /^rope-/.test(t.id));
  SK.register({
    id: 'lana', cat: 'loziska', icon: 'rope', norm: 'EN 12385-4, EN 13001-3-2, ISO 4301',
    title: 'Ocelová lana a kladkostroje',
    sub: 'Výběr konstrukce lana z tabulky, síla v laně kladkostroje s účinností, stupeň bezpečnosti, poměr D/d kladky, ohybové napětí drátů; návrh průměru lana',
    keys: 'ocelove lano kladkostroj kladka bezpecnost lana d/d ohybove napeti 6x19 6x36 ucinnost kladkostroje jerab',
    modes: [['check', 'Kontrola'], ['design', 'Návrh lana']],
    inputs: [
      { sec: 'Břemeno a kladkostroj' },
      { id: 'G', label: 'Hmotnost břemene (vč. háku)', sym: 'm', unit: 'kg', value: 3000, pos: true },
      { id: 'phi', label: 'Dynamický součinitel', sym: 'φ<sub>2</sub>', unit: '–', value: 1.15, pos: true },
      { id: 'nf', label: 'Počet nosných průřezů lana (převod kladkostroje)', sym: 'n', unit: '–', value: 4, pos: true, int: true },
      { id: 'eta', label: 'Účinnost jedné kladky', sym: 'η<sub>k</sub>', type: 'select', value: 0.98, options: [[0.98, '0,98 – valivá ložiska'], [0.96, '0,96 – kluzná ložiska']] },
      { sec: 'Lano a kladka' },
      { id: 'rope', label: 'Konstrukce lana', type: 'select', value: 'rope-1', options: () => ropeTabs().map((t) => [t.id, t.name.replace('Ocelová lana ', '')]) },
      { id: 'd', label: 'Průměr lana', sym: 'd', unit: 'mm', type: 'select', value: 12, show: (v) => v._mode === 'check', options: (v) => ((ropeTabs().find((t) => t.id === v.rope) || ropeTabs()[0] || { rows: [] }).rows.map((r) => [r.d, r.d + ' mm'])) },
      { id: 'zp', label: 'Požadovaný stupeň bezpečnosti (skupina mechanismu)', sym: 'z<sub>p</sub>', type: 'select', value: 4.5, options: [[3.15, '3,15 – M1'], [3.55, '3,55 – M2'], [4, '4,0 – M3'], [4.5, '4,5 – M4'], [5.6, '5,6 – M5'], [7.1, '7,1 – M6'], [9, '9,0 – M7']] },
      { id: 'D', label: 'Průměr kladky / bubnu (k ose lana)', sym: 'D', unit: 'mm', value: 300, pos: true },
      { id: 'h', label: 'Požadovaný poměr D/d', sym: 'h', type: 'select', value: 20, options: [[16, '16 – M1'], [18, '18 – M3'], [20, '20 – M4'], [22.4, '22,4 – M5'], [25, '25 – M6'], [28, '28 – M7']] },
    ],
    compute(v) {
      const t = ropeTabs().find((x) => x.id === v.rope) || ropeTabs()[0];
      const Wt = v.G * 9.81 * v.phi;
      const etaK = v.nf > 1 ? (1 - Math.pow(v.eta, v.nf)) / (v.nf * (1 - v.eta)) : 1;
      const S1 = Wt / (v.nf * etaK);
      let row = t.rows.find((r) => r.d === Number(v.d)) || t.rows[3], pick = null;
      if (v._mode === 'design') { row = t.rows.find((r) => (r.F * 1000) / S1 >= v.zp && v.D / r.d >= v.h); if (!row) throw new Error('Žádný průměr lana z tabulky nevyhovuje (zvětšete D nebo převod kladkostroje).'); pick = { l: 'Navržené lano', v: '⌀ ' + row.d + ' mm – ' + t.name.replace('Ocelová lana ', ''), s: 'F<sub>min</sub> = ' + n(row.F) + ' kN' }; }
      const z = (row.F * 1000) / S1;
      const delta = 0.063 * row.d, Er = 196000;
      const sb = (Er * delta) / v.D;
      return {
        pick,
        results: [{ l: 'Síla v laně', s: 'S', v: S1 / 1000, u: 'kN', main: true }, { l: 'Stupeň bezpečnosti', s: 'z', v: z, u: '–', d: 2, main: true }, { l: 'Poměr D/d', v: v.D / row.d, u: '–', d: 1, main: true },
          { l: 'Účinnost kladkostroje', s: 'η<sub>kl</sub>', v: etaK * 100, u: '%', d: 1 }, { l: 'Min. síla při přetržení', s: 'F<sub>min</sub>', v: row.F, u: 'kN' }, { l: 'Ohybové napětí drátů na kladce', s: 'σ<sub>o</sub>', v: sb, u: 'MPa' },
          { l: 'Hmotnost lana', s: 'q', v: row.m, u: 'kg/m', d: 3 }, { l: 'Tíhová síla břemene (vč. dyn.)', s: 'G·φ', v: Wt / 1000, u: 'kN' }],
        checks: [{ l: 'Stupeň bezpečnosti lana', k: z, kmin: v.zp, text: `F<sub>min</sub>/S = ${n(row.F)}/${n(S1 / 1000, 2)} kN` }, { l: 'Poměr D/d ≥ h', pass: v.D / row.d >= v.h, text: `${n(v.D / row.d, 1)} ≥ ${n(v.h)}`, u: v.h / (v.D / row.d) }],
        formulas: [{ t: 'Účinnost kladkostroje', f: 'η<sub>kl</sub> = (1 − η<sub>k</sub><sup>n</sup>)/(n·(1 − η<sub>k</sub>))', s: `= ${n(etaK, 4)}` }, { t: 'Síla v laně', f: 'S = m·g·φ<sub>2</sub>/(n·η<sub>kl</sub>)', s: `= ${n(S1)} N` },
          { t: 'Stupeň bezpečnosti', f: 'z = F<sub>min</sub>/S', s: `= ${n(z, 3)}` }, { t: 'Ohybové napětí drátu (Reuleaux)', f: 'σ<sub>o</sub> = E·δ/D ; δ ≈ 0,063·d', s: `= ${n(sb)} MPa` }],
        notes: [{ type: 'info', t: 'Minimální síly při přetržení dle EN 12385-4 (pevnost drátů 1770 MPa) orientačně; stupeň bezpečnosti a D/d dle skupiny mechanismu ISO 4301 / EN 13001-3-2.' }],
        svg: (() => {
          const W = 460, H = 300, nf = Math.min(v.nf, 6);
          let b = S.wallH(80, 380, 30, 't');
          for (let i = 0; i < nf; i++) b += S.line(110 + i * 45, 30, 110 + i * 45, 200, 'chain');
          b += S.rect(100, 200, nf * 45, 30, 'pt pf') + S.circ(100 + (nf * 45) / 2, 215, 12, 'pt sec') + S.arrow(100 + (nf * 45) / 2, 235, 100 + (nf * 45) / 2, 285, 'fc') + S.text(110 + (nf * 45) / 2, 275, 'G = ' + n(v.G) + ' kg', 'txf', 'start');
          b += S.text(400, 120, 'n = ' + v.nf, 'tx', 'start') + S.text(400, 142, '⌀' + row.d, 'tx', 'start');
          return S.svg(W, H, b);
        })(),
      };
    },
  });
})();
