/* A2 – Ohyb a průřezové charakteristiky */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n;

  SK.register({
    id: 'prurezy', cat: 'pevnost', icon: 'section',
    title: 'Ohyb a průřezové charakteristiky',
    sub: 'S, těžiště, I, D<sub>yz</sub>, W<sub>o</sub>, i – základní, složené i válcované profily; prostý a šikmý ohyb, smykové napětí od posouvající síly',
    keys: 'ohyb prurez kvadraticky moment setrvacnosti modul tezište ipe heb upe profil uhelnik jakl',
    modes: [['check', 'Kontrola'], ['design', 'Návrh průřezu']],
    inputs: [
      { sec: 'Průřez' },
      ...SK.secInputs({ design: true, value: 'IPE' }),
      { sec: 'Ohybové zatížení' },
      { id: 'Mo', label: 'Ohybový moment', sym: 'M<sub>o</sub>', unit: 'N·m', value: 30000, min: 0 },
      { id: 'axis', label: 'Osa ohybu', type: 'select', options: [['y', 'y – vodorovná (svislé zatížení)'], ['z', 'z – svislá (vodorovné zatížení)'], ['skew', 'šikmý ohyb (rovina zatížení pod úhlem φ)']], value: 'y' },
      { id: 'phi', label: 'Úhel roviny zatížení od svislice', sym: 'φ', unit: '°', value: 15, any: true, show: (v) => v.axis === 'skew' },
      { id: 'V', label: 'Posouvající síla (v rovině zatížení)', sym: 'T', unit: 'N', value: 0, min: 0 },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 1.5, pos: true },
      { type: 'note', text: (v) => (v._mode === 'design' && !SK.secDesignable(v.s_shape) ? 'Návrh je dostupný pro kruh, mezikruží, obdélník a válcované profily – u tohoto tvaru se provádí kontrola zadaných rozměrů.' : SK.matInfo(SK.mat(v.mat))) },
    ],
    compute(v) {
      const M = SK.mat(v.mat), L = SK.limits(M);
      const lim = L.t, allow = lim / v.k;
      const Mo = v.Mo * 1000; // N·mm
      const ax = v.axis;
      const fm = [], notes = [];
      let sec, pick = null, table = null;
      const ph = SK.rad(v.phi || 0);
      const isRound = (s) => ['kruh', 'mezikruzi', 'trubka'].includes(s.drawShape && s.drawShape !== 'prof' ? s.drawShape : s.shape);
      const sigOf = (s) => (ax === 'skew' ? (isRound(s) ? Mo / s.Wy : (Math.abs(Mo * Math.cos(ph)) / s.Wy + Math.abs(Mo * Math.sin(ph)) / s.Wz)) : Mo / (ax === 'y' ? s.Wy : s.Wz));
      const Wof = (s) => Mo / Math.max(sigOf(s), 1e-12);
      if (v._mode === 'design' && SK.secDesignable(v.s_shape)) {
        const Wreq = Mo / allow;
        fm.push({ t: 'Dovolené napětí v ohybu', f: `σ<sub>Do</sub> = ${L.tN} / k<sub>min</sub>`, s: `= ${n(lim)} / ${n(v.k)} = ${n(allow)} MPa` });
        fm.push({ t: 'Potřebný průřezový modul', f: 'W<sub>o,min</sub> = M<sub>o</sub> / σ<sub>Do</sub>', s: `= ${n(Mo)} / ${n(allow)} = ${n(Wreq)} mm³` });
        const r = SK.secDesign(v, 's_', (s) => sigOf(s) <= allow);
        sec = r.sec;
        pick = { l: 'Navržený průřez', v: sec.name, s: `W<sub>o,${ax}</sub> = ${n(Wof(sec))} mm³ ≥ ${n(Wreq)} mm³` };
        if (!r.found) notes.push({ type: 'bad', t: 'Žádný průřez z vestavěné řady nevyhovuje – zvolte jiný tvar nebo materiál.' });
        if (SK.series(v.s_shape)) {
          const list = SK.data.profiles[v.s_shape];
          const idx = list.findIndex((p) => p.name === sec.name);
          const rows = list.slice(Math.max(0, idx - 2), idx + 3);
          table = {
            t: 'Okolní velikosti řady ' + v.s_shape, head: ['Profil', 'W<sub>' + ax + '</sub> [mm³]', 'σ<sub>o</sub> [MPa]', 'k', 'm [kg/m]'],
            rows: rows.map((p) => { const W = ax === 'y' ? p.Wy : p.Wz; const s = Mo / W; return [p.name, n(W), n(s), n(lim / s, 2), n(p.m)]; }),
            hl: rows.findIndex((p) => p.name === sec.name),
          };
        }
      } else sec = SK.section(v, 's_');

      const W = Wof(sec), I = ax === 'z' ? sec.Iz : sec.Iy;
      const sig = sigOf(sec), k = lim / sig;
      // smykové napětí od posouvající síly
      const P = sec.prof || {};
      const shp = sec.drawShape && sec.drawShape !== 'prof' ? sec.drawShape : sec.shape;
      const ser = SK.series(sec.shape);
      const sType = ser ? ser.shape : sec.shape;
      let tauV = 0, tauF = '';
      if (v.V > 0) {
        if (shp === 'kruh') { tauV = (4 * v.V) / (3 * sec.A); tauF = 'τ<sub>max</sub> = 4T/(3S)'; }
        else if (shp === 'mezikruzi' || shp === 'trubka' || sType === 'CHS') { tauV = (2 * v.V) / sec.A; tauF = 'τ<sub>max</sub> = 2T/S'; }
        else if (['I', 'U'].includes(sType) && ax !== 'z') { const tw = P.tw || v.s_tw, tf = P.tf || v.s_tf; tauV = v.V / ((sec.H - 2 * tf) * tw); tauF = 'τ<sub>max</sub> ≈ T/((h − 2t<sub>f</sub>)·t<sub>w</sub>) (stojina)'; }
        else if (sType === 'jakl' || sType === 'RHS') { const t = P.t || v.s_t; tauV = v.V / (2 * t * (sec.H - t)); tauF = 'τ<sub>max</sub> ≈ T/(2t·(h − t))'; }
        else { tauV = (1.5 * v.V) / sec.A; tauF = 'τ<sub>max</sub> = 1,5·T/S'; }
      }
      const sred = Math.sqrt(sig * sig + 3 * tauV * tauV);
      // vzorce pro charakteristiky
      const sh = sec.shape, d = sec.dims || {};
      if (sh === 'kruh') {
        fm.push({ t: 'Plocha', f: 'S = π·d²/4', s: `= π · ${n(d.d)}² / 4 = ${n(sec.A)} mm²` });
        fm.push({ t: 'Kvadratický moment', f: 'I = π·d⁴/64', s: `= π · ${n(d.d)}⁴ / 64 = ${n(sec.Iy)} mm⁴` });
        fm.push({ t: 'Průřezový modul v ohybu', f: 'W<sub>o</sub> = π·d³/32', s: `= π · ${n(d.d)}³ / 32 = ${n(sec.Wy)} mm³` });
      } else if (sh === 'mezikruzi' || sh === 'trubka') {
        fm.push({ t: 'Plocha', f: 'S = π·(D² − d²)/4', s: `= π · (${n(d.D)}² − ${n(d.d)}²) / 4 = ${n(sec.A)} mm²` });
        fm.push({ t: 'Kvadratický moment', f: 'I = π·(D⁴ − d⁴)/64', s: `= π · (${n(d.D)}⁴ − ${n(d.d)}⁴) / 64 = ${n(sec.Iy)} mm⁴` });
        fm.push({ t: 'Průřezový modul', f: 'W<sub>o</sub> = π·(D⁴ − d⁴)/(32·D)', s: `= ${n(sec.Wy)} mm³` });
      } else if (sh === 'obdelnik') {
        fm.push({ t: 'Plocha', f: 'S = b·h', s: `= ${n(d.b)} · ${n(d.h)} = ${n(sec.A)} mm²` });
        fm.push({ t: 'Kvadratický moment k ose y', f: 'I<sub>y</sub> = b·h³/12', s: `= ${n(d.b)} · ${n(d.h)}³ / 12 = ${n(sec.Iy)} mm⁴` });
        fm.push({ t: 'Kvadratický moment k ose z', f: 'I<sub>z</sub> = h·b³/12', s: `= ${n(d.h)} · ${n(d.b)}³ / 12 = ${n(sec.Iz)} mm⁴` });
        fm.push({ t: 'Průřezové moduly', f: 'W<sub>y</sub> = b·h²/6 ; W<sub>z</sub> = h·b²/6', s: `= ${n(sec.Wy)} mm³ ; ${n(sec.Wz)} mm³` });
      } else if (sh === 'jakl') {
        fm.push({ t: 'Kvadratický moment (vnější − vnitřní obdélník)', f: 'I<sub>y</sub> = (b·h³ − b<sub>i</sub>·h<sub>i</sub>³)/12', s: `= ${n(sec.Iy)} mm⁴` });
      } else if (sec.prof) {
        fm.push({ t: 'Charakteristiky válcovaného profilu', f: sec.name, s: `tabulkové hodnoty (vč. zaoblení r = ${n(sec.prof.r)} mm): S = ${n(sec.A)} mm², I<sub>y</sub> = ${n(sec.Iy)} mm⁴, W<sub>y</sub> = ${n(sec.Wy)} mm³` });
      } else {
        fm.push({ t: 'Těžiště složeného průřezu', f: 'y<sub>T</sub> = Σ S<sub>i</sub>·y<sub>i</sub> / Σ S<sub>i</sub>', s: `= ${n(sec.yc)} mm (od spodní hrany) ; z<sub>T</sub> = ${n(sec.zc)} mm (od levé hrany)` });
        fm.push({ t: 'Steinerova věta', f: 'I<sub>y</sub> = Σ (I<sub>i</sub> + S<sub>i</sub>·a<sub>i</sub>²)', s: `= ${n(sec.Iy)} mm⁴ ; I<sub>z</sub> = ${n(sec.Iz)} mm⁴` });
        fm.push({ t: 'Průřezový modul (krajní vlákno)', f: 'W = I / e<sub>max</sub>', s: `W<sub>y</sub> = ${n(sec.Iy)} / ${n(Math.max(sec.yc, sec.H - sec.yc))} = ${n(sec.Wy)} mm³` });
      }
      if (ax === 'skew') fm.push({ t: 'Šikmý ohyb – rozklad momentu', f: 'M<sub>y</sub> = M<sub>o</sub>·cos φ ; M<sub>z</sub> = M<sub>o</sub>·sin φ ; σ<sub>max</sub> = |M<sub>y</sub>|/W<sub>y</sub> + |M<sub>z</sub>|/W<sub>z</sub>', s: `M<sub>y</sub> = ${n(Mo * Math.cos(ph) / 1000)} N·m ; M<sub>z</sub> = ${n(Mo * Math.sin(ph) / 1000)} N·m → σ = ${n(sig)} MPa` });
      else fm.push({ t: 'Ohybové napětí', f: `σ<sub>o</sub> = M<sub>o</sub> / W<sub>o,${ax}</sub>`, s: `= ${n(Mo)} / ${n(W)} = ${n(sig)} MPa` });
      if (v.V > 0) fm.push({ t: 'Smykové napětí od posouvající síly', f: tauF, s: `= ${n(tauV)} MPa` }, { t: 'Redukované napětí (konzervativně, HMH)', f: 'σ<sub>red</sub> = √(σ<sub>o</sub>² + 3τ²)', s: `= ${n(sred)} MPa` });
      fm.push({ t: 'Bezpečnost', f: `k = ${L.tN} / σ<sub>o</sub>`, s: `= ${n(lim)} / ${n(sig)} = ${n(k)}` });

      const res = [
        { l: 'Ohybové napětí', s: 'σ<sub>o</sub>', v: sig, u: 'MPa', main: true },
        { l: 'Bezpečnost', s: 'k', v: k, u: '–', d: 2, main: true },
        ...(v.V > 0 ? [{ l: 'Smykové napětí od T', s: 'τ<sub>max</sub>', v: tauV, u: 'MPa' }, { l: 'Redukované napětí', s: 'σ<sub>red</sub>', v: sred, u: 'MPa' }] : []),
        { sec: 'Průřezové charakteristiky – ' + sec.name },
        { l: 'Plocha průřezu', s: 'S', v: sec.A, u: 'mm²' },
        { l: 'Těžiště od spodní hrany', s: 'y<sub>T</sub>', v: sec.yc, u: 'mm' },
        { l: 'Těžiště od levé hrany', s: 'z<sub>T</sub>', v: sec.zc, u: 'mm' },
        { l: 'Kvadratický moment k ose y', s: 'I<sub>y</sub>', v: sec.Iy, u: 'mm⁴' },
        { l: 'Kvadratický moment k ose z', s: 'I<sub>z</sub>', v: sec.Iz, u: 'mm⁴' },
        { l: 'Průřezový modul k ose y', s: 'W<sub>y</sub>', v: sec.Wy, u: 'mm³' },
        { l: 'Průřezový modul k ose z', s: 'W<sub>z</sub>', v: sec.Wz, u: 'mm³' },
        { l: 'Poloměr setrvačnosti', s: 'i<sub>y</sub>', v: sec.iy, u: 'mm' },
        { l: 'Poloměr setrvačnosti', s: 'i<sub>z</sub>', v: sec.iz, u: 'mm' },
        { l: 'Hmotnost na metr', s: 'm', v: sec.prof ? sec.prof.m : (sec.A * M.rho) / 1e6, u: 'kg/m' },
      ];
      if (Math.abs(sec.Iyz) > 1e-6 * sec.Iy) {
        res.push({ l: 'Deviační moment', s: 'D<sub>yz</sub>', v: sec.Iyz, u: 'mm⁴' });
        res.push({ l: 'Hlavní moment max.', s: 'I<sub>1</sub>', v: sec.I1, u: 'mm⁴' });
        res.push({ l: 'Hlavní moment min.', s: 'I<sub>2</sub>', v: sec.I2, u: 'mm⁴' });
        res.push({ l: 'Natočení hlavních os', s: 'α', v: SK.deg(sec.alpha), u: '°' });
        fm.push({ t: 'Hlavní centrální momenty', f: 'I<sub>1,2</sub> = (I<sub>y</sub>+I<sub>z</sub>)/2 ± √(((I<sub>y</sub>−I<sub>z</sub>)/2)² + D<sub>yz</sub>²)', s: `= ${n(sec.I1)} ; ${n(sec.I2)} mm⁴` });
        notes.push({ type: 'info', t: 'Nesymetrický průřez (úhelník): při zatížení mimo hlavní osy dochází k šikmému ohybu. Výpočet σ<sub>o</sub> je proveden k zvolené těžišťové ose.' });
      }
      return {
        pick, results: res, formulas: fm, notes, tables: table ? [table] : [],
        checks: [{ l: 'Ohyb (σ<sub>o</sub> ≤ σ<sub>Do</sub>)', actual: sig, allow, unit: 'MPa', k, kmin: v.k },
          ...(v.V > 0 ? [{ l: 'Smyk (τ ≤ 0,577·R<sub>e</sub>/k)', actual: tauV, allow: (0.577 * lim) / v.k, unit: 'MPa' }, { l: 'Redukované napětí σ<sub>red</sub>', actual: sred, allow, unit: 'MPa', k: lim / sred, kmin: v.k }] : [])],
        svg: sketch(sec, ax === 'z' ? 'z' : 'y', ax === 'skew' ? Mo * Math.cos(ph) : Mo, I),
      };
    },
  });

  function sketch(sec, ax, Mo, I) {
    const pad = 42;
    if (ax === 'y') {
      const W1 = 330, H = 280;
      let b = sec.draw(W1, H);
      const sc = Math.min((W1 - 2 * pad) / sec.B, (H - 2 * pad) / sec.H);
      const top = H / 2 - (sec.H * sc) / 2, bot = H / 2 + (sec.H * sc) / 2, yc = bot - sec.yc * sc;
      const sT = (-Mo * (sec.H - sec.yc)) / I, sB = (Mo * sec.yc) / I;
      const m = Math.max(Math.abs(sT), Math.abs(sB)) || 1, x0 = 440, k = 80 / m;
      b += S.line(x0, top - 16, x0, bot + 16, 'ax0');
      b += S.poly([[x0, top], [x0 + sT * k, top], [x0 + sB * k, bot], [x0, bot]], 'area c2') +
        S.line(x0 + sT * k, top, x0 + sB * k, bot, 'crv c2');
      b += S.line(W1 - 20, yc, x0 + 95, yc, 'cl');
      b += S.text(x0 + sT * k + (sT < 0 ? -4 : 4), top - 4, n(sT) + ' MPa', 'txv', sT < 0 ? 'end' : 'start');
      b += S.text(x0 + sB * k + (sB < 0 ? -4 : 4), bot + 14, '+' + n(sB) + ' MPa', 'txv', sB < 0 ? 'end' : 'start');
      b += S.text(x0, 18, 'σ<tspan baseline-shift="sub" font-size="70%">o</tspan>(z)', 'txa');
      b += S.arc(x0 - 50, H / 2, 22, -60, 60, 'mo') + S.text(x0 - 80, H / 2 + 4, 'M<tspan baseline-shift="sub" font-size="70%">o</tspan>', 'txm', 'end');
      return S.svg(560, H, b);
    }
    const W = 560, H1 = 250;
    let b = sec.draw(W, H1);
    const sc = Math.min((W - 2 * pad) / sec.B, (H1 - 2 * pad) / sec.H);
    const left = W / 2 - (sec.B * sc) / 2, right = W / 2 + (sec.B * sc) / 2;
    const sL = (-Mo * sec.zc) / I, sR = (Mo * (sec.B - sec.zc)) / I;
    const m = Math.max(Math.abs(sL), Math.abs(sR)) || 1, y0 = 320, k = 45 / m;
    b += S.line(left - 16, y0, right + 16, y0, 'ax0');
    b += S.poly([[left, y0], [left, y0 - sL * k], [right, y0 - sR * k], [right, y0]], 'area c2') + S.line(left, y0 - sL * k, right, y0 - sR * k, 'crv c2');
    b += S.text(left - 4, y0 - sL * k, n(sL) + ' MPa', 'txv', 'end') + S.text(right + 4, y0 - sR * k, '+' + n(sR) + ' MPa', 'txv', 'start');
    return S.svg(W, 380, b);
  }
})();
