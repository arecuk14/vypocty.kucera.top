/* ==========================================================================
   Strojařské výpočty – SLOVNÍK (4. část): průřezy, vzpěr, nosníky, síly, svary, šrouby, tolerance, převodníky
   Formát řádku:  čeština | slovenčina | english | deutsch | polski
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const RAW = `
Skutečná bezpečnost|Skutočná bezpečnosť|Actual safety factor|Vorhandene Sicherheit|Rzeczywisty współczynnik bezpieczeństwa
Potřebná plocha|Potrebná plocha|Required area|Erforderliche Fläche|Wymagane pole
Minimální průměr|Minimálny priemer|Minimum diameter|Mindestdurchmesser|Minimalna średnica
Úhel roviny zatížení od svislice|Uhol roviny zaťaženia od zvislice|Load plane angle from vertical|Winkel der Lastebene zur Senkrechten|Kąt płaszczyzny obciążenia od pionu
Posouvající síla (v rovině zatížení)|Posúvajúca sila (v rovine zaťaženia)|Shear force (in load plane)|Querkraft (in der Lastebene)|Siła tnąca (w płaszczyźnie obciążenia)
Charakteristiky válcovaného profilu|Charakteristiky valcovaného profilu|Rolled section properties|Querschnittswerte des Walzprofils|Charakterystyki kształtownika walcowanego
Dovolené napětí v ohybu|Dovolené napätie v ohybe|Permissible bending stress|Zulässige Biegespannung|Dopuszczalne naprężenie gnące
Potřebný průřezový modul|Potrebný prierezový modul|Required section modulus|Erforderliches Widerstandsmoment|Wymagany wskaźnik wytrzymałości
Okolní velikosti řady IPE|Okolité veľkosti radu IPE|Neighbouring IPE sizes|Benachbarte IPE-Größen|Sąsiednie wielkości IPE
Tloušťka pásnic|Hrúbka pásnic|Flange thickness|Flanschdicke|Grubość półek
Redukovaný moment|Redukovaný moment|Equivalent moment|Vergleichsmoment|Moment zredukowany
Metoda posouzení|Metóda posúdenia|Assessment method|Nachweisverfahren|Metoda sprawdzenia
Křivka vzpěrnosti|Krivka vzpernosti|Buckling curve|Knicklinie|Krzywa wyboczeniowa
Excentricita síly (0 = centrický tlak)|Excentricita sily (0 = centrický tlak)|Force eccentricity (0 = concentric compression)|Exzentrizität der Kraft (0 = zentrischer Druck)|Mimośród siły (0 = ściskanie osiowe)
Poměrná štíhlost (EN)|Pomerná štíhlosť (EN)|Relative slenderness (EN)|Bezogener Schlankheitsgrad (EN)|Smukłość względna (EN)
Poměrná štíhlost|Pomerná štíhlosť|Relative slenderness|Bezogener Schlankheitsgrad|Smukłość względna
Součinitel vzpěrnosti (EN)|Súčiniteľ vzpernosti (EN)|Buckling reduction factor (EN)|Abminderungsbeiwert (EN)|Współczynnik wyboczeniowy (EN)
Součinitel vzpěrnosti (křivka b, α = 0,34)|Súčiniteľ vzpernosti (krivka b, α = 0,34)|Buckling reduction factor (curve b, α = 0.34)|Abminderungsbeiwert (Knicklinie b, α = 0,34)|Współczynnik wyboczeniowy (krzywa b, α = 0,34)
Vzpěrná únosnost (EN)|Vzperná únosnosť (EN)|Buckling resistance (EN)|Biegeknickbeanspruchbarkeit (EN)|Nośność na wyboczenie (EN)
Vzpěrná únosnost|Vzperná únosnosť|Buckling resistance|Knicktragfähigkeit|Nośność na wyboczenie
Minimální kvadratický moment a poloměr setrvačnosti|Minimálny kvadratický moment a polomer zotrvačnosti|Minimum second moment and radius of gyration|Minimales Flächenträgheitsmoment und Trägheitsradius|Minimalny moment bezwładności i promień bezwładności
Vzpěrná (redukovaná) délka|Vzperná (redukovaná) dĺžka|Buckling (effective) length|Knicklänge|Długość wyboczeniowa
Nosníky staticky určité i neurčité|Nosníky staticky určité aj neurčité|Statically determinate and indeterminate beams|Statisch bestimmte und unbestimmte Träger|Belki statycznie wyznaczalne i niewyznaczalne
Nosník a podpory|Nosník a podpery|Beam and supports|Träger und Auflager|Belka i podpory
Celková délka nosníku|Celková dĺžka nosníka|Total beam length|Gesamtlänge des Trägers|Całkowita długość belki
Poloha podpory A (kloub)|Poloha podpery A (kĺb)|Position of support A (pin)|Lage des Auflagers A (Gelenk)|Położenie podpory A (przegub)
Poloha podpory B|Poloha podpery B|Position of support B|Lage des Auflagers B|Położenie podpory B
Poloha podpory C|Poloha podpery C|Position of support C|Lage des Auflagers C|Położenie podpory C
Počet osamělých sil|Počet osamelých síl|Number of point loads|Anzahl der Einzellasten|Liczba sił skupionych
Počet spojitých zatížení|Počet spojitých zaťažení|Number of distributed loads|Anzahl der Streckenlasten|Liczba obciążeń ciągłych
Počet osamělých momentů|Počet osamelých momentov|Number of point moments|Anzahl der Einzelmomente|Liczba momentów skupionych
Poloha síly F1|Poloha sily F1|Position of force F1|Lage der Kraft F1|Położenie siły F1
Poloha síly F2|Poloha sily F2|Position of force F2|Lage der Kraft F2|Położenie siły F2
Poloha síly F3|Poloha sily F3|Position of force F3|Lage der Kraft F3|Położenie siły F3
Poloha síly F4|Poloha sily F4|Position of force F4|Lage der Kraft F4|Położenie siły F4
Spojité zatížení 1|Spojité zaťaženie 1|Distributed load 1|Streckenlast 1|Obciążenie ciągłe 1
Spojité zatížení 2|Spojité zaťaženie 2|Distributed load 2|Streckenlast 2|Obciążenie ciągłe 2
začátek|začiatok|start|Anfang|początek
konec|koniec|end|Ende|koniec
Začátek zatížení 1|Začiatok zaťaženia 1|Start of load 1|Anfang Last 1|Początek obciążenia 1
Konec zatížení 1|Koniec zaťaženia 1|End of load 1|Ende Last 1|Koniec obciążenia 1
Začátek zatížení 2|Začiatok zaťaženia 2|Start of load 2|Anfang Last 2|Początek obciążenia 2
Konec zatížení 2|Koniec zaťaženia 2|End of load 2|Ende Last 2|Koniec obciążenia 2
Moment M1 (+ proti směru hodin)|Moment M1 (+ proti smeru hodín)|Moment M1 (+ counter-clockwise)|Moment M1 (+ gegen den Uhrzeigersinn)|Moment M1 (+ przeciwnie do ruchu wskazówek)
Moment M2 (+ proti směru hodin)|Moment M2 (+ proti smeru hodín)|Moment M2 (+ counter-clockwise)|Moment M2 (+ gegen den Uhrzeigersinn)|Moment M2 (+ przeciwnie do ruchu wskazówek)
Poloha momentu M1|Poloha momentu M1|Position of moment M1|Lage des Moments M1|Położenie momentu M1
Poloha momentu M2|Poloha momentu M2|Position of moment M2|Lage des Moments M2|Położenie momentu M2
Zahrnout vlastní tíhu nosníku|Zahrnúť vlastnú tiaž nosníka|Include beam self-weight|Eigengewicht des Trägers berücksichtigen|Uwzględnić ciężar własny belki
Max. napětí|Max. napätie|Max. stress|Max. Spannung|Maks. naprężenie
Max. natočení|Max. natočenie|Max. rotation|Max. Verdrehung|Maks. kąt obrotu
Pevnost (σ ≤ Re/k)|Pevnosť (σ ≤ Re/k)|Strength (σ ≤ Re/k)|Festigkeit (σ ≤ Re/k)|Wytrzymałość (σ ≤ Re/k)
Metoda řešení|Metóda riešenia|Solution method|Lösungsverfahren|Metoda rozwiązania
Maximální ohybový moment|Maximálny ohybový moment|Maximum bending moment|Maximales Biegemoment|Maksymalny moment zginający
Schéma nosníku a zatížení|Schéma nosníka a zaťaženia|Beam and load diagram|Träger- und Lastschema|Schemat belki i obciążenia
Natočení φ(x)|Natočenie φ(x)|Rotation φ(x)|Verdrehung φ(x)|Kąt obrotu φ(x)
Složky sil do os|Zložky síl do osí|Force components along axes|Kraftkomponenten in Achsrichtung|Składowe sił na osie
Součet složek|Súčet zložiek|Sum of components|Summe der Komponenten|Suma składowych
Velikost výslednice|Veľkosť výslednice|Resultant magnitude|Betrag der Resultierenden|Wartość wypadkowej
Směr výslednice|Smer výslednice|Resultant direction|Richtung der Resultierenden|Kierunek wypadkowej
Rovnovážná síla (equilibranta)|Rovnovážna sila (equilibranta)|Equilibrant force|Gleichgewichtskraft|Siła równoważąca
Rozklad sil do os|Rozklad síl do osí|Resolution of forces into axes|Zerlegung der Kräfte in Achsen|Rozkład sił na osie
Rozklad tíhy – kolmo k rovině|Rozklad tiaže – kolmo na rovinu|Weight component – normal to plane|Gewichtskomponente – senkrecht zur Ebene|Składowa ciężaru – prostopadle do płaszczyzny
Rozklad tíhy – rovnoběžně s rovinou|Rozklad tiaže – rovnobežne s rovinou|Weight component – parallel to plane|Gewichtskomponente – parallel zur Ebene|Składowa ciężaru – równolegle do płaszczyzny
Síla pro rovnoměrný pohyb NAHORU|Sila pre rovnomerný pohyb HORE|Force for uniform motion UP|Kraft für gleichförmige Bewegung NACH OBEN|Siła dla ruchu jednostajnego W GÓRĘ
Síla pro rovnoměrný pohyb DOLŮ|Sila pre rovnomerný pohyb DOLU|Force for uniform motion DOWN|Kraft für gleichförmige Bewegung NACH UNTEN|Siła dla ruchu jednostajnego W DÓŁ
Podmínka samosvornosti|Podmienka samosvornosti|Self-locking condition|Selbsthemmungsbedingung|Warunek samohamowności
Účinnost zdvihu po rovině|Účinnosť zdvihu po rovine|Efficiency of lifting on incline|Wirkungsgrad beim Heben auf der Ebene|Sprawność podnoszenia po równi
Brzdná (přidržovací) síla|Brzdná (pridržiavacia) sila|Braking (holding) force|Halte- (Brems-)kraft|Siła hamująca (przytrzymująca)
Zrychlení volně puštěného tělesa|Zrýchlenie voľne pusteného telesa|Acceleration of released body|Beschleunigung des freigegebenen Körpers|Przyspieszenie swobodnie puszczonego ciała
Tupé svary|Tupé zvary|Butt welds|Stumpfnähte|Spoiny czołowe
Průvar|Prievar|Penetration|Durchschweißung|Przetop
Příprava svarových ploch|Príprava zvarových plôch|Weld edge preparation|Nahtvorbereitung|Przygotowanie brzegów
Účinná výška (hloubka průvaru)|Účinná výška (hĺbka prievaru)|Effective throat (penetration depth)|Wirksame Nahtdicke (Einbrandtiefe)|Grubość obliczeniowa (głębokość przetopu)
S náběhovými a výběhovými plechy (l_ef = l)|S nábehovými a výbehovými plechmi (l_ef = l)|With run-on/run-off plates (l_ef = l)|Mit An- und Auslaufblechen (l_ef = l)|Z płytkami wybiegowymi (l_ef = l)
Úhel rozevření|Uhol rozovretia|Groove angle|Öffnungswinkel|Kąt rowka
Mezera v kořeni|Medzera v koreni|Root gap|Stegabstand|Odstęp w grani
Otupení|Otupenie|Root face|Steghöhe|Próg
Ohybový moment z roviny plechu|Ohybový moment z roviny plechu|Out-of-plane bending moment|Biegemoment aus der Blechebene|Moment zginający z płaszczyzny blachy
Materiál a součinitele|Materiál a súčinitele|Material and factors|Werkstoff und Beiwerte|Materiał i współczynniki
Mez pevnosti|Medza pevnosti|Tensile strength|Zugfestigkeit|Wytrzymałość na rozciąganie
Mez kluzu|Medza klzu|Yield strength|Streckgrenze|Granica plastyczności
Korelační součinitel|Korelačný súčiniteľ|Correlation factor|Korrelationsbeiwert|Współczynnik korelacji
Dílčí součinitel svarů|Čiastkový súčiniteľ zvarov|Partial factor for welds|Teilsicherheitsbeiwert für Schweißnähte|Współczynnik częściowy dla spoin
Redukce dle jakosti svaru|Redukcia podľa akosti zvaru|Reduction for weld quality|Abminderung nach Nahtgüte|Redukcja wg jakości spoiny
Plocha úkosu|Plocha úkosu|Groove area|Nahtquerschnitt|Pole rowka
Hmotnost svarového kovu|Hmotnosť zvarového kovu|Weld metal mass|Schweißgutmasse|Masa stopiwa
Spotřeba na 1 m svaru|Spotreba na 1 m zvaru|Consumption per 1 m of weld|Verbrauch je 1 m Naht|Zużycie na 1 m spoiny
Úplný průvar – únosnost rovna základnímu materiálu (EN 1993-1-8, 4.7.1)|Úplný prievar – únosnosť rovná základnému materiálu (EN 1993-1-8, 4.7.1)|Full penetration – resistance equal to base metal (EN 1993-1-8, 4.7.1)|Volle Durchschweißung – Tragfähigkeit wie Grundwerkstoff (EN 1993-1-8, 4.7.1)|Pełny przetop – nośność równa materiałowi rodzimemu (EN 1993-1-8, 4.7.1)
Plocha úkosu a hmotnost svarového kovu (vč. převýšení 10 %)|Plocha úkosu a hmotnosť zvarového kovu (vr. prevýšenia 10 %)|Groove area and weld metal mass (incl. 10 % reinforcement)|Nahtquerschnitt und Schweißgutmasse (inkl. 10 % Überhöhung)|Pole rowka i masa stopiwa (z nadlewem 10 %)
Koutové svary – přímé|Kútové zvary – priame|Fillet welds – straight|Kehlnähte – gerade|Spoiny pachwinowe – proste
Navrhovat|Navrhovať|Design for|Auslegen|Projektować
Tloušťka připojené stěny (stojiny)|Hrúbka pripojenej steny (stojiny)|Attached wall (web) thickness|Dicke der angeschlossenen Wand (Steg)|Grubość przyłączonej ścianki (środnika)
Odečíst koncové krátery (l_ef = l − 2a)|Odpočítať koncové krátery (l_ef = l − 2a)|Deduct end craters (l_ef = l − 2a)|Endkrater abziehen (l_ef = l − 2a)|Odjąć kratery końcowe (l_ef = l − 2a)
Smyková síla podél svarů|Šmyková sila pozdĺž zvarov|Shear force along welds|Schubkraft längs der Nähte|Siła ścinająca wzdłuż spoin
Ohybový moment stěny|Ohybový moment steny|Wall bending moment|Biegemoment der Wand|Moment zginający ścianki
Smyk kolmý|Šmyk kolmý|Transverse shear|Schub senkrecht|Ścinanie prostopadłe
Účinná výška|Účinná výška|Effective throat|Wirksame Nahtdicke|Grubość obliczeniowa
Účinná výška svarů|Účinná výška zvarov|Effective weld throat|Wirksame Nahtdicke|Grubość obliczeniowa spoin
Odvěsna|Odvesna|Leg length|Schenkellänge|Długość boku spoiny
Únosnost na 1 mm|Únosnosť na 1 mm|Resistance per 1 mm|Tragfähigkeit je 1 mm|Nośność na 1 mm
Srovnávací napětí √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ fu/(βwγM2)|Porovnávacie napätie √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ fu/(βwγM2)|Equivalent stress √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ fu/(βwγM2)|Vergleichsspannung √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ fu/(βwγM2)|Naprężenie zastępcze √(σ⊥² + 3(τ⊥² + τ∥²)) ≤ fu/(βwγM2)
Kolmé napětí σ⊥ ≤ 0,9·fu/γM2|Kolmé napätie σ⊥ ≤ 0,9·fu/γM2|Normal stress σ⊥ ≤ 0.9·fu/γM2|Normalspannung σ⊥ ≤ 0,9·fu/γM2|Naprężenie normalne σ⊥ ≤ 0,9·fu/γM2
Minimální délka lef ≥ max(30 mm; 6a)|Minimálna dĺžka lef ≥ max(30 mm; 6a)|Minimum length lef ≥ max(30 mm; 6a)|Mindestlänge lef ≥ max(30 mm; 6a)|Minimalna długość lef ≥ max(30 mm; 6a)
Účinná délka a plocha svarů|Účinná dĺžka a plocha zvarov|Effective weld length and area|Wirksame Nahtlänge und -fläche|Długość i pole obliczeniowe spoin
Rozklad síly|Rozklad sily|Force resolution|Kraftzerlegung|Rozkład siły
Složky napětí v účinném průřezu svaru|Zložky napätia v účinnom priereze zvaru|Stress components in weld throat section|Spannungskomponenten im Nahtquerschnitt|Składowe naprężeń w przekroju obliczeniowym spoiny
Podmínka pro kolmé napětí|Podmienka pre kolmé napätie|Normal stress condition|Bedingung für die Normalspannung|Warunek dla naprężenia normalnego
Zjednodušená metoda (4.5.3.3)|Zjednodušená metóda (4.5.3.3)|Simplified method (4.5.3.3)|Vereinfachtes Verfahren (4.5.3.3)|Metoda uproszczona (4.5.3.3)
Obvodový svar kruhové trubky / čepu|Obvodový zvar kruhovej rúrky / čapu|Circumferential weld of tube / pin|Umlaufende Naht an Rundrohr / Bolzen|Spoina obwodowa rury / sworznia
Posouvající síla|Posúvajúca sila|Shear force|Querkraft|Siła tnąca
Napětí kolmé k rovině styku|Napätie kolmé na rovinu styku|Stress normal to contact plane|Spannung senkrecht zur Anschlussebene|Naprężenie prostopadłe do płaszczyzny styku
Napětí kolmé k rovině styku v rohu|Napätie kolmé na rovinu styku v rohu|Normal stress at corner|Spannung senkrecht zur Anschlussebene in der Ecke|Naprężenie prostopadłe do płaszczyzny styku w narożu
Smyk ve svaru|Šmyk vo zvare|Shear in weld|Schub in der Naht|Ścinanie w spoinie
Charakteristiky prstencového svaru (tenký prstenec průměru Dw = D + a)|Charakteristiky prstencového zvaru (tenký prstenec priemeru Dw = D + a)|Ring weld properties (thin ring of diameter Dw = D + a)|Querschnittswerte der Ringnaht (dünner Ring Dw = D + a)|Charakterystyki spoiny pierścieniowej (cienki pierścień Dw = D + a)
Smyk v rovině styku (konzervativně jako τ∥)|Šmyk v rovine styku (konzervatívne ako τ∥)|Shear in contact plane (conservatively as τ∥)|Schub in der Anschlussebene (konservativ als τ∥)|Ścinanie w płaszczyźnie styku (zachowawczo jako τ∥)
Obvodový svar obdélníkového profilu|Obvodový zvar obdĺžnikového profilu|Circumferential weld of rectangular tube|Umlaufende Naht am Rechteckprofil|Spoina obwodowa profilu prostokątnego
Výška profilu (směr y)|Výška profilu (smer y)|Section depth (y direction)|Profilhöhe (y-Richtung)|Wysokość profilu (kierunek y)
Šířka profilu (směr z)|Šírka profilu (smer z)|Section width (z direction)|Profilbreite (z-Richtung)|Szerokość profilu (kierunek z)
Svary|Zvary|Welds|Schweißnähte|Spoiny
Tloušťka stěny profilu|Hrúbka steny profilu|Section wall thickness|Wanddicke des Profils|Grubość ścianki profilu
Posouvající síla ve směru y|Posúvajúca sila v smere y|Shear force in y direction|Querkraft in y-Richtung|Siła tnąca w kierunku y
Posouvající síla ve směru z|Posúvajúca sila v smere z|Shear force in z direction|Querkraft in z-Richtung|Siła tnąca w kierunku z
Smyk od Vy|Šmyk od Vy|Shear from Vy|Schub aus Vy|Ścinanie od Vy
Smyk od Vz|Šmyk od Vz|Shear from Vz|Schub aus Vz|Ścinanie od Vz
Smyk od krutu|Šmyk od krútenia|Shear from torsion|Schub aus Torsion|Ścinanie od skręcania
Charakteristiky svarového obrazce (čárový model)|Charakteristiky zvarového obrazca (čiarový model)|Weld group properties (line model)|Querschnittswerte des Nahtbildes (Linienmodell)|Charakterystyki układu spoin (model liniowy)
Smyk|Šmyk|Shear|Schub|Ścinanie
Svarový obrazec – excentrické zatížení|Zvarový obrazec – excentrické zaťaženie|Weld group – eccentric loading|Nahtbild – exzentrische Belastung|Układ spoin – obciążenie mimośrodowe
Svarový obrazec|Zvarový obrazec|Weld group|Nahtbild|Układ spoin
Tvar obrazce|Tvar obrazca|Group shape|Form des Nahtbildes|Kształt układu
Šířka obrazce|Šírka obrazca|Group width|Breite des Nahtbildes|Szerokość układu
Výška obrazce|Výška obrazca|Group height|Höhe des Nahtbildes|Wysokość układu
Úsečka 1|Úsečka 1|Segment 1|Strecke 1|Odcinek 1
Úsečka 2|Úsečka 2|Segment 2|Strecke 2|Odcinek 2
Úsečka 3|Úsečka 3|Segment 3|Strecke 3|Odcinek 3
Úsečka 4|Úsečka 4|Segment 4|Strecke 4|Odcinek 4
Nejmenší tloušťka spojovaných dílů|Najmenšia hrúbka spájaných dielov|Minimum thickness of joined parts|Kleinste Dicke der verbundenen Teile|Najmniejsza grubość łączonych części
Síla v rovině – vodorovná složka|Sila v rovine – vodorovná zložka|In-plane force – horizontal component|Kraft in der Ebene – waagerechte Komponente|Siła w płaszczyźnie – składowa pozioma
Síla v rovině – svislá složka|Sila v rovine – zvislá zložka|In-plane force – vertical component|Kraft in der Ebene – senkrechte Komponente|Siła w płaszczyźnie – składowa pionowa
Síla kolmo k rovině obrazce|Sila kolmo na rovinu obrazca|Force normal to group plane|Kraft senkrecht zur Nahtbildebene|Siła prostopadła do płaszczyzny układu
Působiště x|Pôsobisko x|Point of application x|Angriffspunkt x|Punkt przyłożenia x
Působiště y|Pôsobisko y|Point of application y|Angriffspunkt y|Punkt przyłożenia y
Srovnávací napětí v kritickém bodě|Porovnávacie napätie v kritickom bode|Equivalent stress at critical point|Vergleichsspannung im kritischen Punkt|Naprężenie zastępcze w punkcie krytycznym
Výsledný smyk v kritickém bodě|Výsledný šmyk v kritickom bode|Resulting shear at critical point|Resultierender Schub im kritischen Punkt|Wypadkowe ścinanie w punkcie krytycznym
Celková délka svarů|Celková dĺžka zvarov|Total weld length|Gesamtnahtlänge|Całkowita długość spoin
Těžiště x|Ťažisko x|Centroid x|Schwerpunkt x|Środek ciężkości x
Těžiště y|Ťažisko y|Centroid y|Schwerpunkt y|Środek ciężkości y
Polární moment obrazce|Polárny moment obrazca|Polar moment of group|Polares Moment des Nahtbildes|Biegunowy moment układu
Krouticí moment k těžišti|Krútiaci moment k ťažisku|Torque about centroid|Torsionsmoment um den Schwerpunkt|Moment skręcający względem środka
Kritický bod|Kritický bod|Critical point|Kritischer Punkt|Punkt krytyczny
Těžiště obrazce|Ťažisko obrazca|Group centroid|Schwerpunkt des Nahtbildes|Środek ciężkości układu
Polární moment setrvačnosti obrazce|Polárny moment zotrvačnosti obrazca|Polar moment of inertia of group|Polares Trägheitsmoment des Nahtbildes|Biegunowy moment bezwładności układu
Kroucení obrazce od excentrické síly|Krútenie obrazca od excentrickej sily|Group torsion from eccentric force|Torsion des Nahtbildes aus exzentrischer Kraft|Skręcanie układu od siły mimośrodowej
Smyk v bodě (vektorový součet)|Šmyk v bode (vektorový súčet)|Shear at point (vector sum)|Schub im Punkt (Vektorsumme)|Ścinanie w punkcie (suma wektorowa)
Děrové, žlábkové a bodové svary|Dierové, žliabkové a bodové zvary|Plug, slot and spot welds|Loch-, Schlitz- und Punktschweißungen|Spoiny otworowe, szczelinowe i punktowe
Děrový svar|Dierový zvar|Plug weld|Lochschweißung|Spoina otworowa
Žlábkový svar|Žliabkový zvar|Slot weld|Schlitzschweißung|Spoina szczelinowa
Bodový svar|Bodový zvar|Spot weld|Punktschweißung|Spoina punktowa
Tloušťka připojovaného (horního) plechu|Hrúbka pripájaného (horného) plechu|Thickness of attached (upper) plate|Dicke des angeschlossenen (oberen) Blechs|Grubość blachy przyłączanej (górnej)
Tloušťka spodního plechu|Hrúbka spodného plechu|Lower plate thickness|Dicke des unteren Blechs|Grubość blachy dolnej
Délka žlábku|Dĺžka žliabku|Slot length|Schlitzlänge|Długość szczeliny
Šířka žlábku|Šírka žliabku|Slot width|Schlitzbreite|Szerokość szczeliny
Rozteč svarů|Rozstup zvarov|Weld spacing|Nahtabstand|Rozstaw spoin
Vzdálenost od okraje|Vzdialenosť od okraja|Edge distance|Randabstand|Odległość od krawędzi
Smyková síla na spoj|Šmyková sila na spoj|Shear force on joint|Schubkraft auf die Verbindung|Siła ścinająca na połączenie
Únosnost jednoho svaru|Únosnosť jedného zvaru|Resistance of one weld|Tragfähigkeit einer Naht|Nośność jednej spoiny
Únosnost jednoho svaru (4.3.5)|Únosnosť jedného zvaru (4.3.5)|Resistance of one weld (4.3.5)|Tragfähigkeit einer Naht (4.3.5)|Nośność jednej spoiny (4.3.5)
Síla na svar|Sila na zvar|Force per weld|Kraft je Naht|Siła na spoinę
Síla na jeden svar (rovnoměrné rozdělení)|Sila na jeden zvar (rovnomerné rozdelenie)|Force per weld (uniform distribution)|Kraft je Naht (gleichmäßige Verteilung)|Siła na jedną spoinę (rozkład równomierny)
Pevnost ve smyku|Pevnosť v šmyku|Shear strength|Schubfestigkeit|Wytrzymałość na ścinanie
Průměr otvoru ≥ t + 8 mm|Priemer otvoru ≥ t + 8 mm|Hole diameter ≥ t + 8 mm|Lochdurchmesser ≥ t + 8 mm|Średnica otworu ≥ t + 8 mm
Rozteč p ≥ 4·d (doporučení)|Rozstup p ≥ 4·d (odporúčanie)|Spacing p ≥ 4·d (recommendation)|Abstand p ≥ 4·d (Empfehlung)|Rozstaw p ≥ 4·d (zalecenie)
Okrajová vzdálenost e ≥ 2·d|Okrajová vzdialenosť e ≥ 2·d|Edge distance e ≥ 2·d|Randabstand e ≥ 2·d|Odległość od krawędzi e ≥ 2·d
Plocha děrového / žlábkového svaru|Plocha dierového / žliabkového zvaru|Plug / slot weld area|Fläche der Loch- / Schlitznaht|Pole spoiny otworowej / szczelinowej
Návrhová pevnost svaru ve smyku|Návrhová pevnosť zvaru v šmyku|Design shear strength of weld|Bemessungsscherfestigkeit der Naht|Obliczeniowa wytrzymałość spoiny na ścinanie
Šířka žlábku ≥ t + 8 mm|Šírka žliabku ≥ t + 8 mm|Slot width ≥ t + 8 mm|Schlitzbreite ≥ t + 8 mm|Szerokość szczeliny ≥ t + 8 mm
Rozteč p ≥ 4·w (doporučení)|Rozstup p ≥ 4·w (odporúčanie)|Spacing p ≥ 4·w (recommendation)|Abstand p ≥ 4·w (Empfehlung)|Rozstaw p ≥ 4·w (zalecenie)
Okrajová vzdálenost e ≥ 2·w|Okrajová vzdialenosť e ≥ 2·w|Edge distance e ≥ 2·w|Randabstand e ≥ 2·w|Odległość od krawędzi e ≥ 2·w
Návrhová únosnost bodu|Návrhová únosnosť bodu|Design resistance of spot|Bemessungstragfähigkeit des Punktes|Nośność obliczeniowa punktu
Síla na bod|Sila na bod|Force per spot|Kraft je Punkt|Siła na punkt
Únosnost jednoho bodu|Únosnosť jedného bodu|Resistance of one spot|Tragfähigkeit eines Punktes|Nośność jednego punktu
Rozteč p ≥ 3·ds|Rozstup p ≥ 3·ds|Spacing p ≥ 3·ds|Abstand p ≥ 3·ds|Rozstaw p ≥ 3·ds
Okrajová vzdálenost e ≥ 2·ds|Okrajová vzdialenosť e ≥ 2·ds|Edge distance e ≥ 2·ds|Randabstand e ≥ 2·ds|Odległość od krawędzi e ≥ 2·ds
Rozteč p ≤ 8·ds|Rozstup p ≤ 8·ds|Spacing p ≤ 8·ds|Abstand p ≤ 8·ds|Rozstaw p ≤ 8·ds
Únosnost na konci|Únosnosť na konci|End resistance|Tragfähigkeit am Rand|Nośność na końcu
Smyková únosnost svarové čočky (podmínka Fv,Rd ≥ 1,25·Ftb,Rd)|Šmyková únosnosť zvarovej šošovky (podmienka Fv,Rd ≥ 1,25·Ftb,Rd)|Shear resistance of weld nugget (condition Fv,Rd ≥ 1.25·Ftb,Rd)|Scherfestigkeit der Schweißlinse (Bedingung Fv,Rd ≥ 1,25·Ftb,Rd)|Nośność jądra zgrzeiny na ścinanie (warunek Fv,Rd ≥ 1,25·Ftb,Rd)
Dovolená napětí|Dovolené napätia|Permissible stresses|Zulässige Spannungen|Naprężenia dopuszczalne
Otlačení ve vidlici|Otlačenie vo vidlici|Bearing pressure in fork|Flächenpressung in der Gabel|Nacisk powierzchniowy w widełkach
Ohybový moment v čepu|Ohybový moment v čape|Bending moment in pin|Biegemoment im Bolzen|Moment zginający w sworzniu
Svěrná délka (tloušťka sevřených dílů)|Zvieracia dĺžka (hrúbka zovretých dielov)|Clamp length (thickness of clamped parts)|Klemmlänge (Dicke der verspannten Teile)|Długość zacisku (grubość ściśniętych części)
Délka volného závitu v sevření|Dĺžka voľného závitu v zovretí|Free thread length in clamp|Freie Gewindelänge in der Klemmung|Długość wolnego gwintu w zacisku
Vnější průměr sevřených dílů|Vonkajší priemer zovretých dielov|Outer diameter of clamped parts|Außendurchmesser der verspannten Teile|Średnica zewnętrzna ściśniętych części
Modul pružnosti sevřených dílů|Modul pružnosti zovretých dielov|Modulus of clamped parts|E-Modul der verspannten Teile|Moduł sprężystości ściśniętych części
Součinitel zavedení síly|Súčiniteľ zavedenia sily|Load introduction factor|Krafteinleitungsfaktor|Współczynnik wprowadzenia siły
Střední průměr a průměr jádra|Stredný priemer a priemer jadra|Pitch diameter and minor diameter|Flankendurchmesser und Kerndurchmesser|Średnica podziałowa i średnica rdzenia
Úhel stoupání závitu|Uhol stúpania závitu|Thread lead angle|Gewindesteigungswinkel|Kąt wzniosu gwintu
Maximální síla ve šroubu|Maximálna sila v skrutke|Maximum bolt force|Maximale Schraubenkraft|Maksymalna siła w śrubie
Napětí v tahu za provozu|Napätie v ťahu za prevádzky|Tensile stress in service|Zugspannung im Betrieb|Naprężenie rozciągające w eksploatacji
Bezpečnost k mezi kluzu|Bezpečnosť k medzi klzu|Safety factor against yield|Sicherheit gegen Fließen|Bezpieczeństwo względem granicy plastyczności
Moment v závitu|Moment v závite|Thread torque|Gewindemoment|Moment w gwincie
Moment tření pod hlavou|Moment trenia pod hlavou|Under-head friction torque|Kopfreibungsmoment|Moment tarcia pod łbem
Smykové napětí při utahování|Šmykové napätie pri uťahovaní|Shear stress during tightening|Torsionsspannung beim Anziehen|Naprężenie skręcające przy dokręcaniu
Redukované napětí při utahování (HMH)|Redukované napätie pri uťahovaní (HMH)|Equivalent stress during tightening (von Mises)|Vergleichsspannung beim Anziehen (GEH)|Naprężenie zredukowane przy dokręcaniu (HMH)
Porovnání velikostí|Porovnanie veľkostí|Size comparison|Größenvergleich|Porównanie wielkości
Výběr pera z tabulky ČSN 02 2562 / DIN 6885|Výber pera z tabuľky ČSN 02 2562 / DIN 6885|Key selection from table ČSN 02 2562 / DIN 6885|Passfederauswahl aus Tabelle ČSN 02 2562 / DIN 6885|Dobór wpustu z tabeli ČSN 02 2562 / DIN 6885
Obvodová síla na průměru hřídele|Obvodová sila na priemere hriadeľa|Tangential force at shaft diameter|Umfangskraft am Wellendurchmesser|Siła obwodowa na średnicy wału
Nosná délka z otlačení náboje|Nosná dĺžka z otlačenia náboja|Bearing length from hub pressure|Traglänge aus Nabenpressung|Długość nośna z nacisku na piastę
Nosná délka ze střihu pera|Nosná dĺžka zo strihu pera|Bearing length from key shear|Traglänge aus Abscheren der Feder|Długość nośna ze ścinania wpustu
Minimální celková délka pera|Minimálna celková dĺžka pera|Minimum total key length|Mindestgesamtlänge der Feder|Minimalna całkowita długość wpustu
Nosná délka zvoleného pera|Nosná dĺžka zvoleného pera|Bearing length of selected key|Traglänge der gewählten Feder|Długość nośna wybranego wpustu
Tlak na boku drážky náboje|Tlak na boku drážky náboja|Pressure on hub keyway flank|Pressung an der Nabennutflanke|Nacisk na boku rowka piasty
Smykové napětí v peru|Šmykové napätie v pere|Shear stress in key|Scherspannung in der Feder|Naprężenie ścinające we wpuście
Přenositelný krouticí moment (otlačení)|Prenosný krútiaci moment (otlačenie)|Transmissible torque (bearing pressure)|Übertragbares Drehmoment (Flächenpressung)|Przenoszony moment skręcający (nacisk)
Výřez z tabulky těsných per|Výrez z tabuľky tesných pier|Extract from parallel key table|Auszug aus der Passfedertabelle|Wycinek z tabeli wpustów pryzmatycznych
Úchylky a uložení|Úchylky a uloženia|Deviations and fits|Abmaße und Passungen|Odchyłki i pasowania
Způsob zadání|Spôsob zadania|Input method|Eingabeart|Sposób wprowadzania
Poloha pole díry|Poloha poľa diery|Hole tolerance position|Lage des Toleranzfeldes der Bohrung|Położenie pola tolerancji otworu
Stupeň přesnosti díry|Stupeň presnosti diery|Hole tolerance grade|Toleranzgrad der Bohrung|Klasa dokładności otworu
Zadané / naměřené mezní úchylky|Zadané / namerané medzné úchylky|Given / measured limit deviations|Gegebene / gemessene Grenzabmaße|Zadane / zmierzone odchyłki graniczne
Prvek|Prvok|Feature|Element|Element
Horní úchylka|Horná úchylka|Upper deviation|Oberes Abmaß|Odchyłka górna
Dolní úchylka|Dolná úchylka|Lower deviation|Unteres Abmaß|Odchyłka dolna
Prohledávat od stupně IT|Prehľadávať od stupňa IT|Search from grade IT|Suchen ab Grad IT|Szukać od klasy IT
do stupně IT|do stupňa IT|to grade IT|bis Grad IT|do klasy IT
Požadovaná vůle (přesah = záporná vůle)|Požadovaná vôľa (presah = záporná vôľa)|Required clearance (interference = negative clearance)|Gefordertes Spiel (Übermaß = negatives Spiel)|Wymagany luz (wcisk = luz ujemny)
Největší rozměr|Najväčší rozmer|Maximum size|Höchstmaß|Wymiar największy
Nejmenší rozměr|Najmenší rozmer|Minimum size|Mindestmaß|Wymiar najmniejszy
Tolerance|Tolerancia|Tolerance|Toleranz|Tolerancja
Rozměrový interval|Rozmerový interval|Size range|Nennmaßbereich|Przedział wymiarowy
Střední vůle / přesah|Stredná vôľa / presah|Mean clearance / interference|Mittleres Spiel / Übermaß|Luz średni / wcisk
Úchylky díry|Úchylky diery|Hole deviations|Abmaße der Bohrung|Odchyłki otworu
Úchylky hřídele|Úchylky hriadeľa|Shaft deviations|Abmaße der Welle|Odchyłki wałka
Zpětné hledání|Spätné hľadanie|Reverse lookup|Rückwärtssuche|Wyszukiwanie wsteczne
Zadané meze|Zadané medze|Given limits|Gegebene Grenzen|Zadane granice
Nejbližší tolerance|Najbližšia tolerancia|Nearest tolerance|Nächstliegende Toleranz|Najbliższa tolerancja
Největší tolerance uvnitř zadaných mezí|Najväčšia tolerancia vnútri zadaných medzí|Largest tolerance within given limits|Größte Toleranz innerhalb der Grenzen|Największa tolerancja w zadanych granicach
Zadaná tolerance|Zadaná tolerancia|Given tolerance|Gegebene Toleranz|Zadana tolerancja
Kritérium shody|Kritérium zhody|Matching criterion|Übereinstimmungskriterium|Kryterium zgodności
Nejbližší tolerance (podle součtu odchylek mezních úchylek)|Najbližšia tolerancia (podľa súčtu odchýlok medzných úchyliek)|Nearest tolerance (by sum of limit deviation differences)|Nächstliegende Toleranz (nach Summe der Abweichungen der Grenzabmaße)|Najbliższa tolerancja (wg sumy różnic odchyłek)
Tolerance celé uvnitř zadaných mezí (od největší)|Tolerancie celé vnútri zadaných medzí (od najväčšej)|Tolerances fully within given limits (largest first)|Toleranzen vollständig innerhalb der Grenzen (größte zuerst)|Tolerancje całkowicie w zadanych granicach (od największej)
Návrh uložení|Návrh uloženia|Fit selection|Passungsauswahl|Dobór pasowania
Požadovaný rozsah|Požadovaný rozsah|Required range|Geforderter Bereich|Wymagany zakres
Vyhovujících uložení – jednotná díra|Vyhovujúcich uložení – jednotná diera|Suitable fits – hole basis|Geeignete Passungen – Einheitsbohrung|Odpowiednie pasowania – stały otwór
Vyhovujících uložení – jednotný hřídel|Vyhovujúcich uložení – jednotný hriadeľ|Suitable fits – shaft basis|Geeignete Passungen – Einheitswelle|Odpowiednie pasowania – stały wałek
Požadovaná tolerance uložení|Požadovaná tolerancia uloženia|Required fit tolerance|Geforderte Passtoleranz|Wymagana tolerancja pasowania
Podmínka návrhu|Podmienka návrhu|Design condition|Auslegungsbedingung|Warunek doboru
Soustava jednotné díry (H)|Sústava jednotnej diery (H)|Hole-basis system (H)|System Einheitsbohrung (H)|Układ stałego otworu (H)
Soustava jednotného hřídele (h)|Sústava jednotného hriadeľa (h)|Shaft-basis system (h)|System Einheitswelle (h)|Układ stałego wałka (h)
Výstup převodu|Výstup prevodu|Conversion output|Umrechnungsergebnis|Wynik przeliczenia
Definice|Definícia|Definition|Definition|Definicja
Anglosaské jednotky|Anglosaské jednotky|Imperial units|Angloamerikanische Einheiten|Jednostki anglosaskie
Technické jednotky|Technické jednotky|Technical units|Technische Einheiten|Jednostki techniczne
Lineární interpolace v převodní tabulce|Lineárna interpolácia v prevodnej tabuľke|Linear interpolation in conversion table|Lineare Interpolation in der Umrechnungstabelle|Interpolacja liniowa w tabeli przeliczeniowej
Přibližný vztah pro oceli|Približný vzťah pre ocele|Approximate relation for steels|Näherungsbeziehung für Stähle|Zależność przybliżona dla stali
Převodní tabulka (výřez)|Prevodná tabuľka (výrez)|Conversion table (extract)|Umrechnungstabelle (Auszug)|Tabela przeliczeniowa (wycinek)
Převodník technických a fyzikálních jednotek|Prevodník technických a fyzikálnych jednotiek|Converter of technical and physical units|Umrechner technischer und physikalischer Einheiten|Przelicznik jednostek technicznych i fizycznych
Veličina|Veličina|Quantity|Größe|Wielkość
Zadáno|Zadané|Given|Gegeben|Zadano
V jednotce SI|V jednotke SI|In SI unit|In SI-Einheit|W jednostce SI
Převod přes jednotku SI|Prevod cez jednotku SI|Conversion via SI unit|Umrechnung über SI-Einheit|Przeliczenie przez jednostkę SI
Tlak a mechanické napětí|Tlak a mechanické napätie|Pressure and mechanical stress|Druck und mechanische Spannung|Ciśnienie i naprężenie mechaniczne
Soustava SI – přehled jednotek a předpon|Sústava SI – prehľad jednotiek a predpôn|SI system – overview of units and prefixes|SI-System – Übersicht über Einheiten und Vorsätze|Układ SI – przegląd jednostek i przedrostków
Zobrazit|Zobraziť|Show|Anzeigen|Pokaż
Základní jednotky SI (definice od 20. 5. 2019 pomocí přírodních konstant)|Základné jednotky SI (definícia od 20. 5. 2019 pomocou prírodných konštánt)|SI base units (defined since 20 May 2019 by natural constants)|SI-Basiseinheiten (Definition seit 20. 5. 2019 über Naturkonstanten)|Jednostki podstawowe SI (definicja od 20.05.2019 przez stałe fizyczne)
Odvozené jednotky SI se zvláštním názvem|Odvodené jednotky SI so zvláštnym názvom|SI derived units with special names|Abgeleitete SI-Einheiten mit besonderem Namen|Jednostki pochodne SI o nazwach specjalnych
Jednotky povolené k užívání se SI|Jednotky povolené na používanie so SI|Non-SI units accepted for use with SI|Zum Gebrauch mit dem SI zugelassene Einheiten|Jednostki dopuszczone do stosowania z SI
Předpony SI (vč. ronna, quetta, ronto, quekto z r. 2022)|Predpony SI (vr. ronna, quetta, ronto, quekto z r. 2022)|SI prefixes (incl. ronna, quetta, ronto, quecto from 2022)|SI-Vorsätze (inkl. Ronna, Quetta, Ronto, Quekto von 2022)|Przedrostki SI (z ronna, quetta, ronto, quekto z 2022)
Číselné soustavy a římské číslice|Číselné sústavy a rímske číslice|Number systems and Roman numerals|Zahlensysteme und römische Zahlen|Systemy liczbowe i cyfry rzymskie
Číslo|Číslo|Number|Zahl|Liczba
Zadaná soustava|Zadaná sústava|Input base|Eingabesystem|System wejściowy
Základ soustavy|Základ sústavy|Radix|Basis|Podstawa systemu
Desítkově|Desiatkovo|Decimal|Dezimal|Dziesiętnie
Šestnáctkově|Šestnástkovo|Hexadecimal|Hexadezimal|Szesnastkowo
Dvojkově|Dvojkovo|Binary|Binär|Dwójkowo
Počet bitů|Počet bitov|Number of bits|Anzahl der Bits|Liczba bitów
Počet bajtů|Počet bajtov|Number of bytes|Anzahl der Bytes|Liczba bajtów
Poziční soustava|Pozičná sústava|Positional system|Stellenwertsystem|System pozycyjny
Římské číslice|Rímske číslice|Roman numerals|Römische Zahlen|Cyfry rzymskie
`;
  const dict = {};
  RAW.trim().split('\n').forEach((line) => {
    const p = line.split('|');
    if (p.length === 5) dict[p[0].trim()] = { sk: p[1].trim(), en: p[2].trim(), de: p[3].trim(), pl: p[4].trim() };
  });
  SK.i18n.add(dict);
})();
