/* C8 – Těsná pera (ČSN 02 2562 / DIN 6885) */
(function () {
  'use strict';
  const SK = window.SK, S = SK.S, n = SK.n;
  const D = SK.data;
  const keyFor = (d) => D.keys.find((k) => d > k.dmin && d <= k.dmax) || (d >= 6 && d <= 8 ? D.keys[0] : null);
  const PD = [
    ['120', 'Ocelový náboj – klidné zatížení (p_D = 120 MPa)'], ['90', 'Ocelový náboj – mírné rázy (90 MPa)'],
    ['60', 'Ocelový náboj – silné rázy (60 MPa)'], ['70', 'Litinový náboj – klidné zatížení (70 MPa)'],
    ['50', 'Litinový náboj – rázy (50 MPa)'], ['40', 'Hliníkový náboj (40 MPa)'], ['user', 'Zadat ručně'],
  ];

  SK.register({
    id: 'pero', cat: 'hridele', icon: 'key', norm: 'ČSN 02 2562, DIN 6885',
    title: 'Těsná pera',
    sub: 'Automatický výběr pera b × h z tabulky, návrh délky l, kontrola otlačení a střihu',
    keys: 'pero tesne pero drazka naboj hridel otlaceni din 6885 csn 02 2562 krouticí moment',
    modes: [['design', 'Návrh délky'], ['check', 'Kontrola']],
    inputs: [
      { sec: 'Hřídel a zatížení' },
      { id: 'd', label: 'Průměr hřídele', sym: 'd', unit: 'mm', value: 40, min: 6, max: 150 },
      { id: 'zad', label: 'Zadání zatížení', type: 'select', options: [['Mk', 'Krouticí moment M<sub>k</sub>'], ['Pn', 'Výkon P a otáčky n']], value: 'Mk' },
      { id: 'Mk', label: 'Krouticí moment', sym: 'M<sub>k</sub>', unit: 'N·m', value: 250, pos: true, show: (v) => v.zad === 'Mk' },
      { id: 'P', label: 'Výkon', sym: 'P', unit: 'kW', value: 15, pos: true, show: (v) => v.zad === 'Pn' },
      { id: 'n', label: 'Otáčky', sym: 'n', unit: 'min⁻¹', value: 1450, pos: true, show: (v) => v.zad === 'Pn' },
      { sec: 'Pero a náboj' },
      { id: 'tvar', label: 'Tvar pera', type: 'select', options: [['A', 'A – zaoblené konce (l<sub>a</sub> = l − b)'], ['B', 'B – rovné konce (l<sub>a</sub> = l)']], value: 'A' },
      { id: 'nk', label: 'Počet per', type: 'select', options: [[1, '1 pero'], [2, '2 pera po 180° (nosnost 1,5×)']], value: 1 },
      { id: 'l', label: 'Délka pera', sym: 'l', unit: 'mm', type: 'select', value: 50, modes: ['check'],
        options: (v) => { const k = keyFor(v.d); return k ? D.keyLengths.filter((x) => x >= k.lmin && x <= k.lmax).map((x) => [x, String(x)]) : [[50, '50']]; } },
      { id: 'pDs', label: 'Náboj / provoz', type: 'select', options: PD, value: '120' },
      { id: 'pDu', label: 'Dovolený tlak', sym: 'p<sub>D</sub>', unit: 'MPa', value: 100, pos: true, show: (v) => v.pDs === 'user' },
      { id: 'tD', label: 'Dovolené napětí pera ve střihu', sym: 'τ<sub>D</sub>', unit: 'MPa', value: 80, pos: true, help: 'Pero z oceli C45 (E295): 60–100 MPa' },
      { id: 'Ln', label: 'Délka náboje', sym: 'L<sub>n</sub>', unit: 'mm', value: 60, pos: true },
    ],
    compute(v) {
      const k = keyFor(v.d);
      if (!k) throw new Error('Průměr hřídele musí být v rozsahu 6 až 150 mm.');
      const Mk = v.zad === 'Mk' ? v.Mk : (9549.3 * v.P) / v.n;
      const F = (2000 * Mk) / v.d;
      const pD = v.pDs === 'user' ? v.pDu : Number(v.pDs);
      const ne = v.nk === 2 ? 1.5 : 1;
      const hc = k.h - k.t1;
      const fm = [], notes = [];
      if (v.zad === 'Pn') fm.push({ t: 'Krouticí moment z výkonu', f: 'M<sub>k</sub> = 9549·P / n', s: `= 9549 · ${n(v.P)} / ${n(v.n)} = ${n(Mk)} N·m` });
      fm.push({ t: 'Výběr pera z tabulky ČSN 02 2562 / DIN 6885', f: `d = ${n(v.d)} mm ∈ (${k.dmin}; ${k.dmax}⟩ → b × h = ${k.name}`, s: `t<sub>1</sub> = ${n(k.t1)} mm, t<sub>2</sub> = ${n(k.t2)} mm, l = ${k.lmin} až ${k.lmax} mm` });
      fm.push({ t: 'Obvodová síla na průměru hřídele', f: 'F = 2·M<sub>k</sub> / d', s: `= 2 · ${n(Mk * 1000)} / ${n(v.d)} = ${n(F)} N` });
      let l, la, lmin = null, pick = null;
      if (v._mode === 'design') {
        const lap = F / (ne * hc * pD), las = F / (ne * k.b * v.tD);
        const lan = Math.max(lap, las);
        lmin = lan + (v.tvar === 'A' ? k.b : 0);
        fm.push({ t: 'Nosná délka z otlačení náboje', f: 'l<sub>a,p</sub> = F / (' + (ne > 1 ? '1,5·' : '') + '(h − t<sub>1</sub>)·p<sub>D</sub>)', s: `= ${n(F)} / (${ne > 1 ? '1,5 · ' : ''}${n(hc)} · ${n(pD)}) = ${n(lap)} mm` });
        fm.push({ t: 'Nosná délka ze střihu pera', f: 'l<sub>a,τ</sub> = F / (' + (ne > 1 ? '1,5·' : '') + 'b·τ<sub>D</sub>)', s: `= ${n(F)} / (${ne > 1 ? '1,5 · ' : ''}${n(k.b)} · ${n(v.tD)}) = ${n(las)} mm` });
        fm.push({ t: 'Minimální celková délka pera', f: v.tvar === 'A' ? 'l<sub>min</sub> = l<sub>a</sub> + b' : 'l<sub>min</sub> = l<sub>a</sub>', s: `= ${n(lmin)} mm` });
        l = D.keyLengths.find((x) => x >= Math.max(lmin, k.lmin) - 1e-9);
        if (!l || l > k.lmax) {
          l = l ? Math.min(l, k.lmax) : k.lmax;
          notes.push({ type: 'bad', t: `Potřebná délka přesahuje maximální délku pera ${k.lmax} mm – použijte 2 pera, drážkový hřídel nebo lisovaný spoj.` });
        }
        pick = { l: 'Navržené pero', v: `PERO ${k.b} × ${k.h} × ${l}`, s: `ČSN 02 2562 / DIN 6885 tvar ${v.tvar}${v.nk === 2 ? ' – 2 kusy' : ''} ; l<sub>min</sub> = ${n(lmin, 1)} mm` };
      } else {
        l = Number(v.l);
      }
      la = v.tvar === 'A' ? l - k.b : l;
      const p = F / (ne * la * hc), tau = F / (ne * la * k.b);
      const Mmax = (pD * ne * la * hc * v.d) / 2000;
      fm.push({ t: 'Nosná délka zvoleného pera', f: v.tvar === 'A' ? 'l<sub>a</sub> = l − b' : 'l<sub>a</sub> = l', s: `= ${n(la)} mm` });
      fm.push({ t: 'Tlak na boku drážky náboje', f: 'p = F / (' + (ne > 1 ? '1,5·' : '') + 'l<sub>a</sub>·(h − t<sub>1</sub>))', s: `= ${n(F)} / (${ne > 1 ? '1,5 · ' : ''}${n(la)} · ${n(hc)}) = ${n(p)} MPa` });
      fm.push({ t: 'Smykové napětí v peru', f: 'τ = F / (' + (ne > 1 ? '1,5·' : '') + 'l<sub>a</sub>·b)', s: `= ${n(F)} / (${ne > 1 ? '1,5 · ' : ''}${n(la)} · ${n(k.b)}) = ${n(tau)} MPa` });
      fm.push({ t: 'Přenositelný krouticí moment (otlačení)', f: 'M<sub>k,max</sub> = p<sub>D</sub>·l<sub>a</sub>·(h − t<sub>1</sub>)·d / 2', s: `= ${n(Mmax)} N·m` });
      if (l > v.Ln) notes.push({ type: 'warn', t: `Délka pera l = ${l} mm je větší než délka náboje L<sub>n</sub> = ${n(v.Ln)} mm.` });
      if (l > 1.6 * v.d) notes.push({ type: 'warn', t: 'Délka pera přesahuje cca 1,6·d – rozložení tlaku po délce je nerovnoměrné, zvažte 2 pera nebo drážkování.' });
      notes.push({ type: 'info', t: `Drážka v hřídeli: šířka b = ${k.b} P9 (pevné uložení) / N9 (normální), hloubka t<sub>1</sub> = ${n(k.t1)} mm → rozměr d − t<sub>1</sub> = ${n(v.d - k.t1, 1)} mm. Drážka v náboji: b = ${k.b} P9 / JS9, d + t<sub>2</sub> = ${n(v.d + k.t2, 1)} mm.` });
      const res = [
        { l: 'Pero b × h × l', t: `${k.b} × ${k.h} × ${l}`, u: 'mm', main: true },
        { l: 'Tlak v náboji', s: 'p', v: p, u: 'MPa', main: true },
        { l: 'Smyk v peru', s: 'τ', v: tau, u: 'MPa' },
        { l: 'Krouticí moment', s: 'M<sub>k</sub>', v: Mk, u: 'N·m' },
        { l: 'Obvodová síla', s: 'F', v: F, u: 'N' },
        { l: 'Nosná délka', s: 'l<sub>a</sub>', v: la, u: 'mm' },
        { l: 'Přenositelný moment', s: 'M<sub>k,max</sub>', v: Mmax, u: 'N·m' },
        { l: 'Hloubka drážky v hřídeli', s: 't<sub>1</sub>', v: k.t1, u: 'mm' },
        { l: 'Hloubka drážky v náboji', s: 't<sub>2</sub>', v: k.t2, u: 'mm' },
        { l: 'Rozsah délek pera', t: k.lmin + ' – ' + k.lmax, u: 'mm' },
      ];
      if (lmin !== null) res.splice(2, 0, { l: 'Minimální délka', s: 'l<sub>min</sub>', v: lmin, u: 'mm', d: 1 });
      const ki = D.keys.indexOf(k);
      const part = D.keys.slice(Math.max(0, ki - 2), ki + 3);
      return {
        pick, results: res, formulas: fm, notes,
        checks: [
          { l: 'Otlačení drážky náboje', actual: p, allow: pD, unit: 'MPa' },
          { l: 'Střih pera', actual: tau, allow: v.tD, unit: 'MPa' },
        ],
        tables: [{
          t: 'Výřez z tabulky těsných per', head: ['d [mm]', 'b × h', 't<sub>1</sub>', 't<sub>2</sub>', 'l [mm]'],
          rows: part.map((x) => [`${x.dmin} – ${x.dmax}`, x.name, n(x.t1), n(x.t2), `${x.lmin} – ${x.lmax}`]), hl: part.indexOf(k),
        }],
        svgs: [{ t: 'Řez spojem', svg: section(v.d, k) }, { t: 'Pero – půdorys', svg: plan(k, l, la, v.tvar, F) }],
      };
    },
  });

  function section(d, k) {
    const W = 560, H = 300, cx = 200, cy = 160;
    const Dh = 1.8 * d, sc = 250 / Dh;
    const R = (d / 2) * sc, Rh = (Dh / 2) * sc;
    const Y = (y) => cy - y * sc, X = (x) => cx + x * sc;
    let b = '';
    b += S.circ(cx, cy, Rh, 'pt pf');
    b += S.rect(X(-k.b / 2), Y(d / 2 + k.t2), k.b * sc, (k.t2 + 1) * sc, 'pt bgf');
    b += S.circ(cx, cy, R, 'pt sec');
    b += S.rect(X(-k.b / 2), Y(d / 2 + 0.2), k.b * sc, (k.t1 + 0.2) * sc, 'pt bgf');
    b += S.rect(X(-k.b / 2), Y(d / 2 - k.t1 + k.h), k.b * sc, k.h * sc, 'pt pf');
    b += S.line(cx - Rh - 12, cy, cx + Rh + 12, cy, 'cl') + S.line(cx, cy + Rh + 12, cx, Y(d / 2 + k.t2) - 26, 'cl');
    b += S.dim(X(-k.b / 2), Y(d / 2 + k.t2), X(k.b / 2), Y(d / 2 + k.t2), 'b = ' + k.b, 14);
    b += S.dim(X(k.b / 2), Y(d / 2 - k.t1), X(k.b / 2), Y(d / 2 - k.t1 + k.h), 'h = ' + k.h, -40);
    b += S.dim(X(-k.b / 2), Y(d / 2 - k.t1), X(-k.b / 2), Y(d / 2), 't₁', 26);
    b += S.dim(X(-k.b / 2), Y(d / 2), X(-k.b / 2), Y(d / 2 + k.t2), 't₂', 26);
    b += S.dim(cx - R, cy + R * 0.55, cx + R, cy + R * 0.55, '⌀' + n(d), 0);
    b += S.text(430, 80, 'náboj', 'tx', 'start') + S.line(425, 76, cx + Rh * 0.75, cy - Rh * 0.55, 'mk');
    b += S.text(430, 220, 'hřídel', 'tx', 'start') + S.line(425, 216, cx + R * 0.6, cy + R * 0.3, 'mk');
    b += S.text(430, 150, 'pero ' + k.name, 'tx', 'start') + S.line(425, 146, X(k.b / 2), Y(d / 2), 'mk');
    return S.svg(W, H, b);
  }

  function plan(k, l, la, tvar, F) {
    const W = 560, H = 150, sc = Math.min(420 / l, 60 / k.b), x0 = 280 - (l * sc) / 2, y = 70;
    const w = l * sc, h = k.b * sc, r = tvar === 'A' ? h / 2 : 0;
    let b = `<rect class="pt pf" x="${x0}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" ry="${r}"/>`;
    b += S.line(x0 - 14, y, x0 + w + 14, y, 'cl');
    b += S.dim(x0, y + h / 2, x0 + w, y + h / 2, 'l = ' + l + ' mm', -22);
    if (tvar === 'A') b += S.dim(x0 + r, y - h / 2, x0 + w - r, y - h / 2, 'lₐ = ' + n(la) + ' mm', 16);
    for (let i = 1; i < 8; i++) { const xx = x0 + r + ((w - 2 * r) * i) / 8; b += S.arrow(xx, y - h / 2 - 2, xx, y - 2, 'fc', 6); }
    void F;
    return S.svg(W, H, b);
  }
})();
