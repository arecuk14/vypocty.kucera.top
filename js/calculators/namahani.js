/* A1 – Základní namáhání: tah, tlak, střih, otlačení */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;

  const SH_N = [['kruh', 'Kruh'], ['mez', 'Mezikruží (trubka)'], ['obd', 'Obdélník']];
  const SH_O = [['valec', 'Průmět válce (čep v otvoru) d × t'], ['obd', 'Obdélníková plocha a × b'], ['kruh', 'Kruhová plocha (čelo)']];
  const des = (v) => v._mode === 'design';

  SK.register({
    id: 'namahani', cat: 'pevnost', icon: 'tension',
    title: 'Základní namáhání',
    sub: 'Tah, tlak, střih a otlačení – napětí, prodloužení Δl, návrh průřezu',
    keys: 'tah tlak strih otlaceni napeti prodlouzeni hooke prurez navrh tyc',
    modes: [['check', 'Kontrola'], ['design', 'Návrh průřezu']],
    inputs: [
      { sec: 'Zatížení' },
      { id: 'typ', label: 'Druh namáhání', type: 'select', options: [['tah', 'Tah'], ['tlak', 'Tlak'], ['strih', 'Střih'], ['otl', 'Otlačení (měrný tlak)']], value: 'tah' },
      { id: 'F', label: 'Síla', sym: 'F', unit: 'N', value: 25000, pos: true },
      { id: 'i', label: 'Počet střižných ploch', sym: 'i', type: 'select', options: [[1, '1 – jednostřižný spoj'], [2, '2 – dvojstřižný spoj']], value: 1, show: (v) => v.typ === 'strih' },
      { id: 'L', label: 'Délka prutu', sym: 'L', unit: 'mm', value: 500, pos: true, show: (v) => v.typ === 'tah' || v.typ === 'tlak' },
      { sec: 'Materiál a bezpečnost' },
      SK.inMat('mat', 'Materiál', 'S235JR'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 1.5, pos: true, show: (v) => v.typ !== 'otl' },
      { id: 'pDsrc', label: 'Dovolený tlak', type: 'select', options: [['mat', 'z tabulky materiálu'], ['user', 'zadat ručně']], value: 'mat', show: (v) => v.typ === 'otl' },
      { id: 'pD', label: 'Dovolený tlak', sym: 'p<sub>D</sub>', unit: 'MPa', value: 100, pos: true, show: (v) => v.typ === 'otl' && v.pDsrc === 'user' },
      { sec: 'Průřez / styková plocha' },
      { id: 'tvar', label: 'Tvar', type: 'select', options: (v) => (v.typ === 'otl' ? SH_O : SH_N), value: 'kruh' },
      { id: 'd', label: 'Průměr', sym: 'd', unit: 'mm', value: 20, pos: true, show: (v) => (v.tvar === 'kruh' || v.tvar === 'valec') && !des(v) },
      { id: 'D', label: 'Vnější průměr', sym: 'D', unit: 'mm', value: 30, pos: true, show: (v) => v.tvar === 'mez' && !des(v) },
      { id: 'di', label: 'Vnitřní průměr', sym: 'd', unit: 'mm', value: 20, show: (v) => v.tvar === 'mez' && !des(v) },
      { id: 'c', label: 'Poměr d/D', sym: 'd/D', unit: '–', value: 0.7, max: 0.95, show: (v) => v.tvar === 'mez' && des(v) },
      { id: 'a', label: 'Šířka', sym: 'a', unit: 'mm', value: 20, pos: true, show: (v) => v.tvar === 'obd' },
      { id: 'b', label: 'Výška / délka', sym: 'b', unit: 'mm', value: 30, pos: true, show: (v) => v.tvar === 'obd' && !des(v) },
      { id: 't', label: 'Délka styku (tloušťka)', sym: 't', unit: 'mm', value: 15, pos: true, show: (v) => v.tvar === 'valec' },
      { type: 'note', text: (v) => SK.matInfo(SK.mat(v.mat)) },
    ],
    compute(v) {
      const M = SK.mat(v.mat), L = SK.limits(M), design = des(v), typ = v.typ;
      const F = v.F;
      let lim, limN, sym, what;
      if (typ === 'tah') { lim = L.t; limN = L.tN; sym = 'σ<sub>t</sub>'; what = 'Napětí v tahu'; }
      else if (typ === 'tlak') { lim = L.c; limN = L.cN; sym = 'σ<sub>d</sub>'; what = 'Napětí v tlaku'; }
      else if (typ === 'strih') { lim = L.s; limN = L.sN; sym = 'τ<sub>s</sub>'; what = 'Napětí ve střihu'; }
      else { sym = 'p'; what = 'Měrný tlak (otlačení)'; }
      const pD = v.pDsrc === 'user' ? v.pD : M.pD;
      const allow = typ === 'otl' ? pD : lim / v.k;
      const allowSym = typ === 'otl' ? 'p<sub>D</sub>' : typ === 'strih' ? 'τ<sub>D</sub>' : 'σ<sub>D</sub>';
      const iS = typ === 'strih' ? v.i : 1;
      const Sreq = F / (iS * allow);
      const fm = [];
      const notes = [];
      let g = { d: v.d, D: v.D, di: v.di, a: v.a, b: v.b, t: v.t };
      let pick = null;

      if (typ !== 'otl') fm.push({ t: 'Dovolené napětí', f: `${allowSym} = ${limN} / k<sub>min</sub>`, s: `= ${n(lim)} / ${n(v.k)} = ${n(allow)} MPa` });
      else fm.push({ t: 'Dovolený tlak', f: 'p<sub>D</sub>', s: `= ${n(pD)} MPa ${v.pDsrc === 'user' ? '(zadáno)' : '(tabulka materiálu)'}` });

      if (design) {
        fm.push({ t: 'Potřebná plocha', f: `S<sub>min</sub> = F / (${iS > 1 ? 'i · ' : ''}${allowSym})`, s: `= ${n(F)} / (${iS > 1 ? iS + ' · ' : ''}${n(allow)}) = ${n(Sreq)} mm²` });
        if (v.tvar === 'kruh') {
          const dr = Math.sqrt((4 * Sreq) / PI);
          g.d = SK.ceilStd(dr, SK.data.stdD) || Math.ceil(dr);
          fm.push({ t: 'Minimální průměr', f: 'd<sub>min</sub> = √(4·S<sub>min</sub> / π)', s: `= √(4 · ${n(Sreq)} / π) = ${n(dr)} mm → volím d = ${n(g.d)} mm` });
          pick = { l: 'Navržený průměr', v: '⌀ ' + n(g.d) + ' mm', s: `d<sub>min</sub> = ${n(dr, 2)} mm (zaokrouhleno na normalizovanou řadu)` };
        } else if (v.tvar === 'mez') {
          const Dr = Math.sqrt((4 * Sreq) / (PI * (1 - v.c ** 2)));
          g.D = SK.ceilStd(Dr, SK.data.stdD) || Math.ceil(Dr);
          g.di = Math.floor(g.D * v.c * 10) / 10;
          fm.push({ t: 'Minimální vnější průměr', f: 'D<sub>min</sub> = √(4·S<sub>min</sub> / (π·(1 − c²)))', s: `= √(4 · ${n(Sreq)} / (π · (1 − ${n(v.c)}²))) = ${n(Dr)} mm → D = ${n(g.D)} mm, d = ${n(g.di)} mm` });
          pick = { l: 'Navržená trubka', v: '⌀ ' + n(g.D) + ' / ⌀ ' + n(g.di) + ' mm', s: `D<sub>min</sub> = ${n(Dr, 2)} mm` };
        } else if (v.tvar === 'obd') {
          const br = Sreq / v.a;
          g.b = Math.ceil(br);
          fm.push({ t: 'Minimální rozměr b', f: 'b<sub>min</sub> = S<sub>min</sub> / a', s: `= ${n(Sreq)} / ${n(v.a)} = ${n(br)} mm → b = ${n(g.b)} mm` });
          pick = { l: 'Navržený průřez', v: n(v.a) + ' × ' + n(g.b) + ' mm', s: `b<sub>min</sub> = ${n(br, 2)} mm` };
        } else if (v.tvar === 'valec') {
          const dr = Sreq / v.t;
          g.d = SK.ceilStd(dr, SK.data.stdD) || Math.ceil(dr);
          fm.push({ t: 'Minimální průměr čepu', f: 'd<sub>min</sub> = S<sub>min</sub> / t', s: `= ${n(Sreq)} / ${n(v.t)} = ${n(dr)} mm → d = ${n(g.d)} mm` });
          pick = { l: 'Navržený průměr', v: '⌀ ' + n(g.d) + ' mm', s: `d<sub>min</sub> = ${n(dr, 2)} mm` };
        }
      }

      let A, Af, imin;
      if (v.tvar === 'kruh') { A = (PI * g.d ** 2) / 4; Af = `π · d² / 4 = π · ${n(g.d)}² / 4`; imin = g.d / 4; }
      else if (v.tvar === 'mez') {
        if (!(g.di < g.D)) throw new Error('Vnitřní průměr musí být menší než vnější.');
        A = (PI * (g.D ** 2 - g.di ** 2)) / 4; Af = `π · (D² − d²) / 4 = π · (${n(g.D)}² − ${n(g.di)}²) / 4`; imin = Math.sqrt(g.D ** 2 + g.di ** 2) / 4;
      } else if (v.tvar === 'obd') { A = g.a * g.b; Af = `a · b = ${n(g.a)} · ${n(g.b)}`; imin = Math.min(g.a, g.b) / Math.sqrt(12); }
      else { A = g.d * g.t; Af = `d · t = ${n(g.d)} · ${n(g.t)}`; }
      fm.push({ t: typ === 'otl' ? 'Styková (průmětová) plocha' : 'Plocha průřezu', f: 'S = ' + Af.split(' = ')[0], s: `= ${Af.split(' = ')[1]} = ${n(A)} mm²` });

      const sig = F / (iS * A);
      fm.push({ t: what, f: `${sym} = F / ${iS > 1 ? '(i · S)' : 'S'}`, s: `= ${n(F)} / ${iS > 1 ? '(' + iS + ' · ' + n(A) + ')' : n(A)} = ${n(sig)} MPa` });

      const res = [
        { l: what, s: sym, v: sig, u: 'MPa', main: true },
        { l: typ === 'otl' ? 'Dovolený tlak' : 'Dovolené napětí', s: allowSym, v: allow, u: 'MPa' },
        { l: 'Plocha', s: 'S', v: A, u: 'mm²' },
      ];
      const checks = [];
      if (typ === 'otl') {
        checks.push({ l: 'Otlačení stykové plochy', actual: sig, allow: pD, unit: 'MPa' });
      } else {
        const k = lim / sig;
        fm.push({ t: 'Skutečná bezpečnost', f: `k = ${limN} / ${sym}`, s: `= ${n(lim)} / ${n(sig)} = ${n(k)}` });
        res.push({ l: 'Bezpečnost', s: 'k', v: k, u: '–', d: 2 });
        checks.push({ l: what + ' (k = ' + strip(limN) + ' / ' + strip(sym) + ')', actual: sig, allow, unit: 'MPa', k, kmin: v.k });
      }
      if (typ === 'tah' || typ === 'tlak') {
        const dl = (F * v.L) / (M.E * A);
        const eps = sig / M.E;
        fm.push({ t: 'Poměrné prodloužení (Hookeův zákon)', f: 'ε = σ / E', s: `= ${n(sig)} / ${n(M.E)} = ${n(eps * 1000, 4)} ‰` });
        fm.push({ t: typ === 'tah' ? 'Prodloužení prutu' : 'Zkrácení prutu', f: 'Δl = F · L / (E · S)', s: `= ${n(F)} · ${n(v.L)} / (${n(M.E)} · ${n(A)}) = ${n(dl, 4)} mm` });
        res.push({ l: typ === 'tah' ? 'Prodloužení' : 'Zkrácení', s: 'Δl', v: typ === 'tah' ? dl : -dl, u: 'mm', d: 4 });
        res.push({ l: 'Poměrná deformace', s: 'ε', v: eps * 1000, u: '‰', d: 4 });
        res.push({ l: 'Hmotnost prutu', s: 'm', v: (A * v.L * M.rho) / 1e9, u: 'kg' });
        if (typ === 'tlak' && imin) {
          const lam = v.L / imin;
          if (lam > 20) notes.push({ type: 'warn', t: `Štíhlost prutu λ = L / i<sub>min</sub> = ${n(lam, 1)} > 20 – prut je nutné zkontrolovat na <a href="#/vzper">vzpěr (modul 4)</a>.` });
        }
      }
      if (M.brittle && typ !== 'otl') notes.push({ type: 'warn', t: 'Šedá litina je křehký materiál – mezní napětí je bráno z pevnosti (R<sub>m</sub>, R<sub>md</sub>, τ<sub>B</sub>); volte bezpečnost k ≥ 3.' });
      if (typ === 'strih') notes.push({ type: 'info', t: 'Mez kluzu ve smyku podle hypotézy HMH: τ<sub>K</sub> ≈ 0,577 · R<sub>e</sub>. Výpočet předpokládá rovnoměrné rozložení smykového napětí.' });

      return { pick, results: res, checks, formulas: fm, notes, svg: sketch(v, typ, g, iS, F) };
    },
  });

  const strip = (s) => String(s).replace(/<[^>]+>/g, '');

  function crossSection(cx, cy, box, v, g) {
    let b = '';
    if (v.tvar === 'kruh' || v.tvar === 'valec') {
      b += S.circ(cx, cy, box / 2, 'pt sec') + S.dim(cx - box / 2, cy + box / 2, cx + box / 2, cy + box / 2, '⌀' + n(g.d), -14);
    } else if (v.tvar === 'mez') {
      const r = (box / 2) * (g.di / g.D);
      b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - box / 2},${cy} a${box / 2},${box / 2} 0 1,0 ${box},0 a${box / 2},${box / 2} 0 1,0 ${-box},0 M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0z"/>`;
      b += S.dim(cx - box / 2, cy + box / 2, cx + box / 2, cy + box / 2, '⌀' + n(g.D), -14);
    } else {
      const sc = box / Math.max(g.a, g.b), w = g.a * sc, h = g.b * sc;
      b += S.rect(cx - w / 2, cy - h / 2, w, h, 'pt sec') + S.dim(cx - w / 2, cy + h / 2, cx + w / 2, cy + h / 2, 'a = ' + n(g.a), -14) +
        S.dim(cx + w / 2, cy + h / 2, cx + w / 2, cy - h / 2, 'b = ' + n(g.b), -14);
    }
    b += S.line(cx - box / 2 - 10, cy, cx + box / 2 + 10, cy, 'cl') + S.line(cx, cy - box / 2 - 10, cx, cy + box / 2 + 10, 'cl');
    return b;
  }

  function sketch(v, typ, g, iS, F) {
    const W = 560, H = 240;
    let b = '';
    if (typ === 'tah' || typ === 'tlak') {
      const y = 105, x1 = 80, x2 = 340, th = 46;
      if (typ === 'tah') b += S.rect(x1, y - th / 2, x2 - x1 + 16, th, 'ghost');
      b += S.rect(x1, y - th / 2, x2 - x1, th, 'pt pf');
      if (v.tvar === 'mez') b += S.line(x1, y - th * 0.33, x2, y - th * 0.33, 'pt thin dash') + S.line(x1, y + th * 0.33, x2, y + th * 0.33, 'pt thin dash');
      b += S.line(x1 - 12, y, x2 + 24, y, 'cl');
      if (typ === 'tah') {
        b += S.arrow(x1, y, x1 - 62, y) + S.arrow(x2 + (typ === 'tah' ? 16 : 0), y, x2 + 78, y);
      } else {
        b += S.arrow(x1 - 66, y, x1 - 2, y) + S.arrow(x2 + 66, y, x2 + 2, y);
      }
      b += S.text(x1 - 42, y - 10, 'F', 'txf') + S.text(x2 + 52, y - 10, 'F', 'txf');
      b += S.dim(x1, y + th / 2, x2, y + th / 2, 'L = ' + n(v.L) + ' mm', -26);
      if (typ === 'tah') b += S.dim(x2, y - th / 2, x2 + 16, y - th / 2, 'Δl', 14);
      b += S.text((x1 + x2) / 2, y + 5, typ === 'tah' ? 'σ<tspan baseline-shift="sub" font-size="70%">t</tspan>' : 'σ<tspan baseline-shift="sub" font-size="70%">d</tspan>', 'txa');
      b += crossSection(470, y, 80, v, g) + S.text(470, 30, 'průřez S', 'txs');
    } else if (typ === 'strih') {
      const cx = 220, y0 = 70, t = 22;
      if (iS === 1) {
        b += S.rect(40, y0, 230, t) + S.rect(170, y0 + t, 230, t);
        b += S.arrow(40, y0 + t / 2, -10 + 40, y0 + t / 2) + S.arrow(400, y0 + t * 1.5, 450, y0 + t * 1.5);
        b += S.text(26, y0 - 4, 'F', 'txf') + S.text(440, y0 + t * 1.5 - 10, 'F', 'txf');
      } else {
        b += S.rect(40, y0, 230, t) + S.rect(40, y0 + 2 * t, 230, t) + S.rect(170, y0 + t, 230, t);
        b += S.arrow(40, y0 + t / 2, 0, y0 + t / 2) + S.arrow(40, y0 + 2.5 * t, 0, y0 + 2.5 * t) + S.arrow(400, y0 + t * 1.5, 450, y0 + t * 1.5);
        b += S.text(14, y0 - 4, 'F/2', 'txf') + S.text(440, y0 + t * 1.5 - 10, 'F', 'txf');
      }
      const nP = iS === 1 ? 2 : 3;
      b += S.rect(cx - 11, y0 - 10, 22, nP * t + 20, 'pt sec') + S.rect(cx - 18, y0 - 18, 36, 8, 'pt pf');
      b += S.line(cx, y0 - 26, cx, y0 + nP * t + 18, 'cl');
      for (let k = 1; k < nP; k++) b += S.line(cx - 34, y0 + k * t, cx + 34, y0 + k * t, 'fc dash') + S.text(cx + 40, y0 + k * t + 4, 'střih', 'txs', 'start');
      b += crossSection(470, 185, 60, v, g) + S.text(400, 190, 'S =', 'txs', 'end');
    } else {
      if (v.tvar === 'valec') {
        const cx = 150, cy = 120, R = 58, r = 34;
        b += S.rect(cx - 110, cy - 80, 220, 160, 'pt pf') + S.circ(cx, cy, r + 1, 'pt bgf') + S.circ(cx, cy - 1, r, 'pt sec');
        for (let a = 25; a <= 155; a += 16) {
          const rr = SK.rad(a), L = 12 + 16 * Math.sin(rr);
          const px = cx + (r + 2) * Math.cos(rr), py = cy + (r + 2) * Math.sin(rr);
          b += S.arrow(px + L * Math.cos(rr), py + L * Math.sin(rr), px, py, 'rx', 7);
        }
        b += S.arrow(cx, cy - r - 46, cx, cy - 4) + S.text(cx + 8, cy - r - 30, 'F', 'txf', 'start');
        b += S.line(cx - R, cy, cx + R, cy, 'cl') + S.text(cx, cy + r + 34, 'rozložení tlaku p', 'txs');
        const x0 = 330, y0 = 60, sc = Math.min(130 / g.d, 130 / g.t);
        b += S.rect(x0, y0, g.t * sc, g.d * sc, 'pt sec') + S.text(x0 + (g.t * sc) / 2, y0 - 14, 'průmět S = d · t', 'txs');
        b += S.dim(x0, y0 + g.d * sc, x0 + g.t * sc, y0 + g.d * sc, 't = ' + n(g.t), -16) + S.dim(x0 + g.t * sc, y0 + g.d * sc, x0 + g.t * sc, y0, 'd = ' + n(g.d), -16);
      } else {
        const x0 = 120, w = 160, y0 = 70, h = 70;
        b += S.rect(x0, y0, w, h, 'pt pf') + S.wallH(40, 360, y0 + h, 'b');
        b += S.arrow(x0 + w / 2, y0 - 50, x0 + w / 2, y0 - 2) + S.text(x0 + w / 2 + 8, y0 - 30, 'F', 'txf', 'start');
        for (let x = x0 + 10; x <= x0 + w - 10; x += 18) b += S.arrow(x, y0 + h + 30, x, y0 + h + 2, 'rx', 7);
        b += S.text(x0 + w + 10, y0 + h + 26, 'p', 'txr', 'start');
        b += crossSection(450, 110, 80, v, g) + S.text(450, 40, 'styková plocha S', 'txs');
      }
    }
    return S.svg(W, H, b);
  }
})();
