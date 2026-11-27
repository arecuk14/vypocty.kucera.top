/* Převody jednotek (TDS-Jednotky): technické a fyzikální jednotky, soustava SI,
   číselné soustavy a římské číslice. */
(function () {
  'use strict';
  const SK = window.SK, n = SK.n;
  const PI = Math.PI;
  /* veličiny: [id, název, SI jednotka, [[značka, název, faktor k SI]]] */
  const Q = [
    ['len', 'Délka', 'm', [['mm', 'milimetr', 1e-3], ['cm', 'centimetr', 1e-2], ['dm', 'decimetr', 0.1], ['m', 'metr', 1], ['km', 'kilometr', 1e3], ['µm', 'mikrometr', 1e-6], ['nm', 'nanometr', 1e-9],
      ['in', 'palec (inch) ″', 0.0254], ['ft', 'stopa (foot) ′', 0.3048], ['yd', 'yard', 0.9144], ['mi', 'míle (statute)', 1609.344], ['nmi', 'námořní míle', 1852], ['mil', 'mil / thou (0,001″)', 2.54e-5],
      ['pal.v', 'palec vídeňský (hist.)', 0.026340], ['stopa.v', 'stopa vídeňská (hist.)', 0.316081], ['loket', 'loket pražský (hist.)', 0.5914], ['sáh', 'sáh vídeňský (hist.)', 1.896484], ['míle.r', 'míle rakouská (hist.)', 7585.94]]],
    ['area', 'Plocha', 'm²', [['mm²', 'čtvereční milimetr', 1e-6], ['cm²', 'čtvereční centimetr', 1e-4], ['dm²', 'čtvereční decimetr', 1e-2], ['m²', 'čtvereční metr', 1], ['a', 'ar', 100], ['ha', 'hektar', 1e4],
      ['km²', 'čtvereční kilometr', 1e6], ['in²', 'čtvereční palec', 6.4516e-4], ['ft²', 'čtvereční stopa', 0.09290304], ['yd²', 'čtvereční yard', 0.83612736], ['acre', 'akr', 4046.8564224], ['jitro', 'jitro (hist.)', 5754.64], ['sáh²', 'čtvereční sáh (hist.)', 3.596652]]],
    ['vol', 'Objem', 'm³', [['mm³', 'krychlový milimetr', 1e-9], ['cm³', 'krychlový centimetr', 1e-6], ['ml', 'mililitr', 1e-6], ['l', 'litr', 1e-3], ['dm³', 'krychlový decimetr', 1e-3], ['hl', 'hektolitr', 0.1], ['m³', 'krychlový metr', 1],
      ['in³', 'krychlový palec', 1.6387064e-5], ['ft³', 'krychlová stopa', 0.028316846592], ['gal', 'galon US', 3.785411784e-3], ['gal UK', 'galon britský', 4.54609e-3], ['bbl', 'barel (ropný)', 0.158987294928], ['máz', 'máz (hist.)', 1.415]]],
    ['mass', 'Hmotnost', 'kg', [['mg', 'miligram', 1e-6], ['g', 'gram', 1e-3], ['dag', 'dekagram', 1e-2], ['kg', 'kilogram', 1], ['q', 'metrický cent', 100], ['t', 'tuna', 1e3], ['ct', 'karát', 2e-4],
      ['oz', 'unce (avoirdupois)', 0.028349523125], ['lb', 'libra (pound)', 0.45359237], ['st', 'stone', 6.35029318], ['sh tn', 'krátká tuna (US)', 907.18474], ['l tn', 'dlouhá tuna (UK)', 1016.0469088], ['lib.v', 'libra vídeňská (hist.)', 0.56001], ['cent.v', 'cent vídeňský (hist.)', 56.001]]],
    ['dens', 'Hustota', 'kg/m³', [['kg/m³', 'kilogram na m³', 1], ['g/cm³', 'gram na cm³', 1e3], ['kg/dm³', 'kilogram na dm³', 1e3], ['t/m³', 'tuna na m³', 1e3], ['g/l', 'gram na litr', 1], ['lb/in³', 'libra na in³', 27679.9047], ['lb/ft³', 'libra na ft³', 16.01846337], ['lb/gal', 'libra na galon US', 119.826427]]],
    ['force', 'Síla', 'N', [['N', 'newton', 1], ['kN', 'kilonewton', 1e3], ['MN', 'meganewton', 1e6], ['mN', 'milinewton', 1e-3], ['kp', 'kilopond', 9.80665], ['p', 'pond', 9.80665e-3], ['Mp', 'megapond', 9806.65],
      ['dyn', 'dyn', 1e-5], ['lbf', 'pound-force', 4.4482216152605], ['kip', 'kip (1000 lbf)', 4448.2216152605], ['ozf', 'ounce-force', 0.27801385], ['pdl', 'poundal', 0.138254954376]]],
    ['torque', 'Moment síly', 'N·m', [['N·m', 'newtonmetr', 1], ['N·mm', 'newtonmilimetr', 1e-3], ['N·cm', 'newtoncentimetr', 1e-2], ['kN·m', 'kilonewtonmetr', 1e3], ['kp·m', 'kilopondmetr', 9.80665], ['kp·cm', 'kilopondcentimetr', 0.0980665],
      ['lbf·ft', 'pound-force foot', 1.3558179483], ['lbf·in', 'pound-force inch', 0.1129848290], ['ozf·in', 'ounce-force inch', 0.0070615518], ['dyn·cm', 'dyncentimetr', 1e-7]]],
    ['press', 'Tlak a mechanické napětí', 'Pa', [['Pa', 'pascal', 1], ['hPa', 'hektopascal', 100], ['kPa', 'kilopascal', 1e3], ['MPa', 'megapascal = N/mm²', 1e6], ['GPa', 'gigapascal', 1e9], ['bar', 'bar', 1e5], ['mbar', 'milibar', 100],
      ['atm', 'fyzikální atmosféra', 101325], ['at', 'technická atmosféra (kp/cm²)', 98066.5], ['kp/mm²', 'kilopond na mm²', 9.80665e6], ['torr', 'torr (mm Hg)', 133.322368], ['mm H₂O', 'milimetr vodního sloupce', 9.80665],
      ['m H₂O', 'metr vodního sloupce', 9806.65], ['psi', 'pound per square inch', 6894.757293], ['ksi', 'kilo psi', 6894757.293], ['inHg', 'palec rtuťového sloupce', 3386.389]]],
    ['energy', 'Práce, energie, teplo', 'J', [['J', 'joule', 1], ['kJ', 'kilojoule', 1e3], ['MJ', 'megajoule', 1e6], ['Wh', 'watthodina', 3600], ['kWh', 'kilowatthodina', 3.6e6], ['MWh', 'megawatthodina', 3.6e9], ['cal', 'kalorie (IT)', 4.1868],
      ['kcal', 'kilokalorie', 4186.8], ['BTU', 'British thermal unit', 1055.05585], ['kp·m', 'kilopondmetr', 9.80665], ['ft·lbf', 'foot-pound', 1.3558179483], ['erg', 'erg', 1e-7], ['eV', 'elektronvolt', 1.602176634e-19], ['k·h', 'koňská síla·hodina', 2.64779e6]]],
    ['power', 'Výkon', 'W', [['W', 'watt', 1], ['kW', 'kilowatt', 1e3], ['MW', 'megawatt', 1e6], ['mW', 'miliwatt', 1e-3], ['k', 'koňská síla metrická (PS)', 735.49875], ['HP', 'horsepower (mechanical)', 745.69987],
      ['HP(e)', 'horsepower elektrický', 746], ['kp·m/s', 'kilopondmetr za sekundu', 9.80665], ['kcal/h', 'kilokalorie za hodinu', 1.163], ['BTU/h', 'BTU za hodinu', 0.29307107], ['ft·lbf/s', 'foot-pound za sekundu', 1.3558179483], ['TR', 'tona chladu', 3516.85]]],
    ['speed', 'Rychlost', 'm/s', [['m/s', 'metr za sekundu', 1], ['km/h', 'kilometr za hodinu', 1 / 3.6], ['m/min', 'metr za minutu', 1 / 60], ['mm/s', 'milimetr za sekundu', 1e-3], ['mm/min', 'milimetr za minutu', 1 / 60000],
      ['ft/s', 'stopa za sekundu', 0.3048], ['ft/min', 'stopa za minutu', 0.00508], ['in/s', 'palec za sekundu', 0.0254], ['mph', 'míle za hodinu', 0.44704], ['kn', 'uzel', 1852 / 3600], ['Ma', 'Mach (15 °C)', 340.29]]],
    ['omega', 'Úhlová rychlost a frekvence otáčení', 'rad/s', [['rad/s', 'radián za sekundu', 1], ['min⁻¹', 'otáčky za minutu (ot/min)', (2 * PI) / 60], ['s⁻¹', 'otáčky za sekundu', 2 * PI], ['Hz', 'hertz (ot/s)', 2 * PI], ['°/s', 'stupeň za sekundu', PI / 180], ['rad/min', 'radián za minutu', 1 / 60]]],
    ['temp', 'Teplota', 'K', null],
    ['angle', 'Rovinný úhel', 'rad', [['rad', 'radián', 1], ['mrad', 'miliradián', 1e-3], ['°', 'stupeň', PI / 180], ['′', 'úhlová minuta', PI / 10800], ['″', 'úhlová vteřina', PI / 648000], ['gon', 'gon (grad)', PI / 200], ['ot', 'otáčka (plný úhel)', 2 * PI], ['dc', 'dílec (6400)', (2 * PI) / 6400]]],
    ['lux', 'Osvětlení', 'lx', [['lx', 'lux (lm/m²)', 1], ['klx', 'kilolux', 1e3], ['ph', 'phot', 1e4], ['fc', 'foot-candle', 10.7639104]]],
    ['lum', 'Jas', 'cd/m²', [['cd/m²', 'kandela na m² (nit)', 1], ['sb', 'stilb', 1e4], ['asb', 'apostilb', 1 / PI], ['fL', 'foot-lambert', 3.4262591], ['L', 'lambert', 1e4 / PI]]],
    ['visc', 'Dynamická viskozita', 'Pa·s', [['Pa·s', 'pascalsekunda', 1], ['mPa·s', 'milipascalsekunda', 1e-3], ['P', 'poise', 0.1], ['cP', 'centipoise', 1e-3], ['kp·s/m²', 'kilopondsekunda na m²', 9.80665], ['lbf·s/ft²', 'pound-force second per ft²', 47.880259]]],
    ['kvisc', 'Kinematická viskozita', 'm²/s', [['m²/s', 'metr² za sekundu', 1], ['mm²/s', 'mm² za sekundu (cSt)', 1e-6], ['cSt', 'centistokes', 1e-6], ['St', 'stokes', 1e-4], ['ft²/s', 'stopa² za sekundu', 0.09290304]]],
    ['flow', 'Objemový průtok', 'm³/s', [['m³/s', 'm³ za sekundu', 1], ['m³/h', 'm³ za hodinu', 1 / 3600], ['l/s', 'litr za sekundu', 1e-3], ['l/min', 'litr za minutu', 1 / 60000], ['l/h', 'litr za hodinu', 1 / 3.6e6], ['gpm', 'galon US za minutu', 6.30901964e-5], ['cfm', 'ft³ za minutu', 4.71947443e-4]]],
    ['inertia', 'Kvadratický moment průřezu', 'm⁴', [['mm⁴', 'mm⁴', 1e-12], ['cm⁴', 'cm⁴', 1e-8], ['m⁴', 'm⁴', 1], ['in⁴', 'in⁴', 4.162314256e-7]]],
    ['modulus', 'Průřezový modul', 'm³', [['mm³', 'mm³', 1e-9], ['cm³', 'cm³', 1e-6], ['m³', 'm³', 1], ['in³', 'in³', 1.6387064e-5]]],
  ];
  const TEMP = [['°C', 'stupeň Celsia', (x) => x + 273.15, (k) => k - 273.15], ['K', 'kelvin', (x) => x, (k) => k], ['°F', 'stupeň Fahrenheita', (x) => (x - 32) * 5 / 9 + 273.15, (k) => (k - 273.15) * 9 / 5 + 32],
    ['°R', 'stupeň Rankina', (x) => (x * 5) / 9, (k) => (k * 9) / 5], ['°Ré', 'stupeň Réaumura (hist.)', (x) => x * 1.25 + 273.15, (k) => (k - 273.15) * 0.8]];
  const units = (q) => (q[0] === 'temp' ? TEMP.map((t) => [t[0], t[1]]) : q[3]);

  SK.register({
    id: 'jednotky', cat: 'jednotky', icon: 'units', norm: 'ISO 80000, zákon č. 505/1990 Sb.',
    title: 'Převodník technických a fyzikálních jednotek',
    sub: 'Délka, plocha, objem, hmotnost, síla, moment, tlak, energie, výkon, rychlost, otáčky, teplota, úhel, světlo, viskozita, průtok – SI, angloamerické i historické jednotky',
    keys: 'prevod jednotek palec inch lb kp psi bar kwh hp kelvin fahrenheit viskozita sah loket',
    inputs: [
      { id: 'q', label: 'Veličina', type: 'select', value: 'press', options: Q.map((q) => [q[0], q[1]]) },
      { id: 'x', label: 'Hodnota', unit: '', value: 10, any: true },
      { id: 'u', label: 'Jednotka', type: 'select', value: 'bar', options: (v) => units(Q.find((q) => q[0] === v.q) || Q[0]).map((u) => [u[0], u[0] + ' – ' + u[1]]) },
    ],
    compute(v) {
      const q = Q.find((x) => x[0] === v.q) || Q[0];
      let rows, si, hl;
      if (q[0] === 'temp') {
        const t = TEMP.find((x) => x[0] === v.u) || TEMP[0];
        const K = t[2](v.x);
        if (K < 0) throw new Error('Teplota nižší než absolutní nula.');
        rows = TEMP.map((x) => [x[0], x[1], n(x[3](K), 4)]);
        si = K; hl = TEMP.indexOf(t);
      } else {
        const u = q[3].find((x) => x[0] === v.u) || q[3][0];
        si = v.x * u[2];
        rows = q[3].map((x) => [x[0], x[1], n(si / x[2], 6)]);
        hl = q[3].indexOf(u);
      }
      return {
        results: [{ l: 'Zadáno', t: n(v.x, 8) + ' ' + v.u, main: true }, { l: 'V jednotce SI', t: n(si, 8) + ' ' + q[2], main: true }],
        tables: [{ t: q[1] + ': ' + n(v.x, 8) + ' ' + v.u + ' =', head: ['Značka', 'Jednotka', 'Hodnota'], rows, hl }],
        formulas: q[0] === 'temp'
          ? [{ t: 'Převody teplot', f: 'T[K] = t[°C] + 273,15 ; t[°F] = 1,8·t[°C] + 32 ; T[°R] = 1,8·T[K]' }]
          : [{ t: 'Převod přes jednotku SI', f: 'x<sub>cíl</sub> = x · k<sub>zdroj</sub> / k<sub>cíl</sub>', s: `1 ${v.u} = ${n((q[3].find((x) => x[0] === v.u) || [0, 0, 1])[2], 8)} ${q[2]}` }],
        notes: [{ type: 'info', t: 'Historické jednotky (vídeňská soustava platná v českých zemích do r. 1876) jsou uvedeny orientačně.' }],
      };
    },
  });

  /* --------------------- soustava SI --------------------- */
  const BASE = [['délka', 'metr', 'm', 'l'], ['hmotnost', 'kilogram', 'kg', 'm'], ['čas', 'sekunda', 's', 't'], ['elektrický proud', 'ampér', 'A', 'I'], ['termodynamická teplota', 'kelvin', 'K', 'T'],
    ['látkové množství', 'mol', 'mol', 'n'], ['svítivost', 'kandela', 'cd', 'I_v']];
  const DER = [['rovinný úhel', 'radián', 'rad', 'm/m'], ['prostorový úhel', 'steradián', 'sr', 'm²/m²'], ['frekvence', 'hertz', 'Hz', 's⁻¹'], ['síla', 'newton', 'N', 'kg·m·s⁻²'], ['tlak, napětí', 'pascal', 'Pa', 'N/m² = kg·m⁻¹·s⁻²'],
    ['energie, práce, teplo', 'joule', 'J', 'N·m = kg·m²·s⁻²'], ['výkon', 'watt', 'W', 'J/s = kg·m²·s⁻³'], ['elektrický náboj', 'coulomb', 'C', 'A·s'], ['elektrické napětí', 'volt', 'V', 'W/A'], ['kapacita', 'farad', 'F', 'C/V'],
    ['elektrický odpor', 'ohm', 'Ω', 'V/A'], ['vodivost', 'siemens', 'S', 'A/V'], ['magnetický tok', 'weber', 'Wb', 'V·s'], ['magnetická indukce', 'tesla', 'T', 'Wb/m²'], ['indukčnost', 'henry', 'H', 'Wb/A'],
    ['Celsiova teplota', 'stupeň Celsia', '°C', 'K − 273,15'], ['světelný tok', 'lumen', 'lm', 'cd·sr'], ['osvětlení', 'lux', 'lx', 'lm/m²'], ['aktivita', 'becquerel', 'Bq', 's⁻¹'], ['dávka', 'gray', 'Gy', 'J/kg'],
    ['dávkový ekvivalent', 'sievert', 'Sv', 'J/kg'], ['katalytická aktivita', 'katal', 'kat', 'mol·s⁻¹']];
  const PREF = [['quetta', 'Q', '10³⁰'], ['ronna', 'R', '10²⁷'], ['yotta', 'Y', '10²⁴'], ['zetta', 'Z', '10²¹'], ['exa', 'E', '10¹⁸'], ['peta', 'P', '10¹⁵'], ['tera', 'T', '10¹²'], ['giga', 'G', '10⁹'], ['mega', 'M', '10⁶'],
    ['kilo', 'k', '10³'], ['hekto', 'h', '10²'], ['deka', 'da', '10¹'], ['deci', 'd', '10⁻¹'], ['centi', 'c', '10⁻²'], ['mili', 'm', '10⁻³'], ['mikro', 'µ', '10⁻⁶'], ['nano', 'n', '10⁻⁹'], ['piko', 'p', '10⁻¹²'],
    ['femto', 'f', '10⁻¹⁵'], ['atto', 'a', '10⁻¹⁸'], ['zepto', 'z', '10⁻²¹'], ['yokto', 'y', '10⁻²⁴'], ['ronto', 'r', '10⁻²⁷'], ['quekto', 'q', '10⁻³⁰']];
  const OTHER = [['minuta, hodina, den', 'min, h, d', '60 s, 3600 s, 86 400 s'], ['litr', 'l, L', '1 dm³'], ['tuna', 't', '1000 kg'], ['hektar', 'ha', '10⁴ m²'], ['stupeň, minuta, vteřina', '°, ′, ″', 'π/180 rad …'],
    ['elektronvolt', 'eV', '1,602 176 634·10⁻¹⁹ J'], ['astronomická jednotka', 'au', '149 597 870 700 m'], ['dalton', 'Da', '1,660 539·10⁻²⁷ kg'], ['bar (vedlejší)', 'bar', '10⁵ Pa']];
  SK.register({
    id: 'si-soustava', cat: 'jednotky', icon: 'si', norm: 'SI brožura BIPM (9. vyd.), ISO 80000-1',
    title: 'Soustava SI – přehled jednotek a předpon',
    sub: 'Základní a odvozené jednotky SI, vedlejší jednotky, předpony od 10⁻³⁰ (quekto) do 10³⁰ (quetta)',
    keys: 'si soustava zakladni jednotky odvozene predpony kilo mega mikro nano yotta',
    inputs: [{ id: 'what', label: 'Zobrazit', type: 'select', value: 'all', options: [['all', 'Vše'], ['base', 'Základní jednotky'], ['der', 'Odvozené jednotky se zvláštním názvem'], ['other', 'Vedlejší jednotky'], ['pref', 'Předpony SI']] }],
    compute(v) {
      const T = [];
      if (v.what === 'all' || v.what === 'base') T.push({ t: 'Základní jednotky SI (definice od 20. 5. 2019 pomocí přírodních konstant)', head: ['Veličina', 'Jednotka', 'Značka', 'Symbol veličiny'], rows: BASE });
      if (v.what === 'all' || v.what === 'der') T.push({ t: 'Odvozené jednotky SI se zvláštním názvem', head: ['Veličina', 'Jednotka', 'Značka', 'Vyjádření'], rows: DER });
      if (v.what === 'all' || v.what === 'other') T.push({ t: 'Jednotky povolené k užívání se SI', head: ['Jednotka', 'Značka', 'Hodnota'], rows: OTHER });
      if (v.what === 'all' || v.what === 'pref') T.push({ t: 'Předpony SI (vč. ronna, quetta, ronto, quekto z r. 2022)', head: ['Předpona', 'Značka', 'Násobek'], rows: PREF });
      return {
        tables: T,
        notes: [{ type: 'info', t: 'Definující konstanty SI: Δν<sub>Cs</sub> = 9 192 631 770 Hz, c = 299 792 458 m/s, h = 6,626 070 15·10⁻³⁴ J·s, e = 1,602 176 634·10⁻¹⁹ C, k = 1,380 649·10⁻²³ J/K, N<sub>A</sub> = 6,022 140 76·10²³ mol⁻¹, K<sub>cd</sub> = 683 lm/W.' }],
      };
    },
  });

  /* --------------------- číselné soustavy a římské číslice --------------------- */
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const toRoman = (x) => { let s = ''; let r = x; ROM.forEach(([v, c]) => { while (r >= v) { s += c; r -= v; } }); return s; };
  const fromRoman = (s) => {
    const t = s.toUpperCase().trim();
    if (!/^[MDCLXVI]+$/.test(t)) throw new Error('Neplatné římské číslo (povolené znaky M, D, C, L, X, V, I).');
    const val = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
    let sum = 0;
    for (let i = 0; i < t.length; i++) { const a = val[t[i]], b = val[t[i + 1]] || 0; sum += a < b ? -a : a; }
    if (toRoman(sum) !== t) throw new Error(`Zápis „${t}“ není v kanonickém tvaru (správně ${toRoman(sum)}).`);
    return sum;
  };
  SK.register({
    id: 'soustavy', cat: 'jednotky', icon: 'roman', norm: '',
    title: 'Číselné soustavy a římské číslice',
    sub: 'Převod DEC ↔ HEX ↔ BIN ↔ OCT (libovolný základ 2–36) a římské číslice / letopočty ↔ desítková soustava',
    keys: 'ciselne soustavy hex bin oct dec dvojkova sestnactkova rimske cislice letopocet',
    inputs: [
      { id: 'val', label: 'Číslo', type: 'text', value: '2026' },
      { id: 'base', label: 'Zadaná soustava', type: 'select', value: 10, options: [[10, 'desítková (DEC)'], [16, 'šestnáctková (HEX)'], [2, 'dvojková (BIN)'], [8, 'osmičková (OCT)'], ['rom', 'římské číslice'], ['b', 'jiný základ…']] },
      { id: 'b', label: 'Základ soustavy', unit: '', value: 36, min: 2, max: 36, int: true, show: (v) => v.base === 'b' },
    ],
    compute(v) {
      const raw = String(v.val || '').trim().replace(/\s|_/g, '');
      if (!raw) throw new Error('Zadejte číslo.');
      let x;
      if (v.base === 'rom') x = BigInt(fromRoman(raw));
      else {
        const base = v.base === 'b' ? v.b : Number(v.base);
        const neg = raw.startsWith('-');
        const digits = (neg ? raw.slice(1) : raw).replace(/^0[xbo]/i, '').toLowerCase();
        const alpha = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
        if (!digits || [...digits].some((c) => !alpha.includes(c))) throw new Error(`Číslo obsahuje znaky neplatné pro soustavu o základu ${base}.`);
        x = [...digits].reduce((acc, c) => acc * BigInt(base) + BigInt(alpha.indexOf(c)), 0n);
        if (neg) x = -x;
      }
      const abs = x < 0n ? -x : x;
      const sign = x < 0n ? '−' : '';
      const grp = (s, k) => s.replace(new RegExp(`\\B(?=(.{${k}})+$)`, 'g'), ' ');
      const rows = [
        ['Desítková (DEC)', sign + grp(abs.toString(10), 3)],
        ['Šestnáctková (HEX)', sign + grp(abs.toString(16).toUpperCase(), 4)],
        ['Osmičková (OCT)', sign + abs.toString(8)],
        ['Dvojková (BIN)', sign + grp(abs.toString(2), 4)],
        ['Základ 36', sign + abs.toString(36).toUpperCase()],
        ['Římské číslice', x > 0n && x < 4000n ? toRoman(Number(x)) : '— (jen 1 až 3999)'],
      ];
      const bits = abs.toString(2).length;
      return {
        results: [{ l: 'Desítkově', t: sign + abs.toString(10), main: true }, { l: 'Šestnáctkově', t: sign + '0x' + abs.toString(16).toUpperCase(), main: true },
          { l: 'Dvojkově', t: sign + '0b' + abs.toString(2) }, { l: 'Počet bitů', v: bits, u: 'bit' }, { l: 'Počet bajtů', v: Math.ceil(bits / 8), u: 'B' }],
        tables: [{ t: 'Převod', head: ['Soustava', 'Zápis'], rows }],
        formulas: [{ t: 'Poziční soustava', f: 'x = Σ a<sub>i</sub> · z<sup>i</sup>' }, { t: 'Římské číslice', f: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000; menší číslice před větší se odečítá (IV = 4, CM = 900)' }],
      };
    },
  });
})();
