/* ==========================================================================
   DATABÁZE MATERIÁLŮ (vestavěná; publikovaná data/materials.json ji překrývají)
   Minimální hodnoty dle EN pro polotovary cca 16–40 mm, není-li uvedeno jinak.
   Rm, Re [MPa]; E, G [MPa]; rho [kg/m³]; alpha [10⁻⁶/K]; sigC = mez únavy v ohybu.
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const ST = (o) => Object.assign({ E: 210000, G: 81000, nu: 0.3, rho: 7850, alpha: 12 }, o);
  const MAT = [
    /* --- konstrukční oceli EN 10025 --- */
    ST({ key: 'S235JR', name: 'S235JR', csn: '11 373', en: '1.0038', din: 'St 37-2', cat: 'Konstrukční ocel', Rm: 360, Re: 235, A5: 26, HB: 120, sigC: 170, pD: 120, sHlim: 330, sFlim: 160, note: 'Svařitelná konstrukční ocel pro běžné ocelové konstrukce a strojní díly bez tepelného zpracování.' }),
    ST({ key: 'S275JR', name: 'S275JR', csn: '—', en: '1.0044', din: 'St 44-2', cat: 'Konstrukční ocel', Rm: 410, Re: 275, A5: 23, HB: 130, sigC: 195, pD: 130, sHlim: 360, sFlim: 175 }),
    ST({ key: 'S355J2', name: 'S355J2', csn: '11 523', en: '1.0577', din: 'St 52-3', cat: 'Konstrukční ocel', Rm: 470, Re: 355, A5: 22, HB: 150, sigC: 230, pD: 150, sHlim: 410, sFlim: 200, note: 'Svařitelná ocel se zvýšenou pevností, vrubová houževnatost při −20 °C.' }),
    ST({ key: 'S420N', name: 'S420N (normalizačně válcovaná)', csn: '—', en: '1.8902', din: 'StE 420', cat: 'Konstrukční ocel', Rm: 520, Re: 420, A5: 19, HB: 160, sigC: 250, pD: 170 }),
    ST({ key: 'S460N', name: 'S460N (normalizačně válcovaná)', csn: '—', en: '1.8901', din: 'StE 460', cat: 'Konstrukční ocel', Rm: 540, Re: 460, A5: 17, HB: 170, sigC: 260, pD: 180 }),
    ST({ key: 'E295', name: 'E295', csn: '11 500', en: '1.0050', din: 'St 50-2', cat: 'Konstrukční ocel', Rm: 470, Re: 295, A5: 20, HB: 145, sigC: 220, pD: 140, sHlim: 400, sFlim: 190, note: 'Ocel na hřídele, čepy a strojní díly bez požadavku na svařitelnost.' }),
    ST({ key: 'E335', name: 'E335', csn: '11 600', en: '1.0060', din: 'St 60-2', cat: 'Konstrukční ocel', Rm: 570, Re: 335, A5: 16, HB: 170, sigC: 260, pD: 160, sHlim: 450, sFlim: 210 }),
    ST({ key: 'E360', name: 'E360', csn: '11 700', en: '1.0070', din: 'St 70-2', cat: 'Konstrukční ocel', Rm: 670, Re: 360, A5: 11, HB: 200, sigC: 300, pD: 170, sHlim: 500, sFlim: 220 }),
    /* --- oceli k zušlechťování EN 10083 --- */
    ST({ key: 'C35N', name: 'C35 (normalizováno)', csn: '12 040', en: '1.0501', din: 'C35', cat: 'Ocel k zušlechťování', Rm: 550, Re: 300, A5: 18, HB: 160, sigC: 250, pD: 140, sHlim: 470, sFlim: 200 }),
    ST({ key: 'C45N', name: 'C45 (normalizováno)', csn: '12 050', en: '1.0503', din: 'C45', cat: 'Ocel k zušlechťování', Rm: 620, Re: 340, A5: 14, HB: 190, sigC: 280, pD: 150, sHlim: 520, sFlim: 220, note: 'Nejběžnější ocel na hřídele, čepy, ozubená kola a šrouby.' }),
    ST({ key: 'C45QT', name: 'C45 (zušlechtěno)', csn: '12 050', en: '1.0503', din: 'C45', cat: 'Ocel k zušlechťování', Rm: 650, Re: 430, A5: 16, HB: 210, sigC: 300, pD: 180, sHlim: 600, sFlim: 250 }),
    ST({ key: 'C55N', name: 'C55 (normalizováno)', csn: '12 060', en: '1.0535', din: 'C55', cat: 'Ocel k zušlechťování', Rm: 680, Re: 370, A5: 11, HB: 200, sigC: 300, pD: 170, sHlim: 560, sFlim: 230 }),
    ST({ key: '41Cr4', name: '41Cr4 (zušlechtěno)', csn: '14 140', en: '1.7035', din: '41Cr4', cat: 'Ocel k zušlechťování', Rm: 900, Re: 660, A5: 12, HB: 270, sigC: 420, pD: 230, sHlim: 720, sFlim: 300 }),
    ST({ key: '42CrMo4', name: '42CrMo4 (zušlechtěno)', csn: '15 142', en: '1.7225', din: '42CrMo4', cat: 'Ocel k zušlechťování', Rm: 1000, Re: 750, A5: 11, HB: 300, sigC: 450, pD: 250, sHlim: 770, sFlim: 315, note: 'Vysokopevnostní ocel na silně namáhané hřídele, ozubená kola, šrouby 10.9.' }),
    ST({ key: '34CrNiMo6', name: '34CrNiMo6 (zušlechtěno)', csn: '—', en: '1.6582', din: '34CrNiMo6', cat: 'Ocel k zušlechťování', Rm: 1100, Re: 900, A5: 10, HB: 330, sigC: 500, pD: 280, sHlim: 800, sFlim: 330 }),
    /* --- oceli k cementování EN 10084 --- */
    ST({ key: 'C15E', name: 'C15E (cementováno, jádro)', csn: '12 020', en: '1.1141', din: 'Ck15', cat: 'Ocel k cementování', Rm: 500, Re: 300, A5: 14, HB: 150, HRC: 58, sigC: 240, pD: 150, sHlim: 1300, sFlim: 350 }),
    ST({ key: '16MnCr5', name: '16MnCr5 (cementováno, jádro)', csn: '14 220', en: '1.7131', din: '16MnCr5', cat: 'Ocel k cementování', Rm: 800, Re: 590, A5: 10, HB: 240, HRC: 60, sigC: 360, pD: 200, sHlim: 1500, sFlim: 460, note: 'Cementační ocel pro ozubená kola a hřídele s tvrdým povrchem (58–62 HRC).' }),
    ST({ key: '20MnCr5', name: '20MnCr5 (cementováno, jádro)', csn: '—', en: '1.7147', din: '20MnCr5', cat: 'Ocel k cementování', Rm: 900, Re: 630, A5: 9, HB: 270, HRC: 60, sigC: 400, pD: 220, sHlim: 1500, sFlim: 480 }),
    ST({ key: '18CrNiMo7-6', name: '18CrNiMo7-6 (cementováno, jádro)', csn: '—', en: '1.6587', din: '17CrNiMo6', cat: 'Ocel k cementování', Rm: 1080, Re: 785, A5: 8, HB: 320, HRC: 60, sigC: 470, pD: 250, sHlim: 1500, sFlim: 500 }),
    /* --- pružinové a nástrojové oceli --- */
    ST({ key: '51CrV4', name: '51CrV4 (zušlechtěno)', csn: '15 260', en: '1.8159', din: '50CrV4', cat: 'Pružinová ocel', Rm: 1350, Re: 1200, A5: 6, HB: 400, HRC: 43, sigC: 600, pD: 300, note: 'Pružinová ocel pro listové, talířové a torzní pružiny.' }),
    ST({ key: '54SiCr6', name: '54SiCr6 (zušlechtěno)', csn: '—', en: '1.7102', din: '54SiCr6', cat: 'Pružinová ocel', Rm: 1450, Re: 1300, A5: 6, HB: 420, HRC: 45, sigC: 620, pD: 300 }),
    ST({ key: '1.2379', name: 'X153CrMoV12 (kaleno 60 HRC)', csn: '19 573', en: '1.2379', din: 'X155CrVMo12-1', cat: 'Nástrojová ocel', Rm: 2100, Re: 1900, A5: 0.5, HB: null, HRC: 60, sigC: 700, pD: 600, note: 'Ledeburitická nástrojová ocel pro střižné nástroje a matrice.' }),
    ST({ key: '1.2842', name: '90MnCrV8 (kaleno 58 HRC)', csn: '19 312', en: '1.2842', din: '90MnCrV8', cat: 'Nástrojová ocel', Rm: 1950, Re: 1750, A5: 1, HRC: 58, sigC: 650, pD: 550 }),
    ST({ key: '1.2312', name: '40CrMnMoS8-6 (zušlechtěno)', csn: '—', en: '1.2312', din: '40CrMnMoS8-6', cat: 'Nástrojová ocel', Rm: 1000, Re: 850, A5: 10, HB: 300, HRC: 31, sigC: 450, pD: 260 }),
    /* --- korozivzdorné oceli EN 10088 --- */
    ST({ key: '1.4301', name: 'X5CrNi18-10', csn: '17 240', en: '1.4301', din: 'X5CrNi18-10', cat: 'Korozivzdorná ocel', Rm: 520, Re: 210, E: 200000, G: 77000, rho: 7900, alpha: 16, A5: 45, HB: 160, sigC: 230, pD: 100, sHlim: 350, sFlim: 150, note: 'Austenitická nerez (A2), nemagnetická, dobře svařitelná.' }),
    ST({ key: '1.4404', name: 'X2CrNiMo17-12-2', csn: '—', en: '1.4404', din: 'X2CrNiMo17-12-2', cat: 'Korozivzdorná ocel', Rm: 500, Re: 200, E: 200000, G: 77000, rho: 8000, alpha: 16, A5: 40, HB: 160, sigC: 220, pD: 100, note: 'Austenitická nerez s Mo (A4), odolná chloridům.' }),
    ST({ key: '1.4021', name: 'X20Cr13 (zušlechtěno)', csn: '17 022', en: '1.4021', din: 'X20Cr13', cat: 'Korozivzdorná ocel', Rm: 700, Re: 500, E: 215000, G: 83000, rho: 7700, alpha: 10.5, A5: 13, HB: 210, sigC: 320, pD: 160 }),
    ST({ key: '1.4057', name: 'X17CrNi16-2 (zušlechtěno)', csn: '—', en: '1.4057', din: 'X17CrNi16-2', cat: 'Korozivzdorná ocel', Rm: 800, Re: 600, E: 215000, G: 83000, rho: 7700, alpha: 10, A5: 14, HB: 240, sigC: 360, pD: 180 }),
    /* --- litiny --- */
    ST({ key: 'GJL200', name: 'EN-GJL-200 (šedá litina)', csn: '42 2420', en: '5.1300', din: 'GG-20', cat: 'Litina', Rm: 200, Re: null, Rmd: 720, tauB: 230, E: 100000, G: 40000, nu: 0.26, rho: 7150, alpha: 10, A5: 0.5, HB: 190, sigC: 90, pD: 70, brittle: true, sHlim: 330, sFlim: 90 }),
    ST({ key: 'GJL250', name: 'EN-GJL-250 (šedá litina)', csn: '42 2425', en: '5.1301', din: 'GG-25', cat: 'Litina', Rm: 250, Re: null, Rmd: 840, tauB: 290, E: 110000, G: 44000, nu: 0.26, rho: 7200, alpha: 10, A5: 0.5, HB: 210, sigC: 115, pD: 80, brittle: true, sHlim: 360, sFlim: 105 }),
    ST({ key: 'GJL300', name: 'EN-GJL-300 (šedá litina)', csn: '42 2430', en: '5.1302', din: 'GG-30', cat: 'Litina', Rm: 300, Re: null, Rmd: 960, tauB: 345, E: 120000, G: 48000, nu: 0.26, rho: 7250, alpha: 10, A5: 0.5, HB: 230, sigC: 135, pD: 90, brittle: true, sHlim: 390, sFlim: 115 }),
    ST({ key: 'GJS400', name: 'EN-GJS-400-15 (tvárná litina)', csn: '42 2304', en: '5.3106', din: 'GGG-40', cat: 'Tvárná litina', Rm: 400, Re: 250, E: 169000, G: 66000, nu: 0.275, rho: 7100, alpha: 12.5, A5: 15, HB: 160, sigC: 195, pD: 120, sHlim: 370, sFlim: 185 }),
    ST({ key: 'GJS500', name: 'EN-GJS-500-7 (tvárná litina)', csn: '42 2305', en: '5.3200', din: 'GGG-50', cat: 'Tvárná litina', Rm: 500, Re: 320, E: 169000, G: 66000, nu: 0.275, rho: 7100, alpha: 12.5, A5: 7, HB: 190, sigC: 224, pD: 140, sHlim: 450, sFlim: 200 }),
    ST({ key: 'GJS600', name: 'EN-GJS-600-3 (tvárná litina)', csn: '42 2306', en: '5.3201', din: 'GGG-60', cat: 'Tvárná litina', Rm: 600, Re: 370, E: 174000, G: 67000, nu: 0.275, rho: 7200, alpha: 12.5, A5: 3, HB: 220, sigC: 248, pD: 160, sHlim: 530, sFlim: 210 }),
    ST({ key: 'GE240', name: 'GE240 (uhlíková ocel na odlitky)', csn: '42 2650', en: '1.0446', din: 'GS-45', cat: 'Litina', Rm: 450, Re: 240, A5: 22, HB: 135, sigC: 200, pD: 120 }),
    /* --- hliníkové slitiny EN 755 / EN 485 --- */
    { key: 'AW6060', name: 'EN AW-6060 T6', csn: '42 4401', en: 'AlMgSi', din: 'AlMgSi0,5', cat: 'Hliníková slitina', Rm: 190, Re: 150, E: 69500, G: 26000, nu: 0.33, rho: 2700, alpha: 23.4, A5: 8, HB: 65, sigC: 65, pD: 50, note: 'Profily pro konstrukce, dobře anodovatelná.' },
    { key: 'AW6061', name: 'EN AW-6061 T6', csn: '—', en: 'AlMg1SiCu', din: 'AlMg1SiCu', cat: 'Hliníková slitina', Rm: 260, Re: 240, E: 69000, G: 26000, nu: 0.33, rho: 2700, alpha: 23.6, A5: 8, HB: 95, sigC: 95, pD: 65 },
    { key: 'AW6082', name: 'EN AW-6082 T6', csn: '42 4400', en: 'AlSi1MgMn', din: 'AlMgSi1', cat: 'Hliníková slitina', Rm: 295, Re: 250, E: 70000, G: 26000, nu: 0.33, rho: 2700, alpha: 23.4, A5: 8, HB: 95, sigC: 95, pD: 70, sHlim: 200, sFlim: 80 },
    { key: 'AW7075', name: 'EN AW-7075 T6', csn: '42 4222', en: 'AlZn5,5MgCu', din: 'AlZnMgCu1,5', cat: 'Hliníková slitina', Rm: 540, Re: 470, E: 72000, G: 27000, nu: 0.33, rho: 2810, alpha: 23.4, A5: 7, HB: 150, sigC: 160, pD: 130, note: 'Vysokopevnostní slitina (letectví, formy), nesvařitelná.' },
    { key: 'AW5754', name: 'EN AW-5754 H22', csn: '42 4413', en: 'AlMg3', din: 'AlMg3', cat: 'Hliníková slitina', Rm: 220, Re: 130, E: 70500, G: 26500, nu: 0.33, rho: 2670, alpha: 23.7, A5: 10, HB: 63, sigC: 90, pD: 50 },
    { key: 'AW5083', name: 'EN AW-5083 H111', csn: '42 4415', en: 'AlMg4,5Mn0,7', din: 'AlMg4,5Mn', cat: 'Hliníková slitina', Rm: 275, Re: 125, E: 71000, G: 26700, nu: 0.33, rho: 2660, alpha: 24.2, A5: 15, HB: 75, sigC: 110, pD: 55 },
    { key: 'AW2007', name: 'EN AW-2007 T4', csn: '42 4254', en: 'AlCu4PbMgMn', din: 'AlCuMgPb', cat: 'Hliníková slitina', Rm: 370, Re: 250, E: 72500, G: 27000, nu: 0.33, rho: 2850, alpha: 23, A5: 7, HB: 110, sigC: 110, pD: 80, note: 'Automatová slitina pro obrábění.' },
    /* --- měděné slitiny --- */
    { key: 'CuETP', name: 'Cu-ETP R220 (elektrovodná měď)', csn: '—', en: 'CW004A', din: 'E-Cu58', cat: 'Měděná slitina', Rm: 220, Re: 140, E: 127000, G: 47000, nu: 0.34, rho: 8930, alpha: 17, A5: 33, HB: 50, sigC: 70, pD: 40 },
    { key: 'CuZn39Pb3', name: 'CuZn39Pb3 R430 (mosaz automatová)', csn: '—', en: 'CW614N', din: 'CuZn39Pb3', cat: 'Měděná slitina', Rm: 430, Re: 250, E: 96000, G: 36000, nu: 0.34, rho: 8470, alpha: 20.9, A5: 12, HB: 110, sigC: 140, pD: 70 },
    { key: 'CuSn8', name: 'CuSn8 R390 (fosforový bronz)', csn: '—', en: 'CW453K', din: 'CuSn8', cat: 'Měděná slitina', Rm: 390, Re: 260, E: 115000, G: 43000, nu: 0.34, rho: 8800, alpha: 18.5, A5: 45, HB: 90, sigC: 150, pD: 60 },
    { key: 'CuSn12', name: 'CuSn12-C (cínový bronz)', csn: '—', en: 'CC483K', din: 'G-CuSn12', cat: 'Měděná slitina', Rm: 260, Re: 140, E: 95000, G: 35000, nu: 0.34, rho: 8700, alpha: 18.5, A5: 12, HB: 80, sigC: 90, pD: 60, sHlim: 320, sFlim: 100, note: 'Bronz pro šneková kola, pouzdra a matice pohybových šroubů.' },
    { key: 'CuAl10Fe5Ni5', name: 'CuAl10Fe5Ni5-C (hliníkový bronz)', csn: '—', en: 'CC333G', din: 'G-CuAl10Ni', cat: 'Měděná slitina', Rm: 600, Re: 250, E: 120000, G: 45000, nu: 0.33, rho: 7600, alpha: 17, A5: 13, HB: 140, sigC: 200, pD: 90 },
    /* --- technické plasty (hodnoty při 23 °C, suché) --- */
    { key: 'PA6', name: 'PA 6 (polyamid)', csn: '—', en: 'PA6', din: '', cat: 'Technický plast', Rm: 80, Re: 70, E: 3000, G: 1070, nu: 0.4, rho: 1140, alpha: 90, A5: 50, HB: null, sigC: 25, pD: 15, note: 'Navlhá – mechanické vlastnosti v kondicionovaném stavu nižší o cca 30 %.' },
    { key: 'PA66', name: 'PA 66 (polyamid)', csn: '—', en: 'PA66', din: '', cat: 'Technický plast', Rm: 85, Re: 80, E: 3200, G: 1140, nu: 0.4, rho: 1140, alpha: 80, A5: 40, sigC: 28, pD: 18 },
    { key: 'POMC', name: 'POM-C (polyacetal)', csn: '—', en: 'POM-C', din: '', cat: 'Technický plast', Rm: 65, Re: 63, E: 2800, G: 1000, nu: 0.38, rho: 1410, alpha: 110, A5: 35, sigC: 25, pD: 15, note: 'Kluzné díly, ozubená kola, rozměrová stálost.' },
    { key: 'PEHD', name: 'PE-HD (polyetylen)', csn: '—', en: 'PE-HD', din: '', cat: 'Technický plast', Rm: 25, Re: 23, E: 1000, G: 350, nu: 0.42, rho: 950, alpha: 180, A5: 300, sigC: 8, pD: 5 },
    { key: 'PTFE', name: 'PTFE (teflon)', csn: '—', en: 'PTFE', din: '', cat: 'Technický plast', Rm: 25, Re: 12, E: 550, G: 190, nu: 0.46, rho: 2170, alpha: 130, A5: 300, sigC: 6, pD: 4 },
    { key: 'PEEK', name: 'PEEK', csn: '—', en: 'PEEK', din: '', cat: 'Technický plast', Rm: 100, Re: 95, E: 3700, G: 1320, nu: 0.4, rho: 1310, alpha: 50, A5: 20, sigC: 40, pD: 25 },
    { key: 'PC', name: 'PC (polykarbonát)', csn: '—', en: 'PC', din: '', cat: 'Technický plast', Rm: 65, Re: 60, E: 2400, G: 860, nu: 0.38, rho: 1200, alpha: 70, A5: 80, sigC: 20, pD: 12 },
    { key: 'PVCU', name: 'PVC-U (tvrzené PVC)', csn: '—', en: 'PVC-U', din: '', cat: 'Technický plast', Rm: 50, Re: 48, E: 3000, G: 1100, nu: 0.38, rho: 1400, alpha: 80, A5: 20, sigC: 15, pD: 10 },
  ];
  SK.fallback.materials.materials = MAT;
  MAT.forEach((m) => { const o = SK.normMaterial(m); SK.data.materials[o.key] = o; });
})();
