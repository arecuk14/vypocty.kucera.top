/* ==========================================================================
   Strojařské výpočty – SLOVNÍK ODBORNÝCH POJMŮ PRO VÝPOČTOVOU ZPRÁVU
   Formát řádku:  čeština | slovenčina | english | deutsch | polski
   Nenalezené pojmy zůstávají v protokolu česky (symboly a jednotky jsou mezinárodní).
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const RAW = `
Kontrola|Kontrola|Check|Nachweis|Sprawdzenie
Návrh|Návrh|Design|Auslegung|Projektowanie
Výsledek|Výsledok|Result|Ergebnis|Wynik
Hodnota|Hodnota|Value|Wert|Wartość
Jednotka|Jednotka|Unit|Einheit|Jednostka
Materiál|Materiál|Material|Werkstoff|Materiał
Materiály|Materiály|Materials|Werkstoffe|Materiały
Síla|Sila|Force|Kraft|Siła
Délka|Dĺžka|Length|Länge|Długość
Průměr|Priemer|Diameter|Durchmesser|Średnica
Šířka|Šírka|Width|Breite|Szerokość
Výška|Výška|Height|Höhe|Wysokość
Tloušťka|Hrúbka|Thickness|Dicke|Grubość
Plocha|Plocha|Area|Fläche|Pole
Bezpečnost|Bezpečnosť|Safety factor|Sicherheit|Współczynnik bezpieczeństwa
Požadovaná bezpečnost|Požadovaná bezpečnosť|Required safety factor|Erforderliche Sicherheit|Wymagany współczynnik bezpieczeństwa
Požadovaná bezpečnost (provoz)|Požadovaná bezpečnosť (prevádzka)|Required safety factor (service)|Erforderliche Sicherheit (Betrieb)|Wymagany współczynnik bezpieczeństwa (eksploatacja)
Požadovaná bezpečnost ke vzpěru|Požadovaná bezpečnosť voči vzpere|Required buckling safety factor|Erforderliche Knicksicherheit|Wymagany współczynnik bezpieczeństwa na wyboczenie
Bezpečnost ke vzpěru|Bezpečnosť voči vzpere|Buckling safety factor|Knicksicherheit|Współczynnik bezpieczeństwa na wyboczenie
Bezpečnost proti prokluzu|Bezpečnosť proti preklzu|Slip safety factor|Rutschsicherheit|Współczynnik bezpieczeństwa na poślizg
Bezpečnost (zahrnuje vliv ohybu a únavy)|Bezpečnosť (zahŕňa vplyv ohybu a únavy)|Safety factor (incl. bending and fatigue)|Sicherheit (inkl. Biegung und Ermüdung)|Współczynnik bezpieczeństwa (z uwzgl. zginania i zmęczenia)
Statická bezpečnost|Statická bezpečnosť|Static safety factor|Statische Sicherheit|Statyczny współczynnik bezpieczeństwa
Min. statická bezpečnost|Min. statická bezpečnosť|Min. static safety factor|Min. statische Sicherheit|Min. statyczny współczynnik bezpieczeństwa
Min. bezpečnost v dotyku|Min. bezpečnosť v dotyku|Min. contact safety factor|Min. Grübchensicherheit|Min. współczynnik bezpieczeństwa styku
Min. bezpečnost v ohybu|Min. bezpečnosť v ohybe|Min. bending safety factor|Min. Zahnfußsicherheit|Min. współczynnik bezpieczeństwa zginania
Napětí|Napätie|Stress|Spannung|Naprężenie
Napětí v tahu|Napätie v ťahu|Tensile stress|Zugspannung|Naprężenie rozciągające
Napětí v tlaku|Napätie v tlaku|Compressive stress|Druckspannung|Naprężenie ściskające
Napětí ve střihu|Napätie v strihu|Shear stress|Scherspannung|Naprężenie ścinające
Napětí v krutu|Napätie v krute|Torsional stress|Torsionsspannung|Naprężenie skręcające
Napětí za provozu|Napätie za prevádzky|Service stress|Betriebsspannung|Naprężenie robocze
Napětí na doraz|Napätie na doraz|Stress at solid length|Spannung bei Blocklänge|Naprężenie przy zblokowaniu
Napětí při F2|Napätie pri F2|Stress at F2|Spannung bei F2|Naprężenie przy F2
Napětí v tahu (k = Re / σt)|Napätie v ťahu (k = Re / σt)|Tensile stress (k = Re / σt)|Zugspannung (k = Re / σt)|Naprężenie rozciągające (k = Re / σt)
Normálové napětí|Normálové napätie|Normal stress|Normalspannung|Naprężenie normalne
Kolmé napětí|Kolmé napätie|Perpendicular stress|Normalspannung senkrecht|Naprężenie prostopadłe
Kolmé napětí σ⊥|Kolmé napätie σ⊥|Perpendicular stress σ⊥|Normalspannung σ⊥|Naprężenie prostopadłe σ⊥
Smykové napětí|Šmykové napätie|Shear stress|Schubspannung|Naprężenie styczne
Smykové napětí v krutu|Šmykové napätie v krute|Torsional shear stress|Torsionsschubspannung|Naprężenie styczne od skręcania
Smykové napětí při F2|Šmykové napätie pri F2|Shear stress at F2|Schubspannung bei F2|Naprężenie styczne przy F2
Ohybové napětí|Ohybové napätie|Bending stress|Biegespannung|Naprężenie gnące
Max. ohybové napětí|Max. ohybové napätie|Max. bending stress|Max. Biegespannung|Maks. naprężenie gnące
Redukované napětí|Redukované napätie|Equivalent stress|Vergleichsspannung|Naprężenie zredukowane
Redukované napětí (utahování)|Redukované napätie (uťahovanie)|Equivalent stress (tightening)|Vergleichsspannung (Anziehen)|Naprężenie zredukowane (dokręcanie)
Srovnávací napětí|Porovnávacie napätie|Equivalent stress|Vergleichsspannung|Naprężenie zastępcze
Srovnávací napětí ve svaru|Porovnávacie napätie vo zvare|Equivalent stress in weld|Vergleichsspannung in der Naht|Naprężenie zastępcze w spoinie
Korigované napětí|Korigované napätie|Corrected stress|Korrigierte Spannung|Naprężenie skorygowane
Kritické napětí|Kritické napätie|Critical stress|Kritische Spannung|Naprężenie krytyczne
Tlakové napětí|Tlakové napätie|Compressive stress|Druckspannung|Naprężenie ściskające
Dovolené napětí|Dovolené napätie|Allowable stress|Zulässige Spannung|Naprężenie dopuszczalne
Dovolené napětí pera ve střihu|Dovolené napätie pera v strihu|Allowable shear stress of key|Zulässige Scherspannung der Passfeder|Dopuszczalne naprężenie ścinające wpustu
Dovolený tlak|Dovolený tlak|Allowable pressure|Zulässige Pressung|Dopuszczalny nacisk
Návrhová pevnost|Návrhová pevnosť|Design strength|Bemessungsfestigkeit|Wytrzymałość obliczeniowa
Pevnost svaru|Pevnosť zvaru|Weld strength|Nahtfestigkeit|Wytrzymałość spoiny
Pevnost v tahu Rm [MPa]|Pevnosť v ťahu Rm [MPa]|Tensile strength Rm [MPa]|Zugfestigkeit Rm [MPa]|Wytrzymałość na rozciąganie Rm [MPa]
Pevnost – redukované napětí|Pevnosť – redukované napätie|Strength – equivalent stress|Festigkeit – Vergleichsspannung|Wytrzymałość – naprężenie zredukowane
Pevnost v krutu|Pevnosť v krute|Torsional strength|Torsionsfestigkeit|Wytrzymałość na skręcanie
Pevnost v ohybu|Pevnosť v ohybe|Bending strength|Biegefestigkeit|Wytrzymałość na zginanie
Pevnostní hypotéza|Pevnostná hypotéza|Strength hypothesis|Festigkeitshypothese|Hipoteza wytrzymałościowa
Pevnostní třída|Pevnostná trieda|Property class|Festigkeitsklasse|Klasa właściwości
Mez kluzu šroubu|Medza klzu skrutky|Bolt yield strength|Streckgrenze der Schraube|Granica plastyczności śruby
Moment|Moment|Moment|Moment|Moment
Krouticí moment|Krútiaci moment|Torque|Drehmoment|Moment obrotowy
Krouticí moment Mk|Krútiaci moment Mk|Torque Mk|Drehmoment Mk|Moment obrotowy Mk
Krouticí moment kola (η = 1)|Krútiaci moment kolesa (η = 1)|Gear torque (η = 1)|Raddrehmoment (η = 1)|Moment koła (η = 1)
Krouticí moment pastorku|Krútiaci moment pastorka|Pinion torque|Ritzeldrehmoment|Moment zębnika
Ohybový moment|Ohybový moment|Bending moment|Biegemoment|Moment gnący
Ohybový moment (0 = čistý krut)|Ohybový moment (0 = čistý krut)|Bending moment (0 = pure torsion)|Biegemoment (0 = reine Torsion)|Moment gnący (0 = czyste skręcanie)
Ohybový moment Mo(x)|Ohybový moment Mo(x)|Bending moment Mo(x)|Biegemoment Mo(x)|Moment gnący Mo(x)
Ohybový moment v rovině plechu|Ohybový moment v rovine plechu|In-plane bending moment|Biegemoment in Blechebene|Moment gnący w płaszczyźnie blachy
Max. ohybový moment|Max. ohybový moment|Max. bending moment|Max. Biegemoment|Maks. moment gnący
Přenositelný moment|Prenositeľný moment|Transmissible torque|Übertragbares Drehmoment|Przenoszony moment
Utahovací moment|Uťahovací moment|Tightening torque|Anziehdrehmoment|Moment dokręcania
Výstupní moment|Výstupný moment|Output torque|Abtriebsmoment|Moment wyjściowy
Výkon|Výkon|Power|Leistung|Moc
Výkon P|Výkon P|Power P|Leistung P|Moc P
Přenášený výkon|Prenášaný výkon|Transmitted power|Übertragene Leistung|Przenoszona moc
Výstupní výkon|Výstupný výkon|Output power|Abtriebsleistung|Moc wyjściowa
Výkon a otáčky|Výkon a otáčky|Power and speed|Leistung und Drehzahl|Moc i prędkość obrotowa
Výkon P a otáčky n|Výkon P a otáčky n|Power P and speed n|Leistung P und Drehzahl n|Moc P i prędkość n
Výkon – moment – otáčky|Výkon – moment – otáčky|Power – torque – speed|Leistung – Drehmoment – Drehzahl|Moc – moment – prędkość
Výkon (metrická koňská síla)|Výkon (metrická konská sila)|Power (metric horsepower)|Leistung (PS)|Moc (koń mechaniczny)
Výkon (mechanical horsepower)|Výkon (mechanical horsepower)|Power (mechanical horsepower)|Leistung (hp)|Moc (hp)
Otáčky|Otáčky|Rotational speed|Drehzahl|Prędkość obrotowa
Otáčky n|Otáčky n|Speed n|Drehzahl n|Prędkość n
Otáčky hnacího kola|Otáčky hnacieho kolesa|Driving sprocket speed|Drehzahl des Antriebsrads|Prędkość koła napędzającego
Otáčky hnaného kola|Otáčky hnaného kolesa|Driven sprocket speed|Drehzahl des Abtriebsrads|Prędkość koła napędzanego
Otáčky kola|Otáčky kolesa|Gear speed|Raddrehzahl|Prędkość koła
Otáčky pastorku|Otáčky pastorka|Pinion speed|Ritzeldrehzahl|Prędkość zębnika
Otáčky malé (hnací) řemenice|Otáčky malej (hnacej) remenice|Speed of small (driving) pulley|Drehzahl der kleinen (Antriebs-)Scheibe|Prędkość małego (napędzającego) koła
Otáčky velké řemenice|Otáčky veľkej remenice|Speed of large pulley|Drehzahl der großen Scheibe|Prędkość dużego koła
Výstupní otáčky|Výstupné otáčky|Output speed|Abtriebsdrehzahl|Prędkość wyjściowa
Úhlová rychlost|Uhlová rýchlosť|Angular velocity|Winkelgeschwindigkeit|Prędkość kątowa
Obvodová rychlost|Obvodová rýchlosť|Peripheral speed|Umfangsgeschwindigkeit|Prędkość obwodowa
Rychlost řetězu|Rýchlosť reťaze|Chain speed|Kettengeschwindigkeit|Prędkość łańcucha
Rychlost řemenu (≤ 30 m/s)|Rýchlosť remeňa (≤ 30 m/s)|Belt speed (≤ 30 m/s)|Riemengeschwindigkeit (≤ 30 m/s)|Prędkość pasa (≤ 30 m/s)
Rychlost řemenu (≤ 40 m/s)|Rýchlosť remeňa (≤ 40 m/s)|Belt speed (≤ 40 m/s)|Riemengeschwindigkeit (≤ 40 m/s)|Prędkość pasa (≤ 40 m/s)
Zatížení|Zaťaženie|Load|Belastung|Obciążenie
Zatížení (na 1 šroub)|Zaťaženie (na 1 skrutku)|Load (per bolt)|Belastung (je Schraube)|Obciążenie (na 1 śrubę)
Zatížení hřídele|Zaťaženie hriadeľa|Shaft load|Wellenbelastung|Obciążenie wału
Zatížení hřídele (≈ 1,15·Ft)|Zaťaženie hriadeľa (≈ 1,15·Ft)|Shaft load (≈ 1.15·Ft)|Wellenbelastung (≈ 1,15·Ft)|Obciążenie wału (≈ 1,15·Ft)
Zatížení ložiska|Zaťaženie ložiska|Bearing load|Lagerbelastung|Obciążenie łożyska
Zatížení na 1 mm|Zaťaženie na 1 mm|Load per 1 mm|Belastung je 1 mm|Obciążenie na 1 mm
Zadání zatížení|Zadanie zaťaženia|Load input|Lastvorgabe|Zadanie obciążenia
Ohybové zatížení|Ohybové zaťaženie|Bending load|Biegebelastung|Obciążenie zginające
Příčné zatížení|Priečne zaťaženie|Transverse load|Querbelastung|Obciążenie poprzeczne
Spojité zatížení po celé délce|Spojité zaťaženie po celej dĺžke|Uniform load over full length|Streckenlast über die ganze Länge|Obciążenie ciągłe na całej długości
Ekvivalentní zatížení|Ekvivalentné zaťaženie|Equivalent load|Äquivalente Belastung|Obciążenie zastępcze
Ekvivalentní dynamické zatížení|Ekvivalentné dynamické zaťaženie|Equivalent dynamic load|Dynamisch äquivalente Belastung|Zastępcze obciążenie dynamiczne
Osamělé břemeno|Osamelé bremeno|Point load|Einzellast|Siła skupiona
Poloha břemene (od A / od vetknutí)|Poloha bremena (od A / od votknutia)|Load position (from A / from fixed end)|Laststellung (ab A / ab Einspannung)|Położenie siły (od A / od utwierdzenia)
Uložení a zatížení|Uloženie a zaťaženie|Supports and loading|Lagerung und Belastung|Podparcie i obciążenie
Hřídel a zatížení|Hriadeľ a zaťaženie|Shaft and load|Welle und Belastung|Wał i obciążenie
Axiální síla|Axiálna sila|Axial force|Axialkraft|Siła osiowa
Radiální síla|Radiálna sila|Radial force|Radialkraft|Siła promieniowa
Obvodová síla|Obvodová sila|Tangential force|Umfangskraft|Siła obwodowa
Obvodová síla celkem|Obvodová sila celkom|Total tangential force|Gesamte Umfangskraft|Całkowita siła obwodowa
Normálová síla|Normálová sila|Normal force|Normalkraft|Siła normalna
Normálová síla kolmo na svar|Normálová sila kolmo na zvar|Normal force perpendicular to weld|Normalkraft senkrecht zur Naht|Siła normalna prostopadła do spoiny
Smyková síla podél svaru|Šmyková sila pozdĺž zvaru|Shear force along weld|Schubkraft längs der Naht|Siła ścinająca wzdłuż spoiny
Příčná síla|Priečna sila|Transverse force|Querkraft|Siła poprzeczna
Tahová síla|Ťahová sila|Tensile force|Zugkraft|Siła rozciągająca
Tíhová síla|Tiažová sila|Weight force|Gewichtskraft|Siła ciężkości
Třecí síla|Trecia sila|Friction force|Reibungskraft|Siła tarcia
Kritická síla|Kritická sila|Critical load|Knicklast|Siła krytyczna
Eulerova síla (informativně)|Eulerova sila (informatívne)|Euler load (informative)|Eulersche Knicklast (informativ)|Siła Eulera (informacyjnie)
Osová tlaková síla|Osová tlaková sila|Axial compressive force|Axiale Druckkraft|Osiowa siła ściskająca
Provozní osová síla|Prevádzková osová sila|Axial service force|Axiale Betriebskraft|Robocza siła osiowa
Max. síla ve šroubu|Max. sila v skrutke|Max. bolt force|Max. Schraubenkraft|Maks. siła w śrubie
Zbytková svěrná síla|Zvyšková zvieracia sila|Residual clamp force|Restklemmkraft|Resztkowa siła docisku
Předpětí|Predpätie|Preload|Vorspannkraft|Napięcie wstępne
Předpětí 1 řemenu|Predpätie 1 remeňa|Preload of 1 belt|Vorspannung je Riemen|Napięcie wstępne 1 pasa
Počáteční předpětí|Počiatočné predpätie|Initial tension|Innere Vorspannkraft|Napięcie wstępne początkowe
Předpětí a tření|Predpätie a trenie|Preload and friction|Vorspannung und Reibung|Napięcie wstępne i tarcie
Stanovení předpětí|Stanovenie predpätia|Preload definition|Festlegung der Vorspannung|Wyznaczenie napięcia wstępnego
Síla pro pohyb dolů|Sila pre pohyb nadol|Force to move down|Kraft für Abwärtsbewegung|Siła do ruchu w dół
Síla pro pohyb nahoru|Sila pre pohyb nahor|Force to move up|Kraft für Aufwärtsbewegung|Siła do ruchu w górę
Síla na doraz|Sila na doraz|Force at solid length|Kraft bei Blocklänge|Siła przy zblokowaniu
Síla v plně zatíženém stavu|Sila v plne zaťaženom stave|Force in fully loaded state|Kraft im belasteten Zustand|Siła w stanie pełnego obciążenia
Síla v předpjatém stavu|Sila v predpätom stave|Force in preloaded state|Kraft im vorgespannten Zustand|Siła w stanie wstępnie napiętym
Přidržovací síla|Pridržiavacia sila|Holding force|Haltekraft|Siła przytrzymująca
Návrhová síla|Návrhová sila|Design force|Bemessungskraft|Siła obliczeniowa
Výslednice|Výslednica|Resultant|Resultierende|Wypadkowa
Výslednice sil|Výslednica síl|Resultant of forces|Resultierende der Kräfte|Wypadkowa sił
Rovnovážná síla – směr|Rovnovážna sila – smer|Equilibrant – direction|Gleichgewichtskraft – Richtung|Siła równoważąca – kierunek
Směr výslednice od osy +x|Smer výslednice od osi +x|Resultant direction from +x axis|Richtung der Resultierenden von +x|Kierunek wypadkowej od osi +x
Složka v ose x|Zložka v osi x|Component in x|Komponente in x|Składowa w osi x
Složka v ose y|Zložka v osi y|Component in y|Komponente in y|Składowa w osi y
Počet sil|Počet síl|Number of forces|Anzahl der Kräfte|Liczba sił
Soustava sil v rovině (společné působiště)|Sústava síl v rovine (spoločné pôsobisko)|Coplanar concurrent forces|Zentrales ebenes Kräftesystem|Płaski zbieżny układ sił
Úhel síly k ose svaru|Uhol sily k osi zvaru|Force angle to weld axis|Kraftwinkel zur Nahtachse|Kąt siły do osi spoiny
Úhel síly od osy +x|Uhol sily od osi +x|Force angle from +x axis|Kraftwinkel von +x|Kąt siły od osi +x
Reakce A|Reakcia A|Reaction A|Auflagerkraft A|Reakcja A
Reakce B|Reakcia B|Reaction B|Auflagerkraft B|Reakcja B
Nakloněná rovina|Naklonená rovina|Inclined plane|Schiefe Ebene|Równia pochyła
Těleso na nakloněné rovině|Teleso na naklonenej rovine|Body on inclined plane|Körper auf schiefer Ebene|Ciało na równi pochyłej
Hmotnost tělesa|Hmotnosť telesa|Body mass|Masse des Körpers|Masa ciała
Úhel sklonu roviny|Uhol sklonu roviny|Plane inclination angle|Neigungswinkel der Ebene|Kąt nachylenia równi
Úhel tažné síly vůči rovině|Uhol ťažnej sily voči rovine|Pulling force angle to plane|Winkel der Zugkraft zur Ebene|Kąt siły ciągnącej do równi
Úhel tření|Uhol trenia|Friction angle|Reibungswinkel|Kąt tarcia
Účinnost zdvihu|Účinnosť zdvihu|Lifting efficiency|Hubwirkungsgrad|Sprawność podnoszenia
Zrychlení při sjíždění|Zrýchlenie pri zíždzaní|Acceleration when sliding down|Beschleunigung beim Abgleiten|Przyspieszenie przy zsuwaniu
Samosvornost|Samosvornosť|Self-locking|Selbsthemmung|Samohamowność
Samosvornost závitu|Samosvornosť závitu|Thread self-locking|Selbsthemmung des Gewindes|Samohamowność gwintu
Součinitel smykového tření|Súčiniteľ šmykového trenia|Coefficient of friction|Reibungszahl|Współczynnik tarcia
Dvojice materiálů|Dvojica materiálov|Material pair|Werkstoffpaarung|Para materiałów
Zadat součinitel ručně|Zadať súčiniteľ ručne|Enter coefficient manually|Beiwert manuell eingeben|Wprowadź współczynnik ręcznie
Síly, výslednice a nakloněná rovina|Sily, výslednica a naklonená rovina|Forces, resultant and inclined plane|Kräfte, Resultierende und schiefe Ebene|Siły, wypadkowa i równia pochyła
Základní namáhání|Základné namáhanie|Basic loading|Grundbeanspruchung|Obciążenia podstawowe
Druh namáhání|Druh namáhania|Type of loading|Beanspruchungsart|Rodzaj obciążenia
Tah|Ťah|Tension|Zug|Rozciąganie
Tlak|Tlak|Compression|Druck|Ściskanie
Střih|Strih|Shear|Abscherung|Ścinanie
Otlačení (měrný tlak)|Otlačenie (merný tlak)|Bearing (surface pressure)|Flächenpressung|Docisk (nacisk powierzchniowy)
Tlak a napětí|Tlak a napätie|Pressure and stress|Druck und Spannung|Ciśnienie i naprężenie
Délka prutu|Dĺžka prúta|Bar length|Stablänge|Długość pręta
Hmotnost prutu|Hmotnosť prúta|Bar mass|Stabmasse|Masa pręta
Prodloužení|Predĺženie|Elongation|Verlängerung|Wydłużenie
Poměrná deformace|Pomerná deformácia|Strain|Dehnung|Odkształcenie względne
Průřez|Prierez|Cross-section|Querschnitt|Przekrój
Průřez / styková plocha|Prierez / styková plocha|Cross-section / contact area|Querschnitt / Kontaktfläche|Przekrój / powierzchnia styku
Tvar|Tvar|Shape|Form|Kształt
Tvar průřezu|Tvar prierezu|Cross-section shape|Querschnittsform|Kształt przekroju
Velikost profilu|Veľkosť profilu|Section size|Profilgröße|Rozmiar profilu
Obdélník|Obdĺžnik|Rectangle|Rechteck|Prostokąt
Vnější průměr|Vonkajší priemer|Outer diameter|Außendurchmesser|Średnica zewnętrzna
Vnitřní průměr|Vnútorný priemer|Inner diameter|Innendurchmesser|Średnica wewnętrzna
Tloušťka stěny|Hrúbka steny|Wall thickness|Wanddicke|Grubość ścianki
Tloušťka stojiny|Hrúbka stojiny|Web thickness|Stegdicke|Grubość środnika
Tloušťka pásnice|Hrúbka pásnice|Flange thickness|Flanschdicke|Grubość półki
Výška / délka|Výška / dĺžka|Height / length|Höhe / Länge|Wysokość / długość
Délka styku (tloušťka)|Dĺžka styku (hrúbka)|Contact length (thickness)|Kontaktlänge (Dicke)|Długość styku (grubość)
Poměr d/D|Pomer d/D|Ratio d/D|Verhältnis d/D|Stosunek d/D
Poměr d/D (návrh)|Pomer d/D (návrh)|Ratio d/D (design)|Verhältnis d/D (Auslegung)|Stosunek d/D (projekt)
Poměr d/D (0 = plná hřídel)|Pomer d/D (0 = plný hriadeľ)|Ratio d/D (0 = solid shaft)|Verhältnis d/D (0 = Vollwelle)|Stosunek d/D (0 = wał pełny)
Poměr h/b (návrh)|Pomer h/b (návrh)|Ratio h/b (design)|Verhältnis h/b (Auslegung)|Stosunek h/b (projekt)
Kratší strana|Kratšia strana|Shorter side|Kürzere Seite|Krótszy bok
Delší strana|Dlhšia strana|Longer side|Längere Seite|Dłuższy bok
Ohyb a průřezové charakteristiky|Ohyb a prierezové charakteristiky|Bending and section properties|Biegung und Querschnittswerte|Zginanie i charakterystyki przekroju
Plocha průřezu|Plocha prierezu|Cross-sectional area|Querschnittsfläche|Pole przekroju
Těžiště od spodní hrany|Ťažisko od spodnej hrany|Centroid from bottom edge|Schwerpunkt von Unterkante|Środek ciężkości od dolnej krawędzi
Těžiště od levé hrany|Ťažisko od ľavej hrany|Centroid from left edge|Schwerpunkt von linker Kante|Środek ciężkości od lewej krawędzi
Kvadratický moment|Kvadratický moment|Second moment of area|Flächenträgheitsmoment|Moment bezwładności
Kvadratický moment k ose y|Kvadratický moment k osi y|Second moment of area about y|Flächenträgheitsmoment um y|Moment bezwładności względem osi y
Kvadratický moment k ose z|Kvadratický moment k osi z|Second moment of area about z|Flächenträgheitsmoment um z|Moment bezwładności względem osi z
Minimální kvadratický moment|Minimálny kvadratický moment|Minimum second moment of area|Kleinstes Flächenträgheitsmoment|Minimalny moment bezwładności
Polární kvadratický moment|Polárny kvadratický moment|Polar moment of inertia|Polares Flächenträgheitsmoment|Biegunowy moment bezwładności
Průřezový modul|Prierezový modul|Section modulus|Widerstandsmoment|Wskaźnik wytrzymałości
Průřezový modul k ose y|Prierezový modul k osi y|Section modulus about y|Widerstandsmoment um y|Wskaźnik wytrzymałości względem osi y
Průřezový modul k ose z|Prierezový modul k osi z|Section modulus about z|Widerstandsmoment um z|Wskaźnik wytrzymałości względem osi z
Průřezový modul v krutu|Prierezový modul v krute|Torsional section modulus|Torsionswiderstandsmoment|Wskaźnik wytrzymałości na skręcanie
Průřezový modul v ohybu|Prierezový modul v ohybe|Bending section modulus|Biegewiderstandsmoment|Wskaźnik wytrzymałości na zginanie
Poloměr setrvačnosti|Polomer zotrvačnosti|Radius of gyration|Trägheitsradius|Promień bezwładności
Minimální poloměr setrvačnosti|Minimálny polomer zotrvačnosti|Minimum radius of gyration|Kleinster Trägheitsradius|Minimalny promień bezwładności
Hmotnost na metr|Hmotnosť na meter|Mass per metre|Masse je Meter|Masa na metr
Osa ohybu|Os ohybu|Bending axis|Biegeachse|Oś zginania
y – vodorovná (svislé zatížení)|y – vodorovná (zvislé zaťaženie)|y – horizontal (vertical load)|y – horizontal (vertikale Last)|y – pozioma (obciążenie pionowe)
z – svislá (vodorovné zatížení)|z – zvislá (vodorovné zaťaženie)|z – vertical (horizontal load)|z – vertikal (horizontale Last)|z – pionowa (obciążenie poziome)
Ohyb (σo ≤ σDo)|Ohyb (σo ≤ σDo)|Bending (σo ≤ σDo)|Biegung (σo ≤ σDo)|Zginanie (σo ≤ σDo)
Krut a kombinované namáhání|Krut a kombinované namáhanie|Torsion and combined loading|Torsion und zusammengesetzte Beanspruchung|Skręcanie i obciążenia złożone
Délka zkrucované části|Dĺžka skrúcanej časti|Length of twisted part|Länge des tordierten Teils|Długość skręcanej części
Kruh (plná hřídel)|Kruh (plný hriadeľ)|Circle (solid shaft)|Kreis (Vollwelle)|Koło (wał pełny)
Mezikruží (dutá hřídel)|Medzikružie (dutý hriadeľ)|Annulus (hollow shaft)|Kreisring (Hohlwelle)|Pierścień (wał drążony)
Úhel zkroucení|Uhol skrútenia|Angle of twist|Verdrehwinkel|Kąt skręcenia
Poměrný úhel zkroucení|Pomerný uhol skrútenia|Specific angle of twist|Spezifischer Verdrehwinkel|Jednostkowy kąt skręcenia
Dovolený poměrný úhel zkroucení|Dovolený pomerný uhol skrútenia|Allowable specific angle of twist|Zulässiger spezifischer Verdrehwinkel|Dopuszczalny jednostkowy kąt skręcenia
Dovolený úhel zkroucení|Dovolený uhol skrútenia|Allowable angle of twist|Zulässiger Verdrehwinkel|Dopuszczalny kąt skręcenia
Kontrolovat torzní tuhost|Kontrolovať torznú tuhosť|Check torsional stiffness|Torsionssteifigkeit prüfen|Sprawdzić sztywność skrętną
Torzní tuhost|Torzná tuhosť|Torsional stiffness|Torsionssteifigkeit|Sztywność skrętna
Vzpěr|Vzpera|Buckling|Knickung|Wyboczenie
Vzpěr prutů|Vzpera prútov|Buckling of struts|Knickung von Stäben|Wyboczenie prętów
Schéma vzpěru|Schéma vzpery|Buckling scheme|Knickschema|Schemat wyboczenia
Uložení konců|Uloženie koncov|End conditions|Lagerung der Enden|Zamocowanie końców
Uložení konců (vzpěr)|Uloženie koncov (vzpera)|End conditions (buckling)|Endlagerung (Knickung)|Zamocowanie końców (wyboczenie)
Štíhlost|Štíhlosť|Slenderness ratio|Schlankheitsgrad|Smukłość
Mezní štíhlost|Medzná štíhlosť|Limiting slenderness|Grenzschlankheit|Smukłość graniczna
Vzpěrná délka|Vzperná dĺžka|Buckling length|Knicklänge|Długość wyboczeniowa
Oblast|Oblasť|Range|Bereich|Zakres
Vzpěrná stabilita (k = Fkr / F)|Vzperná stabilita (k = Fkr / F)|Buckling stability (k = Fcr / F)|Knickstabilität (k = Fkr / F)|Stateczność na wyboczenie (k = Fkr / F)
Diagram kritického napětí σkr(λ)|Diagram kritického napätia σkr(λ)|Critical stress diagram σcr(λ)|Knickspannungsdiagramm σkr(λ)|Wykres naprężenia krytycznego σkr(λ)
Kloub – kloub (ν = 1)|Kĺb – kĺb (ν = 1)|Pinned – pinned (ν = 1)|Gelenkig – gelenkig (ν = 1)|Przegub – przegub (ν = 1)
Vetknutý – kloub (ν = 0,7)|Votknutý – kĺb (ν = 0,7)|Fixed – pinned (ν = 0.7)|Eingespannt – gelenkig (ν = 0,7)|Utwierdzony – przegub (ν = 0,7)
Vetknutý – vetknutý (posuvně) (ν = 0,5)|Votknutý – votknutý (posuvne) (ν = 0,5)|Fixed – fixed (sliding) (ν = 0.5)|Eingespannt – eingespannt (verschieblich) (ν = 0,5)|Utwierdzony – utwierdzony (przesuwnie) (ν = 0,5)
Vetknutý – volný konec (ν = 2)|Votknutý – voľný koniec (ν = 2)|Fixed – free end (ν = 2)|Eingespannt – freies Ende (ν = 2)|Utwierdzony – koniec swobodny (ν = 2)
Výpočet nosníků|Výpočet nosníkov|Beam calculation|Trägerberechnung|Obliczanie belek
Typ nosníku|Typ nosníka|Beam type|Trägerart|Typ belki
Prostý nosník (kloub + posuvná podpora)|Prostý nosník (kĺb + posuvná podpera)|Simply supported beam (pin + roller)|Einfeldträger (Fest- + Loslager)|Belka swobodnie podparta (przegub + podpora przesuwna)
Vetknutá konzola|Votknutá konzola|Cantilever beam|Kragträger|Belka wspornikowa
Délka nosníku|Dĺžka nosníka|Beam length|Trägerlänge|Długość belki
Hmotnost nosníku|Hmotnosť nosníka|Beam mass|Trägermasse|Masa belki
Dovolený průhyb L / …|Dovolený priehyb L / …|Allowable deflection L / …|Zulässige Durchbiegung L / …|Dopuszczalne ugięcie L / …
Max. průhyb|Max. priehyb|Max. deflection|Max. Durchbiegung|Maks. ugięcie
Max. posouvající síla|Max. posúvajúca sila|Max. shear force|Max. Querkraft|Maks. siła tnąca
Poloha Mo,max|Poloha Mo,max|Position of Mo,max|Lage von Mo,max|Położenie Mo,max
Poloha ymax|Poloha ymax|Position of ymax|Lage von ymax|Położenie ymax
Průhyb (ymax ≤ L/500)|Priehyb (ymax ≤ L/500)|Deflection (ymax ≤ L/500)|Durchbiegung (ymax ≤ L/500)|Ugięcie (ymax ≤ L/500)
Schéma zatížení|Schéma zaťaženia|Load diagram|Belastungsschema|Schemat obciążenia
Posouvající síla T(x)|Posúvajúca sila T(x)|Shear force T(x)|Querkraft T(x)|Siła tnąca T(x)
Průhybová čára y(x)|Priehybová čiara y(x)|Deflection curve y(x)|Biegelinie y(x)|Linia ugięcia y(x)
Návrh profilu|Návrh profilu|Section design|Profilauslegung|Dobór profilu
Návrh průřezu|Návrh prierezu|Cross-section design|Querschnittsauslegung|Dobór przekroju
Návrh průměru|Návrh priemeru|Diameter design|Durchmesserauslegung|Dobór średnicy
Čepy a kolíky|Čapy a kolíky|Pins and dowels|Bolzen und Stifte|Sworznie i kołki
Typ spoje|Typ spoja|Joint type|Verbindungsart|Typ połączenia
Spoj|Spoj|Joint|Verbindung|Połączenie
Úloha|Úloha|Task|Aufgabe|Zadanie
Kontrola zadaného průměru|Kontrola zadaného priemeru|Check of given diameter|Nachweis des gegebenen Durchmessers|Sprawdzenie zadanej średnicy
Návrh průměru čepu|Návrh priemeru čapu|Pin diameter design|Auslegung des Bolzendurchmessers|Dobór średnicy sworznia
Čep ve vidlici – dvojstřižný|Čap vo vidlici – dvojstrižný|Clevis pin – double shear|Gabelbolzen – zweischnittig|Sworzeń w widełkach – dwucięty
Jednostřižný čep / kolík|Jednostrižný čap / kolík|Single shear pin|Einschnittiger Bolzen / Stift|Sworzeń / kołek jednocięty
Příčný kolík v hřídeli (krouticí moment)|Priečny kolík v hriadeli (krútiaci moment)|Cross pin in shaft (torque)|Querstift in der Welle (Drehmoment)|Kołek poprzeczny w wale (moment)
Průměr čepu|Priemer čapu|Pin diameter|Bolzendurchmesser|Średnica sworznia
Průměr čepu / kolíku|Priemer čapu / kolíka|Pin / dowel diameter|Bolzen- / Stiftdurchmesser|Średnica sworznia / kołka
Průměr hřídele|Priemer hriadeľa|Shaft diameter|Wellendurchmesser|Średnica wału
Vnější průměr náboje|Vonkajší priemer náboja|Hub outer diameter|Nabenaußendurchmesser|Średnica zewnętrzna piasty
Tloušťka oka / 1. dílu|Hrúbka oka / 1. dielu|Eye / part 1 thickness|Dicke Auge / Teil 1|Grubość ucha / części 1
Tloušťka líce vidlice / 2. dílu|Hrúbka líca vidlice / 2. dielu|Fork cheek / part 2 thickness|Dicke Gabelwange / Teil 2|Grubość policzka widełek / części 2
Uložení čepu|Uloženie čapu|Pin fit|Bolzenlagerung|Osadzenie sworznia
Materiál čepu|Materiál čapu|Pin material|Bolzenwerkstoff|Materiał sworznia
Materiál spojovaných dílů|Materiál spájaných dielov|Material of joined parts|Werkstoff der verbundenen Teile|Materiał łączonych części
Střih čepu|Strih čapu|Pin shear|Abscherung des Bolzens|Ścinanie sworznia
Ohyb čepu|Ohyb čapu|Pin bending|Biegung des Bolzens|Zginanie sworznia
Otlačení v oku|Otlačenie v oku|Bearing pressure in eye|Flächenpressung im Auge|Docisk w uchu
Otlačení ve vidlici / dílu 2|Otlačenie vo vidlici / dieli 2|Bearing pressure in fork / part 2|Flächenpressung in Gabel / Teil 2|Docisk w widełkach / części 2
Otlačení – díl 1 (oko)|Otlačenie – diel 1 (oko)|Bearing pressure – part 1 (eye)|Flächenpressung – Teil 1 (Auge)|Docisk – część 1 (ucho)
Otlačení – díl 2 (vidlice)|Otlačenie – diel 2 (vidlica)|Bearing pressure – part 2 (fork)|Flächenpressung – Teil 2 (Gabel)|Docisk – część 2 (widełki)
Koutový svar|Kútový zvar|Fillet weld|Kehlnaht|Spoina pachwinowa
Tupý svar|Tupý zvar|Butt weld|Stumpfnaht|Spoina czołowa
Tupý svar (plný průvar)|Tupý zvar (plný prievar)|Butt weld (full penetration)|Stumpfnaht (voll durchgeschweißt)|Spoina czołowa (pełny przetop)
Účinná výška svaru|Účinná výška zvaru|Effective throat thickness|Wirksame Nahtdicke|Grubość obliczeniowa spoiny
Délka jednoho svaru|Dĺžka jedného zvaru|Length of one weld|Länge einer Naht|Długość jednej spoiny
Délka svaru|Dĺžka zvaru|Weld length|Nahtlänge|Długość spoiny
Počet svarů|Počet zvarov|Number of welds|Anzahl der Nähte|Liczba spoin
Účinná délka|Účinná dĺžka|Effective length|Wirksame Länge|Długość obliczeniowa
Plocha svarů|Plocha zvarov|Weld area|Nahtfläche|Pole spoin
Únosnost spoje|Únosnosť spoja|Joint resistance|Tragfähigkeit der Verbindung|Nośność połączenia
Únosnost v tahu|Únosnosť v ťahu|Tensile resistance|Zugtragfähigkeit|Nośność na rozciąganie
Únosnost na 1 mm (zjedn.)|Únosnosť na 1 mm (zjedn.)|Resistance per 1 mm (simplified)|Tragfähigkeit je 1 mm (vereinf.)|Nośność na 1 mm (uproszczona)
Smyk rovnoběžný|Šmyk rovnobežný|Parallel shear|Parallele Schubspannung|Ścinanie równoległe
Smyk ve svaru (τ ≤ fd/√3)|Šmyk vo zvare (τ ≤ fd/√3)|Shear in weld (τ ≤ fd/√3)|Schub in der Naht (τ ≤ fd/√3)|Ścinanie w spoinie (τ ≤ fd/√3)
Zjednodušená metoda Fw,Ed ≤ Fw,Rd|Zjednodušená metóda Fw,Ed ≤ Fw,Rd|Simplified method Fw,Ed ≤ Fw,Rd|Vereinfachtes Verfahren Fw,Ed ≤ Fw,Rd|Metoda uproszczona Fw,Ed ≤ Fw,Rd
Ocel základního materiálu|Oceľ základného materiálu|Base metal steel|Stahl des Grundwerkstoffs|Stal materiału rodzimego
Dílčí součinitel spolehlivosti|Čiastkový súčiniteľ spoľahlivosti|Partial safety factor|Teilsicherheitsbeiwert|Częściowy współczynnik bezpieczeństwa
Odečíst koncové krátery (lef = l − 2a)|Odpočítať koncové krátery (lef = l − 2a)|Deduct end craters (lef = l − 2a)|Endkrater abziehen (lef = l − 2a)|Odjąć kratery końcowe (lef = l − 2a)
Tloušťka (tenčího) plechu|Hrúbka (tenšieho) plechu|Thickness of (thinner) plate|Dicke des (dünneren) Blechs|Grubość (cieńszej) blachy
S náběhovými / výběhovými plechy|S nábehovými / výbehovými plechmi|With run-on / run-off plates|Mit An- und Auslaufblechen|Z płytkami wybiegowymi
Jakost svaru|Akosť zvaru|Weld quality|Nahtgüte|Jakość spoiny
Kontrolovaný (RTG/UT) – αw = 1,0|Kontrolovaný (RTG/UT) – αw = 1,0|Inspected (RT/UT) – αw = 1.0|Geprüft (RT/UT) – αw = 1,0|Kontrolowana (RT/UT) – αw = 1,0
Běžný, vizuální kontrola – αw = 0,85|Bežný, vizuálna kontrola – αw = 0,85|Standard, visual inspection – αw = 0.85|Standard, Sichtprüfung – αw = 0,85|Standardowa, kontrola wizualna – αw = 0,85
Montážní / nekontrolovaný – αw = 0,7|Montážny / nekontrolovaný – αw = 0,7|Site / uninspected – αw = 0.7|Montage / ungeprüft – αw = 0,7|Montażowa / niekontrolowana – αw = 0,7
Šroubové spoje|Skrutkové spoje|Bolted joints|Schraubenverbindungen|Połączenia śrubowe
Šroubový spoj|Skrutkový spoj|Bolted joint|Schraubenverbindung|Połączenie śrubowe
Šroub|Skrutka|Bolt|Schraube|Śruba
Závit|Závit|Thread|Gewinde|Gwint
Návrh závitu|Návrh závitu|Thread design|Gewindeauslegung|Dobór gwintu
Střední průměr|Stredný priemer|Pitch diameter|Flankendurchmesser|Średnica podziałowa
Průměr jádra|Priemer jadra|Minor diameter|Kerndurchmesser|Średnica rdzenia
Výpočtový průřez|Výpočtový prierez|Stress area|Spannungsquerschnitt|Przekrój obliczeniowy
Otvor klíče|Otvor kľúča|Width across flats|Schlüsselweite|Rozwartość klucza
Součinitel předpětí|Súčiniteľ predpätia|Preload factor|Vorspannfaktor|Współczynnik napięcia wstępnego
Součinitel zatížení spoje|Súčiniteľ zaťaženia spoja|Joint load factor|Kraftverhältnis|Współczynnik obciążenia połączenia
Využití meze kluzu|Využitie medze klzu|Yield strength utilization|Ausnutzung der Streckgrenze|Wykorzystanie granicy plastyczności
Tření v závitu|Trenie v závite|Thread friction|Gewindereibung|Tarcie w gwincie
Tření pod hlavou|Trenie pod hlavou|Head friction|Kopfreibung|Tarcie pod łbem
Součinitel tření ve styku dílů|Súčiniteľ trenia v styku dielov|Friction coefficient between parts|Reibungszahl in der Trennfuge|Współczynnik tarcia między częściami
Počet třecích / střižných ploch|Počet trecích / strižných plôch|Number of friction / shear planes|Anzahl Reib- / Scherflächen|Liczba powierzchni ciernych / ścinanych
Počet střižných ploch|Počet strižných plôch|Number of shear planes|Anzahl der Scherflächen|Liczba płaszczyzn ścinania
Nejmenší tloušťka dílu|Najmenšia hrúbka dielu|Minimum part thickness|Kleinste Bauteildicke|Najmniejsza grubość części
Tah za provozu (k = Re/σ)|Ťah za prevádzky (k = Re/σ)|Tension in service (k = Re/σ)|Zug im Betrieb (k = Re/σ)|Rozciąganie w eksploatacji (k = Re/σ)
Utahování – σred ≤ 0,9·Re|Uťahovanie – σred ≤ 0,9·Re|Tightening – σred ≤ 0.9·Re|Anziehen – σred ≤ 0,9·Re|Dokręcanie – σred ≤ 0,9·Re
Rozevření spoje (FK > 0)|Rozovretie spoja (FK > 0)|Joint separation (FK > 0)|Klaffen der Verbindung (FK > 0)|Rozwarcie połączenia (FK > 0)
Diagram předepjatého spoje|Diagram predpätého spoja|Preloaded joint diagram|Verspannungsschaubild|Wykres połączenia wstępnie napiętego
bez příčné síly|bez priečnej sily|no transverse force|ohne Querkraft|bez siły poprzecznej
třecí spoj (přenos třením)|trecí spoj (prenos trením)|friction joint (friction grip)|Reibschluss|połączenie cierne
lícovaný šroub (střih dříku)|lícovaná skrutka (strih drieku)|fitted bolt (shank shear)|Passschraube (Schaftabscherung)|śruba pasowana (ścinanie trzpienia)
z využití meze kluzu ν|z využitia medze klzu ν|from yield utilization ν|aus Streckgrenzenausnutzung ν|z wykorzystania granicy plastyczności ν
zadat FV ručně|zadať FV ručne|enter FV manually|FV manuell eingeben|wprowadź FV ręcznie
Těsná pera|Pery|Parallel keys|Passfedern|Wpusty pryzmatyczne
Těsná pera (ČSN 02 2562 / DIN 6885)|Pery (ČSN 02 2562 / DIN 6885)|Parallel keys (ČSN 02 2562 / DIN 6885)|Passfedern (ČSN 02 2562 / DIN 6885)|Wpusty pryzmatyczne (ČSN 02 2562 / DIN 6885)
Pero a náboj|Pero a náboj|Key and hub|Passfeder und Nabe|Wpust i piasta
Pero b × h × l|Pero b × h × l|Key b × h × l|Passfeder b × h × l|Wpust b × h × l
Pero – půdorys|Pero – pôdorys|Key – plan view|Passfeder – Draufsicht|Wpust – widok z góry
Tvar pera|Tvar pera|Key form|Passfederform|Kształt wpustu
Počet per|Počet pier|Number of keys|Anzahl der Passfedern|Liczba wpustów
Délka pera|Dĺžka pera|Key length|Passfederlänge|Długość wpustu
Délka náboje|Dĺžka náboja|Hub length|Nabenlänge|Długość piasty
Náboj / provoz|Náboj / prevádzka|Hub / service|Nabe / Betrieb|Piasta / eksploatacja
Minimální délka|Minimálna dĺžka|Minimum length|Mindestlänge|Długość minimalna
Nosná délka|Nosná dĺžka|Bearing length|Tragende Länge|Długość nośna
Tlak v náboji|Tlak v náboji|Hub pressure|Nabenpressung|Nacisk w piaście
Smyk v peru|Šmyk v pere|Key shear|Scherung der Passfeder|Ścinanie wpustu
Hloubka drážky v hřídeli|Hĺbka drážky v hriadeli|Shaft keyway depth|Wellennuttiefe|Głębokość rowka w wale
Hloubka drážky v náboji|Hĺbka drážky v náboji|Hub keyway depth|Nabennuttiefe|Głębokość rowka w piaście
Rozsah délek pera|Rozsah dĺžok pera|Key length range|Längenbereich der Passfeder|Zakres długości wpustu
Otlačení drážky náboje|Otlačenie drážky náboja|Hub keyway bearing pressure|Flächenpressung der Nabennut|Docisk rowka piasty
Střih pera|Strih pera|Key shear|Abscherung der Passfeder|Ścinanie wpustu
Řez spojem|Rez spojom|Joint section|Schnitt durch die Verbindung|Przekrój połączenia
Návrh délky|Návrh dĺžky|Length design|Längenauslegung|Dobór długości
Doporučené pero (ČSN 02 2562)|Odporúčané pero (ČSN 02 2562)|Recommended key (ČSN 02 2562)|Empfohlene Passfeder (ČSN 02 2562)|Zalecany wpust (ČSN 02 2562)
1 pero|1 pero|1 key|1 Passfeder|1 wpust
2 pera po 180° (nosnost 1,5×)|2 perá po 180° (nosnosť 1,5×)|2 keys at 180° (capacity 1.5×)|2 Passfedern um 180° (Tragfähigkeit 1,5×)|2 wpusty co 180° (nośność 1,5×)
Válcové šroubové pružiny|Valcové skrutkové pružiny|Helical springs|Zylindrische Schraubenfedern|Sprężyny śrubowe walcowe
Pružina|Pružina|Spring|Feder|Sprężyna
Typ pružiny|Typ pružiny|Spring type|Federart|Typ sprężyny
Tlačná|Tlačná|Compression|Druckfeder|Naciskowa
Tažná (s háky)|Ťažná (s hákmi)|Extension (with hooks)|Zugfeder (mit Ösen)|Naciągowa (z zaczepami)
Materiál drátu|Materiál drôtu|Wire material|Drahtwerkstoff|Materiał drutu
Průměr drátu|Priemer drôtu|Wire diameter|Drahtdurchmesser|Średnica drutu
Střední průměr pružiny|Stredný priemer pružiny|Mean coil diameter|Mittlerer Windungsdurchmesser|Średnia średnica sprężyny
Počet činných závitů|Počet činných závitov|Number of active coils|Anzahl federnder Windungen|Liczba zwojów czynnych
Volná délka|Voľná dĺžka|Free length|Ungespannte Länge|Długość swobodna
Konce|Konce|Ends|Federenden|Końce
Vnitřní délka háku|Vnútorná dĺžka háku|Inner hook length|Innere Ösenlänge|Wewnętrzna długość zaczepu
Pracovní stav|Pracovný stav|Working state|Arbeitszustand|Stan roboczy
Zadání|Zadanie|Input|Vorgabe|Zadanie
Pracovní síly F₁, F₂|Pracovné sily F₁, F₂|Working forces F₁, F₂|Arbeitskräfte F₁, F₂|Siły robocze F₁, F₂
Pracovní délky L₁, L₂|Pracovné dĺžky L₁, L₂|Working lengths L₁, L₂|Arbeitslängen L₁, L₂|Długości robocze L₁, L₂
Délka v předpjatém stavu|Dĺžka v predpätom stave|Length in preloaded state|Länge im vorgespannten Zustand|Długość w stanie wstępnie napiętym
Délka v zatíženém stavu|Dĺžka v zaťaženom stave|Length in loaded state|Länge im belasteten Zustand|Długość w stanie obciążonym
Pracovní zdvih h = f₂ − f₁|Pracovný zdvih h = f₂ − f₁|Working stroke h = f₂ − f₁|Arbeitshub h = f₂ − f₁|Skok roboczy h = f₂ − f₁
Tuhost pružiny|Tuhosť pružiny|Spring rate|Federrate|Sztywność sprężyny
Stlačení f₁|Stlačenie f₁|Deflection f₁|Federweg f₁|Ugięcie f₁
Stlačení f₂|Stlačenie f₂|Deflection f₂|Federweg f₂|Ugięcie f₂
Délka na doraz|Dĺžka na doraz|Solid length|Blocklänge|Długość zblokowania
Index pružiny|Index pružiny|Spring index|Wickelverhältnis|Wskaźnik sprężyny
Vlastní frekvence|Vlastná frekvencia|Natural frequency|Eigenfrequenz|Częstotliwość drgań własnych
Délka drátu|Dĺžka drôtu|Wire length|Drahtlänge|Długość drutu
Hmotnost pružiny|Hmotnosť pružiny|Spring mass|Federmasse|Masa sprężyny
Napětí na doraz τc (doporučení)|Napätie na doraz τc (odporúčanie)|Stress at solid length τc (recommendation)|Spannung bei Blocklänge τc (Empfehlung)|Naprężenie przy zblokowaniu τc (zalecenie)
Mezery mezi závity (L2 ≥ Lc + Sa)|Medzery medzi závitmi (L2 ≥ Lc + Sa)|Coil clearance (L2 ≥ Lc + Sa)|Windungsabstand (L2 ≥ Lc + Sa)|Luz między zwojami (L2 ≥ Lc + Sa)
Stabilita (vzpěr)|Stabilita (vzpera)|Stability (buckling)|Stabilität (Knickung)|Stateczność (wyboczenie)
Pružina ve stavech 0 – 1 – 2|Pružina v stavoch 0 – 1 – 2|Spring in states 0 – 1 – 2|Feder in Zuständen 0 – 1 – 2|Sprężyna w stanach 0 – 1 – 2
Pracovní diagram F – f|Pracovný diagram F – f|Spring characteristic F – f|Federkennlinie F – f|Charakterystyka F – f
Návrh pružiny|Návrh pružiny|Spring design|Federauslegung|Dobór sprężyny
přiložené a broušené (nt = n + 2)|priložené a brúsené (nt = n + 2)|closed and ground (nt = n + 2)|angelegt und geschliffen (nt = n + 2)|przyłożone i szlifowane (nt = n + 2)
přiložené, nebroušené|priložené, nebrúsené|closed, not ground|angelegt, ungeschliffen|przyłożone, nieszlifowane
Patentovaný drát DH (EN 10270-1)|Patentovaný drôt DH (EN 10270-1)|Patented wire DH (EN 10270-1)|Patentiert gezogener Draht DH (EN 10270-1)|Drut patentowany DH (EN 10270-1)
Patentovaný drát SH (EN 10270-1)|Patentovaný drôt SH (EN 10270-1)|Patented wire SH (EN 10270-1)|Patentiert gezogener Draht SH (EN 10270-1)|Drut patentowany SH (EN 10270-1)
Olejem kalený VDSiCr (EN 10270-2)|Olejom kalený VDSiCr (EN 10270-2)|Oil-hardened VDSiCr (EN 10270-2)|Ölschlussvergütet VDSiCr (EN 10270-2)|Hartowany w oleju VDSiCr (EN 10270-2)
Čelní ozubená kola|Čelné ozubené kolesá|Spur and helical gears|Stirnräder|Koła zębate walcowe
Ozubení|Ozubenie|Gearing|Verzahnung|Uzębienie
Řada modulů (ISO 54)|Rad modulov (ISO 54)|Module series (ISO 54)|Modulreihe (ISO 54)|Szereg modułów (ISO 54)
Řada I (přednostní)|Rad I (prednostný)|Series I (preferred)|Reihe I (bevorzugt)|Szereg I (uprzywilejowany)
Řada II|Rad II|Series II|Reihe II|Szereg II
Řada I + II|Rad I + II|Series I + II|Reihe I + II|Szereg I + II
Normálový modul|Normálový modul|Normal module|Normalmodul|Moduł normalny
Počet zubů pastorku|Počet zubov pastorka|Number of pinion teeth|Zähnezahl des Ritzels|Liczba zębów zębnika
Počet zubů kola|Počet zubov kolesa|Number of gear teeth|Zähnezahl des Rades|Liczba zębów koła
Úhel sklonu zubů|Uhol sklonu zubov|Helix angle|Schrägungswinkel|Kąt pochylenia linii zęba
Úhel záběru (normálový)|Uhol záberu (normálový)|Pressure angle (normal)|Eingriffswinkel (Normalschnitt)|Kąt przyporu (normalny)
Posunutí profilu pastorku|Posunutie profilu pastorka|Pinion profile shift|Profilverschiebung des Ritzels|Przesunięcie zarysu zębnika
Posunutí profilu kola|Posunutie profilu kolesa|Gear profile shift|Profilverschiebung des Rades|Przesunięcie zarysu koła
Šířka ozubení|Šírka ozubenia|Face width|Zahnbreite|Szerokość wieńca
Poměrná šířka b / mn|Pomerná šírka b / mn|Face width ratio b / mn|Breitenverhältnis b / mn|Względna szerokość b / mn
Součinitel vnějších dynamických sil|Súčiniteľ vonkajších dynamických síl|Application factor|Anwendungsfaktor|Współczynnik zastosowania
Stupeň přesnosti (ISO 1328)|Stupeň presnosti (ISO 1328)|Accuracy grade (ISO 1328)|Verzahnungsqualität (ISO 1328)|Klasa dokładności (ISO 1328)
Materiál pastorku|Materiál pastorka|Pinion material|Ritzelwerkstoff|Materiał zębnika
Materiál kola|Materiál kolesa|Gear material|Radwerkstoff|Materiał koła
Materiály a bezpečnost|Materiály a bezpečnosť|Materials and safety|Werkstoffe und Sicherheit|Materiały i bezpieczeństwo
Materiál a bezpečnost|Materiál a bezpečnosť|Material and safety|Werkstoff und Sicherheit|Materiał i bezpieczeństwo
Materiál a požadavky|Materiál a požiadavky|Material and requirements|Werkstoff und Anforderungen|Materiał i wymagania
Převodový poměr|Prevodový pomer|Transmission ratio|Übersetzung|Przełożenie
Osová vzdálenost|Osová vzdialenosť|Centre distance|Achsabstand|Odległość osi
Trvání záběru|Trvanie záberu|Contact ratio|Überdeckung|Wskaźnik przyporu
Ohyb paty zubu – pastorek|Ohyb päty zuba – pastorok|Tooth root bending – pinion|Zahnfußbiegung – Ritzel|Zginanie stopy zęba – zębnik
Ohyb paty zubu – kolo|Ohyb päty zuba – koleso|Tooth root bending – gear|Zahnfußbiegung – Rad|Zginanie stopy zęba – koło
Dotyk boků zubů (pitting)|Dotyk bokov zubov (pitting)|Flank contact (pitting)|Flankenpressung (Grübchen)|Nacisk boków zębów (pitting)
Návrh modulu|Návrh modulu|Module design|Modulauslegung|Dobór modułu
Řetězové převody|Reťazové prevody|Chain drives|Kettentriebe|Przekładnie łańcuchowe
Převod|Prevod|Drive|Getriebe|Przekładnia
Řetěz|Reťaz|Chain|Kette|Łańcuch
Řetěz (ISO 606 – řada B)|Reťaz (ISO 606 – rad B)|Chain (ISO 606 – series B)|Kette (ISO 606 – Reihe B)|Łańcuch (ISO 606 – seria B)
Počet zubů hnacího kola|Počet zubov hnacieho kolesa|Number of teeth – driving sprocket|Zähnezahl des Antriebsrads|Liczba zębów koła napędzającego
Počet zubů hnaného kola|Počet zubov hnaného kolesa|Number of teeth – driven sprocket|Zähnezahl des Abtriebsrads|Liczba zębów koła napędzanego
Předběžná osová vzdálenost|Predbežná osová vzdialenosť|Preliminary centre distance|Vorläufiger Achsabstand|Wstępna odległość osi
Skutečná osová vzdálenost|Skutočná osová vzdialenosť|Actual centre distance|Tatsächlicher Achsabstand|Rzeczywista odległość osi
Provozní součinitel|Prevádzkový súčiniteľ|Service factor|Betriebsfaktor|Współczynnik eksploatacyjny
Provozní součinitel (rázy)|Prevádzkový súčiniteľ (rázy)|Service factor (shocks)|Betriebsfaktor (Stöße)|Współczynnik eksploatacyjny (udary)
Počet článků (sudý)|Počet článkov (párny)|Number of links (even)|Gliederzahl (gerade)|Liczba ogniw (parzysta)
Tlak v kloubu|Tlak v kĺbe|Joint pressure|Gelenkflächenpressung|Nacisk w przegubie
Tlak v kloubu (opotřebení)|Tlak v kĺbe (opotrebenie)|Joint pressure (wear)|Gelenkpressung (Verschleiß)|Nacisk w przegubie (zużycie)
Statická bezpečnost (lom řetězu)|Statická bezpečnosť (lom reťaze)|Static safety (chain breakage)|Statische Sicherheit (Kettenbruch)|Bezpieczeństwo statyczne (zerwanie łańcucha)
Délka řetězu|Dĺžka reťaze|Chain length|Kettenlänge|Długość łańcucha
Roztečný průměr kola 1|Roztečný priemer kolesa 1|Pitch diameter of sprocket 1|Teilkreisdurchmesser Rad 1|Średnica podziałowa koła 1
Roztečný průměr kola 2|Roztečný priemer kolesa 2|Pitch diameter of sprocket 2|Teilkreisdurchmesser Rad 2|Średnica podziałowa koła 2
Roztečné průměry|Roztečné priemery|Pitch diameters|Teilkreisdurchmesser|Średnice podziałowe
Úhel opásání|Uhol opásania|Wrap angle|Umschlingungswinkel|Kąt opasania
Úhel opásání (≥ 120°)|Uhol opásania (≥ 120°)|Wrap angle (≥ 120°)|Umschlingungswinkel (≥ 120°)|Kąt opasania (≥ 120°)
Návrh řetězu|Návrh reťaze|Chain selection|Kettenauswahl|Dobór łańcucha
Klínové a ozubené řemeny|Klinové a ozubené remene|V-belts and timing belts|Keil- und Zahnriemen|Pasy klinowe i zębate
Klínový řemen|Klinový remeň|V-belt|Keilriemen|Pas klinowy
Ozubený řemen|Ozubený remeň|Timing belt|Zahnriemen|Pas zębaty
Řemen a řemenice|Remeň a remenice|Belt and pulleys|Riemen und Scheiben|Pas i koła pasowe
Profil řemenu|Profil remeňa|Belt section|Riemenprofil|Profil pasa
Profil ozubeného řemenu|Profil ozubeného remeňa|Timing belt profile|Zahnriemenprofil|Profil pasa zębatego
Výpočtový průměr malé řemenice|Výpočtový priemer malej remenice|Datum diameter of small pulley|Richtdurchmesser der kleinen Scheibe|Średnica obliczeniowa małego koła
Výpočtový průměr velké řemenice|Výpočtový priemer veľkej remenice|Datum diameter of large pulley|Richtdurchmesser der großen Scheibe|Średnica obliczeniowa dużego koła
Počet řemenů|Počet remeňov|Number of belts|Anzahl der Riemen|Liczba pasów
Účinný součinitel tření|Účinný súčiniteľ trenia|Effective coefficient of friction|Wirksame Reibungszahl|Zastępczy współczynnik tarcia
Počet zubů malé řemenice|Počet zubov malej remenice|Teeth on small pulley|Zähnezahl der kleinen Scheibe|Liczba zębów małego koła
Počet zubů velké řemenice|Počet zubov veľkej remenice|Teeth on large pulley|Zähnezahl der großen Scheibe|Liczba zębów dużego koła
Počet zubů řemenu|Počet zubov remeňa|Number of belt teeth|Zähnezahl des Riemens|Liczba zębów pasa
Poměr sil F2 / Ft (odlehčená větev)|Pomer síl F2 / Ft (odľahčená vetva)|Force ratio F2 / Ft (slack side)|Kraftverhältnis F2 / Ft (Leertrum)|Stosunek sił F2 / Ft (cięgno bierne)
Provoz|Prevádzka|Operation|Betrieb|Eksploatacja
Normalizovaná délka|Normalizovaná dĺžka|Standard length|Normlänge|Długość znormalizowana
Teoretická délka|Teoretická dĺžka|Theoretical length|Theoretische Länge|Długość teoretyczna
Roztečná délka|Roztečná dĺžka|Pitch length|Wirklänge|Długość podziałowa
Tažná větev|Ťažná vetva|Tight side|Lasttrum|Cięgno czynne
Tažná větev (1 řemen)|Ťažná vetva (1 remeň)|Tight side (1 belt)|Lasttrum (1 Riemen)|Cięgno czynne (1 pas)
Odlehčená větev|Odľahčená vetva|Slack side|Leertrum|Cięgno bierne
Odlehčená větev (1 řemen)|Odľahčená vetva (1 remeň)|Slack side (1 belt)|Leertrum (1 Riemen)|Cięgno bierne (1 pas)
Zuby v záběru|Zuby v zábere|Teeth in mesh|Zähne im Eingriff|Zęby w przyporze
Zuby v záběru (ze ≥ 6)|Zuby v zábere (ze ≥ 6)|Teeth in mesh (ze ≥ 6)|Zähne im Eingriff (ze ≥ 6)|Zęby w przyporze (ze ≥ 6)
Min. počet zubů řemenice|Min. počet zubov remenice|Min. number of pulley teeth|Min. Zähnezahl der Scheibe|Min. liczba zębów koła
Min. průměr řemenice|Min. priemer remenice|Min. pulley diameter|Min. Scheibendurchmesser|Min. średnica koła
Valivá ložiska a hřídele|Valivé ložiská a hriadele|Rolling bearings and shafts|Wälzlager und Wellen|Łożyska toczne i wały
Trvanlivost ložiska|Trvanlivosť ložiska|Bearing life|Lagerlebensdauer|Trwałość łożyska
Návrh hřídele na krut|Návrh hriadeľa na krut|Shaft design for torsion|Wellenauslegung auf Torsion|Dobór wału na skręcanie
Ložisko|Ložisko|Bearing|Lager|Łożysko
Ložisko a zatížení|Ložisko a zaťaženie|Bearing and load|Lager und Belastung|Łożysko i obciążenie
Typ ložiska|Typ ložiska|Bearing type|Lagerart|Typ łożyska
Kuličkové (p = 3)|Guľkové (p = 3)|Ball bearing (p = 3)|Kugellager (p = 3)|Kulkowe (p = 3)
Válečkové / kuželíkové (p = 10/3)|Valčekové / kužeľkové (p = 10/3)|Roller / tapered roller (p = 10/3)|Rollen- / Kegelrollenlager (p = 10/3)|Walcowe / stożkowe (p = 10/3)
Dynamická únosnost|Dynamická únosnosť|Dynamic load rating|Dynamische Tragzahl|Nośność dynamiczna
Statická únosnost|Statická únosnosť|Static load rating|Statische Tragzahl|Nośność statyczna
Radiální součinitel|Radiálny súčiniteľ|Radial factor|Radialfaktor|Współczynnik promieniowy
Axiální součinitel|Axiálny súčiniteľ|Axial factor|Axialfaktor|Współczynnik osiowy
Spolehlivost|Spoľahlivosť|Reliability|Zuverlässigkeit|Niezawodność
Požadovaná trvanlivost|Požadovaná trvanlivosť|Required life|Geforderte Lebensdauer|Wymagana trwałość
Trvanlivost v hodinách|Trvanlivosť v hodinách|Life in hours|Lebensdauer in Stunden|Trwałość w godzinach
Základní trvanlivost|Základná trvanlivosť|Basic rating life|Nominelle Lebensdauer|Trwałość nominalna
Potřebná únosnost|Potrebná únosnosť|Required load rating|Erforderliche Tragzahl|Wymagana nośność
Poměr C / P|Pomer C / P|Ratio C / P|Verhältnis C / P|Stosunek C / P
Exponent trvanlivosti|Exponent trvanlivosti|Life exponent|Lebensdauerexponent|Wykładnik trwałości
Součinitel spolehlivosti|Súčiniteľ spoľahlivosti|Reliability factor|Zuverlässigkeitsbeiwert|Współczynnik niezawodności
Trvanlivost (Lh ≥ Lh,req)|Trvanlivosť (Lh ≥ Lh,req)|Life (Lh ≥ Lh,req)|Lebensdauer (Lh ≥ Lh,req)|Trwałość (Lh ≥ Lh,req)
Únosnost (C ≥ Creq)|Únosnosť (C ≥ Creq)|Load rating (C ≥ Creq)|Tragzahl (C ≥ Creq)|Nośność (C ≥ Creq)
Statická bezpečnost s0 ≥ 1|Statická bezpečnosť s0 ≥ 1|Static safety s0 ≥ 1|Statische Kennzahl s0 ≥ 1|Bezpieczeństwo statyczne s0 ≥ 1
Trvanlivost v závislosti na zatížení|Trvanlivosť v závislosti od zaťaženia|Life versus load|Lebensdauer in Abhängigkeit von der Last|Trwałość w funkcji obciążenia
Kuličkové radiální – X, Y automaticky (ISO 281)|Guľkové radiálne – X, Y automaticky (ISO 281)|Radial ball bearing – X, Y automatic (ISO 281)|Radial-Kugellager – X, Y automatisch (ISO 281)|Kulkowe poprzeczne – X, Y automatycznie (ISO 281)
Zadat součinitele X, Y|Zadať súčinitele X, Y|Enter factors X, Y|Faktoren X, Y eingeben|Wprowadź współczynniki X, Y
Zadat P přímo|Zadať P priamo|Enter P directly|P direkt eingeben|Wprowadź P bezpośrednio
Materiál hřídele|Materiál hriadeľa|Shaft material|Wellenwerkstoff|Materiał wału
Průměr z pevnosti|Priemer z pevnosti|Diameter from strength|Durchmesser aus Festigkeit|Średnica z warunku wytrzymałości
Průměr z tuhosti|Priemer z tuhosti|Diameter from stiffness|Durchmesser aus Steifigkeit|Średnica z warunku sztywności
Nejbližší vrtání ložiska|Najbližšie vŕtanie ložiska|Nearest bearing bore|Nächste Lagerbohrung|Najbliższa średnica otworu łożyska
Tolerance a uložení ISO 286|Tolerancie a uloženia ISO 286|ISO 286 tolerances and fits|Toleranzen und Passungen ISO 286|Tolerancje i pasowania ISO 286
Jmenovitý rozměr|Menovitý rozmer|Nominal size|Nennmaß|Wymiar nominalny
Jmenovitý rozměr a uložení|Menovitý rozmer a uloženie|Nominal size and fit|Nennmaß und Passung|Wymiar nominalny i pasowanie
Uložení|Uloženie|Fit|Passung|Pasowanie
Typ uložení|Typ uloženia|Fit type|Passungsart|Rodzaj pasowania
Stupeň přesnosti díry H|Stupeň presnosti diery H|Hole tolerance grade H|Toleranzgrad der Bohrung H|Klasa tolerancji otworu H
Poloha pole hřídele|Poloha poľa hriadeľa|Shaft tolerance position|Toleranzfeldlage der Welle|Położenie pola tolerancji wałka
Stupeň přesnosti hřídele|Stupeň presnosti hriadeľa|Shaft tolerance grade|Toleranzgrad der Welle|Klasa tolerancji wałka
Vlastní kombinace…|Vlastná kombinácia…|Custom combination…|Eigene Kombination…|Własna kombinacja…
Maximální vůle|Maximálna vôľa|Maximum clearance|Höchstspiel|Luz maksymalny
Minimální vůle|Minimálna vôľa|Minimum clearance|Mindestspiel|Luz minimalny
Maximální přesah|Maximálny presah|Maximum interference|Höchstübermaß|Wcisk maksymalny
Minimální přesah|Minimálny presah|Minimum interference|Mindestübermaß|Wcisk minimalny
Horní úchylka díry|Horná úchylka diery|Upper deviation of hole|Oberes Abmaß der Bohrung|Odchyłka górna otworu
Dolní úchylka díry|Dolná úchylka diery|Lower deviation of hole|Unteres Abmaß der Bohrung|Odchyłka dolna otworu
Horní úchylka hřídele|Horná úchylka hriadeľa|Upper deviation of shaft|Oberes Abmaß der Welle|Odchyłka górna wałka
Dolní úchylka hřídele|Dolná úchylka hriadeľa|Lower deviation of shaft|Unteres Abmaß der Welle|Odchyłka dolna wałka
Největší rozměr díry|Najväčší rozmer diery|Maximum hole size|Höchstmaß der Bohrung|Wymiar górny otworu
Nejmenší rozměr díry|Najmenší rozmer diery|Minimum hole size|Mindestmaß der Bohrung|Wymiar dolny otworu
Největší rozměr hřídele|Najväčší rozmer hriadeľa|Maximum shaft size|Höchstmaß der Welle|Wymiar górny wałka
Nejmenší rozměr hřídele|Najmenší rozmer hriadeľa|Minimum shaft size|Mindestmaß der Welle|Wymiar dolny wałka
Tolerance díry IT7|Tolerancia diery IT7|Hole tolerance IT7|Bohrungstoleranz IT7|Tolerancja otworu IT7
Tolerance hřídele IT6|Tolerancia hriadeľa IT6|Shaft tolerance IT6|Wellentoleranz IT6|Tolerancja wałka IT6
Tolerance uložení|Tolerancia uloženia|Fit tolerance|Passtoleranz|Tolerancja pasowania
S vůlí|S vôľou|Clearance fit|Spielpassung|Pasowanie luźne
Přechodné|Prechodné|Transition fit|Übergangspassung|Pasowanie mieszane
S přesahem|S presahom|Interference fit|Übermaßpassung|Pasowanie ciasne
Převodníky a rychlé pomůcky|Prevodníky a rýchle pomôcky|Converters and quick tools|Umrechner und Schnellhilfen|Przeliczniki i szybkie narzędzia
Vypočítat|Vypočítať|Calculate|Berechnen|Oblicz
Účinnost převodu (pro výstup)|Účinnosť prevodu (pre výstup)|Drive efficiency (for output)|Getriebewirkungsgrad (für Abtrieb)|Sprawność przekładni (dla wyjścia)
Převodový poměr (pro výstup)|Prevodový pomer (pre výstup)|Transmission ratio (for output)|Übersetzung (für Abtrieb)|Przełożenie (dla wyjścia)
Převod tlaku / napětí|Prevod tlaku / napätia|Pressure / stress conversion|Umrechnung Druck / Spannung|Przeliczanie ciśnienia / naprężenia
Převod tvrdosti (oceli)|Prevod tvrdosti (ocele)|Hardness conversion (steels)|Härteumrechnung (Stähle)|Przeliczanie twardości (stale)
Převod tvrdosti (ISO 18265)|Prevod tvrdosti (ISO 18265)|Hardness conversion (ISO 18265)|Härteumrechnung (ISO 18265)|Przeliczanie twardości (ISO 18265)
Zadaná stupnice|Zadaná stupnica|Input scale|Eingabeskala|Skala wejściowa
Tvrdost|Tvrdosť|Hardness|Härte|Twardość
Vztah pevnosti Rm a tvrdosti HV|Vzťah pevnosti Rm a tvrdosti HV|Relation of strength Rm and hardness HV|Zusammenhang Festigkeit Rm und Härte HV|Zależność wytrzymałości Rm od twardości HV
Přehled vestavěných tabulek|Prehľad vstavaných tabuliek|Built-in tables overview|Übersicht der Tabellen|Przegląd wbudowanych tabel
Tabulka|Tabuľka|Table|Tabelle|Tabela
Řada profilů|Rad profilov|Section series|Profilreihe|Szereg profili
Metrické závity ISO (hrubé)|Metrické závity ISO (hrubé)|ISO metric threads (coarse)|Metrische ISO-Gewinde (Regel)|Gwinty metryczne ISO (zwykłe)
Pevnostní třídy šroubů (ISO 898-1)|Pevnostné triedy skrutiek (ISO 898-1)|Bolt property classes (ISO 898-1)|Festigkeitsklassen von Schrauben (ISO 898-1)|Klasy właściwości śrub (ISO 898-1)
Moduly ozubení (ISO 54)|Moduly ozubenia (ISO 54)|Gear modules (ISO 54)|Zahnradmoduln (ISO 54)|Moduły kół zębatych (ISO 54)
Válečkové řetězy (ISO 606 / DIN 8187)|Valčekové reťaze (ISO 606 / DIN 8187)|Roller chains (ISO 606 / DIN 8187)|Rollenketten (ISO 606 / DIN 8187)|Łańcuchy rolkowe (ISO 606 / DIN 8187)
Válcované profily IPE, HEB, UPE|Valcované profily IPE, HEB, UPE|Rolled sections IPE, HEB, UPE|Walzprofile IPE, HEB, UPE|Profile walcowane IPE, HEB, UPE
Základní tolerance IT5 – IT11 (ISO 286-1)|Základné tolerancie IT5 – IT11 (ISO 286-1)|Standard tolerances IT5 – IT11 (ISO 286-1)|Grundtoleranzen IT5 – IT11 (ISO 286-1)|Tolerancje normalne IT5 – IT11 (ISO 286-1)
Uložení ISO 286 (pro zvolený rozměr)|Uloženia ISO 286 (pre zvolený rozmer)|ISO 286 fits (for selected size)|Passungen ISO 286 (für gewähltes Maß)|Pasowania ISO 286 (dla wybranego wymiaru)
Materiály (ČSN / EN)|Materiály (ČSN / EN)|Materials (ČSN / EN)|Werkstoffe (ČSN / EN)|Materiały (ČSN / EN)
z tabulky materiálu|z tabuľky materiálu|from material table|aus Werkstofftabelle|z tabeli materiałów
zadat ručně|zadať ručne|enter manually|manuell eingeben|wprowadź ręcznie
Zadat ručně|Zadať ručne|Enter manually|Manuell eingeben|Wprowadź ręcznie
Mezivýsledky|Medzivýsledky|Intermediate results|Zwischenergebnisse|Wyniki pośrednie
Navrženo z tabulky|Navrhnuté z tabuľky|Selected from table|Aus Tabelle gewählt|Dobrane z tabeli
Tah kruhového prutu|Ťah kruhového prúta|Tension of round bar|Zug eines Rundstabs|Rozciąganie pręta okrągłego
Prostý nosník z IPE – návrh|Prostý nosník z IPE – návrh|Simply supported IPE beam – design|Einfeldträger aus IPE – Auslegung|Belka swobodnie podparta z IPE – dobór
Osová síla|Osová sila|Axial force|Axialkraft|Siła osiowa
Průměr prutu|Priemer prúta|Bar diameter|Stabdurchmesser|Średnica pręta
Průřez a materiál|Prierez a materiál|Cross-section and material|Querschnitt und Werkstoff|Przekrój i materiał
Spojité zatížení|Spojité zaťaženie|Uniform load|Streckenlast|Obciążenie ciągłe
Rozpětí|Rozpätie|Span|Stützweite|Rozpiętość
Profil|Profil|Section|Profil|Profil
Dovolený průhyb L/…|Dovolený priehyb L/…|Allowable deflection L/…|Zulässige Durchbiegung L/…|Dopuszczalne ugięcie L/…
Dovolený průhyb|Dovolený priehyb|Allowable deflection|Zulässige Durchbiegung|Dopuszczalne ugięcie
Průhyb uprostřed|Priehyb uprostred|Mid-span deflection|Durchbiegung in Feldmitte|Ugięcie w środku rozpiętości
Průhyb|Priehyb|Deflection|Durchbiegung|Ugięcie
Pevnost v tahu (k ≥ k_min)|Pevnosť v ťahu (k ≥ k_min)|Tensile strength (k ≥ k_min)|Zugfestigkeit (k ≥ k_min)|Wytrzymałość na rozciąganie (k ≥ k_min)
bez kontroly ohybu (lícované, krátké)|bez kontroly ohybu (lícované, krátke)|no bending check (fitted, short)|ohne Biegenachweis (Passung, kurz)|bez sprawdzenia zginania (pasowany, krótki)
pevně ve vidlici – Mo = F·t₁/8|pevne vo vidlici – Mo = F·t₁/8|fixed in fork – Mo = F·t₁/8|fest in der Gabel – Mo = F·t₁/8|osadzony ciasno w widełkach – Mo = F·t₁/8
volně v oku i vidlici – Mo = F(t₁+2t₂)/8|voľne v oku aj vidlici – Mo = F(t₁+2t₂)/8|loose in eye and fork – Mo = F(t₁+2t₂)/8|lose in Auge und Gabel – Mo = F(t₁+2t₂)/8|luźno w uchu i widełkach – Mo = F(t₁+2t₂)/8
Tresca (τmax) – σ² + 4τ²|Tresca (τmax) – σ² + 4τ²|Tresca (τmax) – σ² + 4τ²|Tresca (τmax) – σ² + 4τ²|Tresca (τmax) – σ² + 4τ²
Ocelový náboj – klidné zatížení (p_D = 120 MPa)|Oceľový náboj – pokojné zaťaženie (p_D = 120 MPa)|Steel hub – steady load (p_D = 120 MPa)|Stahlnabe – ruhende Last (p_D = 120 MPa)|Piasta stalowa – obciążenie spokojne (p_D = 120 MPa)
Ocelový náboj – mírné rázy (90 MPa)|Oceľový náboj – mierne rázy (90 MPa)|Steel hub – light shocks (90 MPa)|Stahlnabe – leichte Stöße (90 MPa)|Piasta stalowa – lekkie udary (90 MPa)
Ocelový náboj – silné rázy (60 MPa)|Oceľový náboj – silné rázy (60 MPa)|Steel hub – heavy shocks (60 MPa)|Stahlnabe – starke Stöße (60 MPa)|Piasta stalowa – silne udary (60 MPa)
Litinový náboj – klidné zatížení (70 MPa)|Liatinový náboj – pokojné zaťaženie (70 MPa)|Cast iron hub – steady load (70 MPa)|Graugussnabe – ruhende Last (70 MPa)|Piasta żeliwna – obciążenie spokojne (70 MPa)
Litinový náboj – rázy (50 MPa)|Liatinový náboj – rázy (50 MPa)|Cast iron hub – shocks (50 MPa)|Graugussnabe – Stöße (50 MPa)|Piasta żeliwna – udary (50 MPa)
Hliníkový náboj (40 MPa)|Hliníkový náboj (40 MPa)|Aluminium hub (40 MPa)|Aluminiumnabe (40 MPa)|Piasta aluminiowa (40 MPa)
Ocel / ocel – suché (0,15)|Oceľ / oceľ – suché (0,15)|Steel / steel – dry (0.15)|Stahl / Stahl – trocken (0,15)|Stal / stal – na sucho (0,15)
Ocel / ocel – mazané (0,10)|Oceľ / oceľ – mazané (0,10)|Steel / steel – lubricated (0.10)|Stahl / Stahl – geschmiert (0,10)|Stal / stal – smarowane (0,10)
Ocel / litina – suché (0,18)|Oceľ / liatina – suché (0,18)|Steel / cast iron – dry (0.18)|Stahl / Grauguss – trocken (0,18)|Stal / żeliwo – na sucho (0,18)
Ocel / bronz – suché (0,16)|Oceľ / bronz – suché (0,16)|Steel / bronze – dry (0.16)|Stahl / Bronze – trocken (0,16)|Stal / brąz – na sucho (0,16)
Ocel / PTFE (0,05)|Oceľ / PTFE (0,05)|Steel / PTFE (0.05)|Stahl / PTFE (0,05)|Stal / PTFE (0,05)
Ocel / dřevo (0,40)|Oceľ / drevo (0,40)|Steel / wood (0.40)|Stahl / Holz (0,40)|Stal / drewno (0,40)
Dřevo / dřevo (0,35)|Drevo / drevo (0,35)|Wood / wood (0.35)|Holz / Holz (0,35)|Drewno / drewno (0,35)
Pryž / beton – suché (0,60)|Guma / betón – suché (0,60)|Rubber / concrete – dry (0.60)|Gummi / Beton – trocken (0,60)|Guma / beton – na sucho (0,60)
Ocel / led (0,03)|Oceľ / ľad (0,03)|Steel / ice (0.03)|Stahl / Eis (0,03)|Stal / lód (0,03)
ν = 0,5 – oba konce vedené rovnoběžně|ν = 0,5 – oba konce vedené rovnobežne|ν = 0.5 – both ends guided parallel|ν = 0,5 – beide Enden parallel geführt|ν = 0,5 – oba końce prowadzone równolegle
ν = 0,7 – jeden vedený, druhý kloubový|ν = 0,7 – jeden vedený, druhý kĺbový|ν = 0.7 – one guided, one pivoted|ν = 0,7 – ein Ende geführt, eines gelenkig|ν = 0,7 – jeden prowadzony, drugi przegubowy
ν = 1 – oba konce kloubové|ν = 1 – oba konce kĺbové|ν = 1 – both ends pivoted|ν = 1 – beide Enden gelenkig|ν = 1 – oba końce przegubowe
ν = 2 – jeden konec volný|ν = 2 – jeden koniec voľný|ν = 2 – one end free|ν = 2 – ein Ende frei|ν = 2 – jeden koniec swobodny
Nerez X10CrNi18-8 / 1.4310 (EN 10270-3)|Nehrdzavejúca X10CrNi18-8 / 1.4310 (EN 10270-3)|Stainless X10CrNi18-8 / 1.4310 (EN 10270-3)|Nichtrostend X10CrNi18-8 / 1.4310 (EN 10270-3)|Nierdzewna X10CrNi18-8 / 1.4310 (EN 10270-3)
atm (fyzikální atmosféra)|atm (fyzikálna atmosféra)|atm (standard atmosphere)|atm (physikalische Atmosphäre)|atm (atmosfera fizyczna)
at = kp/cm² (technická atm.)|at = kp/cm² (technická atm.)|at = kgf/cm² (technical atm.)|at = kp/cm² (technische Atm.)|at = kG/cm² (atmosfera techniczna)
Úhel síly F1 od osy +x|Uhol sily F1 od osi +x|Angle of force F1 from +x axis|Winkel der Kraft F1 von +x|Kąt siły F1 od osi +x
Úhel síly F2 od osy +x|Uhol sily F2 od osi +x|Angle of force F2 from +x axis|Winkel der Kraft F2 von +x|Kąt siły F2 od osi +x
Úhel síly F3 od osy +x|Uhol sily F3 od osi +x|Angle of force F3 from +x axis|Winkel der Kraft F3 von +x|Kąt siły F3 od osi +x
Úhel síly F4 od osy +x|Uhol sily F4 od osi +x|Angle of force F4 from +x axis|Winkel der Kraft F4 von +x|Kąt siły F4 od osi +x
Úhel síly F5 od osy +x|Uhol sily F5 od osi +x|Angle of force F5 from +x axis|Winkel der Kraft F5 von +x|Kąt siły F5 od osi +x
lehké rázy|ľahké rázy|light shocks|leichte Stöße|lekkie udary
střední rázy|stredné rázy|moderate shocks|mittlere Stöße|średnie udary
silné rázy|silné rázy|heavy shocks|starke Stöße|silne udary
mírné rázy|mierne rázy|light shocks|mäßige Stöße|umiarkowane udary
rovnoměrný chod|rovnomerný chod|uniform operation|gleichmäßiger Betrieb|praca równomierna
klidný chod|pokojný chod|smooth operation|ruhiger Betrieb|praca spokojna
lehký provoz|ľahká prevádzka|light duty|leichter Betrieb|praca lekka
střední provoz|stredná prevádzka|medium duty|mittlerer Betrieb|praca średnia
těžký provoz|ťažká prevádzka|heavy duty|schwerer Betrieb|praca ciężka
velmi těžký provoz|veľmi ťažká prevádzka|very heavy duty|sehr schwerer Betrieb|praca bardzo ciężka
elektromotor, ventilátor|elektromotor, ventilátor|electric motor, fan|Elektromotor, Lüfter|silnik elektryczny, wentylator
převodovky|prevodovky|gearboxes|Getriebe|przekładnie
dopravníky, obráběcí stroje|dopravníky, obrábacie stroje|conveyors, machine tools|Förderer, Werkzeugmaschinen|przenośniki, obrabiarki
pístové stroje|piestové stroje|piston machines|Kolbenmaschinen|maszyny tłokowe
drtiče, lisy|drviče, lisy|crushers, presses|Brecher, Pressen|kruszarki, prasy
MoS₂ pasta, kluzný lak|MoS₂ pasta, klzný lak|MoS₂ paste, bonded coating|MoS₂-Paste, Gleitlack|pasta MoS₂, lakier ślizgowy
mazáno olejem|mazané olejom|oiled|geölt|smarowane olejem
lehce naolejováno|ľahko naolejované|lightly oiled|leicht geölt|lekko naoliwione
běžný stav|bežný stav|usual condition|üblicher Zustand|stan typowy
zinkováno, suché|zinkované, suché|zinc plated, dry|verzinkt, trocken|ocynkowane, suche
fosfátováno, suché|fosfátované, suché|phosphated, dry|phosphatiert, trocken|fosforanowane, suche
suché, nečisté|suché, nečisté|dry, unclean|trocken, verschmutzt|suche, zanieczyszczone
jednostřižný spoj|jednostrižný spoj|single shear joint|einschnittige Verbindung|połączenie jednocięte
dvojstřižný spoj|dvojstrižný spoj|double shear joint|zweischnittige Verbindung|połączenie dwucięte
nepřesná|nepresná|low accuracy|ungenau|niedokładna
frézovaná|frézovaná|hobbed|gefräst|frezowana
hrubší|hrubšia|coarse|grob|zgrubna
broušená, velmi přesná|brúsená, veľmi presná|ground, very accurate|geschliffen, sehr genau|szlifowana, bardzo dokładna
broušená / ševingovaná|brúsená / ševingovaná|ground / shaved|geschliffen / geschabt|szlifowana / wiórkowana
přesně frézovaná|presne frézovaná|precision hobbed|genau gefräst|dokładnie frezowana
běžné převodovky|bežné prevodovky|standard gearboxes|übliche Getriebe|typowe przekładnie
zaoblené konce|zaoblené konce|rounded ends|rundstirnig|zaokrąglone końce
rovné konce|rovné konce|square ends|geradstirnig|końce proste
FV = χ · F (+ požadavek tření)|FV = χ · F (+ požiadavka trenia)|FV = χ · F (+ friction requirement)|FV = χ · F (+ Reibungsanforderung)|FV = χ · F (+ wymaganie tarcia)
HMH (von Mises) – σ² + 3τ²|HMH (von Mises) – σ² + 3τ²|von Mises – σ² + 3τ²|GEH (von Mises) – σ² + 3τ²|HMH (von Mises) – σ² + 3τ²
Teoretický úvod|Teoretický úvod|Theoretical background|Theoretische Grundlagen|Wprowadzenie teoretyczne
`;
  const dict = {};
  RAW.trim().split('\n').forEach((line) => {
    const p = line.split('|');
    if (p.length === 5) dict[p[0].trim()] = { sk: p[1].trim(), en: p[2].trim(), de: p[3].trim(), pl: p[4].trim() };
  });
  SK.i18n.add(dict);
})();
