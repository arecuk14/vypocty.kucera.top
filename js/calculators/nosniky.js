/* B – Staticky určité i neurčité nosníky (MKP, Euler–Bernoulli)
   Prostý (i s převislými konci), konzola, oboustranně vetknutý, vetknutý–podepřený,
   spojitý na 3 podporách; síly, lichoběžníková spojitá zatížení, momenty, osová síla. */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n;
  const TYPES = [['prosty', 'Prostý nosník (i s převislými konci)'], ['konzola', 'Vetknutá konzola'], ['vv', 'Oboustranně vetknutý nosník'], ['vk', 'Vetknutý – podepřený (kloub)'], ['spojity', 'Spojitý nosník na 3 podporách']];
  const NF = 4, NQ = 2, NM = 2;

  /** podpory: [{x, fix: true = vetknutí}] */
  function supports(v) {
    const L = v.L;
    switch (v.typ) {
      case 'konzola': return [{ x: 0, fix: true }];
      case 'vv': return [{ x: 0, fix: true }, { x: L, fix: true }];
      case 'vk': return [{ x: 0, fix: true }, { x: L, fix: false }];
      case 'spojity': return [{ x: v.xA, fix: false }, { x: v.xB, fix: false }, { x: v.xC, fix: false }];
      default: return [{ x: v.xA, fix: false }, { x: v.xB, fix: false }];
    }
  }
  function loads(v) {
    const F = [], Q = [], M = [];
    for (let i = 1; i <= NF; i++) if (i <= v.nF && v['F' + i]) F.push({ x: v['xF' + i], F: v['F' + i] * 1e3 });
    for (let i = 1; i <= NQ; i++) if (i <= v.nq && (v['qa' + i] || v['qb' + i])) Q.push({ x1: Math.min(v['xa' + i], v['xb' + i]), x2: Math.max(v['xa' + i], v['xb' + i]), q1: v['qa' + i], q2: v['qb' + i] });
    for (let i = 1; i <= NM; i++) if (i <= v.nM && v['M' + i]) M.push({ x: v['xM' + i], M: v['M' + i] * 1e6 });
    if (v._g) Q.push({ x1: 0, x2: v.L, q1: v._g, q2: v._g });
    return { F, Q, M };
  }
  const qAt = (Q, x) => Q.reduce((s, q) => (x >= q.x1 - 1e-9 && x <= q.x2 + 1e-9 && q.x2 > q.x1 ? s + q.q1 + ((q.q2 - q.q1) * (x - q.x1)) / (q.x2 - q.x1) : s), 0);

  /** řešení MKP – vrací reakce a nodální posuvy */
  function solve(v, EI) {
    const L = v.L, sup = supports(v), ld = loads(v);
    const pts = new Set([0, L]);
    for (let i = 1; i < 160; i++) pts.add((L * i) / 160);
    sup.forEach((s) => pts.add(s.x));
    ld.F.forEach((f) => pts.add(f.x)); ld.M.forEach((m) => pts.add(m.x)); ld.Q.forEach((q) => { pts.add(q.x1); pts.add(q.x2); });
    const X = [...pts].filter((x) => x >= -1e-9 && x <= L + 1e-9).map((x) => Math.min(Math.max(x, 0), L)).sort((a, b) => a - b)
      .filter((x, i, a) => i === 0 || x - a[i - 1] > L * 1e-7);
    const N = X.length, nd = 2 * N;
    const K = Array.from({ length: nd }, () => new Float64Array(nd));
    const f = new Float64Array(nd);
    for (let e = 0; e < N - 1; e++) {
      const l = X[e + 1] - X[e], c = EI / l ** 3;
      const k = [[12, 6 * l, -12, 6 * l], [6 * l, 4 * l * l, -6 * l, 2 * l * l], [-12, -6 * l, 12, -6 * l], [6 * l, 2 * l * l, -6 * l, 4 * l * l]];
      const dof = [2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) K[dof[i]][dof[j]] += c * k[i][j];
      const xm = (X[e] + X[e + 1]) / 2;
      if (ld.Q.some((q) => xm > q.x1 && xm < q.x2)) {
        const q1 = qAt(ld.Q, X[e] + 1e-9 * l), q2 = qAt(ld.Q, X[e + 1] - 1e-9 * l);
        f[dof[0]] += (l * (7 * q1 + 3 * q2)) / 20; f[dof[1]] += (l * l * (3 * q1 + 2 * q2)) / 60;
        f[dof[2]] += (l * (3 * q1 + 7 * q2)) / 20; f[dof[3]] -= (l * l * (2 * q1 + 3 * q2)) / 60;
      }
    }
    const idx = (x) => X.findIndex((p) => Math.abs(p - x) <= L * 1e-6);
    ld.F.forEach((p) => { f[2 * idx(p.x)] += p.F; });
    ld.M.forEach((m) => { f[2 * idx(m.x) + 1] -= m.M; }); // M kladný proti směru hodin
    const fixed = new Set();
    sup.forEach((s) => { const i = idx(s.x); fixed.add(2 * i); if (s.fix) fixed.add(2 * i + 1); });
    const free = [...Array(nd).keys()].filter((d) => !fixed.has(d));
    const m = free.length;
    const A = free.map((r) => free.map((c) => K[r][c])), bv = free.map((r) => f[r]);
    for (let col = 0; col < m; col++) {
      let piv = col;
      for (let r = col + 1; r < m; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
      if (Math.abs(A[piv][col]) < 1e-30) throw new Error('Soustava je kinematicky neurčitá (mechanismus) – zkontrolujte podpory.');
      [A[col], A[piv]] = [A[piv], A[col]]; [bv[col], bv[piv]] = [bv[piv], bv[col]];
      for (let r = col + 1; r < m; r++) {
        const fct = A[r][col] / A[col][col];
        if (!fct) continue;
        for (let c = col; c < m; c++) A[r][c] -= fct * A[col][c];
        bv[r] -= fct * bv[col];
      }
    }
    const xs = new Float64Array(m);
    for (let r = m - 1; r >= 0; r--) { let s = bv[r]; for (let c = r + 1; c < m; c++) s -= A[r][c] * xs[c]; xs[r] = s / A[r][r]; }
    const u = new Float64Array(nd);
    free.forEach((d, i) => { u[d] = xs[i]; });
    const R = sup.map((s) => {
      const i = idx(s.x);
      const rw = K[2 * i].reduce((acc, kk, j) => acc + kk * u[j], 0) - f[2 * i];
      const rt = s.fix ? K[2 * i + 1].reduce((acc, kk, j) => acc + kk * u[j], 0) - f[2 * i + 1] : 0;
      return { x: s.x, fix: s.fix, R: -rw, Mcw: rt };
    });
    return { X, u, R, sup, ld };
  }

  /** průběhy z rovnováhy (přesné) + průhyby z MKP */
  function diagrams(v, sol) {
    const { X, u, R, ld } = sol;
    const eps = v.L * 1e-9;
    const jumps = [...R.map((r) => r.x), ...ld.F.map((f) => f.x), ...ld.M.map((m) => m.x)];
    const xs = [...new Set([...X, ...jumps.flatMap((x) => [x - eps, x + eps])])].filter((x) => x >= 0 && x <= v.L).sort((a, b) => a - b);
    const intQ = (x) => { // ∫0^x q ds a ∫0^x q(x−s) ds (numericky Simpsonem po úsecích)
      let F = 0, Mq = 0;
      ld.Q.forEach((q) => {
        const a = q.x1, b = Math.min(q.x2, x);
        if (b <= a) return;
        const qa = q.q1, qb = q.q1 + ((q.q2 - q.q1) * (b - a)) / (q.x2 - q.x1 || 1);
        const Fi = ((qa + qb) / 2) * (b - a);
        const xc = qa + qb ? a + ((b - a) * (qa + 2 * qb)) / (3 * (qa + qb)) : (a + b) / 2;
        F += Fi; Mq += Fi * (x - xc);
      });
      return { F, Mq };
    };
    const T = [], M = [];
    xs.forEach((x) => {
      let t = 0, mm = 0;
      R.forEach((r) => { if (r.x < x) { t += r.R; mm += r.R * (x - r.x); } if (r.x <= x && r.fix) mm += r.Mcw; });
      ld.F.forEach((p) => { if (p.x < x) { t -= p.F; mm -= p.F * (x - p.x); } });
      ld.M.forEach((c) => { if (c.x < x) mm -= c.M; });
      const iq = intQ(x);
      t -= iq.F; mm -= iq.Mq;
      T.push(t); M.push(mm);
    });
    const w = [], th = [];
    xs.forEach((x) => {
      let e = X.findIndex((p) => p >= x) - 1;
      if (e < 0) e = 0;
      if (e > X.length - 2) e = X.length - 2;
      const l = X[e + 1] - X[e], s = Math.min(Math.max((x - X[e]) / l, 0), 1);
      const [w1, t1, w2, t2] = [u[2 * e], u[2 * e + 1], u[2 * e + 2], u[2 * e + 3]];
      const H = [1 - 3 * s * s + 2 * s ** 3, l * (s - 2 * s * s + s ** 3), 3 * s * s - 2 * s ** 3, l * (-s * s + s ** 3)];
      const dH = [(-6 * s + 6 * s * s) / l, 1 - 4 * s + 3 * s * s, (6 * s - 6 * s * s) / l, -2 * s + 3 * s * s];
      w.push(H[0] * w1 + H[1] * t1 + H[2] * w2 + H[3] * t2);
      th.push(dH[0] * w1 + dH[1] * t1 + dH[2] * w2 + dH[3] * t2);
    });
    const ext = (a) => a.reduce((b, x, i) => (Math.abs(x) > Math.abs(a[b]) ? i : b), 0);
    return { xs, T, M, w, th, iM: ext(M), iT: ext(T), iW: ext(w), iTh: ext(th) };
  }

  const loadInputs = [];
  for (let i = 1; i <= NF; i++) loadInputs.push(
    { id: 'F' + i, label: 'Síla F' + i + ' (+ dolů)', sym: 'F<sub>' + i + '</sub>', unit: 'kN', value: [12, 8, 0, 0][i - 1], any: true, show: ((k) => (v) => v.nF >= k)(i) },
    { id: 'xF' + i, label: 'Poloha síly F' + i, sym: 'x<sub>F' + i + '</sub>', unit: 'mm', value: [1500, 3800, 0, 0][i - 1], min: 0, show: ((k) => (v) => v.nF >= k)(i) });
  for (let i = 1; i <= NQ; i++) loadInputs.push(
    { id: 'qa' + i, label: 'Spojité zatížení ' + i + ' – začátek', sym: 'q<sub>' + i + ',1</sub>', unit: 'kN/m', value: [3, 0][i - 1], any: true, show: ((k) => (v) => v.nq >= k)(i) },
    { id: 'qb' + i, label: 'Spojité zatížení ' + i + ' – konec', sym: 'q<sub>' + i + ',2</sub>', unit: 'kN/m', value: [3, 0][i - 1], any: true, show: ((k) => (v) => v.nq >= k)(i) },
    { id: 'xa' + i, label: 'Začátek zatížení ' + i, sym: 'x<sub>' + i + ',1</sub>', unit: 'mm', value: [0, 0][i - 1], min: 0, show: ((k) => (v) => v.nq >= k)(i) },
    { id: 'xb' + i, label: 'Konec zatížení ' + i, sym: 'x<sub>' + i + ',2</sub>', unit: 'mm', value: [5000, 0][i - 1], min: 0, show: ((k) => (v) => v.nq >= k)(i) });
  for (let i = 1; i <= NM; i++) loadInputs.push(
    { id: 'M' + i, label: 'Moment M' + i + ' (+ proti směru hodin)', sym: 'M<sub>' + i + '</sub>', unit: 'kN·m', value: 0, any: true, show: ((k) => (v) => v.nM >= k)(i) },
    { id: 'xM' + i, label: 'Poloha momentu M' + i, sym: 'x<sub>M' + i + '</sub>', unit: 'mm', value: 0, min: 0, show: ((k) => (v) => v.nM >= k)(i) });

  SK.register({
    id: 'nosniky', cat: 'pevnost', icon: 'beam', norm: 'Metoda konečných prvků (Euler–Bernoulli)',
    title: 'Nosníky staticky určité i neurčité',
    sub: 'Prostý s převislými konci, konzola, oboustranně vetknutý, vetknutý–podepřený, spojitý na 3 podporách; síly, lichoběžníkové q, momenty; N(x), T(x), M(x), φ(x), y(x)',
    keys: 'nosnik prosty konzola vetknuti oboustranne vetknuty spojity tri podpory previsly konec reakce posouvajici sila ohybovy moment pruhyb natoceni lichobeznikove zatizeni staticky neurcity',
    modes: [['check', 'Kontrola'], ['design', 'Návrh profilu']],
    inputs: [
      { sec: 'Nosník a podpory' },
      { id: 'typ', label: 'Typ nosníku', type: 'select', value: 'prosty', options: TYPES },
      { id: 'L', label: 'Celková délka nosníku', sym: 'L', unit: 'mm', value: 5000, pos: true },
      { id: 'xA', label: 'Poloha podpory A (kloub)', sym: 'x<sub>A</sub>', unit: 'mm', value: 0, min: 0, show: (v) => v.typ === 'prosty' || v.typ === 'spojity' },
      { id: 'xB', label: 'Poloha podpory B', sym: 'x<sub>B</sub>', unit: 'mm', value: 5000, min: 0, show: (v) => v.typ === 'prosty' || v.typ === 'spojity' },
      { id: 'xC', label: 'Poloha podpory C', sym: 'x<sub>C</sub>', unit: 'mm', value: 5000, min: 0, show: (v) => v.typ === 'spojity' },
      { sec: 'Zatížení' },
      { id: 'nF', label: 'Počet osamělých sil', type: 'select', value: 2, options: [0, 1, 2, 3, 4].map((k) => [k, String(k)]) },
      { id: 'nq', label: 'Počet spojitých zatížení', type: 'select', value: 1, options: [0, 1, 2].map((k) => [k, String(k)]) },
      { id: 'nM', label: 'Počet osamělých momentů', type: 'select', value: 0, options: [0, 1, 2].map((k) => [k, String(k)]) },
      ...loadInputs,
      { id: 'N', label: 'Osová síla (+ tah, − tlak)', sym: 'N', unit: 'kN', value: 0, any: true },
      { id: 'self', label: 'Zahrnout vlastní tíhu nosníku', type: 'checkbox', value: false },
      { sec: 'Průřez' },
      ...SK.secInputs({ design: true, value: 'IPE', prof: 'IPE 200' }),
      { sec: 'Materiál a požadavky' },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 1.5, pos: true },
      { id: 'yr', label: 'Dovolený průhyb L / …', sym: 'L/y<sub>D</sub>', unit: '–', value: 300, pos: true, help: 'Stroje 1000–3000, jeřábové dráhy 500–800, stropy 250–300' },
    ],
    compute(v) {
      const M = SK.mat(v.mat), lim = SK.limits(M).t, allow = lim / v.k;
      const sup = supports(v);
      if (sup.some((s) => s.x < 0 || s.x > v.L)) throw new Error('Podpora leží mimo nosník.');
      if (v.typ === 'prosty' && !(v.xB > v.xA)) throw new Error('Podpora B musí ležet vpravo od podpory A.');
      if (v.typ === 'spojity' && !(v.xA < v.xB && v.xB < v.xC)) throw new Error('Podpory musí být v pořadí x_A < x_B < x_C.');
      const spans = [];
      const xsup = sup.map((s) => s.x);
      for (let i = 0; i < xsup.length - 1; i++) spans.push(xsup[i + 1] - xsup[i]);
      const Lref = v.typ === 'konzola' ? 2 * v.L : Math.max(...spans, v.xA || 0, v.L - (xsup[xsup.length - 1] || v.L)) || v.L;
      const yD = (v.typ === 'konzola' ? v.L : Lref) / v.yr;
      const vv0 = v;
      const analyse = (sec) => {
        const vx = Object.assign({}, vv0);
        if (v.self) vx._g = sec.A * M.rho * 9.81e-9; // N/mm
        const sol = solve(vx, M.E * sec.Iy);
        const dg = diagrams(vx, sol);
        const sigM = Math.abs(dg.M[dg.iM]) / sec.Wy, sigN = Math.abs(v.N * 1e3) / sec.A;
        const sig = sigM + sigN;
        return { sol, dg, sig, sigM, sigN, ymax: Math.abs(dg.w[dg.iW]) };
      };
      let sec, pick = null;
      const notes = [];
      if (v._mode === 'design' && SK.secDesignable(v.s_shape)) {
        const d = SK.secDesign(v, 's_', (s) => { const o = analyse(s); return o.sig <= allow && o.ymax <= yD; });
        sec = d.sec;
        pick = { l: 'Navržený průřez', v: sec.name, s: 'vyhovuje pevnosti i průhybu (L/' + n(v.yr) + ')' };
        if (!d.found) notes.push({ type: 'bad', t: 'Žádný průřez z řady nevyhovuje.' });
      } else sec = SK.section(v, 's_');
      const o = analyse(sec);
      const { dg, sol } = o;
      const k = lim / o.sig;
      if (v.N < 0) notes.push({ type: 'warn', t: 'Nosník je tlačený – zkontrolujte jej na <a href="#/vzper">vzpěr</a> (zde neuvažováno zvětšení momentu účinkem 2. řádu).' });
      if (v.self) notes.push({ type: 'info', t: `Vlastní tíha zahrnuta jako spojité zatížení g = ${n(sec.A * M.rho * 9.81e-6, 3)} kN/m.` });
      const fm = [
        { t: 'Metoda řešení', f: 'K·u = f (MKP, ' + (sol.X.length - 1) + ' prvků, konzistentní zatěžovací vektory)', s: 'reakce R = K·u − f ; T(x), M(x) z podmínek rovnováhy, y(x) a φ(x) Hermitovou interpolací' },
        { t: 'Ohybová tuhost', f: 'E·I<sub>y</sub>', s: `= ${n(M.E)} · ${n(sec.Iy)} = ${n(M.E * sec.Iy)} N·mm²` },
        { t: 'Maximální ohybový moment', f: '|M<sub>o,max</sub>|', s: `= ${n(Math.abs(dg.M[dg.iM]) / 1e6, 3)} kN·m v x = ${n(dg.xs[dg.iM])} mm` },
        { t: 'Napětí', f: 'σ = |M<sub>o,max</sub>|/W<sub>y</sub> + |N|/S', s: `= ${n(o.sigM)} + ${n(o.sigN)} = ${n(o.sig)} MPa` },
        { t: 'Bezpečnost', f: 'k = R<sub>e</sub> / σ', s: `= ${n(lim)} / ${n(o.sig)} = ${n(k)}` },
        { t: 'Dovolený průhyb', f: 'y<sub>D</sub> = L<sub>ref</sub> / ' + n(v.yr), s: `= ${n(yD, 3)} mm` },
      ];
      if (v.typ === 'prosty' && sol.ld.Q.length <= 1 && sol.ld.F.length <= 1 && v.xA === 0 && v.xB === v.L) {
        const F1 = sol.ld.F[0], q = sol.ld.Q[0];
        if (F1 && !q && Math.abs(F1.x - v.L / 2) < 1e-6) fm.push({ t: 'Kontrola – síla uprostřed', f: 'y<sub>max</sub> = F·L³/(48·E·I)', s: `= ${n((F1.F * v.L ** 3) / (48 * M.E * sec.Iy), 3)} mm` });
        if (q && !F1 && q.q1 === q.q2 && q.x1 === 0 && q.x2 === v.L) fm.push({ t: 'Kontrola – rovnoměrné q', f: 'M<sub>max</sub> = q·L²/8 ; y<sub>max</sub> = 5·q·L⁴/(384·E·I)', s: `= ${n((q.q1 * v.L ** 2) / 8 / 1e6, 3)} kN·m ; ${n((5 * q.q1 * v.L ** 4) / (384 * M.E * sec.Iy), 3)} mm` });
      }
      const res = [
        { l: 'Max. ohybový moment', s: 'M<sub>o,max</sub>', v: dg.M[dg.iM] / 1e6, u: 'kN·m', d: 3, main: true },
        { l: 'Max. průhyb', s: 'y<sub>max</sub>', v: dg.w[dg.iW], u: 'mm', d: 3, main: true },
        { l: 'Max. napětí', s: 'σ<sub>max</sub>', v: o.sig, u: 'MPa', main: true },
        { sec: 'Reakce v podporách' },
        ...sol.R.flatMap((r, i) => [{ l: 'Reakce ' + 'ABC'[i] + ' (x = ' + n(r.x) + ' mm)', s: 'R<sub>' + 'ABC'[i] + '</sub>', v: r.R / 1e3, u: 'kN', d: 3 }]
          .concat(r.fix ? [{ l: 'Moment ve vetknutí ' + 'ABC'[i], s: 'M<sub>' + 'ABC'[i] + '</sub>', v: -r.Mcw / 1e6, u: 'kN·m', d: 3 }] : [])),
        ...(v.N ? [{ l: 'Osová reakce', s: 'R<sub>x</sub>', v: -v.N, u: 'kN' }] : []),
        { sec: 'Extrémy průběhů' },
        { l: 'Poloha M<sub>o,max</sub>', s: 'x<sub>M</sub>', v: dg.xs[dg.iM], u: 'mm' },
        { l: 'Max. posouvající síla', s: '|T<sub>max</sub>|', v: Math.abs(dg.T[dg.iT]) / 1e3, u: 'kN', d: 3 },
        { l: 'Poloha y<sub>max</sub>', s: 'x<sub>y</sub>', v: dg.xs[dg.iW], u: 'mm' },
        { l: 'Max. natočení', s: 'φ<sub>max</sub>', v: SK.deg(dg.th[dg.iTh]), u: '°', d: 4 },
        { l: 'Bezpečnost', s: 'k', v: k, u: '–', d: 2 },
        { sec: 'Průřez ' + sec.name },
        { l: 'Kvadratický moment', s: 'I<sub>y</sub>', v: sec.Iy, u: 'mm⁴' }, { l: 'Průřezový modul', s: 'W<sub>y</sub>', v: sec.Wy, u: 'mm³' },
        { l: 'Hmotnost nosníku', s: 'm', v: ((sec.prof ? sec.prof.m : (sec.A * M.rho) / 1e6) * v.L) / 1000, u: 'kg' },
      ];
      const svgs = [{ t: 'Schéma nosníku a zatížení', svg: scheme(v, sol) }];
      if (v.N) svgs.push({ t: 'Normálová síla N(x)', svg: S.plot({ x: dg.xs, y: dg.xs.map(() => v.N), xl: 'x [mm]', yl: 'N(x) [kN]', cls: 'c4' }) });
      svgs.push({ t: 'Posouvající síla T(x)', svg: S.plot({ x: dg.xs, y: dg.T.map((t) => t / 1e3), xl: 'x [mm]', yl: 'T(x) [kN]', cls: 'c3', fmt: (x) => n(x, 2) }) },
        { t: 'Ohybový moment M<sub>o</sub>(x)', svg: S.plot({ x: dg.xs, y: dg.M.map((m) => m / 1e6), xl: 'x [mm]', yl: 'M<tspan baseline-shift="sub" font-size="70%">o</tspan>(x) [kN·m]', cls: 'c2', fmt: (x) => n(x, 3) }) },
        { t: 'Natočení φ(x)', svg: S.plot({ x: dg.xs, y: dg.th.map((t) => t * 1000), xl: 'x [mm]', yl: 'φ(x) [mrad]', cls: 'c4', fmt: (x) => n(x, 3) }) },
        { t: 'Průhybová čára y(x)', svg: S.plot({ x: dg.xs, y: dg.w, xl: 'x [mm]', yl: 'y(x) [mm] ↓', cls: 'c1', flip: true, fmt: (x) => n(x, 3) }) });
      return {
        pick, results: res, formulas: fm, notes, svgs,
        checks: [
          { l: 'Pevnost (σ ≤ R<sub>e</sub>/k)', actual: o.sig, allow, unit: 'MPa', k, kmin: v.k },
          { l: 'Průhyb (y<sub>max</sub> ≤ L/' + n(v.yr) + ')', actual: o.ymax, allow: yD, unit: 'mm' },
        ],
      };
    },
  });

  function scheme(v, sol) {
    const W = 680, H = 250, x0 = 60, x1 = 620, y = 118;
    const sx = (x) => x0 + ((x1 - x0) * x) / v.L;
    let b = S.rect(x0, y - 5, x1 - x0, 10, 'pt pf');
    sol.R.forEach((r, i) => {
      const X = sx(r.x), lab = 'ABC'[i];
      if (r.fix) b += S.wall(X, y - 46, y + 46, r.x < v.L / 2 ? 'l' : 'r');
      else b += i === 0 ? S.pin(X, y + 5) : S.roller(X, y + 5);
      b += S.arrow(X, y + 80, X, y + 34, 'rx') + S.text(X + 5, y + 78, 'R<tspan baseline-shift="sub" font-size="70%">' + lab + '</tspan> = ' + n(r.R / 1e3, 2) + ' kN', 'txr', X > W - 140 ? 'end' : 'start');
      if (r.fix) b += S.text(X + (r.x < v.L / 2 ? 6 : -6), y - 52, 'M<tspan baseline-shift="sub" font-size="70%">' + lab + '</tspan> = ' + n(-r.Mcw / 1e6, 2) + ' kN·m', 'txm', r.x < v.L / 2 ? 'start' : 'end');
      b += S.text(X, y - 12, lab, 'txa');
    });
    const qmax = Math.max(1e-9, ...sol.ld.Q.flatMap((q) => [Math.abs(q.q1), Math.abs(q.q2)]));
    sol.ld.Q.forEach((q) => {
      const h1 = 14 + (28 * Math.abs(q.q1)) / qmax, h2 = 14 + (28 * Math.abs(q.q2)) / qmax;
      const X1 = sx(q.x1), X2 = sx(q.x2);
      b += S.poly([[X1, y - 6], [X1, y - 6 - h1], [X2, y - 6 - h2], [X2, y - 6]], 'area c2') + S.line(X1, y - 6 - h1, X2, y - 6 - h2, 'fc');
      const nA = Math.max(2, Math.round((X2 - X1) / 32));
      for (let i = 0; i <= nA; i++) { const xx = X1 + ((X2 - X1) * i) / nA, hh = h1 + ((h2 - h1) * i) / nA; b += S.arrow(xx, y - 6 - hh, xx, y - 6, 'fc', 6); }
      b += S.text(X2, y - 12 - Math.max(h1, h2), q.q1 === q.q2 ? 'q = ' + n(q.q1) + ' kN/m' : 'q = ' + n(q.q1) + '→' + n(q.q2) + ' kN/m', 'txf', 'end');
    });
    sol.ld.F.forEach((p, i) => {
      const X = sx(p.x), dn = p.F >= 0;
      b += dn ? S.arrow(X, y - 90, X, y - 6, 'fc', 12) : S.arrow(X, y + 6 + 50, X, y + 6, 'fc', 12);
      b += S.text(X + 6, dn ? y - 80 : y + 52, 'F' + (i + 1) + ' = ' + n(Math.abs(p.F) / 1e3) + ' kN', 'txf', 'start');
    });
    sol.ld.M.forEach((m, i) => {
      const X = sx(m.x);
      b += m.M > 0 ? S.arc(X, y, 24, 330, 200, 'mo') : S.arc(X, y, 24, 200, 330, 'mo');
      b += S.text(X, y - 30, 'M' + (i + 1) + ' = ' + n(Math.abs(m.M) / 1e6) + ' kN·m', 'txm');
    });
    if (v.N) b += S.arrow(x1, y, x1 + 46 * Math.sign(v.N), y, 'fc', 10) + S.text(x1 + 10, y - 10, 'N', 'txf', 'start');
    b += S.dim(x0, y + 5, x1, y + 5, 'L = ' + n(v.L) + ' mm', -100);
    return S.svg(W, H + 20, b);
  }
})();
