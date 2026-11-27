/* ==========================================================================
   NORMALIZOVANÉ TABULKY (TDS-Tabulky) – vestavěná knihovna
   Formát tabulky: { id, name, group, sub, norm, csn, keywords, use, draw, cols, rows }
   Hodnoty jsou jmenovité / orientační – závazné údaje ověřte v normě či katalogu.
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const D = SK.data;
  const C = (k, t, u) => (u ? { k, t, u } : { k, t });
  const tab = (meta, cols, rows) => {
    const keys = cols.map((c) => c.k);
    return Object.assign({}, meta, { cols, rows: rows.map((r) => (Array.isArray(r) ? Object.fromEntries(keys.map((k, i) => [k, r[i]])) : r)) });
  };
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const T = [];
  const G1 = 'Spojovací materiál', G2 = 'Závity, díry a drážky', G3 = 'Hřídelové prvky', G4 = 'Převodové prvky', G5 = 'Potrubí a armatury', G6 = 'Svařování', G7 = 'Lana a vázací prostředky';

  /* ===================== ZÁVITY ===================== */
  T.push(tab({ id: 'thr-m', name: 'Metrické závity ISO – hrubé stoupání', group: G2, sub: 'Závity', norm: 'ISO 261, ISO 724, ISO 898-1', csn: '01 4013', keywords: 'zavit metricky hruby m', draw: 'thread', use: 'Šrouby, matice a závitové díry pro obecné strojírenství.' },
    [C('name', 'Závit'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('d2', 'd₂', 'mm'), C('d3', 'd₃', 'mm'), C('D1', 'D₁', 'mm'), C('As', 'A_s', 'mm²'), C('drill', 'vrták', 'mm')],
    D.threads.map((t) => [t.name, t.d, t.P, r3(t.d2), r3(t.d3), r3(t.d1), Math.round(t.As * 10) / 10, Math.round((t.d - t.P) * 10) / 10])));
  const FINE = [[8, 1], [10, 1.25], [10, 1], [12, 1.5], [12, 1.25], [14, 1.5], [16, 1.5], [18, 1.5], [20, 1.5], [20, 2], [22, 1.5], [24, 2], [24, 1.5], [27, 2], [30, 2], [30, 1.5],
    [33, 2], [36, 3], [36, 2], [39, 3], [42, 3], [45, 3], [48, 3], [52, 3], [56, 4], [60, 4], [64, 4]];
  T.push(tab({ id: 'thr-mf', name: 'Metrické závity ISO – jemné stoupání', group: G2, sub: 'Závity', norm: 'ISO 261, ISO 262', csn: '01 4013', keywords: 'zavit metricky jemny mf', draw: 'thread', use: 'Tenkostěnné díly, nastavovací šrouby, závity hřídelových matic, utěsnění.' },
    [C('name', 'Závit'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('d2', 'd₂', 'mm'), C('d3', 'd₃', 'mm'), C('D1', 'D₁', 'mm'), C('As', 'A_s', 'mm²'), C('drill', 'vrták', 'mm')],
    FINE.map(([d, P]) => { const d2 = d - 0.649519 * P, d3 = d - 1.226869 * P; return [`M${d} × ${String(P).replace('.', ',')}`, d, P, r3(d2), r3(d3), r3(d - 1.082532 * P), Math.round((Math.PI / 4) * ((d2 + d3) / 2) ** 2 * 10) / 10, Math.round((d - P) * 10) / 10]; })));
  const G = [['G 1/8', 28, 9.728], ['G 1/4', 19, 13.157], ['G 3/8', 19, 16.662], ['G 1/2', 14, 20.955], ['G 5/8', 14, 22.911], ['G 3/4', 14, 26.441], ['G 1', 11, 33.249],
    ['G 1 1/4', 11, 41.910], ['G 1 1/2', 11, 47.803], ['G 2', 11, 59.614], ['G 2 1/2', 11, 75.184], ['G 3', 11, 87.884], ['G 4', 11, 113.030]];
  T.push(tab({ id: 'thr-g', name: 'Trubkové závity Whitworthovy válcové G', group: G2, sub: 'Závity', norm: 'ISO 228-1', csn: '01 4033', keywords: 'trubkovy zavit g whitworth palcovy', draw: 'thread', use: 'Spoje potrubí a armatur, těsnění na čelní ploše (ne v závitu).' },
    [C('name', 'Závit'), C('n', 'závitů/palec'), C('P', 'P', 'mm'), C('d', 'd', 'mm'), C('d2', 'd₂', 'mm'), C('d1', 'd₁', 'mm')],
    G.map(([nm, n, d]) => { const P = 25.4 / n; return [nm, n, r3(P), d, r3(d - 0.640327 * P), r3(d - 1.280654 * P)]; })));
  const TR = [[10, 2], [12, 3], [14, 3], [16, 4], [18, 4], [20, 4], [22, 5], [24, 5], [26, 5], [28, 5], [30, 6], [32, 6], [36, 6], [40, 7], [44, 7], [48, 8], [50, 8], [52, 8], [60, 9], [70, 10], [80, 10], [100, 12]];
  const acTr = (P) => (P <= 1.5 ? 0.15 : P <= 5 ? 0.25 : P <= 12 ? 0.5 : 1);
  T.push(tab({ id: 'thr-tr', name: 'Lichoběžníkové závity metrické Tr (30°)', group: G2, sub: 'Závity', norm: 'ISO 2901, ISO 2904', csn: '01 4050', keywords: 'trapezovy lichobeznikovy zavit tr pohybovy', draw: 'thread', use: 'Pohybové šrouby, vřetena, svěráky, zvedáky.' },
    [C('name', 'Závit'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('d2', 'd₂', 'mm'), C('d3', 'd₃', 'mm'), C('D1', 'D₁', 'mm'), C('H1', 'H₁', 'mm'), C('A3', 'A₃', 'mm²')],
    TR.map(([d, P]) => { const d3 = d - (P + 2 * acTr(P)); return [`Tr ${d} × ${P}`, d, P, d - 0.5 * P, d3, d - P, 0.5 * P, Math.round((Math.PI / 4) * d3 * d3 * 10) / 10]; })));
  const RD = [[16, 8], [20, 8], [24, 8], [30, 8], [36, 6], [40, 6], [44, 6], [50, 6], [60, 6], [70, 6], [80, 6], [100, 6]];
  T.push(tab({ id: 'thr-rd', name: 'Oblé závity Rd', group: G2, sub: 'Závity', norm: 'DIN 405', csn: '01 4060', keywords: 'oble zavity rd rundgewinde', draw: 'thread', use: 'Spoje vystavené nečistotám a rázům (hasičské spojky, ventily, tažné tyče).' },
    [C('name', 'Závit'), C('d', 'd', 'mm'), C('n', 'závitů/palec'), C('P', 'P', 'mm'), C('d2', 'd₂ ≈', 'mm'), C('d3', 'd₃ ≈', 'mm')],
    RD.map(([d, n]) => { const P = 25.4 / n; return [`Rd ${d} × 1/${n}"`, d, n, r3(P), r3(d - 0.5 * P), r3(d - 1.0 * P)]; })));
  T.push(tab({ id: 'holes', name: 'Průchozí díry pro šrouby', group: G2, sub: 'Díry a zahloubení', norm: 'ISO 273', csn: '02 1030', keywords: 'pruchozi otvor dira sroub', draw: 'hole', use: 'Jemná řada pro lícované spoje, střední pro běžné, hrubá pro montážní tolerance.' },
    [C('name', 'Závit'), C('fine', 'jemná', 'mm'), C('med', 'střední', 'mm'), C('coarse', 'hrubá', 'mm')],
    [['M3', 3.2, 3.4, 3.6], ['M4', 4.3, 4.5, 4.8], ['M5', 5.3, 5.5, 5.8], ['M6', 6.4, 6.6, 7], ['M8', 8.4, 9, 10], ['M10', 10.5, 11, 12], ['M12', 13, 13.5, 14.5], ['M14', 15, 15.5, 16.5],
      ['M16', 17, 17.5, 18.5], ['M18', 19, 20, 21], ['M20', 21, 22, 24], ['M22', 23, 24, 26], ['M24', 25, 26, 28], ['M27', 28, 30, 32], ['M30', 31, 33, 35], ['M36', 37, 39, 42], ['M42', 43, 45, 48], ['M48', 50, 52, 56]]));
  T.push(tab({ id: 'cbore', name: 'Válcová zahloubení pro šrouby ISO 4762 a kuželová zahloubení 90°', group: G2, sub: 'Díry a zahloubení', norm: 'DIN 974-1, ISO 15065', csn: '02 1104', keywords: 'zahloubeni valcove kuzelove imbus', draw: 'cbore', use: 'Zapuštění hlav šroubů s válcovou a zápustnou hlavou.' },
    [C('name', 'Závit'), C('dh', 'd_h', 'mm'), C('d1', 'Ø zahl. válc.', 'mm'), C('t', 'hloubka t', 'mm'), C('dk', 'Ø zahl. 90°', 'mm')],
    [['M3', 3.4, 6.5, 3.4, 6.3], ['M4', 4.5, 8, 4.4, 9.4], ['M5', 5.5, 10, 5.4, 10.4], ['M6', 6.6, 11, 6.4, 12.6], ['M8', 9, 15, 8.6, 17.3], ['M10', 11, 18, 10.6, 20],
      ['M12', 13.5, 20, 12.6, 24], ['M14', 15.5, 24, 14.6, 28], ['M16', 17.5, 26, 16.6, 31], ['M20', 22, 33, 20.6, 37], ['M24', 26, 40, 24.8, 44], ['M30', 33, 48, 30.8, 55]]));
  T.push(tab({ id: 'tslot', name: 'T-drážky pro upínací šrouby', group: G2, sub: 'Drážky', norm: 'DIN 650, ISO 299', csn: '02 1031', keywords: 't drazka upinaci stul', draw: 'tslot', use: 'Upínací stoly obráběcích strojů a přípravků (orientační minimální rozměry).' },
    [C('name', 'Šířka a'), C('a', 'a', 'mm'), C('b', 'b', 'mm'), C('c', 'c', 'mm'), C('h', 'h min', 'mm'), C('bolt', 'šroub')],
    [['8', 8, 13, 5, 12, 'M6'], ['10', 10, 16, 7, 15.5, 'M8'], ['12', 12, 19, 8, 18, 'M10'], ['14', 14, 23, 9, 22, 'M12'], ['18', 18, 30, 12, 28.5, 'M16'], ['22', 22, 37, 16, 35, 'M20'], ['28', 28, 46, 20, 44, 'M24']]));

  /* ===================== SPOJOVACÍ MATERIÁL ===================== */
  const HEX = [[3, 5.5, 2], [4, 7, 2.8], [5, 8, 3.5], [6, 10, 4], [8, 13, 5.3], [10, 16, 6.4], [12, 18, 7.5], [14, 21, 8.8], [16, 24, 10], [18, 27, 11.5], [20, 30, 12.5],
    [22, 34, 14], [24, 36, 15], [27, 41, 17], [30, 46, 18.7], [36, 55, 22.5], [42, 65, 26], [48, 75, 30]];
  const pOf = (d) => (D.threads.find((t) => t.d === d) || { P: '' }).P;
  T.push(tab({ id: 'bolt-4014', name: 'Šrouby se šestihrannou hlavou', group: G1, sub: 'Šrouby', norm: 'ISO 4014 (část. závit), ISO 4017 (celý závit), DIN 931/933', csn: '02 1101, 02 1103', keywords: 'sroub sestihranna hlava din 931 933 iso 4014 4017', draw: 'bolt', use: 'Univerzální šrouby pro rozebíratelné spoje; pevnostní třídy 5.6, 8.8, 10.9.' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('s', 's', 'mm'), C('k', 'k', 'mm'), C('e', 'e ≈', 'mm'), C('b', 'b (l ≤ 125)', 'mm'), C('lmin', 'l od', 'mm'), C('lmax', 'l do', 'mm')],
    HEX.map(([d, s, k]) => ['M' + d, d, pOf(d), s, k, Math.round((s / Math.cos(Math.PI / 6)) * 0.98 * 100) / 100, 2 * d + 6, Math.max(6, Math.round(d * 1.6)), d * 10 > 300 ? 300 : d * 10])));
  T.push(tab({ id: 'bolt-4762', name: 'Šrouby s válcovou hlavou a vnitřním šestihranem', group: G1, sub: 'Šrouby', norm: 'ISO 4762, DIN 912', csn: '02 1143', keywords: 'imbus inbus sroub valcova hlava din 912 iso 4762', draw: 'socket', use: 'Spoje s omezeným prostorem, zapuštěné hlavy (zahloubení DIN 974).' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('dk', 'd_k', 'mm'), C('k', 'k', 'mm'), C('s', 's (klíč)', 'mm'), C('t', 't min', 'mm')],
    [[3, 5.5, 2.5, 1.3], [4, 7, 3, 2], [5, 8.5, 4, 2.5], [6, 10, 5, 3], [8, 13, 6, 4], [10, 16, 8, 5], [12, 18, 10, 6], [14, 21, 12, 7], [16, 24, 14, 8], [20, 30, 17, 10], [24, 36, 19, 12], [30, 45, 22, 15.5], [36, 54, 27, 19]]
      .map(([d, dk, s, t]) => ['M' + d, d, pOf(d), dk, d, s, t])));
  T.push(tab({ id: 'bolt-10642', name: 'Šrouby se zápustnou hlavou a vnitřním šestihranem', group: G1, sub: 'Šrouby', norm: 'ISO 10642, DIN 7991', csn: '02 1155', keywords: 'zapustny sroub imbus din 7991 iso 10642', draw: 'csk', use: 'Zapuštěné spoje s rovným povrchem; kuželové zahloubení 90°.' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('dk', 'd_k', 'mm'), C('k', 'k', 'mm'), C('s', 's (klíč)', 'mm')],
    [[3, 6, 1.7, 2], [4, 8, 2.3, 2.5], [5, 10, 2.8, 3], [6, 12, 3.3, 4], [8, 16, 4.4, 5], [10, 20, 5.5, 6], [12, 24, 6.5, 8], [16, 30, 7.5, 10], [20, 36, 8.5, 12]].map(([d, dk, k, s]) => ['M' + d, d, pOf(d), dk, k, s])));
  const NUT = [[3, 5.5, 2.4, 1.8], [4, 7, 3.2, 2.2], [5, 8, 4.7, 2.7], [6, 10, 5.2, 3.2], [8, 13, 6.8, 4], [10, 16, 8.4, 5], [12, 18, 10.8, 6], [14, 21, 12.8, 7], [16, 24, 14.8, 8],
    [20, 30, 18, 10], [24, 36, 21.5, 12], [30, 46, 25.6, 15], [36, 55, 31, 18]];
  T.push(tab({ id: 'nut-4032', name: 'Matice šestihranné', group: G1, sub: 'Matice', norm: 'ISO 4032, DIN 934', csn: '02 1601', keywords: 'matice sestihranna din 934 iso 4032', draw: 'nut', use: 'Běžné matice třídy 8 a 10 ke šroubům 8.8 a 10.9.' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('s', 's', 'mm'), C('m', 'm', 'mm'), C('e', 'e ≈', 'mm')], NUT.map(([d, s, m]) => ['M' + d, d, s, m, Math.round((s / Math.cos(Math.PI / 6)) * 0.98 * 100) / 100])));
  T.push(tab({ id: 'nut-4035', name: 'Matice šestihranné nízké', group: G1, sub: 'Matice', norm: 'ISO 4035, DIN 439', csn: '02 1403', keywords: 'matice nizka kontramatice din 439 iso 4035', draw: 'nut', use: 'Kontramatice a spoje s malým osovým zatížením.' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('s', 's', 'mm'), C('m', 'm', 'mm')], NUT.map(([d, s, , m]) => ['M' + d, d, s, m])));
  const WASH = [[3, 3.2, 7, 0.5], [4, 4.3, 9, 0.8], [5, 5.3, 10, 1], [6, 6.4, 12, 1.6], [8, 8.4, 16, 1.6], [10, 10.5, 20, 2], [12, 13, 24, 2.5], [14, 15, 28, 2.5], [16, 17, 30, 3],
    [20, 21, 37, 3], [24, 25, 44, 4], [30, 31, 56, 4], [36, 37, 66, 5]];
  T.push(tab({ id: 'ISO7089', name: 'Podložky ploché – normální řada, třída A', group: G1, sub: 'Podložky', norm: 'ISO 7089, DIN 125-A', csn: '02 1702', keywords: 'podlozka plocha washer din 125', draw: 'washer', use: 'Podložky pod šrouby a matice se šestihrannou hlavou pevnostních tříd do 8.8.' },
    [C('name', 'Velikost'), C('d1', 'd₁', 'mm'), C('d2', 'd₂', 'mm'), C('h', 'h', 'mm')], WASH.map(([d, ...r]) => ['M' + d, ...r])));
  T.push(tab({ id: 'ISO7090', name: 'Podložky ploché se sražením – normální řada', group: G1, sub: 'Podložky', norm: 'ISO 7090, DIN 125-B', csn: '02 1702', keywords: 'podlozka srazena', draw: 'washer', use: 'Podložky pod hlavy šroubů s přechodovým rádiusem.' },
    [C('name', 'Velikost'), C('d1', 'd₁', 'mm'), C('d2', 'd₂', 'mm'), C('h', 'h', 'mm')], WASH.filter((w) => w[0] >= 5).map(([d, ...r]) => ['M' + d, ...r])));
  T.push(tab({ id: 'rod-975', name: 'Závitové tyče', group: G1, sub: 'Šrouby', norm: 'DIN 976-1 (DIN 975)', csn: '02 1181', keywords: 'zavitova tyc svornik din 975 976', draw: 'thread', use: 'Kotvení, stahování, svorníky; délka 1 m nebo 2 m.' },
    [C('name', 'Velikost'), C('d', 'd', 'mm'), C('P', 'P', 'mm'), C('As', 'A_s', 'mm²'), C('m', 'hmotnost', 'kg/m')],
    [[4, 0.078], [5, 0.124], [6, 0.18], [8, 0.32], [10, 0.5], [12, 0.73], [14, 1.0], [16, 1.37], [20, 2.13], [24, 3.07], [30, 4.89], [36, 7.06]].map(([d, m]) => { const t = D.threads.find((x) => x.d === d); return ['M' + d, d, t.P, Math.round(t.As * 10) / 10, m]; })));
  T.push(tab({ id: 'bolt-class', name: 'Pevnostní třídy šroubů a matic', group: G1, sub: 'Šrouby', norm: 'ISO 898-1, ISO 898-2', csn: '02 1005', keywords: 'pevnostni trida sroubu matice 8.8 10.9 12.9', draw: 'none', use: 'Volba materiálu šroubů; matice třídy alespoň rovné prvnímu číslu třídy šroubu.' },
    [C('name', 'Třída'), C('Rm', 'R_m', 'MPa'), C('Re', 'R_e / R_p0,2', 'MPa'), C('A', 'A min', '%'), C('nut', 'matice'), C('mat', 'materiál')],
    [['4.6', 400, 240, 22, '5', 'uhlíková ocel'], ['5.6', 500, 300, 20, '5', 'uhlíková ocel'], ['5.8', 500, 400, 10, '5', 'uhlíková ocel'], ['6.8', 600, 480, 8, '6', 'uhlíková ocel'],
      ['8.8', 800, 640, 12, '8', 'zušlechtěná ocel (C, B, Mn)'], ['10.9', 1000, 900, 9, '10', 'zušlechtěná legovaná ocel'], ['12.9', 1200, 1080, 8, '12', 'zušlechtěná legovaná ocel (Cr, Mo)'],
      ['A2-70', 700, 450, 0.4, 'A2-70', 'austenitická nerez 1.4301'], ['A4-80', 800, 600, 0.3, 'A4-80', 'austenitická nerez 1.4401']]));

  /* ===================== HŘÍDELOVÉ PRVKY ===================== */
  T.push(tab({ id: 'key-6885', name: 'Pera těsná (tvar A, B)', group: G3, sub: 'Pera a klíny', norm: 'DIN 6885-1', csn: '02 2562', keywords: 'pero tesne drazka naboj din 6885', draw: 'key', use: 'Přenos krouticího momentu mezi hřídelem a nábojem (kola, řemenice, spojky).' },
    [C('name', 'b × h'), C('dmin', 'd přes', 'mm'), C('dmax', 'd do', 'mm'), C('b', 'b', 'mm'), C('h', 'h', 'mm'), C('t1', 't₁', 'mm'), C('t2', 't₂', 'mm'), C('lmin', 'l od', 'mm'), C('lmax', 'l do', 'mm')],
    D.keys.map((k) => [k.name, k.dmin, k.dmax, k.b, k.h, k.t1, k.t2, k.lmin, k.lmax])));
  T.push(tab({ id: 'key-6888', name: 'Pera úsečová (Woodruff)', group: G3, sub: 'Pera a klíny', norm: 'DIN 6888, ISO 3912', csn: '02 2565', keywords: 'pero usecove woodruff din 6888', draw: 'woodruff', use: 'Krátké náboje, kuželové konce hřídelů; samostavitelné v drážce (orientační hodnoty).' },
    [C('name', 'b × h × D'), C('b', 'b', 'mm'), C('h', 'h', 'mm'), C('Dk', 'D', 'mm'), C('t1', 't₁', 'mm'), C('t2', 't₂', 'mm'), C('dmin', 'd přes', 'mm'), C('dmax', 'd do', 'mm')],
    [[3, 5, 13, 3.8, 1.4, 8, 10], [3, 6.5, 16, 5.3, 1.4, 8, 10], [4, 6.5, 16, 5.0, 1.8, 10, 12], [4, 7.5, 19, 6.0, 1.8, 10, 12], [5, 6.5, 16, 4.5, 2.3, 12, 17], [5, 7.5, 19, 5.5, 2.3, 12, 17],
      [5, 9, 22, 7.0, 2.3, 12, 17], [6, 9, 22, 6.5, 2.8, 17, 22], [6, 10, 25, 7.5, 2.8, 17, 22], [8, 11, 28, 8.0, 3.3, 22, 30], [10, 13, 32, 10.0, 3.3, 30, 38]]
      .map(([b, h, Dk, t1, t2, a, z]) => [`${b} × ${String(h).replace('.', ',')} × ${Dk}`, b, h, Dk, t1, t2, a, z])));
  T.push(tab({ id: 'key-6886', name: 'Klíny drážkové (sklon 1 : 100)', group: G3, sub: 'Pera a klíny', norm: 'DIN 6886, DIN 6887 (s nosem)', csn: '02 2511', keywords: 'klin drazkovy podelny sklon 1:100 din 6886', draw: 'key', use: 'Spoje přenášející moment třením; napínají náboj, nevhodné pro přesné uložení.' },
    [C('name', 'b × h'), C('dmin', 'd přes', 'mm'), C('dmax', 'd do', 'mm'), C('b', 'b', 'mm'), C('h', 'h', 'mm'), C('t1', 't₁', 'mm'), C('t2', 't₂ (velký konec)', 'mm')],
    D.keys.filter((k) => k.b >= 4).map((k) => [k.name, k.dmin, k.dmax, k.b, k.h, k.t1, Math.round((k.h - k.t1 + 0.2) * 10) / 10])));
  const SPL = [['6 × 23 × 26', 6, 23, 26, 6, 'lehká'], ['6 × 26 × 30', 6, 26, 30, 6, 'lehká'], ['6 × 28 × 32', 6, 28, 32, 7, 'lehká'], ['8 × 32 × 36', 8, 32, 36, 6, 'lehká'], ['8 × 36 × 40', 8, 36, 40, 7, 'lehká'],
    ['8 × 42 × 46', 8, 42, 46, 8, 'lehká'], ['8 × 46 × 50', 8, 46, 50, 9, 'lehká'], ['8 × 52 × 58', 8, 52, 58, 10, 'lehká'], ['8 × 56 × 62', 8, 56, 62, 10, 'lehká'], ['8 × 62 × 68', 8, 62, 68, 12, 'lehká'],
    ['10 × 72 × 78', 10, 72, 78, 12, 'lehká'], ['10 × 82 × 88', 10, 82, 88, 12, 'lehká'], ['10 × 92 × 98', 10, 92, 98, 14, 'lehká'], ['10 × 102 × 108', 10, 102, 108, 16, 'lehká'], ['10 × 112 × 120', 10, 112, 120, 18, 'lehká'],
    ['6 × 11 × 14', 6, 11, 14, 3, 'střední'], ['6 × 13 × 16', 6, 13, 16, 3.5, 'střední'], ['6 × 16 × 20', 6, 16, 20, 4, 'střední'], ['6 × 18 × 22', 6, 18, 22, 5, 'střední'], ['6 × 21 × 25', 6, 21, 25, 5, 'střední'],
    ['6 × 23 × 28', 6, 23, 28, 6, 'střední'], ['6 × 26 × 32', 6, 26, 32, 6, 'střední'], ['6 × 28 × 34', 6, 28, 34, 7, 'střední'], ['8 × 32 × 38', 8, 32, 38, 6, 'střední'], ['8 × 36 × 42', 8, 36, 42, 7, 'střední'],
    ['8 × 42 × 48', 8, 42, 48, 8, 'střední'], ['8 × 46 × 54', 8, 46, 54, 9, 'střední'], ['8 × 52 × 60', 8, 52, 60, 10, 'střední'], ['8 × 56 × 65', 8, 56, 65, 10, 'střední'], ['8 × 62 × 72', 8, 62, 72, 12, 'střední'],
    ['10 × 72 × 82', 10, 72, 82, 12, 'střední'], ['10 × 82 × 92', 10, 82, 92, 12, 'střední'], ['10 × 92 × 102', 10, 92, 102, 14, 'střední'], ['10 × 102 × 112', 10, 102, 112, 16, 'střední']];
  T.push(tab({ id: 'spline-14', name: 'Drážkování rovnoboké', group: G3, sub: 'Drážkování', norm: 'ISO 14, DIN ISO 14', csn: '01 4933', keywords: 'drazkovani rovnoboke drazkovy hridel iso 14', draw: 'spline', use: 'Posuvné i pevné náboje převodovek; centrování na vnitřním průměru d.' },
    [C('name', 'N × d × D'), C('N', 'N'), C('d', 'd', 'mm'), C('D', 'D', 'mm'), C('B', 'B', 'mm'), C('ser', 'řada')], SPL));
  const S471 = [[8, 0.8, 7.6, 0.9], [10, 1, 9.6, 1.1], [12, 1, 11.5, 1.1], [15, 1, 14.3, 1.1], [17, 1, 16.2, 1.1], [20, 1.2, 19, 1.3], [25, 1.2, 23.9, 1.3], [30, 1.5, 28.6, 1.6],
    [35, 1.5, 33, 1.6], [40, 1.75, 37.5, 1.85], [45, 1.75, 42.5, 1.85], [50, 2, 47, 2.15], [55, 2, 52, 2.15], [60, 2, 57, 2.15], [70, 2.5, 67, 2.65], [80, 2.5, 76.5, 2.65], [90, 3, 86.5, 3.15], [100, 3, 96.5, 3.15]];
  T.push(tab({ id: 'seeger-471', name: 'Pojistné kroužky pro hřídele (Seeger A)', group: G3, sub: 'Pojistné kroužky', norm: 'DIN 471', csn: '02 2930', keywords: 'seeger pojistny krouzek hridel din 471', draw: 'seeger-shaft', use: 'Axiální zajištění ložisek, kol a pouzder na hřídeli.' },
    [C('name', 'd₁'), C('d1', 'd₁ (hřídel)', 'mm'), C('s', 's', 'mm'), C('d2', 'd₂ (drážka)', 'mm'), C('m', 'm (šířka drážky)', 'mm')], S471.map((r) => [String(r[0]), ...r])));
  const S472 = [[12, 1, 12.5, 1.1], [15, 1, 15.7, 1.1], [20, 1, 21, 1.1], [25, 1.2, 26.2, 1.3], [30, 1.2, 31.4, 1.3], [35, 1.5, 37, 1.6], [40, 1.75, 42.5, 1.85], [47, 1.75, 49.5, 1.85],
    [52, 2, 55, 2.15], [62, 2, 65, 2.15], [72, 2.5, 75, 2.65], [80, 2.5, 83.5, 2.65], [90, 3, 93.5, 3.15], [100, 3, 103.5, 3.15]];
  T.push(tab({ id: 'seeger-472', name: 'Pojistné kroužky pro díry (Seeger J)', group: G3, sub: 'Pojistné kroužky', norm: 'DIN 472', csn: '02 2931', keywords: 'seeger pojistny krouzek dira din 472', draw: 'seeger-bore', use: 'Axiální zajištění ložisek v tělesech.' },
    [C('name', 'd₁'), C('d1', 'd₁ (díra)', 'mm'), C('s', 's', 'mm'), C('d2', 'd₂ (drážka)', 'mm'), C('m', 'm (šířka drážky)', 'mm')], S472.map((r) => [String(r[0]), ...r])));
  T.push(tab({ id: 'pin-2338', name: 'Kolíky válcové', group: G3, sub: 'Kolíky a čepy', norm: 'ISO 2338 (m6/h8), ISO 8734 (kalené)', csn: '02 2150', keywords: 'kolik valcovy din 7 iso 2338', draw: 'pin', use: 'Středění a fixace polohy dílů; otvor vystružit H7.' },
    [C('name', 'd'), C('d', 'd', 'mm'), C('c', 'sražení c', 'mm'), C('lmin', 'l od', 'mm'), C('lmax', 'l do', 'mm'), C('Fs', 'únosnost 2× střih (St, τ=0,6·600 MPa)', 'kN')],
    [[2, 0.35, 6, 20], [3, 0.5, 8, 30], [4, 0.63, 8, 40], [5, 0.8, 10, 50], [6, 1.2, 12, 60], [8, 1.6, 14, 80], [10, 2, 18, 95], [12, 2.5, 22, 140], [16, 3, 26, 180], [20, 3.5, 35, 200], [25, 4, 50, 200]]
      .map(([d, c, a, b]) => [String(d), d, c, a, b, Math.round((2 * Math.PI * d * d / 4 * 360) / 100) / 10])));
  T.push(tab({ id: 'pin-2339', name: 'Kolíky kuželové (kužel 1 : 50)', group: G3, sub: 'Kolíky a čepy', norm: 'ISO 2339, DIN 1', csn: '02 2151', keywords: 'kolik kuzelovy 1:50 din 1', draw: 'pin', use: 'Opakovaně rozebíratelné středění dílů; d = menší průměr.' },
    [C('name', 'd'), C('d', 'd (malý)', 'mm'), C('lmin', 'l od', 'mm'), C('lmax', 'l do', 'mm')],
    [[2, 10, 35], [3, 12, 45], [4, 14, 55], [5, 18, 60], [6, 22, 90], [8, 22, 120], [10, 26, 160], [12, 32, 180], [16, 40, 200], [20, 45, 200]].map((r) => [String(r[0]), ...r])));
  T.push(tab({ id: 'pin-8752', name: 'Kolíky pružné (štěrbinové) – těžká řada', group: G3, sub: 'Kolíky a čepy', norm: 'ISO 8752, DIN 1481', csn: '02 2156', keywords: 'pruzny kolik sterbinovy din 1481 iso 8752', draw: 'springpin', use: 'Levné zajištění bez vystružení; otvor H12. F_s = min. dvojstřižná síla dle normy.' },
    [C('name', 'd'), C('d', 'd jmen.', 'mm'), C('s', 's', 'mm'), C('Fs', 'F_s min (2× střih)', 'kN')],
    [[1.5, 0.3, 1.58], [2, 0.4, 2.82], [2.5, 0.5, 4.38], [3, 0.6, 6.32], [4, 0.8, 11.24], [5, 1, 17.54], [6, 1.2, 26.04], [8, 1.5, 42.76], [10, 2, 70.16], [12, 2.5, 104.1], [13, 2.5, 115.1], [16, 3, 171], [20, 4, 280.6]]
      .map((r) => [String(r[0]).replace('.', ','), ...r])));
  T.push(tab({ id: 'rivet-124', name: 'Nýty s půlkulovou hlavou (ocelové konstrukce)', group: G3, sub: 'Nýty', norm: 'DIN 124, ISO 1051', csn: '02 2301', keywords: 'nyt pulkulova hlava din 124', draw: 'rivet', use: 'Nýtované spoje ocelových konstrukcí; otvor d₀ = d + 1 mm.' },
    [C('name', 'd'), C('d', 'd', 'mm'), C('d0', 'd₀ (otvor)', 'mm'), C('dk', 'D hlavy', 'mm'), C('k', 'k hlavy', 'mm')],
    [[10, 11, 16, 6.5], [12, 13, 19, 8], [14, 15, 22, 9], [16, 17, 25, 10], [18, 19, 28, 11.5], [20, 21, 32, 13], [22, 23, 36, 14], [24, 25, 40, 16]].map((r) => [String(r[0]), ...r])));

  /* ===================== VALIVÁ LOŽISKA ===================== */
  const brg = (id, name, norm, rows, extra = {}) => T.push(tab(Object.assign({ id, name, group: G4, sub: 'Valivá ložiska', norm, csn: '02 4630', keywords: 'lozisko valive ' + id.replace('brg-', ''), draw: 'bearing' }, extra),
    [C('name', 'Označení'), C('d', 'd', 'mm'), C('D', 'D', 'mm'), C('B', 'B', 'mm'), C('C', 'C', 'kN'), C('C0', 'C₀', 'kN'), ...(extra.taper ? [C('e', 'e'), C('Y', 'Y')] : [])], rows));
  brg('brg-60', 'Kuličková ložiska jednořadá – řada 60', 'ISO 15, ISO 281', [['6000', 10, 26, 8, 4.75, 1.96], ['6001', 12, 28, 8, 5.4, 2.36], ['6002', 15, 32, 9, 5.85, 2.85], ['6003', 17, 35, 10, 6.37, 3.25], ['6004', 20, 42, 12, 9.95, 5.0],
    ['6005', 25, 47, 12, 11.9, 6.55], ['6006', 30, 55, 13, 13.8, 8.3], ['6007', 35, 62, 14, 16.8, 10.2], ['6008', 40, 68, 15, 17.8, 11.6], ['6009', 45, 75, 16, 22.1, 14.6], ['6010', 50, 80, 16, 22.9, 16.0],
    ['6011', 55, 90, 18, 29.6, 21.2], ['6012', 60, 95, 18, 30.7, 23.2], ['6014', 70, 110, 20, 39.7, 31.0], ['6016', 80, 125, 22, 49.4, 40.0], ['6018', 90, 140, 24, 60.5, 50.0], ['6020', 100, 150, 24, 63.7, 54.0]], { use: 'Lehká řada – malá radiální výška, střední zatížení.', type: 'ball' });
  brg('brg-62', 'Kuličková ložiska jednořadá – řada 62', 'ISO 15, ISO 281', [['6200', 10, 30, 9, 5.4, 2.36], ['6201', 12, 32, 10, 7.28, 3.1], ['6202', 15, 35, 11, 8.06, 3.75], ['6203', 17, 40, 12, 9.95, 4.75], ['6204', 20, 47, 14, 13.5, 6.55],
    ['6205', 25, 52, 15, 14.8, 7.8], ['6206', 30, 62, 16, 20.3, 11.2], ['6207', 35, 72, 17, 27.0, 15.3], ['6208', 40, 80, 18, 32.5, 19.0], ['6209', 45, 85, 19, 35.1, 21.6], ['6210', 50, 90, 20, 37.1, 23.2],
    ['6211', 55, 100, 21, 46.2, 29.0], ['6212', 60, 110, 22, 55.3, 36.0], ['6214', 70, 125, 24, 63.7, 45.0], ['6216', 80, 140, 26, 72.8, 55.0], ['6218', 90, 160, 30, 101, 73.5], ['6220', 100, 180, 34, 127, 93.0]], { use: 'Nejpoužívanější řada pro elektromotory, převodovky a obecné strojírenství.', type: 'ball' });
  brg('brg-63', 'Kuličková ložiska jednořadá – řada 63', 'ISO 15, ISO 281', [['6300', 10, 35, 11, 8.52, 3.4], ['6301', 12, 37, 12, 10.1, 4.15], ['6302', 15, 42, 13, 11.9, 5.4], ['6303', 17, 47, 14, 14.3, 6.55], ['6304', 20, 52, 15, 16.8, 7.8],
    ['6305', 25, 62, 17, 23.4, 11.6], ['6306', 30, 72, 19, 29.6, 16.0], ['6307', 35, 80, 21, 35.1, 19.0], ['6308', 40, 90, 23, 42.3, 24.0], ['6309', 45, 100, 25, 55.3, 31.5], ['6310', 50, 110, 27, 65.0, 38.0],
    ['6311', 55, 120, 29, 74.1, 45.0], ['6312', 60, 130, 31, 85.2, 52.0], ['6314', 70, 150, 35, 111, 68.0], ['6316', 80, 170, 39, 130, 86.5], ['6318', 90, 190, 43, 151, 108], ['6320', 100, 215, 47, 174, 140]], { use: 'Těžká řada – vyšší únosnost při stejném vrtání.', type: 'ball' });
  brg('brg-64', 'Kuličková ložiska jednořadá – řada 64', 'ISO 15, ISO 281', [['6403', 17, 62, 17, 22.9, 10.8], ['6404', 20, 72, 19, 30.7, 15.0], ['6405', 25, 80, 21, 35.8, 19.3], ['6406', 30, 90, 23, 43.6, 24.0], ['6407', 35, 100, 25, 55.3, 31.0],
    ['6408', 40, 110, 27, 63.7, 36.5], ['6409', 45, 120, 29, 76.1, 45.0], ['6410', 50, 130, 31, 87.1, 52.0], ['6412', 60, 150, 35, 108, 69.5]], { use: 'Velmi těžká řada.', type: 'ball' });
  brg('brg-72B', 'Kuličková ložiska s kosoúhlým stykem 40° – řada 72..B', 'ISO 15, ISO 281', [['7204 B', 20, 47, 14, 13.3, 7.65], ['7205 B', 25, 52, 15, 15.6, 10.0], ['7206 B', 30, 62, 16, 23.8, 15.6], ['7207 B', 35, 72, 17, 30.7, 20.8],
    ['7208 B', 40, 80, 18, 36.4, 26.0], ['7209 B', 45, 85, 19, 37.7, 28.0], ['7210 B', 50, 90, 20, 39.0, 30.5], ['7212 B', 60, 110, 22, 57.2, 45.5]], { use: 'Kombinované zatížení; montáž v páru O nebo X (e = 1,14).', type: 'angular' });
  brg('brg-73B', 'Kuličková ložiska s kosoúhlým stykem 40° – řada 73..B', 'ISO 15, ISO 281', [['7304 B', 20, 52, 15, 19.0, 10.4], ['7305 B', 25, 62, 17, 26.5, 15.3], ['7306 B', 30, 72, 19, 34.5, 21.2], ['7307 B', 35, 80, 21, 39.0, 24.5],
    ['7308 B', 40, 90, 23, 49.4, 33.5], ['7310 B', 50, 110, 27, 74.1, 51.0], ['7312 B', 60, 130, 31, 104, 75.0]], { use: 'Těžká řada kosoúhlých ložisek.', type: 'angular' });
  brg('brg-302', 'Kuželíková ložiska – řada 302', 'ISO 355, ISO 281', [['30204', 20, 47, 15.25, 27.5, 28.0, 0.35, 1.7], ['30205', 25, 52, 16.25, 32.5, 33.5, 0.37, 1.6], ['30206', 30, 62, 17.25, 40.2, 44.0, 0.37, 1.6],
    ['30207', 35, 72, 18.25, 51.2, 56.0, 0.37, 1.6], ['30208', 40, 80, 19.75, 59.4, 68.0, 0.37, 1.6], ['30209', 45, 85, 20.75, 64.4, 76.5, 0.4, 1.5], ['30210', 50, 90, 21.75, 70.4, 86.5, 0.43, 1.4], ['30212', 60, 110, 23.75, 91.5, 114, 0.4, 1.5]],
  { use: 'Velká radiální a axiální únosnost v jednom směru; montáž v páru.', taper: true, type: 'taper' });
  brg('brg-322', 'Kuželíková ložiska – řada 322', 'ISO 355, ISO 281', [['32205', 25, 52, 19.25, 41.8, 47.5, 0.37, 1.6], ['32206', 30, 62, 21.25, 50.1, 57.0, 0.37, 1.6], ['32207', 35, 72, 24.25, 68.2, 80.0, 0.37, 1.6],
    ['32208', 40, 80, 24.75, 80.9, 95.0, 0.37, 1.6], ['32210', 50, 90, 24.75, 84.2, 108, 0.43, 1.4], ['32212', 60, 110, 29.75, 125, 160, 0.4, 1.5]], { use: 'Široká řada s vyšší únosností.', taper: true, type: 'taper' });

  /* ===================== ŘETĚZY, ŘEMENY, MODULY ===================== */
  const CH2 = { '05B': [7.8, 11.1], '06B': [16.9, 24.9], '08B': [31.1, 44.5], '10B': [44.5, 66.7], '12B': [57.8, 86.7], '16B': [84.5, 126.8], '20B': [129, 193.5] };
  T.push(tab({ id: 'chain-b', name: 'Válečkové řetězy – řada B (evropská)', group: G4, sub: 'Řetězy', norm: 'ISO 606, DIN 8187', csn: '02 3311', keywords: 'retez valeckovy iso 606 din 8187 simplex duplex triplex', draw: 'chain', use: 'Řetězové převody, dopravníky. Mezní síly dle DIN 8187 (jednořadý / dvouřadý / třířadý).' },
    [C('name', 'Řetěz'), C('p', 'p', 'mm'), C('d1', 'd₁ váleček', 'mm'), C('b1', 'b₁', 'mm'), C('d2', 'd₂ čep', 'mm'), C('Fu1', 'F_u 1×', 'kN'), C('Fu2', 'F_u 2×', 'kN'), C('Fu3', 'F_u 3×', 'kN'), C('q', 'q', 'kg/m'), C('A', 'A kloubu', 'mm²')],
    D.chains.map((c) => [c.name, c.p, c.d1, c.b1, c.d2, c.Fu / 1000, CH2[c.name][0], CH2[c.name][1], c.q, c.A])));
  T.push(tab({ id: 'chain-a', name: 'Válečkové řetězy – řada A (ANSI)', group: G4, sub: 'Řetězy', norm: 'ISO 606, ANSI B29.1', csn: '', keywords: 'retez ansi rada a 08a 10a 12a', draw: 'chain', use: 'Řetězy amerického původu (palcová rozteč).' },
    [C('name', 'Řetěz'), C('p', 'p', 'mm'), C('d1', 'd₁ váleček', 'mm'), C('b1', 'b₁', 'mm'), C('d2', 'd₂ čep', 'mm'), C('Fu1', 'F_u 1×', 'kN'), C('q', 'q', 'kg/m')],
    [['08A', 12.7, 7.92, 7.85, 3.98, 13.9, 0.6], ['10A', 15.875, 10.16, 9.4, 5.09, 21.8, 1.0], ['12A', 19.05, 11.91, 12.57, 5.96, 31.3, 1.5], ['16A', 25.4, 15.88, 15.75, 7.94, 55.6, 2.6],
      ['20A', 31.75, 19.05, 18.9, 9.54, 87.0, 3.8], ['24A', 38.1, 22.23, 25.22, 11.11, 125, 5.6]]));
  T.push(tab({ id: 'vbelt', name: 'Klínové řemeny – profily', group: G4, sub: 'Řemeny', norm: 'ISO 4184, DIN 7753 (SP), DIN 2215 (klasické)', csn: '02 3110', keywords: 'klinovy remen spz spa spb spc profil', draw: 'vbelt', use: 'Výpočtové délky L_d: ' + D.vbeltLengths.join(', ') + ' mm.' },
    [C('name', 'Profil'), C('bw', 'b_w', 'mm'), C('h', 'h', 'mm'), C('q', 'q', 'kg/m'), C('dmin', 'd_w min', 'mm')], D.vbelts.map((b) => [b.name, b.bw, b.h, b.q, b.dmin])));
  T.push(tab({ id: 'syncbelt', name: 'Ozubené (synchronní) řemeny – profily', group: G4, sub: 'Řemeny', norm: 'ISO 13050 (HTD), DIN 7721 (T, AT)', csn: '', keywords: 'ozubeny remen htd t5 t10 at10 synchronni', draw: 'none', use: 'Synchronní pohony bez prokluzu.' },
    [C('name', 'Profil'), C('p', 'p', 'mm'), C('zmin', 'z min')], D.syncBelts.map((b) => [b.name, b.p, b.zmin])));
  T.push(tab({ id: 'modules', name: 'Moduly ozubení', group: G4, sub: 'Ozubení', norm: 'ISO 54, DIN 780', csn: '01 4608', keywords: 'modul ozubeni rada', draw: 'none', use: 'Přednostně volit řadu I.' },
    [C('name', 'Řada I'), C('m2', 'Řada II')], D.modules.I.map((m, i) => [String(m).replace('.', ','), D.modules.II[i] !== undefined ? String(D.modules.II[i]).replace('.', ',') : ''])));

  /* ===================== LANA ===================== */
  const ROPES = [['6×19 + FC', 0.330, 0.359], ['6×19 + IWRC', 0.356, 0.400], ['6×36 WS + FC', 0.330, 0.367], ['6×36 WS + IWRC', 0.356, 0.409], ['8×19 S + FC', 0.293, 0.340], ['18×7 (nezkrutné)', 0.318, 0.390]];
  const RD2 = [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40];
  ROPES.forEach(([nm, K, W], i) => T.push(tab({ id: 'rope-' + i, name: 'Ocelová lana ' + nm + ' (1770 MPa)', group: G7, sub: 'Ocelová lana', norm: 'EN 12385-4', csn: '02 4322', keywords: 'ocelove lano ' + nm + ' kladkostroj', draw: 'rope', use: 'F_min = K·d²·R_r/1000 (K = ' + String(K).replace('.', ',') + '); hmotnost ≈ W·d²/100 kg/m. Orientační hodnoty dle EN 12385-4.', ropeK: K, ropeW: W },
    [C('name', 'd'), C('d', 'd', 'mm'), C('F', 'F_min', 'kN'), C('m', 'hmotnost', 'kg/m')], RD2.map((d) => [String(d), d, Math.round((K * d * d * 1770) / 100) / 10, Math.round((W * d * d) / 100 * 1000) / 1000]))));

  /* ===================== POTRUBÍ ===================== */
  const PIPES = [[15, 21.3, 2.0], [20, 26.9, 2.3], [25, 33.7, 2.6], [32, 42.4, 2.6], [40, 48.3, 2.6], [50, 60.3, 2.9], [65, 76.1, 2.9], [80, 88.9, 3.2], [100, 114.3, 3.6], [125, 139.7, 4.0],
    [150, 168.3, 4.5], [200, 219.1, 6.3], [250, 273, 6.3], [300, 323.9, 7.1]];
  T.push(tab({ id: 'pipe-10220', name: 'Ocelové trubky pro potrubí – řada 1', group: G5, sub: 'Trubky', norm: 'EN 10220, EN 10216/10217', csn: '42 5715', keywords: 'trubka potrubi dn bezesva svarovana', draw: 'pipe', use: 'Tlaková potrubí; tloušťka stěny pro běžné provozní tlaky (orientačně).' },
    [C('name', 'DN'), C('D', 'D', 'mm'), C('t', 't', 'mm'), C('di', 'd_i', 'mm'), C('A', 'S stěny', 'cm²'), C('m', 'hmotnost', 'kg/m'), C('V', 'objem', 'l/m')],
    PIPES.map(([dn, Dp, t]) => { const di = Dp - 2 * t, A = (Math.PI / 4) * (Dp * Dp - di * di); return ['DN ' + dn, Dp, t, r3(di), Math.round(A) / 100, Math.round(A * 7.85e-3 * 100) / 100, Math.round((Math.PI / 4) * di * di / 1000 * 100) / 100]; })));
  T.push(tab({ id: 'flange-pn16', name: 'Příruby ocelové PN 16 – připojovací rozměry', group: G5, sub: 'Příruby', norm: 'EN 1092-1', csn: '13 1160', keywords: 'priruba pn16 dn en 1092', draw: 'flange', use: 'Rozteč šroubů a počet děr pro přírubové spoje PN 16.' },
    [C('name', 'DN'), C('D', 'D příruby', 'mm'), C('k', 'k (rozteč)', 'mm'), C('n', 'počet šroubů'), C('bolt', 'šroub'), C('d2', 'Ø díry', 'mm')],
    [['DN 15', 95, 65, 4, 'M12', 14], ['DN 20', 105, 75, 4, 'M12', 14], ['DN 25', 115, 85, 4, 'M12', 14], ['DN 32', 140, 100, 4, 'M16', 18], ['DN 40', 150, 110, 4, 'M16', 18],
      ['DN 50', 165, 125, 4, 'M16', 18], ['DN 65', 185, 145, 8, 'M16', 18], ['DN 80', 200, 160, 8, 'M16', 18], ['DN 100', 220, 180, 8, 'M16', 18], ['DN 125', 250, 210, 8, 'M16', 18],
      ['DN 150', 285, 240, 8, 'M20', 22], ['DN 200', 340, 295, 12, 'M20', 22], ['DN 250', 405, 355, 12, 'M24', 26], ['DN 300', 460, 410, 12, 'M24', 26]]));

  /* ===================== SVAŘOVÁNÍ ===================== */
  T.push(tab({ id: 'weld-beta', name: 'Korelační součinitel β_w koutových svarů', group: G6, sub: 'Návrh svarů', norm: 'EN 1993-1-8, tab. 4.1', csn: '73 1401', keywords: 'svar beta w korelacni soucinitel', draw: 'none', use: 'Pevnost koutového svaru f_vw,d = f_u / (√3 · β_w · γ_M2).' },
    [C('name', 'Ocel'), C('fy', 'f_y', 'MPa'), C('fu', 'f_u', 'MPa'), C('bw', 'β_w')],
    [['S235', 235, 360, 0.8], ['S275', 275, 430, 0.85], ['S355', 355, 490, 0.9], ['S420', 420, 520, 1.0], ['S460', 460, 540, 1.0]]));
  T.push(tab({ id: 'weld-filler', name: 'Přídavné materiály pro svařování ocelí', group: G6, sub: 'Přídavné materiály', norm: 'EN ISO 2560, EN ISO 14341, EN ISO 636, EN ISO 3581', csn: '05 5000', keywords: 'pridavny material elektroda drat g3si1 g4si1 e 42', draw: 'none', use: 'Přídavný materiál volte s mezí kluzu alespoň rovnou základnímu materiálu.' },
    [C('name', 'Označení'), C('norm', 'norma'), C('Re', 'R_e min', 'MPa'), C('Rm', 'R_m', 'MPa'), C('A', 'A', '%'), C('use', 'použití')],
    [['E 38 0 RC 11', 'EN ISO 2560-A', 380, '470–600', 20, 'obalená elektroda rutilová, S235'], ['E 42 4 B 42 H5', 'EN ISO 2560-A', 420, '500–640', 20, 'bazická elektroda, S235–S355'],
      ['E 46 3 B 32 H5', 'EN ISO 2560-A', 460, '530–680', 20, 'bazická elektroda, S355–S420'], ['G 42 4 M21 3Si1', 'EN ISO 14341-A', 420, '500–640', 20, 'drát MAG (G3Si1), S235–S355'],
      ['G 46 4 M21 4Si1', 'EN ISO 14341-A', 460, '530–680', 20, 'drát MAG (G4Si1), S355–S460'], ['W 42 5 W3Si1', 'EN ISO 636-A', 420, '500–640', 20, 'drát TIG, potrubí'],
      ['E 19 9 L R 12', 'EN ISO 3581-A', 320, '510', 30, 'elektroda pro nerez 1.4301'], ['G 19 12 3 L Si', 'EN ISO 14343-A', 320, '510', 25, 'drát MIG pro nerez 1.4404']]));

  SK.fallback.standards.tables = T;
  SK.data.standards = T;
})();
