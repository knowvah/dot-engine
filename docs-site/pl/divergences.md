---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Znane rozbieżności względem C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine dąży do jak najwierniejszego odwzorowania kanonicznej
implementacji w C. Kod źródłowy w C jest specyfikacją; niewymieniona różnica
jest traktowana jako defekt, a nie zaakceptowane zachowanie.

> **Co tu znaczy „zgodny”.** Werdykt parytetu korpusu o nazwie `conformant`
> to **ciasna deterministyczna tolerancja**, *a nie* dosłowna równość SVG bajt po
> bajcie: współrzędne liczbowe i ścieżki muszą zgadzać się w granicach **±0.01**,
> a cała zawartość nieliczbowa (tagi, kolory, tekst) musi być dokładnie równa
> (`compareSvg(…, 'deterministic')`). W całym tym dokumencie „zgodność” i
> „conformant” odnoszą się do tego werdyktu tolerancji. Pełna definicja:
> [Zgodność](./conformance.md).

Tam, gdzie wynik *rzeczywiście* się różni, należy on do dokładnie jednej z czterech klas:

1. **Zaakceptowane różnice** — różnice, które zbadaliśmy, zrozumieliśmy do
   przyczyny źródłowej i **świadomie postanowiliśmy nie czynić zgodnymi**. Każda jest
   ograniczona, scharakteryzowana i uzasadniona poniżej. To nie są błędy i nie będą
   „naprawiane” bez konkretnego, osobno wyznaczonego powodu.
2. **Śledzony długi ogon** — znane luki, które *zostaną* zamknięte, każda z
   poprawką przypiętą do wyroczni. Są one prowadzone z bieżącymi liczbami w
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Cele wykluczone** — celowe granice zakresu (formaty i mechanizmy, których
   nigdy nie zamierzaliśmy odtwarzać).
4. **Dołączone poprawki upstreamu (seria U)** — defekt upstreamu w wyroczni, który
   naprawiliśmy i zgłosiliśmy jako merge request do graphviz. Kompilacja wyroczni zawiera
   tę poprawkę jako łatkę, więc port i wyrocznia są zgodne. Zob.
   [Dołączone poprawki upstreamu](#u-series).

Wiarygodnymi, stale aktualizowanymi zapisami są
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(panel parytetu dla każdego wejścia vs. natywny `dot`) oraz
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inwentarz stanu portu na poziomie algorytmów).

**Maszynowo czytelnym** źródłem prawdy o tym, które grafy są *zaakceptowane* (klasa 1
poniżej), jest
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Narzędzia łączą go przy generowaniu raportu: `PARITY-dot.md` oddziela **zaakceptowane różnice** od
**śledzonego** zaległego zbioru, a bramka reguł pobiera z niego swoją listę dozwolonych. Poniższe
sekcje prozy objaśniają każdy wpis (A1 jest aktywne; A2, A3, A6b i A8 są zamknięte i
zachowane jako historia; A10 nie ma aktywnego wpisu, odkąd graphviz 16.1.3 usunął jego id z przebiegów).
Dwa testy CI chronią tę listę przed cichym gniciem: `accepted-divergences.test.ts` wymusza, aby każdy
zaakceptowany graf nadal się rozjeżdżał, a `registry-staleness.test.ts` kończy się niepowodzeniem, gdy wpis
w rejestrze silnika przestaje odpowiadać swojemu zatwierdzonemu wierszowi przebiegu.

---

## Zaakceptowane różnice (świadomie nie czynimy ich zgodnymi) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Akceptujemy różnicę — zamiast gonić za parytetem co do bajta — tylko wtedy, gdy **wszystkie**
poniższe warunki są spełnione:

- Przyczyną źródłową jest **ograniczenie przenośności** (coś, czego środowisko
  JavaScript/przeglądarki nie potrafi odtworzyć dokładnie), a nie błąd logiki w porcie.
- Różnica jest **niezauważalna** i dowodnie **ograniczona**.
- Poprawka miałaby **nieproporcjonalny koszt i zasięg oddziaływania** w stosunku do
  zysku (zazwyczaj: dotykałaby wspólnego prymitywu używanego przez setki
  grafów już zgodnych, ryzykując regresje dla zysku rzędu ułamka piksela).

Gdy akceptujemy różnicę, charakteryzujemy ją tutaj, aby odbiorcy nigdy nie byli zaskoczeni.
Grafy dotknięte zaakceptowaną różnicą są walidowane względem poprzeczki **strukturalnej /
tolerancyjnej**, a nie bajtowej.

### A1. Determinizm zmiennoprzecinkowy (silniki siłowe) {#a1-floating-point-determinism-force-directed-engines}

**Dotyczy:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (silniki
iteracyjne, oparte na modelu sprężyn). *Układ* silnika `dot` **nie** jest dotknięty tym
determinizmem modeli iteracyjnych; dawne różnice
zmiennoprzecinkowe w prowadzeniu splajnów `dot` (A3, A8) są zamknięte i zachowane poniżej jako historia.

> **Zakres — historycznie niezmierzone zastrzeżenie, obecnie częściowo zmierzone.**
> **Główny przegląd SVG silnika dot** (`test/corpus/survey.ts`) nadal jest
> **tylko dla dot**: natywna wyrocznia działa pod `GVBINDIR=/tmp/ghl1613-carried`, który
> linkuje symbolicznie **wyłącznie** wtyczki `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` przechodzi dokładnie po `core dot_layout`
> — nie ma wtyczki układu `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`),
> a zarówno wyrocznia, jak i port są wywoływane z silnikiem `dot`. Dlatego identyfikatory korpusu
> takie jak `*_neato` / `*_circo` / `root_twopi` to *nazwy plików* układane
> przez `dot` w tym przeglądzie, a nie ich natywnym silnikiem, i A1 dopasowuje **zero**
> grafów — nie dlatego, że silniki są dowodnie zgodne, lecz dlatego, że
> ten konkretny przegląd nigdy ich nie uruchamia.
>
> **Ale wszystkie sześć silników A1 ma teraz własny przegląd natywnego silnika**, przez
> `test/corpus/engine-walk.ts` + `parity-report.ts` (niezależny od `GVBINDIR` —
> każdy uruchamia bezpośrednio `dot -K <engine> -Txdot`), na dwóch różnych
> poziomach rygoru opisanych osobno poniżej: `circo`/`twopi`/`osage` działają z tą samą
> **deterministyczną tolerancją ±0.01** co przegląd dot, z analizą przyczyn źródłowych dla każdego id
> („Akceptacja ścieżki silnika” poniżej); `neato`/`fdp`/`sfdp` działają z luźniejszą
> **tolerancją charakteryzacji ±0.5**, z przypisaniem dla każdego id
> („Charakteryzacja silników iteracyjnych” poniżej). Aktualne liczby dla wszystkich silników:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Charakteryzacja.** Te silniki uruchamiają iteracyjne układy numeryczne, których wyniki
zależą od zaokrągleń zmiennoprzecinkowych — konkretnie od mnożenia z dodawaniem w jednej operacji (FMA) i
`Math.pow`, które mogą się różnić między silnikami JavaScript i architekturami procesorów. Port
odtwarza kolejność operacji z C tam, gdzie to możliwe (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — np. `sfdp` zgadza się do ~6 cyfr znaczących z
natywną wyrocznią przy dopasowanym PRNG i `fma` — ale dokładne, identyczne współrzędne
**nie są gwarantowane między platformami**. Topologia jest zachowana; potencjalna
rozbieżność dotyczy drobnych współrzędnych węzłów.

**Dlaczego zaakceptowane.** To twarde ograniczenie działania w JS, a nie wybór projektowy
— z tej samej rodziny co (od tego czasu zamknięte) wrażliwości A3/A8 na `hypot`/FMA. Nie da się zagwarantować
identycznych co do bitu wyników funkcji przestępnych/FMA we wszystkich docelowych środowiskach,
więc poprzeczka bajtowa byłaby niemożliwa do przetestowania, a nie tylko droga. **Ocena A1** (w odróżnieniu od
samego zastrzeżenia) wymagała osobnej ścieżki parytetu natywnych silników — zbudowanej
2026-07-11 jako `test/corpus/engine-walk.ts` + `parity-report.ts`, badającej każde
wejście pod jego własnym silnikiem zamiast `dot`. Uczciwy pułap tej pracy to
**zawężenie** A1 do „braku aktywnej rozbieżności na platformie referencyjnej”, nigdy
wyeliminowanie zastrzeżenia o różnicach między platformami; dotychczasowe wyniki (poniżej) mieszczą się w tym
pułapie: `circo`/`twopi`/`osage` ujawniły i rozłożyły na przyczyny źródłowe garstkę
prawdziwych przypadków A1/A9, a `neato`/`fdp`/`sfdp` mieszczą się obecnie na poziomie 100/98.6/69.4%
w granicach 0.5pt od natywnego na zbiorze 955 pozycji (graphviz 16.1.3), co oznacza, że przeportowana
arytmetyka (`fma.ts`, `arm-pow.ts`, dopasowany PRNG) działa dla większości grafów —
a każdy rozbieżny id ze zbioru 955 pozycji jest indywidualnie przypisany przez wstrzyknięcie (dryf
solvera vs. defekt portu), zamiast zostać nieprzeanalizowanym dryfem. Zob. charakteryzację silników iteracyjnych poniżej.

**Akceptacja ścieżki silnika: rodzina strzałek twopi.** <a id="a1-twopi-arrows-family"></a>
Powyższy cytat opisuje przegląd SVG silnika dot, w którym A1 dopasowuje zero
grafów; osobna **ścieżka silnika xdot** dla `twopi` (`parity-twopi.json`, natywna
wyrocznia `dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *działa* pod swoim
natywnym silnikiem i ujawnia konkretny, zweryfikowany przypadek A1 na 9 identyfikatorach korpusu:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
oraz (dodany 2026-07-28, nowy w zbiorze 905 pozycji) siostrzany z directed/
`tree-graphs-directed-oldarrows` — każdy rozjeżdża się na jednej dominującej krawędzi
(`Z->I` lub `i->Z`; 12–64 różnic operacji rysowania). Wstrzyknięcie A/B (dziennik decyzji, wpis z 2026-07-10 „injection A/B verdicts:
twopi arrows family EXONERATED...”) dowiodło mechanizmu bezpośrednio:
zrzucenie `ND_pos` na wejściu natywnego `spline_edges` i wstrzyknięcie go do
`splineEdgesShifted` w porcie daje **w pełni zgodny** wynik dla
`graphs-arrows` (`Z->I` staje się identyczna co do bajta z wyrocznią, ten sam
7/14-punktowy splajn) — zatem rozbieżność to w 100% dryf pozycji węzłów sprzed prowadzenia krawędzi, pochodzący z solvera usuwania nakładania PRISM
w `twopi`, a prowadzenie splajnów i emisja w porcie są oczyszczone z zarzutów. Widocznym objawem w 6 z 8 identyfikatorów jest
przeskok liczby punktów béziera (`unfilled_bezier[ptCount]: 8 vs 14`): dopasowana przez `Proutespline`
liczba odcinków jest wrażliwa na to, po której stronie granicy przeszkody
ląduje zdryfowana pozycja węzła, więc różnica pozycji poniżej ULP za iteracyjnym
rozwiązaniem PRISM przerzuca liczbę segmentów dopasowanego splajnu (pozostałe 2 id,
`graphs-arrowsize`/`nshare-arrows_dot`, pokazują ten sam dryf jako mniejszą różnicę
samej pozycji bez przeskoku liczby odcinków). Zaakceptowane na poziomie ścieżki silnika
przez `test/corpus/accepted-divergences-engines.json`, dołączane do
`PARITY-twopi.md` przez `parity-report.ts` — to samo złączenie, które `accepted.ts` wykonuje
dla `PARITY-dot.md` ścieżki dot. Wszystkie dziewięć id ma teraz werdykt `oracle-nondeterministic`
na ścieżce xdot twopi, ponieważ sam program natywny daje na nich różne wyniki: zob. akapit
o rozstrzygnięciu poniżej.

Analiza przyczyn `oldarrows` (2026-07-28) wskazała dokładne miejsce przeskoku
objawu liczby punktów w tej rodzinie. Jej wachlarz `i`–`Z`–`I` jest współliniowy na średnicy pierścienia, a
`intersect()` w pathplan `directVis` blokuje linię widzenia, gdy wierzchołek
przeszkody leży „na” odcinku — gdzie tolerancja współliniowości 1e-4 w `wind()`
sprawia, że nawet węzeł odległy o 270pt od odcinka liczy się jako współliniowy, a
`inBetween()` (które zakłada współliniowość) degeneruje się wtedy do sprawdzania wyłącznie
**rzutu na x**: wierzchołek blokuje wtedy i tylko wtedy, gdy jego x leży ściśle wewnątrz
przedziału o szerokości ULP między współrzędnymi x obu końców. To, która z dwóch
lustrzanych krawędzi promienistych się wygina, zależy więc od kolejności ostatniego ULP
trzech nominalnie równych wartości x z rozwiązania PRISM — C wygina `Z->I`
(wierzchołek osi węzła `i` ląduje wewnątrz jego przedziału), port wygina `i->Z`
(wierzchołek węzła `I` ląduje wewnątrz własnego). Odtworzenie `directVis` offline na
zrzuconym zbiorze przeszkód każdej strony reprodukuje dokładnie decyzję każdej strony,
a wstrzyknięcie przedroutingowego `ND_pos` wyroczni do portu daje 0 różnic
(`attribution-twopi.json`) — prowadzenie i emisja są wierne co do bajta.

**Od [U13](#u13) program natywny powtarza te krawędzie (2026-12-26).** Wcześniej rysował
`Z->I` i `i->Z` między uruchomieniami na dwa lub trzy sposoby, ponieważ GTS porządkuje
krawędzie według adresu alokacji, a usuwanie nakładania w twopi trianguluje przez
`lib/neatogen/overlap.c:call_tri`. Dlatego dziewięć id miało na ścieżce xdot twopi werdykt
`oracle-nondeterministic`, pięć z nich przez przypięcie (*pin*) w
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Teraz 40 z 40 uruchomień daje jeden
wynik dla każdego id. Port od #336 rysuje `i->Z` tak jak program natywny, a `Z->I` prowadzi inaczej
tam, gdzie program natywny rysuje ją prosto: 10, 20 lub 36 różnic operacji rysowania, wszystkie na tej
krawędzi. Wstrzyknięcie natywnych pozycji sprzed prowadzenia krawędzi daje 0 różnic na wszystkich
dziewięciu (`attribution-twopi.json`), więc powyższy mechanizm nadal obowiązuje; zmieniło się tylko
to, która krawędź się różni i która strona ją wygina. Przypięcia zniknęły, a dziewięć wpisów w
`accepted-divergences-engines.json` akceptuje te wiersze.

**Przypięcia.** Lista przypięć jest pusta. Przypięcie oznacza wiersz, którego natywne wyjście
zmienia się w sposób, którego trzy dodatkowe losowania przebiegu często nie wychwytują; komentarz
w pliku mówi, jak to zmierzyć. Przebieg przechowuje własny zapis takich losowań osobno dla każdej
kompilacji natywnej (`oracle-env.ts:oracleBuildSig`), ponieważ dołączona poprawka może zakończyć
tę zmienność.

<a id="a1-fdp-b143-json"></a>`graphs-b143` na fdp `json` też był przypięty: program natywny dawał
dwa zestawy pozycji etykiet krawędzi. Od [U13](#u13) daje jeden (40 z 40 uruchomień), a port jest
mu równy.

`1855` to promienisto-gwiaździsty wariant **lustrzany** tego samego przedroutingowego
mechanizmu FP PRISM (zaakceptowany 2026-07-11): jego 31 liści leży dokładnie na jednym okręgu, więc
układ gwiazdy jest symetryczny względem odbicia, a usuwanie nakładania w PRISM spoczywa na niestabilnej symetrycznie
równowadze; różnica 1 ULP między `cos`/`sin` z V8 a libm dla 5
kątów liści w `setAbsolutePos` z `circleLayout` wybiera przeciwną lustrzaną
zlewnię, i cały układ promienisty ląduje jako dokładne lustro względem osi x
układu z wyroczni (maksymalne przemieszczenie węzła 6.04pt, bb zachowane). Wstrzyknięcie A/B dowiodło
obu kierunków: podanie dokładnych pozycji `circleLayout` z C do PRISM w porcie
odtwarza wyrocznię węzeł po węźle (3e-14), a przywrócenie tylko 5
pozycji liści różniących się o ULP przerzuca cały układ z powrotem na lustro
portu. Pełna analiza przyczyn: `.agent-notes/twopi-radial-drift-rca.md` (dziennik decyzji
2026-07-11).

Ta sama gwiazda rozbiegała się na ścieżce `circo` (zaakceptowane 2026-10-16, 599
różnic operacji rysowania, najwyżej 0.71pt) do [U13](#u13) i od tego czasu przechodzi:
triangulacja nie zależy już od adresów alokacji. Dalej następuje zapis. Port odwzorowuje kontrakcję FMA i
kolejność obliczeń clanga w `circpos.c`, więc 31 z 32 pozycji wchodzących do
PRISM jest bitowo dokładnych. Ostatnia różni się o 1 ULP, ponieważ V8 i libm
Apple zaokrąglają `cos`/`sin` inaczej w trzech kątach dzieci w
`positionChildren`. Triangulacja Delaunaya w PRISM odwraca wtedy jedną prawie
współokręgową przekątną na osi symetrii. Iniekcja A/B: z natywnymi wartościami
`cos`/`sin` port zgadza się z wyrocznią. Z wartościami V8 natywny build daje
układ wyroczni w 22 z 30 uruchomień, a układ portu w pozostałych 8, ponieważ GTS
porządkuje swoje krawędzie według adresów alokacji.

**Charakteryzacja silników iteracyjnych: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
W przeciwieństwie do ścieżek silników `circo`/`twopi`/`osage` powyżej, dla których obowiązuje ±0.01,
`neato`/`fdp`/`sfdp` są porównywane z tolerancją ±0.5pt, a każdy ich rozbieżny id jest przypisany,
jak opisano niżej — `engine-walk.ts` zapisuje dla tych trzech pole `tolerance: 0.5`,
a `parity-report.ts` renderuje je w osobnej sekcji
„Iterative engines (±0.5 characterization)” w
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
wyraźnie **nieporównywalnej** ze wskaźnikami zaliczeń deterministycznych ±0.01 w innych miejscach
tego dokumentu. Aktualne liczby względem graphviz 16.1.3 (zbiór 955 pozycji; wskaźnik zaliczeń pomija
wejścia, których wyrocznia w C nie potrafi wyrenderować, oraz wejścia, dla których natywne wyjście
zmienia się między uruchomieniami, zgodnie z [Zgodnością](./conformance.md)):

| silnik | zbadano | w granicach ±0.5pt | niezgodne | błąd portu / timeout | błąd wyroczni | wyrocznia niedeterministyczna |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Żadne wejście nie jest już niedeterministyczne. Natywne wyjście zmieniało się między
uruchomieniami, dopóki graphviz nie zaczął triangulować bez GTS ([U13](#u13)). `share-b51` i
`graphs-b143` na `fdp` oraz `linux.x86-neatosplines_neato1` na `sfdp` wychodzą teraz
tak samo przy każdym losowaniu i przechodzą. `2620` i `windows-proc3d` na `fdp` też (40 z 40
uruchomień, 2026-12-26), a rozjeżdżają się przez dryf solvera. `1879` na `fdp`
(`splines=compound`) był błędem portu, dopóki nie przeportowano prowadzenia krawędzi omijającego
klastry ([#354](https://github.com/knowvah/dot-engine/issues/354)); teraz rozjeżdża się
wyłącznie przez dryf solvera. Cztery z sześciu błędów wyroczni `fdp` to
[pominięcie renderowania](#render-skip-16-1-2) w samym `fdp`.

(Zbiór zmalał z 957 do 955 w dniu 2026-12-25: `2783` i `2784` wypadły z przebiegów
tych silników, `circo` i `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Natywny fdp ulegał awarii na `2239`, a w niektórych uruchomieniach na `2620`. Łatka `0011`
([U8](#u8)) usuwa obie awarie. `2239` renderuje się teraz za każdym razem tak samo, a port
różni się tylko przez dryf solvera; od [U13](#u13) tak samo jest z `2620`.)

(Zbiór urósł z 942 do 957 dzięki pełnym przebiegom od 2026-12-16 do 12-18:
15 id weszło do zbioru conformant z przeglądu `dot`, wśród nich `2783` i `2784`.)

(Zbiór urósł z 933 do 942 w graphviz 16.1.3 bez zmiany w porcie. 11 id weszło do zbioru conformant z przeglądu `dot`: `1367` (wejście wierne bajtowo, `678646ad`), pięć id z #314, których obrazy natywna wersja teraz znajduje, oraz pięć wejść dopuszczonych przez #298. `2783` i `2784` z niego wypadły.)

(Zbiór urósł z 898 do 933 w graphviz 16.1.2 bez zmiany w porcie:
53 id, które wcześniejsze poprawki portu już uczyniły conformant, weszły do przebiegów,
gdy przegląd `dot` uruchomiono ponownie, a 18 id z pominięciem renderowania odpadło.)

(Wskaźnik zaliczeń `fdp` wzrósł z 77.5%, ponieważ wcześniejszy zatwierdzony przebieg
przedstawiał stan portu sprzed poprzedniej misji.
Wskaźnik zaliczeń `neato` wzrósł z 90.5%, gdy połączone jądra stress z deasemblacji 16.1
trafiły na produkcyjną ścieżkę kD (kontynuacje po 16.1, część 5, T15): 83 id, które
różniły się z powodu dryfu solwera, teraz przechodzą, w tym wcześniej zaakceptowana
reszta dla pojedynczego id `2619_2`, której akceptacja jest wycofana; w graphviz 16.1.2 dwa id `neato` poza ±0.5pt to były `2784` (A10) i `2371` (dryf A1); w 16.1.3 `2784` jest poza przebiegami do następnego przeglądu `dot` (#358) i zostaje tylko `2371`.)

(Pierwszy przebieg, 2026-07-11 przy 762 pozycjach, zmierzył 263/311/260 w granicach
±0.5pt — skok do obecnych wskaźników wziął się z poprawek dla poszczególnych id wprowadzonych od tego czasu,
głównie nieprzeportowanej obsługi `user_pos`/`P_SET` w neato, konsolidacji
inicjalizacji silników i poprawki `setEdgeType` makro-vs-funkcja.)

W odróżnieniu od pierwszego przebiegu wszystkie rozbieżne wiersze ze zbioru 955 pozycji są
indywidualnie przypisane względem graphviz 16.1.3: narzędzie wstrzykiwania
(`test/corpus/attribute-divergence.ts`) podaje przedroutingowy `ND_pos` natywnej wyroczni
do portu i porównuje ponownie, a każdy rozbieżny id jest `drift-exonerated`
(prowadzenie i emisja w porcie odtwarzają wyrocznię dokładnie po usunięciu dryfu solvera).
Jako ostatnie przypisano nowe id sfdp `2753` i `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) oraz `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), w dniu 2026-12-26. fdp `1436`
był wyjątkiem do
[#211](https://github.com/knowvah/dot-engine/issues/211), a fdp `2717`
do czasu, gdy [#303](https://github.com/knowvah/dot-engine/issues/303)
przeportowało `mapc` z 16.1.2 (zob. [porty 16.1.2](#pending-16-1-2-ports)): port
daje teraz układ, który program natywny daje w większości przypadków. W graphviz 16.1.2 własne natywne
wyjście dla `2717` zmieniało się między dwoma układami (układ większościowy w 13 do 18 z 20 losowań,
zależnie od formatu); 16.1.3 daje tylko układ większościowy, a `2717` przechodzi w każdym
przebiegu. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` i
`2769_2` były jednym deterministycznym defektem
([#224](https://github.com/knowvah/dot-engine/issues/224)) i od jego naprawienia przechodzą w każdym
przebiegu: dwa klastry albo klaster i węzeł o jednej nazwie współdzielą w natywnym `deriveGraph` jeden
węzeł pochodny, a port budował dwa. Jeśli krawędź wychodzi z pierwszego z dwóch klastrów-rodzeństwa
o jednej nazwie, program natywny ulega awarii z segfaultem
(`agedge` na węźle innego grafu); port rysuje graf i ignoruje tę
krawędź przy rozmieszczaniu węzłów klastra. Jedno było osobno zaakceptowanym residuum dla pojedynczego id:
dryf `pow` z libm hosta dla sfdp `241_0`
(ponownie zdiagnozowany przez T28; jego wiersz wstrzykiwania brzmi
`drift-exonerated` od `12dddc48`). Od
[#450](https://github.com/knowvah/dot-engine/issues/450) wynosi poniżej 0.01 pt, a jego
akceptacja została wycofana. Układ NaN w sfdp `2556` był drugim; od
[#208](https://github.com/knowvah/dot-engine/issues/208) jest równy natywnemu, a jego akceptacja
została wycofana ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` przechodzi od
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (zob. akapit o
fdp pod A9). fdp `2471` i sfdp `2371`
zachowywały wcześniej pozycje etykiet krawędzi (`lp`), które różniły się po wstrzyknięciu, tzn.
moduł rozmieszczający xlabel wybierał innego kandydata. `2471` ustąpił, gdy
`dotneato_closest` w porcie zaczął zaokrąglać tak jak połączone (fused) obliczenie de Casteljau
i DIST2 w clangu: kotwice etykiet krawędzi różniły się o 1–2 ULP, co przechylało ścisły test
zawierania w module rozmieszczającym. `2371` ustąpił, gdy R-drzewo portu zaczęło kopiować
prostokąty przez wartość, tak jak C. Natywny układ fdp dla `2471` zmienia się z przebiegu na
przebieg, więc jego wiersz rejestruje jeden przebieg. (sfdp `42`
to dryf A1, zob. [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Gdzie zaczyna się dryf solvera sfdp (część 10, T2).** Zinstrumentowany natywny sfdp, śledzony względem portu na małych idach, po raz pierwszy różni się na ostatnim bicie `pow(dist, 1-p)` w sile odpychania (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). W `flatedge` `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` daje natywnie `...8811p+2`, a w porcie `...8812p+2`; `graphs-p` i `1767` zaczynają się tak samo. Adaptacyjne chłodzenie wzmacnia ten bit: dociera do `x[0]` w iteracji 5, `max|dx|` wynosi 2.4e-9 w iteracji 100 i 3.9e-5 w 200, a krok się przełącza w iteracji 244. Potwierdzają to dwa kontrolowane przebiegi. Przy bitach natywnych dla dokładnie tych 8 wywołań 62090-wierszowy ślad `flatedge` jest identyczny, a z prawdziwym `pow` z macOS za dodatkiem Node-API 288 z 292 idów, które nie przechodziły, ma ślady identyczne co do bitu (pozostałe 4, wszystkie `overlap=false`, różnią się tylko przy `xfinal`). Wykluczono kolejność operacji i fuzję w solverze, multilevel, quadtree i kodzie rzadkim. To libm hosta, zaakceptowana w ramach A1 (zob. pozycję `pow` na liście znanych luk poniżej); `src/` się nie zmienił, więc liczby pozostają 632 z 929. Eksperyment tylko na macOS osiągnął około 923 z 929; mierzy `pow` wyroczni i nie jest czymś, co biblioteka potrafi na każdym hoście. `Math.pow` w sile odpychania przechodzi 153 z 292, ale pogarsza 6 idów, które dziś przechodzą, więc nie został zastosowany. Wiersz sfdp w tabeli jest równy wierszowi z [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 rozbieżne plus 291 zaakceptowanych daje 294 w graphviz 16.1.3, a jeden id (`linux.x86-neatosplines_neato1`) jest tam wykazany jako niedeterministyczny u wyroczni.

Akceptacja klasy poniżej formalizuje zbiór oczyszczony z zarzutów; bieżące liczby w
panelach poszczególnych silników
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Akceptacja klasy A1-drift (silniki iteracyjne, członkostwo wyliczane).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
zawiera po jednym wpisie **klasy** `"A1-drift"` dla każdego silnika iteracyjnego (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — odrębnym od
wpisów dla poszczególnych id używanych na ścieżkach `circo`/`twopi`/`osage` powyżej (D2,
`plans/iterative-parity-campaign/decisions.md`). W przeciwieństwie do wpisu dla id, członkostwo
w klasie nigdy nie jest wyliczane ręcznie w rejestrze: `parity-report.ts`
oblicza je przy generowaniu raportu z odpowiedniego `attribution-<engine>.json`
(narzędzia przypisywania przez wstrzyknięcie z T1, `test/corpus/attribute-divergence.ts`)
— każdy rozbieżny id, którego natywny przedroutingowy `ND_pos` został wstrzyknięty do
portu i ponownie porównany z zgodnością przy ±0.5, dostaje w tym pliku `verdict: 'drift-exonerated'`,
co oznacza, że iteracyjne solvery obu silników zbiegły do
numerycznie różnych, lecz każdy wewnętrznie spójnych układów (różnica akumulacji
zmiennoprzecinkowej zgodnie z charakteryzacją A1 powyżej, a nie błąd prowadzenia lub
emisji w porcie). Dowody dla poszczególnych id — kształt kubełka, liczba różnic bazowych vs. po wstrzyknięciu,
wykrycie jednolitego przesunięcia/lustra — znajdują się w samym artefakcie przypisania,
nie są powielane w tym dokumencie ani w rejestrze (D2). Id, który
później zaczyna przechodzić wprost albo którego ponowne przypisanie zmienia werdykt,
wypada z klasy automatycznie przy następnym wygenerowaniu raportu — bez potrzeby edycji nieaktualnej
akceptacji i bez błędu testu strażniczego. Silniki, których
`attribution-<engine>.json` jeszcze nie wygenerowano, renderują klasę jako
„attribution pending” z zerem członków, identycznie jak przy braku jakiejkolwiek
akceptacji — wpis klasy może poprzedzać swoje dane (zob.
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Pomiar tekstu (metryki czcionki) → układ sterowany etykietami — ZAMKNIĘTE <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): zamknięte.** Żaden id korpusu nie jest już
akceptowany w tej klasie; sekcja zostaje jako historyczna dokumentacja
mechanizmu i wstrzykiwalnego punktu rozszerzeń `TextMeasurer`, który go zneutralizował.
Kolejne poprawki pomiaru tekstu (przejście na `EstimateTextMeasurer`,
metryki pionowe uwzględniające czcionkę, poprawka dla bajtów UTF-8 spoza ASCII) rozwiązały niemal
każdą rozbieżność układu sterowanego etykietami, która tu kiedyś mieszkała. **`proc3d`** —
dawny kanoniczny przykład A2 — jest w pełni **`conformant`** we wszystkich trzech
katalogach korpusu (`graphs-`/`share-`/`windows-proc3d`): zgodny bbox, zero
różnic w danych ścieżek, zero różnic w kotwicach etykiet.

**Ostatni członkowie wycofani (2026-07-01).** **Rodzina `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) była tu utrzymywana długo po tym, jak
geometria jej węzłów zgadzała się już dokładnie z C (76/76 punktów odniesienia). Jej prawdziwy
residuum — 8 końców prostych krawędzi na czterech przeciwstawnych parach 2-cykli
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) przesuniętych o 6–14 pt — zostało zdiagnozowane na nowo i okazało się
**wcale nie efektem metryk czcionki**, lecz dwoma defektami portu w wielokrawędziowym
prowadzeniu dot (misja `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Kolejność pasów dla przeciwstawnych par.** Port ponownie sortował każdą grupę
   krawędzi równoległych według oryginalnego numeru kolejnego utworzenia przed przypisaniem przesunięć pasów Multisep; C
   przypisuje pasy w zebranej kolejności edgecmp (przedni reprezentant MAINGRAPH
   pierwszy, odwrócony członek AUXGRAPH drugi — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). 2-cykl, którego odwrócony członek był
   zadeklarowany pierwszy, rysował każdą krawędź na 18-punktowym korytarzu drugiej.
2. **Fałszywa płaska sąsiedniość na krawędziach scalonych między rangami.** `markAdjacent`
   oznaczało wpisy `ND_other` bez strażnika tej samej rangi z C
   (`flat.c:272-276`), pozwalając, aby zwarcie płaskiej sąsiedniości w `groupSize`
   połykało przerwy grup portcmp.

Po wiernym naprawieniu obu rodzina jest **`conformant`** we wszystkich trzech
katalogach (na element: węzły 0, krawędzie 0 różniących się), a ten sam mechanizm
zamknął `42`, `clust2`, `ngk10_4` (structural-match → conformant) i przesunął
`b124` z diverged do structural-match — wszystko na parach 2-cykli/równoległych.

**Obie strony przeglądu uruchamiają ten sam estymator — pomiar jest zneutralizowany.**
Natywna wyrocznia `dot` działa pod bezgłowym `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), który linkuje symbolicznie tylko wtyczki
`core` i `dot_layout` — bez wtyczki układu tekstu `gd`/`pango`/`quartz`.
Przy pustym slocie graphviz wraca do wbudowanego
`estimate_textspan_size`. `EstimateTextMeasurer` portu w TypeScript
(`src/common/textmeasure.ts`) to wierny port tej samej procedury i jest
domyślny w Node, rozstrzygany przez `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Obie strony każdego porównania parytetu
mierzą więc tekst identycznym estymatorem** — rzeczywiste przesunięcia glifów z FreeType/pango
nigdy nie wchodzą do porównania. Dlatego regresja werdyktu tutaj wskazuje na kod układu, a nie na czcionkę,
i dlatego naprawa własnych błędów estymatora (liczenie bajtów UTF-8, uwzględnianie
czcionki w metrykach pionowych) zamknęła większość tej klasy wprost, a nie tylko
zawęziła lukę w metrykach czcionki.

**Wstrzykiwalny punkt rozszerzeń `TextMeasurer`.** Ta neutralizacja jest możliwa tylko
dlatego, że pomiar tekstu jest celowym punktem rozszerzeń, a nie zaszyty na stałe w żadnym
silniku. `TextMeasurer` to interfejs z jedną metodą (`measure(text, font, size,
flags) → {w, h, …}`) wstrzykiwany jako zależność do każdego miejsca wywołania ustalającego rozmiar etykiety —
`polyInit`, `recordInit`, `initEdgeLabels` i `makeNodeLabel` przyjmują
miernik jako parametr; nic nie mierzy tekstu przez zmienną globalną. Jest
przypinany dla testów/CI przez `setTextMeasurer(...)` lub `GV_TEXT_MEASURER=estimate`.
Ten punkt rozszerzeń pozwala też *udowodnić*, że residuum dotyczy wyłącznie pomiaru: podaj portowi
dokładne szerokości zmierzone przez C (zebrane z wyroczni) i sprawdź, czy układ
odtwarza wtedy C dokładnie. Ten eksperyment pierwotnie uprawomocnił
werdykt A2 dla `proc3d` (zob. historyczny dodatek poniżej) — technika
pozostaje ważna. Jej odwrócenie wycofało klasę: ponieważ pomiar był
dowodnie zneutralizowany po obu stronach przeglądu, residuum krawędzi `NaN` nie mogło
być efektem metryk czcionki, co wymusiło ponowną diagnozę, która znalazła dwa
powyższe defekty prowadzenia.

::: details Analiza historyczna (zastąpiona 2026-06-30) — zachowana dla zapisu
Poniższy materiał opisuje wcześniejszy stan tej klasy, zanim przejście na
`EstimateTextMeasurer`, metryki pionowe uwzględniające czcionkę i poprawka dla
bajtów UTF-8 spoza ASCII zamknęły większość z niej. Nie opisuje już obecnego
zachowania — zachowany jedynie po to, by nie zgubić rozumowania, które do tego doprowadziło. W
szczególności: (1) liczby szerokości „natywnego C” w tabeli pomiarów poniżej to
wartości **FreeType** ze ścieżki renderowania z prawdziwą czcionką; przegląd parytetu
nigdy tej ścieżki nie używa — obie strony uruchamiają `estimate_textspan_size` (zob.
wyżej) — więc tabela nie odzwierciedla tego, jak parytet jest obecnie mierzony; (2)
rysunki nakładek i rendery golden/nasz poniżej przedstawiają **spoza korpusu**
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt), który nie wchodzi w skład
przeglądu parytetu; warianty `proc3d` z korpusu są teraz zgodne z zerem
różnic, więc nie ma dla nich nakładki do pokazania; (3) narracja o przesunięciu x węzłów
`NaN`/`ratio=compress` poniżej jest zastąpiona — obecny pomiar pokazuje, że wszystkie 76 punktów węzłów
zgadza się dokładnie, więc łańcuch błąd szerokości → przesunięcie węzła, który opisuje, już
nie zachodzi dla `NaN`.

**`NaN` przy `ratio=compress` (historycznie).** Rodzina
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) była
przypadkiem A2, którego werdykt lądował wówczas na *diverged*, a nie
*structural-match*. Ścieżka x-sieciowego simplexu z compress była wierna — każde wejście
ograniczeń zgadzało się z C (wartość ograniczenia szerokości, minlens `containNodes`,
liczby krawędzi pomocniczych 471/wt 1612, `lrBalance` i kolejności rang — wszystko identyczne)
*z wyjątkiem* połówek szerokości 9 węzłów, które miernik zgłaszał jako o 0.5–1.03 pt
szersze niż w C. Upakowanie o wadze 1000 w `ratio=compress` sprawiło, że zwykle luźne
ograniczenia separacji od lewej do prawej stały się **wiążące**, więc ten podpikselowy
błąd szerokości — niewidoczny bez compress — wypłynął jako wewnętrzne przesunięcie x o −3..−5 pt. To przesunięcie przechyliło prosty splajn `Target<->TThread` o 0.55 pt
poza ścianę pudełka węzła, więc router wygiął go w dodatkowy odcinek béziera (7
punktów vs 4 w C) — różnica *strukturalna*, stąd *diverged*. Wymuszenie 9 szerokości
na wartości z C odtworzyło C dokładnie (x węzłów 53/76→0/76 odchylonych; splajn 7→4 pkt),
potwierdzając, że residuum w 100% pochodziło z metryk czcionki powyżej w łańcuchu, a nie z compress ani
kodu splajnów, **dla tej dawnej rozbieżności**. Pełne dowody (z wizualnym
zestawieniem golden-vs-nasz obok siebie + nakładką różnicy splajnu 4 vs 7 punktów):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (opis
prozą: `…/nan-compress-xcoord.md`).

**Przykład pomiaru metryk czcionki (historycznie — FreeType vs estimate).**
Natywny Graphviz uruchomiony z prawdziwą wtyczką układu tekstu (nie bezgłową
wyrocznią używaną w przeglądzie parytetu) mierzy tekst przesunięciami glifów z FreeType/libgd.
`EstimateTextMeasurer` portu nie replikuje rasteryzatora glifów. Dla większości ciągów obie wartości
zgadzają się dokładnie; dla niektórych różnią się o
ułamek punktu. Zmierzony przykład — Times-Roman 14 pt, ciąg
`"/home/ek/work/src/lefty/lefty.c"` (31 znaków):

| | szerokość |
|---|---|
| natywny C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| różnica | **+0.75 pt (+0.43%)** |

Druga linia etykiety tego samego węzła, `"93736-32246"`, zmierzona została **identycznie**
(96.00 pt w obu) — błąd zależy od ciągu i kumuluje się dla każdego glifu,
a nie jest jednolitym współczynnikiem skali. Ta luka FreeType-vs-estimate jest prawdziwa, ale
**nie** jest tym, co mierzy przegląd parytetu (obie strony używają `estimate`); miałaby
znaczenie tylko wtedy, gdyby wynik @knowvah/dot-engine porównywano z renderem C
z prawdziwą czcionką poza tym przeglądem.

**Skutek w dół łańcucha dla dawnej rozbieżności `proc3d` (historycznie).** Szerokość
etykiety wpływa na rozmiar węzła, który wpływa na układ:

1. Szersza etykieta → nieco szersze pudełko węzła (dla węzła-*elipsy* szerokość jest
   dodatkowo skalowana przez √2, więc +0.75 pt tekstu → +0.53 pt połowy szerokości).
2. Połowy szerokości węzłów ustalają ograniczenia separacji od lewej do prawej w
   sieciowym simplexie współrzędnej x; te ograniczenia są zaokrąglane przez `ROUND()` do
   liczb całkowitych, więc podpikselowa zmiana szerokości może przechylić ograniczenie z *N* na
   *N+1*.
3. Sieciowy simplex wybiera wtedy inne — lecz równie optymalne —
   całkowitoliczbowe przypisanie x, przesuwając pozycje x niektórych węzłów o 1–2 jednostki.

Dla spoza korpusu `proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, nie jest
członkiem przeglądu parytetu) dało to różnicę **≤ 3.55 pt** w rozpiętości x
(**0.13%**), nałożoną poniżej — **zielony = natywny C `dot` (golden), czerwony =
@knowvah/dot-engine (nasz)**:

![Nakładka proc3d golden-vs-nasz: zielony = C, czerwony = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Po powiększeniu obwódka pojawiała się niemal wyłącznie na długich owalnych
etykietach ze ścieżkami plików:

![Nakładka proc3d, powiększona na szerokie owalne etykiety ścieżek: zielony = C, czerwony = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natywny `dot` | Nasz — @knowvah/dot-engine |
|---|---|
| ![proc3d wyrenderowany przez C Graphviz](/img/proc3d-golden.svg) | ![proc3d wyrenderowany przez @knowvah/dot-engine](/img/proc3d-ours.svg) |

Samodzielne opracowanie (przyczyna źródłowa, liczby dla poszczególnych metryk, polecenie do odtworzenia)
jest na osobnej stronie:
[**proc3d — kanoniczna rozbieżność A2 w metrykach czcionki (historyczna)**](/pl/divergences-proc3d-a2).
Ta strona opisuje rozwiązaną rozbieżność na wejściu spoza korpusu; obecne
warianty `proc3d` z korpusu są zgodne.

**Dlaczego wówczas zaakceptowane.** Dopasowanie co do bajta przesunięć poszczególnych glifów
FreeType dla każdej czcionki i ciągu wymagałoby replikacji jego tabel
metryk, hintingu i zaokrągleń — duże, kruche i wciąż bez
gwarancji dokładności. Miernik tekstu to wspólny prymityw: każda etykieta w
korpusie przez niego przepływa, więc poprawka wymierzona w jeden ciąg groziła regresją
innych za niezauważalną nagrodę.
:::

### A3. Rozstrzyganie remisu `hypot` w prowadzeniu splajnów (`dot`) — ZAMKNIĘTE {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): zamknięte.** Żaden id korpusu nie jest już akceptowany w tej
klasie; sekcja pozostaje jako historyczna dokumentacja mechanizmu. Dawni
członkowie (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) są w świeżym przebiegu wszyscy
**`conformant`** (`test/corpus/parity-probe.json`).

**Mechanizm i to, co go zamknęło.** Dopasowywacz splajnów (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) dzieli dopasowaną krzywą Béziera w wewnętrznym
punkcie trasy o maksymalnym odchyleniu. W geometrycznie symetrycznym kanale
odchylenia kandydatów różnią się o ~1 ULP, więc zwycięzcę rozstrzyga
arytmetyka na ostatnim bicie. Portowi przypisano nieredukowalną lukę („`hypot` Apple
nie pasuje do żadnego przenośnego `hypot`”) i kompensowano ją tolerancyjnym,
ekwiwariantnym względem translacji rozstrzyganiem remisów. To przypisanie obalono: remis
rozstrzyga *dokładna* arytmetyka C, która jest odtwarzalna. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) ją
przeportował: `hypot` z libm dla odległości (`route.c:448`), ścisłe porównanie `>` z C
(`route.c:139`) oraz fuzję `fp-contract` clanga w obliczaniu krzywej Béziera
(`route.c:137-138`), wyznaczniki `mkspline` (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) i `B23` (494). Tolerancyjne rozstrzyganie remisów
zniknęło; węzeł `241_0` jest przypięty w układzie prowadzenia C, ponieważ C nie jest
ekwiwariantne względem translacji przy takich remisach. To zamknęło `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` i `graphs-decorate`. W graphviz 16.1.1 `2368` znów był rozbieżny z niezwiązanego powodu, zmiany `flat_reorder` w wersji natywnej ([#158](#pending-16-1-1-ports)); jest znów conformant, odkąd zmiana została przeportowana.

`241_1` nie było remisem `hypot`: zamknęło je `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
grupuje każdą sąsiadującą krawędź płaską dzielącą krawędź główną w jedno wywołanie
`make_flat_adj_edges` i sprawdza porty w całej grupie, więc rodzeństwo
bez portu krawędzi z portem jest prowadzone przez graf pomocniczy. Port
dzielił grupę według obecności portu i prowadził rodzeństwo przez
`makeSimpleFlat`, którego obcięcie ląduje w innym punkcie `bezier_clip`
(54.28 vs natywne 54.46).

Obie poprawki zweryfikowano świeżymi przebiegami korpusu bez regresji
(wiersze dziennika „T5 land” i „T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Dowody sprzed poprawki (historycznie).** `2368` był członkiem referencyjnym.
Jego łuk `376->76` dzielił się ku przeciwległemu narożnikowi niż w C; graf oraz
ścieżki C i portu tego łuku sprzed poprawki zachowano dla porządku.

::: details Definicja grafu (`2368.dot`)
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```


### A4. Wyrocznia w uznanym za zepsuty stanie (rodzina init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Od graphviz 16.1.2 wyrocznia nie zapisuje nic dla tej rodziny.** `dot` pomija teraz
> renderowanie, gdy układ zgłasza błąd, więc `1939`, `2470`, `2471` i
> `2796` są w przeglądzie błędami wyroczni, a nie wierszami conformant ani
> diverged; `1435` nie jest dotknięte. Port nadal renderuje je tak, jak opisano
> poniżej. Zob. [pominięcie renderowania w 16.1.2](#render-skip-16-1-2). Tekst poniżej
> opisuje stan do graphviz 16.1.1 włącznie.
>
> **`graphs-structs` nie jest już członkiem.** Błąd zaokrąglenia wystawiał punkt końcowy
> jego krawędzi portu rekordu poza wielokąt prowadzenia. Poprawiona wyrocznia
> przyjmuje ten punkt od graphviz!5265 ([U12](#u12)): prowadzi krawędź, a
> port jest jej równy od [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` i `2825` nie są już członkami.** Każdy z nich ma węzeł w klastrze i
> w zbiorze rang zadeklarowanym po nim, co psuło rangi klastra.
> graphviz!5195 naprawiło tę przyczynę ([U2](#u2)). Poprawiona wyrocznia ma tę poprawkę,
> a port podąża za nią od [#376](https://github.com/knowvah/dot-engine/issues/376): oba
> grafy układają się bez błędu, a port jest równy natywnemu. To, co powiedziano
> o nich poniżej, opisuje stan sprzed tej poprawki.

**Dotyczy (przebieg graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 na
jednym punkcie kontrolnym splajnu; było 503 względem wyroczni 15.x — spadek nie został
zbisekcjonowany) i `1581` (diverged: liczba dzieci najwyższego poziomu 39 vs 22, maxΔ 0).
Członkowie rodziny `1939` i `2825` są **conformant** i nie mają wpisu, a
`2470` i `graphs-structs` dołączyły do nich 2026-07-11 (oba zapadły się do
conformant po wylądowaniu poprawek ortho adjacency-spill/chancmpid, fmadd
`polylineMidpoint` oraz zaokrąglania remisów half-even — port odtwarza teraz wynik odzyskiwania wyroczni
dokładnie, włącznie z identycznymi utraconymi krawędziami); ich
wpisy akceptacji zostały wycofane. **`2796` i `2471` dołączyły do nich
w graphviz 16.1** (oba `conformant` w świeżym przebiegu, wpisy akceptacji
wycofane): port i wyrocznia 16.1 zgadzają się teraz co do wyniku odzyskiwania `init_rank`,
włącznie z utraconymi krawędziami. Przyczyny nie wyizolowano bisekcją (kandydaci to
port dotgen 16.1 `3cfbf55c` i poprawka zużycia utraconych krawędzi `5b6b9bfc`);
opis `init_rank` poniżej zachowano jako mechanizm klasy,
a oba id są przypięte jako conformant przez przebieg parytetu.

`1581` i `2825` były przypadkami odzyskiwania po awarii (misja fix-element-count-bucket):
wejścia z fuzzera/zdegenerowane, dla których testy upstream sprawdzają **wyłącznie**,
że dot się nie wywraca (`test_1581`: brak naruszenia ASan; `test_2825`: brak
awarii, gdy `rebuild_vlists` zwraca -1). C trafia na wewnętrzny `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`), a jego odzyskiwanie
odrzuca zawartość układu; port dochodzi do **identycznych decyzji o usunięciu
rankset** (zgodność ostrzeżeń zweryfikowana: te same nazwy węzłów/grafów w
ostrzeżeniach „already in a rankset” z `mark_clusters`, cluster.c:317-320).

`2825` jest teraz w pełni zamknięte. Misja fix-2825-rebuild-vlists (po 1581)
najpierw zamknęła lukę o jedną warstwę: port dochodzi do *dokładnego* wewnętrznego stanu błędu
z C — stderr identyczny co do bajta, włącznie z kolejnością komunikatów
(`Error: rebuild_vlists: lead is null for rank 1`, a potem nieprefiksowana
kontynuacja `agerr(AGPREV, ...)` `concentrate=true may not work
correctly.`) — a `dotLayoutPipeline` poprawnie propaguje
niepowodzenie `dot_position`, pomijając `dot_splines`/`dotneato_postprocess`,
zgodnie z `dotLayout` w C (`if (r != 0) return r;` po `dot_position`,
dotinit.c:322-325). Kolejny krok (część 2) zamknął następnie pozostałą
lukę w warstwie renderowania: `emit_node` w C bramkuje każdy węzeł przez `node_in_box(n,
job->clip)` (emit.c:1806-1809), a na tej ścieżce przerwania `job->clip` jest
zdegenerowane, bo `GD_bb` nigdy nie zostało ustawione przez `set_aspect` (wewnątrz
pominiętego ogona `dot_position`) — więc C emituje *zero* węzłów, tylko (również
zdegenerowane) ramki klastrów. Port przeportował tę samą bramkę `node_in_box`
(`src/gvc/device.ts:renderNode`, używając `job.bb`/`job.pad` jako
jednostronicowego odpowiednika `job->clip`) i przestał
przeliczać wiarygodną ramkę bb z żywych pozycji węzłów, gdy `g.info.bb` nie jest ustawione
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` dosłownie, odzwierciedlając
`gvc->bb = GD_bb(g)` z `init_gvc`, emit.c:3272) — każdy silnik układu
ustawia `g.info.bb` sam, zanim `render()` uruchomi się na każdej ścieżce bez przerwania,
więc na zdrowych grafach jest to identyczne co do bajta i zmienia wynik
tylko na tej ścieżce przerwania. `2825` jest teraz `conformant` (wynik z 4 elementów,
identyczny co do bajta z wyrocznią). Zob.
`.agent-notes/2825-rebuild-vlists-abort.md` dla pełnego śladu mechanizmu
obu części. `1581` w ogóle nie dochodzi do niespójnego stanu (to
*inny* błąd okna klastrów w upstream, nie `rebuild_vlists`), więc ułożył
cały ocalały graf; ta luka zamknęła się wraz z
[#376](https://github.com/knowvah/dot-engine/issues/376). Wynik wyroczni
dla `1581` to szczątki po odzyskiwaniu bez semantyki zdefiniowanej w upstream. Dowody:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Na
każdym z tych wejść to **wyrocznia w C** jest zepsuta, według
własnej oceny graphviz: `2471`, `1939` i `1435` to
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
w upstream (zgłoszenia
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), por.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); jedyna próba
naprawy, [szkic MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
pozostaje niescalonym szkicem (ostatnia edycja 2026-03-20). `graphs-structs` to
dawna klasa utraty prowadzenia krawędzi rekordów (#102/#242/#274/#1323), którą
stabilny graphviz 15.0.0 renderuje poprawnie — regresja wyroczni w kompilacji deweloperskiej, naprawiona przez
graphviz!5265 ([U12](#u12)).

**Co robi C.** Na członkach `init_rank` (`2796`, `2471`, `1939`)
pomocniczy graf współrzędnej x natywnego dot zamyka skierowany cykl przez
krawędzie ograniczeń ścian klastrów; jego
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
nie może przejrzeć każdego węzła, wypisuje `Error: trouble in init_rank`, a
układ jest kontynuowany ze stanu odzyskiwania — na `2471`/`2796` kończąc się
szczątkami triangulacji `Pshortestpath` i utraconymi krawędziami. Na `1435` i
`graphs-structs` zepsutym etapem jest sam pathplan (ślepe zaułki triangulacji
przez odcinanie uszu; utracona krawędź portu rekordu).

**Wejścia zweryfikowane, a następnie odwzorowane wiernie (to jest część nośna).**
Misja `verify-oracle-bug-family`
([opis](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
zrzuciła graf ograniczeń, który obie strony podają sieciowemu simplexowi, linia po linii,
dla każdego członka rodziny — i odkryła, że wcześniejsze „czyste” zachowanie portu na
tej rodzinie wynikało z **czterech prawdziwych defektów portu**, wszystkie naprawione:

1. `flatEdges` pomijało wywołanie
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   z C, zostawiając nieaktualne okna rang klastrów po wstawieniu vnode etykiet płaskich
   (samo to sprawiało, że port tracił **9** krawędzi na `2471`, gdzie C
   traci 6).
2. Kara za krawędź z tej samej `group` uruchamiała się na pętlach własnych zamiast na
   końcach z tej samej niepustej grupy
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` używało wartości 100 z `_WIN32` w C; platforma wyroczni używa 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Ślepy zaułek triangulacji przerywał `Pshortestpath` zamiast ostrzeżenia i kontynuacji
   z awaryjną linią prostą jak w C
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Po poprawkach zrzuty ograniczeń NS tej rodziny są **identyczne linia po linii** z C
(253 wywołania rank2 na `2471`; wszystkie wywołania na `1939`/`1435`/`graphs-structs`),
a port podąża za C przez uznane za zepsute odzyskiwanie: te same
utracone krawędzie (`3->16` na 2796; identyczne 6 na 2471), te same drzewa elementów.
`1939` stał się w pełni conformant. Pozostałe różnice liczbowe (oraz różne
szczątki pathplan w 1435) to zachowanie *wewnątrz* stanu odzyskiwania,
za którym polityka projektu świadomie nie podąża.

**`2723` (segfault; przypięte, bez pościgu).** Natywny `dot` wywala się z segfaultem (kod 139)
na `tests/2723.dot` (nieskierowany, grupy `rank=same`, etykietowane krawędzie), więc C nie ma
wyniku do dopasowania. Zgłoszenie upstream
[#2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) jest otwarte, a
`tests/test_regression.py:test_2723` ma `xfail`. Port rzuca
`InternalError` (`INTERNAL_ERROR`, z przyczyną `TypeError` z
`src/layout/dot/flat.ts:flatLabelYpos`, gdzie `rank[r-1]` jest niezdefiniowane). Bez
poprawnej wyroczni uczciwa awaria pozostaje, a port nie jest zmieniany;
`src/layout/dot/flat-2723.test.ts` ją przypina. Zaktualizuj ten test, jeśli upstream naprawi
zgłoszenie.

**Nota o polityce.** Wcześniejsze stanowisko w A4 („port spełnia oczekiwania
zgłoszenia; nie replikować”) opierało się na przekonaniu, że acykliczny graf
pomocniczy portu wynika z niegroźnego lokalnego wariantu. Tak nie było — wynikał
z defektu (1), który w sposób dowiedziony źle układał `2471`. Wygrała wierność
źródłom w C: port odtwarza teraz uznane za zepsute wyniki C ze
zweryfikowanych identycznych wejść, a każdy wpis tutaj należy **zmierzyć ponownie,
gdy upstream naprawi odpowiednie zgłoszenie** (wynik wyroczni się
zmieni; spodziewaj się, że przy takiej aktualizacji te id zapalą się jako regresje — tak
zostało zaprojektowane, to nie gnicie).

**Dowody.** Strony porównań dla poszczególnych id (rendery obok siebie + zapisy
dowodów):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(punkt odniesienia sprzed poprawki zachowano w
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefakty diagnozy: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Nieprawidłowe bajty wejścia (reprezentacja kodowania) {#a5-invalid-input-bytes-encoding-representation}

**Dotyczy:** w przeglądzie brak od #207. Jedynym wpisem był `1367`
(diverged, maxΔ 0, jedna różnica strukturalna); jest teraz **conformant**, a jego
akceptacja została wycofana. Pod A5 pozostaje własne ograniczenie łańcuchowego API
oraz dwa akapity pod nim.

**Co się różniło.** `1367` zawiera samotny bajt kontynuacji UTF-8 (`0x80`) wewnątrz
nazwy węzła. C traktuje samotne bajty kontynuacji 0x80–0xBF jako „poprawne znaki
reprezentujące siebie” (`lib/common/utils.c:htmlEntityUTF8`, bez ostrzeżenia),
a tekst `<title>` nazwy węzła całkowicie omija konwersję zestawu znaków (bajty
`agnameof` płyną prosto do `gvputs_xml`). SVG z wyroczni zawiera więc surowy
bajt i **nie jest poprawnym UTF-8** mimo deklarowanego kodowania. Narzędzie
korpusu dekodowało dawniej taki plik jako Latin-1 (`0x80 → U+0080`), więc
port emitował poprawnie sformowany UTF-8 (`\xc2\x80`).

**Jak to zamknięto.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
daje portowi model bajtowy z C. `parse` przyjmuje bajty pliku jako
`Uint8Array`; bajt, który nie należy do żadnej poprawnie sformowanej sekwencji UTF-8,
jest przenoszony jako jeden niski surogat bez pary (U+DC00 + bajt), mierzony jako jeden bajt
i zapisywany z powrotem jako ten bajt przez `encodeBytes`. Procesy robocze korpusu czytają
i zapisują teraz bajty, więc ta sama zmiana zamknęła resztę rodziny: `1472`
(szerokości etykiet, liczba bajtów w xdot `T`, oba ostrzeżenia o awaryjnym Latin-1; równość
co do bajta z natywnym przy `-Tdot` i `-Txdot`), wiersze `plain` dla `graphs-b56` w
siedmiu silnikach oraz wiersze `json` dla `share-Latin1` i `windows-Latin1`.

**Czego łańcuch nadal nie potrafi.** `renderSvg`, `tryRenderSvg` i
`renderSvgAsync` przyjmują łańcuch, tak samo `parse(string)`. Łańcuch nie ma
sposobu, by powiedzieć „bajt `0x80`”: U+0080 to poprawna dwubajtowa sekwencja
`C2 80` i właśnie ją port mierzy i zapisuje. Wywołujący, który potrzebuje
natywnego wyniku dla pliku niebędącego poprawnym UTF-8, przekazuje do `parse`
bajty. To kontrakt API, a nie rozbieżność na którymkolwiek wierszu korpusu.
Pozostałe przypadki wymienia ADR-0005: poprawnie sformowana sekwencja
wielobajtowa w wejściu bajtowym z `charset=latin1` (C konwertuje ją bajt po bajcie,
port zachowuje znak) oraz etykiety podobne do HTML zawierające nieprawidłowe bajty.

**Ostrzeżenia HTML `SIDES` pokazują bajt jako znak.** `sidesfn`
(`lib/common/htmllex.c`) ostrzega raz dla każdego bajtu wartości, który nie jest
`l`, `t`, `r` ani `b`. Wypisuje bajt za pomocą `%c`, a jego wartość `char` ze
znakiem za pomocą `%d`. Dla litery spoza ASCII (`é` to `0xC3 0xA9`) wersja natywna
zapisuje dwa osamotnione bajty, więc jej stderr również nie jest poprawnym UTF-8.
Port wypisuje te same dwa ostrzeżenia z tymi samymi liczbami (`-61`, `-87`).
Ponieważ jego ostrzeżenia są łańcuchami JS, pokazuje każdy bajt jako znak o tym
punkcie kodowym Latin-1 (`Ã`, `©`). #207 zostawiło to bez zmian (poza jego zakresem).

**Niektóre numeryczne odwołania do znaków w etykietach zachowują swój znak.**
`htmlEntityUTF8` (`lib/common/utils.c`) sam zapisuje wartość odwołania jako od
jednego do trzech bajtów. Dla `&#127;`, `&#2047;`, surogatu (od `&#55296;` do
`&#57343;`) i każdej wartości powyżej `0xFFFF` (`&#128512;` daje `FF 98 80`)
te bajty nie są poprawnym UTF-8, a wersja natywna zapisuje je bez zmian. Port
zapisuje znak wskazany przez odwołanie (U+FFFD dla surogatu).
Szerokość tekstu jest szacowana bajt po bajcie, więc szerokość etykiety także może się różnić.
Etykiety HTML nie są objęte: expat dekoduje ich odwołania do poprawnego UTF-8.
Model bajtowy mógłby teraz przechować natywne bajty, ale ich zapisywanie zmieniłoby
wynik dla wejścia łańcuchowego, co rozstrzygnięcie w #207 wykluczyło; pytanie to
[#339](https://github.com/knowvah/dot-engine/issues/339).

**Surowy DEL przy `charset=latin1` zachowuje swój jeden bajt.** `latin1ToUTF8`
(`lib/common/utils.c`) zapisuje wartość jako jeden bajt tylko wtedy, gdy jest mniejsza niż
`0x7F`, więc w grafie z `charset=latin1` wersja natywna zapisuje bajt `7F` jako
`C1 BF`, co nie jest poprawnym UTF-8. Port zachowuje U+007F, tak jak dla
`&#127;`, zarówno dla wejścia łańcuchowego, jak i bajtowego; to to samo pytanie, #339.

**Dowody.** Dla `1367`, stan sprzed #207:
[strona porównania](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(render obok siebie + zapis dowodów). Dla zamknięcia: tabela
zasięgu wierszy w
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
oraz 45 sond wyroczni odtwarzanych przez `src/common/html-entities.bytes.test.ts`.

---

### A6. Przepełnienie płótna `unsigned int` na zdegenerowanym wejściu {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Dotyczy:** brak. sfdp `2556` (układ NaN) jest równy natywnemu od [#208](https://github.com/knowvah/dot-engine/issues/208); zob. [A6b](#a6b-degenerate-nan-layout). `1314`
— wejście pochodzące z fuzzera (`fontsize="991836031967s8"`), którego absurdalny rozmiar
czcionki rozdyma rysunek do ~2.75e11 pt — jest w graphviz 16.1 **conformant**,
a jego akceptacja została wycofana: port zawęża teraz rozmiar strony tak, jak robi to
natywna konwersja `ROUND` (`47f3165d`), i buduje obcięcie strony w kolejności
`setup_page` (`da6c4a53`). Akapity o mechanizmie poniżej
opisują pierwotną różnicę.

**Co się dzieje.** C przechowuje `job->width` / `job->height` jako **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` ogromnego rozmiaru w punktach (`emit.c:1249-1250`)
przepełnia 32 bity i zawija się modulo 2³², a backend SVG emituje to przez
**ze znakiem** `%d` (`gvrender_core_svg.c:258-259`) — więc C wypisuje
`height="-425618343"`. Port zachowuje matematycznie spójną (niezawiniętą)
wartość. Każda inna wartość — elipsa węzła `cx/cy/rx/ry`, główne `translate`,
wielokąt, `font-size` tekstu — jest identyczna co do bajta; różnią się tylko szerokość/wysokość
elementu `<svg>` najwyższego poziomu.

**Dlaczego za tym nie gonimy.** Replikowanie 32-bitowego przepełnienia liczby całkowitej z C nie jest
zachowaniem układu wartym przeportowania, a wejście jest zdegenerowane. Wrócimy do tematu, jeśli upstream
naprawi przepełnienie (np. poszerzy pole lub przytnie rozmiar).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Zdegenerowany układ NaN (`sfdp`, patologiczne `repulsiveforce`) — ZAMKNIĘTE {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): zamknięte.** `2556` jest równe natywnemu w `plain`,
`plain-ext`, `dot`, `xdot`, `svg` i `json` od
[#208](https://github.com/knowvah/dot-engine/issues/208), a jego akceptacja
została wycofana. Sekcja pozostaje jako historyczna dokumentacja.

**Klasa.** `repulsiveforce=100` (⇒ siła odpychająca używa `pow(dist, 101)`)
doprowadza solver sprężysto-elektryczny do **NaN w obu silnikach**. Sama natywna
wyrocznia emituje pozycje węzłów i krawędzi w całości `nan` oraz zdegenerowaną
ramkę ograniczającą. Różniło się tylko to, jak każda ze stron zapisywała ten
układ.

**Mechanizm.** Ta sekcja twierdziła dawniej, że C zaokrągla `NaN` do `int`. To
było błędne. `compute_bb` zaczyna swoją ramkę od `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) i rozszerza ją za pomocą
`fmin` / `fmax` (`expandbp` i `expandbbf`, `lib/common/geomprocs.h:45-66`), które
zwracają drugi operand, gdy jeden jest NaN. Żadna ramka węzła i żaden punkt
splajnu nie wchodzi do ramki, więc zachowuje ona wartości początkowe, a
przesunięcie o lewy dolny róg daje `bb="0,0,-4.295e+09,-4.295e+09"`. Port zaczynał
od ±Infinity, rozszerzał ramkę za pomocą `Math.min` / `Math.max` (które zwracają
NaN) i wracał do zerowej ramki.

**Zamknięte ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Dwie
kopie `compute_bb` w porcie używają wartości początkowych z C i `fmin` / `fmax`, a
dla etykiet porównują tak, jak robi to `addLabelBB` (`src/common/compute-bb.ts`);
`plain` drukuje `nan`, `inf` i `-0` tak, jak robi to `%.5g` w C
(`lib/common/output.c:71`). Operacje rysowania krawędzi, które ta sekcja również
wymieniała, nie różniły się już, gdy zaczęto #208: `xdot` różnił się tylko w `bb`
i wielokącie tła. Ta sama zmiana daje natywny układ NaN dla neato `mode=sgd`, gdy
dwa węzły składnika pokrywają się (`lib/neatogen/sgd.c:223-225` nie ma testu zera;
port dawniej pomijał składnik).
Jedna różnica w takim układzie pozostaje otwarta i nie jest zaakceptowana: gdy każdy
punkt krawędzi z etykietą jest NaN, natywny program przerywa działanie w
`polylineMidpoint` (`lib/common/splines.c:1224`), a port zwraca wynik
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Poprawki portu, które to umożliwiły (nie odpędzone — prawdziwe błędy).** Przed
nimi port nie mógł nawet dojść do zdegenerowanego stanu: (1) `armPow`
(`src/common/arm-pow.ts`) rzucał wyjątek na każdym argumencie spoza szybkiej ścieżki; teraz przenosi
pełną gałąź przypadków szczególnych z ARM `pow.c`, więc `pow(NaN, y) = NaN` jak w libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) zapętlał się w nieskończoność na punktach kontrolnych NaN,
bo jego test zbieżności był naiwną negacją `while (ABS > .5)` z C
(równoważną dla wartości skończonych, ale nie dla NaN); teraz odzwierciedla C dokładnie i
kończy się na NaN. Obie są wierne C i dotyczą tylko wejść NaN.

---

### A7. Granica zaokrąglania `round()` ściany pudełka (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Dotyczy:** `graphs-honda-tokoro` oraz (dodany 2026-07-28, nowy w zbiorze 905
pozycji) jego sibling z `graphs/directed/` `tree-graphs-directed-honda-tokoro`
(oba structural-match, maxΔ ≈ 1 pt na pojedynczej krawędzi `n012->n011`). Sibling
różni się tylko atrybutami `samearrowhead`, które nie wpływają na prowadzenie tej pary —
jego geometria `n012->n011` jest identyczna co do bajta z zaakceptowanym id po
stronie portu i wyroczni, więc poniższy mechanizm przenosi się dosłownie.

**Co się różni.** Ściana pudełka korytarza głowy w `maximal_bbox` ląduje na wewnętrznym
x=90 w C, a x=89 w porcie dla wspólnego portu `samehead` dwóch
równoległych `n012->n011`. Konstrukcja wspólnego portu (`buildSharedPort`) i
grupowanie równoległych są oba zgodne z C co do bajta; 1-pikselowa luka to wyłącznie
artefakt granicy zaokrąglania `round()` — ~1e-14 szumu zmiennoprzecinkowego z wcześniejszych etapów
przechyla wartość leżącą dokładnie na granicy `.5` na sąsiednią liczbę całkowitą.
Wzór `maximal_bbox` w porcie już dokładnie odzwierciedla ten z C.

**Dlaczego za tym nie gonimy.** `round()` to prymityw, przez który przepływa każda prowadzona krawędź
korpusu; przesuwanie jego zachowania na granicy, aby dopasować ten jeden przypadek, to
ryzyko regresji w całym korpusie dla 1 px na 2 krawędziach — to samo ograniczenie wspólnego prymitywu
co zaokrąglanie otoczki kontrolnej odnotowane w
`bbox-class-control-hull-vs-curve`. Pełna diagnoza:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Zaokrąglanie `fp-contract`/FMA vs. ścisłe IEEE (`dot`) — ZAMKNIĘTE {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): zamknięte.** Żaden id korpusu nie jest już akceptowany w tej
klasie; sekcja pozostaje jako historyczna dokumentacja. Oba znane
przypadki są **`conformant`**: `2620` (2026-07-11) i `2646` (2026-10-12).

**Rozstrzygnięte w każdym miejscu (2026-12-13, #336).** Wyjście kompilatora samej
wyroczni wymienia każde mnożenie z dodawaniem, które clang kontraktuje. Dla każdego z
nich w funkcji C obecnej w porcie rejestr
(`plans/issue-336-fma-contraction/harness/ledger/`) podaje, co robi port: łączy je przez
`fma()` (`src/common/fma.ts`), pozostawia je zwykłe, bo iloczyn jest dokładny, albo
pozostawia je niepołączone tam, gdzie robi tak wektorowa pętla główna wyroczni.
Wywołania `fmin`/`fmax` przechodzą przez `src/common/libm-fminmax.ts`. `poly_init` był
łączony już przed #336. Dalszy tekst to historia.

**Klasa.** clang arm64 kompiluje binarkę wyroczni z `-ffp-contract=on`,
łącząc wybrane sekwencje mnożenie-dodawanie w pojedyncze instrukcje FMA; port
działa na V8, które stosuje ścisłe zaokrąglanie IEEE-754. Przy identycznych co do bitu
wejściach oba wyniki różnią się o 1-2 ULP w tym wyrażeniu, które
kompilator zdecydował się skontraktować. Znane były dwa przypadki, w dwóch różnych miejscach, z
dwoma różnymi mechanizmami wzmocnienia:

- **2646** — ULP powstawał wewnątrz rozwiązania sześciennego `points2coeff`/`solve3`
  w `Proutespline` i bezpośrednio przerzucał liczbę pierwiastków dopasowywacza splajnów.
- **2620** — ULP powstawał w pętli zasięgu wierzchołków wielokąta w `poly_init`
  (rozmiar węzła) i był wzmacniany w dół łańcucha przez wierną obcinającą do całkowitych
  arytmetykę `ortho` przy każdym relax, aż do przerzutu remisu korytarza labiryntu o równym koszcie.

**Zamknięte: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Trzy odcinki długich krawędzi smode (`edge2575`, `edge3905`,
`edge15467`) kończą się na ścianie bariery z równoległą styczną, więc
sześcian przecięcia w `splinefits` ma prawie podwójny pierwiastek. `points2coeff`
buduje ten sześcian przez katastrofalne skracanie; wyrocznia łączy
`route.c:397-398` i `solvers.c:43`, więc port ze ścisłym IEEE uzyskiwał inną
liczbę pierwiastków w `solve3`, fałszywe przecięcie i jedno dodatkowe połowienie `a` (maxΔ
42.09). Wcześniejszy wniosek, że jest to nieredukowalne („emulacja FMA w oprogramowaniu
w całym dopasowywaczu splajnów”, z obaloną poprawką częściową), został
obalony: miejsca kontrakcji są skończone i da się je wyliczyć. Port
odzwierciedla teraz każdą kontrakcję w `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) i jego wbudowanym `solve2` (80, 85), a
`solve3`/`solve2`/`solve1` zostały ponownie przeportowane do kształtu z C. Wszystkie 42 432 przechwycone
wywołania `Proutespline` dla `2646` są bitowo identyczne z wyrocznią (wiersz dziennika
„T7 land”). Pierwotna diagnoza (nadal ważna dla mechanizmu):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Dotyczy (historycznie):** `2620` (był structural-match, maxΔ 585; 423 różnice
na 24 ścieżkach krawędzi + 22 grotach). **Zapadł się do conformant 2026-07-11**:
wierny port przelewu bufora sąsiedztwa `sgraph` + dwukierunkowego
zawierania `chancmpid` (zob. `.agent-notes/ortho-maze-circo-rca.md`) usunął
rozbieżność; wpis akceptacji został wycofany, a ta sekcja zostaje jako
dokumentacja klasy A8.

**Co się różni.** Potok `ortho` (`splines=ortho`) jest zgodny z C co do bajta
przy identycznych wejściach — dowód przez wstrzyknięcie dokładnego wejścia labiryntu z C
(współrzędne, `xsize`/`ysize`) do etapu ortho w porcie: 378/378 trasowanych
segmentów wychodzi identycznie co do bajta, więc nic w `src/ortho` nie zawiniło.
Faktyczna rozbieżność to 1-2 ULP w *wejściu* labiryntu: `ysize` węzła (a przez
akumulację w obrębie rangi `ND_coord.y`) obliczone w pętli zakresu wierzchołków wielokąta
`poly_init` w C (`shapes.c`), która pod
`-ffp-contract=on` łączy `R.x += sidelength*cosx` w FMA o ~1
ULP większe niż ścisła arytmetyka IEEE portu (obie strony implementują
arytmetycznie identyczne wyrażenie). `2620` ma 173 węzły wielokątne o ułamkowej szerokości;
wszystkie pokazują C ≥ port o 1-2 ULP. Ten ULP jest wzmacniany — nie
wprowadzany — przez relaksację Dijkstry w `ortho`, która wiernie obcina
bieżący dystans w każdym kroku (`sgraph.c:165`, odwzorowane w porcie jako
`Math.trunc`) dla wag wyprowadzonych z surowych rozmiarów komórek
(`maze.c:257`). Geometria przesunięta o ULP przerzuca remis korytarza o równym koszcie
dla 4 trasowanych krawędzi (ścieżki + ich groty); pozostałe różnice to
przenumerowanie ±1 ścieżki jako efekt uboczny tych 4 przerzutów.

**Dlaczego wtedy to zaakceptowano (wykazane kontrolowanym eksperymentem; historia).** Samodzielne
narzędzie w C zmieniające wyłącznie `-ffp-contract` odtworzyło obie strony na
rozbieżnym wierzchołku sześciokąta: `-ffp-contract=on` → `310.29250168188713`
(zgadza się z wyrocznią), `-ffp-contract=off` → `310.29250168188707` (zgadza się z
portem), z rozbieżną operacją wyodrębnioną do wierzchołka `i=3`
(`R.x=-0.50000000000000011` połączone vs. `-0.5` niepołączone). Drugi
eksperyment ze wstrzykiwaniem wejścia (jedyna zmienna: wartości wejściowe ortho) potwierdził
wzmacniacz: podanie `orthoEdges` portu dokładnych `coord`/`xsize`/`ysize` z C
sprowadza wszystkie 4 rozbieżności korytarzy do 0 — kod ortho
nie ma defektu, jest tylko wrażliwy (tak jak własne prowadzenie C oparte na kosztach labiryntu) na przesunięcie
wejścia o 1-2 ULP.
Wtedy zaakceptowano to jako artefakt kompilacji; teraz port łączy także to miejsce.
Pełna diagnoza: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Wyjątek emulowany (nieakceptowany): `visibility.c:area2`.** Jedno miejsce
kontrakcji JEST odtwarzane bit w bit, zamiast być akceptowane: `area2` z pathplan
kompiluje się do `fnmul`+`fmadd` (dokładny pierwszy iloczyn − zaokrąglony drugi), więc jego
znak nie jest równy 0 dla każdego punktu na odcinku, nawet dla punktu zapytania
bitowo równego końcowi odcinka. `src/pathplan/visibility.ts` łączy ten sam
iloczyn, a `src/pathplan/triang.ts:area2Sign` bierze znak: zwykła
różnica rozstrzyga tam, gdzie znaki zwykły i połączony dowodnie się zgadzają, a wartość
połączona w przypadkach bliskich zeru. Do graphviz!5265 ([U12](#u12))
funkcją było `triang.c:ccw`, a `Pshortestpath` zawodził, gdy ten znak wystawiał
punkt końcowy poza każdy trójkąt („destination point not in any triangle”):
`makeMultiSpline` wracał wtedy do zwykłego prowadzenia dla każdego scalonego 2-cyklu.
Od [#450](https://github.com/knowvah/dot-engine/issues/450) punkt końcowy wystający o mniej niż 1e-6 dostaje
najbliższy trójkąt, po obu stronach.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. Trygonometria libm o 1 ULP → przerzut remisu współokręgowości w CDT (multispline `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klasa.** `Math.sin`/`Math.cos` w V8 nie są identyczne bitowo z `sin`/`cos` z libm
Apple (dowiedzione: rozbieżność 1 ULP przy `2π·4.5/8`, jednym z ośmiu kątów
narożników przeszkody-elipsy). Zaokrąglanie funkcji trygonometrycznych w V8 zależy też od procesora i wersji Node: pod tym kątem Node 22–26 na arm64 zwracają wartość błędną o 1 ULP, a Node 26 na x64 i Node 20 na arm64 zwracają wartość poprawnie zaokrągloną. Przejścia i RCA w tym rejestrze były uruchamiane obok wyroczni na jej hoście macOS arm64. Narożniki opisanego 8-kąta z `makeObstacle`
dziedziczą ten ULP, więc współrzędne wejściowe routera trójkątów różnią się od
wyroczni o ≤6e-14. Symetryczne układy (węzły równej wielkości w randze/pierścieniu) sprawiają, że
czworokąty routera są **dokładnie współokręgowe** w arytmetyce rzeczywistej, więc dokładny
predykat incircle leży na ostrzu noża: ULP na wejściu przerzuca jego znak,
przekątna ograniczonej triangulacji Delaunaya się przerzuca, a wielokąt korytarza, który nie przechodził
`Pshortestpath` w wyroczni („destination point not in any triangle” →
awaryjny zwykły splajn), w porcie się udawał (lub odwrotnie). Powstałe
splajny różniły się o ~0.2–0.5pt. Od graphviz!5265 ([U12](#u12)) korytarz nie
zawodzi już dlatego, że zaokrąglenie wystawia wierzchołek na zewnątrz, więc ten skutek klasy
zniknął; przerzucona przekątna nadal może wybrać inny korytarz. Sibling (zamkniętych już) **A3**/**A8**: nieredukowalne
ograniczenie przenośności zmiennoprzecinkowej poniżej semantyki źródła C — dopasowanie
wymagałoby odtworzenia w JS dokładnego zaokrąglania `sin`/`cos` z libm Apple.

**Ponowne wyznaczenie bazy dla 16.1.** W geometrii korytarza multisplajnu brakowało kontrakcji FMA clanga
(radykand narożnika elipsy, `mkCtrlPts`, `DIST` = sqrt(fmadd), iloczyn skalarny w
`line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) ją odzwierciedliło. twopi i neato `241_0` — które ta klasa
przypisywała remisowi współokręgowości poniżej — stały się **conformant**
(akceptacje wycofane), a sfdp `42` okazał się nie mieć żadnego remisu (to dryf A1,
zob. [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0`
stał się później **conformant**, po drugiej poprawce po stronie portu w triangulacji
(kolejność wierzchołków ściany po zamianie krawędzi; zob. akapit o fdp poniżej). circo `241_0` stał się **conformant** dzięki `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: na arm64 `Math.sin(9π/8)` w V8 jest o 1 ULP od poprawnie zaokrąglonej
wartości libm, co przesuwało jeden narożnik każdej eliptycznej przeszkody i przerzucało
korytarz (akceptacja wycofana). Port odczytuje teraz wszystkie dziewięć wartości narożników z tablicy libm hosta, więc wynik nie zależy już od `Math.sin` środowiska uruchomieniowego. sfdp `241_0` został ponownie zdiagnozowany przez to samo
zadanie i jest teraz A1 (zob. akapit o sfdp poniżej).

**Dotyczy:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
po 1–2 różnice pozycji etykiet krawędzi — ULP libm 1 powstaje w
trygonometrii wierzchołków jednostkowych w `poly_init` (`hypot`/`atan2`/`sin`), przesuwa obliczoną
wysokość jednego węzła o ULP poza ograniczenie minimalnego rozmiaru, na którym wyrocznia ląduje
dokładnie, i kaskaduje przez `floor()` w ładowaniu R-drzewa xlabel do
pojedynczego przerzutu kandydata etykiety. Poprawka z poprawnie zaokrąglanym hypot została wypróbowana i
OBALONA: naprawiła `2343`, ale zregresowała `2168_3`, którego rozmiar ośmiokąta
przepływa przez to samo wywołanie, gdzie wartość wyroczni NIE jest poprawnie
zaokrągloną — żadna deterministyczna polityka hypot nie zgadza się z wyrocznią w obu).
`2168_1` pierwotnie należał do tej klasy, ale stał się
conformant, gdy port zaczął emulować skontraktowane fp `ccw` wyroczni
(pathplan `triang.ts`): jego niepowodzeniem korytarza rządziło odrzucenie
końców-wierzchołków w `pointintri` z FMA, które port odtwarzał
bit w bit, więc remis ULP przekątnej CDT już tam nie wypływał. Od
graphviz!5265 ([U12](#u12)) korytarz nie zawodzi po żadnej stronie, a
`2168_1` jest równy natywnemu na neato, circo, fdp i sfdp.

**Dlaczego zaakceptowane (nieredukowalność udowodniona kontrolowanym eksperymentem).**
Sama CDT jest oczyszczona z zarzutów: `mkSurface` w porcie jest wiernym portem
przyrostowego wstawiania z GTS 0.7.6 (`cdt.c`: podział 1→3 + rekurencyjne
`swap_if_in_circle`, krawędzie ograniczeń tworzone wcześniej i niezamienialne,
wymuszanie ograniczeń przez `remove_intersected_*` + `triangulate_polygon`), a
samodzielne narzędzie w C linkujące **prawdziwą bibliotekę GTS** i zasilone dokładnymi bitowo
wejściami routera z portu odtwarza triangulację portu ścianka po ściance
(2168_1: 22/22; 241_0: 185/185). Dokładna wymierna ewaluacja wyznacznika incircle
na dwóch zbiorach wejść potwierdza przerzut znaku (+1 z wejściami
portu, −1 z wejściami wyroczni). Pozostałą zmienną — różnicę
trygonometrii o 1 ULP — wyodrębniono, porównując bezpośrednio wzorce bitowe `Math.sin`/`sin`.

**Akceptacja ścieżki silnika (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **Ścieżki silnika xdot** twopi/circo
(`parity-twopi.json` / `parity-circo.json`, natywna wyrocznia `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, semantyczne porównanie operacji rysowania przy
±0.01 — zob. `test/golden/compare-xdot.ts`) ujawniają ten sam mechanizm
niezależnie od przeglądu SVG silnika dot przywołanego wyżej: twopi `2239` (1
różnica operacji rysowania — przerzut pozycji tekstu etykiety krawędzi `_ldraw_`, ten sam
ULP trygonometrii wierzchołków jednostkowych z `poly_init` kaskadujący przez łańcuch R-drzewa xlabel z `floor()`;
`2343`, `share-b29` i `windows-b29`, pierwotnie zaakceptowane
w tym wpisie, zostały *naprawione* 2026-07-11 przez wierną kontrakcję fmadd
w `polylineMidpoint` — zob. akapit o rodzinie b29 poniżej) oraz circo `241_0` (41
różnic operacji rysowania, Δ≈0.2pt na wyprowadzonym béziera krawędzi `1->2` — ten sam
przerzut korytarza z przekątną CDT; dziennik decyzji, wpis z 2026-07-10 „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **wycofane 2026-10-23** — conformant, odkąd port bierze `cos`/`sin` z libm hosta
dla ośmiokąta przeszkody, zob. ponowne wyznaczenie bazy dla 16.1 powyżej). Zaakceptowane na poziomie ścieżki silnika przez
`test/corpus/accepted-divergences-engines.json`, dołączane do
`PARITY-twopi.md`/`PARITY-circo.md` przez `parity-report.ts` — to samo złączenie, które
`accepted.ts` wykonuje dla `PARITY-dot.md` ścieżki dot.

**circo `2475_2` i `2095_1` — remis hypot dla współokręgowego closestNode
(naprawione).** W jednym 28-węzłowym komponencie tego grafu o 10762 węzłach
`getRotation` w circo (`circpos.c:73-92`) wybiera węzeł bloku najbliższy
początkowi układu przez `hypot`, aby ustalić obrót podbloku. Dwa współokręgowe
węzły są praktycznie równoodległe; poprawnie zaokrąglany `Math.hypot` z V8 i
`hypot` z libm Apple zaokrąglają tę odległość o 2 ULP inaczej, co przerzuca
ścisłe `<`, wybiera inny węzeł i obraca/odbija podblok o ~20° (18 węzłów się
przesuwa, maks. 296.7pt; pozostałe 10744 węzły są identyczne bitowo, tak samo
jak drzewo bloków, kolejność okręgu i każdy `centerAngle`). `2095_1` trafiał na
ten sam remis (2197 różnic operacji rysowania, trzy sztywne obroty bloków). Oba
były zaakceptowane do 2026-10-16, kiedy wyszukiwanie najbliższego węzła przeszło
na bitowo dokładny model `hypot` z Apple w porcie (`src/common/libm-hypot.ts`);
teraz oba są zgodne. Samodzielna reprodukcja:
`.agent-notes/circo-2475-590-repro.dot`; pełna analiza przyczyn:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP współrzędnej radialnej wzmocniony przez R-drzewo xlabel.**
(Historia od graphviz 16.1.2: `2470` opuścił każde przejście silnika wraz z
[pominięciem renderowania](#render-skip-16-1-2), a jego wpisy w rejestrach zostały wycofane.
Natywny `twopi` nadal go renderuje.)
2470 to graf ze 140 krawędziami, którego etykiety krawędzi z HTML `<table>` skupiają się
na niemal pokrywających się kotwicach radialnych. W rodzinie neato etykiety krawędzi są umieszczane
jako etykiety zewnętrzne przez zachłanny placer xlabel (`label/xlabels.c`), który
wybiera najmniej nakładający się narożnik kandydata przez R-drzewo uporządkowane krzywą Hilberta.
Splajny i współrzędne węzłów w porcie zgadzają się z wyrocznią co do precyzji emisji
(zero różnic splajnów/węzłów/bbox nawet przy 1e-7), ale radialne
`ND_coord.y` jednego węzła różni się o ~2 ULP (`sin`/`cos` libm Apple vs `Math` V8) — daleko
poniżej poprzeczki zgodności, a jednak leży po obu stronach granicy `floor(pos.y − sz.y/2)`
dokładnie w 0 w `objplpmks`, przerzucając prostokąt R-drzewa tego obiektu o
jedną jednostkę. Zmiana porządku Hilberta/grupowania drzewa sprawia, że `RTreeSearch` przycina
inną gałąź, więc ~140 etykiet przeskakuje na sąsiedni narożnik
kandydata (każda różnica to stały krok (+szerokość, −wysokość linii)). Placer, kolejność
obiektów, zaokrąglanie prostokątów, `CombineRect` (które wiernie odwzorowuje dziwactwo
min-min z C) i 32-bitowy klucz Hilberta zostały zweryfikowane jako wierne; rozbieżność
to ULP trygonometrii radialnej z wcześniejszych etapów, nieredukowalny z tego samego powodu
co twopi `1855`. Zaakceptowane 2026-07-11; pełna analiza przyczyn:
`.agent-notes/twopi-2470-rca.md` (która dokumentuje też, że poranne
„zaliczenie” tego id było artefaktem nieaktualnej binarki wyroczni, a nie regresją
portu).

**osage `1855` — rozmazanie fp-contract wierzchołków przeszkód (osage, naprawione).** Odrębne od wpisu lustra
radialnego twopi `1855` powyżej: w osage środki węzłów są bitowo dokładne
względem wyroczni, a 110 różnic operacji rysowania to trzy krawędzie prowadzone wokół przeszkód,
umieszczone po lustrzanej stronie rzędu węzłów (X bitowo dokładne, Y odbite). Wierzchołki
ośmiokątnej przeszkody z
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) różnią się
od C o 3–4 ULP, ponieważ `-ffp-contract=on` w clang łączy łańcuchy `a·b±c`
w `ellipse_tangent_slope`/`line_intersection` w pojedyncze FMA z jednym zaokrągleniem,
podczas gdy V8 zaokrągla każdą operację: połączone zaokrąglanie C zwija kolumnę rynny wartości
x narożników do jednego identycznego bitowo double (dokładnie współliniowe),
a port rozbija ją na dwie wartości różniące się o 1 ULP. To przerzuca test
styczności widoczności `clear()` — rynna przestaje być zablokowana — dodając ~20
krawędzi widoczności, a Dijkstra rozstrzyga remis homotopii góra/dół na
stronę lustrzaną. Kontrolowany eksperyment: wstrzyknięcie dokładnych współrzędnych
przeszkód z C do poza tym nietkniętego portu daje **zero** rozbieżnych
krawędzi, całkowicie oczyszczając z zarzutów łańcuch układu legalnego, widoczności, Dijkstry i splajnów;
wstrzyknięcie samych `cos`/`sin` z libm C nic nie zmienia. Zaakceptowane
2026-07-11; pełna analiza przyczyn: `.agent-notes/osage-spline-family-rca.md`. Naprawione przez
`af7e291b`, który modeluje połączone mnożenia z dodawaniem wyroczni: w przebiegu z 2026-12-16
osage `1855` przechodzi w xdot, json i plain, więc jego wpisy silnikowe, json
i plain zostały wycofane. Ten sam przebieg wycofuje wpisy json dla
fdp `2183`, `56` i `graphs-viewport`, które teraz są zgodne.

**Rodzina b29 (twopi, naprawione).** Cztery warianty b29 dzieliły jedno ostrze noża:
etykieta krawędzi `EqmtTyp` (`Node14732->Node14731`) leżała na dokładnym remisie wyboru
strony w placeLabels, którego wynik zależał od dryfu układu twopi o 1 ULP w otaczających
obiektach. Przy wiernej kontrakcji fmadd w `polylineMidpoint` (poprawka rodziny states,
2026-07-11) kotwica etykiety w porcie stała się bitowo identyczna z kotwicą wyroczni, a
mimo to remis wciąż rozstrzygał się odwrotnie na dwóch z czterech wariantów
(`graphs-b29`, `linux.i386-b29`), podczas gdy pozostałe dwa (`share-b29`, `windows-b29`)
były zgodne — a zaakceptowana różnica etykiety A9 dla `2343` zniknęła całkowicie.
Granica: 1 operacja rysowania, Δ12pt w y etykiety. Dnia 2026-10-20 każde obliczenie
krzywej Béziera w porcie zaczęło przechodzić przez jedną scaloną funkcję `bezier()`, tak
jak clang kontraktuje `Bezier` z graphviz (`e37e72f0`). To usunęło dryf z wcześniejszych
etapów: `graphs-b29` i `linux.i386-b29` również są teraz zgodne, a ich akceptacje
zostały wycofane. Pełna analiza przyczyn: `.agent-notes/twopi-states-rca.md`.

To samo ostrze noża placeLabels pojawiało się na ścieżce **osage** (zaakceptowane
2026-07-11, pełna analiza przyczyn: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` i `share-b29` (po 2 różnice operacji rysowania — kotwica x jednej
etykiety krawędzi ląduje na 878.28 vs 841.06, umieszczona symetrycznie względem bitowo
identycznego środka splajnu 859.67, tj. ±połowa szerokości etykiety; oba warianty są
swoimi lustrami) oraz `1652` (2 różnice operacji rysowania — dwie krawędzie, z których
każda przerzuca kotwicę jednej etykiety wokół identycznego środka, jedna w x, druga w y,
przy bitowo identycznych splajnach i grotach; wyrocznia renderuje całość, więc to nie
jest znany niestabilny timeout natywny). W każdym przypadku geometria krawędzi była
bitowo dokładna, a tylko remis wyboru strony etykiety rozstrzygał się odwrotnie w
otoczeniu zdryfowanym o 1 ULP. Scalona funkcja `bezier()` z 2026-10-20 (`e37e72f0`)
usunęła także ten dryf: wszystkie trzy są teraz zgodne, podobnie jak niezaakceptowany
osage `2371`, a ich akceptacje zostały wycofane.

Ścieżka osage niesie trójkę `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; zaakceptowane 2026-07-11, pełna analiza przyczyn w
`.agent-notes/patchwork-tail-rca.md`): jedyną rozbieżną operacją jest
goła funkcja przestępna `cos(π+θ)` w wierzchołku zniekształconego czworokąta o orientacji 180 —
`Math.cos` w V8 jest poprawnie zaokrąglany, podczas gdy `cos` z libm Apple niesie
błąd zależny od argumentu o ±1 ULP (więc tylko w libm `|cos(π+θ)| ≠
|cos(θ)|`); różnica rozmiaru węzła o 1 ULP zasila `GRID`/`ceil` w pack, przechyla
remis obwodu, a qsort umieszcza dwa komponenty w komórkach pakowania nawzajem — sztywna
zamiana całych węzłów bez błędu kształtu czy prowadzenia. Żadne deterministyczne
przepisanie nie odtworzy niepoprawnie zaokrąglanej funkcji przestępnej libm,
podręcznikowy kształt A9.

Ten sam mechanizm potwierdzono 2026-07-28 na większym siblingu
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nowy w zbiorze
905 pozycji; 112 różnic operacji rysowania, tylko osage). Rozbieżną operacją
jest to samo miejsce 1 ULP `cos(π+θ)` węzła `9004` — wartości `bb.x` z C i portu
zgadzają się z oryginalną analizą przyczyn co do bajta — ale na tym 76-węzłowym wejściu
propagacja przebiega przez `arrayRects` osage: `acmpf` sortuje komórki pakowania
według surowej sumy `width+height`, a szerokość zawyżona o 1 ULP w libm sprawia, że
`9004` sortuje się ściśle przed swoimi obróconymi siblingami `9000/9002/9006`, podczas gdy
poprawnie zaokrąglona wartość z V8 zostawia dokładny remis 4-stronny, który niestabilny
qsort porządkuje inaczej — inne komórki w porządku wierszowym, zamiana `9002`/`9006`
i kaskada `fmax` szerokości kolumn przesuwająca 8 sąsiadów w x.
Podanie `arrayRects` w porcie rozmiarów węzłów z C kontra rozmiarów węzłów z portu
odtwarza 10 przesuniętych węzłów z przeglądu z zgodnymi co do bajta deltami x,
domykając łańcuch przyczynowy.

Dwa kolejne przypadki ścieżek silników zostały rozłożone na przyczyny źródłowe i zaakceptowane 2026-07-11
(pełna analiza przyczyn: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 różnic
operacji rysowania, przypisanych wówczas temu samemu remisowi incircle współokręgowości w CDT co we wpisie
circo powyżej; **wycofane w graphviz 16.1** — jest conformant od
`f66ac638`, więc przerzut korytarza 14-punktowy vs 8-punktowy był nieodzwierciedloną
kontrakcją FMA, a nie remisem) oraz circo
`windows-tree` (10 różnic operacji rysowania na jednej krawędzi wachlarza — trygonometria rozmieszczenia w circo
lokuje `node2.y` o pojedynczy ULP powyżej `node8.y` wokół dokładnie symetrycznej
wartości 18.0, a wybór portu głowy dyna w `closestSide` przerzuca TOP/BOTTOM na
tym dokładnym remisie; pozycje węzłów i pudełka są poza tym bitowo identyczne z
wyrocznią; **wycofano 2026-10-18** — jest zgodny, odkąd DIST2 w porcie używa połączonej (fused) postaci z clanga, która rozstrzyga ten dokładny remis tak jak C).

**Ścieżka silnika sfdp — `241_0` (przeklasyfikowany A9 → A1, 2026-10-23; wycofany
2026-12-24).** Od graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) nie ma różnicy powyżej 0.01 pt: opisany niżej dryf nadal występuje i
zmienia tylko ostatnie cyfry, ponieważ obie strony prowadzą teraz każdy korytarz
grafu (program natywny bierze cztery punkty końcowe przez nową gałąź). Reszta tego
akapitu to historia.
<a id="a9-sfdp-fp-ties"></a> Ścieżka silnika xdot sfdp (`parity-sfdp.json`,
natywny `dot -Ksfdp -Txdot`, ±0.5) wymieniała tu `241_0` jako remis incircle
współokręgowości w CDT. `fix(T28)` zdiagnozował go ponownie za pomocą
zinstrumentowanego natywnego sfdp:

- `241_0` — 7 różnic operacji rysowania na krawędzi 1->2 (`ptCount 8 vs 20`). Układ dryfuje
  od pierwszego członu siły odpychającej, w którym `pow(dist, 2)` z libm macOS zwraca
  wartość o 1 ULP poniżej poprawnego zaokrąglenia (najgrubszy poziom, iteracja 22; zob. wpis
  o `pow` z libm hosta w sekcji o lukach w wierności układu), a adaptacyjne chłodzenie
  wzmacnia to do pozycji na ostrzu noża, w których krawędź 1->2 jest prowadzona inaczej.
  Wstrzyknięcie natywnych wartości `pow` czyni każdą linię śladu i końcowy xdot
  identycznymi. Residuum prowadzenia widoczne przy wstrzykniętych pozycjach było częściowo
  artefaktem wstrzykiwania, a częściowo `Math.sin(9π/8)` z V8 (błędny o 1 ULP na arm64) w ośmiokącie przeszkody,
  który port bierze teraz z libm hosta (poprawka, która uczyniła też circo `241_0`
  conformant). Pozostawał dryf A1.

> **sfdp `42` przeklasyfikowany z A9 na dryf A1 (synchronizacja z graphviz 16.1).** Był wymieniony
> tutaj jako remis incircle w CDT/libm. Misja ustaliła co innego
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): dawny przerzut korytarza
> był błędnym przeportowaniem FMA po stronie portu w geometrii korytarza multisplajnu,
> naprawionym przez `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); po wstrzyknięciu natywnych pozycji port odtwarza teraz
> natywny xdot dokładnie. Pozostałe residuum (przesunięcia węzłów 0.06-0.65 pt) to
> dryf iteracyjny zapoczątkowany jedną rozbieżnością 1 ULP między `pow(dist, 2)` z libm Apple
> a `pow` ARM w porcie na najgrubszym poziomie, wzmacniany
> przez drobniejsze poziomy — A1 (zob. [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` przeklasyfikowany z A9 na A1-drift (2026-07-22).** Wcześniej był wymieniony
> tu jako „sibling hypot” (dryf poniżej 0.7pt na krawędziach węzła o pustej nazwie
> `""->"4"`). To residuum było **artefaktem narzędzia**: regex `GVTS_POS` w
> narzędziu wstrzykującym przypisanie wymagał ≥1 znaku nazwy, więc węzeł o nazwie `""` nigdy nie
> był wstrzykiwany i ciągnął za sobą dwie incydentne krawędzie. Po poprawieniu wstrzykiwacza tak, by dopasowywał
> puste nazwy (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), sfdp `2095`
> wstrzykuje się do **0 residuum** — czysty dryf siłowy, objęty wyliczaną klasą
> A1-drift, a nie remisem FP w prowadzeniu. Jego akceptacja dla id została usunięta z
> `accepted-divergences-engines.json`. (To samo ustalenie co dla fdp `2095` poniżej.)

**Świeży kontrolowany eksperyment (2026-07-21).** Sonda `hypot` natywny-vs-V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): kompilacja
systemowego `hypot` z C i porównanie z `Math.hypot` z Node na reprezentatywnych
wejściach odchylenia krawędzi płaskiej pokazuje rozbieżność 1 ULP w 2 z 6 (Δ 7.1e-15 i
5.7e-14) — ostrze noża progu podziału, które przerzuca liczbę podziałów.
Nieredukowalne: żaden przenośny hypot nie odtwarza libm Apple (precedens `arm-pow.ts`
dla tej samej granicy). `sfdp.241_0`, niegdyś zaakceptowany w tej klasie,
był dryfem A1 od T28 i został wycofany (zob. powyżej).
`sfdp.42` **nie** należy do tej klasy: jego wpis w rejestrze to A1 (`comparisons/sfdp-42.md`),
a powyższa sonda go nie wyjaśniła.

Ścieżka silnika xdot **fdp** (`parity-fdp.json`, natywny `dot -Kfdp -Txdot`,
±0.5) pokazywała ten sam graf, `241_0`, jako należący do tej klasy: po
wstrzyknięciu dokładnych pozycji sprzed prowadzenia z wyroczni na jednej krawędzi
(`0->1#0`, maxΔ 3.39pt) pozostawało 11 liczbowych różnic `unfilled_bezier`, które
przypisywano remisowi współokręgowości incircle. To przypisanie było błędne.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) znalazła błąd portu: GTS
`swap_if_in_circle` buduje swoje dwie nowe ściany jako `gts_face_new(en, e5, e2)` i
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`), a `gts_triangle_vertices` odczytuje ścianę
z kolejności jej krawędzi, więc natywnie są one wypisywane jako (v3, v4, v2) i (v4, v3, v1);
port zapisywał obie obrócone o jeden, a `triCenter` routera multisplajnu sumował wierzchołki
w tej kolejności. Po poprawieniu kolejności fdp `241_0` zgadza się z natywnym na każdej
ścieżce (xdot pass, json conformant, plain i stderr równe), a jego wpisy w
`accepted-divergences-engines.json` i `accepted-divergences-json.json` zostały wycofane. `2095` w fdp jest natomiast **A1-drift, a nie A9**: wstrzyknięcie
pojedynczego węzła o pustej nazwie (po poprawieniu wstrzykiwacza przypisania tak, by dopasowywał
węzły o nazwie `""`) sprowadza jego residuum do zera — wcześniejszy „ogon A9” to
niewstrzyknięty pusty węzeł ciągnący za sobą incydentne krawędzie. Akceptacja sfdp `2095` miała
tę samą ślepą plamę — świeża regeneracja przypisania sfdp (2026-07-22) z poprawionym
wstrzykiwaczem potwierdziła, że też wstrzykuje się do 0, a jej akceptacja została usunięta (zob.
notę `2095 reclassified` powyżej).

**sfdp `2168_3` — `sin` z libm Apple o 1 ULP w `poly_init` (zamknięte 2026-12-24).** Od graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) obie strony prowadzą tę krawędź i nic nie wypisują, a xdot jest równy co do bajta; różnica w `sin` nadal występuje i nie zmienia żadnego wyjścia. Reszta tego akapitu to historia. **Dotyczy:** sfdp `2168_3` (tylko stderr: port wypisuje jedno dodatkowe ostrzeżenie `Pshortestpath`; przebieg ścieżki xdot przechodzi, ponieważ obie strony wracają do prostych linii). **Co się różni:** `shapes.c:2329` liczy `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); dla gamma = 1.0092081171617377 libm z macOS zwraca 0.8464104077694533, V8 poprawnie zaokrągloną wartość 0.8464104077694532 (1 ULP). Różnica trafia do routera multispline (`neatosplines.c:428,444` → `multispline.c:598`) jako punkt routera 10/18, y 28.391789367446776 wobec …78; trapez współokręgowy (punkty 9, 10, 15, 16) jest wtedy triangulowany inną przekątną Delaunaya, więc wielokąt korytarza krawędzi 1 się różni, a `Pshortestpath` zawodzi na wielokącie portu. **Dlaczego zaakceptowane:** kontrolowany eksperyment wstrzykujący tylko tę wartość `sin` czyni stderr, trójkąty, wielokąty i xdot identycznymi z natywnymi (sam `atan2` nie); pozycje sfdp są bitowo równe, a predykat incircle, pathplan, hypot w `makeObstacle` i kolejność arytmetyki pierścienia konturu wykluczono. Dopasowanie wymaga bitowo dokładnego modelu `sin` Apple, którego kod źródłowy nie jest publiczny; żaden przenośny kod go nie odtworzy (ta sama granica co precedens `arm-pow.ts`). **Dowód:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), wiersz 2026-10-20 T13.

---

### A10. Limit rozmiaru `Map` w V8 przy pakowaniu poliomin (`2784`, pięć silników opartych na pakowaniu) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stan w graphviz 16.1.3: aktywne, ale od 2026-12-25 poza przebiegami i bez
wpisów** (ostatni akapit tej sekcji). 16.1.3 nasyca rozmiar strony
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), tak samo port, więc `2783` i `2784`
są conformant w przeglądzie `dot`. Sam limit się nie zmienił. Port rzuca
`Map maximum size exceeded` na obu id, we wszystkich pięciu silnikach, w xdot, `json` i
imagemap (30 z 30 uruchomień, 2026-12-14). Poprawiona wyrocznia 16.1.3 kończy pracę: na `2783`
z `circo` wypisuje step 2147483647 i 2 011 656 764 komórek, te same liczby, do których
dochodzi port, przy 68.4 GB pamięci rezydentnej (2026-12-15).

Reszta tej sekcji opisuje graphviz 16.1.2.

**Dotyczy:** `2784` i `2783` w `circo`, `twopi`, `neato`, `fdp` i `sfdp`. Port
rzuca błąd w przebiegach xdot, `json` i imagemap wszystkich pięciu silników. W
przebiegach `plain` sama natywna wyrocznia nie kończy pracy w 300-sekundowym budżecie
przebiegu, więc te wiersze są błędami wyroczni (wyjątek to `2783` w `sfdp` `plain-ext`:
natywna wersja kończy, a port rzuca błąd). Natywna wersja potrzebuje na tych wejściach
od 180 do 410 s, więc wiersz `json` lub imagemap może też brzmieć jak błąd wyroczni,
gdy maszyna jest obciążona. W `dot`, `osage` i `patchwork` oba przechodzą.

`2783` ma ten sam kształt co `2784` i weszło do przebiegów w graphviz 16.1.2. W
16.1.2 jego 15 wierszy z błędem portu nie miało wpisu w rejestrze, więc dashboardy
pokazywały je jako niezaakceptowane błędy portu; tak samo było z wierszami `json` dla `2784` w `twopi`,
`neato`, `fdp` i `sfdp`. Od `1ac8efd5` do powyższych wpisów z 16.1.3
żaden z 30 wierszy nie miał wpisu.

**Co się dzieje.** `lib/pack/pack.c` zapisuje komórki zajmowane przez komponent w
`PointSet`. Dla `2784` (pojedynczy węzeł o wysokości 3e16 pt, `splines="ortho"`) wierna
arytmetyka całkowita `step`/rozmieszczenia wymaga 2 011 656 764 komórek; natywne
16.1.0 kończy w 482 s, zajmując 67,3 GB rezydentnie (szczyt 101 GB). `PointSet` portu
to `Map` z JavaScriptu, którą V8 ogranicza do 2^24 wpisów, więc rzuca
`Map maximum size exceeded`.

**Dlaczego zaakceptowane.** Limit środowiska uruchomieniowego poniżej kodu, a nie luka w logice; przyczyną jest
wierna arytmetyka z `97fcccd8` (wcześniej port obliczał mały,
błędny układ i nigdy nie osiągał limitu). Zaakceptowanym wynikiem jest rzucony
błąd, a nie werdykt `diverged`, więc do 2026-12-26 wpisy w
`accepted-divergences-engines.json`, `accepted-divergences-json.json` i
`accepted-divergences-map.json` deklarowały `verdict: "port-error"` z
`errIncludes: "Map maximum size exceeded"`. Dowody:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Wykluczone z przebiegów od 2026-12-25.** Oba id są w
`test/corpus/engine-exclusions.json` dla tych pięciu silników: program natywny potrzebuje
za każdym razem minut i około 65 GB, aby potwierdzić ten limit. Ich wpisy w rejestrach
zostały wycofane. Inna awaria na tych id nie
ujawniłaby się już w przebiegach.

### A11. Kolejność ścian Delaunaya w GTS przy zdegenerowanych danych — ZAMKNIĘTE {#a11-gts-delaunay-face-order-on-degenerate-input}

Zamknięte przez [U13](#u13): wyrocznia trianguluje bez GTS i podaje swoje ściany w jednej ustalonej kolejności, za którą podąża port ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS numerował ściany w kolejności tablicy kluczowanej wskaźnikiem, więc własna kolejność programu natywnego zmieniała się między uruchomieniami: 60 uruchomień na jednych zdegenerowanych danych dało 22 wyniki. `test/triangulation/oracle.test.ts` porównuje ściany z tymi z C, po kolei.

### A12. Brak prefiksu `<stdin>: ` w błędach leksera {#a12-no-stdin-prefix-on-lexer-errors}

**Dotyczy:** Błędy składni DOT zgłaszane przez lekser (`aagerror`) na stderr.

**Czym się różni.** Natywny CLI `dot` czytający standardowe wejście wypisuje `<stdin>: syntax error in line N …`; port wypisuje ten sam komunikat bez prefiksu `<stdin>: `.

**Dlaczego zaakceptowane.** `aagerror` (`lib/cgraph/scan.l:157`) dodaje `InputFile: ` tylko wtedy, gdy `InputFile` jest ustawiony. CLI ustawia go na `<stdin>` przy czytaniu standardowego wejścia; punkt wejścia biblioteki `agmemread`, który port odwzorowuje, zostawia go nieustawionego i nie wypisuje prefiksu. Port nie ma CLI, więc nie ma `InputFile`, który mógłby zgłosić. Sonda stderr normalizuje prefiks przy porównaniu.

### A13. Zwolniony kolor wypełnienia w odtwarzaniu `_background` (svg) — ZAMKNIĘTE {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 zwalnia kolory punktów gradientowego `bgcolor` po tym, jak `emit_xdot` odtworzy operacje rysowania grafu, a nie przed (zgłoszenie upstreamu [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Operacja bez własnego koloru wypełnienia wypisuje teraz pierwszy punkt gradientu również w wyjściu natywnym, tak jak port robił zawsze. `src/gvc/emit-xdot.test.ts` i `draw-replay-a13` porównują oba dokładnie.

### A14. Jedna krawędź pomocnicza na każdą parę klastrów-rodzeństwa (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Dotyczy:** `2475_1` w silniku `dot`, graf z 5 711 klastrami-rodzeństwem. Przy domyślnej stercie V8 (4 192 MB na maszynie referencyjnej) renderowanie portu kończy się błędem `JavaScript heap out of memory`, dlatego przegląd dot daje temu jednemu id większą stertę (`PORT_HEAP_MB` w `test/corpus/survey.ts`).

**Co się dzieje.** `separate_subclust` (`lib/dotgen/position.c:454`) dodaje do grafu ograniczeń współrzędnej x jedną krawędź pomocniczą dla każdej pary klastrów-rodzeństwa, których zakresy `rank` na siebie zachodzą, i wszystkie pozostają zaalokowane aż do `remove_aux_edges`. W `2475_1` zachodzi na siebie każda para: 16 304 905 krawędzi. Natywne 16.1.0 zużywa na każdą około 423 B i osiąga szczyt 8,41 GB rezydentnie. Port buduje te same krawędzie w tej samej kolejności (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Dlaczego zaakceptowane.** Wzrost jest własnością samego algorytmu w C, kwadratowy względem liczby klastrów-rodzeństwa, a już sam szczyt natywnego programu to dwukrotność domyślnej sterty V8. Własny udział portu zniknął: krawędź pomocnicza kosztowała wcześniej 995 B, bo każda niosła dodatkowo dwa obiekty `Port` i pustą `Map` atrybutów; teraz kosztuje 458 B. W tabeli `cN` to pierwsze N klastrów z `2475_1`, a każda komórka podaje szczyt pamięci rezydentnej i czas wykonania.

| Wejście | Pary klastrów | Natywne 16.1.0 | Port przed poprawką | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Dowody: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Ciągi kolorów escapowane w svg `fill=` i `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Dotyczy:** Wyjście svg dla listy kolorów, której pierwszy element jest znaną nazwą koloru, a dalsze elementy zawierają `"`, `&`, `<` lub `>`, na wypełnieniu węzła-punktu albo wypełnieniu grotu strzałki, na przykład `fillcolor="red:\" onclick=\"x"`.

**Czym się różni.** W svg znana nazwa koloru zachowuje cały ciąg listy, a natywny zapisuje go surowo w atrybucie (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), więc `"` kończy atrybut, a `onclick="x"` staje się osobnym atrybutem: `<ellipse fill="red:" onclick="x" …>`. Port escapuje ciąg jako XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Wypełnienie tekstu (`svg_textspan`) jest escapowane tak samo. Ciąg koloru bez tych czterech znaków jest zapisywany bajt po bajcie tak, jak zapisuje go natywny.

**Dlaczego zaakceptowane.** To poprawka bezpieczeństwa, wprowadzona decyzją opiekuna (#319, 2026-12-11) zamiast reguły ADR-0003, według której tylko dołączona poprawka upstreamu może zmienić zachowanie portu: wyjście natywnego pozwala niezaufanemu DOT dodawać do SVG atrybuty, takie jak procedury obsługi zdarzeń. Issue upstreamu: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` utrwala wyjście z escapowaniem dla sondy `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Niepełny znak na końcu łańcucha xdot jest odrzucany {#a16-partial-character-in-an-xdot-string}

**Dotyczy:** tekstu xdot napisanego ręcznie lub przez inne narzędzie, gdy liczba bajtów łańcucha kończy się wewnątrz znaku wielobajtowego. Taki tekst pochodzi z trzech miejsc: `_background`, zapisanego atrybutu rysowania, który `-Tjson` odczytuje z powrotem (na przykład `_tldraw_`), oraz takiego, który `getDrawOps` odczytuje, ponieważ renderer go nie zastąpił (na przykład `_draw_` na niewidocznym węźle). Graphviz nigdy nie zapisuje takiej liczby. Nie jest znane żadne wejście korpusu, które by ją zawierało.

**Czym się różni.** Łańcuch kończy się na ostatnim pełnym znaku. Program natywny (`lib/xdot/xdot.c:parseString`) zachowuje też pierwsze bajty następnego, które nie są poprawnym UTF-8: `T 1 2 0 5 1 -ÿ` ma w porcie tekst `""`, a natywnie pojedynczy bajt `C3`. Komunikat wymieniający łańcuch zmienia się wraz z nim: dla `S 5 -bold中` program natywny ostrzega, że styl `bold` + `E4` nie jest obsługiwany, a port odczytuje obsługiwany styl `bold` i nic nie wypisuje. Liczba operacji i flaga błędu parsowania są takie same: obie strony zatrzymują się na tej liczbie i odrzucają dalsze operacje, bez ostrzeżenia.

**Dlaczego zaakceptowane.** Decyzja opiekuna w [#330](https://github.com/knowvah/dot-engine/issues/330): strumień operacji podąża za C, a niepełny znak jest odrzucany. `src/xdot/parse-string-bytes.test.ts` utrwala to względem wyjścia libxdot.

### A17. Topologiczne rybie oko: skończone pozycje tam, gdzie C dzieli przez zero {#a17-topological-fisheye}

**Dotyczy:** wyłącznie `@knowvah/dot-engine/topfish`, dla grafu z jednym węzłem, takiego, którego wszystkie węzły leżą w jednym miejscu lub na jednej linii, albo takiego, który ma w jednym miejscu tak wiele węzłów, że całe sąsiedztwo (do 41 elementów) nie ma rozciągłości.

**Czym się różni.** `rescale_layout_polar` ze Smyrny (`lib/topfish/rescale_layout.c`) dzieli przez wysokość układu i przez średnią długość krawędzi wokół każdego elementu, więc daje NaN lub nieskończoność, gdy jedna z nich wynosi 0. Port zawsze daje skończone pozycje wewnątrz obszaru. Pokazuje też punkt skupienia jako osobny element, gdy leży na nim więcej niż `fineNodes` węzłów, podczas gdy C może go scalić. Cztery rzeczy nie mają wpływu na to, które obrazy są poprawne, ale sprawiają, że obraz portu różni się od danego uruchomienia Smyrny: kolejność sąsiadów (w C wynika z adresów pamięci), wybór między dwiema przekątnymi punktów na okręgu, liczby losowe (tutaj ustalone) oraz obszar, który nie jest przycinany do liczb całkowitych.

**Dlaczego zaakceptowane.** Przeglądarka nie może narysować węzła w NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) wymienia każdą różnicę wraz z uzasadnieniem. `test/topfish/oracle.test.ts` porównuje każdy krok z C i utrwala, dla których grafów C nie daje skończonej pozycji; `src/topfish/topfish.test.ts` sprawdza pozycje portu na tych samych grafach.

### A18. Usuwanie nakładania: krawędzie Delaunaya punktów na jednym okręgu — ZAMKNIĘTE {#a18-delaunay-edges}

Zamknięte przez [U13](#u13): wyrocznia stosuje teraz te same reguły co port ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), a wszystkie 14 zaakceptowanych wierszy xdot przechodzi, podobnie jak ich wiersze `json`, imagemap i `plain`. Nie pozostał żaden wpis. Od 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) do tego czasu port brał przekątną od punktu o najniższym numerze spośród czterech punktów na okręgu, a program natywny tę, do której akurat doszedł GTS; port zachowywał też krawędzie otoczki wypukłej, które GTS pomijał. [Strona porównania](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) przechowuje zapis.

---

## Dołączone poprawki upstreamu (seria U) {#u-series}

Wyrocznią zgodności jest graphviz 16.1.3 z łatkami z
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Poprawkę U1 scalono w upstreamie po tagu 16.1.3 jako `e0c59b69a` (graphviz 17.0.0).
Dołączona łatka to teraz ten scalony commit, przeniesiony przez cherry-pick na tag
16.1.3.
Wiersz trafia do serii U dopiero po zgłoszeniu jego merge requestu w upstreamie
(ADR-0003, D2); od tej chwili łatka jest dołączona, a port podąża za poprawką
w C. Poprawka, która istnieje tylko jako gałąź forka lub zgłoszenie w forku, zostaje tam, gdzie jest
(na przykład pod A15 lub częścią 10). Wpis serii U nie jest zaakceptowaną różnicą:
port i poprawiona wyrocznia są zgodne, a łatkę usuwa się, gdy poprawka
trafi do wydania, do którego się przypinamy.

U2 do U4 dołączono 2026-12-12, przed portem
([#374](https://github.com/knowvah/dot-engine/issues/374)). Port podąża za U2
od [#376](https://github.com/knowvah/dot-engine/issues/376), za U3 od
[#377](https://github.com/knowvah/dot-engine/issues/377), a za U4 od
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Poprawka | Upstream (MR/zgłoszenie) | Łatka | Status | Usunąć, gdy |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` w `-Tplain` i `-Tplain-ext` nie czyta już zwolnionej pamięci, gdy drukuje etykietę, która nie wymaga cudzysłowów ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | scalone w upstreamie (17.0.0), dołączone do 16.1.3 | przy przejściu na wydanie zawierające `e0c59b69a` |
| U2 {#u2} | Węzeł należący i do klastra, i do zbioru rang opuszcza klaster niezależnie od tego, który z nich występuje w wejściu pierwszy, więc klastry i zbiory rang nie są już łączone: `rank.c:collapse_sets` przetwarza zbiory rang przed klastrami. Zmienia 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 i 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | scalone w upstreamie, dołączone do 16.1.3; port podąża za tym od [#376](https://github.com/knowvah/dot-engine/issues/376) | przy przejściu na wydanie zawierające scaloną poprawkę |
| U3 {#u3} | Zbiór ograniczony zarówno do pierwszej, jak i do ostatniej rangi zostaje na pierwszej, z ostrzeżeniem, zamiast tworzyć cykl (`trouble in init_rank`): `rank.c:minmax_edges`. Zbiór jest na pierwszej randze jako `min` lub `source`, a na ostatniej jako `max` lub `sink`. Zmienia 1328 i 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | scalone w upstreamie, dołączone do 16.1.3; port podąża za tym od [#377](https://github.com/knowvah/dot-engine/issues/377) | przy przejściu na wydanie zawierające scaloną poprawkę |
| U4 {#u4} | `concentrate=true`: głowy scalonych krawędzi są przycinane do własnego węzła, powtórzone krawędzie do i od klastrów są rysowane raz, a krawędzie do różnych portów węzła nie są już gubione. Zmienia 2764, 2764_1, 2765, 2765_1 i graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | scalone w upstreamie, dołączone do 16.1.3; port podąża za tym od [#378](https://github.com/knowvah/dot-engine/issues/378) | przy przejściu na wydanie zawierające scaloną poprawkę |
| U5 {#u5} | neato nie zwalnia już wielokąta dwa razy ani nie powoduje wycieku, gdy prowadzenie pojedynczej krawędzi się nie powiedzie: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` bez podbicia rewizji wtyczki, `842a7cf1f`, `54fcdfaab`) | scalone w upstreamie, dołączone do 16.1.3; dotyczy tylko pamięci, nie ma czego portować | przy przejściu na wydanie zawierające scaloną poprawkę |
| U6 {#u6} | `mode=hier` z większą liczbą wymiarów niż węzłów nie zapisuje już poza wektorami kierunków: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | scalone w upstreamie, dołączone do 16.1.3; port podąża za tym | przy przejściu na wydanie zawierające scaloną poprawkę |
| U7 {#u7} | `mode=KK` z `model=circuit` lub `model=mds` indeksuje swoje macierze id węzła, a nie numerem sekwencyjnym. `model=circuit` daje teraz układ circuit dla grafu spójnego; wcześniej zawsze ostrzegał i używał najkrótszych ścieżek: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | scalone w upstreamie, dołączone do 16.1.3; port podąża za tym | przy przejściu na wydanie zawierające scaloną poprawkę |
| U8 {#u8} | fdp czyści wskaźniki węzłów pochodnych, gdy zwalnia graf pochodny, i zwalnia go, gdy układ klastra się nie powiedzie: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | scalone w upstreamie, dołączone do 16.1.3; port też je czyści, bez zmiany w wyjściu | przy przejściu na wydanie zawierające scaloną poprawkę |
| U9 {#u9} | `gvpack` nie wpuszcza swoich klonów klastrów do rekordów wejściowych i zatrzymuje się tylko na błędach, a nie na ostrzeżeniach | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | scalone w upstreamie, dołączone do 16.1.3; `gvpack` nie jest przeportowany | przy przejściu na wydanie zawierające scaloną poprawkę |
| U10 {#u10} | `TB_balance` sumuje wagi krawędzi w 64 bitach: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | scalone w upstreamie, dołączone do 16.1.3; nie ma czego portować: port dodaje wagi jako liczby double, które się nie zawijają | przy przejściu na wydanie zawierające scaloną poprawkę |
| U11 {#u11} | Usuwanie nakładania Prism uznaje, że dwa węzły się nakładają, tylko wtedy, gdy się nakładają. Od Graphviz 12.0.0 liczyły się dowolne dwa węzły na podobnej wysokości, niezależnie od odległości, więc prism trzymał je osobno i nie mógł zmniejszyć układu, w którym było miejsce. Pozycja NaN nie powoduje już awarii przemiatania: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | zgłoszone | przypięte jest wydanie, które to zawiera |
| U12 {#u12} | Punkt końcowy krawędzi, który błąd zaokrąglenia wystawia tuż poza wielokąt prowadzenia (o mniej niż 1e-6), nie powoduje już niepowodzenia `Pshortestpath`: przyjmuje go najbliższy trójkąt. Wcześniej dot gubił krawędź, a pozostałe silniki rysowały ją, wraz z ewentualnymi krawędziami równoległymi, na jednej ścieżce awaryjnej: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` staje się `area2`. Zmienia graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record i tree-graphs-directed-structs na dot oraz niektóre z 2168_1 do 2168_4, 241_0, 241_1, 42 i tree-graphs-undirected-ngk10_4 na circo, twopi, neato, fdp i sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | zgłoszone; port podąża za tym od [#450](https://github.com/knowvah/dot-engine/issues/450) | przypięte jest wydanie, które to zawiera |
| U13 {#u13} | Triangulacja Delaunaya nie używa już GTS. Jest dokładna, bierze przekątną od punktu o najniższym numerze spośród punktów na jednym okręgu i daje ten sam wynik w każdym uruchomieniu. Służy usuwaniu nakładania prism, `smoothing` w sfdp i prowadzeniu krawędzi wokół przeszkód, gdzie inne trójkąty mogą dać inną trasę: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nowe `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Kończy A11 i A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` do `0036` | zgłoszone (ostatnie trzy jako szkice); port podąża za tym od [#433](https://github.com/knowvah/dot-engine/issues/433) | przypięte jest wydanie, które to zawiera |

**Historia U1.** Do łatki 0001 zwolniona etykieta była zaakceptowanym błędem wyroczni
(klasa A4, „canon() use-after-free”). `canon` (`lib/common/output.c`) zwalniał
odwołanie z `agstrdup`, zanim zwrócił łańcuch, więc program natywny drukował pustą lub
śmieciową etykietę dla tekstu takiego jak `\N`, po którym następuje inny tekst. Port
drukował poprawny tekst. Poprawiona wyrocznia też drukuje ten tekst. Z 64
zaakceptowanych wpisów `plain`, które się na tym opierały, 57 wycofano: każdy id w każdym
silniku poza `graphs-b56`. 7 wpisów `graphs-b56` zostało, z nowym powodem:
program natywny zapisuje surowy bajt Latin-1 tej etykiety przy `charset=latin1`, a port
drukował UTF-8. #207 wycofało także te 7: przy wejściu bajtowym port zapisuje ten sam
surowy bajt ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream naprawił defekt u źródła: scalony `e0c59b69a` sprawia, że
`agstrcanon` (`lib/cgraph/write.c`) zawsze zwraca bufor wywołującego, a przy
16.1.3 ten commit zastąpił pierwotną łatkę `output.c`.

---

## Oczekujące porty z 16.1.1 {#pending-16-1-1-ports}

Wyrocznia przeszła z graphviz 16.1.0 na 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Każda poniższa zmiana upstreamu odsuwa niektóre id od portu, który w tych miejscach nadal podąża za 16.1.0, dopóki zmiana nie zostanie przeportowana. Liczby pochodzą z klasyfikacji nowej linii bazowej (`plans/graphviz-16-1-1-rebaseline/classification/`), która każdą zmianę werdyktu między dwiema wyroczniami sprowadziła do przyczyny. To nie są zaakceptowane różnice: każda jest otwartą pracą w swoim zgłoszeniu.

| zgłoszenie | zmiana upstreamu | id, które przesunęły się w 16.1.1 | silniki |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` pomija rank, którego przychodzące płaskie krawędzie są ograniczone | 34 id przeglądu conformant → diverged (23) lub structural-match (11), wśród nich `2368` i `2592`; `2854_1` i `2855` przestały się wieszać w natywnej wersji i są teraz conformant. Golden: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` i 10 `pt-issue-*` fixture'ów (`test/golden/known-failing.json`) | `dot`; te 34 id opuszczają też każde przejście silników, które bierze id conformant z przeglądu |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutacja segmentów ortho z `rand()` libc | 6: circo `1658` (teraz błąd wyroczni), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` zapisuje krawędzie po węzłach ciała, w kolejności tworzenia | 2: `1514`, `1581` | `-Tdot`, `-Txdot` wyjście |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | niepowodzenie układu, gdy krawędź pomocnicza jest zbyt długa | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` liczy oznaczone nieprzylegające krawędzie `other` dla ranku abomination | 1: `2723` (natywna wersja ulegała awarii w 16.1.0; teraz kończy z kodem 1 i SVG, którego port jeszcze nie tworzy) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | odrzucenie ścieżki, której wszystkie pola są zdegenerowane | 1: `2778` (ten sam wzorzec co `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | nieudokumentowany atrybut `compact` zostaje usunięty | brak id korpusu; golden `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | reszta zmian zachowania w 16.1.1 | brak w korpusie i w golden | — |

Wejścia, które docierają do każdej zmiany, śledzi [#148](https://github.com/knowvah/dot-engine/issues/148).

**Stan w graphviz 16.1.2:** każde zgłoszenie z tej tabeli jest zamknięte, a jego zmiana
przeportowana. Tabela pozostaje jako historia. 34 id z #158, 4 z #160, `2783` (#164)
i 14 wejść dodanych w 16.1.1 jest znów conformant w `dot` i wróciło do każdego przebiegu.

## Porty 16.1.2 {#pending-16-1-2-ports}

Wyrocznia przeszła z graphviz 16.1.1 na 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Klasyfikacja nowej linii bazowej
(`plans/graphviz-16-1-2-rebaseline/classification/`) sprowadziła każdy zmieniony
wynik do przyczyny. Tylko dwie zmiany upstreamu przesuwają wynik korpusu: pominięcie
renderowania, opisane w następnej sekcji, oraz zmiana `mapc`. Żadna nie jest
zaakceptowaną różnicą. Zmiana `mapc` jest przeportowana
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` wyszukuje teraz nazwę
końca krawędzi w mapie klastrów i zachowuje klaster, gdy
`is_a_cluster` jest spełnione, więc koniec wskazujący klaster z `cluster=true` lub klaster o nazwie
różniącej się wielkością liter staje się krawędzią klastra, tak jak natywnie. Jego jedyny id korpusu, fdp `2717`
(program natywny ulegał awarii w 16.1.1, a w 16.1.2 renderuje), miał dodatkowy węzeł
`domestic_cats`; teraz jest równy większościowemu układowi natywnemu w svg, xdot, `-Tdot`,
`plain` i `json`, a imagemap był już conformant. Natywny `2717` jest
niedeterministyczny: przy 20 losowaniach na format daje jeden z dwóch układów,
większościowy w od 13 (`plain`) do 18 (`json`) z nich
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Pominięcie renderowania nie
jest przeportowane ([#299](https://github.com/knowvah/dot-engine/issues/299)): port
zachowuje zachowanie libgvc i renderuje po błędzie układu. Jego 26 id z przeglądu
`dot` i 5 id silników to błędy wyroczni, a jego 3 wejścia golden zachowują referencję
z 16.1.1; zob. [pominięcie renderowania w 16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 dodaje siedem wejść. [#298](https://github.com/knowvah/dot-engine/issues/298)
dopuściło sześć z nich do korpusu: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
i `2870_3`. `2762`, `2762_1`, `2764` i `2764_1` są conformant w svg, xdot,
`-Tdot`, `plain`, `json` i imagemap; `2745` był pominięciem renderowania, dopóki
poprawiona wyrocznia nie przyjęła graphviz!5211 ([U3](#u3)). `2764` i
`2764_1` to wejścia upstreamu dla wariantu zapasowego `conc_slope`, gdy węzeł nie ma krawędzi
wchodzących lub wychodzących, który przeportowało [#301](https://github.com/knowvah/dot-engine/issues/301):
na tych dwóch wejściach port ograniczał wtedy końcowe nachylenie jednej krawędzi
tak jak 16.1.2, a rysunek był taki sam, ponieważ odcinek trasy, który
to nachylenie kształtuje, leży wewnątrz węzła głowy. Żadne wyjście nie zmieniło się wtedy na
21 wejściach korpusu z `concentrate=true` (126 wierszy id i formatu na `dot`), w tym na
tych dwóch. Od graphviz!5212 ([U4](#u4)) powtórzona krawędź, która docierała do
wariantu zapasowego, nie jest prowadzona, więc żadne z tych wejść już do niego nie dociera.
`2870_3` rzucał wyjątek w porcie, dopóki [#300](https://github.com/knowvah/dot-engine/issues/300)
nie przeportowało zmiany, która naprawiła go natywnie (`flat_edges` pomija pętle własne w
skanie `other`, więc pętla z etykietą na randze 0 nie dodaje już pustej rangi); teraz
jest conformant w tych samych sześciu formatach. Siódmy, `2760`, był
w kwarantannie jako `oracle-crash`: natywny 16.1.2 ulega na nim awarii z błędem segmentacji,
a upstream oznacza jego test jako oczekiwane niepowodzenie. Poprawiona wyrocznia 16.1.3
go renderuje ([U2](#u2)), a port jest mu równy w tych samych sześciu formatach
od [#376](https://github.com/knowvah/dot-engine/issues/376), więc
[#357](https://github.com/knowvah/dot-engine/issues/357) go dopuściło.
Niepoprawiony 16.1.3 nadal ulega na nim awarii z błędem segmentacji.

[#298](https://github.com/knowvah/dot-engine/issues/298) dopuściło też sześć
wejść, które były w kwarantannie jako `oracle-crash`, ale nie powodują awarii wyroczni:
`2746`, `2761`, `2761_1` oraz trzy pliki spoza
`tests/`: `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` i
`tree-graphs-directed-structs`. Natywny 16.1.2 kończy na każdym z nich z kodem 1 i błędem
układu, więc wszystkie sześć było pominięciami renderowania; `2761` i `2761_1` renderują się, odkąd wyrocznia
ma dołączone [U2](#u2), a trzy id `tree-*`, odkąd ma [U12](#u12).

**Stan w graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
i [#314](https://github.com/knowvah/dot-engine/issues/314) są zamknięte i przeportowane, a [#299](https://github.com/knowvah/dot-engine/issues/299) zamknięto jako
nieprzeportowane (pominięcie renderowania, następna sekcja).

## Porty 16.1.3 {#pending-16-1-3-ports}

Wyrocznia przeszła z graphviz 16.1.2 na 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Klasyfikacja ponownego wyznaczenia punktu odniesienia
(`plans/graphviz-16-1-3-rebaseline/classification/`) sprowadziła każdy zmieniony
wynik do przyczyny: zmiany w 16.1.3, commita portu na main, nieaktualnego rejestru
albo zmienności wersji natywnej. Dwie zmiany upstreamu przesuwają wynik korpusu. Żadna nie jest
zaakceptowaną różnicą; każda to otwarta praca w swoim zgłoszeniu, śledzona od
[#363](https://github.com/knowvah/dot-engine/issues/363), chyba że jej wiersz mówi,
że jest przeportowana.

| zgłoszenie | zmiana upstreamu | id, które przesunęły się w 16.1.3 | silniki |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` i `init_job_pagination` nasycają się (`f9c0849b3`, `9602a6669`) | 2: `2783` i `2784`, conformant → structural-match w przeglądzie `dot`. Oba wypadły ze wszystkich przebiegów (56 wierszy). Przeportowane: oba są znów równe natywnym na `dot`, a tabele zmienią się przy następnym przeglądzie | `dot`; każdy przebieg silnika je traci |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` i `genPorts` w fdp porządkują węzły według `ND_id` (`eb0eda57c`, upstream 2879) | 10 wierszy dla 7 id, wszystkie niedeterministyczne w wyroczni w 16.1.2, a teraz deterministyczne. `1652`, `2108`, `2371` i `2475_2` przechodzą; `2475_1` rozjeżdża się przez dryf solvera; w `json` `share-b124` jest conformant, a `tree-doc-infosrc-plugins` zaakceptowany. Port już porządkuje według kolejności utworzenia, jak 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | nasycenie wagi w `basic_merge` (#359: przeportowane, z resztą `basic_merge` i `merge_oneway`. Graf, którego scalone wagi przekroczyły INT_MAX, rzucał błąd, a teraz się rysuje. Pozostałe sumy wag zawijają się tak jak natywne od [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, współczynnik `group` i `merge` w newrank. Suma, która zawija się do ujemnej wagi, rzuca błąd limitu 32-bitowego, podczas gdy program natywny ulega awarii lub kończy z kodem 1; zob. [#397](https://github.com/knowvah/dot-engine/issues/397)); operacje tekstowe `_background`; znaki ucieczki odwrotnego ukośnika w `parseString` (#361: parsowanie jest przeportowane, razem z [#330](https://github.com/knowvah/dot-engine/issues/330); operacje tekstowe, które zasila w `_background`, nie są rysowane do czasu #360); `pack` czyta `sortv` jako bez znaku (#365: przeportowane. Ujemne `sortv` teraz się zawija i sortuje swój komponent na końcu, tak jak natywnie; port czytał je dawniej jako 0 i sortował na początku. Odczyt podąża za libc z macOS, która czyta najwyżej 512 znaków liczby, czego glibc nie robi, więc wyrocznia zbudowana na Linuksie czyta dłuższe `sortv` inaczej. Komponenty dot dostają `sortv` tylko od podgrafu `_cc_<n>` użytkownika, którego port jeszcze nie wykorzystuje ponownie, [#349](https://github.com/knowvah/dot-engine/issues/349)) | brak w przebiegach korpusu i w goldenach | `dot`; xdot; xdot; `pack` |

### Wejścia 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 dodaje siedem wejść: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` i `xdot_slash_span`. Były w kwarantannie jako `pending-input`,
dopóki [#357](https://github.com/knowvah/dot-engine/issues/357) ich nie dopuściło,
razem z `2760` (poprzednia sekcja).

- **Conformant na `dot`:** sześć z nich i `2760` są równe natywnej poprawionej 16.1.3
  w svg, xdot, `-Tdot`, `plain`, `json` i imagemap.
  - `2753` i `2754` to jedno wejście dwa razy: `flat_edges` z `nslimit1=0`.
  - `2880` używa `splines=ortho`.
  - `xdot_span` i `xdot_slash_span` nie rysują operacji `T` po żadnej stronie.
    Drugi krok upstreamu dla `xdot_slash_span` (`neato -n1`) czeka na
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` na `dot`:** program natywny kończy z kodem 1 bez wyjścia. To zakończenie pochodzi z
  biblioteki, a nie z pominięcia renderowania w poleceniu `dot` (następna sekcja):
  `lib/common/ns.c:x_cutval` zgłasza `Error: overflow when computing edge
  weight sum` i kończy proces. Port wypisuje tę samą linię i rzuca
  `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Dlatego jego wiersz
  w przeglądzie brzmi `oracle-error`.
- **Pozostałe silniki:** na siedmiu pozostałych silnikach wszystkie osiem id jest równych natywnym
  w tych samych sześciu formatach, z wyjątkiem następujących:

| id | silnik | różnica | przyczyna | zgłoszenie |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | trójkąt jest narysowany w innej orientacji | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` w `spring_electrical_embedding` zaokrągla bliski remis inaczej w libm macOS i w `pow` portu; `pcp_rotate` zamienia dryf w obrót | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | pozycje dryfują najwyżej o 0.037 pt | A1, ten sam bliski remis `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Te osiem id nie ma jeszcze wierszy w przeglądzie ani w przebiegach. Wejdą do przeglądu i
przebiegów przy następnym pełnym uruchomieniu przez opiekuna. Klasyfikacja to
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Pominięcie renderowania w 16.1.2 (nieprzeportowane, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 zachowuje to pominięcie; liczby w tej sekcji dotyczą 16.1.3.

Od graphviz 16.1.2 polecenie `dot` nie renderuje, gdy układ zgłosił błąd
(commit upstreamu `19b33b581`, `cmd/dot/dot.c:main`): kończy z kodem 1 i nic nie
zapisuje. Graphviz 16.1.1 też kończył z kodem 1, ale zapisywał na wpół ułożony dokument.
Port nadal renderuje te wejścia, tak jak 16.1.1.

Opiekun rozstrzygnął w [#299](https://github.com/knowvah/dot-engine/issues/299):
nie portować. Przy błędzie układu (`agerr` na poziomie błędu) natywny `dot` 16.1.2
nic nie zapisuje i kończy z kodem 1. Port renderuje rysunek i zgłasza błąd
przez `console.error` albo do procedury obsługi ustawionej przez `agseterrf`, tak jak
`gvLayout` z libgvc, po którym następuje `gvRender`. Rysunek wyrenderowany po zgłoszonym
błędzie pochodzi z układu, który nie powiódł się w połowie, więc może być niekompletny.

Program, który chce pominięcia jak w `dot`, może je zbudować na podstawie raportu o błędzie:
zainstalować procedurę obsługi przez `agseterrf`, wyrenderować, przywrócić poprzednią procedurę
(wywołanie ją zwraca) i odrzucić rysunek, gdy procedura otrzymała fragment
`"Error"`. Każdy komunikat dociera do procedury we fragmentach: poziom (`"Error"`
lub `"Warning"`), potem `": "`, potem tekst. Procedura obowiązuje dla całego procesu,
a nie dla pojedynczego renderowania, i zastępuje konsolę: bez procedury błędy trafiają do
`console.error`, a ostrzeżenia do `console.warn`.

- Zmiana w upstreamie jest w poleceniu, a nie w bibliotece. W
  `cmd/dot/dot.c:main` (linie 70-77 w 16.1.2) pętla po grafach wejściowych
  wywołuje `agreseterrors()` po `gvLayoutJobs` i wywołuje `gvRenderJobs` tylko
  wtedy, gdy zwraca ono 0. Gałąź `-P` (`gvPluginsGraph`, linie 61-63) nadal
  układa i renderuje bez tego sprawdzenia.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) zwraca najwyższy poziom błędu,
  jaki `agerr` widział od ostatniego zerowania, i go czyści, więc ostrzeżenie nie powoduje
  pominięcia renderowania, a błąd powoduje.
- Żadna funkcja biblioteki nie wywołuje `agreseterrors`. W 16.1.2 wywołują ją `dot`
  (`cmd/dot/dot.c:71` i `:75`) oraz GUI Qt `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), dwa programy.
- Dlatego program, który linkuje libgvc i wywołuje `gvLayout`, a potem `gvRender`, nadal
  dostaje rysunek po błędzie układu. Port jest biblioteką i robi to, co
  libgvc.

Sondą jest `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| kompilacja | kod wyjścia | wyjście | raport o błędzie |
|---|---|---|---|
| natywny `dot` 16.1.2 poprawiony, `-Tsvg` | 1 | 0 bajtów | stderr `Error: ordering 'bogus' not recognized.` |
| natywny `dot` 16.1.1 poprawiony, `-Tsvg` | 1 | 1306 bajtów | ta sama linia |
| port, `renderSvg(src, 'dot')` | n/a | 1294 bajty, 2 węzły | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, z procedurą ustawioną przez `agseterrf` | n/a | rysunek | procedura otrzymuje `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Bez natywnego dokumentu nie ma czego porównywać, więc każdy poniższy wiersz to
błąd wyroczni, a nie rozbieżność ani zaakceptowana różnica. Nie każdy wiersz
`oracle-error` jest pominięciem renderowania: natywne zakończenie dla `2750` pochodzi z
biblioteki ([wejścia 16.1.3](#inputs-16-1-3)), więc nie ma go w tej tabeli.

**Przegląd `dot`, 26 id**, według pierwszego błędu zgłoszonego przez układ. 25 było w
przeglądzie w 16.1.1 (wszystkie conformant poza `2781` i `2781_1`, które były
structural match). Pozostały 1 został dopuszczony przez
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Przegląd
uruchomiony ponownie w 16.1.3 zapisuje go jako błąd wyroczni.

| pierwszy błąd | id |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

Cztery kolejne id, `1581`, `2761`, `2761_1` i `2825`, były w tabeli
(`install_in_rank` oraz `rebuild_vlists: lead is null for rank 1`), dopóki
poprawiona wyrocznia nie przyjęła graphviz!5195 ([U2](#u2)). Program natywny renderuje teraz wszystkie cztery, a
port jest mu równy od [#376](https://github.com/knowvah/dot-engine/issues/376). Ich wiersze w
przeglądzie pozostają błędami wyroczni do następnego pełnego przeglądu. Na `2761` i `2761_1`
port dawniej rzucał błąd, ponieważ układ spakowanego komponentu ignoruje nieudany
krok minimalizacji przecięć ([#235](https://github.com/knowvah/dot-engine/issues/235)). Ta
luka nadal istnieje w kodzie, ale żadne znane wejście już do niej nie dociera.

Dwa kolejne id, `1328` i `2745`, były w wierszu `trouble in init_rank`, dopóki
poprawiona wyrocznia nie przyjęła graphviz!5211 ([U3](#u3)). Program natywny renderuje teraz oba, z
ostrzeżeniem, a port jest mu równy od
[#377](https://github.com/knowvah/dot-engine/issues/377). Ich wiersze w przeglądzie pozostają
błędami wyroczni do następnego pełnego przeglądu.

Cztery kolejne id, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` i `tree-graphs-directed-structs`, były w wierszu
`Pshortestpath failed`, dopóki poprawiona wyrocznia nie przyjęła graphviz!5265
([U12](#u12)). Program natywny prowadzi teraz ich krawędź portu rekordu, a port jest mu równy
od [#450](https://github.com/knowvah/dot-engine/issues/450). Ich wiersze w przeglądzie
pozostają błędami wyroczni do następnego pełnego przeglądu. `1332` i `2470` nadal zawodzą, po
obu stronach: najpierw pojawia się `triangulation failed`, a trójkąty utworzone do tego
momentu są oddalone od punktu końcowego o 9.8 i 450 pt.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Od
[#302](https://github.com/knowvah/dot-engine/issues/302) port zgłasza dla `2746`
`in routesplines, Proutespline failed` i `lost 00 1 edge` tak jak program natywny, i
nadal zapisuje dokument tam, gdzie program natywny nic nie zapisuje (pominięcie renderowania,
nieprzeportowane, [#299](https://github.com/knowvah/dot-engine/issues/299)); test to
`src/layout/dot/proutespline-fail-2746.test.ts`.

Pięć kolejnych id, `1879`, `2619`, `2821_0`, `2821_1` i `2821_2`, było wymienionych w
wierszu o obrazach do
[#314](https://github.com/knowvah/dot-engine/issues/314): narzędzie uruchamiało natywną wersję
z katalogu głównego repozytorium, gdzie nie znajduje się obrazów nazwanych w ich wejściach.
Natywna wersja działa teraz z korzenia korpusu, tak jak zestaw testów upstreamu, a
procesy robocze portu ustalają rozmiary obrazów tak jak ona
(`test/corpus/corpus-image-sizer.ts`). Przegląd uruchomiony ponownie w 16.1.3 wykazał, że wszystkie
pięć jest conformant, i wróciły do każdego przebiegu.

**Każdy inny przebieg.** Przebiegi `-Tdot`, xdot, `json`, imagemap i `plain` oraz
wszystkie siedem przebiegów silników biorą id ze zbioru conformant z przeglądu. Z
29 id z przeglądu, które przestały się renderować w 16.1.2 (25 powyższych oraz `1328`,
`1581`, `2825` i `graphs-structs`, które znów się renderują), 16 było w tym zbiorze, więc tych 16
nie jest już uwzględnianych w żadnym silniku ani formacie: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` i
`graphs-structs`. Ich zaakceptowane wpisy w rejestrach poszczególnych silników zostały
wycofane. Większość z nich nadal renderuje się natywnie w innych silnikach (89 ze
112 par id i silnika), więc silniki tracą pokrycie, które mogłyby zachować.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` i `2619` też były poza przebiegami do #314 i wróciły do nich przy
ponownym uruchomieniu w 16.1.3; `1328`, `1581`, `2825` i `graphs-structs` wrócą do nich przy
następnym pełnym przeglądzie.

**W samym silniku, 5 id** (wiersze xdot, `json`, imagemap i `plain`, wszystkie
przechodzące w 16.1.1):

| silnik | id | błąd |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (port jeszcze go nie wypisuje, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Rejestry błędów wyroczni oznaczają tych pięć jako `native-crash`, ponieważ klasyfikator
nie ma innej klasy dla „każda próba zawiodła”; natywna wersja kończy z kodem 1 bez
wyjścia i nie ulega awarii.

**Golden, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` i
`pt-issue-31-zuduxu` zachowują referencję z graphviz 16.1.1, ponieważ 16.1.2 i
16.1.3 żadnej nie zapisują (`test/golden/inputs/PROVENANCE.md`).

## Śledzony długi ogon (atrybuty `dot` i przypadki brzegowe) {#tracked-long-tail-dot-attribute-edge-case}

Na **ustawieniach domyślnych** silnik `dot` zgadza się z binarką C w ciasnej deterministycznej
tolerancji na korpusie golden (werdykt `conformant`; zob. notę na
początku). Pozostałe różnice to **długi ogon atrybutów i
przypadków brzegowych** — historycznie najtrudniejsza część każdego portu Graphviz. W odróżnieniu od
zaakceptowanych różnic powyżej, te *zostaną* zamknięte; są śledzone na żywo, z
liczbami, w
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategoria | Co się różni |
|---|---|
| **path-structure** | Prowadzenie splajnów krawędzi w określonych konfiguracjach (np. niektóre przypadki krawędzi płaskich i gęstych korytarzy). |
| **element-count** | Funkcja, która w pewnych grafach emituje więcej/mniej elementów SVG niż C. |
| **color-stroke** | Różnice w emisji obrysu/wypełnienia dla określonych atrybutów stylu. |
| **parser-gap** | Niewielka liczba wejść DOT, których parser jeszcze w pełni nie akceptuje. |

Jeśli twój graf używa tylko typowych atrybutów i silnika `dot`, prawie na pewno
jesteś na ścieżce zgodności w tolerancji deterministycznej. Jeśli układ wygląda źle, sprawdź w `PARITY-dot.md`
tę klasę wejść — to prawdopodobnie śledzona pozycja z misją naprawczą przypiętą do wyroczni,
a nie niewiadoma.

> **Uwaga o przypadkach sterowanych etykietami.** Klasa pomiaru tekstu (A2) jest zamknięta —
> żaden graf `dot` nie jest już w niej akceptowany. Graf, który dziś siedzi na
> structural-match, to śledzona luka, a nie różnica metryk czcionki.

### Groty krawędzi przeciwstawnych przy `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Gdy `concentrate=true` scala antyrównoległą parę (`A->B; B->A`) w jedną
ocalałą krawędź, ta krawędź musi rysować grot na **obu** końcach. Jest to teraz
przeportowane (gałąź `conc_opp_flag` w `arrow_flags`; zob.
`src/common/splines-clip.ts:arrowFlags`), więc `graphs-b135`, `167` i `2087`
się zgadzają (rozbieżność `element-count` z brakującym grotem i jej skutek uboczny
`@d` nieprzyciętego splajnu zniknęły).

Niektóre grafy z concentrate **zachowują osobne, wcześniej istniejące residuum**, którego
poprawka grotów **nie** obejmuje — jest to różnica pozycji **współrzędnej x**
węzła (x-sieciowy simplex / port kompasu), a nie defekt grotu:

- **`graphs-b15`, `graphs-b69`** — duże grafy rekordów/klastrów typu „winda”.
  Concentrate aktywuje się i scala poprawnie; residuum to różnica x węzła o ~1pt,
  która wzmacnia się w różnicę `element-count`/`@d` splajnu. Sama emisja grotów
  jest teraz poprawna (b69 zyskuje brakujące wielokąty grotów). Zob.
  notę agenta `b69-concentrate-undermerge` dla przyczyny źródłowej współrzędnej x.
- **`1453`** — wciąż rozjeżdża się na przyczynie `element-count` najwyższego poziomu niezwiązanej
  z grotem conc_opp_flag.
- **`2825`** — w chwili tej poprawki grotów rozjeżdżał się na przyczynie
  `element-count` najwyższego poziomu niezwiązanej z conc_opp_flag (nie
  uruchamia się tam scalanie par przeciwstawnych); od tego czasu zamknięty przez misję fix-2825-rebuild-vlists,
  zob. A4 powyżej. Od #376 układa się bez błędu.

To są śledzone pozycje dotyczące współrzędnej x / struktury, **a nie** błędy grotów.

### Luki w wierności układu z misji wierności 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Misja wierności 2.0 sprawiła, że nieprzeportowane wartości atrybutów kończą się głośnym błędem (zob. tabela
`UNSUPPORTED_FEATURE` w
[Błędy i wyjątki](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Zostawiła następujące kwestie, zapisane w `plans/v2-fidelity/decision-journal.md`.

**Głośne.** Tylko `label_scheme=1` i `3` w sfdp z `overlap=prism` lub `false`, przy
których program natywny ulega awarii ([poniżej](#native-crashes-port-gaps)).

**Znane luki, wciąż ciche.** Port renderuje je bez błędu i
różni się od natywnego Graphviz. Znalezione przez misję `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); to nie są zaakceptowane różnice.

- **Ostrzeżenie „Unrecognized overlap value” z `getAdjustMode` nie jest emitowane.**
- **Obrócone wierzchołki wielokątów mogą różnić się od natywnych na ostatnich bitach
  (nieredukowalne: biblioteka matematyczna hosta).** `poly_init` orientuje każdy wierzchołek przez
  `atan2`, `hypot`, `sin` i `cos`. Przy bitowo identycznych wejściach libm w macOS i
  V8 zwracają różne ostatnie bity (np. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` w następnym wierzchołku:
  libm `…fffd`, V8 `…fffe`), więc pudełko z `orientation=20` ma w porcie wierzchołek y
  `-18`, a natywnie `-17.999999999999996`. Sam natywny Graphviz
  zmienia się z libm platformy, a przeglądarka nie może jej wywołać. Własna
  arytmetyka portu zgadza się z C (kolejność `RADIANS` ustalona; 776 z 1664 próbkowanych współrzędnych
  wierzchołków jest identycznych bitowo, reszta różni się wyłącznie przez libm). Skutek:
  werdykty `polyOverlap` dla dokładnego zetknięcia mogą się przerzucić; przy natywnych wierzchołkach każdy
  werdykt się zgadza.
- **sfdp może różnić się od natywnego w macOS (nieredukowalne: `pow` z libm hosta).**
  Zdiagnozowane za pomocą zinstrumentowanego natywnego sfdp: pozycje pozostają bitowo identyczne,
  aż jeden wyraz siły odpychającej, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, więc `pow(x, 2)`), zwróci o 1 ulp mniej niż `x*x` z libm w macOS
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, poprawnie zaokrąglone
  `…396`; w macOS `pow(v, 2) != v*v` dla 20 z 16201 próbkowanych `v`). To zmienia
  `Fnorm` iteracji na ostatnim bicie; adaptacyjne chłodzenie sfdp wzmacnia to
  do innego (często odbitego) układu. `armPow` w porcie to `pow` z optimized-routines
  ARM (glibc ≥ 2.28), czyli to, co liczy Graphviz na Linuksie;
  wyrocznia z macOS jest odmieńcem. Wykluczone: ziarno losowania (jawne wartości `start=`
  się zgadzają), `pcp_rotate` (to samo wejście daje to samo wyjście), pozycje i
  człon przyciągający (identyczne bitowo). Przykład: samotny trójkąt `a--b; a--c; b--c`
  przy domyślnym ziarnie.
- **fdp może różnić się od natywnego przez `cos`/`sin` z libm hosta.** fdp
  podąża za Graphviz po wersji 15.0.0 (odpychanie według odległości hypot,
  `Mlimit`), a `hypot` z libm hosta jest odtworzony bit w bit
  (`src/common/libm-hypot.ts`, 0 niezgodności na 400k próbek). `atan2` w
  miejscach portów klastrów (`layout.c:getEdgeList`, `tlayout.c:initPositions`)
  jest liczony z poprawnym zaokrągleniem (`src/common/libm-atan2.ts`, 0 chybień
  na 100k próbek), co zgadza się z libm macOS poza rzadkimi wejściami, na
  których macOS nie zaokrągla poprawnie (około 0,4% losowych wejść;
  `windows-KW91` i `share-b106` trafiają na jedno). `conc_slope` w dot
  (`splines.c`, przy `concentrate=true`; w porcie `concSlope`) od
  [#370](https://github.com/knowvah/dot-engine/issues/370) wywołuje ten sam
  model w swoich czterech wywołaniach `atan2`; każde inne wywołanie `atan2`
  używa `Math.atan2`. `cos`/`sin` przy
  rozmieszczaniu portów (`T_Wd * cos(alpha)`) nie są modelowane (rozstrzygnięcie
  w #209), a różnica 1 ulp między libm macOS a `Math.cos`/`Math.sin` w V8 nadal
  przesuwa tam układ: w macOS `cos(-2.3840764867756761)` jest o 1 ulp od
  wartości V8, a pętla sił fdp wzmacnia to do około 3 cali. Wejście golden
  `parallel-cluster-ldbxtried` oraz wiersze korpusu `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` i
  `tree-doc-dotguide-compound` (jeden `bb` klastra przesunięty o 1.6e-14) różnią
  się wyłącznie z tego powodu: po wstrzyknięciu wartości z macOS są równe
  natywnemu (graphviz 16.1.3).
- **Kolejność remisów w VPSC wynika z kolejności utworzenia, nie z adresu sterty.** Natywny `IncVPSC::splitBlocks` przegląda `std::set<Block*>` uporządkowany według adresu sterty, wstawiając do niego elementy, a `CmpNodePos` rozstrzyga remisy pozycji adresem, więc natywny wynik dla `overlap=vpsc|ipsep` i ograniczonego `mode=ipsep` zmienia się między uruchomieniami przy równych pozycjach (jeden przypadek dał 21 różnych wyników w 300 uruchomieniach). Port porządkuje remisy według kolejności utworzenia i zawsze odwiedza nowe bloki, więc jego wynik jest deterministyczny. Remisy zdarzeń przemiatania wynikają z libc++: port zawiera port jego `std::sort`, więc kolejność remisów jest zgodna z natywną. W sprawdzonych przypadkach remisów jest równy próbkowanemu uruchomieniu natywnemu. Przypadek z 40 węzłami (`dir1 n40`), który wcześniej nie zgadzał się z żadnym z 29 próbkowanych wyników natywnych, został wyjaśniony: w 332 uruchomieniach natywnych `libvpsc.a` wyroczni dała 17 różnych wyników, a natywna kopia porządkująca tylko `Blocks` według indeksu utworzenia dała 1 w 332, i port jest z nią równy co do bitu. Kolejność adresów bloków to cała różnica w tym przypadku; twierdzenie jest zmierzone tylko na `dir1 n40` (zadanie następcze 110).

### `dim`, `dimen` i `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato i sfdp układają w `dim` wymiarach w każdym trybie, ograniczonych do `MAXDIM` (10) z C. Samo `dim=3` układa w 3-D, ale wypisuje 2 współrzędne; samo `dimen=3` ustawia `dim` na 3 i wypisuje 3; `dim=11 dimen=11` wypisuje 10. Współrzędna z jest dostępna tylko przez atrybuty `pos` i `z`; `getLayout` jest bez zmian. fdp, circo, twopi, osage i patchwork pozostają 2-D, jak wymusza C. `mode=hier` powyżej 2-D startuje z układu o (`dim`-1) wymiarach przez `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), który jest przeportowany; graf z `mode=hier` bez skierowanej krawędzi lub bez hierarchii jest teraz renderowany zamiast zgłaszać błąd. `mode=major start=self` nadal zgłasza błąd. Gałąź renderera `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) nie jest przeportowana: wymaga urządzenia rysującego z, a żadne tutaj tego nie robi.

### Natywne awarie i zmienność zależna od adresów sterty (część 10) {#native-crashes-and-heap-address-variation-part-10}

Każda pozycja mówi, co robi natyw, a co port.

- **`mode=hier dim=3` z `len=0.001`.** Natyw ginie od sygnału: 3 z 8 przebiegów przy 19 węzłach (SIGBUS) i 8 z 8 przy 27 węzłach (SIGBUS, SIGSEGV, SIGTRAP). Stos to `mfm_alloc` pod `stress_majorization_kD_mkernel`, co pokazuje uszkodzenie sterty; dokładne miejsce nie jest udowodnione. Port renderuje, a tam, gdzie natyw przeżywa (19 węzłów, 5 z 8 przebiegów), jest identyczny bajt w bajt.
- **Drugie układy fdp na jednym grafie zmieniają się w natywie wraz z adresami sterty.** `deriveGraph` i `genPorts` porównują wskaźniki węzłów (`lib/fdpgen/layout.c:466,501,637`). Przy 12 przebiegach natywnych każdy renderowanie 2 `graphs-fdp` jako `plain` wpada w 2 klasy (1 i 11 przebiegów), a `1581` jako `dot` w 2 klasy (8 i 4 przebiegi); port jest identyczny bajt w bajt z klasą 1 przebiegu `plain` i w granicach 5e-13 od klasy 4 przebiegów `dot`. Natyw zbudowany z tymi trzema porównaniami na `ND_id` powtarza się 8 z 8 i na `plain` jest identyczny bajt w bajt z portem. Wybór tylko portu: natywne `attach_attrs` kończy się `undoClusterEdges` (`lib/common/output.c:403-404`). Zapisywacze `json` i `json0` w porcie cofają proxy przed zapisem, tak jak C; zapisywacze `dot` i `xdot` czytają proxy `__0:`, więc dla nich cofnięcie następuje przy następnym układzie, a nie przy renderowaniu.
  Zgłoszenie w forku: https://gitlab.com/knowvah/graphviz/-/work_items/4 (gałąź `fix/fdp-pointer-compare`).
- **neato na podgrafie.** Natyw zakończył się kodem 139 przy układaniu obu podgrafów jednego przetestowanego grafu, zwykłego podgrafu i klastra. Port zwraca wynik.
- **`sep` lub `esep` bez liczby.** Dla pustej wartości, spacji lub samego `+` funkcja
  `sscanf` zwraca EOF, co `parseFactor` (`lib/neatogen/adjust.c:1019`) uznaje za sukces:
  program natywny działa dalej z dwiema niezainicjowanymi liczbami. Port nie odczytuje z
  atrybutu żadnego marginesu, więc obowiązuje margines domyślny.

### Natywne awarie i zawieszenia w portach z 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` lub `3` z `overlap=prism` lub `false` (sfdp).** Program natywny
  ulega awarii w każdym uruchomieniu: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  zostawia `x00` puste (null) dla tych schematów, a `StressMajorizationSmoother_smooth`
  je odczytuje. Port rzuca `UNSUPPORTED_FEATURE`. Schematy `2` i `4` renderują się, ale
  sam program natywny dawał na niektórych grafach różne wyniki między uruchomieniami, gdy ostatnio
  to mierzono, z GTS ([U13](#u13)).
- **`splines=compound` z krawędzią zaczynającą się wewnątrz innego węzła (fdp).**
  Program natywny nigdy nie kończy: `Pobspath` (`lib/pathplan/cvt.c`) cofa się od
  węzła bez poprzednika i czyta `dad[-1]`. Port kończy to przejście i
  rysuje krawędź.
- **Wagi krawędzi, których wartości cięcia przekraczają 2147483647 (dot).** Program natywny dodaje wartości
  cięcia w `int` (`treeupdate`, `lib/common/ns.c`). Gdy taka suma się zawinie, często
  zapętla się w nieskończoność albo ulega awarii. Port zachowuje dokładną sumę i rysuje
  graf. Tam, gdzie program natywny też go rysuje, oba wyniki były równe
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` z etykietami krawędzi przy `neato -n2` lub `-n3`.** Program natywny czyta tekst etykiety,
  który już zwolnił, i ulega awarii. Port zachowuje etykiety.

### Wyniki części 11

- **Długie łańcuchy w wyjściu `xdot` i `dot` (zamknięte).** Natywnie wartość w cudzysłowie jest łamana końcowym ukośnikiem wstecznym po 128 kolumnach albo po `linelength` grafu głównego, gdy wynosi 0 lub co najmniej 60 (`lib/cgraph/write.c:160-195,670-677`). Port łamie teraz łańcuchy rodziny `_draw_` tak samo, bajt w bajt jak natywnie.
- **fdp `json` i `json0` z krawędziami do klastrów (zamknięte).** Natywnie proxy krawędzi klastrów są cofane przed zapisem json (`lib/common/output.c:403`); port drukował proxy `__0:`, a teraz najpierw je cofa. Natywny fdp 16.1.1
  kończył się kodem 139 na `2717` w każdym formacie; 16.1.2 go renderuje, a od
  [#303](https://github.com/knowvah/dot-engine/issues/303) `json` portu jest równy
  większościowemu układowi natywnemu (natywny `2717` dawał w 16.1.2 jeden z dwóch;
  16.1.3 daje tylko ten).
- **2-D `mode=sgd` (zaakceptowane, A1).** Port modeluje `hypot` z libm macOS w `lib/neatogen/sgd.c:223` za pomocą `src/common/libm-hypot.ts`. Układ nadal różni się od natywnego na ostatnim bicie `exp` (`sgd.c:216`), najwyżej o 0,01 punktu na badanym grafie. Model `exp` z macOS nie jest planowany (#133, PR 119). Gdy dwa węzły składnika pokrywają się, układ jest NaN, tak jak natywny ([#208](https://github.com/knowvah/dot-engine/issues/208); zob. [A6b](#a6b-degenerate-nan-layout)).
- **Podgraf renderowany przed swoim korzeniem, w fdp i osage (zamknięte).** Natywnie drukowane są zapisane wartości atrybutów (późniejsze renderowanie zachowuje `_draw_`, `_ldraw_` i `xdotversion` wcześniejszego), `inf` i `nan` drukowane są jak w printf z C, a pudełko splajnu każdej krawędzi jest testowane względem przycięcia strony (`edge_in_box`, `lib/common/emit.c:2692`). Port robi teraz wszystkie trzy rzeczy i równa się natywnemu, poza jedną wartością ramki otaczającej klastra przy własnym dryfie fdp (1.6e-11 wobec -3.3e-11). Natywny fdp sam zmienia się wraz z adresami sterty (`lib/fdpgen/layout.c:466,501,637`), także przy pierwszym renderowaniu `graphs-fdp`, więc porównanie używa natywnego bez tych porównań. Skutkiem ubocznym jest to, że `1581` jako svg zyskuje dwie puste grupy `<g id="edgeN">` dla etykietowanych pętli własnych, jak w natywnym.

---

## Celowo nieprzeportowane (cele wykluczone) {#intentionally-not-ported-non-goals}

To są celowe granice zakresu, a nie błędy. Biblioteka celuje w **SVG**
(plus pośrednie formaty tekstowe `json` / `xdot` / `dot` / `plain` / imagemap).

- **Inne formaty wyjściowe.** Rastrowe (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  oraz backendy GUI/interaktywne są poza zakresem. Użyj wyjścia SVG i skonwertuj
  dalej, jeśli potrzebujesz rastra.
- **Paginacja `page=` dla SVG.** Natywny `dot` również nie paginuje SVG (urządzenie
  SVG nie ustawia flagi paginacji), więc `page=` jest bez efektu na tej ścieżce w obu
  implementacjach — udokumentowane tu tylko dlatego, że jest to częste miejsce
  nieporozumień.
- **`gvpr`** (język skryptowy do przetwarzania grafów) — poza zakresem.
- **Wygodne nakładki C++** (`cgraph++`, `gvc++`) — najpierw portowane jest API C;
  idiomatyczna warstwa wygody dla TypeScript, jeśli będzie potrzebna, byłaby
  osobnym pakietem.
- **`fontnames=svg|ps` w pomiarze tekstu w przeglądarce.** W przeglądarce
  miernik canvas buduje czcionkę z listy rodzin `fontnames=native` aliasu
  PostScript (`Times-Roman` → `Times, serif`), tego samego
  kroju, który emiter SVG domyślnie renderuje. `TextMeasurer` nie niesie żadnego
  kontekstu grafu, więc grafy ustawiające `fontnames=svg` lub `fontnames=ps` są mierzone
  względem listy natywnej, podczas gdy SVG nazywa rodzinę svg/ps. Wagi aliasów,
  których CSS nie definiuje (`book`, `demi`, `light`, `medium`, `roman`),
  są emitowane dosłownie, tak jak w C; przeglądarki je ignorują i renderują normalną
  wagę, a miernik mierzy normalną wagę, aby się zgadzało. Wyjście Node
  nie jest dotknięte (nigdy nie używa miernika canvas).
- **Wejście z wieloma grafami i `NULL` dla pustego wejścia.** `parse` i `renderSvg`
  czytają jeden łańcuch DOT tak, jak robi to `agmemread` z cgraph. Po klamrze
  zamykającej pierwszy graf `endgraph` (`lib/cgraph/grammar.y`) wywołuje `aglexeof`
  (`lib/cgraph/scan.l`), który cofa token końca pliku, więc nic po tej klamrze nie jest
  analizowane leksykalnie: tekst końcowy, niezakończone łańcuchy lub komentarze oraz
  kolejne grafy są ignorowane bez błędu i ostrzeżenia. CLI `dot` natomiast wywołuje
  `agread` ponownie i renderuje każdy graf w pliku, więc plik z dwoma grafami daje tam
  dwa dokumenty SVG, a tutaj jeden (render portu zgadza się z pierwszym dokumentem CLI
  na plikach korpusu z wieloma grafami `1845`, `2835` i `graphs-multi`, które pozostają
  w kwarantannie). Aby wyrenderować kilka grafów, podziel źródło i wywołaj `renderSvg`
  raz na graf. Dla pustego wejścia lub wejścia z samymi komentarzami `agmemread` zwraca
  `NULL`, a CLI nic nie wypisuje; `parse` zamiast tego zwraca pusty graf nieskierowany,
  a `renderSvg` go renderuje, ponieważ API zwraca jeden `Graph` i jeden SVG na
  wywołanie.
- **Pomijanie renderowania po błędzie układu.** Od graphviz 16.1.2 polecenie
  `dot` nic nie zapisuje i kończy z kodem 1, gdy układ zgłasza błąd. Żadna funkcja
  biblioteki tego nie robi, więc port renderuje tak jak `gvLayout` i
  `gvRender` z libgvc i zgłasza błąd przez `console.error` lub `agseterrf`
  ([pominięcie renderowania w 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Mechanika tylko natywna** zastąpiona odpowiednikami bezpiecznymi dla przeglądarki: dynamiczne
  ładowanie wtyczek (`dlopen`) zastąpione statyczną rejestracją silników/rendererów;
  odczyty systemu plików (czcionki, obrazy, konfiguracja) zastąpione wywołaniami zwrotnymi dostarczanymi przez wywołującego
  (np. `setImageSizer`). Zachowanie jest zachowane; mechanizm się różni.

- **Typ obrazu i ostrzeżenia `imagepath`.** Obraz znany tylko przez `setImageSizer` (bez bajtów z resolvera) nie ma typu, więc nie wypisuje ostrzeżenia `No loadimage plugin`; wersja natywna zawsze czyta plik, więc zawsze zna typ. `GV_FILE_PATH` i `SERVER_NAME` nie są uwzględniane, a host nigdy nie jest pytany o nazwę `<dir>/<name>` z `imagepath`.

---

## Zgłoszenie rozbieżności {#reporting-a-divergence}

Jeśli znajdziesz wynik, który różni się od C i **nie** jest zaakceptowaną różnicą powyżej,
nie ma go w `PARITY-dot.md` i nie jest celem wykluczonym, to błąd wart zgłoszenia — kod
źródłowy C jest specyfikacją, a niewymienione rozbieżności są traktowane jak defekty, a nie
zaakceptowane zachowanie.
