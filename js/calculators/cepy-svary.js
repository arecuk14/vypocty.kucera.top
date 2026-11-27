/* C9 – Kolíky, čepy a svarové spoje */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n, PI = Math.PI;
  const P = ['pin'], FW = ['fillet'], BW = ['butt'];
  const WELD = {
    S235: { fu: 360, fy: 235, bw: 0.8, t: 'S235 (f<sub>u</sub> = 360 MPa, β<sub>w</sub> = 0,80)' },
    S275: { fu: 430, fy: 275, bw: 0.85, t: 'S275 (f<sub>u</sub> = 430 MPa, β<sub>w</sub> = 0,85)' },
    S355: { fu: 470, fy: 355, bw: 0.9, t: 'S355 (f<sub>u</sub> = 470 MPa, β<sub>w</sub> = 0,90)' },
    S460: { fu: 540, fy: 460, bw: 1.0, t: 'S460 (f<sub>u</sub> = 540 MPa, β<sub>w</sub> = 1,00)' },
  };
  const pinDes = (v) => v.pdes === 'design';

  const ALL = [
      { sec: 'Spoj', modes: P },
      { id: 'ptype', label: 'Typ spoje', type: 'select', modes: P, value: 'dvoj',
        options: [['dvoj', 'Čep ve vidlici – dvojstřižný'], ['jedno', 'Jednostřižný čep / kolík'], ['pricny', 'Příčný kolík v hřídeli (krouticí moment)']] },
      { id: 'pdes', label: 'Úloha', type: 'select', modes: P, value: 'check', options: [['check', 'Kontrola zadaného průměru'], ['design', 'Návrh průměru čepu']] },
      { id: 'F', label: 'Síla', sym: 'F', unit: 'N', value: 20000, pos: true, modes: P, show: (v) => v.ptype !== 'pricny' },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 120, pos: true, modes: P, show: (v) => v.ptype === 'pricny' },
      { id: 'Dh', label: 'Průměr hřídele', sym: 'D', unit: 'mm', value: 30, pos: true, modes: P, show: (v) => v.ptype === 'pricny' },
      { id: 'Dn', label: 'Vnější průměr náboje', sym: 'D<sub>n</sub>', unit: 'mm', value: 50, pos: true, modes: P, show: (v) => v.ptype === 'pricny' },
      { id: 'd', label: 'Průměr čepu / kolíku', sym: 'd', unit: 'mm', value: 20, pos: true, modes: P, show: (v) => !pinDes(v) },
      { id: 't1', label: 'Tloušťka oka / 1. dílu', sym: 't<sub>1</sub>', unit: 'mm', value: 20, pos: true, modes: P, show: (v) => v.ptype !== 'pricny' },
      { id: 't2', label: 'Tloušťka líce vidlice / 2. dílu', sym: 't<sub>2</sub>', unit: 'mm', value: 12, pos: true, modes: P, show: (v) => v.ptype !== 'pricny' },
      { id: 'fit', label: 'Uložení čepu', type: 'select', modes: P, value: 'loose', show: (v) => v.ptype === 'dvoj',
        options: [['loose', 'volně v oku i vidlici – M<sub>o</sub> = F(t₁+2t₂)/8'], ['fixed', 'pevně ve vidlici – M<sub>o</sub> = F·t₁/8'], ['none', 'bez kontroly ohybu (lícované, krátké)']] },
      { sec: 'Materiály', modes: P },
      SK.inMat('pmat', 'Materiál čepu', 'C45N', { modes: P }),
      SK.inMat('smat', 'Materiál spojovaných dílů', 'S235JR', { modes: P }),
      { id: 'k', label: 'Požadovaná bezpečnost', sym: 'k<sub>min</sub>', unit: '–', value: 2, pos: true, modes: P },

      { sec: 'Koutový svar', modes: FW },
      { id: 'a', label: 'Účinná výška svaru', sym: 'a', unit: 'mm', value: 5, pos: true, modes: FW },
      { id: 'l', label: 'Délka jednoho svaru', sym: 'l', unit: 'mm', value: 120, pos: true, modes: FW },
      { id: 'nw', label: 'Počet svarů', sym: 'n', unit: '–', value: 2, pos: true, int: true, modes: FW },
      { id: 'crat', label: 'Odečíst koncové krátery (l<sub>ef</sub> = l − 2a)', type: 'checkbox', value: true, modes: FW },
      { id: 'Fw', label: 'Návrhová síla', sym: 'F<sub>Ed</sub>', unit: 'N', value: 150000, pos: true, modes: FW },
      { id: 'th', label: 'Úhel síly k ose svaru', sym: 'θ', unit: '°', value: 0, min: 0, max: 90, modes: FW, help: '0° = podélný (boční) svar, 90° = příčný (čelní) svar' },
      { id: 'wst', label: 'Ocel základního materiálu', type: 'select', options: Object.entries(WELD).map(([k, w]) => [k, w.t]), value: 'S235', modes: FW },
      { id: 'gM2', label: 'Dílčí součinitel spolehlivosti', sym: 'γ<sub>M2</sub>', unit: '–', value: 1.25, pos: true, modes: FW },

      { sec: 'Tupý svar (plný průvar)', modes: BW },
      { id: 'bt', label: 'Tloušťka (tenčího) plechu', sym: 't', unit: 'mm', value: 10, pos: true, modes: BW },
      { id: 'bl', label: 'Délka svaru', sym: 'l', unit: 'mm', value: 200, pos: true, modes: BW },
      { id: 'run', label: 'S náběhovými / výběhovými plechy', type: 'checkbox', value: false, modes: BW },
      { id: 'bN', label: 'Normálová síla kolmo na svar', sym: 'N', unit: 'N', value: 300000, min: 0, modes: BW },
      { id: 'bV', label: 'Smyková síla podél svaru', sym: 'V', unit: 'N', value: 50000, min: 0, modes: BW },
      { id: 'bM', label: 'Ohybový moment v rovině plechu', sym: 'M', unit: 'N·m', value: 2000, min: 0, modes: BW },
      { id: 'bst', label: 'Ocel základního materiálu', type: 'select', options: Object.entries(WELD).map(([k, w]) => [k, k + ' (f<sub>y</sub> = ' + w.fy + ' MPa)']), value: 'S235', modes: BW },
      { id: 'aw', label: 'Jakost svaru', type: 'select', modes: BW, value: 1, options: [[1, 'Kontrolovaný (RTG/UT) – α<sub>w</sub> = 1,0'], [0.85, 'Běžný, vizuální kontrola – α<sub>w</sub> = 0,85'], [0.7, 'Montážní / nekontrolovaný – α<sub>w</sub> = 0,7']] },
      { id: 'gM0', label: 'Dílčí součinitel spolehlivosti', sym: 'γ<sub>M0</sub>', unit: '–', value: 1.0, pos: true, modes: BW },
  ];
  /** vstupy jednoho režimu (bez vazby na přepínač režimů) */
  const only = (mode) => ALL.filter((d) => d.modes && d.modes.includes(mode)).map((d) => Object.assign({}, d, { modes: undefined }));

  SK.register({
    id: 'cepy', cat: 'hridele', icon: 'pin',
    title: 'Čepy a kolíky',
    sub: 'Čep ve vidlici, jednostřižný čep, příčný kolík – střih, otlačení, ohyb; návrh průměru',
    keys: 'cep kolik vidlice strih otlaceni ohyb pricny kolik iso 2338',
    norm: 'ISO 2338, ISO 2341',
    inputs: only('pin'),
    compute: (v) => pin(v),
  });
  function pin(v) {
    const Mp = SK.mat(v.pmat), Ms = SK.mat(v.smat);
    const lp = SK.limits(Mp);
    const tD = lp.s / v.k, sD = lp.t / v.k, pD = Math.min(Mp.pD, Ms.pD);
    const fm = [], notes = [];
    fm.push({ t: 'Dovolená napětí', f: `τ<sub>D</sub> = ${lp.sN}/k ; σ<sub>D</sub> = ${lp.tN}/k ; p<sub>D</sub> = min(p<sub>D,čep</sub>, p<sub>D,díl</sub>)`, s: `τ<sub>D</sub> = ${n(tD)} MPa ; σ<sub>D</sub> = ${n(sD)} MPa ; p<sub>D</sub> = ${n(pD)} MPa` });
    let d = v.d, pick = null;
    if (v.ptype === 'pricny') {
      const Mk = v.Mk * 1000, D = v.Dh, Dn = v.Dn;
      if (Dn <= D) throw new Error('Vnější průměr náboje musí být větší než průměr hřídele.');
      if (pinDes(v)) {
        const dt = Math.sqrt((4 * Mk) / (PI * D * tD)), dp1 = (6 * Mk) / (D * D * pD), dp2 = (4 * Mk) / ((Dn * Dn - D * D) * pD);
        const dr = Math.max(dt, dp1, dp2);
        d = SK.ceilStd(dr, SK.data.stdPin) || Math.ceil(dr);
        fm.push({ t: 'Průměr ze střihu (2 střižné plochy)', f: 'd<sub>τ</sub> = √(4·M<sub>k</sub> / (π·D·τ<sub>D</sub>))', s: `= ${n(dt)} mm` });
        fm.push({ t: 'Průměr z otlačení v hřídeli a náboji', f: 'd<sub>p</sub> = max(6·M<sub>k</sub>/(D²·p<sub>D</sub>) ; 4·M<sub>k</sub>/((D<sub>n</sub>² − D²)·p<sub>D</sub>))', s: `= max(${n(dp1)} ; ${n(dp2)}) mm` });
        pick = { l: 'Navržený kolík', v: '⌀ ' + n(d) + ' mm', s: `d<sub>min</sub> = ${n(dr, 2)} mm (ISO 2338)` };
      }
      const tau = (4 * Mk) / (PI * d * d * D), ph = (6 * Mk) / (d * D * D), pn = (4 * Mk) / (d * (Dn * Dn - D * D));
      fm.push({ t: 'Střih kolíku (síla na střižnou plochu F = M<sub>k</sub>/D)', f: 'τ = 4·M<sub>k</sub> / (π·d²·D)', s: `= 4 · ${n(Mk)} / (π · ${n(d)}² · ${n(D)}) = ${n(tau)} MPa` });
      fm.push({ t: 'Otlačení v hřídeli (trojúhelníkové rozložení)', f: 'p<sub>h</sub> = 6·M<sub>k</sub> / (d·D²)', s: `= ${n(ph)} MPa` });
      fm.push({ t: 'Otlačení v náboji', f: 'p<sub>n</sub> = 4·M<sub>k</sub> / (d·(D<sub>n</sub>² − D²))', s: `= ${n(pn)} MPa` });
      if (d > 0.3 * D) notes.push({ type: 'warn', t: `Průměr kolíku d = ${n(d)} mm > 0,3·D – kolík výrazně oslabuje hřídel.` });
      return {
        pick, formulas: fm, notes,
        results: [
          { l: 'Smykové napětí', s: 'τ', v: tau, u: 'MPa', main: true },
          { l: 'Otlačení v hřídeli', s: 'p<sub>h</sub>', v: ph, u: 'MPa' },
          { l: 'Otlačení v náboji', s: 'p<sub>n</sub>', v: pn, u: 'MPa' },
          { l: 'Průměr kolíku', s: 'd', v: d, u: 'mm' },
          { l: 'Síla na střižnou plochu', s: 'F', v: Mk / D, u: 'N' },
        ],
        checks: [
          { l: 'Střih kolíku', actual: tau, allow: tD, unit: 'MPa', k: lp.s / tau, kmin: v.k },
          { l: 'Otlačení v hřídeli', actual: ph, allow: pD, unit: 'MPa' },
          { l: 'Otlačení v náboji', actual: pn, allow: pD, unit: 'MPa' },
        ],
        svg: crossPin(v, d),
      };
    }
    const F = v.F, i = v.ptype === 'dvoj' ? 2 : 1;
    const moArm = v.ptype === 'dvoj' ? (v.fit === 'loose' ? (v.t1 + 2 * v.t2) / 8 : v.fit === 'fixed' ? v.t1 / 8 : 0) : (v.t1 + v.t2) / 4;
    const Mo = F * moArm;
    if (pinDes(v)) {
      const dt = Math.sqrt((4 * F) / (i * PI * tD));
      const dob = Mo > 0 ? Math.cbrt((32 * Mo) / (PI * sD)) : 0;
      const dp = i === 2 ? Math.max(F / (v.t1 * pD), F / (2 * v.t2 * pD)) : F / (Math.min(v.t1, v.t2) * pD);
      const dr = Math.max(dt, dob, dp);
      d = SK.ceilStd(dr, SK.data.stdPin) || Math.ceil(dr);
      fm.push({ t: 'Průměr ze střihu', f: 'd<sub>τ</sub> = √(4·F / (i·π·τ<sub>D</sub>))', s: `= √(4 · ${n(F)} / (${i} · π · ${n(tD)})) = ${n(dt)} mm` });
      if (Mo > 0) fm.push({ t: 'Průměr z ohybu', f: 'd<sub>o</sub> = ∛(32·M<sub>o</sub> / (π·σ<sub>D</sub>))', s: `= ∛(32 · ${n(Mo)} / (π · ${n(sD)})) = ${n(dob)} mm` });
      fm.push({ t: 'Průměr z otlačení', f: i === 2 ? 'd<sub>p</sub> = max(F/(t₁·p<sub>D</sub>) ; F/(2·t₂·p<sub>D</sub>))' : 'd<sub>p</sub> = F / (t<sub>min</sub>·p<sub>D</sub>)', s: `= ${n(dp)} mm` });
      pick = { l: 'Navržený čep', v: '⌀ ' + n(d) + ' mm', s: `d<sub>min</sub> = ${n(dr, 2)} mm (rozhoduje ${dr === dt ? 'střih' : dr === dob ? 'ohyb' : 'otlačení'})` };
    }
    const tau = F / ((i * PI * d * d) / 4);
    const p1 = F / (d * v.t1), p2 = i === 2 ? F / (2 * d * v.t2) : F / (d * v.t2);
    const so = Mo / ((PI * d ** 3) / 32);
    fm.push({ t: 'Střih čepu', f: 'τ = F / (i·π·d²/4)', s: `= ${n(F)} / (${i} · π · ${n(d)}² / 4) = ${n(tau)} MPa` });
    fm.push({ t: 'Otlačení v oku (díl 1)', f: 'p<sub>1</sub> = F / (d·t<sub>1</sub>)', s: `= ${n(F)} / (${n(d)} · ${n(v.t1)}) = ${n(p1)} MPa` });
    fm.push({ t: i === 2 ? 'Otlačení ve vidlici' : 'Otlačení v dílu 2', f: i === 2 ? 'p<sub>2</sub> = F / (2·d·t<sub>2</sub>)' : 'p<sub>2</sub> = F / (d·t<sub>2</sub>)', s: `= ${n(p2)} MPa` });
    if (Mo > 0) {
      fm.push({ t: 'Ohybový moment v čepu', f: v.ptype === 'dvoj' ? (v.fit === 'loose' ? 'M<sub>o</sub> = F·(t₁ + 2t₂)/8' : 'M<sub>o</sub> = F·t₁/8') : 'M<sub>o</sub> ≈ F·(t₁ + t₂)/4', s: `= ${n(Mo / 1000)} N·m` });
      fm.push({ t: 'Ohybové napětí', f: 'σ<sub>o</sub> = 32·M<sub>o</sub> / (π·d³)', s: `= ${n(so)} MPa` });
    }
    const checks = [
      { l: 'Střih čepu', actual: tau, allow: tD, unit: 'MPa', k: lp.s / tau, kmin: v.k },
      { l: 'Otlačení – díl 1 (oko)', actual: p1, allow: pD, unit: 'MPa' },
      { l: 'Otlačení – díl 2' + (i === 2 ? ' (vidlice)' : ''), actual: p2, allow: pD, unit: 'MPa' },
    ];
    if (Mo > 0) checks.push({ l: 'Ohyb čepu', actual: so, allow: sD, unit: 'MPa', k: lp.t / so, kmin: v.k });
    return {
      pick, formulas: fm, notes, checks,
      results: [
        { l: 'Smykové napětí', s: 'τ', v: tau, u: 'MPa', main: true },
        { l: 'Otlačení v oku', s: 'p<sub>1</sub>', v: p1, u: 'MPa' },
        { l: 'Otlačení ve vidlici / dílu 2', s: 'p<sub>2</sub>', v: p2, u: 'MPa' },
        { l: 'Ohybové napětí', s: 'σ<sub>o</sub>', v: so, u: 'MPa' },
        { l: 'Ohybový moment', s: 'M<sub>o</sub>', v: Mo / 1000, u: 'N·m' },
        { l: 'Průměr čepu', s: 'd', v: d, u: 'mm' },
      ],
      svg: clevis(v, d, i),
    };
  }

  function clevis(v, d, i) {
    const W = 560, H = 280, cx = 230;
    const tot = i === 2 ? v.t1 + 2 * v.t2 : v.t1 + v.t2;
    const sc = Math.min(170 / tot, 3.2 * 46 / d);
    const t1 = v.t1 * sc, t2 = v.t2 * sc, dd = Math.max(d * sc, 10);
    let y = 140 - (tot * sc) / 2;
    let b = '';
    const plate = (y0, h, side) => (side === 'L' ? S.rect(40, y0, cx + 60 - 40, h) : S.rect(cx - 60, y0, 470 - cx + 60, h));
    if (i === 2) {
      b += plate(y, t2, 'L'); const yE = y + t2; b += plate(yE, t1, 'R'); b += plate(yE + t1, t2, 'L');
      b += S.arrow(40, y + t2 / 2, 2, y + t2 / 2) + S.arrow(40, yE + t1 + t2 / 2, 2, yE + t1 + t2 / 2) + S.arrow(470, yE + t1 / 2, 520, yE + t1 / 2);
      b += S.text(16, y - 4, 'F/2', 'txf') + S.text(16, yE + t1 + t2 + 16, 'F/2', 'txf') + S.text(500, yE + t1 / 2 - 8, 'F', 'txf');
      b += S.dim(cx + 90, y, cx + 90, y + t2, 't₂', -12) + S.dim(cx + 90, yE, cx + 90, yE + t1, 't₁', -12);
      b += S.line(cx - 40, yE, cx + 40, yE, 'fc dash') + S.line(cx - 40, yE + t1, cx + 40, yE + t1, 'fc dash');
    } else {
      b += plate(y, t1, 'R') + plate(y + t1, t2, 'L');
      b += S.arrow(470, y + t1 / 2, 520, y + t1 / 2) + S.arrow(40, y + t1 + t2 / 2, 2, y + t1 + t2 / 2);
      b += S.text(500, y + t1 / 2 - 8, 'F', 'txf') + S.text(16, y + t1 + t2 + 16, 'F', 'txf');
      b += S.dim(cx + 90, y, cx + 90, y + t1, 't₁', -12) + S.dim(cx + 90, y + t1, cx + 90, y + t1 + t2, 't₂', -12);
      b += S.line(cx - 40, y + t1, cx + 40, y + t1, 'fc dash');
    }
    const top = y - 10, bot = y + tot * sc + 10;
    b += S.rect(cx - dd / 2, top, dd, bot - top, 'pt sec') + S.rect(cx - dd * 0.8, top - 8, dd * 1.6, 8, 'pt pf') + S.rect(cx - dd * 0.75, bot, dd * 1.5, 5, 'pt pf');
    b += S.line(cx, top - 20, cx, bot + 22, 'cl');
    b += S.dim(cx - dd / 2, bot + 18, cx + dd / 2, bot + 18, '⌀' + n(d), -10);
    return S.svg(W, H, b);
  }

  function crossPin(v, d) {
    const W = 560, H = 290, cx = 230, cy = 145;
    const sc = 230 / v.Dn, R = (v.Dh / 2) * sc, Rn = (v.Dn / 2) * sc, dd = d * sc;
    let b = S.circ(cx, cy, Rn, 'pt pf') + S.circ(cx, cy, R, 'pt sec');
    b += S.rect(cx - Rn - 6, cy - dd / 2, 2 * Rn + 12, dd, 'pt pf');
    b += S.line(cx - R, cy - dd / 2 - 8, cx - R, cy + dd / 2 + 8, 'fc dash') + S.line(cx + R, cy - dd / 2 - 8, cx + R, cy + dd / 2 + 8, 'fc dash');
    b += S.line(cx - Rn - 20, cy, cx + Rn + 20, cy, 'cl') + S.line(cx, cy - Rn - 20, cx, cy + Rn + 20, 'cl');
    b += S.arc(cx, cy, R * 0.55, 200, 320, 'mo') + S.text(cx, cy - R * 0.55 - 10, 'M<tspan baseline-shift="sub" font-size="70%">k</tspan>', 'txm');
    b += S.dim(cx - R, cy + R + 4, cx + R, cy + R + 4, '⌀D = ' + n(v.Dh), -14) + S.dim(cx - Rn, cy + Rn, cx + Rn, cy + Rn, '⌀Dₙ = ' + n(v.Dn), -18);
    b += S.dim(cx + Rn + 10, cy + dd / 2, cx + Rn + 10, cy - dd / 2, '⌀' + n(d), -10);
    b += S.text(470, 60, 'střižné plochy', 'txs');
    return S.svg(W, H, b);
  }

})();
