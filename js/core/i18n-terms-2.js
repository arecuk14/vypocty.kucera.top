/* ==========================================================================
   Strojařské výpočty – SLOVNÍK (2. část): pružiny, převody, ložiska, lana, plechy a rozviny
   Formát řádku:  čeština | slovenčina | english | deutsch | polski
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const RAW = `
Válcové šroubové pružiny tlačné a tažné|Valcové skrutkové pružiny tlačné a ťažné|Helical compression and extension springs|Zylindrische Druck- und Zugfedern|Sprężyny śrubowe naciskowe i naciągowe
Poloměr přechodového ohybu oka|Polomer prechodového ohybu oka|Bend radius of hook transition|Biegeradius am Ösenübergang|Promień gięcia przejścia ucha
k ose drátu|k osi drôtu|to wire axis|zur Drahtachse|do osi drutu
Index pružiny a korekční součinitel|Index pružiny a korekčný súčiniteľ|Spring index and correction factor|Wickelverhältnis und Korrekturfaktor|Wskaźnik sprężyny i współczynnik korekcyjny
Smykové napětí v drátu|Šmykové napätie v drôte|Shear stress in wire|Schubspannung im Draht|Naprężenie styczne w drucie
Pevnost drátu a dovolené napětí|Pevnosť drôtu a dovolené napätie|Wire strength and permissible stress|Drahtfestigkeit und zulässige Spannung|Wytrzymałość drutu i naprężenie dopuszczalne
Celkový počet závitů a délka na doraz|Celkový počet závitov a dĺžka na doraz|Total coils and solid length|Gesamtwindungszahl und Blocklänge|Całkowita liczba zwojów i długość zblokowana
Součet minimálních mezer mezi závity|Súčet minimálnych medzier medzi závitmi|Sum of minimum coil gaps|Summe der Mindestabstände zwischen den Windungen|Suma minimalnych odstępów między zwojami
Síla a napětí na doraz|Sila a napätie na doraz|Force and stress at solid length|Kraft und Spannung bei Blocklänge|Siła i naprężenie przy zblokowaniu
Kritické stlačení pro vzpěr|Kritické stlačenie pre vzper|Critical deflection for buckling|Knickfederweg|Krytyczne ugięcie wyboczeniowe
Zkrutné (torzní) pružiny|Skrutné (torzné) pružiny|Torsion springs|Drehfedern (Schenkelfedern)|Sprężyny skrętne
Střední průměr vinutí|Stredný priemer vinutia|Mean coil diameter|Mittlerer Windungsdurchmesser|Średnia średnica zwoju
Délka ramene 1|Dĺžka ramena 1|Leg length 1|Schenkellänge 1|Długość ramienia 1
Délka ramene 2|Dĺžka ramena 2|Leg length 2|Schenkellänge 2|Długość ramienia 2
Max. pracovní moment|Max. pracovný moment|Max. working torque|Max. Arbeitsmoment|Maks. moment roboczy
Moment v předpjaté poloze|Moment v predpätej polohe|Torque in preloaded position|Moment in vorgespannter Stellung|Moment w położeniu wstępnym
Tuhost v krutu|Tuhosť v krute|Torsional stiffness|Drehfederrate|Sztywność skrętna
Úhel při M₂|Uhol pri M₂|Angle at M₂|Drehwinkel bei M₂|Kąt przy M₂
Úhel při M₁|Uhol pri M₁|Angle at M₁|Drehwinkel bei M₁|Kąt przy M₁
Ohybové napětí při M₂|Ohybové napätie pri M₂|Bending stress at M₂|Biegespannung bei M₂|Naprężenie gnące przy M₂
Pracovní úhel|Pracovný uhol|Working angle|Arbeitswinkel|Kąt roboczy
Korekční součinitel|Korekčný súčiniteľ|Correction factor|Korrekturfaktor|Współczynnik korekcyjny
Vnitřní průměr při M₂|Vnútorný priemer pri M₂|Inner diameter at M₂|Innendurchmesser bei M₂|Średnica wewnętrzna przy M₂
Délka tělesa|Dĺžka telesa|Body length|Körperlänge|Długość korpusu
Činné závity vč. ramen|Činné závity vr. ramien|Active coils incl. legs|Federnde Windungen inkl. Schenkel|Zwoje czynne z ramionami
Činné závity včetně vlivu ramen|Činné závity vrátane vplyvu ramien|Active coils including leg effect|Federnde Windungen mit Schenkeleinfluss|Zwoje czynne z uwzględnieniem ramion
Ohybové napětí s korekcí zakřivení|Ohybové napätie s korekciou zakrivenia|Bending stress with curvature correction|Biegespannung mit Krümmungskorrektur|Naprężenie gnące z korekcją krzywizny
Vnitřní průměr po navinutí|Vnútorný priemer po navinutí|Inner diameter after winding up|Innendurchmesser nach Aufwickeln|Średnica wewnętrzna po skręceniu
Talířové pružiny a jejich sady|Tanierové pružiny a ich sady|Disc springs and spring stacks|Tellerfedern und Federsäulen|Sprężyny talerzowe i ich zestawy
Řada DIN 2093|Rad DIN 2093|DIN 2093 series|Reihe DIN 2093|Szereg DIN 2093
Výška kužele (volná)|Výška kužeľa (voľná)|Cone height (free)|Federweg bis Planlage h₀|Wysokość stożka (swobodna)
Sada a stlačení|Sada a stlačenie|Stack and deflection|Federsäule und Federweg|Zestaw i ugięcie
Pružin paralelně v jedné skupině|Pružín paralelne v jednej skupine|Springs in parallel per group|Federn gleichsinnig je Paket|Sprężyn równolegle w grupie
Skupin sériově (střídavě)|Skupín sériovo (striedavo)|Groups in series (alternating)|Pakete wechselsinnig|Grup szeregowo (naprzemiennie)
Stlačení jedné pružiny (podíl h₀)|Stlačenie jednej pružiny (podiel h₀)|Deflection of one spring (fraction of h₀)|Federweg einer Feder (Anteil h₀)|Ugięcie jednej sprężyny (udział h₀)
Modul pružnosti|Modul pružnosti|Modulus of elasticity|Elastizitätsmodul|Moduł sprężystości
Tření mezi paralelními pružinami|Trenie medzi paralelnými pružinami|Friction between parallel springs|Reibung zwischen gleichsinnigen Federn|Tarcie między sprężynami równoległymi
Síla jedné pružiny|Sila jednej pružiny|Force of one spring|Kraft einer Feder|Siła jednej sprężyny
Síla sady|Sila sady|Stack force|Kraft der Federsäule|Siła zestawu
Zdvih sady|Zdvih sady|Stack deflection|Federweg der Säule|Ugięcie zestawu
Síla na doraz (s = h₀)|Sila na doraz (s = h₀)|Force when flat (s = h₀)|Kraft in Planlage (s = h₀)|Siła przy spłaszczeniu (s = h₀)
Tuhost (lokální, 1 pružina)|Tuhosť (lokálna, 1 pružina)|Stiffness (local, 1 spring)|Federrate (lokal, 1 Feder)|Sztywność (lokalna, 1 sprężyna)
Volná délka sady|Voľná dĺžka sady|Free length of stack|Unbelastete Säulenlänge|Długość swobodna zestawu
Délka sady ve stlačení|Dĺžka sady v stlačení|Stack length when compressed|Säulenlänge belastet|Długość zestawu po ugięciu
Rozměry|Rozmery|Dimensions|Abmessungen|Wymiary
Součinitele (Almen–László)|Súčinitele (Almen–László)|Coefficients (Almen–László)|Kennwerte (Almen–László)|Współczynniki (Almen–László)
Síla pružiny|Sila pružiny|Spring force|Federkraft|Siła sprężyny
Napětí na vnitřní horní hraně|Napätie na vnútornej hornej hrane|Stress at upper inner edge|Spannung an der oberen Innenkante|Naprężenie na górnej krawędzi wewnętrznej
Sada|Sada|Stack|Federsäule|Zestaw
Charakteristika sady F – s|Charakteristika sady F – s|Stack characteristic F – s|Kennlinie der Federsäule F – s|Charakterystyka zestawu F – s
Řez sadou|Rez sadou|Section through stack|Schnitt durch die Säule|Przekrój zestawu
Spirálové a listové pružiny|Špirálové a listové pružiny|Spiral and leaf springs|Spiral- und Blattfedern|Sprężyny spiralne i płaskie (resory)
Spirálová|Špirálová|Spiral|Spiralfeder|Spiralna
Jednolistová|Jednolistová|Single leaf|Einblattfeder|Jednopiórowa
Vrstvená půleliptická|Vrstvená polo-eliptická|Laminated semi-elliptic|Geschichtete Halbelliptikfeder|Resor półeliptyczny wielopiórowy
Pásek / list|Pások / list|Strip / leaf|Band / Blatt|Taśma / pióro
Šířka pásku / listu|Šírka pásky / listu|Strip / leaf width|Band- / Blattbreite|Szerokość taśmy / pióra
Činná délka pásku|Činná dĺžka pásky|Active strip length|Federnde Bandlänge|Czynna długość taśmy
Počet otáček (navinutí)|Počet otáčok (navinutie)|Number of turns (wind-up)|Anzahl Umdrehungen (Aufzug)|Liczba obrotów (nawinięcie)
Délka ramene / rozpětí|Dĺžka ramena / rozpätie|Arm length / span|Hebellänge / Stützweite|Długość ramienia / rozpiętość
Tvar listu|Tvar listu|Leaf shape|Blattform|Kształt pióra
Počet listů|Počet listov|Number of leaves|Anzahl der Blätter|Liczba piór
Moment při navinutí|Moment pri navinutí|Torque when wound|Moment im Aufzug|Moment po nawinięciu
Tuhost|Tuhosť|Stiffness|Federrate|Sztywność
Max. počet otáček (σ = σD)|Max. počet otáčok (σ = σD)|Max. number of turns (σ = σD)|Max. Umdrehungen (σ = σD)|Maks. liczba obrotów (σ = σD)
Energie pružiny|Energia pružiny|Spring energy|Federarbeit|Energia sprężyny
Moment spirálové pružiny (pásek vetknutý na obou koncích)|Moment špirálovej pružiny (páska votknutá na oboch koncoch)|Spiral spring torque (strip clamped at both ends)|Moment der Spiralfeder (beidseitig eingespannt)|Moment sprężyny spiralnej (taśma utwierdzona obustronnie)
Ohybové napětí ve vetknutí|Ohybové napätie vo votknutí|Bending stress at clamping|Biegespannung an der Einspannung|Naprężenie gnące w utwierdzeniu
Průhyb konce|Priehyb konca|Tip deflection|Durchbiegung am Ende|Ugięcie końca
Max. síla (σ = σD)|Max. sila (σ = σD)|Max. force (σ = σD)|Max. Kraft (σ = σD)|Maks. siła (σ = σD)
Průhyb uprostřed|Priehyb uprostred|Midspan deflection|Durchbiegung in der Mitte|Ugięcie w środku
Kuželová ozubená kola (přímé zuby)|Kužeľové ozubené kolesá (priame zuby)|Straight bevel gears|Kegelräder (geradverzahnt)|Koła zębate stożkowe (zęby proste)
Geometrie|Geometria|Geometry|Geometrie|Geometria
Vnější modul|Vonkajší modul|Outer transverse module|Äußerer Modul|Moduł zewnętrzny
Úhel os|Uhol osí|Shaft angle|Achswinkel|Kąt osi
Úhel záběru|Uhol záberu|Pressure angle|Eingriffswinkel|Kąt przyporu
Zatížení a materiál|Zaťaženie a materiál|Load and material|Belastung und Werkstoff|Obciążenie i materiał
Úhel roztečného kužele pastorku|Uhol roztečného kužeľa pastorka|Pinion pitch cone angle|Teilkegelwinkel Ritzel|Kąt stożka podziałowego zębnika
Úhel roztečného kužele kola|Uhol roztečného kužeľa kolesa|Wheel pitch cone angle|Teilkegelwinkel Rad|Kąt stożka podziałowego koła
Vnější roztečné průměry|Vonkajšie roztečné priemery|Outer pitch diameters|Äußere Teilkreisdurchmesser|Zewnętrzne średnice podziałowe
Hlavové průměry|Hlavové priemery|Tip diameters|Kopfkreisdurchmesser|Średnice wierzchołków
Střední roztečné průměry|Stredné roztečné priemery|Mean pitch diameters|Mittlere Teilkreisdurchmesser|Średnie średnice podziałowe
Vnější délka površky|Vonkajšia dĺžka povrchovej priamky|Outer cone distance|Äußere Teilkegellänge|Zewnętrzna długość tworzącej
Střední modul|Stredný modul|Mean module|Mittlerer Modul|Moduł średni
Náhradní počty zubů|Náhradné počty zubov|Virtual numbers of teeth|Ersatzzähnezahlen|Zastępcze liczby zębów
Obvodová síla|Obvodová sila|Tangential force|Umfangskraft|Siła obwodowa
Radiální síla pastorku|Radiálna sila pastorka|Pinion radial force|Radialkraft Ritzel|Siła promieniowa zębnika
Axiální síla pastorku|Axiálna sila pastorka|Pinion axial force|Axialkraft Ritzel|Siła osiowa zębnika
Napětí v patě (pastorek / kolo)|Napätie v päte (pastorok / koleso)|Root stress (pinion / wheel)|Zahnfußspannung (Ritzel / Rad)|Naprężenie u podstawy (zębnik / koło)
Úhly roztečných kuželů|Uhly roztečných kužeľov|Pitch cone angles|Teilkegelwinkel|Kąty stożków podziałowych
Síly v ozubení (na středním průměru)|Sily v ozubení (na strednom priemere)|Gear forces (at mean diameter)|Zahnkräfte (am mittleren Durchmesser)|Siły w zazębieniu (na średnicy średniej)
Napětí v patě (náhradní čelní kolo)|Napätie v päte (náhradné čelné koleso)|Root stress (virtual spur gear)|Zahnfußspannung (Ersatzstirnrad)|Naprężenie u podstawy (koło zastępcze)
Ohyb paty zubu – pastorek|Ohyb päty zuba – pastorok|Tooth root bending – pinion|Zahnfußbiegung – Ritzel|Zginanie u podstawy zęba – zębnik
Ohyb paty zubu – kolo|Ohyb päty zuba – koleso|Tooth root bending – wheel|Zahnfußbiegung – Rad|Zginanie u podstawy zęba – koło
Šnekové soukolí|Závitovkové súkolesie|Worm gear set|Schneckengetriebe|Przekładnia ślimakowa
Osový modul šneku|Osový modul závitovky|Worm axial module|Axialmodul der Schnecke|Moduł osiowy ślimaka
Součinitel průměru šneku|Súčiniteľ priemeru závitovky|Worm diameter factor|Formzahl der Schnecke|Współczynnik średnicy ślimaka
Počet chodů šneku|Počet chodov závitovky|Number of worm threads|Zähnezahl (Gänge) der Schnecke|Liczba zwojów ślimaka
Příkon na šneku|Príkon na závitovke|Input power at worm|Antriebsleistung an der Schnecke|Moc na ślimaku
Otáčky šneku|Otáčky závitovky|Worm speed|Schneckendrehzahl|Prędkość obrotowa ślimaka
Korekce tření (materiál, mazání)|Korekcia trenia (materiál, mazanie)|Friction correction (material, lubrication)|Reibungskorrektur (Werkstoff, Schmierung)|Korekta tarcia (materiał, smarowanie)
Ochlazovaná plocha skříně (0 = odhad)|Ochladzovaná plocha skrine (0 = odhad)|Housing cooling area (0 = estimate)|Kühlfläche des Gehäuses (0 = Schätzung)|Powierzchnia chłodzenia obudowy (0 = szacunek)
Součinitel přestupu tepla|Súčiniteľ prestupu tepla|Heat transfer coefficient|Wärmeübergangskoeffizient|Współczynnik przejmowania ciepła
Teplota okolí|Teplota okolia|Ambient temperature|Umgebungstemperatur|Temperatura otoczenia
Max. teplota oleje|Max. teplota oleja|Max. oil temperature|Max. Öltemperatur|Maks. temperatura oleju
Účinnost soukolí (šnek hnací)|Účinnosť súkolesia (závitovka hnacia)|Gear efficiency (worm driving)|Verzahnungswirkungsgrad (Schnecke treibend)|Sprawność przekładni (ślimak napędzający)
Samosvornost|Samosvornosť|Self-locking|Selbsthemmung|Samohamowność
Teplota oleje|Teplota oleja|Oil temperature|Öltemperatur|Temperatura oleju
Úhel stoupání šneku|Uhol stúpania závitovky|Worm lead angle|Mittensteigungswinkel|Kąt wzniosu ślimaka
Kluzná rychlost|Klzná rýchlosť|Sliding velocity|Gleitgeschwindigkeit|Prędkość poślizgu
Součinitel tření|Súčiniteľ trenia|Coefficient of friction|Reibungszahl|Współczynnik tarcia
Účinnost zpětného chodu|Účinnosť spätného chodu|Back-driving efficiency|Rückwärtswirkungsgrad|Sprawność biegu wstecznego
Výkon na kole (vč. ložisek 0,98)|Výkon na kolese (vr. ložísk 0,98)|Output power (incl. bearings 0.98)|Abtriebsleistung (inkl. Lager 0,98)|Moc na kole (z łożyskami 0,98)
Ztrátový výkon|Stratový výkon|Power loss|Verlustleistung|Moc tracona
Moment na kole|Moment na kolese|Wheel torque|Abtriebsmoment|Moment na kole
Otáčky kola|Otáčky kolesa|Wheel speed|Raddrehzahl|Prędkość obrotowa koła
Radiální síla|Radiálna sila|Radial force|Radialkraft|Siła promieniowa
Ochlazovaná plocha|Ochladzovaná plocha|Cooling area|Kühlfläche|Powierzchnia chłodzenia
Tepelná bilance|Tepelná bilancia|Thermal balance|Wärmebilanz|Bilans cieplny
Tepelná bilance (toil ≤ tmax)|Tepelná bilancia (toil ≤ tmax)|Thermal balance (toil ≤ tmax)|Wärmebilanz (toil ≤ tmax)|Bilans cieplny (toil ≤ tmax)
Účinnost a samosvornost|Účinnosť a samosvornosť|Efficiency and self-locking|Wirkungsgrad und Selbsthemmung|Sprawność i samohamowność
Síly|Sily|Forces|Kräfte|Siły
Ocelová lana a kladkostroje|Oceľové laná a kladkostroje|Wire ropes and hoist tackles|Drahtseile und Flaschenzüge|Liny stalowe i wielokrążki
Břemeno a kladkostroj|Bremeno a kladkostroj|Load and tackle|Last und Flaschenzug|Ładunek i wielokrążek
Hmotnost břemene (vč. háku)|Hmotnosť bremena (vr. háku)|Load mass (incl. hook)|Lastmasse (inkl. Haken)|Masa ładunku (z hakiem)
Dynamický součinitel|Dynamický súčiniteľ|Dynamic factor|Dynamikbeiwert|Współczynnik dynamiczny
Počet nosných průřezů lana (převod kladkostroje)|Počet nosných prierezov lana (prevod kladkostroja)|Number of rope falls (reeving ratio)|Anzahl tragender Seilstränge (Einscherung)|Liczba cięgien nośnych (przełożenie)
Účinnost jedné kladky|Účinnosť jednej kladky|Efficiency of one sheave|Wirkungsgrad einer Rolle|Sprawność jednego krążka
Lano a kladka|Lano a kladka|Rope and sheave|Seil und Seilrolle|Lina i krążek
Konstrukce lana|Konštrukcia lana|Rope construction|Seilkonstruktion|Konstrukcja liny
Průměr lana|Priemer lana|Rope diameter|Seildurchmesser|Średnica liny
Požadovaný stupeň bezpečnosti (skupina mechanismu)|Požadovaný stupeň bezpečnosti (skupina mechanizmu)|Required safety factor (mechanism group)|Erforderliche Sicherheit (Triebwerksgruppe)|Wymagany współczynnik bezpieczeństwa (grupa mechanizmu)
Průměr kladky / bubnu (k ose lana)|Priemer kladky / bubna (k osi lana)|Sheave / drum diameter (to rope axis)|Rollen- / Trommeldurchmesser (Seilmitte)|Średnica krążka / bębna (do osi liny)
Požadovaný poměr D/d|Požadovaný pomer D/d|Required D/d ratio|Erforderliches Verhältnis D/d|Wymagany stosunek D/d
Síla v laně|Sila v lane|Rope force|Seilzugkraft|Siła w linie
Stupeň bezpečnosti|Stupeň bezpečnosti|Safety factor|Sicherheitsfaktor|Współczynnik bezpieczeństwa
Stupeň bezpečnosti lana|Stupeň bezpečnosti lana|Rope safety factor|Seilsicherheit|Współczynnik bezpieczeństwa liny
Poměr D/d|Pomer D/d|D/d ratio|Verhältnis D/d|Stosunek D/d
Poměr D/d ≥ h|Pomer D/d ≥ h|D/d ratio ≥ h|Verhältnis D/d ≥ h|Stosunek D/d ≥ h
Účinnost kladkostroje|Účinnosť kladkostroja|Tackle efficiency|Flaschenzugwirkungsgrad|Sprawność wielokrążka
Min. síla při přetržení|Min. sila pri pretrhnutí|Minimum breaking force|Mindestbruchkraft|Minimalna siła zrywająca
Ohybové napětí drátů na kladce|Ohybové napätie drôtov na kladke|Wire bending stress on sheave|Drahtbiegespannung auf der Rolle|Naprężenie gnące drutów na krążku
Ohybové napětí drátu (Reuleaux)|Ohybové napätie drôtu (Reuleaux)|Wire bending stress (Reuleaux)|Drahtbiegespannung (Reuleaux)|Naprężenie gnące drutu (Reuleaux)
Hmotnost lana|Hmotnosť lana|Rope mass|Seilgewicht|Masa liny
Tíhová síla břemene (vč. dyn.)|Tiažová sila bremena (vr. dyn.)|Load weight (incl. dynamic)|Lastgewichtskraft (inkl. Dynamik)|Ciężar ładunku (z dynamiką)
Modifikovaná trvanlivost L_nmh (součinitel a_ISO)|Modifikovaná trvanlivosť L_nmh (súčiniteľ a_ISO)|Modified rating life L_nmh (factor a_ISO)|Erweiterte Lebensdauer L_nmh (Beiwert a_ISO)|Zmodyfikowana trwałość L_nmh (współczynnik a_ISO)
Viskozita oleje při provozní teplotě|Viskozita oleja pri prevádzkovej teplote|Oil viscosity at operating temperature|Ölviskosität bei Betriebstemperatur|Lepkość oleju w temperaturze pracy
Střední průměr ložiska (d + D)/2|Stredný priemer ložiska (d + D)/2|Bearing mean diameter (d + D)/2|Mittlerer Lagerdurchmesser (d + D)/2|Średnia średnica łożyska (d + D)/2
Čistota maziva|Čistota maziva|Lubricant cleanliness|Schmierstoffsauberkeit|Czystość smaru
Dvojice ložisek|Dvojica ložísk|Bearing pair|Lagerpaar|Para łożysk
Dvojice ložisek O / X|Dvojica ložísk O / X|Bearing pair O / X|Lagerpaar O / X|Para łożysk O / X
Ložisko|Ložisko|Bearing|Lager|Łożysko
Uspořádání|Usporiadanie|Arrangement|Anordnung|Układ
Radiální síla na ložisko A|Radiálna sila na ložisko A|Radial force on bearing A|Radialkraft auf Lager A|Siła promieniowa na łożysko A
Radiální síla na ložisko B|Radiálna sila na ložisko B|Radial force on bearing B|Radialkraft auf Lager B|Siła promieniowa na łożysko B
Vnější axiální síla (směr od A k B)|Vonkajšia axiálna sila (smer od A k B)|External axial force (direction A to B)|Äußere Axialkraft (Richtung A nach B)|Zewnętrzna siła osiowa (kierunek od A do B)
Provozní součinitel|Prevádzkový súčiniteľ|Application factor|Betriebsfaktor|Współczynnik eksploatacyjny
Modifikovaná trvanlivost v hodinách|Modifikovaná trvanlivosť v hodinách|Modified rating life in hours|Erweiterte Lebensdauer in Stunden|Zmodyfikowana trwałość w godzinach
Součinitel modifikace trvanlivosti|Súčiniteľ modifikácie trvanlivosti|Life modification factor|Lebensdauerbeiwert|Współczynnik modyfikacji trwałości
Poměr viskozit|Pomer viskozít|Viscosity ratio|Viskositätsverhältnis|Stosunek lepkości
Potřebná viskozita|Potrebná viskozita|Rated viscosity|Bezugsviskosität|Lepkość wymagana
Potřebná viskozita (ISO 281, příloha)|Potrebná viskozita (ISO 281, príloha)|Rated viscosity (ISO 281, annex)|Bezugsviskosität (ISO 281, Anhang)|Lepkość wymagana (ISO 281, załącznik)
Potřebná dynamická únosnost|Potrebná dynamická únosnosť|Required dynamic load rating|Erforderliche dynamische Tragzahl|Wymagana nośność dynamiczna
Trvanlivost ložiska A|Trvanlivosť ložiska A|Rating life of bearing A|Lebensdauer Lager A|Trwałość łożyska A
Trvanlivost ložiska B|Trvanlivosť ložiska B|Rating life of bearing B|Lebensdauer Lager B|Trwałość łożyska B
Indukovaná axiální síla A|Indukovaná axiálna sila A|Induced axial force A|Innere Axialkraft A|Indukowana siła osiowa A
Indukovaná axiální síla B|Indukovaná axiálna sila B|Induced axial force B|Innere Axialkraft B|Indukowana siła osiowa B
Axiální zatížení A|Axiálne zaťaženie A|Axial load A|Axiallast A|Obciążenie osiowe A
Axiální zatížení B|Axiálne zaťaženie B|Axial load B|Axiallast B|Obciążenie osiowe B
Ekvivalentní zatížení A|Ekvivalentné zaťaženie A|Equivalent load A|Äquivalente Belastung A|Obciążenie zastępcze A
Ekvivalentní zatížení B|Ekvivalentné zaťaženie B|Equivalent load B|Äquivalente Belastung B|Obciążenie zastępcze B
Indukovaná (vnitřní) axiální síla|Indukovaná (vnútorná) axiálna sila|Induced (internal) axial force|Innere (induzierte) Axialkraft|Indukowana (wewnętrzna) siła osiowa
Rozdělení axiálních sil|Rozdelenie axiálnych síl|Distribution of axial forces|Aufteilung der Axialkräfte|Rozkład sił osiowych
uspořádání O|usporiadanie O|O arrangement|O-Anordnung|układ O
uspořádání X|usporiadanie X|X arrangement|X-Anordnung|układ X
Trvanlivost|Trvanlivosť|Rating life|Lebensdauer|Trwałość
Upravená trvanlivost pro spolehlivost 90 %|Upravená trvanlivosť pre spoľahlivosť 90 %|Adjusted life for 90 % reliability|Angepasste Lebensdauer für 90 % Zuverlässigkeit|Trwałość skorygowana dla niezawodności 90 %
Kolo s vnitřním ozubením (planetové / korunové kolo)|Koleso s vnútorným ozubením (planétové / korunové koleso)|Internal gear (ring gear)|Hohlrad (Innenverzahnung)|Koło o uzębieniu wewnętrznym (koło koronowe)
Míra přes zuby|Miera cez zuby|Span measurement|Zahnweite|Pomiar przez zęby
Míra přes zuby Wk (k zubů)|Miera cez zuby Wk (k zubov)|Span measurement Wk (k teeth)|Zahnweite Wk (k Zähne)|Pomiar przez zęby Wk (k zębów)
Počet řad řetězu|Počet radov reťaze|Number of chain strands|Anzahl der Kettenstränge|Liczba rzędów łańcucha
Výkon 1 řemenu (orientačně)|Výkon 1 remeňa (orientačne)|Power per belt (approx.)|Leistung je Riemen (Richtwert)|Moc jednego pasa (orientacyjnie)
Součinitel úhlu opásání|Súčiniteľ uhla opásania|Arc of contact factor|Umschlingungsfaktor|Współczynnik kąta opasania
Potřebný počet řemenů|Potrebný počet remeňov|Required number of belts|Erforderliche Riemenanzahl|Wymagana liczba pasów
Počet řemenů z ≥ zreq|Počet remeňov z ≥ zreq|Number of belts z ≥ zreq|Riemenanzahl z ≥ zreq|Liczba pasów z ≥ zreq
Výkon jednoho řemenu (z dovolené síly F1,dov)|Výkon jedného remeňa (z dovolenej sily F1,dov)|Power per belt (from permissible force F1,perm)|Leistung je Riemen (aus zul. Kraft F1,zul)|Moc jednego pasa (z siły dopuszczalnej F1,dop)
Ohýbání plechu – rozvinutá délka, síla ohybu a stříhání|Ohýbanie plechu – rozvinutá dĺžka, sila ohybu a strihanie|Sheet metal bending – flat length, bending and shearing force|Blechbiegen – gestreckte Länge, Biege- und Schneidkraft|Gięcie blach – długość rozwinięcia, siła gięcia i cięcia
Plech|Plech|Sheet|Blech|Blacha
Tloušťka plechu|Hrúbka plechu|Sheet thickness|Blechdicke|Grubość blachy
Vnitřní poloměr ohybu|Vnútorný polomer ohybu|Inside bend radius|Innenbiegeradius|Wewnętrzny promień gięcia
Součinitel polohy neutrální vrstvy|Súčiniteľ polohy neutrálnej vrstvy|Neutral axis position factor|Korrekturfaktor der neutralen Faser|Współczynnik położenia warstwy obojętnej
Součinitel polohy neutrální vrstvy (DIN 6935, r/s ≤ 5)|Súčiniteľ polohy neutrálnej vrstvy (DIN 6935, r/s ≤ 5)|Neutral axis factor (DIN 6935, r/s ≤ 5)|Korrekturfaktor neutrale Faser (DIN 6935, r/s ≤ 5)|Współczynnik warstwy obojętnej (DIN 6935, r/s ≤ 5)
K-faktor (poloha neutrální vrstvy / s)|K-faktor (poloha neutrálnej vrstvy / s)|K-factor (neutral axis position / t)|K-Faktor (Lage der neutralen Faser / s)|Współczynnik K (położenie warstwy obojętnej / g)
K-faktor|K-faktor|K-factor|K-Faktor|Współczynnik K
Profil (vnější rozměry k průsečíkům)|Profil (vonkajšie rozmery k priesečníkom)|Profile (outside dimensions to intersections)|Profil (Außenmaße bis Schnittpunkt)|Profil (wymiary zewnętrzne do przecięć)
Délky ramen (oddělené mezerou / středníkem)|Dĺžky ramien (oddelené medzerou / bodkočiarkou)|Leg lengths (separated by space / semicolon)|Schenkellängen (durch Leerzeichen / Semikolon getrennt)|Długości ramion (oddzielone spacją / średnikiem)
Úhly ohybu – odklon od přímky [°] (záporné = opačný směr)|Uhly ohybu – odklon od priamky [°] (záporné = opačný smer)|Bend angles – deflection from straight [°] (negative = opposite)|Biegewinkel – Abweichung von der Geraden [°] (negativ = Gegenrichtung)|Kąty gięcia – odchylenie od prostej [°] (ujemne = przeciwnie)
Ohraňování a stříhání|Ohraňovanie a strihanie|Press braking and shearing|Abkanten und Schneiden|Gięcie na prasie krawędziowej i cięcie
Délka ohybové hrany|Dĺžka ohybovej hrany|Bend line length|Biegelänge|Długość linii gięcia
Šířka V-matrice (0 = doporučená)|Šírka V-matrice (0 = odporúčaná)|V-die opening (0 = recommended)|Gesenkweite (0 = empfohlen)|Szerokość matrycy V (0 = zalecana)
Šířka V-matrice|Šírka V-matrice|V-die opening|Gesenkweite|Szerokość matrycy V
Délka střihu (obvod výstřižku)|Dĺžka strihu (obvod výstrižku)|Cutting length (blank perimeter)|Schnittlänge (Umfang)|Długość cięcia (obwód wykroju)
Rozvinutá délka|Rozvinutá dĺžka|Flat length|Gestreckte Länge|Długość rozwinięcia
Síla ohybu (V-matrice)|Sila ohybu (V-matrica)|Bending force (V-die)|Biegekraft (V-Gesenk)|Siła gięcia (matryca V)
Součinitel DIN 6935|Súčiniteľ DIN 6935|DIN 6935 factor|Korrekturfaktor DIN 6935|Współczynnik DIN 6935
Min. délka příruby|Min. dĺžka príruby|Min. flange length|Min. Schenkellänge|Min. długość półki
Orientační min. poloměr|Orientačný min. polomer|Approximate min. radius|Richtwert Mindestbiegeradius|Orientacyjny min. promień
Poměr odpružení|Pomer odpruženia|Springback ratio|Rückfederungsverhältnis|Współczynnik sprężynowania
Poloměr po odpružení|Polomer po odpružení|Radius after springback|Radius nach Rückfederung|Promień po sprężynowaniu
Odpružení 1. ohybu (orientačně)|Odpruženie 1. ohybu (orientačne)|Springback of 1st bend (approx.)|Rückfederung 1. Biegung (Richtwert)|Sprężynowanie 1. gięcia (orientacyjnie)
Střižná síla|Strižná sila|Shearing force|Schneidkraft|Siła cięcia
Poloměr neutrální vrstvy|Polomer neutrálnej vrstvy|Neutral axis radius|Radius der neutralen Faser|Promień warstwy obojętnej
Vnitřní poloměr r ≥ rmin|Vnútorný polomer r ≥ rmin|Inside radius r ≥ rmin|Innenradius r ≥ rmin|Promień wewnętrzny r ≥ rmin
Délka neutrální vrstvy oblouku (bend allowance)|Dĺžka neutrálnej vrstvy oblúka (bend allowance)|Bend allowance|Bogenlänge der neutralen Faser|Długość łuku warstwy obojętnej (naddatek na gięcie)
Vyrovnání ohybu dle DIN 6935|Vyrovnanie ohybu podľa DIN 6935|Bend compensation per DIN 6935|Ausgleichswert nach DIN 6935|Wyrównanie gięcia wg DIN 6935
Odpružení|Odpruženie|Springback|Rückfederung|Sprężynowanie
Síla ohybu ve V-matrici|Sila ohybu vo V-matrici|Bending force in V-die|Biegekraft im V-Gesenk|Siła gięcia w matrycy V
Ohyby|Ohyby|Bends|Biegungen|Gięcia
Ohyb|Ohyb|Bend|Biegung|Gięcie
Odklon [°]|Odklon [°]|Deflection [°]|Abweichung [°]|Odchylenie [°]
Profil|Profil|Profile|Profil|Profil
Rozvin s čarami ohybu (pásmo oblouku)|Rozvin s čiarami ohybu (pásmo oblúka)|Flat pattern with bend lines (bend zone)|Abwicklung mit Biegelinien (Biegezone)|Rozwinięcie z liniami gięcia (strefa łuku)
Rozviny plášťů a přechodů|Rozvinutia plášťov a prechodov|Developments of shells and transitions|Abwicklungen von Mänteln und Übergängen|Rozwinięcia płaszczy i przejść
Seříznutá roura|Zrezaná rúra|Mitre-cut pipe|Schräg geschnittenes Rohr|Rura ścięta ukośnie
Komolý kužel|Zrezaný kužeľ|Truncated cone|Kegelstumpf|Stożek ścięty
Segmentové koleno|Segmentové koleno|Segmented elbow|Segmentkrümmer|Kolano segmentowe
T-kus / odbočka|T-kus / odbočka|Tee / branch|T-Stück / Abzweig|Trójnik / odgałęzienie
Y-kus (kalhoty)|Y-kus (nohavice)|Y-piece (breeches)|Hosenrohr (Y-Stück)|Trójnik Y (spodnie)
Přechod čtyřhran–kruh|Prechod štvorhran–kruh|Square-to-round transition|Übergang Rechteck–Rund|Przejście kwadrat–koło
Rozvinout na průměr|Rozvinúť na priemer|Develop on diameter|Abwickeln auf Durchmesser|Rozwinąć na średnicy
Vnější průměr roury|Vonkajší priemer rúry|Pipe outside diameter|Rohraußendurchmesser|Średnica zewnętrzna rury
Nejkratší výška površky|Najkratšia výška povrchovej priamky|Shortest generator height|Kürzeste Mantellinie|Najkrótsza tworząca
Úhel seříznutí (od kolmého řezu)|Uhol zrezania (od kolmého rezu)|Cut angle (from square cut)|Schnittwinkel (vom rechtwinkligen Schnitt)|Kąt ścięcia (od cięcia prostopadłego)
Dolní průměr (vnější)|Dolný priemer (vonkajší)|Bottom diameter (outside)|Unterer Durchmesser (außen)|Średnica dolna (zewnętrzna)
Horní průměr (vnější)|Horný priemer (vonkajší)|Top diameter (outside)|Oberer Durchmesser (außen)|Średnica górna (zewnętrzna)
Poloměr kolena (k ose)|Polomer kolena (k osi)|Elbow radius (to axis)|Krümmerradius (zur Achse)|Promień kolana (do osi)
Úhel kolena|Uhol kolena|Elbow angle|Krümmerwinkel|Kąt kolana
Počet segmentů (vč. 2 polovičních koncových)|Počet segmentov (vr. 2 polovičných koncových)|Number of segments (incl. 2 half end segments)|Anzahl Segmente (inkl. 2 halben Endsegmenten)|Liczba segmentów (z 2 połówkowymi końcowymi)
Průměr hlavní roury (vnější)|Priemer hlavnej rúry (vonkajší)|Main pipe diameter (outside)|Hauptrohrdurchmesser (außen)|Średnica rury głównej (zewnętrzna)
Excentricita odbočky|Excentricita odbočky|Branch eccentricity|Exzentrizität des Abzweigs|Mimośrodowość odgałęzienia
Úhel odbočky k hlavní rouře|Uhol odbočky k hlavnej rúre|Branch angle to main pipe|Abzweigwinkel zum Hauptrohr|Kąt odgałęzienia do rury głównej
Výška odbočky nad osou hlavní roury (na ose odbočky)|Výška odbočky nad osou hlavnej rúry (na osi odbočky)|Branch height above main pipe axis (along branch axis)|Abzweighöhe über Hauptrohrachse (auf der Abzweigachse)|Wysokość odgałęzienia nad osią rury głównej (w osi odgałęzienia)
Úhel větve od svislé osy|Uhol vetvy od zvislej osi|Branch angle from vertical axis|Winkel des Schenkels zur Senkrechten|Kąt odnogi od osi pionowej
Délka větve (od průsečíku os)|Dĺžka vetvy (od priesečníka osí)|Branch length (from axes intersection)|Schenkellänge (ab Achsschnittpunkt)|Długość odnogi (od przecięcia osi)
Délka kmene (od průsečíku os)|Dĺžka kmeňa (od priesečníka osí)|Trunk length (from axes intersection)|Stammlänge (ab Achsschnittpunkt)|Długość pnia (od przecięcia osi)
Čtyřhran – strana a (osa x)|Štvorhran – strana a (os x)|Rectangle – side a (x axis)|Rechteck – Seite a (x-Achse)|Prostokąt – bok a (oś x)
Čtyřhran – strana b (osa y)|Štvorhran – strana b (os y)|Rectangle – side b (y axis)|Rechteck – Seite b (y-Achse)|Prostokąt – bok b (oś y)
Průměr kruhu|Priemer kruhu|Circle diameter|Kreisdurchmesser|Średnica koła
Posun středu kruhu v x|Posun stredu kruhu v x|Circle centre offset in x|Versatz der Kreismitte in x|Przesunięcie środka koła w x
Posun středu kruhu v y|Posun stredu kruhu v y|Circle centre offset in y|Versatz der Kreismitte in y|Przesunięcie środka koła w y
Dělení kruhu na čtvrtinu|Delenie kruhu na štvrtinu|Circle divisions per quarter|Kreisteilung je Viertel|Podział koła na ćwiartkę
Délka rozvinu|Dĺžka rozvinu|Development length|Abwicklungslänge|Długość rozwinięcia
Max. výška površky|Max. výška povrchovej priamky|Max. generator height|Max. Mantellinienhöhe|Maks. wysokość tworzącej
Průměr rozvinu|Priemer rozvinu|Development diameter|Abwicklungsdurchmesser|Średnica rozwinięcia
Plocha rozvinu|Plocha rozvinu|Development area|Abwicklungsfläche|Pole rozwinięcia
Plocha rozvinu (1 kus)|Plocha rozvinu (1 kus)|Development area (1 piece)|Abwicklungsfläche (1 Stück)|Pole rozwinięcia (1 szt.)
Hmotnost|Hmotnosť|Mass|Masse|Masa
Hmotnost (1 kus)|Hmotnosť (1 kus)|Mass (1 piece)|Masse (1 Stück)|Masa (1 szt.)
Výška površky|Výška povrchovej priamky|Generator height|Mantellinienhöhe|Wysokość tworzącej
Souřadnice|Súradnice|Coordinates|Koordinaten|Współrzędne
obrys|obrys|outline|Kontur|obrys
Bod|Bod|Point|Punkt|Punkt
Rozvin pláště|Rozvin plášťa|Shell development|Mantelabwicklung|Rozwinięcie płaszcza
Vnější poloměr výseče|Vonkajší polomer výseku|Sector outer radius|Außenradius des Sektors|Promień zewnętrzny wycinka
Vnitřní poloměr výseče|Vnútorný polomer výseku|Sector inner radius|Innenradius des Sektors|Promień wewnętrzny wycinka
Středový úhel výseče|Stredový uhol výseku|Sector angle|Sektorwinkel|Kąt wycinka
Délka površky|Dĺžka povrchovej priamky|Slant height|Mantellinienlänge|Długość tworzącej
Poloviční vrcholový úhel|Polovičný vrcholový uhol|Half apex angle|Halber Öffnungswinkel|Połowa kąta wierzchołkowego
Tětiva vnějšího oblouku|Tetiva vonkajšieho oblúka|Chord of outer arc|Sehne des Außenbogens|Cięciwa łuku zewnętrznego
Površka a poloměry výseče|Povrchová priamka a polomery výseku|Slant height and sector radii|Mantellinie und Sektorradien|Tworząca i promienie wycinka
Středový úhel|Stredový uhol|Central angle|Mittelpunktswinkel|Kąt środkowy
Rozvin pláště kužele|Rozvin plášťa kužeľa|Cone shell development|Kegelmantelabwicklung|Rozwinięcie płaszcza stożka
Úhel řezu polovičního segmentu|Uhol rezu polovičného segmentu|Half-segment cut angle|Schnittwinkel des Halbsegments|Kąt cięcia segmentu połówkowego
Počet celých segmentů|Počet celých segmentov|Number of full segments|Anzahl ganzer Segmente|Liczba pełnych segmentów
Výška pol. segmentu vnitřní / vnější|Výška pol. segmentu vnútorná / vonkajšia|Half-segment height inner / outer|Halbsegmenthöhe innen / außen|Wysokość segmentu połówkowego wewn. / zewn.
Plocha celého segmentu|Plocha celého segmentu|Full segment area|Fläche des ganzen Segments|Pole pełnego segmentu
Hmotnost celého kolena|Hmotnosť celého kolena|Mass of whole elbow|Masse des ganzen Krümmers|Masa całego kolana
Úhel polovičního segmentu|Uhol polovičného segmentu|Half-segment angle|Winkel des Halbsegments|Kąt segmentu połówkowego
poloviční segment|polovičný segment|half segment|Halbsegment|segment połówkowy
celý segment|celý segment|full segment|ganzes Segment|pełny segment
Rozvin polovičního segmentu|Rozvin polovičného segmentu|Half-segment development|Abwicklung des Halbsegments|Rozwinięcie segmentu połówkowego
Rozvin celého segmentu|Rozvin celého segmentu|Full segment development|Abwicklung des ganzen Segments|Rozwinięcie pełnego segmentu
Pohled na koleno|Pohľad na koleno|Elbow view|Ansicht des Krümmers|Widok kolana
Délka površky odbočky min / max|Dĺžka povrchovej priamky odbočky min / max|Branch generator length min / max|Mantellinienlänge Abzweig min / max|Długość tworzącej odgałęzienia min / maks
Otvor – rozměr podél osy|Otvor – rozmer pozdĺž osi|Hole – length along axis|Ausschnitt – Länge entlang der Achse|Otwór – wymiar wzdłuż osi
Otvor – rozvinutá šířka po obvodu|Otvor – rozvinutá šírka po obvode|Hole – developed width around circumference|Ausschnitt – abgewickelte Breite am Umfang|Otwór – rozwinięta szerokość po obwodzie
Délka rozvinu odbočky|Dĺžka rozvinu odbočky|Branch development length|Abwicklungslänge des Abzweigs|Długość rozwinięcia odgałęzienia
Plocha otvoru (rozvinutá)|Plocha otvoru (rozvinutá)|Hole area (developed)|Ausschnittfläche (abgewickelt)|Pole otworu (rozwinięte)
Průnik válců|Prienik valcov|Intersection of cylinders|Durchdringung von Zylindern|Przenikanie walców
odbočka|odbočka|branch|Abzweig|odgałęzienie
otvor v hlavní rouře|otvor v hlavnej rúre|hole in main pipe|Ausschnitt im Hauptrohr|otwór w rurze głównej
Rozvin odbočky|Rozvin odbočky|Branch development|Abwicklung des Abzweigs|Rozwinięcie odgałęzienia
Rozvin otvoru v hlavní rouře|Rozvin otvoru v hlavnej rúre|Development of hole in main pipe|Abwicklung des Ausschnitts im Hauptrohr|Rozwinięcie otworu w rurze głównej
Úhel mezi větvemi|Uhol medzi vetvami|Angle between branches|Winkel zwischen den Schenkeln|Kąt między odnogami
Max. délka površky větve|Max. dĺžka povrchovej priamky vetvy|Max. branch generator length|Max. Mantellinienlänge des Schenkels|Maks. długość tworzącej odnogi
Min. délka površky větve|Min. dĺžka povrchovej priamky vetvy|Min. branch generator length|Min. Mantellinienlänge des Schenkels|Min. długość tworzącej odnogi
Délka površky kmene min / max|Dĺžka povrchovej priamky kmeňa min / max|Trunk generator length min / max|Mantellinienlänge Stamm min / max|Długość tworzącej pnia min / maks
Plocha kmene|Plocha kmeňa|Trunk area|Fläche des Stammes|Pole pnia
Hmotnost kmene|Hmotnosť kmeňa|Trunk mass|Masse des Stammes|Masa pnia
Rovinné průniky stejných průměrů|Rovinné prieniky rovnakých priemerov|Planar intersections of equal diameters|Ebene Durchdringungen gleicher Durchmesser|Płaskie przenikania równych średnic
větev|vetva|branch|Schenkel|odnoga
kmen|kmeň|trunk|Stamm|pień
Rozvin větve (2×)|Rozvin vetvy (2×)|Branch development (2×)|Abwicklung Schenkel (2×)|Rozwinięcie odnogi (2×)
Rozvin kmene|Rozvin kmeňa|Trunk development|Abwicklung des Stammes|Rozwinięcie pnia
Rozměry rozvinu (obalový obdélník)|Rozmery rozvinu (obalový obdĺžnik)|Development size (bounding rectangle)|Abwicklungsmaße (umschreibendes Rechteck)|Wymiary rozwinięcia (prostokąt opisany)
Počet trojúhelníků triangulace|Počet trojuholníkov triangulácie|Number of triangulation triangles|Anzahl der Triangulationsdreiecke|Liczba trójkątów triangulacji
Výška boční plochy (střed strany a)|Výška bočnej plochy (stred strany a)|Side face height (middle of side a)|Höhe der Seitenfläche (Mitte Seite a)|Wysokość ściany bocznej (środek boku a)
Triangulace|Triangulácia|Triangulation|Triangulation|Triangulacja
Skutečné délky hran (1. a 2. roh)|Skutočné dĺžky hrán (1. a 2. roh)|True edge lengths (1st and 2nd corner)|Wahre Kantenlängen (1. und 2. Ecke)|Rzeczywiste długości krawędzi (1. i 2. narożnik)
Úhel na kruhu [°]|Uhol na kruhu [°]|Angle on circle [°]|Winkel am Kreis [°]|Kąt na kole [°]
přechod (celý, šev uprostřed strany b)|prechod (celý, šev uprostred strany b)|transition (complete, seam at middle of side b)|Übergang (komplett, Naht Mitte Seite b)|przejście (całe, szew w środku boku b)
Rozvin přechodu (celý)|Rozvin prechodu (celý)|Transition development (complete)|Abwicklung des Übergangs (komplett)|Rozwinięcie przejścia (całe)
Půdorys|Pôdorys|Plan view|Draufsicht|Rzut z góry
Ohybové napětí σ2 ≤ 0,7·Rm|Ohybové napätie σ2 ≤ 0,7·Rm|Bending stress σ2 ≤ 0.7·Rm|Biegespannung σ2 ≤ 0,7·Rm|Naprężenie gnące σ2 ≤ 0,7·Rm
Vůle na trnu při M₂ (Di2 ≥ 1,1·Dd)|Vôľa na tŕni pri M₂ (Di2 ≥ 1,1·Dd)|Clearance on mandrel at M₂ (Di2 ≥ 1.1·Dd)|Spiel am Dorn bei M₂ (Di2 ≥ 1,1·Dd)|Luz na trzpieniu przy M₂ (Di2 ≥ 1,1·Dd)
Velikost D_e × D_i × t|Veľkosť D_e × D_i × t|Size D_e × D_i × t|Größe D_e × D_i × t|Wielkość D_e × D_i × t
Statické napětí ‖σOM‖ ≤ 1600 MPa (51CrV4)|Statické napätie ‖σOM‖ ≤ 1600 MPa (51CrV4)|Static stress ‖σOM‖ ≤ 1600 MPa (51CrV4)|Statische Spannung ‖σOM‖ ≤ 1600 MPa (51CrV4)|Naprężenie statyczne ‖σOM‖ ≤ 1600 MPa (51CrV4)
Stlačení s ≤ 0,75·h₀ (doporučení DIN 2093)|Stlačenie s ≤ 0,75·h₀ (odporúčanie DIN 2093)|Deflection s ≤ 0.75·h₀ (DIN 2093 recommendation)|Federweg s ≤ 0,75·h₀ (Empfehlung DIN 2093)|Ugięcie s ≤ 0,75·h₀ (zalecenie DIN 2093)
Průhyb obdélníkového listu|Priehyb obdĺžnikového listu|Deflection of rectangular leaf|Durchbiegung der Rechteckblattfeder|Ugięcie pióra prostokątnego
Průhyb trojúhelníkového listu|Priehyb trojuholníkového listu|Deflection of triangular leaf|Durchbiegung der Dreieckblattfeder|Ugięcie pióra trójkątnego
Vrstvená půleliptická pružina (odstupňované listy, náhrada trojúhelníkovou deskou)|Vrstvená polo-eliptická pružina (odstupňované listy, náhrada trojuholníkovou doskou)|Laminated semi-elliptic spring (graduated leaves, equivalent triangular plate)|Geschichtete Halbelliptikfeder (gestufte Blätter, Ersatz-Dreieckplatte)|Resor półeliptyczny (pióra stopniowane, zastępcza płyta trójkątna)
Průměry šneku d₁ / da1 / df1|Priemery závitovky d₁ / da1 / df1|Worm diameters d₁ / da1 / df1|Schneckendurchmesser d₁ / da1 / df1|Średnice ślimaka d₁ / da1 / df1
Průměry kola d₂ / da2 / df2|Priemery kolesa d₂ / da2 / df2|Wheel diameters d₂ / da2 / df2|Raddurchmesser d₂ / da2 / df2|Średnice koła d₂ / da2 / df2
Součinitele X, Y (ISO 281, radiální kuličková ložiska)|Súčinitele X, Y (ISO 281, radiálne guľkové ložiská)|Factors X, Y (ISO 281, radial ball bearings)|Faktoren X, Y (ISO 281, Radial-Rillenkugellager)|Współczynniki X, Y (ISO 281, łożyska kulkowe poprzeczne)
Součinitel aISO (ISO 281:2007)|Súčiniteľ aISO (ISO 281:2007)|Factor aISO (ISO 281:2007)|Beiwert aISO (ISO 281:2007)|Współczynnik aISO (ISO 281:2007)
Dovolené napětí v krutu|Dovolené napätie v krute|Permissible torsional stress|Zulässige Torsionsspannung|Dopuszczalne naprężenie skręcające
Průměr z pevnosti v krutu|Priemer z pevnosti v krute|Diameter from torsional strength|Durchmesser aus Torsionsfestigkeit|Średnica z wytrzymałości na skręcanie
Průměr z torzní tuhosti|Priemer z torznej tuhosti|Diameter from torsional stiffness|Durchmesser aus Torsionssteifigkeit|Średnica ze sztywności skrętnej
Zvolený normalizovaný průměr|Zvolený normalizovaný priemer|Selected standard diameter|Gewählter Normdurchmesser|Wybrana średnica znormalizowana
Čelní modul a úhel záběru|Čelný modul a uhol záberu|Transverse module and pressure angle|Stirnmodul und Stirneingriffswinkel|Moduł czołowy i kąt przyporu
Patní průměry|Pätné priemery|Root diameters|Fußkreisdurchmesser|Średnice podstaw
Základní průměry|Základné priemery|Base diameters|Grundkreisdurchmesser|Średnice zasadnicze
Součinitel trvání záběru profilu|Súčiniteľ trvania záberu profilu|Transverse contact ratio|Profilüberdeckung|Wskaźnik przyporu czołowego
Součinitel trvání záběru kroku|Súčiniteľ trvania záberu kroku|Overlap ratio|Sprungüberdeckung|Wskaźnik przyporu poskokowego
Krouticí moment na pastorku|Krútiaci moment na pastorku|Pinion torque|Ritzeldrehmoment|Moment skręcający na zębniku
Součinitel tvaru a koncentrace napětí (náhradní počet zubů zn)|Súčiniteľ tvaru a koncentrácie napätia (náhradný počet zubov zn)|Form and stress correction factor (virtual number of teeth zn)|Kopffaktor (Ersatzzähnezahl zn)|Współczynnik kształtu i koncentracji (zastępcza liczba zębów zn)
Součinitele záběru a sklonu|Súčinitele záberu a sklonu|Contact ratio and helix factors|Überdeckungs- und Schrägenfaktor|Współczynniki przyporu i pochylenia
Napětí v patě zubu|Napätie v päte zuba|Tooth root stress|Zahnfußspannung|Naprężenie u podstawy zęba
Bezpečnost v ohybu|Bezpečnosť v ohybe|Bending safety factor|Zahnfußsicherheit|Bezpieczeństwo na zginanie
Napětí v dotyku (Hertz)|Napätie v dotyku (Hertz)|Contact stress (Hertz)|Flankenpressung (Hertz)|Naprężenie stykowe (Hertz)
Bezpečnost v dotyku|Bezpečnosť v dotyku|Contact safety factor|Grübchensicherheit|Bezpieczeństwo stykowe
Rozměry kol [mm]|Rozmery kolies [mm]|Gear dimensions [mm]|Radabmessungen [mm]|Wymiary kół [mm]
Porovnání modulů|Porovnanie modulov|Module comparison|Modulvergleich|Porównanie modułów
Roztečné průměry řetězových kol|Roztečné priemery reťazových kolies|Sprocket pitch diameters|Teilkreisdurchmesser der Kettenräder|Średnice podziałowe kół łańcuchowych
Střední rychlost řetězu|Stredná rýchlosť reťaze|Mean chain speed|Mittlere Kettengeschwindigkeit|Średnia prędkość łańcucha
Tahová (užitečná) síla|Ťahová (užitočná) sila|Tensile (useful) force|Zugkraft (Nutzkraft)|Siła użyteczna
Odstředivá síla|Odstredivá sila|Centrifugal force|Fliehkraft|Siła odśrodkowa
Počet článků|Počet článkov|Number of links|Gliederzahl|Liczba ogniw
Úhel opásání malého kola|Uhol opásania malého kolesa|Wrap angle of small sprocket|Umschlingungswinkel kleines Rad|Kąt opasania małego koła
Porovnání řetězů|Porovnanie reťazí|Chain comparison|Kettenvergleich|Porównanie łańcuchów
Teoretická délka řemenu|Teoretická dĺžka remeňa|Theoretical belt length|Theoretische Riemenlänge|Teoretyczna długość pasa
Normalizovaná délka a skutečná osová vzdálenost|Normalizovaná dĺžka a skutočná osová vzdialenosť|Standard length and actual centre distance|Normlänge und tatsächlicher Achsabstand|Długość znormalizowana i rzeczywista odległość osi
Úhel opásání malé řemenice|Uhol opásania malej remenice|Wrap angle of small pulley|Umschlingungswinkel kleine Scheibe|Kąt opasania małego koła pasowego
Eytelweinův vztah|Eytelweinov vzťah|Eytelwein equation|Eytelwein-Gleichung|Wzór Eytelweina
Síla v tažné větvi (na 1 řemen)|Sila v ťažnej vetve (na 1 remeň)|Tight side force (per belt)|Trumkraft Lasttrum (je Riemen)|Siła w cięgnie czynnym (na 1 pas)
Síla v odlehčené větvi (na 1 řemen)|Sila v odľahčenej vetve (na 1 remeň)|Slack side force (per belt)|Trumkraft Leertrum (je Riemen)|Siła w cięgnie biernym (na 1 pas)
Předpětí jednoho řemenu|Predpätie jedného remeňa|Pretension of one belt|Vorspannkraft je Riemen|Napięcie wstępne jednego pasa
Frekvence ohybů|Frekvencia ohybov|Bending frequency|Biegefrequenz|Częstotliwość zginania
Roztečné průměry řemenic|Roztečné priemery remeníc|Pulley pitch diameters|Wirkdurchmesser der Scheiben|Średnice skuteczne kół pasowych
Teoretická roztečná délka|Teoretická roztečná dĺžka|Theoretical pitch length|Theoretische Wirklänge|Teoretyczna długość skuteczna
Počet zubů řemenu a délka|Počet zubov remeňa a dĺžka|Number of belt teeth and length|Zähnezahl und Länge des Riemens|Liczba zębów pasa i długość
Úhel opásání a zuby v záběru|Uhol opásania a zuby v zábere|Wrap angle and teeth in mesh|Umschlingungswinkel und eingreifende Zähne|Kąt opasania i zęby w zazębieniu
Síly ve větvích|Sily vo vetvách|Belt side forces|Trumkräfte|Siły w cięgnach
`;
  const dict = {};
  RAW.trim().split('\n').forEach((line) => {
    const p = line.split('|');
    if (p.length === 5) dict[p[0].trim()] = { sk: p[1].trim(), en: p[2].trim(), de: p[3].trim(), pl: p[4].trim() };
  });
  SK.i18n.add(dict);
})();
