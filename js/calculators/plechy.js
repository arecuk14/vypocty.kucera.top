/* F – Plechy: ohýbání (DIN 6935), stříhání a rozviny plášťů s exportem souřadnic */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const sheetMats = () => SK.matOptions((m) => /ocel|Ocel|hliník|Hliník|Měď|měď|Mosaz|mosaz/.test(m.cat || '') || /ocel|Ocel/.test(m.name || ''));
  const list = (s) => String(s || '').split(/[;\s]+/).map((x) => parseFloat(x.replace(',', '.'))).filter((x) => isFinite(x));

  /* ---------- společné: plocha, CSV, výkres rozvinu ---------- */
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
  const csv = (pts) => 'X;Y\n' + pts.map((p) => p[0].toFixed(3).replace('.', ',') + ';' + p[1].toFixed(3).replace('.', ',')).join('\n');
  function exportBtn(sets) {
    return (out) => {
      const bar = document.createElement('div');
      bar.className = 'o-actions';
      sets.forEach((st) => {
        const b = document.createElement('button');
        b.className = 'btn';
        b.type = 'button';
        b.textContent = '⬇ CSV souřadnic – ' + st.t;
        b.addEventListener('click', () => SK.store.download(st.file, csv(st.pts), 'text/csv'));
        bar.appendChild(b);
      });
      out.insertBefore(bar, out.firstChild);
    };
  }
  /* výkres rozvinu: obrys (uzavřený), pomocné čáry, kóty celkových rozměrů */
  function patternSvg(P, extra = [], opt = {}) {
    const all = P.concat(...extra.map((e) => e.pts || []));
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const W = 640, H = opt.h || 320, m = 40;
    const sc = Math.min((W - 2 * m) / Math.max(x1 - x0, 1e-6), (H - 2 * m) / Math.max(y1 - y0, 1e-6));
    const T = (p) => [m + (p[0] - x0) * sc, H - m - (p[1] - y0) * sc];
    let b = S.poly(P.map(T), 'pt pf');
    extra.forEach((e) => { if (e.lines) e.lines.forEach((l) => { b += S.line(...T(l[0]), ...T(l[1]), e.cls || 'pt thin'); }); if (e.pts) b += (e.closed ? S.poly : S.pline)(e.pts.map(T), e.cls || 'pt'); });
    b += S.dim(m, H - m, m + (x1 - x0) * sc, H - m, n(x1 - x0, 1), 22);
    b += S.dim(m + (x1 - x0) * sc, H - m, m + (x1 - x0) * sc, H - m - (y1 - y0) * sc, n(y1 - y0, 1), -18);
    return S.svg(W, H + 10, b);
  }
  const coordTable = (pts, t, step) => {
    const k = step || Math.max(1, Math.ceil(pts.length / 40));
    const rows = [];
    for (let i = 0; i < pts.length; i += k) rows.push([i + 1, n(pts[i][0], 2), n(pts[i][1], 2)]);
    return { t, head: ['Bod', 'X [mm]', 'Y [mm]'], rows, note: (k > 1 ? 'Zobrazen každý ' + k + '. bod z ' + pts.length + '; ' : '') + 'kompletní seznam souřadnic stáhnete tlačítkem CSV nahoře.' };
  };

  /* =========================== OHÝBÁNÍ A STŘÍHÁNÍ =========================== */
  SK.register({
    id: 'plech-ohyb', cat: 'plechy', icon: 'sheet', norm: 'DIN 6935, VDI 3389',
    title: 'Ohýbání plechu – rozvinutá délka, síla ohybu a stříhání',
    sub: 'Součinitel k / K-faktor dle DIN 6935, vyrovnání v, BA a BD, rozvinutá délka profilu s více ohyby, min. poloměr, odpružení, síla ohybu ve V-matrici a střižná síla',
    keys: 'ohyb plechu rozvinuta delka k faktor din 6935 vyrovnani ohybu bend allowance bend deduction ohybova sila v matrice ohranovacka odpruzeni strizna sila strihani',
    inputs: [
      { sec: 'Plech' },
      { id: 'mat', label: 'Materiál', type: 'select', value: 'S235JR', options: sheetMats },
      { id: 't', label: 'Tloušťka plechu', sym: 's', unit: 'mm', value: 2, pos: true },
      { id: 'r', label: 'Vnitřní poloměr ohybu', sym: 'r', unit: 'mm', value: 2, pos: true },
      { id: 'kmode', label: 'Součinitel polohy neutrální vrstvy', type: 'select', value: 'din', options: [['din', 'dle DIN 6935: k = 0,65 + 0,5·log(r/s)'], ['user', 'zadat K-faktor ručně']] },
      { id: 'K', label: 'K-faktor (poloha neutrální vrstvy / s)', sym: 'K', unit: '–', value: 0.4, min: 0.2, max: 0.5, show: (v) => v.kmode === 'user' },
      { sec: 'Profil (vnější rozměry k průsečíkům)' },
      { id: 'legs', label: 'Délky ramen (oddělené mezerou / středníkem)', type: 'text', value: '40 60 40' },
      { id: 'angs', label: 'Úhly ohybu – odklon od přímky [°] (záporné = opačný směr)', type: 'text', value: '90 90' },
      { sec: 'Ohraňování a stříhání' },
      { id: 'Lb', label: 'Délka ohybové hrany', sym: 'L<sub>b</sub>', unit: 'mm', value: 500, pos: true },
      { id: 'W', label: 'Šířka V-matrice (0 = doporučená)', sym: 'W', unit: 'mm', value: 0, min: 0 },
      { id: 'Lc', label: 'Délka střihu (obvod výstřižku)', sym: 'L<sub>s</sub>', unit: 'mm', value: 800, min: 0 },
    ],
    compute(v) {
      const M = SK.mat(v.mat), s = v.t, r = v.r;
      const legs = list(v.legs), angs = list(v.angs);
      if (legs.length < 2) throw new Error('Zadejte alespoň dvě délky ramen.');
      if (angs.length !== legs.length - 1) throw new Error(`Počet úhlů musí být o 1 menší než počet ramen (${legs.length - 1}).`);
      const kdin = Math.min(1, 0.65 + 0.5 * Math.log10(r / s));
      const K = v.kmode === 'user' ? v.K : kdin / 2;
      const bends = angs.map((a) => {
        const d = Math.abs(a), dr = SK.rad(d);
        const BA = dr * (r + K * s);
        const OSSB = (r + s) * Math.tan(dr / 2);
        const vv = d <= 90 ? BA - 2 * OSSB : d < 165 ? BA - 2 * (r + s) : 0;
        return { a, d, BA, OSSB, BD: 2 * OSSB - BA, v: d >= 165 ? BA - 2 * (r + s) : vv };
      });
      const L = legs.reduce((x, y) => x + y, 0) + bends.reduce((x, b) => x + b.v, 0);
      // min. poloměr dle tažnosti, odpružení
      const A5 = M.A5 || 20, rminT = Math.max(0, 50 / A5 - 1) * s;
      const Rn = r + s / 2, q = (r * M.Re) / (M.E * s);
      const Ks = 4 * q ** 3 - 3 * q + 1, Rf = r / Math.max(Ks, 0.05);
      const dsp = bends.length ? bends[0].d * (1 / Math.max(Ks, 0.05) - 1) * Ks : 0;
      // ohraňování
      const Wrec = s <= 3 ? 8 * s : s <= 10 ? 10 * s : 12 * s, W = v.W || Math.round(Wrec);
      const F = (1.33 * v.Lb * s * s * M.Rm) / W / 1000;
      const bmin = 0.7 * W;
      const Fs = (v.Lc * s * 0.8 * M.Rm) / 1000;
      // výkres profilu
      let dir = 0, p = [0, 0];
      const pts = [p.slice()];
      legs.forEach((l, i) => { p = [p[0] + l * Math.cos(dir), p[1] + l * Math.sin(dir)]; pts.push(p.slice()); if (i < angs.length) dir += SK.rad(angs[i]); });
      const flatLines = [];
      let acc = 0;
      legs.forEach((l, i) => { if (i < bends.length) { const xa = acc + l - bends[i].OSSB * (bends[i].d <= 90 ? 1 : 0) - (bends[i].d > 90 ? r + s : 0); flatLines.push([[xa, 0], [xa, 1]], [[xa + bends[i].BA, 0], [xa + bends[i].BA, 1]]); acc += l + bends[i].v; } });
      const notes = [];
      if (r < rminT) notes.push({ type: 'warn', t: `Vnitřní poloměr r = ${n(r)} mm je menší než orientační minimum ${n(rminT, 1)} mm (z tažnosti A = ${n(A5)} %) – hrozí trhliny na vnější straně ohybu; ohýbejte napříč směru válcování.` });
      if (legs.some((l) => l - (r + s) < bmin)) notes.push({ type: 'warn', t: `Některé rameno je kratší než min. délka příruby ≈ 0,7·W = ${n(bmin, 1)} mm pro matrici W = ${n(W)} mm.` });
      notes.push({ type: 'info', t: 'Délky ramen jsou vnější rozměry dle výkresu: pro úhly odklonu do 90° k průsečíku vnějších ploch, pro tupé ohyby (odklon > 90°) k tečně oblouku – shodně s DIN 6935.' });
      const W2 = 640, H2 = 260;
      const xs = pts.map((q2) => q2[0]), ys = pts.map((q2) => q2[1]);
      const sc = Math.min((W2 - 80) / Math.max(Math.max(...xs) - Math.min(...xs), 1), (H2 - 60) / Math.max(Math.max(...ys) - Math.min(...ys), 1));
      const Tp = (q2) => [40 + (q2[0] - Math.min(...xs)) * sc, H2 - 30 - (q2[1] - Math.min(...ys)) * sc];
      let prof = S.pline(pts.map(Tp), 'pt thick');
      legs.forEach((l, i) => { const a = Tp(pts[i]), b2 = Tp(pts[i + 1]); prof += S.text((a[0] + b2[0]) / 2 + 6, (a[1] + b2[1]) / 2 - 6, n(l), 'txa', 'start'); });
      const flatH = Math.max(L * 0.12, 10);
      return {
        results: [{ l: 'Rozvinutá délka', s: 'L', v: L, u: 'mm', d: 2, main: true }, { l: 'K-faktor', s: 'K', v: K, u: '–', d: 3, main: true }, { l: 'Síla ohybu (V-matrice)', s: 'F', v: F, u: 'kN', d: 1, main: true },
          { l: 'Součinitel DIN 6935', s: 'k', v: kdin, u: '–', d: 3 }, { l: 'Šířka V-matrice', s: 'W', v: W, u: 'mm', d: 0 }, { l: 'Min. délka příruby', s: 'b<sub>min</sub>', v: bmin, u: 'mm', d: 1 },
          { l: 'Orientační min. poloměr', s: 'r<sub>min</sub>', v: rminT, u: 'mm', d: 1 }, { l: 'Poměr odpružení', s: 'K<sub>s</sub> = r/r<sub>f</sub>', v: Ks, u: '–', d: 4 }, { l: 'Poloměr po odpružení', s: 'r<sub>f</sub>', v: Rf, u: 'mm', d: 2 },
          { l: 'Odpružení 1. ohybu (orientačně)', s: 'Δφ', v: dsp, u: '°', d: 2 }, { l: 'Střižná síla', s: 'F<sub>s</sub>', v: Fs, u: 'kN', d: 1 }, { l: 'Poloměr neutrální vrstvy', s: 'r<sub>n</sub>', v: r + K * s, u: 'mm', d: 3 }],
        checks: [{ l: 'Vnitřní poloměr r ≥ r<sub>min</sub>', pass: r >= rminT, text: `${n(r)} ≥ ${n(rminT, 1)} mm`, u: rminT / r }],
        tables: [{ t: 'Ohyby', head: ['Ohyb', 'Odklon [°]', 'BA [mm]', 'OSSB [mm]', 'BD [mm]', 'v (DIN 6935) [mm]'], rows: bends.map((b, i) => [i + 1, n(b.a, 1), n(b.BA, 3), n(b.OSSB, 3), n(b.BD, 3), n(b.v, 3)]) }],
        formulas: [{ t: 'Součinitel polohy neutrální vrstvy (DIN 6935, r/s ≤ 5)', f: 'k = 0,65 + 0,5·log(r/s) ; K = k/2', s: `k = ${n(kdin, 4)} ; K = ${n(K, 4)}` },
          { t: 'Délka neutrální vrstvy oblouku (bend allowance)', f: 'BA = π·φ/180·(r + K·s)', s: bends.map((b) => n(b.BA, 3)).join(' ; ') + ' mm' },
          { t: 'Vyrovnání ohybu dle DIN 6935', f: 'φ ≤ 90°: v = BA − 2(r + s)·tg(φ/2) ; 90° &lt; φ &lt; 165°: v = BA − 2(r + s)', s: bends.map((b) => n(b.v, 3)).join(' ; ') + ' mm' },
          { t: 'Rozvinutá délka', f: 'L = Σ a<sub>i</sub> + Σ v<sub>i</sub>', s: `= ${n(legs.reduce((x, y) => x + y, 0), 2)} + (${n(bends.reduce((x, b) => x + b.v, 0), 3)}) = ${n(L, 2)} mm` },
          { t: 'Odpružení', f: 'r/r<sub>f</sub> = 4·(r·R<sub>e</sub>/(E·s))³ − 3·(r·R<sub>e</sub>/(E·s)) + 1', s: `= ${n(Ks, 4)}` },
          { t: 'Síla ohybu ve V-matrici', f: 'F = 1,33·L<sub>b</sub>·s²·R<sub>m</sub>/W', s: `= 1,33·${n(v.Lb)}·${n(s)}²·${n(M.Rm)}/${n(W)} = ${n(F, 1)} kN` },
          { t: 'Střižná síla', f: 'F<sub>s</sub> = L<sub>s</sub>·s·τ<sub>s</sub> ; τ<sub>s</sub> ≈ 0,8·R<sub>m</sub>', s: `= ${n(Fs, 1)} kN` }],
        notes,
        svgs: [{ t: 'Profil', svg: S.svg(W2, H2, prof) },
          { t: 'Rozvin s čarami ohybu (pásmo oblouku)', svg: patternSvg([[0, 0], [L, 0], [L, flatH], [0, flatH]], [{ lines: flatLines.map((l) => [l[0], [l[1][0], flatH]]), cls: 'cl' }], { h: 160 }) }],
      };
    },
  });

  /* =========================== ROZVINY PLÁŠŤŮ =========================== */
  const N = 72;
  // rozvin válcového pláště: délky površek h(θ), θ = 0..2π, x = R·θ
  function cylPattern(R, hf, base = null) {
    const top = [], bot = [];
    for (let i = 0; i <= N; i++) { const th = (2 * PI * i) / N; top.push([R * th, hf(th)]); if (base) bot.push([R * th, base(th)]); }
    if (!base) bot.push([0, 0], [2 * PI * R, 0]);
    return { P: bot.concat(top.reverse()), top: top.slice().reverse(), bot };
  }
  // přechod: rozvin triangulací pásu bodů (spodní / horní řetězec) se střídáním
  function stripUnfold(seq) {
    // seq: [{p3:[x,y,z], side:'b'|'t'}], začíná b, t
    const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    let B = { p: seq[0].p3, q: [0, 0] }, T = { p: seq[1].p3, q: [0, d3(seq[0].p3, seq[1].p3)] };
    const bot = [B.q], top = [T.q], lines = [[B.q, T.q]];
    for (let i = 2; i < seq.length; i++) {
      const P3 = seq[i].p3, dB = d3(B.p, P3), dT = d3(T.p, P3);
      const ex = [T.q[0] - B.q[0], T.q[1] - B.q[1]], L = Math.hypot(...ex), ux = [ex[0] / L, ex[1] / L];
      const a = (dB * dB - dT * dT + L * L) / (2 * L), h = Math.sqrt(Math.max(dB * dB - a * a, 0));
      const q = [B.q[0] + a * ux[0] + h * ux[1], B.q[1] + a * ux[1] - h * ux[0]]; // vpravo od B→T
      if (seq[i].side === 'b') { lines.push([q, T.q]); B = { p: P3, q }; bot.push(q); } else { lines.push([q, B.q]); T = { p: P3, q }; top.push(q); }
    }
    return { bot, top, lines };
  }

  SK.register({
    id: 'rozviny', cat: 'plechy', icon: 'unroll', norm: '',
    title: 'Rozviny plášťů a přechodů',
    sub: 'Šikmo seříznutá roura, komolý kužel, segmentové koleno, T-kus (i excentrický a šikmý) s otvorem v hlavní rouře, Y-kus (kalhoty), přechod čtyřhran–kruh – výkres rozvinu, tabulka a CSV souřadnic [X, Y], plocha a hmotnost',
    keys: 'rozvin plaste roura seriznuta kuzel komoly koleno segmentove t kus odbocka y kus kalhoty prechod ctyrhran kruh triangulace csv souradnice',
    modes: [['cut', 'Seříznutá roura'], ['cone', 'Komolý kužel'], ['elbow', 'Segmentové koleno'], ['tee', 'T-kus / odbočka'], ['yk', 'Y-kus (kalhoty)'], ['trans', 'Přechod čtyřhran–kruh']],
    inputs: [
      { sec: 'Plech' },
      { id: 'mat', label: 'Materiál', type: 'select', value: 'S235JR', options: sheetMats },
      { id: 't', label: 'Tloušťka plechu', sym: 's', unit: 'mm', value: 2, pos: true },
      { id: 'ref', label: 'Rozvinout na průměr', type: 'select', value: 'mean', options: [['mean', 'střední (D − s) – doporučeno'], ['out', 'vnější D'], ['in', 'vnitřní D − 2s']], modes: ['cut', 'elbow', 'tee', 'yk', 'cone'] },
      { sec: 'Rozměry' },
      { id: 'D', label: 'Vnější průměr roury', sym: 'D', unit: 'mm', value: 200, pos: true, modes: ['cut', 'elbow', 'tee', 'yk'] },
      { id: 'h', label: 'Nejkratší výška površky', sym: 'h', unit: 'mm', value: 100, min: 0, modes: ['cut'] },
      { id: 'cut', label: 'Úhel seříznutí (od kolmého řezu)', sym: 'α', unit: '°', value: 30, min: 0, max: 75, modes: ['cut'] },
      { id: 'D1', label: 'Dolní průměr (vnější)', sym: 'D<sub>1</sub>', unit: 'mm', value: 300, pos: true, modes: ['cone'] },
      { id: 'D2', label: 'Horní průměr (vnější)', sym: 'D<sub>2</sub>', unit: 'mm', value: 150, pos: true, modes: ['cone'] },
      { id: 'H', label: 'Výška', sym: 'H', unit: 'mm', value: 200, pos: true, modes: ['cone', 'trans'] },
      { id: 'Rb', label: 'Poloměr kolena (k ose)', sym: 'R', unit: 'mm', value: 300, pos: true, modes: ['elbow'] },
      { id: 'ang', label: 'Úhel kolena', sym: 'θ', unit: '°', value: 90, min: 10, max: 180, modes: ['elbow'] },
      { id: 'ns', label: 'Počet segmentů (vč. 2 polovičních koncových)', sym: 'n', unit: '–', value: 4, int: true, min: 2, max: 12, modes: ['elbow'] },
      { id: 'Dh', label: 'Průměr hlavní roury (vnější)', sym: 'D<sub>h</sub>', unit: 'mm', value: 300, pos: true, modes: ['tee'] },
      { id: 'e', label: 'Excentricita odbočky', sym: 'e', unit: 'mm', value: 0, any: true, modes: ['tee'] },
      { id: 'tang', label: 'Úhel odbočky k hlavní rouře', sym: 'β', unit: '°', value: 90, min: 30, max: 90, modes: ['tee'] },
      { id: 'Hb', label: 'Výška odbočky nad osou hlavní roury (na ose odbočky)', sym: 'H<sub>o</sub>', unit: 'mm', value: 300, pos: true, modes: ['tee'] },
      { id: 'ya', label: 'Úhel větve od svislé osy', sym: 'α', unit: '°', value: 30, min: 10, max: 60, modes: ['yk'] },
      { id: 'yl', label: 'Délka větve (od průsečíku os)', sym: 'L<sub>v</sub>', unit: 'mm', value: 300, pos: true, modes: ['yk'] },
      { id: 'yt', label: 'Délka kmene (od průsečíku os)', sym: 'L<sub>k</sub>', unit: 'mm', value: 200, pos: true, modes: ['yk'] },
      { id: 'a', label: 'Čtyřhran – strana a (osa x)', sym: 'a', unit: 'mm', value: 400, pos: true, modes: ['trans'] },
      { id: 'b', label: 'Čtyřhran – strana b (osa y)', sym: 'b', unit: 'mm', value: 300, pos: true, modes: ['trans'] },
      { id: 'Dc', label: 'Průměr kruhu', sym: 'D', unit: 'mm', value: 200, pos: true, modes: ['trans'] },
      { id: 'ex', label: 'Posun středu kruhu v x', sym: 'e<sub>x</sub>', unit: 'mm', value: 0, any: true, modes: ['trans'] },
      { id: 'ey', label: 'Posun středu kruhu v y', sym: 'e<sub>y</sub>', unit: 'mm', value: 0, any: true, modes: ['trans'] },
      { id: 'kq', label: 'Dělení kruhu na čtvrtinu', sym: 'k', unit: '–', value: 6, int: true, min: 2, max: 24, modes: ['trans'] },
    ],
    compute(v) {
      const M = SK.mat(v.mat), s = v.t;
      const rd = (Dout) => (v.ref === 'out' ? Dout : v.ref === 'in' ? Dout - 2 * s : Dout - s) / 2;
      const mass = (A) => (A * s * M.rho) / 1e9;
      const out = (o) => {
        const A = o.A !== undefined ? o.A : area(o.P);
        o.results.push({ l: 'Plocha rozvinu' + (o.cnt > 1 ? ' (1 kus)' : ''), s: 'A', v: A / 1e6, u: 'm²', d: 4 }, { l: 'Hmotnost' + (o.cnt > 1 ? ' (1 kus)' : ''), s: 'm', v: mass(A), u: 'kg', d: 3 });
        if (o.cnt > 1) o.results.push({ l: 'Hmotnost celkem (' + o.cnt + ' ks)', s: 'm<sub>c</sub>', v: mass(A) * o.cnt, u: 'kg', d: 3 });
        return {
          results: o.results, formulas: o.formulas, notes: o.notes || [],
          tables: (o.tables || []).concat(o.sets.map((st) => coordTable(st.pts, 'Souřadnice – ' + st.t))),
          svgs: o.svgs, onRender: exportBtn(o.sets),
        };
      };
      if (v._mode === 'cut') {
        const R = rd(v.D), ta = Math.tan(SK.rad(v.cut));
        const pat = cylPattern(R, (th) => v.h + R * (1 - Math.cos(th)) * ta);
        const hmax = v.h + 2 * R * ta;
        return out({ P: pat.P, sets: [{ t: 'obrys', file: 'rozvin-seriznuta-roura.csv', pts: pat.P }],
          results: [{ l: 'Délka rozvinu', s: 'L = π·d<sub>r</sub>', v: 2 * PI * R, u: 'mm', d: 2, main: true }, { l: 'Max. výška površky', s: 'h<sub>max</sub>', v: hmax, u: 'mm', d: 2, main: true }, { l: 'Průměr rozvinu', s: 'd<sub>r</sub>', v: 2 * R, u: 'mm', d: 2 }],
          formulas: [{ t: 'Výška površky', f: 'h(θ) = h + r·(1 − cos θ)·tg α ; x = r·θ', s: `h<sub>max</sub> = ${n(hmax, 2)} mm` }],
          svgs: [{ t: 'Rozvin pláště', svg: patternSvg(pat.P) }] });
      }
      if (v._mode === 'cone') {
        const r1 = rd(v.D1), r2 = rd(v.D2);
        const Ls = Math.hypot(v.H, r1 - r2);
        if (Math.abs(r1 - r2) < 1e-6) { const P = [[0, 0], [2 * PI * r1, 0], [2 * PI * r1, v.H], [0, v.H]]; return out({ P, sets: [{ t: 'obrys', file: 'rozvin-valec.csv', pts: P }], results: [{ l: 'Válec – obdélník', t: n(2 * PI * r1, 2) + ' × ' + n(v.H, 2), u: 'mm', main: true }], formulas: [], svgs: [{ t: 'Rozvin', svg: patternSvg(P) }] }); }
        const ra = Math.max(r1, r2), rb = Math.min(r1, r2);
        const Ro = (ra * Ls) / (ra - rb), Ri = Ro - Ls, phi = (2 * PI * ra) / Ro;
        const arcO = [], arcI = [];
        for (let i = 0; i <= N; i++) { const a = -phi / 2 + (phi * i) / N + PI / 2; arcO.push([Ro * Math.cos(a), Ro * Math.sin(a)]); arcI.push([Ri * Math.cos(a), Ri * Math.sin(a)]); }
        const P = arcO.concat(arcI.reverse());
        const A = (phi / 2) * (Ro * Ro - Ri * Ri);
        const chord = 2 * Ro * Math.sin(Math.min(phi, PI) / 2);
        return out({ P, A, sets: [{ t: 'obrys', file: 'rozvin-komoly-kuzel.csv', pts: P }],
          results: [{ l: 'Vnější poloměr výseče', s: 'R<sub>1</sub>', v: Ro, u: 'mm', d: 2, main: true }, { l: 'Vnitřní poloměr výseče', s: 'R<sub>2</sub>', v: Ri, u: 'mm', d: 2, main: true }, { l: 'Středový úhel výseče', s: 'φ', v: SK.deg(phi), u: '°', d: 3, main: true },
            { l: 'Délka površky', s: 's<sub>p</sub>', v: Ls, u: 'mm', d: 2 }, { l: 'Poloviční vrcholový úhel', s: 'γ', v: SK.deg(Math.atan((ra - rb) / v.H)), u: '°', d: 3 }, { l: 'Tětiva vnějšího oblouku', s: 't', v: chord, u: 'mm', d: 2 }],
          formulas: [{ t: 'Površka a poloměry výseče', f: 's<sub>p</sub> = √(H² + (r₁ − r₂)²) ; R₁ = r₁·s<sub>p</sub>/(r₁ − r₂) ; R₂ = R₁ − s<sub>p</sub>', s: `R₁ = ${n(Ro, 2)} ; R₂ = ${n(Ri, 2)} mm` },
            { t: 'Středový úhel', f: 'φ = 360°·r₁/R₁', s: `= ${n(SK.deg(phi), 3)}°` }],
          notes: phi > 2 * PI * 0.98 ? [{ type: 'warn', t: 'Výseč je téměř celý kruh – zvažte rozdělení pláště na 2 díly.' }] : [],
          svgs: [{ t: 'Rozvin pláště kužele', svg: patternSvg(P, [{ lines: [[arcO[0], [0, 0]], [arcO[N], [0, 0]]], cls: 'cl' }]) }] });
      }
      if (v._mode === 'elbow') {
        const R = rd(v.D), nseg = v.ns, half = SK.rad(v.ang) / (2 * (nseg - 1));
        if (v.Rb <= v.D / 2) throw new Error('Poloměr kolena musí být větší než poloměr roury.');
        const ta = Math.tan(half);
        const pat = cylPattern(R, (th) => (v.Rb - R * Math.cos(th)) * ta);
        const full = cylPattern(R, (th) => (v.Rb - R * Math.cos(th)) * ta, (th) => -(v.Rb - R * Math.cos(th)) * ta);
        return out({ P: pat.P, cnt: 2, sets: [{ t: 'poloviční segment', file: 'koleno-polovicni-segment.csv', pts: pat.P }, { t: 'celý segment', file: 'koleno-cely-segment.csv', pts: full.P }],
          results: [{ l: 'Úhel řezu polovičního segmentu', s: 'φ/2', v: SK.deg(half), u: '°', d: 3, main: true }, { l: 'Počet celých segmentů', v: nseg - 2, u: 'ks', main: true },
            { l: 'Výška pol. segmentu vnitřní / vnější', t: n((v.Rb - R) * ta, 2) + ' / ' + n((v.Rb + R) * ta, 2), u: 'mm' }, { l: 'Délka rozvinu', s: 'π·d<sub>r</sub>', v: 2 * PI * R, u: 'mm', d: 2 },
            { l: 'Plocha celého segmentu', v: area(full.P) / 1e6, u: 'm²', d: 4 }, { l: 'Hmotnost celého kolena', v: mass(2 * area(pat.P) + (nseg - 2) * area(full.P)), u: 'kg', d: 3 }],
          formulas: [{ t: 'Úhel polovičního segmentu', f: 'φ/2 = θ/(2·(n − 1))', s: `= ${n(SK.deg(half), 3)}°` }, { t: 'Výška površky', f: 'h(θ) = (R − r·cos θ)·tg(φ/2)' }],
          notes: [{ type: 'info', t: `Koleno se skládá ze 2 polovičních koncových segmentů a ${nseg - 2} celých segmentů (celý = 2 poloviční zrcadlově). Segmenty střídavě pootočte o 180°, aby se šev neopakoval na stejné straně.` }],
          svgs: [{ t: 'Rozvin polovičního segmentu', svg: patternSvg(pat.P) }, { t: 'Rozvin celého segmentu', svg: patternSvg(full.P) },
            { t: 'Pohled na koleno', svg: (() => { const W = 360, H = 300, sc = 220 / (v.Rb + v.D), ox = 60, oy = 260; let b = ''; const seg = (aa, bb) => { const rr1 = (v.Rb - R) / Math.cos((bb - aa) / 2), rr2 = (v.Rb + R) / Math.cos((bb - aa) / 2); return [[rr1, aa], [rr2, aa], [rr2, bb], [rr1, bb]].map(([rr, ang]) => [ox + (rr * Math.cos(ang)) * sc, oy - rr * Math.sin(ang) * sc]); }; const edges = [0]; for (let i = 0; i < nseg - 1; i++) edges.push(half + i * 2 * half); edges.push(SK.rad(v.ang)); for (let i = 0; i < edges.length - 1; i++) b += S.poly(seg(edges[i], edges[i + 1]), 'pt pf'); b += S.circ(ox, oy, 3, 'pt'); return S.svg(W, H, b); })() }] });
      }
      if (v._mode === 'tee') {
        const r = rd(v.D), Rh = v.Dh / 2 - (v.ref === 'out' ? 0 : v.ref === 'in' ? s : s / 2);
        if (Math.abs(v.e) + r > Rh + 1e-9) throw new Error('Odbočka přesahuje hlavní rouru: |e| + d/2 musí být ≤ D_h/2.');
        const be = SK.rad(v.tang);
        // hlavní roura: osa x, odbočka: osa a = (cos β, 0, sin β) z bodu (0, e, 0)
        const a = [Math.cos(be), 0, Math.sin(be)], u = [Math.sin(be), 0, -Math.cos(be)], w = [0, 1, 0];
        const branch = [], hole = [];
        const sOf = (th) => {
          const c = [u[0] * r * Math.cos(th) + w[0] * r * Math.sin(th), v.e + r * Math.sin(th), u[2] * r * Math.cos(th)];
          // (c_y + s a_y)² + (c_z + s a_z)² = Rh²  ;  a_y = 0
          const z2 = Rh * Rh - c[1] * c[1];
          const sv = (Math.sqrt(Math.max(z2, 0)) - c[2]) / a[2];
          const P = [c[0] + sv * a[0], c[1], c[2] + sv * a[2]];
          return { sv, P };
        };
        for (let i = 0; i <= N; i++) {
          const th = (2 * PI * i) / N, q = sOf(th);
          branch.push([r * th, v.Hb - q.sv]);
          hole.push([q.P[0], Rh * Math.atan2(q.P[1], q.P[2])]);
        }
        // obrys rozvinu odbočky: horní řez y = Hb, spodní křivka y = Hb − délka → posun tak, aby min = 0
        const lens = branch.map((p) => p[1]);
        const Lmin = Math.min(...lens), Lmax = Math.max(...lens);
        const curve = branch.map((p) => [p[0], Lmax - p[1]]);
        const PO = curve.concat([[2 * PI * r, Lmax], [0, Lmax]]);
        const hx = hole.map((p) => p[0]), hy = hole.map((p) => p[1]);
        return out({ P: PO, sets: [{ t: 'odbočka', file: 'rozvin-odbocka.csv', pts: PO }, { t: 'otvor v hlavní rouře', file: 'otvor-hlavni-roura.csv', pts: hole }],
          results: [{ l: 'Délka površky odbočky min / max', t: n(Lmin, 2) + ' / ' + n(Lmax, 2), u: 'mm', main: true }, { l: 'Otvor – rozměr podél osy', v: Math.max(...hx) - Math.min(...hx), u: 'mm', d: 2, main: true }, { l: 'Otvor – rozvinutá šířka po obvodu', v: Math.max(...hy) - Math.min(...hy), u: 'mm', d: 2, main: true },
            { l: 'Délka rozvinu odbočky', s: 'π·d<sub>r</sub>', v: 2 * PI * r, u: 'mm', d: 2 }, { l: 'Plocha otvoru (rozvinutá)', v: area(hole) / 1e6, u: 'm²', d: 5 }],
          formulas: [{ t: 'Průnik válců', f: 'bod odbočky P(θ, s) = (0, e, 0) + r·(cos θ·u + sin θ·w) + s·a ; (P<sub>y</sub>)² + (P<sub>z</sub>)² = R<sub>h</sub>²', s: 'délka površky = H<sub>o</sub> − s(θ) ; otvor: x = P<sub>x</sub>, y = R<sub>h</sub>·atan2(P<sub>y</sub>, P<sub>z</sub>)' }],
          notes: [{ type: 'info', t: 'Pro svařované T-kusy se tloušťka plechu zohledňuje rozvinem na střední průměr; u odbočky nasazené na hlavní rouru (bez průniku do otvoru) volte vnitřní průměr odbočky a vnější hlavní roury.' }],
          svgs: [{ t: 'Rozvin odbočky', svg: patternSvg(PO) }, { t: 'Rozvin otvoru v hlavní rouře', svg: patternSvg(hole, [], { h: 240 }) }] });
      }
      if (v._mode === 'yk') {
        const r = rd(v.D), al = SK.rad(v.ya);
        // větev: osa a = (sin α, 0, cos α), u = (cos α, 0, −sin α), kmen: osa b = (0, 0, −1)
        const leg = cylPattern(r, (th) => { const ct = Math.cos(th);
          const ua = [Math.cos(al), 0, -Math.sin(al)], aa = [Math.sin(al), 0, Math.cos(al)], bb = [0, 0, -1];
          const amb = [aa[0] - bb[0], aa[1] - bb[1], aa[2] - bb[2]], ab = aa[0] * bb[0] + aa[1] * bb[1] + aa[2] * bb[2];
          const sA = (-r * ct * (ua[0] * amb[0] + ua[2] * amb[2])) / (1 - ab);
          const sB = (-r * ct * Math.cos(al)) / Math.sin(al);
          return v.yl - Math.max(sA, sB); });
        const trunk = cylPattern(r, (th) => v.yt - (r * Math.abs(Math.cos(th)) * Math.sin(al)) / (1 + Math.cos(al)));
        return out({ P: leg.P, cnt: 2, sets: [{ t: 'větev', file: 'ykus-vetev.csv', pts: leg.P }, { t: 'kmen', file: 'ykus-kmen.csv', pts: trunk.P }],
          results: [{ l: 'Úhel mezi větvemi', s: '2α', v: 2 * v.ya, u: '°', main: true }, { l: 'Max. délka površky větve', v: Math.max(...leg.top.map((p) => p[1])), u: 'mm', d: 2, main: true }, { l: 'Min. délka površky větve', v: Math.min(...leg.top.map((p) => p[1])), u: 'mm', d: 2 },
            { l: 'Délka površky kmene min / max', t: n(Math.min(...trunk.top.map((p) => p[1])), 2) + ' / ' + n(Math.max(...trunk.top.map((p) => p[1])), 2), u: 'mm' }, { l: 'Plocha kmene', v: area(trunk.P) / 1e6, u: 'm²', d: 4 }, { l: 'Hmotnost kmene', v: mass(area(trunk.P)), u: 'kg', d: 3 }],
          formulas: [{ t: 'Rovinné průniky stejných průměrů', f: 'větev/kmen: rovina půlící úhel os ; větev/větev: rovina symetrie x = 0', s: 'délka površky = L − max(s<sub>A</sub>(θ), s<sub>B</sub>(θ))' }],
          notes: [{ type: 'info', t: 'Y-kus ze tří rour stejného průměru, osy se protínají v jednom bodě. Rozvin větve platí pro obě větve (zrcadlově); šev volte na vnější straně (θ = 0).' }],
          svgs: [{ t: 'Rozvin větve (2×)', svg: patternSvg(leg.P) }, { t: 'Rozvin kmene', svg: patternSvg(trunk.P) }] });
      }
      // přechod čtyřhran – kruh
      const k = v.kq, R = v.Dc / 2, a = v.a / 2, b = v.b / 2, H = v.H;
      const C = (ang) => [v.ex + R * Math.cos(ang), v.ey + R * Math.sin(ang), H];
      const K = [[a, -b, 0], [a, b, 0], [-a, b, 0], [-a, -b, 0]];
      const seq = [{ p3: [v.ex, -b, 0], side: 'b' }, { p3: C(-PI / 2), side: 't' }, { p3: K[0], side: 'b' }];
      for (let q = 0; q < 4; q++) {
        const a0 = -PI / 2 + (q * PI) / 2;
        for (let j = 1; j <= k; j++) seq.push({ p3: C(a0 + (j * PI) / 2 / k), side: 't' });
        seq.push({ p3: q < 3 ? K[q + 1] : [v.ex, -b, 0], side: 'b' });
      }
      const st = stripUnfold(seq);
      const P = st.bot.concat(st.top.slice().reverse());
      const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const tl = [];
      for (let j = 0; j <= k; j++) tl.push([j, n(SK.deg(-PI / 2 + (j * PI) / 2 / k) + 90, 1), n(d3(K[0], C(-PI / 2 + (j * PI) / 2 / k)), 2), n(d3(K[1], C((j * PI) / 2 / k)), 2)]);
      return out({ P, sets: [{ t: 'přechod (celý, šev uprostřed strany b)', file: 'prechod-ctyrhran-kruh.csv', pts: P }],
        results: [{ l: 'Rozměry rozvinu (obalový obdélník)', t: n(Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])), 1) + ' × ' + n(Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1])), 1), u: 'mm', main: true },
          { l: 'Počet trojúhelníků triangulace', v: seq.length - 2, u: '–', main: true }, { l: 'Výška boční plochy (střed strany a)', v: Math.hypot(H, a - (R - v.ex)), u: 'mm', d: 2 }],
        formulas: [{ t: 'Triangulace', f: 'skutečná délka hrany l = √(Δx² + Δy² + H²) ; trojúhelníky se postupně skládají do roviny ze známých délek tří stran' }],
        tables: [{ t: 'Skutečné délky hran (1. a 2. roh)', head: ['j', 'Úhel na kruhu [°]', 'K₁–C<sub>j</sub> [mm]', 'K₂–C<sub>j</sub> [mm]'], rows: tl }],
        notes: [{ type: 'info', t: 'Rozvin je pro střední plochu plechu (zadávejte rozměry ke střednici). Tenké čáry ve výkrese jsou ohybové linie triangulace – ohýbají se jen mírně, hrany u rohů čtyřhranu jsou ostré ohyby.' }, { type: 'info', t: 'Skutečné délky hran z rohů: viz tabulka (j = dělicí bod kruhu, úhel od záporné osy y).' }],
        svgs: [{ t: 'Rozvin přechodu (celý)', svg: patternSvg(P, [{ lines: st.lines, cls: 'pt thin' }], { h: 360 }) },
          { t: 'Půdorys', svg: (() => { const W = 360, H2 = 280, sc = 220 / Math.max(v.a, v.b, v.Dc); const cx = 180, cy = 140; let bb = S.rect(cx - a * sc, cy - b * sc, 2 * a * sc, 2 * b * sc, 'pt'); bb += S.circ(cx + v.ex * sc, cy - v.ey * sc, R * sc, 'pt'); for (let q = 0; q < 4; q++) for (let j = 0; j <= k; j++) { const c = C(-PI / 2 + (q * PI) / 2 + (j * PI) / 2 / k); bb += S.line(cx + K[q][0] * sc, cy - K[q][1] * sc, cx + c[0] * sc, cy - c[1] * sc, 'pt thin'); } return S.svg(W, H2, bb); })() }],
      });
    },
  });
})();
