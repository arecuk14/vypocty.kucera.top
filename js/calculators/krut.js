/* A3 – Krut a kombinované namáhání (ohyb + krut) */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;

  /* součinitele Saint-Venantova krutu obdélníku (h ≥ b): W_k = α·h·b², I_k = β·h·b³ */
  const RT = { m: [1, 1.5, 2, 2.5, 3, 4, 6, 10, 1e6], a: [0.208, 0.231, 0.246, 0.258, 0.267, 0.282, 0.299, 0.312, 0.333], b: [0.141, 0.196, 0.229, 0.249, 0.263, 0.281, 0.299, 0.312, 0.333] };
  const des = (v) => v._mode === 'design' && (v.shape === 'kruh' || v.shape === 'mez');

  SK.register({
    id: 'krut', cat: 'pevnost', icon: 'torsion', norm: 'HMH / Tresca',
    title: 'Krut a kombinované namáhání',
    sub: 'Kruh, mezikruží, obdélník, tenkostěnný uzavřený (Bredt) i otevřený profil; φ; kombinace ohyb + krut + tah/tlak + střih dle HMH / Tresca; návrh průměru hřídele',
    keys: 'krut torze hridel zkrouceni hmh von mises redukovane napeti ohyb kombinovane tresca',
    modes: [['check', 'Kontrola'], ['design', 'Návrh průměru']],
    inputs: [
      { sec: 'Zatížení' },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 500, min: 0 },
      { id: 'Mo', label: 'Ohybový moment (0 = čistý krut)', sym: 'M<sub>o</sub>', unit: 'N·m', value: 300, min: 0 },
      { id: 'L', label: 'Délka zkrucované části', sym: 'L', unit: 'mm', value: 600, pos: true },
      { id: 'N', label: 'Osová síla (+ tah / − tlak)', sym: 'N', unit: 'N', value: 0, any: true },
      { id: 'V', label: 'Posouvající síla (střih)', sym: 'T', unit: 'N', value: 0, min: 0 },
      { id: 'hyp', label: 'Pevnostní hypotéza', type: 'select', options: [['hmh', 'HMH (von Mises) – σ² + 3τ²'], ['tresca', 'Tresca (τ<sub>max</sub>) – σ² + 4τ²']], value: 'hmh' },
      { sec: 'Průřez' },
      { id: 'shape', label: 'Tvar průřezu', type: 'select', options: [['kruh', 'Kruh (plná hřídel)'], ['mez', 'Mezikruží (dutá hřídel)'], ['obd', 'Obdélník'], ['bredt', 'Uzavřený tenkostěnný – jekl (Bredt)'], ['open', 'Otevřený tenkostěnný – profil I / U']], value: 'kruh' },
      { id: 'd', label: 'Průměr', sym: 'd', unit: 'mm', value: 45, pos: true, show: (v) => v.shape === 'kruh' && !des(v) },
      { id: 'D', label: 'Vnější průměr', sym: 'D', unit: 'mm', value: 50, pos: true, show: (v) => v.shape === 'mez' && !des(v) },
      { id: 'di', label: 'Vnitřní průměr', sym: 'd', unit: 'mm', value: 30, show: (v) => v.shape === 'mez' && !des(v) },
      { id: 'c', label: 'Poměr d/D', sym: 'd/D', unit: '–', value: 0.6, max: 0.95, show: (v) => v.shape === 'mez' && des(v) },
      { id: 'b', label: 'Šířka / kratší strana', sym: 'b', unit: 'mm', value: 30, pos: true, show: (v) => ['obd', 'bredt', 'open'].includes(v.shape) },
      { id: 'h', label: 'Výška / delší strana', sym: 'h', unit: 'mm', value: 50, pos: true, show: (v) => ['obd', 'bredt', 'open'].includes(v.shape) },
      { id: 't', label: 'Tloušťka stěny', sym: 't', unit: 'mm', value: 3, pos: true, show: (v) => v.shape === 'bredt' },
      { id: 'tw', label: 'Tloušťka stojiny', sym: 't<sub>w</sub>', unit: 'mm', value: 5, pos: true, show: (v) => v.shape === 'open' },
      { id: 'tf', label: 'Tloušťka pásnic', sym: 't<sub>f</sub>', unit: 'mm', value: 8, pos: true, show: (v) => v.shape === 'open' },
      { sec: 'Materiál a požadavky' },
      SK.inMat('mat', 'Materiál', 'C45N'),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 2, pos: true },
      { id: 'stiff', label: 'Kontrolovat torzní tuhost', type: 'checkbox', value: true },
      { id: 'phiD', label: 'Dovolený poměrný úhel zkroucení', sym: 'φ<sub>D</sub>\'', unit: '°/m', value: 1, pos: true, show: (v) => v.stiff, help: 'Převodové hřídele 0,25–0,5 °/m, běžné hřídele do 1 °/m' },
      { type: 'note', text: (v) => (v._mode === 'design' && !['kruh', 'mez'].includes(v.shape) ? 'Návrh je dostupný pro kruhový a mezikruhový průřez – ostatní tvary se kontrolují.' : SK.matInfo(SK.mat(v.mat))) },
    ],
    compute(v) {
      const M = SK.mat(v.mat), Lm = SK.limits(M);
      const lim = Lm.t, G = M.G;
      const Mk = v.Mk * 1000, Mo = v.Mo * 1000;
      const cf = v.hyp === 'hmh' ? 3 : 4;
      const fm = [], notes = [];
      let pick = null;
      let d = v.d, D = v.D, di = v.di;
      if (des(v)) {
        const c = v.shape === 'mez' ? v.c : 0;
        const Mred = Math.sqrt(Mo ** 2 + (cf / 4) * Mk ** 2);
        const dS = Math.cbrt((32 * Mred * v.k) / (PI * lim * (1 - c ** 4)));
        fm.push({ t: 'Redukovaný moment', f: v.hyp === 'hmh' ? 'M<sub>red</sub> = √(M<sub>o</sub>² + 0,75·M<sub>k</sub>²)' : 'M<sub>red</sub> = √(M<sub>o</sub>² + M<sub>k</sub>²)', s: `= ${n(Mred / 1000)} N·m` });
        fm.push({ t: 'Průměr z pevnosti', f: `d<sub>σ</sub> = ∛(32·M<sub>red</sub>·k / (π·${Lm.tN}${c ? '·(1 − c⁴)' : ''}))`, s: `= ∛(32 · ${n(Mred)} · ${n(v.k)} / (π · ${n(lim)}${c ? ' · (1 − ' + n(c) + '⁴)' : ''})) = ${n(dS)} mm` });
        let dT = 0;
        if (v.stiff && Mk > 0) {
          dT = Math.pow((32 * Mk * 180 * 1000) / (PI * PI * G * v.phiD * (1 - c ** 4)), 0.25);
          fm.push({ t: 'Průměr z torzní tuhosti', f: 'd<sub>φ</sub> = ⁴√(32·M<sub>k</sub>·180·1000 / (π²·G·φ<sub>D</sub>\'' + (c ? '·(1 − c⁴)' : '') + '))', s: `= ${n(dT)} mm` });
        }
        const dreq = Math.max(dS, dT);
        const dd = SK.ceilStd(dreq, SK.data.stdD) || Math.ceil(dreq);
        if (v.shape === 'kruh') d = dd; else { D = dd; di = Math.floor(dd * c * 10) / 10; }
        pick = { l: 'Navržený průměr', v: v.shape === 'kruh' ? '⌀ ' + n(d) + ' mm' : '⌀ ' + n(D) + ' / ⌀ ' + n(di) + ' mm', s: `požadováno ${n(dreq, 2)} mm (rozhoduje ${dT > dS ? 'tuhost' : 'pevnost'})` };
      }
      let Ip, Wk, Wo, Ik, name, ac = null;
      if (v.shape === 'kruh') {
        Ip = (PI * d ** 4) / 32; Wk = (PI * d ** 3) / 16; Wo = Wk / 2; Ik = Ip; name = '⌀' + n(d);
        fm.push({ t: 'Polární kvadratický moment', f: 'I<sub>p</sub> = π·d⁴/32', s: `= π · ${n(d)}⁴ / 32 = ${n(Ip)} mm⁴` });
        fm.push({ t: 'Průřezový modul v krutu', f: 'W<sub>k</sub> = π·d³/16', s: `= π · ${n(d)}³ / 16 = ${n(Wk)} mm³` });
        fm.push({ t: 'Průřezový modul v ohybu', f: 'W<sub>o</sub> = π·d³/32 = W<sub>k</sub>/2', s: `= ${n(Wo)} mm³` });
      } else if (v.shape === 'mez') {
        if (!(di < D)) throw new Error('Vnitřní průměr musí být menší než vnější.');
        Ip = (PI * (D ** 4 - di ** 4)) / 32; Wk = Ip / (D / 2); Wo = Wk / 2; Ik = Ip; name = '⌀' + n(D) + '/⌀' + n(di);
        fm.push({ t: 'Polární kvadratický moment', f: 'I<sub>p</sub> = π·(D⁴ − d⁴)/32', s: `= π · (${n(D)}⁴ − ${n(di)}⁴) / 32 = ${n(Ip)} mm⁴` });
        fm.push({ t: 'Průřezový modul v krutu', f: 'W<sub>k</sub> = π·(D⁴ − d⁴)/(16·D)', s: `= ${n(Wk)} mm³` });
        fm.push({ t: 'Průřezový modul v ohybu', f: 'W<sub>o</sub> = W<sub>k</sub>/2', s: `= ${n(Wo)} mm³` });
      } else if (v.shape === 'bredt') {
        const b = v.b, h = v.h, t = v.t;
        if (2 * t >= Math.min(b, h)) throw new Error('Tloušťka stěny je příliš velká.');
        const Am = (b - t) * (h - t), pm = 2 * (b + h - 2 * t);
        Ik = (4 * Am * Am * t) / pm; Wk = 2 * Am * t; Ip = Ik; Wo = (b * h ** 3 - (b - 2 * t) * (h - 2 * t) ** 3) / (6 * h); name = n(h) + '×' + n(b) + '×' + n(t);
        fm.push({ t: 'Uzavřený tenkostěnný průřez – Bredtovy vzorce', f: 'A<sub>m</sub> = (b − t)(h − t) ; I<sub>k</sub> = 4A<sub>m</sub>²·t/p ; W<sub>k</sub> = 2·A<sub>m</sub>·t', s: `A<sub>m</sub> = ${n(Am)} mm² ; I<sub>k</sub> = ${n(Ik)} mm⁴ ; W<sub>k</sub> = ${n(Wk)} mm³` });
        fm.push({ t: 'Průřezový modul v ohybu', f: 'W<sub>o</sub> = (b·h³ − (b−2t)(h−2t)³)/(6h)', s: `= ${n(Wo)} mm³` });
      } else if (v.shape === 'open') {
        const b = v.b, h = v.h, tw = v.tw, tf = v.tf;
        if (2 * tf >= h || tw >= b) throw new Error('Nesprávné rozměry profilu.');
        Ik = (1.12 * (2 * b * tf ** 3 + (h - 2 * tf) * tw ** 3)) / 3; Wk = Ik / Math.max(tw, tf); Ip = Ik;
        Wo = (b * h ** 3 - (b - tw) * (h - 2 * tf) ** 3) / (6 * h); name = 'I ' + n(h) + '×' + n(b);
        fm.push({ t: 'Otevřený tenkostěnný průřez (součet obdélníků, vliv zaoblení η = 1,12)', f: 'I<sub>k</sub> = η/3·Σ h<sub>i</sub>·t<sub>i</sub>³ ; W<sub>k</sub> = I<sub>k</sub>/t<sub>max</sub>', s: `I<sub>k</sub> = ${n(Ik)} mm⁴ ; W<sub>k</sub> = ${n(Wk)} mm³` });
        notes.push({ type: 'warn', t: 'Otevřené profily jsou v prostém krutu velmi poddajné; při bráněném kroucení vzniká navíc normálové napětí od bimomentu (zde neuvažováno).' });
      } else {
        const b = Math.min(v.b, v.h), h = Math.max(v.b, v.h), m = h / b;
        const al = SK.interp(m, RT.m, RT.a), be = SK.interp(m, RT.m, RT.b);
        Wk = al * h * b * b; Ik = be * h * b ** 3; Ip = (b * h * (b * b + h * h)) / 12; Wo = (h * b * b) / 6; name = n(b) + '×' + n(h);
        ac = { al, be, m };
        fm.push({ t: 'Součinitele krutu obdélníku (Saint-Venant)', f: 'h/b → α, β', s: `h/b = ${n(m)} → α = ${n(al, 3)}, β = ${n(be, 3)}` });
        fm.push({ t: 'Průřezový modul v krutu', f: 'W<sub>k</sub> = α·h·b²', s: `= ${n(al, 3)} · ${n(h)} · ${n(b)}² = ${n(Wk)} mm³` });
        fm.push({ t: 'Moment tuhosti v krutu', f: 'I<sub>k</sub> = β·h·b³', s: `= ${n(be, 3)} · ${n(h)} · ${n(b)}³ = ${n(Ik)} mm⁴` });
        fm.push({ t: 'Průřezový modul v ohybu (k slabší ose)', f: 'W<sub>o</sub> = h·b²/6', s: `= ${n(Wo)} mm³` });
        notes.push({ type: 'info', t: 'U obdélníku je max. smykové napětí uprostřed delší strany; kombinace s ohybem k slabší ose je konzervativní.' });
      }
      const Aa = v.shape === 'kruh' ? (PI * d * d) / 4 : v.shape === 'mez' ? (PI * (D * D - di * di)) / 4 : v.shape === 'bredt' ? 2 * v.t * (v.b + v.h - 2 * v.t) : v.shape === 'open' ? 2 * v.b * v.tf + (v.h - 2 * v.tf) * v.tw : v.b * v.h;
      const tauV = v.V > 0 ? (v.shape === 'kruh' ? (4 * v.V) / (3 * Aa) : v.shape === 'mez' ? (2 * v.V) / Aa : v.shape === 'open' ? v.V / ((v.h - 2 * v.tf) * v.tw) : v.shape === 'bredt' ? v.V / (2 * v.t * (v.h - v.t)) : (1.5 * v.V) / Aa) : 0;
      const sigN = v.N / Aa;
      const tau = Mk / Wk + tauV, sig = Mo / Wo + Math.abs(sigN);
      if (v.N || v.V) fm.push({ t: 'Vliv osové a posouvající síly (konzervativní součet)', f: 'σ = M<sub>o</sub>/W<sub>o</sub> + |N|/S ; τ = M<sub>k</sub>/W<sub>k</sub> + τ<sub>T</sub>', s: `S = ${n(Aa)} mm² ; σ<sub>N</sub> = ${n(sigN)} MPa ; τ<sub>T</sub> = ${n(tauV)} MPa` });
      const phi = (Mk * v.L) / (G * Ik);
      const phiM = SK.deg((Mk * 1000) / (G * Ik));
      const sred = Math.sqrt(sig * sig + cf * tau * tau);
      const k = lim / sred;
      fm.push({ t: 'Smykové napětí v krutu', f: 'τ<sub>k</sub> = M<sub>k</sub> / W<sub>k</sub>', s: `= ${n(Mk)} / ${n(Wk)} = ${n(tau)} MPa` });
      fm.push({ t: 'Ohybové napětí', f: 'σ<sub>o</sub> = M<sub>o</sub> / W<sub>o</sub>', s: `= ${n(Mo)} / ${n(Wo)} = ${n(sig)} MPa` });
      fm.push({ t: 'Redukované napětí (' + (v.hyp === 'hmh' ? 'HMH' : 'Tresca') + ')', f: `σ<sub>red</sub> = √(σ<sub>o</sub>² + ${cf}·τ<sub>k</sub>²)`, s: `= √(${n(sig)}² + ${cf} · ${n(tau)}²) = ${n(sred)} MPa` });
      fm.push({ t: 'Bezpečnost', f: `k = ${Lm.tN} / σ<sub>red</sub>`, s: `= ${n(lim)} / ${n(sred)} = ${n(k)}` });
      fm.push({ t: 'Úhel zkroucení', f: 'φ = M<sub>k</sub>·L / (G·I<sub>' + (['kruh', 'mez'].includes(v.shape) ? 'p' : 'k') + '</sub>)', s: `= ${n(Mk)} · ${n(v.L)} / (${n(G)} · ${n(Ik)}) = ${n(phi, 5)} rad = ${n(SK.deg(phi), 3)}°` });
      fm.push({ t: 'Poměrný úhel zkroucení', f: 'φ\' = φ / L', s: `= ${n(phiM, 3)} °/m` });

      const res = [
        { l: 'Redukované napětí', s: 'σ<sub>red</sub>', v: sred, u: 'MPa', main: true },
        { l: 'Bezpečnost', s: 'k', v: k, u: '–', d: 2, main: true },
        { l: 'Smykové napětí v krutu', s: 'τ<sub>k</sub>', v: tau, u: 'MPa' },
        { l: 'Ohybové napětí', s: 'σ<sub>o</sub>', v: sig, u: 'MPa' },
        { l: 'Úhel zkroucení', s: 'φ', v: SK.deg(phi), u: '°', d: 3 },
        { l: 'Poměrný úhel zkroucení', s: 'φ\'', v: phiM, u: '°/m', d: 3 },
        { sec: 'Průřez ' + name + ' mm' },
        { l: 'Polární kvadratický moment', s: 'I<sub>p</sub>', v: Ip, u: 'mm⁴' },
        { l: 'Průřezový modul v krutu', s: 'W<sub>k</sub>', v: Wk, u: 'mm³' },
        { l: 'Průřezový modul v ohybu', s: 'W<sub>o</sub>', v: Wo, u: 'mm³' },
      ];
      if (!['kruh', 'mez'].includes(v.shape)) res.push({ l: 'Moment tuhosti v krutu', s: 'I<sub>k</sub>', v: Ik, u: 'mm⁴' });
      const checks = [{ l: 'Pevnost – redukované napětí', actual: sred, allow: lim / v.k, unit: 'MPa', k, kmin: v.k }];
      if (v.stiff) checks.push({ l: 'Torzní tuhost (φ\' ≤ φ<sub>D</sub>\')', actual: phiM, allow: v.phiD, unit: '°/m' });
      return { pick, results: res, checks, formulas: fm, notes, svg: sketch(v, { d, D, di, tau, sig, phi }) };
    },
  });

  function sketch(v, g) {
    const W = 560, H = 250;
    let b = '';
    const y = 120, x1 = 60, x2 = 330;
    const th = ['kruh', 'mez'].includes(v.shape) ? 60 : 56;
    b += S.wall(x1, y - 55, y + 55, 'l');
    b += S.rect(x1, y - th / 2, x2 - x1, th, 'pt pf');
    if (v.shape === 'mez') b += S.line(x1, y - th * 0.3, x2, y - th * 0.3, 'pt thin dash') + S.line(x1, y + th * 0.3, x2, y + th * 0.3, 'pt thin dash');
    b += `<ellipse class="pt pf" cx="${x2}" cy="${y}" rx="10" ry="${th / 2}"/>`;
    b += S.line(x1 - 14, y, x2 + 60, y, 'cl');
    // povrchová přímka – zkroucení (zveličeno)
    const tw = Math.min(26, Math.max(6, SK.deg(g.phi) * 18));
    b += S.line(x1, y - th / 2, x2, y - th / 2, 'ghost') + S.path(`M${x1},${y - th / 2} L${x2},${y - th / 2 + tw}`, 'fc');
    b += S.text(x2 - 50, y - th / 2 + tw + 16, 'φ', 'txa');
    // krouticí moment
    b += `<path class="mo" fill="none" d="M${x2 + 30},${y - 40} A16,40 0 1,1 ${x2 + 30},${y + 40}"/>` + S.head(x2 + 30, y + 40, Math.PI * 0.95, 'mo', 11);
    b += S.text(x2 + 54, y - 34, 'M<tspan baseline-shift="sub" font-size="70%">k</tspan>', 'txm', 'start');
    if (v.Mo > 0) {
      b += S.arc(x2 - 60, y, 30, 200, 340, 'fc') + S.text(x2 - 60, y - 40, 'M<tspan baseline-shift="sub" font-size="70%">o</tspan>', 'txf');
    }
    b += S.dim(x1, y + th / 2, x2, y + th / 2, 'L = ' + n(v.L) + ' mm', -30);
    // průřez s rozložením τ
    const cx = 470, cy = 120;
    if (v.shape === 'bredt' || v.shape === 'open') {
      const sc = Math.min(110 / v.h, 110 / v.b), w = v.b * sc, h = v.h * sc;
      if (v.shape === 'bredt') { const t = Math.max(v.t * sc, 2); b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - w / 2},${cy - h / 2} h${w} v${h} h${-w}z M${cx - w / 2 + t},${cy - h / 2 + t} v${h - 2 * t} h${w - 2 * t} v${-(h - 2 * t)}z"/>`; }
      else { const tw = Math.max(v.tw * sc, 2), tf = Math.max(v.tf * sc, 2); b += S.poly([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy - h / 2 + tf], [cx + tw / 2, cy - h / 2 + tf], [cx + tw / 2, cy + h / 2 - tf], [cx + w / 2, cy + h / 2 - tf], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2], [cx - w / 2, cy + h / 2 - tf], [cx - tw / 2, cy + h / 2 - tf], [cx - tw / 2, cy - h / 2 + tf], [cx - w / 2, cy - h / 2 + tf]], 'pt sec'); }
      b += S.dim(cx - w / 2, cy + h / 2, cx + w / 2, cy + h / 2, 'b', -12) + S.dim(cx - w / 2, cy + h / 2, cx - w / 2, cy - h / 2, 'h', 12);
      b += S.text(cx, cy - h / 2 - 12, 'τ<tspan baseline-shift="sub" font-size="70%">k</tspan> = ' + n(g.tau) + ' MPa', 'txf');
    } else if (v.shape === 'obd') {
      const bb = Math.min(v.b, v.h), hh = Math.max(v.b, v.h), sc = 110 / hh;
      b += S.rect(cx - (bb * sc) / 2, cy - (hh * sc) / 2, bb * sc, hh * sc, 'pt sec');
      b += S.arrow(cx + (bb * sc) / 2 + 2, cy + 22, cx + (bb * sc) / 2 + 2, cy - 22, 'fc', 9) + S.text(cx + (bb * sc) / 2 + 8, cy + 4, 'τ<tspan baseline-shift="sub" font-size="70%">max</tspan>', 'txf', 'start');
      b += S.dim(cx - (bb * sc) / 2, cy + (hh * sc) / 2, cx + (bb * sc) / 2, cy + (hh * sc) / 2, 'b', -12) + S.dim(cx - (bb * sc) / 2, cy + (hh * sc) / 2, cx - (bb * sc) / 2, cy - (hh * sc) / 2, 'h', 12);
    } else {
      const R = 56, r = v.shape === 'mez' ? R * (g.di / g.D) : 0;
      if (r > 0) b += `<path class="pt sec" fill-rule="evenodd" d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0z"/>`;
      else b += S.circ(cx, cy, R, 'pt sec');
      for (let a = 0; a < 360; a += 45) {
        const t = SK.rad(a);
        const px = cx + R * Math.cos(t), py = cy + R * Math.sin(t);
        b += S.arrow(px + 13 * Math.sin(t), py - 13 * Math.cos(t), px - 13 * Math.sin(t), py + 13 * Math.cos(t), 'fc', 8);
      }
      b += S.line(cx, cy, cx + R, cy, 'dm') + S.text(cx + R / 2, cy - 5, 'r', 'txa');
      b += S.text(cx, cy + R + 30, 'τ<tspan baseline-shift="sub" font-size="70%">k,max</tspan> = ' + n(g.tau) + ' MPa', 'txf');
    }
    return S.svg(W, H, b);
  }
})();
