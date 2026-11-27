/* ==========================================================================
   ISO 286-1 / ISO 286-2 – SOUSTAVA TOLERANCÍ A ULOŽENÍ (1 až 3150 mm)
   Základní tolerance IT01–IT18, základní úchylky hřídelů a–zc a děr A–ZC.
   Úchylky v µm. Pravidla pro díry: A–H zrcadlově, K–N a P–ZC s Δ = ITn − IT(n−1).
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  /* hlavní rozměrové intervaly (horní meze) */
  const MAIN = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150];
  /* podrobné intervaly pro a, b, c, r–zc */
  const SUB = [3, 6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500,
    560, 630, 710, 800, 900, 1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500, 2800, 3150];
  /* IT01–IT11 [µm] pro MAIN; IT12–IT18 = 10 × IT7–IT13 */
  const N = null;
  const IT = {
    '01': [0.3, 0.4, 0.4, 0.5, 0.6, 0.6, 0.8, 1, 1.2, 2, 2.5, 3, 4, N, N, N, N, N, N, N, N],
    0: [0.5, 0.6, 0.6, 0.8, 1, 1, 1.2, 1.5, 2, 3, 4, 5, 6, N, N, N, N, N, N, N, N],
    1: [0.8, 1, 1, 1.2, 1.5, 1.5, 2, 2.5, 3.5, 4.5, 6, 7, 8, 9, 10, 11, 13, 15, 18, 22, 26],
    2: [1.2, 1.5, 1.5, 2, 2.5, 2.5, 3, 4, 5, 7, 8, 9, 10, 11, 13, 15, 18, 21, 25, 30, 36],
    3: [2, 2.5, 2.5, 3, 4, 4, 5, 6, 8, 10, 12, 13, 15, 16, 18, 21, 24, 29, 35, 41, 50],
    4: [3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 33, 39, 46, 55, 68],
    5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27, 32, 36, 40, 47, 55, 65, 78, 96],
    6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40, 44, 50, 56, 66, 78, 92, 110, 135],
    7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63, 70, 80, 90, 105, 125, 150, 175, 210],
    8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97, 110, 125, 140, 165, 195, 230, 280, 330],
    9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155, 175, 200, 230, 260, 310, 370, 440, 540],
    10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250, 280, 320, 360, 420, 500, 600, 700, 860],
    11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400, 440, 500, 560, 660, 780, 920, 1100, 1350],
  };
  for (let g = 12; g <= 18; g++) IT[g] = IT[g - 5].map((v) => (v === null ? null : v * 10));
  const GRADES = ['01', '0', ...Array.from({ length: 18 }, (_, i) => String(i + 1))];

  /* rozšíření hodnot z MAIN na SUB */
  const ex = (arr) => SUB.map((u) => arr[MAIN.findIndex((m) => u <= m)]);
  const ex13 = (arr) => ex(arr.concat(Array(MAIN.length - arr.length).fill(null)));
  /* základní úchylky hřídelů (absolutní hodnoty µm; a–h → es záporné, j–zc → ei kladné) */
  const SH = {
    a: [270, 270, 280, 290, 290, 300, 300, 310, 320, 340, 360, 380, 410, 460, 520, 580, 660, 740, 820, 920, 1050, 1200, 1350, 1500, 1650],
    b: [140, 140, 150, 150, 150, 160, 160, 170, 180, 190, 200, 220, 240, 260, 280, 310, 340, 380, 420, 480, 540, 600, 680, 760, 840],
    c: [60, 70, 80, 95, 95, 110, 110, 120, 130, 140, 150, 170, 180, 200, 210, 230, 240, 260, 280, 300, 330, 360, 400, 440, 480],
    cd: ex13([34, 46, 56]),
    d: ex([20, 30, 40, 50, 65, 80, 100, 120, 145, 170, 190, 210, 230, 260, 290, 320, 350, 390, 430, 480, 520]),
    e: ex([14, 20, 25, 32, 40, 50, 60, 72, 85, 100, 110, 125, 135, 145, 160, 170, 195, 220, 240, 260, 290]),
    ef: ex13([10, 14, 18]),
    f: ex([6, 10, 13, 16, 20, 25, 30, 36, 43, 50, 56, 62, 68, 76, 80, 86, 98, 110, 120, 130, 145]),
    fg: ex13([4, 6, 8]),
    g: ex([2, 4, 5, 6, 7, 9, 10, 12, 14, 15, 17, 18, 20, 22, 24, 26, 28, 30, 32, 34, 38]),
    h: SUB.map(() => 0),
    k: ex([0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 0, 0, 0, 0, 0, 0, 0, 0]),
    m: ex([2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23, 26, 30, 34, 40, 48, 58, 68, 76]),
    n: ex([4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40, 44, 50, 56, 66, 78, 92, 110, 135]),
    p: ex([6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68, 78, 88, 100, 120, 140, 170, 195, 240]),
    r: [10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132, 150, 155, 175, 185, 210, 220, 250, 260, 300, 330, 370, 400, 440, 460, 550, 580],
    s: [14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252, 280, 310, 340, 380, 430, 470, 520, 580, 640, 720, 820, 920, 1000, 1100, 1250, 1400],
    t: [N, N, N, N, N, N, 41, 48, 54, 66, 75, 91, 104, 122, 134, 146, 166, 180, 196, 218, 240, 268, 294, 330, 360, 400, 450, 500, 560, 620, 680, 780, 840, 960, 1050, 1200, 1350, 1500, 1650, 1900, 2100],
    u: [18, 23, 28, 33, 33, 41, 48, 60, 70, 87, 102, 124, 144, 170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540, 600, 660, 740, 840, 940, 1050, 1150, 1300, 1450, 1600, 1850, 2000, 2300, 2500, 2900, 3200],
    v: [N, N, N, N, 39, 47, 55, 68, 81, 102, 120, 146, 172, 202, 228, 252, 284, 310, 340, 385, 425, 475, 530, 595, 660],
    x: [20, 28, 34, 40, 45, 54, 64, 80, 97, 122, 146, 178, 210, 248, 280, 310, 350, 385, 425, 475, 525, 590, 660, 740, 820],
    y: [N, N, N, N, N, 63, 75, 94, 114, 144, 174, 214, 254, 300, 340, 380, 425, 470, 520, 580, 650, 730, 820, 920, 1000],
    z: [26, 35, 42, 50, 60, 73, 88, 112, 136, 172, 210, 258, 310, 365, 415, 465, 520, 575, 640, 710, 790, 900, 1000, 1100, 1250],
    za: [32, 42, 52, 64, 77, 98, 118, 148, 180, 226, 274, 335, 400, 470, 535, 600, 670, 740, 820, 920, 1000, 1150, 1300, 1450, 1600],
    zb: [40, 50, 67, 90, 108, 136, 160, 200, 242, 300, 360, 445, 525, 620, 700, 780, 880, 960, 1050, 1200, 1300, 1500, 1650, 1850, 2100],
    zc: [60, 80, 97, 130, 150, 188, 218, 274, 325, 405, 480, 585, 690, 800, 900, 1000, 1150, 1250, 1350, 1550, 1700, 1900, 2100, 2400, 2600],
  };
  /* j hřídele a J díry (tabelované) – MAIN do 500 */
  const J = {
    j5: [-2, -2, -2, -3, -4, -5, -7, -9, -11, -13, -16, -18, -20], j6: [-2, -2, -2, -3, -4, -5, -7, -9, -11, -13, -16, -18, -20], j7: [-4, -4, -5, -6, -8, -10, -12, -15, -18, -21, -26, -28, -32],
    J6: [2, 5, 5, 6, 8, 10, 13, 16, 18, 22, 25, 29, 33], J7: [4, 6, 8, 10, 12, 14, 18, 22, 26, 30, 36, 39, 43], J8: [6, 10, 12, 15, 20, 24, 28, 34, 41, 47, 55, 60, 66],
  };
  const SHAFT_L = ['a', 'b', 'c', 'cd', 'd', 'e', 'ef', 'f', 'fg', 'g', 'h', 'js', 'j', 'k', 'm', 'n', 'p', 'r', 's', 't', 'u', 'v', 'x', 'y', 'z', 'za', 'zb', 'zc'];
  const HOLE_L = SHAFT_L.map((x) => x.toUpperCase());

  const mainIdx = (Dn) => MAIN.findIndex((m) => Dn <= m);
  const subIdx = (Dn) => SUB.findIndex((m) => Dn <= m);
  const it = (grade, Dn) => { const g = IT[String(grade)]; const i = mainIdx(Dn); return g && i >= 0 ? g[i] : null; };

  /** úchylky hřídele {es, ei, T} nebo null (nedefinováno) */
  function shaft(letter, grade, Dn) {
    const T = it(grade, Dn);
    if (T === null || !(Dn > 0) || Dn > 3150) return null;
    const g = Number(grade);
    const si = subIdx(Dn), mi = mainIdx(Dn);
    let es, ei;
    if (letter === 'js') { es = T / 2; ei = -T / 2; }
    else if (letter === 'j') {
      if (mi > 12 || !J['j' + g]) return null;
      ei = J['j' + g][mi]; es = ei + T;
    } else {
      const tab = SH[letter];
      if (!tab) return null;
      const v = tab[si];
      if (v === null || v === undefined) return null;
      if ('abcdefgh'.includes(letter[0]) && !['js'].includes(letter)) { es = -v; ei = es - T; }
      else {
        ei = letter === 'k' && !(g >= 4 && g <= 7) ? 0 : v;
        es = ei + T;
      }
    }
    return { es, ei, T, name: letter + grade };
  }
  /** úchylky díry {ES, EI, T} nebo null */
  function hole(letter, grade, Dn) {
    const T = it(grade, Dn);
    if (T === null || !(Dn > 0) || Dn > 3150) return null;
    const g = Number(grade), mi = mainIdx(Dn);
    const L = letter.toLowerCase();
    let ES, EI;
    const delta = () => { const a = it(g, Dn), b = it(g - 1, Dn); return a !== null && b !== null ? a - b : 0; };
    if (letter === 'JS') { ES = T / 2; EI = -T / 2; }
    else if (letter === 'J') {
      if (mi > 12 || !J['J' + g]) return null;
      ES = J['J' + g][mi]; EI = ES - T;
    } else if ('ABCDEFGH'.includes(letter[0])) {
      const s = shaft(L, grade, Dn);
      if (!s) return null;
      EI = -s.es; ES = EI + T;
    } else if (letter === 'K') {
      if (Dn <= 3) ES = 0;
      else { const k = SH.k[subIdx(Dn)]; ES = g <= 8 ? -k + delta() : 0; }
      EI = ES - T;
    } else if (letter === 'M') {
      if (Dn <= 3) ES = -2;
      else { const m = SH.m[subIdx(Dn)]; ES = g <= 8 ? -m + delta() : -m; }
      EI = ES - T;
    } else if (letter === 'N') {
      if (Dn <= 3) ES = -4;
      else { const nn = SH.n[subIdx(Dn)]; ES = g <= 8 ? -nn + delta() : 0; }
      EI = ES - T;
    } else {
      const v = SH[L] ? SH[L][subIdx(Dn)] : null;
      if (v === null || v === undefined) return null;
      ES = g <= 7 ? -v + delta() : -v;
      EI = ES - T;
    }
    return { ES, EI, T, name: letter + grade };
  }
  const rangeLabel = (Dn) => { const i = mainIdx(Dn); return i < 0 ? 'mimo rozsah' : (i === 0 ? 0 : MAIN[i - 1]) + ' až ' + MAIN[i] + ' mm'; };
  /** rozbor zápisu „50 H7/g6“, „Ø 50 g6“, „H7“ */
  function parse(text) {
    const t = String(text || '').replace(/[Øø⌀]/g, ' ').replace(',', '.').trim();
    const m = /^(\d+(?:\.\d+)?)?\s*([A-Za-z]{1,2})(\d{1,2}|0{1,2})?(?:\s*\/\s*([A-Za-z]{1,2})(\d{1,2}))?$/.exec(t);
    if (!m) return null;
    return { D: m[1] ? Number(m[1]) : null, a: m[2], ag: m[3], b: m[4], bg: m[5] };
  }
  const fitType = (h, s) => { const Vmax = h.ES - s.ei, Vmin = h.EI - s.es; return { Vmax, Vmin, type: Vmin >= 0 ? 'vule' : Vmax <= 0 ? 'presah' : 'prechod' }; };

  SK.data.iso286 = { MAIN, SUB, IT, GRADES, SHAFT_L, HOLE_L, it, hole, shaft, rangeLabel, mainIdx, subIdx, parse, fitType };

  /* doporučená uložení (ISO 286-2, příloha / ČSN EN 20286) */
  SK.data.fits = [
    { id: 'H7/f7', h: ['H', 7], s: ['f', 7], use: 'Pohyblivé uložení s malou vůlí – kluzná ložiska, hřídele převodovek, písty.' },
    { id: 'H7/g6', h: ['H', 7], s: ['g', 6], use: 'Přesné posuvné uložení – vřetena, vodicí čepy, posuvná kola.' },
    { id: 'H7/h6', h: ['H', 7], s: ['h', 6], use: 'Posuvné (středicí) uložení – výměnná kola, středicí kroužky, spojky.' },
    { id: 'H7/js6', h: ['H', 7], s: ['js', 6], use: 'Přechodné uložení – montáž rukou nebo lehkým poklepem.' },
    { id: 'H7/j6', h: ['H', 7], s: ['j', 6], use: 'Přechodné uložení – snadná montáž rukou / lehkým poklepem (řemenice, kola s perem).' },
    { id: 'H7/k6', h: ['H', 7], s: ['k', 6], use: 'Přechodné uložení – vnitřní kroužky ložisek, ozubená kola a spojky na hřídeli.' },
    { id: 'H7/m6', h: ['H', 7], s: ['m', 6], use: 'Přechodné uložení s převahou přesahu – montáž lisem, kolíky, pouzdra.' },
    { id: 'H7/n6', h: ['H', 7], s: ['n', 6], use: 'Pevné přechodné uložení – kola a věnce, pouzdra ložisek, kotvy elektromotorů.' },
    { id: 'H7/p6', h: ['H', 7], s: ['p', 6], use: 'Lehké lisované uložení – bronzová pouzdra, věnce kol, přenos malých momentů.' },
    { id: 'H7/r6', h: ['H', 7], s: ['r', 6], use: 'Střední lisované uložení – náboje kol, spojky, pouzdra v litině.' },
    { id: 'H7/s6', h: ['H', 7], s: ['s', 6], use: 'Těžké lisované uložení – trvalé spoje, věnce šnekových kol, montáž ohřevem.' },
    { id: 'H7/u6', h: ['H', 7], s: ['u', 6], use: 'Velmi těžké lisované uložení – montáž ohřevem / podchlazením, přenos velkých momentů.' },
    { id: 'H8/f7', h: ['H', 8], s: ['f', 7], use: 'Běžné pohyblivé uložení – kluzná ložiska, páky, kladky, hřídele zemědělských strojů.' },
    { id: 'H8/h7', h: ['H', 8], s: ['h', 7], use: 'Posuvné uložení s malou vůlí – méně přesné vedení, objímky.' },
    { id: 'H8/e8', h: ['H', 8], s: ['e', 8], use: 'Pohyblivé uložení s větší vůlí – ložiska s velkými otáčkami, víceložiskové hřídele.' },
    { id: 'H9/d9', h: ['H', 9], s: ['d', 9], use: 'Volné uložení – ložiska transmisí, kladky, napínací kola.' },
    { id: 'H11/c11', h: ['H', 11], s: ['c', 11], use: 'Volné hrubé uložení s velkou vůlí – čepy pák, hrubá ložiska, nepřesné strojírenství.' },
    { id: 'H11/h11', h: ['H', 11], s: ['h', 11], use: 'Hrubé posuvné uložení – distanční kroužky, hrubé vedení.' },
    { id: 'G7/h6', h: ['G', 7], s: ['h', 6], use: 'Přesné posuvné uložení v soustavě jednotného hřídele.' },
    { id: 'F8/h7', h: ['F', 8], s: ['h', 7], use: 'Pohyblivé uložení v soustavě jednotného hřídele.' },
    { id: 'K7/h6', h: ['K', 7], s: ['h', 6], use: 'Přechodné uložení v soustavě jednotného hřídele – vnější kroužky ložisek.' },
    { id: 'N7/h6', h: ['N', 7], s: ['h', 6], use: 'Pevné přechodné uložení v soustavě jednotného hřídele.' },
    { id: 'P7/h6', h: ['P', 7], s: ['h', 6], use: 'Lehké lisované uložení v soustavě jednotného hřídele.' },
    { id: 'S7/h6', h: ['S', 7], s: ['h', 6], use: 'Těžké lisované uložení v soustavě jednotného hřídele.' },
  ];
})();
