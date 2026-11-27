/* C – Spoje a hřídelové spoje: skupina šroubů, pohybové šrouby, úsečová pera a klíny, drážkování,
   nalisované spoje, střižný kolík, nýty, pojistné kroužky. */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const D = SK.data;
  const tabOf = (id) => (SK.data.standards || []).find((t) => t.id === id) || { rows: [] };

  /* =========================== SKUPINA ŠROUBŮ =========================== */
  const FUB = { '4.6': [400, 240, 0.6], '5.6': [500, 300, 0.6], '8.8': [800, 640, 0.6], '10.9': [1000, 900, 0.5], '12.9': [1200, 1080, 0.5] };
  SK.register({
    id: 'sroub-skupina', cat: 'spoje', icon: 'bolt2', norm: 'ČSN EN 1993-1-8 (tab. 3.4)',
    title: 'Skupina šroubů – excentrické zatížení',
    sub: 'Pravoúhlý nebo kruhový rastr šroubů zatížený excentrickou silou v rovině (krut skupiny) i mimo rovinu (ohyb spoje); střih, tah a interakce dle EN 1993-1-8',
    keys: 'skupina sroubu excentricke zatizeni srouby v rovine mimo rovinu krut skupiny ohyb priruby konzola strih tah interakce',
    modes: [['check', 'Kontrola'], ['design', 'Návrh závitu']],
    inputs: [
      { sec: 'Rozmístění šroubů' },
      { id: 'pat', label: 'Rastr', type: 'select', value: 'rect', options: [['rect', 'Pravoúhlý rastr n_x × n_y'], ['circ', 'Kruhový – šrouby na roztečné kružnici']] },
      { id: 'nx', label: 'Počet šroubů ve vodorovné řadě', sym: 'n<sub>x</sub>', unit: '–', value: 2, pos: true, int: true, show: (v) => v.pat === 'rect' },
      { id: 'ny', label: 'Počet šroubů ve svislé řadě', sym: 'n<sub>y</sub>', unit: '–', value: 3, pos: true, int: true, show: (v) => v.pat === 'rect' },
      { id: 'px', label: 'Rozteč vodorovně', sym: 'p<sub>x</sub>', unit: 'mm', value: 80, pos: true, show: (v) => v.pat === 'rect' },
      { id: 'py', label: 'Rozteč svisle', sym: 'p<sub>y</sub>', unit: 'mm', value: 70, pos: true, show: (v) => v.pat === 'rect' },
      { id: 'nc', label: 'Počet šroubů', sym: 'n', unit: '–', value: 6, pos: true, int: true, show: (v) => v.pat === 'circ' },
      { id: 'Rc', label: 'Poloměr roztečné kružnice', sym: 'R', unit: 'mm', value: 80, pos: true, show: (v) => v.pat === 'circ' },
      { sec: 'Šrouby' },
      { id: 'thr', label: 'Závit', type: 'select', value: 'M16', options: D.threads.map((t) => [t.name, t.name]), show: (v) => v._mode === 'check' },
      { id: 'cls', label: 'Pevnostní třída', type: 'select', value: '8.8', options: Object.keys(FUB).map((k) => [k, k]) },
      { id: 'shank', label: 'Střižná rovina prochází', type: 'select', value: 'thread', options: [['thread', 'závitem (A = A_s)'], ['shank', 'dříkem (A = π·d²/4)']] },
      { id: 'm', label: 'Počet střižných rovin', sym: 'm', unit: '–', value: 1, pos: true, int: true },
      { id: 'gM2', label: 'Dílčí součinitel', sym: 'γ<sub>M2</sub>', unit: '–', value: 1.25, pos: true },
      { sec: 'Návrhové zatížení' },
      { id: 'Fx', label: 'Síla v rovině – vodorovná', sym: 'F<sub>x</sub>', unit: 'kN', value: 0, any: true },
      { id: 'Fy', label: 'Síla v rovině – svislá', sym: 'F<sub>y</sub>', unit: 'kN', value: 40, any: true },
      { id: 'ex', label: 'Excentricita síly od těžiště skupiny (vodorovně)', sym: 'e', unit: 'mm', value: 150, any: true },
      { id: 'Ft', label: 'Osová (tahová) síla kolmo k rovině', sym: 'N', unit: 'kN', value: 0, min: 0 },
      { id: 'Mb', label: 'Ohybový moment mimo rovinu (okolo vodorovné osy)', sym: 'M<sub>y</sub>', unit: 'kN·m', value: 0, any: true },
    ],
    compute(v) {
      const pts = [];
      if (v.pat === 'rect') for (let i = 0; i < v.nx; i++) for (let j = 0; j < v.ny; j++) pts.push({ x: (i - (v.nx - 1) / 2) * v.px, y: (j - (v.ny - 1) / 2) * v.py });
      else for (let i = 0; i < v.nc; i++) { const a = (i * 2 * PI) / v.nc; pts.push({ x: v.Rc * Math.cos(a), y: v.Rc * Math.sin(a) }); }
      const N0 = pts.length;
      const Sr2 = pts.reduce((s, p) => s + p.x * p.x + p.y * p.y, 0);
      const T = v.Fy * 1e3 * v.ex; // N·mm (Fx působí v těžišti)
      const ymin = Math.min(...pts.map((p) => p.y));
      const Sy2 = pts.reduce((s, p) => s + (p.y - ymin) ** 2, 0);
      const forces = pts.map((p) => {
        const vx = (v.Fx * 1e3) / N0 - (Sr2 ? (T * p.y) / Sr2 : 0), vy = (v.Fy * 1e3) / N0 + (Sr2 ? (T * p.x) / Sr2 : 0);
        const ft = (v.Ft * 1e3) / N0 + (Sy2 ? (Math.abs(v.Mb) * 1e6 * (p.y - ymin)) / Sy2 : 0);
        return { p, vx, vy, V: Math.hypot(vx, vy), Ft: ft };
      });
      const [fub, , av] = FUB[v.cls];
      const run = (th) => {
        const A = v.shank === 'shank' ? (PI * th.d * th.d) / 4 : th.As;
        const FvRd = (av * fub * A * v.m) / v.gM2, FtRd = (0.9 * fub * th.As) / v.gM2;
        let worst = null;
        forces.forEach((f) => { const u = f.V / FvRd + f.Ft / (1.4 * FtRd); if (!worst || u > worst.u) worst = Object.assign({ u }, f); });
        const vmax = Math.max(...forces.map((f) => f.V)), tmax = Math.max(...forces.map((f) => f.Ft));
        return { th, A, FvRd, FtRd, worst, vmax, tmax, ok: vmax <= FvRd && tmax <= FtRd && worst.u <= 1 };
      };
      let th = D.threads.find((t) => t.name === v.thr) || D.threads[8], pick = null;
      if (v._mode === 'design') { const f = D.threads.find((t) => run(t).ok); if (!f) throw new Error('Žádný závit do M64 nevyhovuje.'); th = f; pick = { l: 'Navržený závit', v: th.name + ' – ' + v.cls, s: N0 + ' šroubů' }; }
      const r = run(th);
      return {
        pick,
        results: [{ l: 'Max. smyková síla na šroub', s: 'F<sub>v,Ed</sub>', v: r.vmax / 1e3, u: 'kN', main: true }, { l: 'Max. tahová síla na šroub', s: 'F<sub>t,Ed</sub>', v: r.tmax / 1e3, u: 'kN', main: true },
          { l: 'Únosnost ve střihu', s: 'F<sub>v,Rd</sub>', v: r.FvRd / 1e3, u: 'kN' }, { l: 'Únosnost v tahu', s: 'F<sub>t,Rd</sub>', v: r.FtRd / 1e3, u: 'kN' }, { l: 'Interakce střih + tah', v: r.worst.u, u: '–', d: 3 },
          { l: 'Počet šroubů', s: 'n', v: N0, u: '' }, { l: 'Krouticí moment skupiny', s: 'T = F<sub>y</sub>·e', v: T / 1e6, u: 'kN·m', d: 3 }, { l: 'Σ r²', v: Sr2, u: 'mm²' }],
        checks: [{ l: 'Střih šroubu F<sub>v,Ed</sub> ≤ F<sub>v,Rd</sub>', actual: r.vmax / 1e3, allow: r.FvRd / 1e3, unit: 'kN' },
          ...(r.tmax > 0 ? [{ l: 'Tah šroubu F<sub>t,Ed</sub> ≤ F<sub>t,Rd</sub>', actual: r.tmax / 1e3, allow: r.FtRd / 1e3, unit: 'kN' }, { l: 'Interakce F<sub>v</sub>/F<sub>v,Rd</sub> + F<sub>t</sub>/(1,4·F<sub>t,Rd</sub>) ≤ 1', actual: r.worst.u, allow: 1, unit: '' }] : [])],
        formulas: [
          { t: 'Krut skupiny od excentrické síly', f: 'T = F<sub>y</sub>·e ; F<sub>i</sub> = F/n ⊕ T·r<sub>i</sub>/Σr²', s: `T = ${n(T / 1e6, 3)} kN·m ; Σr² = ${n(Sr2)} mm²` },
          { t: 'Tah od momentu mimo rovinu (otáčení kolem spodní řady)', f: 'F<sub>t,i</sub> = N/n + M·y<sub>i</sub>/Σy²', s: `Σy² = ${n(Sy2)} mm²` },
          { t: 'Únosnost šroubu ve střihu (EN 1993-1-8, tab. 3.4)', f: 'F<sub>v,Rd</sub> = α<sub>v</sub>·f<sub>ub</sub>·A·m/γ<sub>M2</sub>', s: `= ${n(av)}·${n(fub)}·${n(r.A, 1)}·${v.m}/${n(v.gM2)} = ${n(r.FvRd / 1e3)} kN` },
          { t: 'Únosnost šroubu v tahu', f: 'F<sub>t,Rd</sub> = 0,9·f<sub>ub</sub>·A<sub>s</sub>/γ<sub>M2</sub>', s: `= ${n(r.FtRd / 1e3)} kN` },
        ],
        notes: [{ type: 'info', t: 'Únosnost v otlačení spojovaných plechů (F<sub>b,Rd</sub>) a protlačení ověřte samostatně. Síla F<sub>x</sub> se uvažuje v těžišti skupiny.' }],
        svg: (() => {
          const W = 560, H = 300, xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
          const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 50) + Math.abs(v.ex);
          const sc = 200 / span, cx = 180, cy = 150, X = (x) => cx + x * sc, Y = (y) => cy - y * sc;
          let b = S.rect(X(Math.min(...xs)) - 30, Y(Math.max(...ys)) - 30, (Math.max(...xs) - Math.min(...xs)) * sc + 60, (Math.max(...ys) - Math.min(...ys)) * sc + 60, 'pt pf');
          const vm = Math.max(...forces.map((f) => f.V)) || 1;
          forces.forEach((f) => { b += S.circ(X(f.p.x), Y(f.p.y), 8, f === r.worst ? 'dot hl' : 'pt sec'); if (f.V) b += S.arrow(X(f.p.x), Y(f.p.y), X(f.p.x) + (f.vx / vm) * 40, Y(f.p.y) - (f.vy / vm) * 40, 'rx', 7); });
          b += S.line(cx - 20, cy, cx + 20, cy, 'cl') + S.line(cx, cy - 20, cx, cy + 20, 'cl');
          if (v.Fy) b += S.arrow(X(v.ex), cy - 60 * Math.sign(v.Fy), X(v.ex), cy, 'fc', 12) + S.text(X(v.ex) + 8, cy - 40, 'F<tspan baseline-shift="sub" font-size="70%">y</tspan>', 'txf', 'start') + S.dim(cx, cy + 10, X(v.ex), cy + 10, 'e = ' + n(v.ex), -30);
          b += S.text(W - 10, 24, N0 + '× ' + th.name + ' ' + v.cls, 'txa', 'end');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== POHYBOVÉ ŠROUBY =========================== */
  const trRows = () => tabOf('thr-tr').rows;
  SK.register({
    id: 'pohybovy-sroub', cat: 'spoje', icon: 'screw', norm: 'ISO 2901/2904 (Tr), DIN 513 (pilový)',
    title: 'Pohybové šrouby',
    sub: 'Lichoběžníkový Tr, plochý a pilový závit: samosvornost, účinnost při zvedání i spouštění, momenty v závitu a opěrné ploše, otlačení závitů matice, vzpěr vřetena',
    keys: 'pohybovy sroub vreteno trapezovy lichobeznikovy tr pilovy plochy zavit samosvornost ucinnost zvedak matice otlaceni vzper',
    modes: [['check', 'Kontrola'], ['design', 'Návrh závitu']],
    inputs: [
      { sec: 'Závit' },
      { id: 'prof', label: 'Profil závitu', type: 'select', value: 'tr', options: [['tr', 'Lichoběžníkový Tr (30°)'], ['saw', 'Pilový S (3° / 30°)'], ['flat', 'Plochý (0°)']] },
      { id: 'thr', label: 'Závit', type: 'select', value: 'Tr 32 × 6', options: () => trRows().map((r) => [r.name, r.name]), show: (v) => v._mode === 'check' },
      { id: 'starts', label: 'Počet chodů', sym: 'n<sub>ch</sub>', unit: '–', value: 1, pos: true, int: true },
      { id: 'mu', label: 'Součinitel tření v závitu', sym: 'μ', type: 'select', value: 0.1, options: [[0.05, '0,05 – mazáno, kalená ocel / bronz'], [0.08, '0,08 – ocel / bronz mazáno'], [0.1, '0,10 – ocel / bronz, běžné mazání'], [0.15, '0,15 – ocel / ocel mazáno'], [0.2, '0,20 – ocel / litina, suché']] },
      { sec: 'Zatížení a uložení' },
      { id: 'F', label: 'Osová síla (břemeno)', sym: 'F', unit: 'kN', value: 20, pos: true },
      { id: 'muc', label: 'Tření v opěrné ploše (0 = valivé ložisko)', sym: 'μ<sub>a</sub>', unit: '–', value: 0.12, min: 0 },
      { id: 'dc', label: 'Střední průměr opěrné plochy', sym: 'd<sub>a</sub>', unit: 'mm', value: 45, min: 0 },
      { id: 'm', label: 'Délka matice', sym: 'm', unit: 'mm', value: 48, pos: true },
      { id: 'pD', label: 'Dovolený tlak v závitu', sym: 'p<sub>D</sub>', type: 'select', value: 12, options: [[7, '7 MPa – ocel / bronz, častý pohyb'], [12, '12 MPa – ocel / bronz, občasný pohyb'], [18, '18 MPa – ocel / bronz, pomalý pohyb'], [6, '6 MPa – ocel / litina'], [10, '10 MPa – ocel / ocel (kalená)']] },
      { id: 'L', label: 'Volná délka vřetena (vzpěr)', sym: 'L', unit: 'mm', value: 600, pos: true },
      { id: 'cs', label: 'Uložení vřetena', type: 'select', value: 2, options: [[2, 'vetknuté – volné (ν = 2)'], [1, 'kloub – kloub (ν = 1)'], [0.7, 'vetknuté – kloub (ν = 0,7)'], [0.5, 'vetknuté – vetknuté (ν = 0,5)']] },
      SK.inMat('mat', 'Materiál vřetena', 'C45N'),
      { id: 'kv', label: 'Požadovaná bezpečnost ke vzpěru', sym: 'k<sub>v</sub>', unit: '–', value: 4, pos: true },
    ],
    compute(v) {
      const M = SK.mat(v.mat);
      const flank = v.prof === 'tr' ? 15 : v.prof === 'saw' ? 3 : 0;
      const run = (row) => {
        const P = row.P, d = row.d, d2 = row.d2, d3 = row.d3, H1 = row.H1 || 0.5 * P;
        const Ph = v.starts * P;
        const gam = Math.atan(Ph / (PI * d2)), phi = Math.atan(v.mu / Math.cos(SK.rad(flank)));
        const F = v.F * 1e3;
        const Mz = (F * d2) / 2 * Math.tan(gam + phi), Mzd = (F * d2) / 2 * Math.tan(phi - gam), Ma = (F * v.muc * v.dc) / 2;
        const eta = Math.tan(gam) / Math.tan(gam + phi), etaD = gam > phi ? Math.tan(gam - phi) / Math.tan(gam) : 0;
        const z = v.m / P, p = (F) / (PI * d2 * H1 * z);
        const A3 = (PI / 4) * d3 * d3, sig = F / A3, tau = Mz / ((PI * d3 ** 3) / 16), sred = Math.sqrt(sig * sig + 3 * tau * tau);
        const i = d3 / 4, Lk = v.cs * v.L, lam = Lk / i, sU = 0.8 * (M.Re || M.Rm / 2), lm = PI * Math.sqrt(M.E / sU);
        const skr = lam >= lm ? (PI * PI * M.E) / (lam * lam) : Math.min(M.Re || M.Rm, 1.32 * (M.Re || 0) - ((1.32 * (M.Re || 0) - sU) * lam) / lm);
        const Fkr = skr * A3, kv = Fkr / F;
        return { row, P, d, d2, d3, H1, Ph, gam, phi, Mz, Mzd, Ma, eta, etaD, z, p, A3, sig, tau, sred, lam, lm, Fkr, kv, ok: p <= v.pD && kv >= v.kv && sred <= (M.Re || M.Rm / 2) / 1.5 };
      };
      let row = trRows().find((r) => r.name === v.thr) || trRows()[10], pick = null;
      if (v._mode === 'design') { const f = trRows().find((r) => run(r).ok); if (!f) throw new Error('Žádný závit z tabulky nevyhovuje – prodlužte matici nebo zkraťte vřeteno.'); row = f; pick = { l: 'Navržený závit', v: row.name + (v.starts > 1 ? ` (P${row.P * v.starts}, ${v.starts}chodý)` : ''), s: 'vyhovuje otlačení, pevnosti a vzpěru' }; }
      const r = run(row);
      const self = r.gam < r.phi;
      return {
        pick,
        results: [{ l: 'Moment při zvedání (celkový)', s: 'M<sub>z</sub> + M<sub>a</sub>', v: (r.Mz + r.Ma) / 1000, u: 'N·m', main: true }, { l: 'Moment při spouštění (celkový)', s: 'M<sub>s</sub>', v: (r.Mzd + r.Ma) / 1000, u: 'N·m', main: true },
          { l: 'Samosvornost', t: self ? 'ANO (γ < φ′)' : 'NE (γ ≥ φ′)', st: self ? 'ok' : 'warn', main: true },
          { l: 'Účinnost při zvedání (závit)', s: 'η', v: r.eta * 100, u: '%', d: 1 }, { l: 'Celková účinnost vč. opěrné plochy', s: 'η<sub>c</sub>', v: ((v.F * 1e3 * r.Ph) / (2 * PI * (r.Mz + r.Ma))) * 100, u: '%', d: 1 },
          { l: 'Účinnost při zpětném chodu', s: 'η′', v: r.etaD * 100, u: '%', d: 1 }, { l: 'Úhel stoupání', s: 'γ', v: SK.deg(r.gam), u: '°', d: 3 }, { l: 'Redukovaný úhel tření', s: 'φ′', v: SK.deg(r.phi), u: '°', d: 3 },
          { l: 'Tlak v závitu matice', s: 'p', v: r.p, u: 'MPa' }, { l: 'Počet nosných závitů', s: 'z', v: r.z, u: '–', d: 1 }, { l: 'Redukované napětí vřetena', s: 'σ<sub>red</sub>', v: r.sred, u: 'MPa' },
          { l: 'Štíhlost vřetena', s: 'λ', v: r.lam, u: '–', d: 1 }, { l: 'Kritická síla', s: 'F<sub>kr</sub>', v: r.Fkr / 1000, u: 'kN' }, { l: 'Moment v závitu (zvedání)', s: 'M<sub>z</sub>', v: r.Mz / 1000, u: 'N·m' }, { l: 'Moment v opěrné ploše', s: 'M<sub>a</sub>', v: r.Ma / 1000, u: 'N·m' }],
        checks: [{ l: 'Otlačení závitů matice', actual: r.p, allow: v.pD, unit: 'MPa' }, { l: 'Pevnost vřetena (σ<sub>red</sub> ≤ R<sub>e</sub>/1,5)', actual: r.sred, allow: (M.Re || M.Rm / 2) / 1.5, unit: 'MPa' },
          { l: 'Vzpěr vřetena', k: r.kv, kmin: v.kv, text: 'F<sub>kr</sub> = ' + n(r.Fkr / 1000) + ' kN' }],
        formulas: [
          { t: 'Úhel stoupání (stoupání P<sub>h</sub> = n<sub>ch</sub>·P)', f: 'γ = arctg(P<sub>h</sub>/(π·d<sub>2</sub>))', s: `= arctg(${n(r.Ph)}/(π·${n(r.d2)})) = ${n(SK.deg(r.gam), 3)}°` },
          { t: 'Redukovaný úhel tření', f: 'φ′ = arctg(μ/cos(α/2))', s: `= ${n(SK.deg(r.phi), 3)}° (α/2 = ${flank}°)` },
          { t: 'Moment v závitu – zvedání / spouštění', f: 'M<sub>z</sub> = F·d<sub>2</sub>/2·tg(γ + φ′) ; M<sub>s</sub> = F·d<sub>2</sub>/2·tg(φ′ − γ)', s: `= ${n(r.Mz / 1000)} N·m ; ${n(r.Mzd / 1000)} N·m` },
          { t: 'Moment v opěrné ploše', f: 'M<sub>a</sub> = F·μ<sub>a</sub>·d<sub>a</sub>/2', s: `= ${n(r.Ma / 1000)} N·m` },
          { t: 'Účinnost a samosvornost', f: 'η = tg γ / tg(γ + φ′) ; samosvorný ⇔ γ < φ′', s: `η = ${n(r.eta * 100, 1)} %` },
          { t: 'Tlak v závitu matice', f: 'p = F / (π·d<sub>2</sub>·H<sub>1</sub>·z) ; z = m/P', s: `= ${n(r.p)} MPa` },
          { t: 'Napětí ve vřetenu', f: 'σ = F/A<sub>3</sub> ; τ = M<sub>z</sub>/(π·d<sub>3</sub>³/16) ; σ<sub>red</sub> = √(σ² + 3τ²)', s: `= ${n(r.sred)} MPa` },
          { t: 'Vzpěr vřetena (i = d<sub>3</sub>/4)', f: 'λ = ν·L/i ; F<sub>kr</sub> = σ<sub>kr</sub>·A<sub>3</sub>', s: `λ = ${n(r.lam, 1)} (λ<sub>m</sub> = ${n(r.lm, 1)}) ; F<sub>kr</sub> = ${n(r.Fkr / 1000)} kN` },
        ],
        notes: [{ type: 'info', t: 'Pilový a plochý závit používají rozměry Tr řady (orientačně); pro pilový závit S dle DIN 513 je tlaková plocha o cca 10 % větší.' }],
        svg: (() => {
          const W = 560, H = 290;
          let b = S.rect(200, 30, 40, 230, 'pt sec');
          for (let y = 40; y < 250; y += 12) b += S.line(200, y, 240, y + 6, 'pt thin');
          b += S.rect(160, 150, 120, 50, 'pt pf') + S.text(220, 180, 'matice m', 'txs');
          b += S.arrow(220, 0, 220, 28) + S.text(228, 16, 'F = ' + n(v.F) + ' kN', 'txf', 'start') + S.arc(220, 100, 34, 200, 330, 'mo') + S.text(262, 80, 'M<tspan baseline-shift="sub" font-size="70%">z</tspan>', 'txm', 'start');
          b += S.text(420, 100, row.name, 'txa') + S.text(420, 124, 'η = ' + n(r.eta * 100, 1) + ' %', 'tx') + S.text(420, 146, self ? 'samosvorný' : 'není samosvorný', self ? 'txr' : 'txf');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== ÚSEČOVÁ PERA A KLÍNY =========================== */
  const wkRows = () => tabOf('key-6888').rows;
  SK.register({
    id: 'klin', cat: 'hridele', icon: 'key', norm: 'DIN 6888, DIN 6886, DIN 268 / 271',
    title: 'Úsečová pera a klíny',
    sub: 'Úsečové pero Woodruff (otlačení, střih), podélný drážkový klín 1:100 (přenos třením, samosvornost, síla k vyražení), tangenciální klíny',
    keys: 'usecove pero woodruff klin drazkovy podelny klin sklon 1:100 tangencialni klin samosvornost',
    modes: [['woodruff', 'Úsečové pero'], ['taper', 'Podélný klín'], ['tang', 'Tangenciální klíny']],
    inputs: [
      { sec: 'Hřídel a zatížení' },
      { id: 'd', label: 'Průměr hřídele', sym: 'd', unit: 'mm', value: 30, pos: true },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 80, pos: true },
      { id: 'wk', label: 'Úsečové pero b × h × D', type: 'select', value: '8 × 11 × 28', modes: ['woodruff'], options: () => wkRows().map((r) => [r.name, r.name]) },
      { id: 'nw', label: 'Počet per (za sebou)', sym: 'n', unit: '–', value: 1, pos: true, int: true, modes: ['woodruff'] },
      { id: 'kb', label: 'Šířka klínu', sym: 'b', unit: 'mm', value: 8, pos: true, modes: ['taper'] },
      { id: 'kl', label: 'Nosná délka klínu', sym: 'l', unit: 'mm', value: 45, pos: true, modes: ['taper', 'tang'] },
      { id: 'f', label: 'Součinitel tření', sym: 'f', unit: '–', value: 0.15, pos: true, modes: ['taper'] },
      { id: 'tt', label: 'Výška tangenciálního klínu', sym: 't', unit: 'mm', value: 7, pos: true, modes: ['tang'] },
      { id: 'pD', label: 'Dovolený tlak', sym: 'p<sub>D</sub>', unit: 'MPa', value: 100, pos: true },
      { id: 'tD', label: 'Dovolené napětí ve střihu', sym: 'τ<sub>D</sub>', unit: 'MPa', value: 70, pos: true, modes: ['woodruff'] },
    ],
    compute(v) {
      const Mk = v.Mk * 1000, F = (2 * Mk) / v.d;
      if (v._mode === 'woodruff') {
        const r = wkRows().find((x) => x.name === v.wk) || wkRows()[0];
        const l = 2 * Math.sqrt(Math.max(r.t1 * (r.Dk - r.t1), 0));
        const hc = r.h - r.t1, p = F / (v.nw * l * hc), tau = F / (v.nw * l * r.b);
        const notes = [];
        if (v.d < r.dmin || v.d > r.dmax) notes.push({ type: 'warn', t: `Pero ${r.name} je určeno pro hřídele ${r.dmin}–${r.dmax} mm.` });
        return {
          results: [{ l: 'Tlak v náboji', s: 'p', v: p, u: 'MPa', main: true }, { l: 'Smyk v peru', s: 'τ', v: tau, u: 'MPa', main: true }, { l: 'Obvodová síla', s: 'F', v: F, u: 'N' },
            { l: 'Nosná délka (tětiva)', s: 'l', v: l, u: 'mm' }, { l: 'Výška styku v náboji', s: 'h − t₁', v: hc, u: 'mm' }],
          checks: [{ l: 'Otlačení náboje', actual: p, allow: v.pD, unit: 'MPa' }, { l: 'Střih pera', actual: tau, allow: v.tD, unit: 'MPa' }],
          formulas: [{ t: 'Délka pera na povrchu hřídele', f: 'l = 2·√(t₁·(D − t₁))', s: `= ${n(l)} mm` }, { t: 'Obvodová síla', f: 'F = 2·M<sub>k</sub>/d', s: `= ${n(F)} N` },
            { t: 'Tlak a smyk', f: 'p = F/(n·l·(h − t₁)) ; τ = F/(n·l·b)', s: `p = ${n(p)} MPa ; τ = ${n(tau)} MPa` }],
          notes, svg: S.svg(400, 220, S.circ(200, 130, 80, 'pt sec') + `<path class="pt pf" d="M${200 - (r.Dk * 2.2) / 2},${50 + r.t1 * 2.2} A${(r.Dk * 2.2) / 2},${(r.Dk * 2.2) / 2} 0 0 0 ${200 + (r.Dk * 2.2) / 2},${50 + r.t1 * 2.2} Z"/>` + S.text(200, 30, 'úsečové pero ' + r.name, 'txa')),
        };
      }
      if (v._mode === 'taper') {
        const alpha = Math.atan(1 / 100), Fn = Mk / (v.f * v.d); // přenos třením na obou plochách: M ≈ F_n·f·d
        const p = Fn / (v.kb * v.kl), Fdrive = Fn * (Math.tan(alpha) + 2 * v.f), Fout = Fn * (2 * v.f - Math.tan(alpha));
        const self = Math.tan(alpha) <= 2 * v.f;
        return {
          results: [{ l: 'Potřebná normálová síla klínu', s: 'F<sub>n</sub>', v: Fn, u: 'N', main: true }, { l: 'Tlak na klín', s: 'p', v: p, u: 'MPa', main: true }, { l: 'Síla k zaražení', s: 'F<sub>z</sub>', v: Fdrive, u: 'N' },
            { l: 'Síla k vyražení', s: 'F<sub>v</sub>', v: Fout, u: 'N' }, { l: 'Samosvornost', t: self ? 'ANO (tg α ≤ 2f)' : 'NE', st: self ? 'ok' : 'bad' }],
          checks: [{ l: 'Tlak na klín', actual: p, allow: v.pD, unit: 'MPa' }, { l: 'Samosvornost klínu', pass: self, text: 'tg α = 0,01 ≤ 2f = ' + n(2 * v.f) }],
          formulas: [{ t: 'Přenos momentu třením (klín tlačí náboj na hřídel)', f: 'M<sub>k</sub> ≈ F<sub>n</sub>·f·d', s: `F<sub>n</sub> = ${n(Fn)} N` }, { t: 'Síla k zaražení klínu 1 : 100', f: 'F<sub>z</sub> = F<sub>n</sub>·(tg α + 2f)', s: `= ${n(Fdrive)} N` },
            { t: 'Samosvornost', f: 'tg α ≤ 2·f', s: 'α = arctg(1/100) = 0,573°' }],
          notes: [{ type: 'info', t: 'Klíny vyvolávají excentricitu náboje – nevhodné pro rychloběžné a přesné převody.' }],
          svg: S.svg(400, 200, S.circ(200, 110, 70, 'pt sec') + S.poly([[160, 40], [240, 36], [240, 50], [160, 50]], 'pt pf') + S.text(200, 25, 'klín 1 : 100', 'txa')),
        };
      }
      const p = (2 * Mk) / (v.d * v.kl * v.tt * 2);
      return {
        results: [{ l: 'Tlak na boku tangenciálního klínu', s: 'p', v: p, u: 'MPa', main: true }, { l: 'Obvodová síla na jednu dvojici', s: 'F', v: Mk / v.d, u: 'N' }],
        checks: [{ l: 'Tlak na klín', actual: p, allow: v.pD, unit: 'MPa' }],
        formulas: [{ t: 'Dvě dvojice tangenciálních klínů pod úhlem 120°, každá přenáší polovinu momentu', f: 'p = 2·M<sub>k</sub>/(d·l·t·2)', s: `= ${n(p)} MPa` }],
        notes: [{ type: 'info', t: 'Tangenciální klíny (DIN 268/271) přenášejí velké a rázové momenty v obou směrech otáčení.' }],
        svg: S.svg(400, 220, S.circ(200, 120, 80, 'pt sec') + S.rect(185, 35, 30, 12, 'pt pf') + S.rect(255, 165, 28, 12, 'pt pf') + S.text(200, 20, 'tangenciální klíny 120°', 'txa')),
      };
    },
  });

  /* =========================== DRÁŽKOVÉ A POLYGONÁLNÍ SPOJE =========================== */
  const spRows = () => tabOf('spline-14').rows;
  SK.register({
    id: 'drazkovani', cat: 'hridele', icon: 'shaft', norm: 'ISO 14, DIN 5480, DIN 32711/32712',
    title: 'Drážkové a polygonální spoje',
    sub: 'Rovnoboké drážkování ISO 14, evolventní drážkování DIN 5480, polygony P3G a P4C – kontrola otlačení boků a střihu, potřebná délka náboje',
    keys: 'drazkovani drazkovy hridel rovnoboke iso 14 evolventni din 5480 polygon p3g p4c otlaceni',
    modes: [['iso14', 'Rovnoboké ISO 14'], ['din5480', 'Evolventní DIN 5480'], ['poly', 'Polygon P3G / P4C']],
    inputs: [
      { sec: 'Zatížení' },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 400, pos: true },
      { id: 'l', label: 'Nosná délka náboje', sym: 'l', unit: 'mm', value: 40, pos: true },
      { id: 'pD', label: 'Dovolený tlak', sym: 'p<sub>D</sub>', type: 'select', value: 100, options: [[150, '150 MPa – pevný spoj, kalené plochy'], [100, '100 MPa – pevný spoj, zušlechtěná ocel'], [60, '60 MPa – posuvný náboj bez zatížení při posuvu'], [20, '20 MPa – posuvný pod zatížením'], [50, '50 MPa – litinový náboj']] },
      { sec: 'Geometrie' },
      { id: 'spl', label: 'Drážkování N × d × D', type: 'select', value: '8 × 36 × 40', modes: ['iso14'], options: () => spRows().map((r) => [r.name, r.name + ' (' + r.ser + ')']) },
      { id: 'mod', label: 'Modul', sym: 'm', type: 'select', value: 2, modes: ['din5480'], options: [0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8].map((x) => [x, String(x).replace('.', ',')]) },
      { id: 'z', label: 'Počet zubů', sym: 'z', unit: '–', value: 18, pos: true, int: true, modes: ['din5480'] },
      { id: 'ptype', label: 'Typ polygonu', type: 'select', value: 'P3G', modes: ['poly'], options: [['P3G', 'P3G (DIN 32711)'], ['P4C', 'P4C (DIN 32712)']] },
      { id: 'd1', label: 'Jmenovitý průměr polygonu', sym: 'd<sub>1</sub>', unit: 'mm', value: 30, pos: true, modes: ['poly'] },
      { id: 'e', label: 'Excentricita (P3G) / výška (P4C)', sym: 'e', unit: 'mm', value: 1.0, pos: true, modes: ['poly'] },
      { id: 'phi', label: 'Součinitel nosnosti zubů', sym: 'φ', unit: '–', value: 0.75, pos: true, max: 1, show: (v) => v._mode !== 'poly' },
    ],
    compute(v) {
      const Mk = v.Mk * 1000;
      let p, form, res = [], extra = [];
      if (v._mode === 'iso14') {
        const r = spRows().find((x) => x.name === v.spl) || spRows()[0];
        const c = r.D <= 30 ? 0.3 : 0.4;
        const h = (r.D - r.d) / 2 - 2 * c, dm = (r.D + r.d) / 2;
        p = (2 * Mk) / (dm * h * v.l * r.N * v.phi);
        const lreq = (2 * Mk) / (dm * h * r.N * v.phi * v.pD);
        form = [{ t: 'Střední průměr a nosná výška', f: 'd<sub>m</sub> = (D + d)/2 ; h = (D − d)/2 − 2c', s: `d<sub>m</sub> = ${n(dm)} mm ; h = ${n(h, 2)} mm` },
          { t: 'Tlak na bocích', f: 'p = 2·M<sub>k</sub>/(d<sub>m</sub>·h·l·N·φ)', s: `= ${n(p)} MPa` }, { t: 'Potřebná délka náboje', f: 'l<sub>min</sub> = 2·M<sub>k</sub>/(d<sub>m</sub>·h·N·φ·p<sub>D</sub>)', s: `= ${n(lreq)} mm` }];
        res = [{ l: 'Minimální délka náboje', s: 'l<sub>min</sub>', v: lreq, u: 'mm' }, { l: 'Drážkování', t: `${r.N} × ${r.d} × ${r.D} (B = ${n(r.B)})` }];
      } else if (v._mode === 'din5480') {
        const d = v.mod * v.z, h = 0.9 * v.mod;
        p = (2 * Mk) / (d * h * v.l * v.z * v.phi);
        const lreq = (2 * Mk) / (d * h * v.z * v.phi * v.pD);
        form = [{ t: 'Roztečný průměr a nosná výška zubu', f: 'd = m·z ; h ≈ 0,9·m', s: `d = ${n(d)} mm ; h = ${n(h, 2)} mm` }, { t: 'Tlak na bocích', f: 'p = 2·M<sub>k</sub>/(d·h·l·z·φ)', s: `= ${n(p)} MPa` }, { t: 'Potřebná délka náboje', f: 'l<sub>min</sub>', s: `= ${n(lreq)} mm` }];
        res = [{ l: 'Minimální délka náboje', s: 'l<sub>min</sub>', v: lreq, u: 'mm' }, { l: 'Roztečný průměr', s: 'd', v: d, u: 'mm' }];
      } else {
        const d1 = v.d1, e = v.e;
        if (v.ptype === 'P3G') { p = Mk / (v.l * (0.75 * PI * e * d1 + 0.05 * d1 * d1)); form = [{ t: 'Tlak v náboji P3G (DIN 32711, Roloff/Matek)', f: 'p = M<sub>k</sub>/(l·(0,75·π·e·d<sub>1</sub> + 0,05·d<sub>1</sub>²))', s: `= ${n(p)} MPa` }]; }
        else { p = Mk / (v.l * (PI * e * d1 + 0.05 * d1 * d1)); form = [{ t: 'Tlak v náboji P4C (DIN 32712)', f: 'p = M<sub>k</sub>/(l·(π·e·d<sub>m</sub> + 0,05·d<sub>m</sub>²))', s: `= ${n(p)} MPa` }]; }
        extra.push({ type: 'info', t: 'Polygonální spoje jsou samostředicí bez vrubů; náboj kontrolujte i na roztržení (tloušťka stěny ≥ 0,2·d₁).' });
      }
      return {
        results: [{ l: 'Tlak na nosných plochách', s: 'p', v: p, u: 'MPa', main: true }, ...res],
        checks: [{ l: 'Otlačení boků / ploch', actual: p, allow: v.pD, unit: 'MPa' }],
        formulas: form, notes: extra,
        svg: (() => {
          const W = 400, H = 260, cx = 200, cy = 130;
          let b = '';
          if (v._mode === 'iso14') { const r = spRows().find((x) => x.name === v.spl) || spRows()[0], sc = 180 / r.D; const Ri = (r.d * sc) / 2, Ro = (r.D * sc) / 2, hb = (r.B * sc) / 2; const pts = []; for (let i = 0; i < r.N; i++) { const a0 = (i * 2 * PI) / r.N, ang = (rr, s) => a0 + s * Math.asin(Math.min(1, hb / rr)); pts.push([cx + Ri * Math.cos(ang(Ri, -1)), cy + Ri * Math.sin(ang(Ri, -1))], [cx + Ro * Math.cos(ang(Ro, -1)), cy + Ro * Math.sin(ang(Ro, -1))], [cx + Ro * Math.cos(ang(Ro, 1)), cy + Ro * Math.sin(ang(Ro, 1))], [cx + Ri * Math.cos(ang(Ri, 1)), cy + Ri * Math.sin(ang(Ri, 1))]); } b += S.poly(pts, 'pt sec'); }
          else if (v._mode === 'din5480') { const R = 90, z = v.z; const pts = []; for (let i = 0; i < z * 4; i++) { const a = (i / (z * 4)) * 2 * PI, rr = i % 4 < 2 ? R : R - 8; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } b += S.poly(pts, 'pt sec'); }
          else { const k = v.ptype === 'P3G' ? 3 : 4, R = 80, ee = Math.min(v.e * 6, 18); const pts = []; for (let i = 0; i <= 120; i++) { const t = (i / 120) * 2 * PI, rr = R + ee * Math.cos(k * t); pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); } b += S.poly(pts, 'pt sec'); }
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== NALISOVANÉ SPOJE =========================== */
  SK.register({
    id: 'nalisovany', cat: 'hridele', icon: 'press', norm: 'DIN 7190, Laméovy rovnice',
    title: 'Nalisované a tlakové (tepelně nasazené) spoje',
    sub: 'Měrný tlak ze zvoleného uložení ISO (s vyhlazením drsnosti R_z), přenášený moment a osová síla, lisovací síla, teplota ohřevu náboje, napětí v náboji a hřídeli',
    keys: 'nalisovany spoj lisovany tlakovy spoj presah ulozeni s6 u6 r6 drsnost rz ohrev naboje teplota montaze lisovaci sila lame',
    inputs: [
      { sec: 'Geometrie' },
      { id: 'd', label: 'Jmenovitý průměr spoje', sym: 'd', unit: 'mm', value: 50, pos: true },
      { id: 'di', label: 'Vnitřní průměr hřídele (0 = plný)', sym: 'd<sub>i</sub>', unit: 'mm', value: 0, min: 0 },
      { id: 'Da', label: 'Vnější průměr náboje', sym: 'D<sub>a</sub>', unit: 'mm', value: 90, pos: true },
      { id: 'l', label: 'Délka spoje', sym: 'l', unit: 'mm', value: 50, pos: true },
      { sec: 'Uložení a povrch' },
      { id: 'fit', label: 'Uložení', type: 'select', value: 'H7/u6', options: [['H7/p6', 'H7/p6'], ['H7/r6', 'H7/r6'], ['H7/s6', 'H7/s6'], ['H7/t6', 'H7/t6'], ['H7/u6', 'H7/u6'], ['H8/u8', 'H8/u8'], ['H8/x8', 'H8/x8'], ['H7/za7', 'H7/za7'], ['user', 'zadat přesah ručně']] },
      { id: 'Umin', label: 'Minimální přesah', sym: 'P<sub>min</sub>', unit: 'µm', value: 20, min: 0, show: (v) => v.fit === 'user' },
      { id: 'Umax', label: 'Maximální přesah', sym: 'P<sub>max</sub>', unit: 'µm', value: 60, min: 0, show: (v) => v.fit === 'user' },
      { id: 'Rz1', label: 'Drsnost hřídele', sym: 'R<sub>z1</sub>', unit: 'µm', value: 4, min: 0 },
      { id: 'Rz2', label: 'Drsnost díry náboje', sym: 'R<sub>z2</sub>', unit: 'µm', value: 6.3, min: 0 },
      { id: 'mu', label: 'Součinitel tření ve spoji', sym: 'μ', type: 'select', value: 0.12, options: [[0.08, '0,08 – lisování, mazáno'], [0.12, '0,12 – lisování za sucha'], [0.15, '0,15 – tepelné nasazení, odmaštěno'], [0.2, '0,20 – tepelné nasazení, ocel/ocel']] },
      { sec: 'Materiály a zatížení' },
      SK.inMat('mh', 'Materiál hřídele', '42CrMo4'),
      SK.inMat('mn', 'Materiál náboje', 'C45QT'),
      { id: 'Mk', label: 'Přenášený krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 400, min: 0 },
      { id: 'Fa', label: 'Přenášená osová síla', sym: 'F<sub>a</sub>', unit: 'kN', value: 0, min: 0 },
      { id: 'kp', label: 'Bezpečnost proti prokluzu', sym: 'k<sub>s</sub>', unit: '–', value: 1.5, pos: true },
      { id: 'Tr', label: 'Teplota okolí', sym: 't<sub>0</sub>', unit: '°C', value: 20, any: true },
    ],
    compute(v) {
      const Mh = SK.mat(v.mh), Mn = SK.mat(v.mn);
      let Umin = v.Umin, Umax = v.Umax;
      if (v.fit !== 'user') {
        const [hs, ss] = v.fit.split('/');
        const H = SK.data.iso286.hole(hs[0], hs.slice(1), v.d), s = SK.data.iso286.shaft(ss.replace(/\d+$/, ''), ss.match(/\d+$/)[0], v.d);
        if (!H || !s) throw new Error('Uložení není pro zadaný rozměr v ISO 286 definováno.');
        Umin = s.ei - H.ES; Umax = s.es - H.EI;
        if (Umin <= 0) throw new Error(`Uložení ${v.fit} nemá pro ⌀${v.d} mm zaručený přesah (P_min = ${n(Umin)} µm).`);
      }
      const smooth = 0.8 * (v.Rz1 + v.Rz2);
      const Ue = (U) => Math.max(U - smooth, 0) / 1000; // mm
      const Qa = v.d / v.Da, Qi = v.di / v.d;
      const K2 = (1 + Qa * Qa) / (1 - Qa * Qa) + Mn.nu, K1 = (1 + Qi * Qi) / (1 - Qi * Qi) - Mh.nu;
      const C = v.d * (K2 / Mn.E + K1 / Mh.E);
      const pmin = Ue(Umin) / C, pmax = Ue(Umax) / C;
      const A = PI * v.d * v.l;
      const MkT = (pmin * A * v.mu * v.d) / 2 / 1000, FaT = (pmin * A * v.mu) / 1000;
      const Mreq = Math.hypot(v.Mk, (v.Fa * 1000 * v.d) / 2 / 1000);
      const kS = MkT / Math.max(Mreq, 1e-9);
      const Fpress = (pmax * A * v.mu * 1.2) / 1000;
      const sTn = (pmax * (1 + Qa * Qa)) / (1 - Qa * Qa), sRn = -pmax;
      const sHn = Math.sqrt(sTn * sTn + sRn * sRn - sTn * sRn);
      const sTh = v.di > 0 ? (-2 * pmax) / (1 - Qi * Qi) : -pmax, sHh = Math.abs(sTh);
      const ReN = Mn.Re || Mn.Rm / 2, ReH = Mh.Re || Mh.Rm / 2;
      const clear = Math.max(0.001 * v.d, 0.01); // montážní vůle
      const dT = ((Umax / 1000 + clear) / (v.d * Mn.alpha * 1e-6));
      return {
        results: [{ l: 'Přenášený moment (při P<sub>min</sub>)', s: 'M<sub>k,T</sub>', v: MkT, u: 'N·m', main: true }, { l: 'Bezpečnost proti prokluzu', s: 'k<sub>s</sub>', v: kS, u: '–', d: 2, main: true },
          { l: 'Teplota ohřevu náboje', s: 't<sub>n</sub>', v: v.Tr + dT, u: '°C', main: true },
          { l: 'Přesah min / max', t: `${n(Umin)} / ${n(Umax)}`, u: 'µm' }, { l: 'Vyhlazení drsnosti', s: 'ΔU', v: smooth, u: 'µm', d: 1 },
          { l: 'Měrný tlak min', s: 'p<sub>min</sub>', v: pmin, u: 'MPa' }, { l: 'Měrný tlak max', s: 'p<sub>max</sub>', v: pmax, u: 'MPa' }, { l: 'Přenášená osová síla', s: 'F<sub>a,T</sub>', v: FaT, u: 'kN' },
          { l: 'Lisovací síla (max, μ·1,2)', s: 'F<sub>L</sub>', v: Fpress, u: 'kN' }, { l: 'Tečné napětí v náboji (díra)', s: 'σ<sub>t,n</sub>', v: sTn, u: 'MPa' }, { l: 'Redukované napětí náboje', s: 'σ<sub>red,n</sub>', v: sHn, u: 'MPa' }, { l: 'Napětí v hřídeli', s: 'σ<sub>t,h</sub>', v: sTh, u: 'MPa' }],
        checks: [{ l: 'Přenos zatížení (prokluz)', k: kS, kmin: v.kp, text: `${n(MkT)} / ${n(Mreq)} N·m` }, { l: 'Napětí v náboji (HMH ≤ R<sub>e</sub>)', actual: sHn, allow: ReN, unit: 'MPa', k: ReN / sHn, kmin: 1 },
          { l: 'Napětí v hřídeli (≤ R<sub>e</sub>)', actual: sHh, allow: ReH, unit: 'MPa' }],
        formulas: [
          { t: 'Účinný přesah (vyhlazení drsnosti DIN 7190)', f: 'U<sub>ef</sub> = U − 0,8·(R<sub>z1</sub> + R<sub>z2</sub>)', s: `U<sub>ef,min</sub> = ${n(Ue(Umin) * 1000)} µm ; U<sub>ef,max</sub> = ${n(Ue(Umax) * 1000)} µm` },
          { t: 'Lamé – měrný tlak ve spáře', f: 'p = U<sub>ef</sub>/(d·(K<sub>n</sub>/E<sub>n</sub> + K<sub>h</sub>/E<sub>h</sub>)) ; K<sub>n</sub> = (1+Q<sub>a</sub>²)/(1−Q<sub>a</sub>²) + μ<sub>n</sub> ; K<sub>h</sub> = (1+Q<sub>i</sub>²)/(1−Q<sub>i</sub>²) − μ<sub>h</sub>', s: `Q<sub>a</sub> = ${n(Qa, 3)} ; p<sub>min</sub> = ${n(pmin)} MPa ; p<sub>max</sub> = ${n(pmax)} MPa` },
          { t: 'Přenášený moment a osová síla', f: 'M<sub>k</sub> = p<sub>min</sub>·π·d·l·μ·d/2 ; F<sub>a</sub> = p<sub>min</sub>·π·d·l·μ', s: `= ${n(MkT)} N·m ; ${n(FaT)} kN` },
          { t: 'Napětí v náboji na průměru d', f: 'σ<sub>t</sub> = p·(1 + Q<sub>a</sub>²)/(1 − Q<sub>a</sub>²) ; σ<sub>r</sub> = −p', s: `σ<sub>t</sub> = ${n(sTn)} MPa ; σ<sub>red</sub> = ${n(sHn)} MPa` },
          { t: 'Teplota ohřevu náboje pro montáž', f: 'Δt = (U<sub>max</sub> + s<sub>m</sub>)/(α·d) ; s<sub>m</sub> ≈ 0,001·d', s: `Δt = ${n(dT, 1)} K → t = ${n(v.Tr + dT, 1)} °C` },
        ],
        notes: [{ type: 'info', t: 'Teplota ohřevu nemá překročit popouštěcí teplotu náboje (zušlechtěné oceli cca 250–300 °C). Alternativně lze hřídel podchladit (kapalný dusík −196 °C).' }],
        svg: (() => {
          const W = 500, H = 220, sc = 160 / v.Da, cy = 110, x0 = 120;
          const Ro = (v.Da * sc) / 2, Rd = (v.d * sc) / 2, Ri = (v.di * sc) / 2, l = v.l * sc * 1.5;
          let b = S.rect(x0, cy - Ro, l, Ro - Rd, 'pt pf') + S.rect(x0, cy + Rd, l, Ro - Rd, 'pt pf') + S.rect(x0 - 60, cy - Rd, l + 120, 2 * Rd, 'pt sec');
          if (Ri) b += S.rect(x0 - 60, cy - Ri, l + 120, 2 * Ri, 'pt bgf');
          b += S.line(x0 - 70, cy, x0 + l + 70, cy, 'cl') + S.dim(x0 + l + 80, cy + Rd, x0 + l + 80, cy - Rd, '⌀d = ' + n(v.d), -10) + S.dim(x0, cy + Ro + 6, x0 + l, cy + Ro + 6, 'l', -10);
          for (let i = 0; i <= 6; i++) { const x = x0 + (l * i) / 6; b += S.arrow(x, cy - Rd - 14, x, cy - Rd, 'rx', 6); }
          b += S.text(x0 + l / 2, cy - Ro - 8, 'p = ' + n(pmin, 0) + '–' + n(pmax, 0) + ' MPa', 'txr');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== POJISTNÝ STŘIŽNÝ KOLÍK =========================== */
  SK.register({
    id: 'strizny-kolik', cat: 'hridele', icon: 'pin', norm: '',
    title: 'Pojistný střižný kolík',
    sub: 'Přesný výpočet průměru kolíku, který se ustřihne při nastaveném přetížení (pojistná spojka); rozptyl meze pevnosti',
    keys: 'pojistny strizny kolik pretizeni pojistna spojka ustrizeni pevnost ve strihu',
    inputs: [
      { id: 'Mn', label: 'Jmenovitý krouticí moment', sym: 'M<sub>n</sub>', unit: 'N·m', value: 200, pos: true },
      { id: 'kp', label: 'Násobek přetížení pro ustřižení', sym: 'k<sub>p</sub>', unit: '–', value: 1.5, pos: true },
      { id: 'R', label: 'Poloměr umístění kolíku', sym: 'R', unit: 'mm', value: 40, pos: true },
      { id: 'i', label: 'Počet střižných ploch (celkem)', sym: 'i', unit: '–', value: 2, pos: true, int: true },
      SK.inMat('mat', 'Materiál kolíku', 'C45N'),
      { id: 'kt', label: 'Poměr pevnosti ve střihu τ_B/R_m', sym: 'τ<sub>B</sub>/R<sub>m</sub>', unit: '–', value: 0.8, pos: true },
      { id: 'sc', label: 'Rozptyl meze pevnosti', sym: '±', unit: '%', value: 10, min: 0 },
    ],
    compute(v) {
      const M = SK.mat(v.mat), tB = v.kt * M.Rm;
      const Mb = v.Mn * v.kp * 1000, F = Mb / v.R;
      const d = Math.sqrt((4 * F) / (v.i * PI * tB));
      const dStd = SK.data.stdPin.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));
      const Mreal = (v.i * PI * dStd * dStd / 4 * tB * v.R) / 1000;
      return {
        pick: { l: 'Průměr kolíku', v: '⌀ ' + n(d, 3) + ' mm', s: 'nejbližší normalizovaný ⌀' + n(dStd) + ' mm → ustřižení při ' + n(Mreal, 1) + ' N·m (' + n(Mreal / v.Mn, 2) + '× M_n)' },
        results: [{ l: 'Moment ustřižení', s: 'M<sub>B</sub>', v: Mb / 1000, u: 'N·m', main: true }, { l: 'Vypočtený průměr', s: 'd', v: d, u: 'mm', d: 3, main: true }, { l: 'Střižná síla', s: 'F<sub>B</sub>', v: F, u: 'N' },
          { l: 'Pevnost ve střihu', s: 'τ<sub>B</sub>', v: tB, u: 'MPa' }, { l: 'Rozsah momentu ustřižení (⌀' + n(dStd) + ')', t: `${n(Mreal * (1 - v.sc / 100), 1)} – ${n(Mreal * (1 + v.sc / 100), 1)}`, u: 'N·m' }],
        formulas: [{ t: 'Síla na kolík při ustřižení', f: 'F<sub>B</sub> = k<sub>p</sub>·M<sub>n</sub>/R', s: `= ${n(F)} N` }, { t: 'Průměr kolíku', f: 'd = √(4·F<sub>B</sub>/(i·π·τ<sub>B</sub>))', s: `= ${n(d, 3)} mm` }],
        notes: [{ type: 'info', t: 'Pro přesné ustřižení použijte kolík s vrubem (zápichem) v rovině střihu a kalená pouzdra; pevnost τ<sub>B</sub> ověřte zkouškou.' }],
      };
    },
  });

  /* =========================== NÝTOVÉ SPOJE =========================== */
  SK.register({
    id: 'nyty', cat: 'hridele', icon: 'pin', norm: 'ČSN EN 1993-1-8 (tab. 3.4), DIN 124',
    title: 'Nýtové spoje',
    sub: 'Jedno- i dvoustřižné, jedno- a víceřadé spoje: střih nýtů, otlačení plechů, zeslabení plechu (čistý průřez), účinnost spoje',
    keys: 'nyt nytovy spoj jednostrizny dvoustrizny rada strih otlaceni zeslabeni plechu ucinnost',
    inputs: [
      { sec: 'Spoj' },
      { id: 'd0', label: 'Průměr otvoru (nýtu po roznýtování)', sym: 'd<sub>0</sub>', unit: 'mm', value: 17, pos: true },
      { id: 'nr', label: 'Počet nýtů v jedné řadě', sym: 'n<sub>r</sub>', unit: '–', value: 3, pos: true, int: true },
      { id: 'rows', label: 'Počet řad', sym: 'r', unit: '–', value: 2, pos: true, int: true },
      { id: 'm', label: 'Střižnost', type: 'select', value: 1, options: [[1, 'jednostřižný (přeplátovaný)'], [2, 'dvoustřižný (s příložkami)']] },
      { id: 'b', label: 'Šířka plechu', sym: 'b', unit: 'mm', value: 200, pos: true },
      { id: 't', label: 'Tloušťka nejtenčího plechu', sym: 't<sub>min</sub>', unit: 'mm', value: 10, pos: true },
      { id: 'p', label: 'Rozteč nýtů v řadě', sym: 'p', unit: 'mm', value: 60, pos: true },
      { id: 'e', label: 'Vzdálenost od okraje (ve směru síly)', sym: 'e<sub>1</sub>', unit: 'mm', value: 35, pos: true },
      { sec: 'Zatížení a materiál' },
      { id: 'F', label: 'Návrhová síla', sym: 'F<sub>Ed</sub>', unit: 'kN', value: 250, pos: true },
      { id: 'fur', label: 'Pevnost nýtu', sym: 'f<sub>ur</sub>', unit: 'MPa', value: 400, pos: true },
      SK.inMat('mat', 'Materiál plechů', 'S235JR'),
      { id: 'gM2', label: 'Dílčí součinitel', sym: 'γ<sub>M2</sub>', unit: '–', value: 1.25, pos: true },
    ],
    compute(v) {
      const M = SK.mat(v.mat), fu = M.Rm, fy = M.Re || M.Rm / 2;
      const N = v.nr * v.rows, A0 = (PI * v.d0 * v.d0) / 4;
      const FvRd = (0.6 * v.fur * A0 * v.m) / v.gM2;
      const ad = Math.min(v.e / (3 * v.d0), v.p / (3 * v.d0) - 0.25, v.fur / fu, 1);
      const k1 = Math.min(2.8 * Math.min(v.e, v.p / 2) / v.d0 - 1.7, 2.5);
      const FbRd = (k1 * ad * fu * v.d0 * v.t) / v.gM2;
      const Anet = (v.b - v.nr * v.d0) * v.t, NuRd = (0.9 * Anet * fu) / v.gM2, NplRd = v.b * v.t * fy;
      const F1 = (v.F * 1e3) / N;
      const eff = Math.min(N * Math.min(FvRd, FbRd), NuRd) / (v.b * v.t * fu / v.gM2);
      return {
        results: [{ l: 'Síla na nýt', s: 'F<sub>1</sub>', v: F1 / 1000, u: 'kN', main: true }, { l: 'Únosnost nýtu ve střihu', s: 'F<sub>v,Rd</sub>', v: FvRd / 1000, u: 'kN', main: true }, { l: 'Únosnost v otlačení', s: 'F<sub>b,Rd</sub>', v: FbRd / 1000, u: 'kN', main: true },
          { l: 'Únosnost oslabeného průřezu', s: 'N<sub>u,Rd</sub>', v: NuRd / 1000, u: 'kN' }, { l: 'Účinnost spoje', s: 'φ', v: eff * 100, u: '%', d: 1 }, { l: 'Počet nýtů', s: 'n', v: N, u: '' }, { l: 'Čistý průřez plechu', s: 'A<sub>net</sub>', v: Anet, u: 'mm²' }],
        checks: [{ l: 'Střih nýtu', actual: F1 / 1000, allow: FvRd / 1000, unit: 'kN' }, { l: 'Otlačení plechu', actual: F1 / 1000, allow: FbRd / 1000, unit: 'kN' }, { l: 'Tah v oslabeném průřezu', actual: v.F, allow: NuRd / 1000, unit: 'kN' },
          { l: 'Rozteč p ≥ 2,2·d₀', pass: v.p >= 2.2 * v.d0, text: `${n(v.p)} ≥ ${n(2.2 * v.d0)} mm`, u: (2.2 * v.d0) / v.p }, { l: 'Okraj e₁ ≥ 1,2·d₀', pass: v.e >= 1.2 * v.d0, text: `${n(v.e)} ≥ ${n(1.2 * v.d0)} mm`, u: (1.2 * v.d0) / v.e }],
        formulas: [{ t: 'Únosnost nýtu ve střihu (EN 1993-1-8)', f: 'F<sub>v,Rd</sub> = 0,6·f<sub>ur</sub>·A<sub>0</sub>·m/γ<sub>M2</sub>', s: `= ${n(FvRd / 1000)} kN` },
          { t: 'Únosnost v otlačení', f: 'F<sub>b,Rd</sub> = k<sub>1</sub>·α<sub>b</sub>·f<sub>u</sub>·d<sub>0</sub>·t/γ<sub>M2</sub>', s: `k<sub>1</sub> = ${n(k1, 3)} ; α<sub>b</sub> = ${n(ad, 3)} → ${n(FbRd / 1000)} kN` },
          { t: 'Oslabený průřez', f: 'N<sub>u,Rd</sub> = 0,9·A<sub>net</sub>·f<sub>u</sub>/γ<sub>M2</sub> ; A<sub>net</sub> = (b − n<sub>r</sub>·d<sub>0</sub>)·t', s: `= ${n(NuRd / 1000)} kN` },
          { t: 'Účinnost spoje (vůči plnému plechu)', f: 'φ = min(n·F<sub>Rd</sub> ; N<sub>u,Rd</sub>)/(b·t·f<sub>u</sub>/γ<sub>M2</sub>)', s: `= ${n(eff * 100, 1)} %` }],
        notes: [{ type: 'info', t: 'Nýtované spoje se navrhují tak, aby rozhodovala únosnost nýtů; únosnost plného průřezu N<sub>pl,Rd</sub> = ' + n(NplRd / 1000) + ' kN.' }],
        svg: (() => {
          const W = 560, H = 220, sc = Math.min(1.4, 420 / ((v.rows - 1) * 2.5 * v.d0 + 2 * v.e + 40));
          let b = S.rect(40, 30, 300, v.b * sc * 0.8, 'pt pf') + S.rect(220, 30, 300, v.b * sc * 0.8, 'pt sec');
          for (let r = 0; r < v.rows; r++) for (let i = 0; i < v.nr; i++) b += S.circ(220 + v.e * sc + r * 3 * v.d0 * sc, 30 + ((i + 0.5) * v.b * sc * 0.8) / v.nr, (v.d0 * sc) / 2, 'pt bgf');
          b += S.arrow(40, 30 + v.b * sc * 0.4, 0, 30 + v.b * sc * 0.4) + S.arrow(520, 30 + v.b * sc * 0.4, 560, 30 + v.b * sc * 0.4) + S.text(540, 22 + v.b * sc * 0.4, 'F', 'txf');
          return S.svg(W, H, b);
        })(),
      };
    },
  });

  /* =========================== POJISTNÉ KROUŽKY =========================== */
  SK.register({
    id: 'seeger', cat: 'hridele', icon: 'bearing', norm: 'DIN 471, DIN 472',
    title: 'Pojistné kroužky Seeger',
    sub: 'Únosnost drážky a kroužku pro osovou sílu (DIN 471 pro hřídele, DIN 472 pro díry); rozměry drážky z tabulky',
    keys: 'seeger pojistny krouzek din 471 472 drazka osova sila unosnost',
    inputs: [
      { id: 'typ', label: 'Typ', type: 'select', value: 'shaft', options: [['shaft', 'Pro hřídele – DIN 471'], ['bore', 'Pro díry – DIN 472']] },
      { id: 'd471', label: 'Průměr hřídele', type: 'select', value: 30, show: (v) => v.typ === 'shaft', options: () => tabOf('seeger-471').rows.map((r) => [r.d1, '⌀' + r.d1 + ' mm']) },
      { id: 'd472', label: 'Průměr díry', type: 'select', value: 47, show: (v) => v.typ === 'bore', options: () => tabOf('seeger-472').rows.map((r) => [r.d1, '⌀' + r.d1 + ' mm']) },
      { id: 'F', label: 'Osová síla', sym: 'F<sub>a</sub>', unit: 'kN', value: 5, pos: true },
      SK.inMat('mat', 'Materiál hřídele / tělesa (drážka)', 'C45N'),
      { id: 'k', label: 'Bezpečnost', sym: 'k', unit: '–', value: 2, pos: true },
      { id: 'tB', label: 'Pevnost kroužku ve střihu', sym: 'τ<sub>B</sub>', unit: 'MPa', value: 900, pos: true },
    ],
    compute(v) {
      const shaft = v.typ === 'shaft';
      const r = tabOf(shaft ? 'seeger-471' : 'seeger-472').rows.find((x) => x.d1 === Number(shaft ? v.d471 : v.d472)) || tabOf('seeger-471').rows[0];
      const M = SK.mat(v.mat), Re = M.Re || M.Rm / 2;
      const tg = Math.abs(r.d1 - r.d2) / 2, dg = r.d2;
      const FN = (PI * dg * tg * Re) / (1.2 * v.k);
      const FR = (PI * r.d1 * r.s * v.tB) / v.k;
      const Fadm = Math.min(FN, FR);
      return {
        results: [{ l: 'Únosnost drážky', s: 'F<sub>N</sub>', v: FN / 1000, u: 'kN', main: true }, { l: 'Únosnost kroužku (střih)', s: 'F<sub>R</sub>', v: FR / 1000, u: 'kN', main: true }, { l: 'Rozhodující únosnost', s: 'F<sub>dov</sub>', v: Fadm / 1000, u: 'kN' },
          { l: 'Tloušťka kroužku', s: 's', v: r.s, u: 'mm' }, { l: 'Průměr drážky', s: 'd₂', v: r.d2, u: 'mm' }, { l: 'Šířka drážky', s: 'm', v: r.m, u: 'mm' }, { l: 'Hloubka drážky', s: 't', v: tg, u: 'mm', d: 2 }],
        checks: [{ l: 'Osová síla ≤ únosnost drážky i kroužku', actual: v.F, allow: Fadm / 1000, unit: 'kN' }],
        formulas: [{ t: 'Únosnost drážky (otlačení stěny drážky, orientačně)', f: 'F<sub>N</sub> = π·d₂·t·R<sub>e</sub>/(q·k), q = 1,2', s: `= ${n(FN / 1000)} kN` }, { t: 'Únosnost kroužku ve střihu', f: 'F<sub>R</sub> = π·d₁·s·τ<sub>B</sub>/k', s: `= ${n(FR / 1000)} kN` }],
        notes: [{ type: 'info', t: 'Orientační výpočet; katalogové únosnosti (Seeger, Würth) zohledňují ostrou hranu dosedací plochy a vůli. Při rotaci ověřte uvolňovací otáčky kroužku.' }],
        svg: S.svg(400, 200, S.circ(200, 100, 70, 'pt sec') + `<path class="pt" fill="none" style="stroke-width:7" d="M${200 + 76 * Math.cos(-1.2)},${100 + 76 * Math.sin(-1.2)} A76,76 0 1,0 ${200 + 76 * Math.cos(-1.94)},${100 + 76 * Math.sin(-1.94)}"/>` + S.text(200, 104, (shaft ? 'DIN 471 ⌀' : 'DIN 472 ⌀') + r.d1, 'txa')),
      };
    },
  });
})();
