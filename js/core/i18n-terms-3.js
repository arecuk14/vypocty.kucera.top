/* ==========================================================================
   Strojařské výpočty – SLOVNÍK (3. část): spoje, nádoby, Hertz, únava, kritické otáčky, teplota
   Formát řádku:  čeština | slovenčina | english | deutsch | polski
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const RAW = `
Skupina šroubů – excentrické zatížení|Skupina skrutiek – excentrické zaťaženie|Bolt group – eccentric loading|Schraubengruppe – exzentrische Belastung|Grupa śrub – obciążenie mimośrodowe
Rozmístění šroubů|Rozmiestnenie skrutiek|Bolt layout|Schraubenanordnung|Rozmieszczenie śrub
Rastr|Raster|Grid|Raster|Siatka
Počet šroubů ve vodorovné řadě|Počet skrutiek vo vodorovnom rade|Bolts per horizontal row|Schrauben je waagerechter Reihe|Liczba śrub w rzędzie poziomym
Počet šroubů ve svislé řadě|Počet skrutiek vo zvislom rade|Bolts per vertical row|Schrauben je senkrechter Reihe|Liczba śrub w rzędzie pionowym
Rozteč vodorovně|Rozstup vodorovne|Horizontal pitch|Teilung waagerecht|Rozstaw poziomy
Rozteč svisle|Rozstup zvisle|Vertical pitch|Teilung senkrecht|Rozstaw pionowy
Počet šroubů|Počet skrutiek|Number of bolts|Anzahl der Schrauben|Liczba śrub
Poloměr roztečné kružnice|Polomer roztečnej kružnice|Pitch circle radius|Lochkreisradius|Promień okręgu podziałowego
Šrouby|Skrutky|Bolts|Schrauben|Śruby
Střižná rovina prochází|Strižná rovina prechádza|Shear plane passes through|Scherfuge liegt im|Płaszczyzna ścinania przechodzi przez
Počet střižných rovin|Počet strižných rovín|Number of shear planes|Anzahl der Scherfugen|Liczba płaszczyzn ścinania
Dílčí součinitel|Čiastkový súčiniteľ|Partial factor|Teilsicherheitsbeiwert|Współczynnik częściowy
Návrhové zatížení|Návrhové zaťaženie|Design load|Bemessungslast|Obciążenie obliczeniowe
Síla v rovině – vodorovná|Sila v rovine – vodorovná|In-plane force – horizontal|Kraft in der Ebene – waagerecht|Siła w płaszczyźnie – pozioma
Síla v rovině – svislá|Sila v rovine – zvislá|In-plane force – vertical|Kraft in der Ebene – senkrecht|Siła w płaszczyźnie – pionowa
Excentricita síly od těžiště skupiny (vodorovně)|Excentricita sily od ťažiska skupiny (vodorovne)|Force eccentricity from group centroid (horizontal)|Exzentrizität der Kraft zum Gruppenschwerpunkt (waagerecht)|Mimośród siły od środka grupy (poziomo)
Osová (tahová) síla kolmo k rovině|Osová (ťahová) sila kolmo na rovinu|Axial (tensile) force normal to plane|Axiale Zugkraft senkrecht zur Ebene|Siła osiowa (rozciągająca) prostopadła do płaszczyzny
Ohybový moment mimo rovinu (okolo vodorovné osy)|Ohybový moment mimo rovinu (okolo vodorovnej osi)|Out-of-plane bending moment (about horizontal axis)|Biegemoment aus der Ebene (um waagerechte Achse)|Moment zginający poza płaszczyzną (wokół osi poziomej)
Max. smyková síla na šroub|Max. šmyková sila na skrutku|Max. shear force per bolt|Max. Querkraft je Schraube|Maks. siła ścinająca na śrubę
Max. tahová síla na šroub|Max. ťahová sila na skrutku|Max. tensile force per bolt|Max. Zugkraft je Schraube|Maks. siła rozciągająca na śrubę
Únosnost ve střihu|Únosnosť v strihu|Shear resistance|Abschertragfähigkeit|Nośność na ścinanie
Interakce střih + tah|Interakcia strih + ťah|Shear + tension interaction|Interaktion Abscheren + Zug|Interakcja ścinanie + rozciąganie
Krouticí moment skupiny|Krútiaci moment skupiny|Group torsional moment|Torsionsmoment der Gruppe|Moment skręcający grupy
Střih šroubu Fv,Ed ≤ Fv,Rd|Strih skrutky Fv,Ed ≤ Fv,Rd|Bolt shear Fv,Ed ≤ Fv,Rd|Abscheren der Schraube Fv,Ed ≤ Fv,Rd|Ścinanie śruby Fv,Ed ≤ Fv,Rd
Krut skupiny od excentrické síly|Krut skupiny od excentrickej sily|Group torsion from eccentric force|Gruppentorsion aus exzentrischer Kraft|Skręcanie grupy od siły mimośrodowej
Tah od momentu mimo rovinu (otáčení kolem spodní řady)|Ťah od momentu mimo rovinu (otáčanie okolo spodného radu)|Tension from out-of-plane moment (rotation about bottom row)|Zug aus Moment aus der Ebene (Drehung um untere Reihe)|Rozciąganie od momentu poza płaszczyzną (obrót wokół dolnego rzędu)
Únosnost šroubu ve střihu (EN 1993-1-8, tab. 3.4)|Únosnosť skrutky v strihu (EN 1993-1-8, tab. 3.4)|Bolt shear resistance (EN 1993-1-8, table 3.4)|Abschertragfähigkeit der Schraube (EN 1993-1-8, Tab. 3.4)|Nośność śruby na ścinanie (EN 1993-1-8, tab. 3.4)
Únosnost šroubu v tahu|Únosnosť skrutky v ťahu|Bolt tension resistance|Zugtragfähigkeit der Schraube|Nośność śruby na rozciąganie
Pohybové šrouby|Pohybové skrutky|Power screws|Bewegungsschrauben|Śruby pociągowe
Profil závitu|Profil závitu|Thread profile|Gewindeprofil|Profil gwintu
Počet chodů|Počet chodov|Number of starts|Gangzahl|Liczba zwojów
Součinitel tření v závitu|Súčiniteľ trenia v závite|Thread friction coefficient|Gewindereibungszahl|Współczynnik tarcia w gwincie
Zatížení a uložení|Zaťaženie a uloženie|Load and support|Belastung und Lagerung|Obciążenie i podparcie
Tření v opěrné ploše (0 = valivé ložisko)|Trenie v opornej ploche (0 = valivé ložisko)|Collar friction (0 = rolling bearing)|Reibung an der Auflage (0 = Wälzlager)|Tarcie na powierzchni oporowej (0 = łożysko toczne)
Střední průměr opěrné plochy|Stredný priemer opornej plochy|Mean collar diameter|Mittlerer Auflagedurchmesser|Średnia średnica powierzchni oporowej
Dovolený tlak v závitu|Dovolený tlak v závite|Permissible thread pressure|Zulässige Gewindepressung|Dopuszczalny nacisk w gwincie
Uložení vřetena|Uloženie vretena|Spindle end support|Lagerung der Spindel|Podparcie wrzeciona
Materiál vřetena|Materiál vretena|Spindle material|Spindelwerkstoff|Materiał wrzeciona
Moment při zvedání (celkový)|Moment pri zdvíhaní (celkový)|Raising torque (total)|Hubmoment (gesamt)|Moment przy podnoszeniu (całkowity)
Moment při spouštění (celkový)|Moment pri spúšťaní (celkový)|Lowering torque (total)|Senkmoment (gesamt)|Moment przy opuszczaniu (całkowity)
Celková účinnost vč. opěrné plochy|Celková účinnosť vr. opornej plochy|Overall efficiency incl. collar|Gesamtwirkungsgrad inkl. Auflage|Sprawność całkowita z powierzchnią oporową
Účinnost při zpětném chodu|Účinnosť pri spätnom chode|Back-driving efficiency|Rückwärtswirkungsgrad|Sprawność biegu wstecznego
Úhel stoupání|Uhol stúpania|Lead angle|Steigungswinkel|Kąt wzniosu
Redukovaný úhel tření|Redukovaný uhol trenia|Effective friction angle|Reduzierter Reibungswinkel|Zastępczy kąt tarcia
Tlak v závitu matice|Tlak v závite matice|Nut thread pressure|Gewindepressung der Mutter|Nacisk w gwincie nakrętki
Počet nosných závitů|Počet nosných závitov|Number of engaged threads|Anzahl tragender Gänge|Liczba zwojów nośnych
Redukované napětí vřetena|Redukované napätie vretena|Spindle equivalent stress|Vergleichsspannung der Spindel|Naprężenie zredukowane wrzeciona
Štíhlost vřetena|Štíhlosť vretena|Spindle slenderness|Schlankheitsgrad der Spindel|Smukłość wrzeciona
Moment v závitu (zvedání)|Moment v závite (zdvíhanie)|Thread torque (raising)|Gewindemoment (Heben)|Moment w gwincie (podnoszenie)
Moment v opěrné ploše|Moment v opornej ploche|Collar torque|Auflagemoment|Moment na powierzchni oporowej
Otlačení závitů matice|Otlačenie závitov matice|Nut thread bearing pressure|Flächenpressung der Muttergewinde|Nacisk powierzchniowy gwintu nakrętki
Pevnost vřetena (σred ≤ Re/1,5)|Pevnosť vretena (σred ≤ Re/1,5)|Spindle strength (σred ≤ Re/1.5)|Spindelfestigkeit (σred ≤ Re/1,5)|Wytrzymałość wrzeciona (σred ≤ Re/1,5)
Vzpěr vřetena|Vzper vretena|Spindle buckling|Knickung der Spindel|Wyboczenie wrzeciona
Vzpěr vřetena (i = d3/4)|Vzper vretena (i = d3/4)|Spindle buckling (i = d3/4)|Knickung der Spindel (i = d3/4)|Wyboczenie wrzeciona (i = d3/4)
Úhel stoupání (stoupání Ph = nch·P)|Uhol stúpania (stúpanie Ph = nch·P)|Lead angle (lead Ph = n·P)|Steigungswinkel (Steigung Ph = n·P)|Kąt wzniosu (skok Ph = n·P)
Moment v závitu – zvedání / spouštění|Moment v závite – zdvíhanie / spúšťanie|Thread torque – raising / lowering|Gewindemoment – Heben / Senken|Moment w gwincie – podnoszenie / opuszczanie
Napětí ve vřetenu|Napätie vo vretene|Spindle stress|Spannung in der Spindel|Naprężenie we wrzecionie
Úsečová pera a klíny|Segmentové perá a kliny|Woodruff keys and taper keys|Scheibenfedern und Keile|Wpusty czółenkowe i kliny
Úsečové pero|Segmentové pero|Woodruff key|Scheibenfeder|Wpust czółenkowy
Úsečové pero b × h × D|Segmentové pero b × h × D|Woodruff key b × h × D|Scheibenfeder b × h × D|Wpust czółenkowy b × h × D
Podélný klín|Pozdĺžny klin|Taper key|Längskeil|Klin wzdłużny
Tangenciální klíny|Tangenciálne kliny|Tangential keys|Tangentkeile|Kliny styczne
Šířka klínu|Šírka klinu|Key width|Keilbreite|Szerokość klina
Nosná délka klínu|Nosná dĺžka klinu|Key bearing length|Tragende Keillänge|Długość nośna klina
Výška tangenciálního klínu|Výška tangenciálneho klinu|Tangential key height|Höhe des Tangentkeils|Wysokość klina stycznego
Dovolené napětí ve střihu|Dovolené napätie v strihu|Permissible shear stress|Zulässige Scherspannung|Dopuszczalne naprężenie ścinające
Výška styku v náboji|Výška styku v náboji|Contact height in hub|Traghöhe in der Nabe|Wysokość styku w piaście
Otlačení náboje|Otlačenie náboja|Hub bearing pressure|Flächenpressung der Nabe|Nacisk powierzchniowy piasty
Délka pera na povrchu hřídele|Dĺžka pera na povrchu hriadeľa|Key length at shaft surface|Federlänge an der Wellenoberfläche|Długość wpustu na powierzchni wału
Tlak a smyk|Tlak a šmyk|Pressure and shear|Pressung und Scherung|Nacisk i ścinanie
Potřebná normálová síla klínu|Potrebná normálová sila klinu|Required key normal force|Erforderliche Keilnormalkraft|Wymagana siła normalna klina
Tlak na klín|Tlak na klin|Key pressure|Keilpressung|Nacisk na klin
Síla k zaražení|Sila na zarazenie|Driving-in force|Eintreibkraft|Siła wbijania
Síla k vyražení|Sila na vyrazenie|Driving-out force|Austreibkraft|Siła wybijania
Samosvornost klínu|Samosvornosť klinu|Key self-locking|Selbsthemmung des Keils|Samohamowność klina
Přenos momentu třením (klín tlačí náboj na hřídel)|Prenos momentu trením (klin tlačí náboj na hriadeľ)|Torque transmission by friction (key presses hub onto shaft)|Reibschlüssige Momentübertragung (Keil presst Nabe auf Welle)|Przeniesienie momentu tarciem (klin dociska piastę do wału)
Síla k zaražení klínu 1 : 100|Sila na zarazenie klinu 1 : 100|Driving-in force of key 1 : 100|Eintreibkraft des Keils 1 : 100|Siła wbijania klina 1 : 100
Tlak na boku tangenciálního klínu|Tlak na boku tangenciálneho klinu|Side pressure on tangential key|Flankenpressung am Tangentkeil|Nacisk na boku klina stycznego
Obvodová síla na jednu dvojici|Obvodová sila na jednu dvojicu|Tangential force per key pair|Umfangskraft je Keilpaar|Siła obwodowa na jedną parę
Dvě dvojice tangenciálních klínů pod úhlem 120°, každá přenáší polovinu momentu|Dve dvojice tangenciálnych klinov pod uhlom 120°, každá prenáša polovicu momentu|Two tangential key pairs at 120°, each transmitting half the torque|Zwei Tangentkeilpaare unter 120°, jedes überträgt das halbe Moment|Dwie pary klinów stycznych pod kątem 120°, każda przenosi połowę momentu
Drážkové a polygonální spoje|Drážkové a polygónové spoje|Spline and polygon connections|Keilwellen- und Polygonverbindungen|Połączenia wielowypustowe i poligonowe
Rovnoboké ISO 14|Rovnoboké ISO 14|Straight-sided ISO 14|Keilwelle ISO 14|Prostokątne ISO 14
Evolventní DIN 5480|Evolventné DIN 5480|Involute DIN 5480|Evolventenverzahnung DIN 5480|Ewolwentowe DIN 5480
Polygon P3G / P4C|Polygón P3G / P4C|Polygon P3G / P4C|Polygon P3G / P4C|Poligon P3G / P4C
Nosná délka náboje|Nosná dĺžka náboja|Hub bearing length|Tragende Nabenlänge|Długość nośna piasty
Drážkování N × d × D|Drážkovanie N × d × D|Spline N × d × D|Keilwelle N × d × D|Wielowypust N × d × D
Drážkování|Drážkovanie|Spline|Keilwelle|Wielowypust
Modul|Modul|Module|Modul|Moduł
Počet zubů|Počet zubov|Number of teeth|Zähnezahl|Liczba zębów
Typ polygonu|Typ polygónu|Polygon type|Polygonprofil|Typ poligonu
Jmenovitý průměr polygonu|Menovitý priemer polygónu|Nominal polygon diameter|Nenndurchmesser des Polygons|Średnica nominalna poligonu
Součinitel nosnosti zubů|Súčiniteľ nosnosti zubov|Tooth load-sharing factor|Traganteilfaktor|Współczynnik nośności zębów
Tlak na nosných plochách|Tlak na nosných plochách|Pressure on bearing surfaces|Pressung an den Tragflächen|Nacisk na powierzchniach nośnych
Minimální délka náboje|Minimálna dĺžka náboja|Minimum hub length|Mindestnabenlänge|Minimalna długość piasty
Otlačení boků / ploch|Otlačenie bokov / plôch|Flank / face bearing pressure|Flankenpressung|Nacisk na boki / powierzchnie
Střední průměr a nosná výška|Stredný priemer a nosná výška|Mean diameter and bearing height|Mittlerer Durchmesser und Traghöhe|Średnica średnia i wysokość nośna
Tlak na bocích|Tlak na bokoch|Flank pressure|Flankenpressung|Nacisk na bokach
Potřebná délka náboje|Potrebná dĺžka náboja|Required hub length|Erforderliche Nabenlänge|Wymagana długość piasty
Roztečný průměr|Roztečný priemer|Pitch diameter|Teilkreisdurchmesser|Średnica podziałowa
Roztečný průměr a nosná výška zubu|Roztečný priemer a nosná výška zuba|Pitch diameter and tooth bearing height|Teilkreisdurchmesser und Traghöhe des Zahns|Średnica podziałowa i wysokość nośna zęba
Nalisované a tlakové (tepelně nasazené) spoje|Nalisované a tlakové (tepelne nasadené) spoje|Press fits and shrink fits|Pressverbände und Schrumpfverbände|Połączenia wciskowe i skurczowe
Jmenovitý průměr spoje|Menovitý priemer spoja|Nominal joint diameter|Fugendurchmesser|Średnica nominalna połączenia
Vnitřní průměr hřídele (0 = plný)|Vnútorný priemer hriadeľa (0 = plný)|Shaft bore diameter (0 = solid)|Innendurchmesser der Welle (0 = Vollwelle)|Średnica otworu wału (0 = pełny)
Uložení a povrch|Uloženie a povrch|Fit and surface|Passung und Oberfläche|Pasowanie i powierzchnia
Drsnost hřídele|Drsnosť hriadeľa|Shaft roughness|Rauheit der Welle|Chropowatość wału
Drsnost díry náboje|Drsnosť diery náboja|Hub bore roughness|Rauheit der Nabenbohrung|Chropowatość otworu piasty
Součinitel tření ve spoji|Súčiniteľ trenia v spoji|Joint friction coefficient|Haftbeiwert der Fuge|Współczynnik tarcia w połączeniu
Materiály a zatížení|Materiály a zaťaženie|Materials and loading|Werkstoffe und Belastung|Materiały i obciążenie
Materiál náboje|Materiál náboja|Hub material|Nabenwerkstoff|Materiał piasty
Přenášený krouticí moment|Prenášaný krútiaci moment|Transmitted torque|Übertragenes Drehmoment|Przenoszony moment skręcający
Přenášená osová síla|Prenášaná osová sila|Transmitted axial force|Übertragene Axialkraft|Przenoszona siła osiowa
Přenášený moment (při Pmin)|Prenášaný moment (pri Pmin)|Transmissible torque (at pmin)|Übertragbares Moment (bei pmin)|Moment przenoszony (przy pmin)
Teplota ohřevu náboje|Teplota ohrevu náboja|Hub heating temperature|Fügetemperatur der Nabe|Temperatura nagrzania piasty
Přesah min / max|Presah min / max|Interference min / max|Übermaß min / max|Wcisk min / maks
Vyhlazení drsnosti|Vyhladenie drsnosti|Roughness smoothing|Glättung|Wygładzenie chropowatości
Měrný tlak min|Merný tlak min|Contact pressure min|Fugendruck min|Nacisk jednostkowy min
Měrný tlak max|Merný tlak max|Contact pressure max|Fugendruck max|Nacisk jednostkowy maks
Lisovací síla (max, μ·1,2)|Lisovacia sila (max, μ·1,2)|Press-in force (max, μ·1.2)|Einpresskraft (max, μ·1,2)|Siła wciskania (maks, μ·1,2)
Tečné napětí v náboji (díra)|Tangenciálne napätie v náboji (diera)|Hub hoop stress (bore)|Tangentialspannung der Nabe (Bohrung)|Naprężenie obwodowe w piaście (otwór)
Redukované napětí náboje|Redukované napätie náboja|Hub equivalent stress|Vergleichsspannung der Nabe|Naprężenie zredukowane piasty
Napětí v hřídeli|Napätie v hriadeli|Shaft stress|Spannung in der Welle|Naprężenie w wale
Přenos zatížení (prokluz)|Prenos zaťaženia (preklz)|Load transmission (slip)|Lastübertragung (Rutschen)|Przeniesienie obciążenia (poślizg)
Napětí v náboji (HMH ≤ Re)|Napätie v náboji (HMH ≤ Re)|Hub stress (von Mises ≤ Re)|Spannung in der Nabe (GEH ≤ Re)|Naprężenie w piaście (HMH ≤ Re)
Napětí v hřídeli (≤ Re)|Napätie v hriadeli (≤ Re)|Shaft stress (≤ Re)|Spannung in der Welle (≤ Re)|Naprężenie w wale (≤ Re)
Účinný přesah (vyhlazení drsnosti DIN 7190)|Účinný presah (vyhladenie drsnosti DIN 7190)|Effective interference (smoothing DIN 7190)|Wirksames Übermaß (Glättung DIN 7190)|Wcisk efektywny (wygładzenie DIN 7190)
Lamé – měrný tlak ve spáře|Lamé – merný tlak v škáre|Lamé – interface pressure|Lamé – Fugendruck|Lamé – nacisk w złączu
Přenášený moment a osová síla|Prenášaný moment a osová sila|Transmissible torque and axial force|Übertragbares Moment und Axialkraft|Moment przenoszony i siła osiowa
Napětí v náboji na průměru d|Napätie v náboji na priemere d|Hub stress at diameter d|Nabenspannung am Durchmesser d|Naprężenie w piaście na średnicy d
Teplota ohřevu náboje pro montáž|Teplota ohrevu náboja pre montáž|Hub heating temperature for assembly|Fügetemperatur der Nabe für die Montage|Temperatura nagrzania piasty do montażu
Pojistný střižný kolík|Poistný strižný kolík|Shear pin (overload protection)|Scherstift (Überlastsicherung)|Kołek ścinany (zabezpieczający)
Jmenovitý krouticí moment|Menovitý krútiaci moment|Nominal torque|Nenndrehmoment|Nominalny moment skręcający
Násobek přetížení pro ustřižení|Násobok preťaženia pre ustrihnutie|Overload factor for shearing|Überlastfaktor zum Abscheren|Krotność przeciążenia do ścięcia
Poloměr umístění kolíku|Polomer umiestnenia kolíka|Pin location radius|Stiftradius|Promień położenia kołka
Materiál kolíku|Materiál kolíka|Pin material|Stiftwerkstoff|Materiał kołka
Poměr pevnosti ve střihu τ_B/R_m|Pomer pevnosti v strihu τ_B/R_m|Shear strength ratio τ_B/R_m|Scherfestigkeitsverhältnis τ_B/R_m|Stosunek wytrzymałości na ścinanie τ_B/R_m
Rozptyl meze pevnosti|Rozptyl medze pevnosti|Tensile strength scatter|Streuung der Zugfestigkeit|Rozrzut wytrzymałości
Moment ustřižení|Moment ustrihnutia|Shear-off torque|Abschermoment|Moment ścięcia
Vypočtený průměr|Vypočítaný priemer|Calculated diameter|Berechneter Durchmesser|Obliczona średnica
Pevnost ve střihu|Pevnosť v strihu|Shear strength|Scherfestigkeit|Wytrzymałość na ścinanie
Rozsah momentu ustřižení (⌀3)|Rozsah momentu ustrihnutia (⌀3)|Shear-off torque range (⌀3)|Bereich des Abschermoments (⌀3)|Zakres momentu ścięcia (⌀3)
Síla na kolík při ustřižení|Sila na kolík pri ustrihnutí|Pin force at shear-off|Stiftkraft beim Abscheren|Siła na kołek przy ścięciu
Průměr kolíku|Priemer kolíka|Pin diameter|Stiftdurchmesser|Średnica kołka
Nýtové spoje|Nitové spoje|Riveted joints|Nietverbindungen|Połączenia nitowe
Počet nýtů v jedné řadě|Počet nitov v jednom rade|Rivets per row|Niete je Reihe|Liczba nitów w rzędzie
Počet řad|Počet radov|Number of rows|Anzahl der Reihen|Liczba rzędów
Střižnost|Strižnosť|Shear planes|Schnittigkeit|Cięciowość
Tloušťka nejtenčího plechu|Hrúbka najtenšieho plechu|Thinnest plate thickness|Dicke des dünnsten Blechs|Grubość najcieńszej blachy
Rozteč nýtů v řadě|Rozstup nitov v rade|Rivet pitch in row|Nietteilung in der Reihe|Podziałka nitów w rzędzie
Vzdálenost od okraje (ve směru síly)|Vzdialenosť od okraja (v smere sily)|End distance (in load direction)|Randabstand (in Kraftrichtung)|Odległość od krawędzi (w kierunku siły)
Pevnost nýtu|Pevnosť nitu|Rivet strength|Nietfestigkeit|Wytrzymałość nitu
Materiál plechů|Materiál plechov|Plate material|Blechwerkstoff|Materiał blach
Síla na nýt|Sila na nit|Force per rivet|Kraft je Niet|Siła na nit
Únosnost nýtu ve střihu|Únosnosť nitu v strihu|Rivet shear resistance|Abschertragfähigkeit des Niets|Nośność nitu na ścinanie
Únosnost nýtu ve střihu (EN 1993-1-8)|Únosnosť nitu v strihu (EN 1993-1-8)|Rivet shear resistance (EN 1993-1-8)|Abschertragfähigkeit des Niets (EN 1993-1-8)|Nośność nitu na ścinanie (EN 1993-1-8)
Únosnost v otlačení|Únosnosť v otlačení|Bearing resistance|Lochleibungstragfähigkeit|Nośność na docisk
Únosnost oslabeného průřezu|Únosnosť oslabeného prierezu|Net section resistance|Tragfähigkeit des Nettoquerschnitts|Nośność przekroju netto
Účinnost spoje|Účinnosť spoja|Joint efficiency|Wirkungsgrad der Verbindung|Sprawność połączenia
Účinnost spoje (vůči plnému plechu)|Účinnosť spoja (voči plnému plechu)|Joint efficiency (relative to solid plate)|Wirkungsgrad der Verbindung (bezogen auf Vollblech)|Sprawność połączenia (względem pełnej blachy)
Počet nýtů|Počet nitov|Number of rivets|Nietanzahl|Liczba nitów
Čistý průřez plechu|Čistý prierez plechu|Net plate section|Nettoquerschnitt des Blechs|Przekrój netto blachy
Střih nýtu|Strih nitu|Rivet shear|Abscheren des Niets|Ścinanie nitu
Otlačení plechu|Otlačenie plechu|Plate bearing|Lochleibung des Blechs|Docisk blachy
Tah v oslabeném průřezu|Ťah v oslabenom priereze|Tension in net section|Zug im Nettoquerschnitt|Rozciąganie w przekroju netto
Oslabený průřez|Oslabený prierez|Net section|Nettoquerschnitt|Przekrój osłabiony
Rozteč p ≥ 2,2·d₀|Rozstup p ≥ 2,2·d₀|Pitch p ≥ 2.2·d₀|Lochabstand p ≥ 2,2·d₀|Rozstaw p ≥ 2,2·d₀
Okraj e₁ ≥ 1,2·d₀|Okraj e₁ ≥ 1,2·d₀|End distance e₁ ≥ 1.2·d₀|Randabstand e₁ ≥ 1,2·d₀|Odległość od krawędzi e₁ ≥ 1,2·d₀
Pojistné kroužky Seeger|Poistné krúžky Seeger|Retaining rings (circlips)|Sicherungsringe (Seeger)|Pierścienie osadcze Segera
Typ|Typ|Type|Typ|Typ
Průměr díry|Priemer diery|Bore diameter|Bohrungsdurchmesser|Średnica otworu
Pevnost kroužku ve střihu|Pevnosť krúžku v strihu|Ring shear strength|Abscherfestigkeit des Rings|Wytrzymałość pierścienia na ścinanie
Únosnost drážky|Únosnosť drážky|Groove load capacity|Tragfähigkeit der Nut|Nośność rowka
Únosnost drážky (otlačení stěny drážky, orientačně)|Únosnosť drážky (otlačenie steny drážky, orientačne)|Groove load capacity (groove wall bearing, approx.)|Tragfähigkeit der Nut (Pressung der Nutwand, Richtwert)|Nośność rowka (docisk ścianki rowka, orientacyjnie)
Únosnost kroužku ve střihu|Únosnosť krúžku v strihu|Ring shear capacity|Abschertragfähigkeit des Rings|Nośność pierścienia na ścinanie
Rozhodující únosnost|Rozhodujúca únosnosť|Governing capacity|Maßgebende Tragfähigkeit|Nośność decydująca
Tloušťka kroužku|Hrúbka krúžku|Ring thickness|Ringdicke|Grubość pierścienia
Průměr drážky|Priemer drážky|Groove diameter|Nutdurchmesser|Średnica rowka
Šířka drážky|Šírka drážky|Groove width|Nutbreite|Szerokość rowka
Hloubka drážky|Hĺbka drážky|Groove depth|Nuttiefe|Głębokość rowka
Osová síla ≤ únosnost drážky i kroužku|Osová sila ≤ únosnosť drážky aj krúžku|Axial force ≤ groove and ring capacity|Axialkraft ≤ Tragfähigkeit von Nut und Ring|Siła osiowa ≤ nośność rowka i pierścienia
Tepelná roztažnost, tepelné napětí a vlastní tíha|Tepelná rozťažnosť, tepelné napätie a vlastná tiaž|Thermal expansion, thermal stress and self-weight|Wärmedehnung, Wärmespannung und Eigengewicht|Rozszerzalność cieplna, naprężenia cieplne i ciężar własny
Teplotní dilatace|Teplotná dilatácia|Thermal expansion|Wärmedehnung|Wydłużenie cieplne
Prut|Prút|Bar|Stab|Pręt
Teplota|Teplota|Temperature|Temperatur|Temperatura
Teplota při montáži|Teplota pri montáži|Assembly temperature|Montagetemperatur|Temperatura montażu
Provozní teplota|Prevádzková teplota|Operating temperature|Betriebstemperatur|Temperatura pracy
Dilatační vůle|Dilatačná vôľa|Expansion gap|Dehnungsspalt|Luz dylatacyjny
Součinitel roztažnosti (0 = z materiálu)|Súčiniteľ rozťažnosti (0 = z materiálu)|Expansion coefficient (0 = from material)|Ausdehnungskoeffizient (0 = aus Werkstoff)|Współczynnik rozszerzalności (0 = z materiału)
Součinitel roztažnosti|Súčiniteľ rozťažnosti|Coefficient of thermal expansion|Wärmeausdehnungskoeffizient|Współczynnik rozszerzalności cieplnej
Síla zavěšená na konci|Sila zavesená na konci|Force suspended at end|Am Ende angehängte Kraft|Siła zawieszona na końcu
Volná dilatace|Voľná dilatácia|Free expansion|Freie Dehnung|Swobodne wydłużenie
Volná teplotní dilatace|Voľná teplotná dilatácia|Free thermal expansion|Freie Wärmedehnung|Swobodne wydłużenie cieplne
Zabráněná dilatace|Zabránená dilatácia|Restrained expansion|Behinderte Dehnung|Wydłużenie skrępowane
Tepelné napětí|Tepelné napätie|Thermal stress|Wärmespannung|Naprężenie cieplne
Tepelné napětí (Hookeův zákon)|Tepelné napätie (Hookov zákon)|Thermal stress (Hooke's law)|Wärmespannung (Hookesches Gesetz)|Naprężenie cieplne (prawo Hooke'a)
Síla na podpory|Sila na podpery|Force on supports|Auflagerkraft|Siła na podpory
Rozdíl teplot|Rozdiel teplôt|Temperature difference|Temperaturdifferenz|Różnica temperatur
Poměrné prodloužení|Pomerné predĺženie|Strain|Dehnung|Odkształcenie względne
Vlastní tíha prutu|Vlastná tiaž prúta|Self-weight of bar|Eigengewicht des Stabes|Ciężar własny pręta
Max. napětí (v závěsu)|Max. napätie (v závese)|Max. stress (at suspension)|Max. Spannung (an der Aufhängung)|Maks. naprężenie (w zawieszeniu)
Napětí od vlastní tíhy|Napätie od vlastnej tiaže|Stress from self-weight|Spannung aus Eigengewicht|Naprężenie od ciężaru własnego
Napětí od vlastní tíhy (svislý prut)|Napätie od vlastnej tiaže (zvislý prút)|Stress from self-weight (vertical bar)|Spannung aus Eigengewicht (senkrechter Stab)|Naprężenie od ciężaru własnego (pręt pionowy)
Napětí od síly|Napätie od sily|Stress from force|Spannung aus Kraft|Naprężenie od siły
Trhací délka (σG = Re)|Trhacia dĺžka (σG = Re)|Breaking length (σG = Re)|Reißlänge (σG = Re)|Długość zrywająca (σG = Re)
Trhací (kritická) délka|Trhacia (kritická) dĺžka|Breaking (critical) length|Reißlänge (kritisch)|Długość zrywająca (krytyczna)
Napětí v závěsu|Napätie v závese|Stress at suspension|Spannung an der Aufhängung|Naprężenie w zawieszeniu
Maximální napětí|Maximálne napätie|Maximum stress|Maximale Spannung|Naprężenie maksymalne
Tlakové nádoby a potrubí|Tlakové nádoby a potrubie|Pressure vessels and piping|Druckbehälter und Rohrleitungen|Zbiorniki ciśnieniowe i rurociągi
Tenkostěnné|Tenkostenné|Thin-walled|Dünnwandig|Cienkościenne
Silnostěnné (Lamé)|Hrubostenné (Lamé)|Thick-walled (Lamé)|Dickwandig (Lamé)|Grubościenne (Lamé)
Geometrie a tlak|Geometria a tlak|Geometry and pressure|Geometrie und Druck|Geometria i ciśnienie
Výpočtový vnitřní přetlak|Výpočtový vnútorný pretlak|Design internal pressure|Berechnungsinnendruck|Obliczeniowe ciśnienie wewnętrzne
Vnější tlak|Vonkajší tlak|External pressure|Außendruck|Ciśnienie zewnętrzne
Polovina vrcholového úhlu kužele|Polovica vrcholového uhla kužeľa|Cone half angle|Halber Kegelöffnungswinkel|Połowa kąta wierzchołkowego stożka
Součinitel hodnoty svaru|Súčiniteľ hodnoty zvaru|Weld joint efficiency|Schweißnahtfaktor|Współczynnik wytrzymałości spoiny
Přídavek na korozi a minus toleranci|Prídavok na koróziu a mínus toleranciu|Corrosion and negative tolerance allowance|Korrosions- und Minustoleranzzuschlag|Naddatek na korozję i tolerancję ujemną
Součinitel bezpečnosti k R_e|Súčiniteľ bezpečnosti k R_e|Safety factor on R_e|Sicherheitsbeiwert gegen R_e|Współczynnik bezpieczeństwa względem R_e
Obvodové (tečné) napětí|Obvodové (tangenciálne) napätie|Hoop (circumferential) stress|Umfangsspannung|Naprężenie obwodowe
Osové (meridiánové) napětí|Osové (meridiánové) napätie|Axial (meridional) stress|Axialspannung (Meridianspannung)|Naprężenie osiowe (południkowe)
Max. dovolený tlak|Max. dovolený tlak|Max. allowable pressure|Max. zulässiger Druck|Maks. ciśnienie dopuszczalne
Maximální dovolený tlak|Maximálny dovolený tlak|Maximum allowable pressure|Maximal zulässiger Druck|Maksymalne ciśnienie dopuszczalne
Výpočtová tloušťka|Výpočtová hrúbka|Calculated thickness|Berechnete Wanddicke|Grubość obliczeniowa
Účinná tloušťka|Účinná hrúbka|Effective thickness|Wirksame Wanddicke|Grubość efektywna
Potřebná tloušťka|Potrebná hrúbka|Required thickness|Erforderliche Wanddicke|Wymagana grubość
Poměr De/Di|Pomer De/Di|Ratio De/Di|Verhältnis De/Di|Stosunek De/Di
Obvodové napětí σt ≤ f·z|Obvodové napätie σt ≤ f·z|Hoop stress σt ≤ f·z|Umfangsspannung σt ≤ f·z|Naprężenie obwodowe σt ≤ f·z
Tloušťka stěny e ≥ ereq + c|Hrúbka steny e ≥ ereq + c|Wall thickness e ≥ ereq + c|Wanddicke e ≥ ereq + c|Grubość ścianki e ≥ ereq + c
Tečné napětí na vnitřním povrchu|Tangenciálne napätie na vnútornom povrchu|Hoop stress at inner surface|Tangentialspannung an der Innenseite|Naprężenie obwodowe na powierzchni wewnętrznej
Radiální napětí na vnitřním povrchu|Radiálne napätie na vnútornom povrchu|Radial stress at inner surface|Radialspannung an der Innenseite|Naprężenie promieniowe na powierzchni wewnętrznej
Tečné napětí na vnějším povrchu|Tangenciálne napätie na vonkajšom povrchu|Hoop stress at outer surface|Tangentialspannung an der Außenseite|Naprężenie obwodowe na powierzchni zewnętrznej
Osové napětí (uzavřená nádoba)|Osové napätie (uzavretá nádoba)|Axial stress (closed vessel)|Axialspannung (geschlossener Behälter)|Naprężenie osiowe (zbiornik zamknięty)
Osové napětí (uzavřené dno)|Osové napätie (uzavreté dno)|Axial stress (closed end)|Axialspannung (geschlossener Boden)|Naprężenie osiowe (dno zamknięte)
Bezpečnost k Re|Bezpečnosť k Re|Safety factor on Re|Sicherheit gegen Re|Bezpieczeństwo względem Re
Tlak plného zplastizování|Tlak plného splastizovania|Full plastic pressure|Vollplastischer Druck|Ciśnienie pełnego uplastycznienia
Tlak plného zplastizování stěny|Tlak plného splastizovania steny|Full plastic pressure of wall|Vollplastischer Druck der Wand|Ciśnienie pełnego uplastycznienia ścianki
Poměr re/ri|Pomer re/ri|Ratio re/ri|Verhältnis re/ri|Stosunek re/ri
Redukované napětí na vnitřním povrchu|Redukované napätie na vnútornom povrchu|Equivalent stress at inner surface|Vergleichsspannung an der Innenseite|Naprężenie zredukowane na powierzchni wewnętrznej
Laméovy rovnice|Laméove rovnice|Lamé equations|Lamé-Gleichungen|Równania Lamégo
Průběh napětí po tloušťce stěny|Priebeh napätia po hrúbke steny|Stress distribution through wall|Spannungsverlauf über die Wanddicke|Rozkład naprężeń na grubości ścianki
Hertzovy tlaky (dotykové namáhání)|Hertzove tlaky (dotykové namáhanie)|Hertzian contact stress|Hertzsche Pressung|Naciski Hertza (naprężenia stykowe)
Dotyk|Dotyk|Contact|Kontakt|Styk
Typ dotyku|Typ dotyku|Contact type|Kontaktart|Rodzaj styku
Přítlačná síla|Prítlačná sila|Contact force|Anpresskraft|Siła docisku
Průměr tělesa 1|Priemer telesa 1|Diameter of body 1|Durchmesser Körper 1|Średnica ciała 1
Průměr tělesa 2 (lůžka)|Priemer telesa 2 (lôžka)|Diameter of body 2 (seat)|Durchmesser Körper 2 (Lager)|Średnica ciała 2 (gniazda)
Délka styku válců|Dĺžka styku valcov|Cylinder contact length|Berührlänge der Zylinder|Długość styku walców
Materiál tělesa 1|Materiál telesa 1|Material of body 1|Werkstoff Körper 1|Materiał ciała 1
Materiál tělesa 2|Materiál telesa 2|Material of body 2|Werkstoff Körper 2|Materiał ciała 2
Dovolený Hertzův tlak (0 = z materiálu σ_Hlim)|Dovolený Hertzov tlak (0 = z materiálu σ_Hlim)|Permissible Hertz pressure (0 = from material σ_Hlim)|Zulässige Hertzsche Pressung (0 = aus Werkstoff σ_Hlim)|Dopuszczalny nacisk Hertza (0 = z materiału σ_Hlim)
Maximální Hertzův tlak|Maximálny Hertzov tlak|Maximum Hertz pressure|Maximale Hertzsche Pressung|Maksymalny nacisk Hertza
Polovina šířky pásku|Polovica šírky pásika|Contact half-width|Halbe Kontaktbreite|Połowa szerokości pasa styku
Polovina šířky stykového pásku|Polovica šírky stykového pásika|Half-width of contact band|Halbe Breite der Kontaktfläche|Połowa szerokości pasa styku
Šířka stykového pásku|Šírka stykového pásika|Contact band width|Breite der Kontaktfläche|Szerokość pasa styku
Max. smykové napětí pod povrchem|Max. šmykové napätie pod povrchom|Max. subsurface shear stress|Max. Schubspannung unter der Oberfläche|Maks. naprężenie styczne pod powierzchnią
Maximální smykové napětí pod povrchem|Maximálne šmykové napätie pod povrchom|Maximum subsurface shear stress|Maximale Schubspannung unter der Oberfläche|Maksymalne naprężenie styczne pod powierzchnią
Hloubka τmax|Hĺbka τmax|Depth of τmax|Tiefe von τmax|Głębokość τmax
Náhradní modul|Náhradný modul|Equivalent modulus|Ersatzmodul|Moduł zastępczy
Náhradní modul pružnosti|Náhradný modul pružnosti|Equivalent modulus of elasticity|Ersatz-Elastizitätsmodul|Zastępczy moduł sprężystości
Náhradní poloměr|Náhradný polomer|Equivalent radius|Ersatzradius|Promień zastępczy
Náhradní poloměr křivosti|Náhradný polomer krivosti|Equivalent radius of curvature|Ersatzkrümmungsradius|Zastępczy promień krzywizny
Hertzův tlak pH ≤ pH,D|Hertzov tlak pH ≤ pH,D|Hertz pressure pH ≤ pH,D|Hertzsche Pressung pH ≤ pH,D|Nacisk Hertza pH ≤ pH,D
Maximální tlak|Maximálny tlak|Maximum pressure|Maximaler Druck|Nacisk maksymalny
Únavová pevnost hřídele|Únavová pevnosť hriadeľa|Shaft fatigue strength|Dauerfestigkeit der Welle|Wytrzymałość zmęczeniowa wału
Zatížení v kritickém průřezu|Zaťaženie v kritickom priereze|Loading in critical section|Belastung im kritischen Querschnitt|Obciążenie w przekroju krytycznym
Střídavý ohybový moment (amplituda)|Striedavý ohybový moment (amplitúda)|Alternating bending moment (amplitude)|Wechselbiegemoment (Amplitude)|Zmienny moment zginający (amplituda)
Průběh krouticího momentu|Priebeh krútiaceho momentu|Torque variation|Drehmomentverlauf|Przebieg momentu skręcającego
Průřez a vrub|Prierez a vrub|Cross-section and notch|Querschnitt und Kerbe|Przekrój i karb
Průměr hřídele v kritickém průřezu|Priemer hriadeľa v kritickom priereze|Shaft diameter at critical section|Wellendurchmesser im kritischen Querschnitt|Średnica wału w przekroju krytycznym
Vrub|Vrub|Notch|Kerbe|Karb
Povrch|Povrch|Surface|Oberfläche|Powierzchnia
Výsledná bezpečnost|Výsledná bezpečnosť|Resulting safety factor|Gesamtsicherheit|Wypadkowy współczynnik bezpieczeństwa
Výsledná bezpečnost (Gough–Pollard)|Výsledná bezpečnosť (Gough–Pollard)|Resulting safety factor (Gough–Pollard)|Gesamtsicherheit (Gough–Pollard)|Wypadkowy współczynnik bezpieczeństwa (Gough–Pollard)
Bezpečnost v krutu|Bezpečnosť v krute|Torsion safety factor|Sicherheit gegen Torsion|Bezpieczeństwo na skręcanie
Amplituda ohybového napětí|Amplitúda ohybového napätia|Bending stress amplitude|Biegespannungsamplitude|Amplituda naprężeń gnących
Mez únavy vzorku|Medza únavy vzorky|Specimen fatigue limit|Dauerfestigkeit der Probe|Granica zmęczenia próbki
Mez únavy součásti|Medza únavy súčiastky|Component fatigue limit|Bauteildauerfestigkeit|Granica zmęczenia elementu
Součinitel velikosti|Súčiniteľ veľkosti|Size factor|Größeneinflussfaktor|Współczynnik wielkości
Součinitel velikosti (d > 7,5 mm)|Súčiniteľ veľkosti (d > 7,5 mm)|Size factor (d > 7.5 mm)|Größeneinflussfaktor (d > 7,5 mm)|Współczynnik wielkości (d > 7,5 mm)
Únavová bezpečnost (Gough–Pollard)|Únavová bezpečnosť (Gough–Pollard)|Fatigue safety factor (Gough–Pollard)|Dauerfestigkeitssicherheit (Gough–Pollard)|Bezpieczeństwo zmęczeniowe (Gough–Pollard)
Dílčí bezpečnosti|Čiastkové bezpečnosti|Partial safety factors|Teilsicherheiten|Częściowe współczynniki bezpieczeństwa
Kritické otáčky hřídele|Kritické otáčky hriadeľa|Critical speed of shaft|Biegekritische Drehzahl der Welle|Prędkość krytyczna wału
Hřídel|Hriadeľ|Shaft|Welle|Wał
Vzdálenost ložisek|Vzdialenosť ložísk|Bearing span|Lagerabstand|Rozstaw łożysk
Zahrnout vlastní hmotnost hřídele|Zahrnúť vlastnú hmotnosť hriadeľa|Include shaft self-mass|Eigenmasse der Welle berücksichtigen|Uwzględnić masę własną wału
Kola (soustředěné hmotnosti)|Kolesá (sústredené hmotnosti)|Wheels (lumped masses)|Räder (Einzelmassen)|Koła (masy skupione)
Počet kol|Počet kolies|Number of wheels|Anzahl der Räder|Liczba kół
Hmotnost kola 1|Hmotnosť kolesa 1|Mass of wheel 1|Masse Rad 1|Masa koła 1
Hmotnost kola 2|Hmotnosť kolesa 2|Mass of wheel 2|Masse Rad 2|Masa koła 2
Hmotnost kola 3|Hmotnosť kolesa 3|Mass of wheel 3|Masse Rad 3|Masa koła 3
Vzdálenost kola 1 od ložiska A|Vzdialenosť kolesa 1 od ložiska A|Distance of wheel 1 from bearing A|Abstand Rad 1 von Lager A|Odległość koła 1 od łożyska A
Vzdálenost kola 2 od ložiska A|Vzdialenosť kolesa 2 od ložiska A|Distance of wheel 2 from bearing A|Abstand Rad 2 von Lager A|Odległość koła 2 od łożyska A
Vzdálenost kola 3 od ložiska A|Vzdialenosť kolesa 3 od ložiska A|Distance of wheel 3 from bearing A|Abstand Rad 3 von Lager A|Odległość koła 3 od łożyska A
Provozní otáčky|Prevádzkové otáčky|Operating speed|Betriebsdrehzahl|Prędkość robocza
Kritické otáčky (Dunkerley)|Kritické otáčky (Dunkerley)|Critical speed (Dunkerley)|Kritische Drehzahl (Dunkerley)|Prędkość krytyczna (Dunkerley)
Poměr n / nkr|Pomer n / nkr|Ratio n / ncr|Verhältnis n / nkr|Stosunek n / nkr
Kritické otáčky – jen kolo 1|Kritické otáčky – len koleso 1|Critical speed – wheel 1 only|Kritische Drehzahl – nur Rad 1|Prędkość krytyczna – tylko koło 1
Kritické otáčky – samotný hřídel|Kritické otáčky – samotný hriadeľ|Critical speed – shaft alone|Kritische Drehzahl – Welle allein|Prędkość krytyczna – sam wał
Ohybová tuhost|Ohybová tuhosť|Flexural rigidity|Biegesteifigkeit|Sztywność zginania
Odstup od rezonance (n ≤ 0,7·nkr nebo n ≥ 1,3·nkr)|Odstup od rezonancie (n ≤ 0,7·nkr alebo n ≥ 1,3·nkr)|Resonance margin (n ≤ 0.7·ncr or n ≥ 1.3·ncr)|Resonanzabstand (n ≤ 0,7·nkr oder n ≥ 1,3·nkr)|Odstęp od rezonansu (n ≤ 0,7·nkr lub n ≥ 1,3·nkr)
Poddajnost hřídele v místě kola (prostě uložený)|Poddajnosť hriadeľa v mieste kolesa (prosto uložený)|Shaft compliance at wheel (simply supported)|Nachgiebigkeit der Welle am Rad (frei gelagert)|Podatność wału w miejscu koła (swobodnie podparty)
Dílčí kritická úhlová rychlost|Čiastková kritická uhlová rýchlosť|Partial critical angular velocity|Kritische Teilwinkelgeschwindigkeit|Częściowa krytyczna prędkość kątowa
Dunkerleyova rovnice|Dunkerleyho rovnica|Dunkerley equation|Dunkerley-Gleichung|Równanie Dunkerleya
`;
  const dict = {};
  RAW.trim().split('\n').forEach((line) => {
    const p = line.split('|');
    if (p.length === 5) dict[p[0].trim()] = { sk: p[1].trim(), en: p[2].trim(), de: p[3].trim(), pl: p[4].trim() };
  });
  SK.i18n.add(dict);
})();
