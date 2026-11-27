# vypocty.kucera.top

Strojírenský výpočetní portál – statická webová aplikace (HTML5 + CSS3 + Vanilla JS, bez buildu) pro GitHub Pages.

## Spuštění
- Web: `git push` do větve publikované přes GitHub Pages (doména v `CNAME`).
- Lokálně: `python3 -m http.server` ve složce projektu a otevřít `http://localhost:8000`.
  Otevření `index.html` přímo ze souboru také funguje, ale prohlížeč nedovolí načíst `data/*.json` – použijí se vestavěná záložní data.

## Struktura
```
index.html                  kostra portálu, načítání skriptů (?v=… = verze proti mezipaměti)
css/style.css               světlý / tmavý CAD režim, dlaždice, admin, tisk
data/materials.json         materiály           ┐ publikovaná konfigurace –
data/profiles.json          hutní profily       │ vzniká exportem z Admin režimu
data/standards.json         normalizované tab.  │ a nahráním do repozitáře
data/custom-calculators.json vlastní výpočty    ┘
js/core/data.js             vestavěné základní tabulky (závity, pera, moduly, řetězy, řemeny, drát pružin, …)
js/data/materials-lib.js    knihovna materiálů (ČSN / EN / DIN), zdroj pro data/materials.json
js/data/profiles-lib.js     hutní profily (IPE, HEA/HEB/HEM, IPN, UPN/UPE, L, T, trubky, tyče)
js/data/standards-lib.js    normalizované tabulky (šrouby, matice, podložky, pera, ložiska, lana, …)
js/data/iso286.js           úplná ISO 286 (IT01–IT18, a–zc / A–ZC, 1–3150 mm)
js/core/core.js             registr výpočtů, kategorie, čísla, SVG knihovna, průřezy
js/core/store.js            datová vrstva: záloha → data/*.json → localStorage (admin)
js/core/expr.js             bezpečný vyhodnocovač výrazů (Tvůrce výpočtů)
js/core/custom.js           převod definic vlastních výpočtů na kalkulačky
js/core/i18n.js             jazyky výpočtové zprávy (CZ, SK, EN, DE, PL)
js/core/i18n-terms*.js      slovník odborných pojmů (řádek: cz|sk|en|de|pl)
js/core/report.js           výpočtová zpráva: tisk/PDF, HTML, TXT, kopírování do Wordu
js/core/icons.js            SVG ikony dlaždic
js/core/app.js              rozcestník, kategorie, vyhledávání, pracovní plocha výpočtu
js/calculators/*.js         vestavěné výpočty (1 soubor = 1 nebo více výpočtů)
js/library/library.js       Tabulky a normy: strom, hledání, oblíbené, poznámky, výkresy, „Přenést do výpočtu“
js/admin/*.js               Admin: přehled/export, materiály, profily a tabulky, Tvůrce výpočtů
tools/build-data.js         přegeneruje data/*.json z js/data/*-lib.js (`node tools/build-data.js`)
```

## Přehled výpočtů
- **Svary** – tupé, koutové, obvodové (trubka, obdélníkový profil), svarový obrazec, děrové / žlábkové / bodové (EN 1993-1-8).
- **Pevnost a nosníky** – základní namáhání, průřezy (šikmý ohyb, smyk), krut (Bredt, otevřené profily), vzpěr (Euler/Tetmajer, EN 1993-1-1, excentricita),
  nosníky staticky určité i neurčité (MKP), síly a nakloněná rovina, teplotní dilatace, tlakové nádoby (EN 13445, Lamé), Hertz.
- **Spoje** – šrouby (VDI 2230: tuhosti, sedání, diagram), skupina šroubů, pohybové šrouby, čepy, pera, úsečová pera a klíny, drážkování a polygony,
  nalisované spoje (DIN 7190), střižné kolíky, nýty, pojistné kroužky.
- **Hřídele** – únavová pevnost (Gough–Pollard), kritické otáčky (Dunkerley).
- **Pružiny** – tlačné a tažné (vč. napětí v okách), zkrutné (EN 13906-3), talířové a jejich sady (DIN 2093), spirálové a listové.
- **Převody** – čelní ozubení (přímé/šikmé, vnější/vnitřní, W<sub>k</sub>), kuželová kola, šnekové soukolí (účinnost, samosvornost, tepelná bilance),
  řetězy ISO 606 (1–3 řady), klínové a ozubené řemeny (počet řemenů).
- **Ložiska a lana** – ISO 281 (L<sub>10h</sub>, L<sub>nmh</sub> s a<sub>ISO</sub>), dvojice kosoúhlých / kuželíkových ložisek O/X, ocelová lana a kladkostroje.
- **Plechy** – ohýbání (DIN 6935: K-faktor, vyrovnání, síla ohybu, odpružení, stříhání), rozviny (seříznutá roura, komolý kužel, segmentové koleno,
  T-kus i excentrický, Y-kus, přechod čtyřhran–kruh) s výkresem a exportem souřadnic do CSV.
- **Tolerance ISO 286**, **převody jednotek**, SI, číselné soustavy a římské číslice; **vlastní výpočty** z Tvůrce výpočtů.

## Admin režim a publikace dat
1. Tlačítko **⚙ Admin** v hlavičce (volitelný PIN uložený v prohlížeči).
2. Úpravy se ukládají okamžitě do localStorage a jsou hned vidět ve výpočtech.
3. **Exportovat konfiguraci / Export JSON** → soubory nahrát do `data/` → `git commit` + `git push`.
4. Po nasazení se změny projeví všem návštěvníkům; lokální změny lze pak zahodit.

## Přidání vestavěného výpočtu
`SK.register({ id, cat, icon, norm, title, sub, inputs, modes?, compute(v) })` v novém souboru `js/calculators/…`
a `<script>` v `index.html`. `compute` vrací `{ results, checks, formulas, notes, tables, svg | svgs, pick }`.

Výpočty jsou orientační – závazné hodnoty ověřte v platných normách a katalozích výrobců.
