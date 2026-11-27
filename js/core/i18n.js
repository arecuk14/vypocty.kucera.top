/* ==========================================================================
   Strojařské výpočty – JAZYKY VÝPOČTOVÉ ZPRÁVY (CZ, SK, EN, DE, PL)
   UI: kapitoly a ustálené fráze; TERMS: slovník odborných pojmů (i18n-terms.js)
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const LANGS = [['cz', 'Čeština'], ['sk', 'Slovenčina'], ['en', 'English'], ['de', 'Deutsch'], ['pl', 'Polski']];
  /* pořadí: cz, sk, en, de, pl */
  const UI = {
    report: ['Výpočtová zpráva', 'Výpočtová správa', 'Calculation report', 'Berechnungsbericht', 'Raport obliczeniowy'],
    brief: ['Stručný protokol', 'Stručný protokol', 'Brief report', 'Kurzbericht', 'Raport skrócony'],
    detailed: ['Podrobný protokol', 'Podrobný protokol', 'Detailed report', 'Ausführlicher Bericht', 'Raport szczegółowy'],
    project: ['Projekt / zakázka', 'Projekt / zákazka', 'Project', 'Projekt / Auftrag', 'Projekt / zlecenie'],
    author: ['Zpracoval', 'Spracoval', 'Prepared by', 'Bearbeiter', 'Opracował'],
    date: ['Datum', 'Dátum', 'Date', 'Datum', 'Data'],
    mode: ['Režim výpočtu', 'Režim výpočtu', 'Calculation mode', 'Berechnungsart', 'Tryb obliczeń'],
    check: ['Kontrola', 'Kontrola', 'Check', 'Nachweis', 'Sprawdzenie'],
    design: ['Návrh', 'Návrh', 'Design', 'Auslegung', 'Projektowanie'],
    input: ['1. Zadání – vstupní údaje', '1. Zadanie – vstupné údaje', '1. Input data', '1. Eingabedaten', '1. Dane wejściowe'],
    results: ['2. Výsledky výpočtu', '2. Výsledky výpočtu', '2. Results', '2. Berechnungsergebnisse', '2. Wyniki obliczeń'],
    checks: ['3. Kontrola bezpečnosti', '3. Kontrola bezpečnosti', '3. Safety assessment', '3. Sicherheitsnachweis', '3. Ocena bezpieczeństwa'],
    formulas: ['4. Použité vzorce a mezivýpočty', '4. Použité vzorce a medzivýpočty', '4. Formulas and intermediate results', '4. Formeln und Zwischenergebnisse', '4. Wzory i obliczenia pośrednie'],
    sketch: ['5. Náčrtek', '5. Náčrt', '5. Sketch', '5. Skizze', '5. Szkic'],
    notes: ['6. Poznámky', '6. Poznámky', '6. Notes', '6. Hinweise', '6. Uwagi'],
    tables: ['Tabulky', 'Tabuľky', 'Tables', 'Tabellen', 'Tabele'],
    norms: ['Použité normy a podklady', 'Použité normy a podklady', 'Standards and references', 'Normen und Grundlagen', 'Normy i podstawy'],
    conclusion: ['Závěr', 'Záver', 'Conclusion', 'Fazit', 'Wniosek'],
    quantity: ['Veličina', 'Veličina', 'Quantity', 'Größe', 'Wielkość'],
    symbol: ['Značka', 'Značka', 'Symbol', 'Zeichen', 'Symbol'],
    value: ['Hodnota', 'Hodnota', 'Value', 'Wert', 'Wartość'],
    unit: ['Jednotka', 'Jednotka', 'Unit', 'Einheit', 'Jednostka'],
    limit: ['Hodnota / mez', 'Hodnota / medza', 'Value / limit', 'Wert / Grenze', 'Wartość / granica'],
    safety: ['Bezpečnost k', 'Bezpečnosť k', 'Safety factor k', 'Sicherheit k', 'Współczynnik bezp. k'],
    util: ['Využití', 'Využitie', 'Utilization', 'Auslastung', 'Wykorzystanie'],
    status: ['Stav', 'Stav', 'Status', 'Status', 'Stan'],
    ok: ['VYHOVUJE', 'VYHOVUJE', 'SATISFACTORY', 'ERFÜLLT', 'SPEŁNIA'],
    warn: ['NA HRANĚ', 'NA HRANE', 'BORDERLINE', 'GRENZWERTIG', 'NA GRANICY'],
    bad: ['NEVYHOVUJE', 'NEVYHOVUJE', 'NOT SATISFACTORY', 'NICHT ERFÜLLT', 'NIE SPEŁNIA'],
    picked: ['Navrženo', 'Navrhnuté', 'Selected', 'Gewählt', 'Dobrano'],
    governing: ['Rozhodující bezpečnost', 'Rozhodujúca bezpečnosť', 'Governing safety factor', 'Maßgebende Sicherheit', 'Decydujący współczynnik'],
    required: ['požadováno', 'požadované', 'required', 'erforderlich', 'wymagane'],
    maxutil: ['maximální využití', 'maximálne využitie', 'maximum utilization', 'maximale Auslastung', 'maksymalne wykorzystanie'],
    concOk: ['Navržené řešení vyhovuje všem provedeným kontrolám.', 'Navrhnuté riešenie vyhovuje všetkým vykonaným kontrolám.', 'The proposed solution satisfies all performed checks.', 'Die Lösung erfüllt alle durchgeführten Nachweise.', 'Proponowane rozwiązanie spełnia wszystkie wykonane sprawdzenia.'],
    concWarn: ['Řešení vyhovuje, ale je na hranici únosnosti – doporučuje se ověření nebo zvětšení rezervy.', 'Riešenie vyhovuje, ale je na hranici únosnosti – odporúča sa overenie alebo zväčšenie rezervy.', 'The solution is acceptable but close to its limit – verification or a larger margin is recommended.', 'Die Lösung ist zulässig, aber nahe der Grenze – Überprüfung oder größere Reserve empfohlen.', 'Rozwiązanie jest dopuszczalne, ale bliskie granicy – zaleca się weryfikację lub zwiększenie zapasu.'],
    concBad: ['Řešení NEVYHOVUJE – je nutné upravit rozměry, materiál nebo zatížení.', 'Riešenie NEVYHOVUJE – je potrebné upraviť rozmery, materiál alebo zaťaženie.', 'The solution is NOT satisfactory – dimensions, material or load must be changed.', 'Die Lösung ist NICHT zulässig – Abmessungen, Werkstoff oder Belastung sind anzupassen.', 'Rozwiązanie NIE SPEŁNIA wymagań – należy zmienić wymiary, materiał lub obciążenie.'],
    concNone: ['Výpočet neobsahuje pevnostní kontroly – výsledky slouží jako podklad.', 'Výpočet neobsahuje pevnostné kontroly – výsledky slúžia ako podklad.', 'The calculation contains no strength checks – the results serve as reference.', 'Die Berechnung enthält keine Festigkeitsnachweise – Ergebnisse dienen als Grundlage.', 'Obliczenie nie zawiera sprawdzeń wytrzymałości – wyniki służą jako podstawa.'],
    disclaimer: ['Výpočet je orientační; závazné hodnoty ověřte v platných normách a katalozích výrobců.', 'Výpočet je orientačný; záväzné hodnoty overte v platných normách a katalógoch výrobcov.', 'The calculation is indicative; verify binding values against valid standards and manufacturer catalogues.', 'Die Berechnung ist orientierend; verbindliche Werte sind anhand gültiger Normen und Herstellerkataloge zu prüfen.', 'Obliczenie ma charakter orientacyjny; wiążące wartości należy sprawdzić w obowiązujących normach i katalogach producentów.'],
    yes: ['ano', 'áno', 'yes', 'ja', 'tak'],
    no: ['ne', 'nie', 'no', 'nein', 'nie'],
    page: ['vypocty.kucera.top', 'vypocty.kucera.top', 'vypocty.kucera.top', 'vypocty.kucera.top', 'vypocty.kucera.top'],
  };
  const idx = (l) => Math.max(0, LANGS.findIndex((x) => x[0] === l));
  const strip = (s) => String(s).replace(/<\/?[a-zA-Z][^>]*>/g, '').replace(/\s+/g, ' ').trim();

  SK.i18n = {
    LANGS,
    ui: (key, l) => (UI[key] ? UI[key][idx(l)] : key),
    /** překlad odborného textu (popisky vstupů, výsledků…) – fallback čeština */
    t(text, l) {
      if (!l || l === 'cz' || text === undefined || text === null) return text;
      const T = SK.i18n.terms || {};
      const raw = String(text);
      const plain = strip(raw);
      const look = (s) => { const h = T[s] || T[s.toLowerCase()] || T[s.charAt(0).toUpperCase() + s.slice(1)]; return h && h[l] ? h[l] : null; };
      const hit = look(plain);
      if (hit) return hit;
      // složené popisky: „A (B)“, „A – B“, „A: B“, „A / B“
      let m = /^(.*\S)\s*\(([^()]*)\)$/.exec(plain);
      if (m) {
        const a = SK.i18n.t(m[1], l), b = SK.i18n.t(m[2], l);
        if (a !== m[1] || b !== m[2]) return a + ' (' + b + ')';
      }
      for (const sep of [' – ', ': ', ' / ']) {
        if (plain.includes(sep)) {
          const parts = plain.split(sep);
          const tp = parts.map((p) => SK.i18n.t(p, l));
          if (tp.some((x, i) => x !== parts[i])) return tp.join(sep);
        }
      }
      // popisek se symbolem na konci („Síla F1“, „Délka L₁“)
      m = /^(.*\S)\s+([A-Za-zα-ωΑ-Ω][\w₀-₉,.]*)$/.exec(plain);
      if (m && look(m[1]) && m[2].length <= 6) return look(m[1]) + ' ' + m[2];
      return raw;
    },
    terms: {},
    /** doplnění slovníku: {'Síla': {sk,en,de,pl}} */
    add(dict) { Object.assign(SK.i18n.terms, dict); },
  };
})();
