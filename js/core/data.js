/* ==========================================================================
   Strojařské výpočty – DATOVÝ MODUL
   Vestavěné tabulky (materiály, závity, pera, moduly, řetězy, ISO 286, profily…)
   Jednotky: mm, N, MPa (= N/mm²), kg/m³, není-li uvedeno jinak.
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const D = (SK.data = {});

  D.g = 9.80665; // m/s²

  /* ------------------------------------------------------------------------
     MATERIÁLY (ČSN / EN) – orientační hodnoty pro tyče do cca 40 mm
     Rm, Re [MPa] – minimální hodnoty dle EN; E, G [MPa]; rho [kg/m³]
     pD [MPa] – dovolený tlak (otlačení) pro statické zatížení
     sHlim, sFlim [MPa] – meze únavy v dotyku / v ohybu pro ozubení (orientačně)
     ------------------------------------------------------------------------ */
  /** doplnění výchozích hodnot a dovolených napětí materiálu */
  SK.normMaterial = (m) => {
    const o = Object.assign({ E: 210000, G: 81000, nu: 0.3, rho: 7850, alpha: 12, cat: 'Ostatní' }, m);
    ['Rm', 'Re', 'Rmd', 'tauB', 'E', 'G', 'nu', 'rho', 'alpha', 'A5', 'HB', 'HRC', 'sigC', 'pD', 'sHlim', 'sFlim'].forEach((k) => {
      if (o[k] === '' || o[k] === undefined) o[k] = null; else if (o[k] !== null) o[k] = Number(o[k]);
    });
    o.brittle = !!o.brittle || o.Re === null;
    if (o.brittle) { if (!o.Rmd) o.Rmd = 3 * o.Rm; if (!o.tauB) o.tauB = o.Rm; }
    if (!o.pD) o.pD = Math.round((o.Re || o.Rm / 2) / 2);
    if (!o.sigC) o.sigC = Math.round(0.45 * o.Rm);
    if (!o.sHlim) o.sHlim = Math.round(2 * (o.HB || o.Rm / 3.4) + 70);
    if (!o.sFlim) o.sFlim = Math.round(0.35 * o.Rm);
    const tl = o.brittle ? o.Rm / 3 : o.Re / 1.5, cl = o.brittle ? o.Rmd / 3 : o.Re / 1.5;
    const sl = o.brittle ? o.tauB / 3 : (0.577 * o.Re) / 1.5;
    const a = o.allow || {};
    const num = (x, d) => (x === undefined || x === null || x === '' ? Math.round(d) : Number(x));
    o.allow = { t: num(a.t, tl), c: num(a.c, cl), o: num(a.o, tl * 1.1), k: num(a.k, sl), s: num(a.s, sl), p: num(a.p, o.pD) };
    return o;
  };
  /* vestavěná data (doplňují moduly js/data/*.js) */
  SK.fallback = {
    materials: { version: 1, materials: [] },
    profiles: { version: 1, series: [] },
    standards: { version: 1, tables: [] },
    custom: { version: 1, categories: [], calculators: [] },
  };
  D.materials = {};
  D.profiles = {};
  D.profileSeries = [];
  D.standards = [];

  /* ------------------------------------------------------------------------
     METRICKÉ ZÁVITY ISO (hrubé stoupání, ISO 261/724/898-1)
     [d, P, s (otvor klíče ISO 4032), dh (průchozí otvor – střední řada ISO 273)]
     d2 = d − 0,649519·P ; d3 = d − 1,226869·P ; As = π/4·((d2+d3)/2)²
     ------------------------------------------------------------------------ */
  const THR = [
    [3, 0.5, 5.5, 3.4], [4, 0.7, 7, 4.5], [5, 0.8, 8, 5.5], [6, 1, 10, 6.6], [8, 1.25, 13, 9],
    [10, 1.5, 16, 11], [12, 1.75, 18, 13.5], [14, 2, 21, 15.5], [16, 2, 24, 17.5], [18, 2.5, 27, 20],
    [20, 2.5, 30, 22], [22, 2.5, 34, 24], [24, 3, 36, 26], [27, 3, 41, 30], [30, 3.5, 46, 33],
    [33, 3.5, 50, 36], [36, 4, 55, 39], [39, 4, 60, 42], [42, 4.5, 65, 45], [45, 4.5, 70, 48],
    [48, 5, 75, 52], [52, 5, 80, 56], [56, 5.5, 85, 62], [60, 5.5, 90, 66], [64, 6, 95, 70],
  ];
  D.threads = THR.map(([d, P, s, dh]) => {
    const d2 = d - 0.649519 * P;
    const d3 = d - 1.226869 * P;
    const d1 = d - 1.082532 * P;
    const As = (Math.PI / 4) * ((d2 + d3) / 2) ** 2;
    return { name: 'M' + d, d, P, d2, d3, d1, As, A3: (Math.PI / 4) * d3 * d3, s, dh, H1: 0.541266 * P };
  });

  /* Pevnostní třídy šroubů (ISO 898-1, jmenovité hodnoty) */
  D.boltClasses = [
    { name: '4.6', Rm: 400, Re: 240 },
    { name: '5.6', Rm: 500, Re: 300 },
    { name: '8.8', Rm: 800, Re: 640 },
    { name: '10.9', Rm: 1000, Re: 900 },
    { name: '12.9', Rm: 1200, Re: 1080 },
  ];

  /* Součinitele tření v závitu / pod hlavou */
  D.threadFriction = [
    [0.08, '0,08 – MoS₂ pasta, kluzný lak'],
    [0.10, '0,10 – mazáno olejem'],
    [0.12, '0,12 – lehce naolejováno (běžný stav)'],
    [0.14, '0,14 – zinkováno, suché'],
    [0.16, '0,16 – fosfátováno, suché'],
    [0.20, '0,20 – suché, nečisté'],
  ];

  /* ------------------------------------------------------------------------
     TĚSNÁ PERA – ČSN 02 2562 / DIN 6885-1 (tvar A)
     d přes / do, b × h, t1 (hřídel), t2 (náboj), rozsah délek lmin–lmax
     ------------------------------------------------------------------------ */
  const KEYS = [
    [6, 8, 2, 2, 1.2, 1.0, 6, 20], [8, 10, 3, 3, 1.8, 1.4, 6, 36], [10, 12, 4, 4, 2.5, 1.8, 8, 45],
    [12, 17, 5, 5, 3.0, 2.3, 10, 56], [17, 22, 6, 6, 3.5, 2.8, 14, 70], [22, 30, 8, 7, 4.0, 3.3, 18, 90],
    [30, 38, 10, 8, 5.0, 3.3, 22, 110], [38, 44, 12, 8, 5.0, 3.3, 28, 140], [44, 50, 14, 9, 5.5, 3.8, 36, 160],
    [50, 58, 16, 10, 6.0, 4.3, 45, 180], [58, 65, 18, 11, 7.0, 4.4, 50, 200], [65, 75, 20, 12, 7.5, 4.9, 56, 220],
    [75, 85, 22, 14, 9.0, 5.4, 63, 250], [85, 95, 25, 14, 9.0, 5.4, 70, 280], [95, 110, 28, 16, 10.0, 6.4, 80, 320],
    [110, 130, 32, 18, 11.0, 7.4, 90, 360], [130, 150, 36, 20, 12.0, 8.4, 100, 400],
  ];
  D.keys = KEYS.map(([dmin, dmax, b, h, t1, t2, lmin, lmax]) => ({ dmin, dmax, b, h, t1, t2, lmin, lmax, name: b + ' × ' + h }));
  D.keyLengths = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140,
    160, 180, 200, 220, 250, 280, 320, 360, 400];

  /* ------------------------------------------------------------------------
     MODULY OZUBENÍ – ISO 54 / ČSN 01 4608 [mm]
     ------------------------------------------------------------------------ */
  D.modules = {
    I: [0.5, 0.6, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20],
    II: [0.55, 0.7, 0.9, 1.125, 1.375, 1.75, 2.25, 2.75, 3.5, 4.5, 5.5, 7, 9, 11, 14, 18],
  };

  /* ------------------------------------------------------------------------
     VÁLEČKOVÉ ŘETĚZY ISO 606 / DIN 8187 (řada B, jednořadé)
     p rozteč, d1 váleček, b1 vnitřní šířka, d2 čep [mm], Fu min. lomová síla [N],
     q hmotnost [kg/m], A nosná plocha kloubu [mm²]
     ------------------------------------------------------------------------ */
  D.chains = [
    { name: '05B', p: 8.0, d1: 5.0, b1: 3.0, d2: 2.31, Fu: 4400, q: 0.18, A: 11 },
    { name: '06B', p: 9.525, d1: 6.35, b1: 5.72, d2: 3.28, Fu: 8900, q: 0.41, A: 28 },
    { name: '08B', p: 12.7, d1: 8.51, b1: 7.75, d2: 4.45, Fu: 17800, q: 0.69, A: 50 },
    { name: '10B', p: 15.875, d1: 10.16, b1: 9.65, d2: 5.08, Fu: 22200, q: 0.93, A: 67 },
    { name: '12B', p: 19.05, d1: 12.07, b1: 11.68, d2: 5.72, Fu: 28900, q: 1.15, A: 89 },
    { name: '16B', p: 25.4, d1: 15.88, b1: 17.02, d2: 8.28, Fu: 42300, q: 2.71, A: 210 },
    { name: '20B', p: 31.75, d1: 19.05, b1: 19.56, d2: 10.19, Fu: 64500, q: 3.70, A: 296 },
  ];
  /* dovolený tlak v kloubu řetězu v závislosti na rychlosti [m/s → MPa] (orientačně) */
  D.chainPressure = { v: [0.1, 0.4, 1, 2, 4, 6, 8, 10, 15], p: [35, 31.5, 28.5, 25.5, 21.5, 18.5, 16, 14, 11] };

  /** převod jednotek sloupců na interní mm */
  const UF = { 'cm': 10, 'cm²': 100, 'cm2': 100, 'cm³': 1e3, 'cm3': 1e3, 'cm⁴': 1e4, 'cm4': 1e4, 'cm⁶': 1e6, 'dm': 100, 'm': 1000 };
  /** normalizace řady profilů (jednotky → mm, dopočet i_y, i_z) */
  SK.normProfiles = (doc) => {
    const out = {}, meta = [];
    (doc.series || []).forEach((s) => {
      const rows = (s.rows || []).map((r) => {
        const o = { name: r.name, series: s.id };
        (s.cols || []).forEach((c) => {
          if (c.k === 'name') return;
          const v = r[c.k];
          o[c.k] = v === '' || v === null || v === undefined ? null : Number(v) * (UF[c.u] || 1);
        });
        if (o.A && o.Iy && !o.iy) o.iy = Math.sqrt(o.Iy / o.A);
        if (o.A && o.Iz && !o.iz) o.iz = Math.sqrt(o.Iz / o.A);
        return o;
      });
      out[s.id] = rows;
      meta.push(Object.assign({}, s, { rows: undefined }));
    });
    return { profiles: out, meta };
  };


  /* ------------------------------------------------------------------------
     PŘEVODNÍK TVRDOSTÍ (dle ISO 18265 / DIN 50150 – oceli, orientačně)
     [HV, HB, HRC, Rm]  (null = mimo rozsah stupnice)
     ------------------------------------------------------------------------ */
  D.hardness = [
    [80, 76, null, 255], [100, 95, null, 320], [110, 105, null, 350], [120, 114, null, 385], [130, 124, null, 415],
    [140, 133, null, 450], [150, 143, null, 480], [160, 152, null, 510], [170, 162, null, 545], [180, 171, null, 575],
    [190, 181, null, 610], [200, 190, null, 640], [210, 199, null, 675], [220, 209, null, 705], [230, 219, null, 740],
    [240, 228, 20.3, 770], [250, 238, 22.2, 800], [260, 247, 24.0, 835], [270, 257, 25.6, 865], [280, 266, 27.1, 900],
    [290, 276, 28.5, 930], [300, 285, 29.8, 965], [320, 304, 32.2, 1030], [340, 323, 34.4, 1095], [360, 342, 36.6, 1155],
    [380, 361, 38.8, 1220], [400, 380, 40.8, 1290], [420, 399, 42.7, 1350], [440, 418, 44.5, 1420], [460, 437, 46.1, 1485],
    [480, 456, 47.7, 1555], [500, 475, 49.1, 1630], [520, 494, 50.5, 1700], [540, 513, 51.7, 1775], [560, 532, 53.0, 1845],
    [580, 551, 54.1, 1920], [600, 570, 55.2, 1995], [620, 589, 56.3, 2070], [640, 608, 57.3, 2145], [660, 627, 58.3, null],
    [680, 646, 59.2, null], [700, null, 60.1, null], [720, null, 61.0, null], [740, null, 61.8, null], [760, null, 62.5, null],
    [780, null, 63.3, null], [800, null, 64.0, null], [820, null, 64.7, null], [840, null, 65.3, null], [860, null, 65.9, null],
    [880, null, 66.4, null], [900, null, 67.0, null], [940, null, 68.0, null],
  ];

  /* ------------------------------------------------------------------------
     OSTATNÍ POMOCNÉ TABULKY
     ------------------------------------------------------------------------ */
  /* normalizované průměry (řada blízká R40, pro návrh hřídelů, čepů, tyčí) */
  D.stdD = [3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 25, 28, 30, 32, 35, 36, 38, 40, 42, 45, 48, 50, 52, 55, 56, 60,
    63, 65, 70, 71, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220,
    240, 250, 260, 280, 300, 320, 340, 360, 380, 400, 420, 450, 480, 500];
  /* tloušťky / šířky plochých tyčí */
  D.stdFlat = [3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 63, 70, 80, 90, 100, 110, 120, 140, 150,
    160, 180, 200, 220, 250, 280, 300];
  /* průměry kolíků a čepů (ISO 2338 / ISO 2341) */
  D.stdPin = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 30, 32, 35, 36, 40, 45, 50, 55, 60, 70, 80,
    90, 100];
  /* průměry pružinových drátů (EN 10270) */
  D.stdWire = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0, 2.2, 2.5, 2.8, 3.0, 3.2, 3.5, 3.6, 4.0, 4.5,
    5.0, 5.5, 6.0, 6.5, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0];

  /* součinitele smykového tření (orientačně, kluzné) */
  D.friction = [
    [0.15, 'Ocel / ocel – suché (0,15)'],
    [0.10, 'Ocel / ocel – mazané (0,10)'],
    [0.18, 'Ocel / litina – suché (0,18)'],
    [0.16, 'Ocel / bronz – suché (0,16)'],
    [0.05, 'Ocel / PTFE (0,05)'],
    [0.40, 'Ocel / dřevo (0,40)'],
    [0.35, 'Dřevo / dřevo (0,35)'],
    [0.60, 'Pryž / beton – suché (0,60)'],
    [0.03, 'Ocel / led (0,03)'],
  ];

  /* klínové řemeny (ISO 4184 / DIN 7753, DIN 2215): šířka lp (výpočtová), h, q [kg/m], dmin [mm] */
  D.vbelts = [
    { name: 'SPZ', bw: 8.5, h: 8, q: 0.07, dmin: 63 },
    { name: 'SPA', bw: 11, h: 10, q: 0.12, dmin: 90 },
    { name: 'SPB', bw: 14, h: 13, q: 0.20, dmin: 140 },
    { name: 'SPC', bw: 19, h: 18, q: 0.37, dmin: 224 },
    { name: 'Z (10)', bw: 8.5, h: 6, q: 0.06, dmin: 50 },
    { name: 'A (13)', bw: 11, h: 8, q: 0.11, dmin: 75 },
    { name: 'B (17)', bw: 14, h: 11, q: 0.19, dmin: 125 },
    { name: 'C (22)', bw: 19, h: 14, q: 0.33, dmin: 200 },
  ];
  /* výpočtové délky klínových řemenů Ld (ISO 4184, řada R20) */
  D.vbeltLengths = [400, 450, 500, 560, 630, 710, 800, 900, 1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500, 2800,
    3150, 3550, 4000, 4500, 5000, 5600, 6300, 7100, 8000];
  /* ozubené (synchronní) řemeny: rozteč p [mm], zmin */
  D.syncBelts = [
    { name: 'HTD 3M', p: 3, zmin: 10 }, { name: 'HTD 5M', p: 5, zmin: 12 }, { name: 'HTD 8M', p: 8, zmin: 22 },
    { name: 'HTD 14M', p: 14, zmin: 28 }, { name: 'T5', p: 5, zmin: 10 }, { name: 'T10', p: 10, zmin: 12 },
    { name: 'AT10', p: 10, zmin: 15 },
  ];

  /* radiální kuličková ložiska – součinitele X, Y (ISO 281, normální vůle) */
  D.ballXY = { fa: [0.014, 0.028, 0.056, 0.084, 0.11, 0.17, 0.28, 0.42, 0.56],
    e: [0.19, 0.22, 0.26, 0.28, 0.30, 0.34, 0.38, 0.42, 0.44],
    Y: [2.30, 1.99, 1.71, 1.55, 1.45, 1.31, 1.15, 1.04, 1.00] };
  /* součinitel spolehlivosti a1 (ISO 281) */
  D.reliability = [[90, 1], [95, 0.64], [96, 0.55], [97, 0.47], [98, 0.37], [99, 0.25]];

  /* pružinové dráty: Rm [MPa] v závislosti na d [mm] (min. hodnoty, orientačně) */
  D.springMat = [
    { key: 'DH', name: 'Patentovaný drát DH (EN 10270-1)', G: 81500, E: 206000, rho: 7850,
      d: [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12], Rm: [2480, 2230, 1970, 1810, 1710, 1630, 1560, 1450, 1370, 1310] },
    { key: 'SH', name: 'Patentovaný drát SH (EN 10270-1)', G: 81500, E: 206000, rho: 7850,
      d: [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12], Rm: [2200, 1980, 1760, 1620, 1520, 1460, 1410, 1310, 1240, 1180] },
    { key: 'VDSiCr', name: 'Olejem kalený VDSiCr (EN 10270-2)', G: 79500, E: 206000, rho: 7850,
      d: [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12], Rm: [2100, 2080, 2000, 1950, 1910, 1860, 1820, 1750, 1700, 1650] },
    { key: '1.4310', name: 'Nerez X10CrNi18-8 / 1.4310 (EN 10270-3)', G: 70000, E: 185000, rho: 7900,
      d: [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12], Rm: [2000, 1900, 1750, 1600, 1500, 1450, 1400, 1300, 1250, 1200] },
  ];
})();
