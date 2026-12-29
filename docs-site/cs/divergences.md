---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Známé odchylky od C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine usiluje o co nejtěsnější věrnost kanonické implementaci v C.
Zdrojový kód v C je specifikace; nevyjmenovaný rozdíl se považuje za vadu, nikoli
za akceptované chování.

> **Co zde znamená „shoda“.** Verdikt parity korpusu nazvaný `conformant`
> je **těsná deterministická tolerance**, *nikoli* doslovná rovnost SVG bajt po
> bajtu: číselné souřadnice a cesty se musí shodovat v rozmezí **±0.01** a veškerý
> nečíselný obsah (tagy, barvy, text) musí být přesně stejný
> (`compareSvg(…, 'deterministic')`). V celém tomto dokumentu se „shoda“ a
> „shodný“ vztahují k tomuto verdiktu tolerance. Úplná definice:
> [Shoda](./conformance.md).

Tam, kde se výstup *skutečně* liší, spadá právě do jedné ze čtyř tříd:

1. **Akceptované odchylky** — rozdíly, které jsme prozkoumali, pochopili až do
   původní příčiny a **záměrně se rozhodli nečinit shodnými**. Každý z nich je
   omezený, charakterizovaný a níže zdůvodněný. Nejsou to chyby a nebudou
   „opraveny“ bez konkrétního, samostatně vymezeného důvodu.
2. **Sledovaný dlouhý chvost** — známé mezery, které *budou* uzavřeny, každá s
   opravou ukotvenou na orákulu. Žijí s aktuálními počty v
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Necíle** — záměrné hranice rozsahu (formáty a mechanismy, které jsme nikdy
   neměli v úmyslu reprodukovat).
4. **Přibalené opravy z upstreamu (řada U)** — vada upstreamu v orákulu, kterou jsme opravili a
   podali jako merge request do graphvizu. Sestavení orákula nese opravu jako záplatu, takže se
   portace a orákulum shodují. Viz [Přibalené opravy z upstreamu](#u-series).

Směrodatné, průběžně aktualizované záznamy jsou
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(přehled parity jednotlivých vstupů vs. nativní `dot`) a
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(soupis stavu portace na úrovni algoritmů).

**Strojově čitelným** zdrojem pravdy o tom, které grafy jsou *akceptovány* (třída 1
níže), je
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Nástroje jej připojují při tvorbě reportu: `PARITY-dot.md` odděluje **akceptované
odchylky** od **sledovaného** backlogu a brána pravidel z něj čerpá svůj seznam
povolených. Textové sekce níže vysvětlují každý záznam (A1 je živá; A2, A3, A6b a A8 jsou
uzavřeny a ponechány jako historie; A10 nemá žádný živý záznam od chvíle, kdy graphviz 16.1.3
vyřadil její id z průchodů). Dva testy v CI brání tomu, aby tento seznam
nepozorovaně zetlel: `accepted-divergences.test.ts` vynucuje, že každý akceptovaný
graf se stále liší, a `registry-staleness.test.ts` selže, když záznam v registru
některého modulu přestane odpovídat svému zapsanému řádku průchodu.

---

## Akceptované odchylky (záměrně je nečiníme shodnými) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Odchylku akceptujeme — místo honění shody bajt po bajtu — pouze tehdy, když platí
**všechno** z následujícího:

- Původní příčinou je **omezení přenositelnosti** (něco, co běhové prostředí
  JavaScript/prohlížeč nedokáže přesně reprodukovat), nikoli logická chyba v portaci.
- Rozdíl je **pod hranicí vnímání** a prokazatelně **omezený**.
- Oprava by měla **neúměrné náklady a dosah** ve srovnání s přínosem (typicky: dotkla
  by se sdílené primitivy používané stovkami již shodných grafů a riskovala by
  regrese kvůli zisku zlomku pixelu).

Když odchylku akceptujeme, charakterizujeme ji zde, aby spotřebitele nikdy nic
nepřekvapilo. Grafy dotčené akceptovanou odchylkou se ověřují proti **strukturální /
toleranční** laťce místo laťky bajtové.

### A1. Determinismus plovoucí desetinné čárky (silově řízené moduly) {#a1-floating-point-determinism-force-directed-engines}

**Dotčeno:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (iterativní moduly
založené na pružinovém modelu). *Rozvržení* modulu `dot` tímto determinismem
iterativního modelu **dotčeno není**; dřívější odchylky plovoucí desetinné čárky
ve vedení splines modulu `dot` (A3, A8) jsou uzavřeny a ponechány níže jako historie.

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **Rozsah, historicky neměřená výhrada — nyní částečně změřená.** **Hlavní
> průzkum SVG modulu dot** (`test/corpus/survey.ts`) je stále
> **pouze pro dot**: nativní orákulum běží pod `GVBINDIR=/tmp/ghl1613-carried`, který
> symlinkuje **pouze** pluginy `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` prochází právě `core dot_layout`
> — žádný layout plugin `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` tam není)
> a orákulum i portace se volají s modulem `dot`. Takže id korpusu jako
> `*_neato` / `*_circo` / `root_twopi` jsou v tomto průzkumu *názvy souborů*
> rozvržené modulem `dot`, nikoli svým nativním modulem, a A1 se tam shoduje s
> **nulou** grafů — ne proto, že by moduly byly prokazatelně shodné, ale proto, že
> tento konkrétní průzkum je nikdy nepoužívá.
>
> **Ale všech šest modulů A1 má nyní svůj vlastní průzkum nativního modulu**, přes
> `test/corpus/engine-walk.ts` + `parity-report.ts` (nezávislé na `GVBINDIR` —
> každý přímo spouští `dot -K <engine> -Txdot`), na dvou různých úrovních
> přísnosti zdokumentovaných samostatně níže: `circo`/`twopi`/`osage` běží se
> stejnou **deterministickou tolerancí ±0.01** jako průzkum dot s tříděním příčin
> pro každé id („Akceptace stopy modulu“ níže); `neato`/`fdp`/`sfdp` běží s volnější
> **charakterizační tolerancí ±0.5** s připsáním po jednotlivých id
> („Charakterizace iterativních modulů“ níže). Aktuální čísla napříč moduly:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Charakterizace.** Tyto moduly provádějí iterativní numerická rozvržení, jejichž
výsledky závisejí na zaokrouhlování plovoucí desetinné čárky — konkrétně na fused
multiply-add (FMA) a `Math.pow`, které se mohou lišit napříč JavaScriptovými enginy
a architekturami CPU. Portace odpovídá pořadí operací v C, kde to jde
(`src/common/fma.ts`, `src/common/arm-pow.ts`) — např. `sfdp` se vůči nativnímu
orákulu zafixuje na ~6 platných číslic se sladěným PRNG a `fma` — ale přesná,
souřadnicově identická reprodukce **není zaručena napříč platformami**. Topologie
je zachována; potenciální odchylka je v jemných souřadnicích uzlů.

**Proč akceptováno.** Je to tvrdé omezení běhu v JS, nikoli designová volba — ze
stejné rodiny jako (od té doby uzavřené) citlivosti A3/A8 na `hypot`/FMA. Neexistuje způsob, jak zaručit
bitově identické výsledky transcendentních funkcí/FMA napříč všemi cílovými
běhovými prostředími, takže bajtová laťka by byla netestovatelná, nikoli jen
nákladná. **Posouzení A1** (na rozdíl od pouhého upozornění) vyžadovalo samostatnou
stopu parity nativních modulů — vytvořenou 2026-07-11 jako
`test/corpus/engine-walk.ts` + `parity-report.ts`, která zkoumá každý vstup pod
jeho vlastním modulem místo pod `dot`. Poctivým stropem této práce je A1
**zúžit** na „žádná aktivní odchylka na referenční platformě“, nikdy neodstranit
meziplatformní výhradu; dosavadní výsledky (níže) tento strop respektují:
`circo`/`twopi`/`osage` každý odhalily a zpětně vystopovaly hrstku skutečných
případů A1/A9 a `neato`/`fdp`/`sfdp` nyní stojí na 100/98.6/69.4 % v rozmezí 0.5pt od nativního
výstupu v univerzu 955 položek (graphviz 16.1.3), což znamená, že portovaná aritmetika
(`fma.ts`, `arm-pow.ts`, sladěný PRNG) u většiny grafů drží — a každé rozcházející se id z
univerza 955 položek je individuálně připsáno vstřikováním (drift řešiče vs. vada portace),
místo aby zůstalo netříděným driftem. Viz charakterizace
iterativních modulů níže.

**Akceptace stopy modulu: rodina šipek twopi.** <a id="a1-twopi-arrows-family"></a>
Citát výše popisuje průzkum SVG modulu dot, kde se A1 shoduje s nulou grafů;
samostatná **xdot stopa modulu** `twopi` (`parity-twopi.json`, nativní orákulum
`dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *běží* pod svým nativním
modulem a odhaluje konkrétní, ověřený případ A1 u 9 id z korpusu:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
a (přidáno 2026-07-28, nové v univerzu 905 položek) sourozenec z directed/
`tree-graphs-directed-oldarrows` — každý se rozchází na jediné dominantní hraně
(`Z->I` nebo `i->Z`; 12–64 rozdílů kreslicích operací). Vstřikování A/B (decision
journal, 2026-07-10, záznam „injection A/B verdicts:
twopi arrows family EXONERATED...“) prokázalo mechanismus přímo:
vypsání vstupního `ND_pos` nativního `spline_edges` a jeho vstříknutí do
`splineEdgesShifted` v portaci dává **plně shodný** výstup na
`graphs-arrows` (`Z->I` se stane bajt po bajtu totožnou s orákulem, stejný
spline o 7/14 bodech) — rozdíl je tedy ze 100 % drift pozic uzlů před vedením
hran z řešiče PRISM pro odstranění překryvů v `twopi` a vedení splines/emise
v portaci jsou vyviněny. Viditelným příznakem u 6 z 8 id je překlopení počtu
bodů beziéru (`unfilled_bezier[ptCount]: 8 vs 14`): počet fitovaných kusů
`Proutespline` je citlivý na to, na kterou stranu hranice překážky driftovaná
pozice uzlu dopadne, takže podulpový rozdíl pozice po iterativním řešení PRISM
překlopí počet segmentů fitovaného splinu (zbylá 2 id,
`graphs-arrowsize`/`nshare-arrows_dot`, ukazují stejný drift jako menší
rozdíl pouze v pozici bez překlopení počtu kusů). Akceptováno na úrovni stopy
modulu přes `test/corpus/accepted-divergences-engines.json`, připojeno do
`PARITY-twopi.md` pomocí `parity-report.ts` — stejné připojení, jaké provádí
`accepted.ts` pro `PARITY-dot.md` na stopě dot. Všech devět id nyní na xdot stopě twopi hlásí
`oracle-nondeterministic`, protože se na nich mění sama nativní verze: viz odstavec o
rozhodnutí níže.

Analýza příčiny u `oldarrows` (2026-07-28) určila přesné místo překlopení
příznaku počtu bodů v této rodině. Její vějíř `i`–`Z`–`I` je kolineární na
průměru kruhu a `intersect()` v pathplan `directVis` zablokuje zorný paprsek,
když vrchol překážky leží „na“ úsečce — kde tolerance kolinearity 1e-4 ve
`wind()` způsobí, že i uzel vzdálený 270pt od úsečky se počítá jako kolineární,
a `inBetween()` (které kolinearitu předpokládá) pak degeneruje na testování
pouze **projekce x**: vrchol blokuje, právě když jeho x leží striktně uvnitř
intervalu o šířce ULP mezi x-ovými souřadnicemi obou koncových bodů. Která ze
dvou zrcadlových radiálních hran se ohne, tedy závisí na pořadí posledního ULP
tří nominálně stejných hodnot x z řešení PRISM — C ohýbá `Z->I`
(osový vrchol uzlu `i` dopadne dovnitř jeho intervalu), portace ohýbá `i->Z`
(vrchol uzlu `I` dopadne dovnitř jeho vlastního). Zopakování `directVis` offline
na vypsané množině překážek každé strany přesně reprodukuje rozhodnutí každé
strany a vstříknutí `ND_pos` orákula před vedením hran do portace dává 0 rozdílů
(`attribution-twopi.json`) — vedení a emise jsou bajt po bajtu věrné.

**Od [U13](#u13) (2026-12-26) nativní verze tyto hrany opakuje.** Předtím kreslila `Z->I` a
`i->Z` mezi běhy dvěma až třemi způsoby, protože GTS řadí hrany podle adres alokace a
odstranění překryvů v twopi trianguluje přes `lib/neatogen/overlap.c:call_tri`. Devět id proto
na xdot stopě twopi hlásilo `oracle-nondeterministic`, pět z nich kvůli připnutí v
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nyní dává 40 běhů ze 40 u každého
id jeden výstup. Portace od #336 kreslí `i->Z` jako nativní verze a `Z->I` vede jinudy tam, kde
je nativní verze kreslí rovně: 10, 20 nebo 36 rozdílů kreslicích operací, všechny na této
hraně. Vstříknutí nativních pozic před vedením hran dává u všech devíti 0 rozdílů
(`attribution-twopi.json`), takže výše popsaný mechanismus stále platí; změnilo se jen to,
která hrana se liší a která strana ji ohýbá. Připnutí jsou pryč a řádky přijímá devět záznamů v
`accepted-divergences-engines.json`.

**Připnutí (*pins*).** Seznam připnutí je prázdný. Připnutí označuje řádek, jehož nativní
výstup se mění způsobem, který tři dodatečné pokusy průchodu často nezachytí; komentář v
souboru říká, jak takový řádek změřit. Vlastní záznam průchodu o takových pokusech se vede pro
každé nativní sestavení (`oracle-env.ts:oracleBuildSig`), protože přibalená záplata může
variabilitu ukončit.

<a id="a1-fdp-b143-json"></a>`graphs-b143` na fdp `json` bylo také připnuto: nativní verze
dávala dvě sady pozic popisků hran. Od [U13](#u13) dává jednu (40 běhů ze 40) a portace se jí
rovná.

`1855` je radiální/hvězdicová **zrcadlová** varianta téhož mechanismu FP v PRISM
před vedením hran (akceptováno 2026-07-11): jeho 31 listů je přesně kocirkulárních,
takže hvězdicové rozvržení je symetrické podle zrcadlení a odstranění překryvů v
PRISM sedí na rovnováze nestabilní vůči symetrii; rozdíl 1 ULP mezi V8 a libm v
`cos`/`sin` u 5 úhlů listů v `setAbsolutePos` ve funkci `circleLayout` vybere opačnou
zrcadlovou pánev a celé radiální rozvržení dopadne jako přesné zrcadlení orákula
podle osy x (maximální posun uzlu 6.04pt, bb zachován). Vstřikování A/B prokázalo
oba směry: vložení přesných pozic `circleLayout` z C do PRISM v portaci reprodukuje
orákulum uzel po uzlu (3e-14) a obnovení pouze 5 pozic listů lišících se o ULP
překlopí celé rozvržení zpět do zrcadla portace. Úplná analýza příčiny:
`.agent-notes/twopi-radial-drift-rca.md` (decision journal 2026-07-11).

Tentýž hvězdicový graf se rozcházel i na stopě `circo` (akceptováno 2026-10-16,
599 rozdílů v kreslicích operacích, nejvýše 0.71pt) až do [U13](#u13) a od té doby prochází:
triangulace už nezávisí na adresách alokace. Následuje záznam. Portace zrcadlí FMA kontrakci
a pořadí vyhodnocení clangu v `circpos.c`, takže 31 z 32 pozic vstupujících do
PRISM je bitově přesných. Poslední se liší o 1 ULP, protože V8 a Apple libm
zaokrouhlují `cos`/`sin` odlišně ve třech úhlech potomků v `positionChildren`.
Delaunayova triangulace PRISM pak překlopí jednu téměř kocirkulární diagonálu na
ose zrcadlení. Injekce A/B: s nativními hodnotami `cos`/`sin` port odpovídá
orákulu. S hodnotami z V8 dává nativní build rozložení orákula ve 22 ze 30 běhů
a rozložení portu ve zbylých 8, protože GTS řadí své hrany podle adres alokace.

**Charakterizace iterativních modulů: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Na rozdíl od stop modulů `circo`/`twopi`/`osage` výše, u nichž platí tolerance ±0.01,
se `neato`/`fdp`/`sfdp` porovnávají s tolerancí ±0.5pt a každé jejich rozcházející se id
je připsáno, jak je popsáno níže — `engine-walk.ts` pro tyto tři zaznamenává pole
`tolerance: 0.5` a `parity-report.ts` je vykresluje v samostatné sekci
„Iterative engines (±0.5 characterization)“ v
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
výslovně **nesrovnatelné** s deterministickými mírami úspěšnosti ±0.01 jinde v
tomto dokumentu. Aktuální počty vůči graphviz 16.1.3 (univerzum 955 položek;
procento úspěšnosti vynechává vstupy, které C orákulum nedokáže vykreslit, a vstupy,
u nichž se nativní výstup mezi běhy mění, podle [Shoda](./conformance.md)):

| modul | prozkoumáno | v rámci ±0.5pt | neshodné | chyba portace / timeout | chyba orákula | nedeterminismus orákula |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Žádný vstup už není nedeterministický. Nativní výstup se mezi běhy měnil, dokud graphviz
nezačal triangulovat bez GTS ([U13](#u13)). `share-b51` a `graphs-b143` na `fdp` a
`linux.x86-neatosplines_neato1` na `sfdp` nyní při každém pokusu vyjdou stejně a procházejí.
`2620` a `windows-proc3d` na `fdp` také (40 běhů ze 40, 2026-12-26) a rozcházejí se driftem
řešiče. `1879` na `fdp` (`splines=compound`) bylo chybou portace, dokud nebylo portováno vedení
hran vyhýbající se clusterům ([#354](https://github.com/knowvah/dot-engine/issues/354)); nyní
se rozchází jen driftem řešiče. Čtyři ze šesti chyb orákula u `fdp` jsou [přeskočení
vykreslení](#render-skip-16-1-2) u samotného `fdp`.

(Univerzum se 2026-12-25 zmenšilo z 957 na 955: `2783` a `2784` opustily průchody těchto modulů
a `circo` a `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Nativní fdp dříve padalo na `2239` a v některých bězích na `2620`. Záplata `0011` ([U8](#u8))
oba pády ukončuje. `2239` se nyní vykresluje pokaždé stejně a portace se liší jen driftem
řešiče; `2620` od [U13](#u13) také.)

(Univerzum vyrostlo s úplnými průchody z 2026-12-16 až 12-18 z 942 na 957: do množiny
conformant průzkumu `dot` vstoupilo 15 id, mezi nimi `2783` a `2784`.)

(Univerzum vyrostlo u graphviz 16.1.3 z 933 na 942 bez změny portace. 11 id vstoupilo do
množiny conformant průzkumu `dot`: `1367` (vstup věrný na bajty, `678646ad`), pět id z #314,
jejichž obrázky nativní verze nyní najde, a pět vstupů, které připustilo #298. `2783` a `2784`
ji opustila.)

(Univerzum vyrostlo u graphviz 16.1.2 z 898 na 933 bez změny portace: 53 id, která dřívější
opravy portace už učinily conformant, vstoupilo do průchodů, když se průzkum `dot` spustil
znovu, a 18 id s přeskočeným vykreslením odešlo.)

(Míra úspěšnosti `fdp` vzrostla ze 77.5 %, protože dřívější
zapsaný průchod předcházel stavu portace z předchozí mise.
Míra úspěšnosti `neato` vzrostla z 90.5 %, když fúzovaná stresová jádra z disassemblace
16.1 dorazila do produkční cesty kD (následné práce po 16.1, část 5, T15): 83 id, která
se lišila kvůli driftu řešiče, nyní prochází, mezi nimi dříve přijatý zbytek pro
jednotlivé id `2619_2`, jehož přijetí je zrušeno; u graphviz 16.1.2 byla dvě id `neato` mimo
±0.5pt `2784` (A10) a `2371` (drift A1); u 16.1.3 je `2784` mimo průchody do příštího průzkumu
`dot` (#358) a `2371` je jediné.)

(První průchod, 2026-07-11 při 762 položkách, naměřil 263/311/260 v rámci
±0.5pt — skok na současné míry přinesly od té doby nasazené opravy jednotlivých id,
zejména neportované zpracování `user_pos`/`P_SET` v neato, konsolidace
inicializace modulů a oprava makro-vs-funkce u `setEdgeType`.)

Na rozdíl od prvního průchodu jsou rozcházející se řádky univerza 955 položek všechny
individuálně připsány vůči graphviz 16.1.3: vstřikovací harness
(`test/corpus/attribute-divergence.ts`) vkládá `ND_pos` nativního orákula před vedením hran do
portace a znovu porovnává, a každé rozcházející se id je `drift-exonerated` (vedení a emise
portace přesně reprodukují orákulum, jakmile se drift řešiče odstraní). Jako poslední byli
2026-12-26 připsáni nováčci sfdp `2753` a `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) a `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)). fdp `1436` bylo výjimkou do
[#211](https://github.com/knowvah/dot-engine/issues/211) a fdp `2717` do doby, než
[#303](https://github.com/knowvah/dot-engine/issues/303) naportoval `mapc` z 16.1.2 (viz [porty
z 16.1.2](#pending-16-1-2-ports)): portace nyní dává většinové rozvržení nativní verze. U
graphviz 16.1.2 se vlastní nativní výstup pro `2717` měnil mezi dvěma rozvrženími (většinové ve
13 až 18 z 20 pokusů, podle formátu); 16.1.3 dává jen většinové rozvržení a `2717` prochází v
každém průchodu. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` a `2769_2`
byly jedna deterministická vada ([#224](https://github.com/knowvah/dot-engine/issues/224)) a od
její opravy procházejí v každém průchodu: dva clustery, nebo cluster a uzel, se stejným názvem
v nativním `deriveGraph` sdílejí jeden odvozený uzel a portace stavěla dva. Pokud hrana vychází
z prvního ze dvou sourozeneckých clusterů stejného názvu, nativní verze spadne s chybou
segmentace (`agedge` na uzlu jiného grafu); portace graf nakreslí a tuto hranu při umísťování
uzlů clusteru ignoruje. Jeden byl samostatně akceptovaný zbytek po jednotlivém id: drift `pow`
z libm hostitele u sfdp `241_0` (znovu diagnostikovaný v T28; jeho injekční řádek zní
`drift-exonerated` od `12dddc48`). Od [#450](https://github.com/knowvah/dot-engine/issues/450)
je pod 0.01 pt a jeho akceptace je vyřazena. Layout s NaN u sfdp `2556` byl druhým z nich; od
[#208](https://github.com/knowvah/dot-engine/issues/208) se shoduje s nativním a jeho akceptace
je vyřazena ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` prochází od
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (viz odstavec o fdp v A9).
fdp `2471` a sfdp `2371` si dříve po vstříknutí ponechávaly odlišné pozice popisků hran (`lp`),
tj. umísťovač xlabel vybíral jiného kandidáta. `2471` se vyřešil, jakmile `dotneato_closest` v
portaci začal zaokrouhlovat jako fúzované vyhodnocení de Casteljau a DIST2 v clangu: kotvy
popisků hran se předtím lišily o 1–2 ULP, což zvrátilo striktní test obsažení v umísťovači.
`2371` se vyřešil, jakmile R-strom portace začal kopírovat obdélníky hodnotou, jako to dělá C.
Nativní layout fdp u `2471` se od běhu k běhu liší, takže jeho řádek zaznamenává jeden běh.
(sfdp `42` je drift A1, viz
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Kde začíná odchylka řešiče sfdp (část 10, T2).** Instrumentovaný nativní sfdp, sledovaný
proti portu na malých idech, se poprvé liší v posledním bitu `pow(dist, 1-p)` v odpudivé síle
(`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). U `flatedge` dává
`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` nativně `...8811p+2` a v portu `...8812p+2`;
`graphs-p` a `1767` začínají stejně. Adaptivní chlazení tento bit zesiluje: dosáhne `x[0]` v
iteraci 5, `max|dx|` je 2.4e-9 v iteraci 100 a 3.9e-5 ve 200 a krok se překlopí v iteraci 244.
Potvrzují to dva kontrolované běhy. S bity nativu přesně u těchto 8 volání je 62090řádková
stopa `flatedge` shodná a se skutečným `pow` z macOS za doplňkem Node-API má 288 z 292 idů,
které neprošly, bitově shodné stopy (zbylé 4, všechny `overlap=false`, se liší jen u `xfinal`).
Pořadí operací a fúze v řešiči, multilevelu, quadtree a řídkém kódu byly vyloučeny. Jde o libm
hostitele, přijatou v rámci A1 (viz položku `pow` v seznamu známých mezer níže); `src/` se
nezměnil, počty tedy zůstávají na 632 z 929. Experiment pouze na macOS dosáhl asi 923 z 929;
měří `pow` orákula a není to nic, co by knihovna zvládla na každém hostiteli. `Math.pow` v
odpudivé síle projde 153 z 292, ale zhorší 6 idů, které dnes procházejí, proto nebyl použit.
Řádek sfdp v tabulce se rovná řádku v
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 odlišné
plus 291 přijatých dává 294 u graphviz 16.1.3 a jedno id (`linux.x86-neatosplines_neato1`) je
tam vedeno jako nedeterministické u orákula.

Akceptace třídy níže formalizuje vyviněnou množinu; aktuální počty v přehledech
jednotlivých modulů
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Akceptace třídy A1-drift (iterativní moduly, počítané členství).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
obsahuje jeden záznam **třídy** `"A1-drift"` pro každý iterativní modul (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — odlišný od záznamů po
jednotlivých id používaných stopami `circo`/`twopi`/`osage` výše (D2,
`plans/iterative-parity-campaign/decisions.md`). Na rozdíl od záznamu po id se
členství ve třídě v registru nikdy neenumeruje ručně: `parity-report.ts` je
počítá při tvorbě reportu z odpovídajícího `attribution-<engine>.json`
(harness pro připisování vstřikováním z T1, `test/corpus/attribute-divergence.ts`)
— každé rozcházející se id, jehož nativní `ND_pos` před vedením hran byl vstříknut
do portace a po opětovném porovnání se shoduje na ±0.5, dostane v tomto souboru
`verdict: 'drift-exonerated'`, což znamená, že iterativní řešiče obou modulů
konvergovaly k numericky odlišným, ale každé vnitřně konzistentním rozvržením
(rozdíl v akumulaci plovoucí desetinné čárky podle charakterizace A1 výše, nikoli
chyba vedení nebo emise v portaci). Důkazy po jednotlivých id — tvar kbelíku, počet
rozdílů základní vs. po vstříknutí, detekce rovnoměrného posunu/zrcadlení — žijí v
samotném artefaktu atribuce, nejsou duplikovány do tohoto dokumentu ani do registru
(D2). Id, které později začne procházet úplně, nebo jehož nová atribuce změní
verdikt, z třídy vypadne automaticky při další regeneraci reportu — není třeba
žádná úprava zastaralé akceptace a žádné selhání hlídacího testu. Moduly, jejichž
`attribution-<engine>.json` ještě nebyl vygenerován, vykreslují třídu jako
„attribution pending“ s nulou členů, shodně s tím, jako by žádnou akceptaci neměly
— záznam třídy smí předcházet svým datům (viz
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Měření textu (metriky písma) → rozvržení řízené popisky — UZAVŘENO <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Stav (2026-07-01): uzavřeno.** V této třídě již není akceptováno žádné id z
korpusu; sekce je ponechána jako historická dokumentace mechanismu a zásuvného
bodu `TextMeasurer` s možností injekce, který jej neutralizoval.
Postupné opravy měření textu (přechod na `EstimateTextMeasurer`,
vertikální metriky závislé na písmu, oprava ne-ASCII bajtů UTF-8) vyřešily téměř
každou odchylku rozvržení řízenou popisky, která zde dříve žila. **`proc3d`** —
dřívější kanonický příklad A2 — je plně **`conformant`** ve všech třech
adresářích korpusu (`graphs-`/`share-`/`windows-proc3d`): shodný bbox, nulové
rozdíly v datech cest, nulové rozdíly v kotvách popisků.

**Poslední členové vyřazeni (2026-07-01).** **Rodina `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) se zde vedla dlouho poté, co její
geometrie uzlů již přesně odpovídala C (76/76 referenčních bodů). Její skutečný
zbytek — 8 koncových bodů přímých hran na čtyřech protilehlých 2-cyklech
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) posunutých o 6–14 pt — byl znovu diagnostikován a ukázalo
se, že **nejde vůbec o efekt metriky písma**, ale o dvě vady portace ve vedení
vícenásobných hran v dot (mise `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Pořadí drah u protilehlých dvojic.** Portace přeřazovala každou skupinu
   rovnoběžných hran podle původní tvůrčí sekvence před přidělením posunů drah
   Multisep; C přiděluje dráhy v pořadí sesbíraném podle edgecmp (nejprve
   dopředný reprezentant MAINGRAPH, druhý obrácený člen AUXGRAPH —
   `dotsplines.c:419`, `make_regular_edge:1885-1907`). 2-cyklus, jehož obrácený
   člen byl deklarován jako první, kreslil každou hranu v koridoru té druhé o šířce 18 pt.
2. **Falešná plochá sousednost u sloučených hran přes úrovně.** `markAdjacent`
   označoval záznamy `ND_other` bez hlídání stejné úrovně z C
   (`flat.c:272-276`), takže zkratování `groupSize` při plochých sousedech
   pohltilo zlomy skupin portcmp.

S oběma opravami provedenými věrně je rodina **`conformant`** ve všech třech
adresářích (po elementech: uzly 0, hrany 0 odlišných) a stejný mechanismus
uzavřel `42`, `clust2`, `ngk10_4` (structural-match → conformant) a posunul
`b124` z diverged na structural-match — vše na 2-cyklech/rovnoběžných dvojicích.

**Obě strany průzkumu používají stejný odhadovač — měření je neutralizováno.**
Nativní orákulum `dot` běží pod headless `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), který symlinkuje pouze
pluginy `core` a `dot_layout` — žádný textový layout plugin `gd`/`pango`/`quartz`.
Je-li tento slot prázdný, graphviz se vrátí k vestavěné funkci
`estimate_textspan_size`. `EstimateTextMeasurer` v portaci TypeScript
(`src/common/textmeasure.ts`) je věrnou portací téže rutiny a je
výchozí v Node, rozhoduje o něm `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Obě strany každého porovnání parity tedy
měří text identickým odhadovačem** — skutečné šířky glyfů z FreeType/pango do
porovnání nikdy nevstupují. Proto regrese verdiktu zde ukazuje na kód rozvržení,
nikoli na písmo, a proto oprava vlastních chyb odhadovače (počítání bajtů UTF-8,
závislost vertikální metriky na písmu) většinu této třídy rovnou uzavřela, místo
aby jen zúžila mezeru v metrice písma.

**Zásuvný bod `TextMeasurer` s možností injekce.** Tato neutralizace je možná jen
proto, že měření textu je záměrné rozhraní, nikoli napevno zadrátované do žádného
z modulů. `TextMeasurer` je rozhraní s jedinou metodou (`measure(text, font, size,
flags) → {w, h, …}`) injektované závislostí do každého místa, které určuje velikost
popisku — `polyInit`, `recordInit`, `initEdgeLabels` a `makeNodeLabel` přebírají
měřič jako parametr; nic neměří text přes globální stav. Pro testy/CI se zafixuje
přes `setTextMeasurer(...)` nebo `GV_TEXT_MEASURER=estimate`.
Toto rozhraní také umožňuje *prokázat*, že zbytek je čistě měřicí: dejte portaci
přesné šířky, které naměřilo C (zachycené z orákula), a ověřte, zda rozvržení pak C
přesně reprodukuje. Právě tento pokus původně opravňoval verdikt A2 pro `proc3d`
(viz historická příloha níže) — technika zůstává platná. Její opak třídu vyřadil:
protože měření bylo na obou stranách průzkumu prokazatelně neutralizováno, nemohl
být zbytek hran `NaN` efektem metriky písma, což vynutilo opětovnou diagnózu, která
našla dvě výše uvedené vady vedení.

::: details Historická analýza (překonána 2026-06-30) — ponechána pro záznam
Níže uvedený materiál popisuje dřívější stav této třídy, před tím, než většinu z ní
uzavřel přechod na `EstimateTextMeasurer`, vertikální metriky závislé na písmu a
oprava ne-ASCII bajtů UTF-8. Již nepopisuje současné chování — ponechán pouze proto,
aby se neztratila úvaha, která vedla sem. Zejména: (1) čísla šířek „nativního C“ v
měřicí tabulce níže jsou hodnoty **FreeType** z cesty vykreslování se skutečným
písmem; průzkum parity tuto cestu nikdy nepoužívá — obě strany běží na
`estimate_textspan_size` (viz výše) — takže tabulka neodráží, jak se parita
aktuálně měří; (2) překryvné obrázky a vykreslení golden/naše níže zobrazují
**mimokorpusový** `proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt), který není
součástí průzkumu parity; varianty `proc3d` v korpusu jsou nyní shodné s nulou
rozdílů, takže pro ně není co překrývat; (3) vyprávění o x uzlů u
`NaN`/`ratio=compress` níže je překonáno — současné měření ukazuje, že všech 76
bodů uzlů přesně odpovídá, takže řetězec chyba šířky → posun uzlu, který popisuje,
pro `NaN` již neplatí.

**`NaN` pod `ratio=compress` (historicky).** Rodina
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) byla případem
A2, jehož verdikt tehdy skončil na *diverged* místo *structural-match*. Cesta x-ové
sítě network simplex při kompresi byla věrná — každý vstup omezení odpovídal C
(hodnota omezení šířky, minlen v `containNodes`, počty pomocných hran 471/wt 1612,
`lrBalance` a pořadí na úrovních vesměs shodné) *kromě* polovičních šířek 9 uzlů,
které měřič uváděl o 0.5–1.03 pt širší než C. Balení s vahou 1000 u
`ratio=compress` učinilo normálně volná omezení vzdálenosti zleva doprava
**vazebnými**, takže se tato podpixelová chyba šířky — bez komprese neviditelná —
projevila jako vnitřní posun x o −3..−5 pt. Tento posun přetlačil přímý spline
`Target<->TThread` o 0.55 pt
přes stěnu rámečku uzlu, takže jej router ohnul do dodatečného kusu beziéru (7
bodů vs. 4 v C) — *strukturální* rozdíl, tedy *diverged*. Vynucení 9 šířek na
hodnoty z C reprodukovalo C přesně (x uzlů 53/76→0/76 mimo; spline 7→4 body),
čímž se potvrdilo, že zbytek byl na 100 % způsoben metrikami písma výše po
proudu, nikoli kódem komprese nebo splines, **pro tuto dřívější odchylku**. Úplné
důkazy (s vizuálním srovnáním golden-vs-naše vedle sebe + překryvem rozdílu splinu
4 vs. 7 bodů):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (textový
rozbor: `…/nan-compress-xcoord.md`).

**Příklad měření metriky písma (historicky — FreeType vs. odhad).**
Nativní Graphviz, spuštěný se skutečným textovým layout pluginem (nikoli s headless
orákulem používaným průzkumem parity), měří text pomocí šířek glyfů z FreeType/libgd.
`EstimateTextMeasurer` v portaci rasterizér glyfů nereplikuje. U většiny řetězců
se obě shodují přesně; u některých se liší o zlomek bodu. Naměřený příklad —
Times-Roman 14 pt, řetězec `"/home/ek/work/src/lefty/lefty.c"` (31 znaků):

| | šířka |
|---|---|
| nativní C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (odhad) | 176.75 pt |
| rozdíl | **+0.75 pt (+0.43%)** |

Druhý řádek popisku téhož uzlu, `"93736-32246"`, byl naměřen **shodně**
(96.00 pt u obou) — chyba závisí na řetězci a akumuluje se po glyfech, nejde o
rovnoměrný měřicí faktor. Tato mezera FreeType-vs-odhad je skutečná, ale **není**
tím, co měří průzkum parity (obě strany používají `estimate`); záleželo by na ní
jen tehdy, kdyby se výstup @knowvah/dot-engine porovnával se skutečným vykreslením
v C se skutečným písmem mimo tento průzkum.

**Následný efekt na dřívější odchylku `proc3d` (historicky).** Šířka popisku
ovlivňuje velikost uzlu, ta ovlivňuje rozvržení:

1. Širší popisek → o něco širší rámeček uzlu (u uzlu typu *elipsa* se šířka
   dále násobí √2, takže +0.75 pt textu → +0.53 pt poloviční šířky).
2. Poloviční šířky uzlů určují omezení vzdálenosti zleva doprava v network simplex
   pro x-ové souřadnice; tato omezení se zaokrouhlují pomocí `ROUND()` na celá
   čísla, takže podpixelová změna šířky může přetlačit omezení z *N* na
   *N+1*.
3. Network simplex pak zvolí odlišné — ale stejně optimální — celočíselné
   přiřazení x, které posune některé x-ové pozice uzlů o 1–2 jednotky.

U mimokorpusového `proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, není členem
průzkumu parity) to vedlo k rozdílu v x-ovém rozsahu **≤ 3.55 pt**
(**0.13%**), překryto níže — **zelená = nativní C `dot` (golden), červená =
@knowvah/dot-engine (naše)**:

![Překryv proc3d golden vs. naše: zelená = C, červená = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Po zvětšení se lem objevoval téměř výhradně na dlouhých oválných popiscích s
cestami k souborům:

![Překryv proc3d zvětšený na široké oválné popisky cest: zelená = C, červená = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — nativní `dot` | Naše — @knowvah/dot-engine |
|---|---|
| ![proc3d vykreslený C Graphviz](/img/proc3d-golden.svg) | ![proc3d vykreslený @knowvah/dot-engine](/img/proc3d-ours.svg) |

Samostatný rozbor (původní příčina, čísla po jednotlivých metrikách, příkaz pro
reprodukci) je na vlastní stránce:
[**proc3d — kanonická odchylka A2 v metrice písma (historická)**](/cs/divergences-proc3d-a2).
Tato stránka popisuje vyřešenou odchylku na mimokorpusovém vstupu; aktuální
varianty `proc3d` v korpusu jsou shodné.

**Proč to bylo tehdy akceptováno.** Shoda bajt po bajtu se šířkami glyfů z FreeType
napříč každým písmem a řetězcem by vyžadovala replikovat jeho tabulky metrik,
hinting a zaokrouhlování — rozsáhlé, křehké a stále bez záruky přesnosti. Měřič
textu je sdílená primitiva: protéká jím každý popisek v korpusu, takže oprava
zaměřená na jediný řetězec riskovala regresi jiných kvůli odměně pod hranicí
vnímání.
:::

### A3. Rozhodnutí remízy `hypot` ve vedení splines (`dot`) — UZAVŘENO {#a3-hypot-tie-break-in-spline-routing-dot}

**Stav (2026-10-12): uzavřeno.** Pod touto třídou již není akceptováno žádné id
korpusu; sekce je ponechána jako historická dokumentace mechanismu. Bývalí členové
(`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) jsou v čerstvém průchodu všichni **`conformant`**
(`test/corpus/parity-probe.json`).

**Mechanismus a co jej uzavřelo.** Fitter splines (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`) rozděluje fitovaný beziér ve vnitřním bodě trasy s
maximální odchylkou. U geometricky symetrického kanálu se odchylky kandidátů liší
o ~1 ULP, takže vítěze rozhoduje aritmetika posledního bitu. Portaci byla
připisována neredukovatelná mezera („Apple `hypot` neodpovídá žádnému přenosnému
`hypot`“) a kompenzovala ji tolerantním, translačně ekvivariantním rozhodnutím
remízy. Toto připsání bylo vyvráceno: remízu rozhoduje *přesná* aritmetika C, která
je reprodukovatelná. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) ji
portoval: libm `hypot` pro vzdálenost (`route.c:448`), striktní porovnání `>` z C
(`route.c:139`) a fúzi `fp-contract` z clangu při vyhodnocení beziéru
(`route.c:137-138`), determinanty `mkspline` (`route.c:181-183`), `dot` (459),
`normv` (413), `B01` (488) a `B23` (494). Tolerantní rozhodnutí remízy je pryč;
uzlový bod splinu `241_0` je zafixován v routovacím rámci C, protože C není na
takových remízách translačně ekvivariantní. Tím byly uzavřeny `2368`, `2371`,
`2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` a `graphs-decorate`. U graphviz 16.1.1 se `2368` znovu rozcházelo z nesouvisejícího důvodu, kvůli změně `flat_reorder` v nativní verzi ([#158](#pending-16-1-1-ports)); je opět conformant, jakmile je změna naportována.

`241_1` nebyl remízou `hypot`: uzavřel jej `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
seskupuje všechny sousedící ploché hrany sdílející hlavní hranu do jediného volání
`make_flat_adj_edges` a porty testuje napříč celou skupinou, takže sourozenec bez
portu u hrany s portem je veden přes pomocný graf. Portace skupinu dělila podle
přítomnosti portů a sourozence vedla přes `makeSimpleFlat`, jehož ořez dopadne na
jiný bod `bezier_clip` (54.28 vs. nativních 54.46).

Obě opravy byly ověřeny čerstvými průchody korpusu bez regresí (řádky deníku
„T5 land“ a „T6 land“, `plans/plantuml-tracker-2/decision-journal.md`).

**Důkaz před opravou (historicky).** Referenčním členem byl `2368`. Jeho oblouk
`376->76` se rozdělil k opačnému rohu než v C; graf a cesty tohoto oblouku v C a v
portaci před opravou jsou ponechány pro záznam.

::: details Definice grafu (`2368.dot`)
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

### A4. Orákulum v uznaně rozbitém stavu (rodina init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Od graphviz 16.1.2 orákulum pro tuto rodinu nezapisuje nic.** `dot` nyní
> přeskočí vykreslení, když rozvržení ohlásí chybu, takže `1939`, `2470`, `2471` a
> `2796` jsou v průzkumu chyby orákula, nikoli řádky conformant ani diverged; `1435` se to
> netýká. Portace je stále vykresluje tak, jak je popsáno níže. Viz [přeskočení vykreslení u
> 16.1.2](#render-skip-16-1-2). Text níže popisuje stav do graphviz 16.1.1.
>
> **`graphs-structs` už členem není.** Chyba zaokrouhlení umístila koncový bod jeho hrany s
> portem záznamu mimo polygon vedení. Záplatované orákulum tento bod od graphviz!5265
> ([U12](#u12)) přijímá: hranu vede a portace se mu od
> [#450](https://github.com/knowvah/dot-engine/issues/450) rovná.
>
> **`1581` a `2825` už členy nejsou.** Každý má uzel v clusteru a v sadě rank deklarované za
> ním, což rozbilo úrovně clusteru. Tuto příčinu opravilo graphviz!5195 ([U2](#u2)).
> Záplatované orákulum opravu má a portace se jí od
> [#376](https://github.com/knowvah/dot-engine/issues/376) řídí: oba grafy se rozvrhnou bez
> chyby a portace se rovná nativní verzi. Co se o nich říká níže, je stav před touto opravou.


**Dotčeno (průchod graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 na jednom
řídicím bodu splinu; oproti orákulu 15.x to bylo 503 — pokles nebyl dohledán
bisekcí) a `1581` (diverged: počet potomků nejvyšší úrovně 39 vs. 22, maxΔ 0). Členové
rodiny `1939` a `2825` jsou **conformant** a nemají záznam a `2470`
a `graphs-structs` se k nim připojily 2026-07-11 (oba se zhroutily na conformant
po nasazení oprav ortho adjacency-spill/chancmpid, fmadd `polylineMidpoint` a
zaokrouhlování remíz half-even — portace nyní přesně reprodukuje výstup obnovy
orákula, včetně identických ztracených hran); jejich akceptační záznamy jsou
vyřazeny. **`2796` a `2471` se k nim připojily s graphviz 16.1** (oba `conformant`
v čerstvém průchodu, akceptační záznamy vyřazeny): portace a orákulum 16.1 se nyní
shodují na výstupu obnovy `init_rank` včetně ztracených hran. Příčina nebyla
izolována bisekcí (kandidáty jsou port dotgenu 16.1 `3cfbf55c` a oprava spotřeby
ztracených hran `5b6b9bfc`); popis `init_rank` níže je ponechán jako mechanismus
třídy a obě id jsou průchodem parity zafixována jako conformant.

`1581` a `2825` byly případy obnovy po pádu (mise fix-element-count-bucket):
fuzzerové/degenerované vstupy, u nichž upstreamové testy tvrdí **pouze**,
že dot nespadne (`test_1581`: žádné porušení ASan; `test_2825`: žádný
pád, když `rebuild_vlists` vrátí -1). C narazí na interní `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`) a jeho obnova
zahodí obsah rozvržení; portace dospěje k **identickým rozhodnutím o mazání
množin úrovní** (parita varování ověřena: stejné názvy uzlů/grafů v
upozorněních „already in a rankset“ funkce `mark_clusters`, cluster.c:317-320).

`2825` je nyní plně uzavřen. Mise fix-2825-rebuild-vlists (po 1581)
nejprve uzavřela mezeru o jednu vrstvu: portace dospěje k *přesně* témuž
stavu interní chyby jako C — bajt po bajtu totožný stderr včetně pořadí zpráv
(`Error: rebuild_vlists: lead is null for rank 1` a poté nepředponované
pokračování `agerr(AGPREV, ...)` `concentrate=true may not work
correctly.`) — přičemž `dotLayoutPipeline` správně propaguje
selhání `dot_position`, aby přeskočila `dot_splines`/`dotneato_postprocess`,
shodně s `dotLayout` v C (`if (r != 0) return r;` po `dot_position`,
dotinit.c:322-325). Navazující krok (část 2) pak uzavřel zbývající
mezeru ve vrstvě vykreslování: `emit_node` v C podmiňuje každý uzel výrazem `node_in_box(n,
job->clip)` (emit.c:1806-1809) a na této cestě přerušení je `job->clip`
degenerovaný, protože `GD_bb` nikdy nenastavil `set_aspect` (uvnitř
přeskočeného konce `dot_position`) — takže C vydá *nula* uzlů, jen (rovněž
degenerované) rámy clusterů. Portace portovala stejnou bránu `node_in_box`
(`src/gvc/device.ts:renderNode`, s použitím `job.bb`/`job.pad` jako
jednostránkového ekvivalentu `job->clip`) a přestala přepočítávat
věrohodný bbox z živých pozic uzlů, když `g.info.bb` není nastaven
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` doslova, zrcadlí
`gvc->bb = GD_bb(g)` z `init_gvc`, emit.c:3272) — každý modul rozvržení
si `g.info.bb` nastavuje sám ještě před během `render()` na každé cestě bez
přerušení, takže na zdravých grafech je to bajt po bajtu totožné a výstup se mění
jen na této cestě přerušení. `2825` je nyní `conformant` (výstup o 4 elementech,
bajt po bajtu totožný s orákulem). Úplné trasování mechanismu obou částí viz
`.agent-notes/2825-rebuild-vlists-abort.md`. `1581` se do nekonzistentního stavu
nikdy nedostane (jde o *jinou* upstreamovou chybu okna clusteru, nikoli
`rebuild_vlists`), takže svůj přeživší graf rozvrhl celý; tato mezera se uzavřela s
[#376](https://github.com/knowvah/dot-engine/issues/376). Výstup orákula
u `1581` byl odpad z obnovy bez upstreamem definované sémantiky. Důkazy:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
U
každého z těchto vstupů je rozbité **orákulum v C**, podle vlastního vyjádření
graphviz: `2471`, `1939` a `1435` jsou upstream
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
(issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), srov.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); jediný pokus o
opravu, [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
zůstává nesloučeným konceptem (naposledy upraveno 2026-03-20). `graphs-structs` byl
prastará třída ztrát při vedení záznamů (#102/#242/#274/#1323), kterou stabilní
graphviz 15.0.0 vykresluje správně — regrese orákula ve vývojovém sestavení, opravená
graphviz!5265 ([U12](#u12)).

**Co dělá C.** U členů `init_rank` (`2796`, `2471`, `1939`)
pomocný graf x-ových souřadnic nativního dot uzavírá orientovaný cyklus přes
hrany omezení stěn clusterů; jeho
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
nedokáže projít každý uzel, vypíše `Error: trouble in init_rank` a
rozvržení pokračuje z tohoto stavu obnovy — u `2471`/`2796` končí
odpadem z triangulace `Pshortestpath` a ztracenými hranami. U `1435` a
`graphs-structs` je rozbitou fází samotný pathplan (slepé uličky triangulace
ořezáváním uší; ztracená hrana s portem záznamu).

**Vstupy ověřeny a poté učiněny věrnými (toto je nosná část).**
Mise `verify-oracle-bug-family`
([zadání](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
vypsala řádek po řádku graf omezení, který obě strany předkládají network simplex,
pro každého člena rodiny — a zjistila, že dřívější „čisté“ chování portace u
této rodiny pocházelo ze **čtyř skutečných vad portace**, všechny opraveny:

1. `flatEdges` vynechávala volání
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   z C, takže okna úrovní clusterů zůstávala po vložení virtuálních uzlů plochých
   popisků zastaralá (jen tím portace ztrácela na `2471` **9** hran, kde C ztrácí 6).
2. Penalizace hran téže `group` se uplatňovala na smyčky místo na koncové body
   téže neprázdné skupiny
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` používal hodnotu 100 z `_WIN32` v C; platforma orákula používá 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Slepá ulička triangulace přerušila `Pshortestpath` místo varování s
   pokračováním + záložní přímkou v C
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Po opravě jsou výpisy omezení NS této rodiny **řádek po řádku identické** s C
(253 volání rank2 na `2471`; všechna volání na `1939`/`1435`/`graphs-structs`)
a portace sleduje C skrz uznaně rozbitou obnovu: stejné
ztracené hrany (`3->16` u 2796; identických 6 u 2471), stejné stromy elementů.
`1939` se stal plně shodným. Zbývající číselné rozdíly (a odlišný odpad pathplan
u 1435) jsou chování *uvnitř* stavu obnovy, které politika projektu záměrně
nehoní.

**`2723` (segfault; zafixováno, nehoněno).** Nativní `dot` padá (exit 139)
na `tests/2723.dot` (neorientovaný, skupiny `rank=same`, popisované hrany), takže C
nemá žádný výstup, s nímž by se šlo shodnout. Upstreamový
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) je otevřený a
`tests/test_regression.py:test_2723` je `xfail`. Portace vyhodí
`InternalError` (`INTERNAL_ERROR`, s příčinou `TypeError` z
`src/layout/dot/flat.ts:flatLabelYpos`, kde je `rank[r-1]` nedefinováno). Bez
správného orákula zůstává poctivé selhání a portace se nemění;
`src/layout/dot/flat-2723.test.ts` ho zafixuje. Pokud upstream tento problém opraví,
tento test aktualizujte.

**Poznámka k politice.** Dřívější postoj k A4 („portace splňuje očekávání
issue; nereplikovat“) vycházel z přesvědčení, že acyklický pomocný graf portace
pochází z neškodné lokální varianty. Nepocházel — pocházel
z vady (1), která prokazatelně zbloudila u `2471`. Věrnost zdrojovému kódu
C zvítězila: portace nyní reprodukuje uznaně rozbité výsledky C z
ověřeně identických vstupů a každý záznam zde by měl být **znovu změřen,
až upstream příslušný issue opraví** (výstup orákula
se změní; očekávejte, že tato id se při takovém upgradu rozsvítí jako regrese — to
je záměr, nikoli zetlení).

**Důkazy.** Stránky srovnání po jednotlivých id (vykreslení vedle sebe + záznamy
důkazů):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(základní stav před opravou zachován v
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnostické artefakty: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Neplatné vstupní bajty (reprezentace kódování) {#a5-invalid-input-bytes-encoding-representation}

**Dotčeno:** v průzkumu od #207 nic. Jediným záznamem bylo `1367` (diverged, maxΔ 0, jeden
strukturální rozdíl); nyní je **conformant** a jeho akceptace je vyřazena. Pod A5 zůstává
vlastní omezení řetězcového API a dva odstavce pod ním.

**V čem se lišil.** `1367` obsahuje uvnitř názvu uzlu osamocený navazující bajt UTF-8 (`0x80`).
C považuje osamocené navazující bajty 0x80–0xBF za „platné znaky reprezentující samy sebe“
(`lib/common/utils.c:htmlEntityUTF8`, bez varování) a text `<title>` s názvem uzlu zcela
obchází převod znakové sady (bajty z `agnameof` proudí přímo do `gvputs_xml`). SVG z orákula
tedy obsahuje surový bajt a navzdory deklarovanému kódování **není platné UTF-8**. Harness
korpusu takový soubor dříve dekódoval jako Latin-1 (`0x80 → U+0080`), takže portace vydávala
správně utvořené UTF-8 (`\xc2\x80`).

**Jak byl uzavřen.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
dává portaci bajtový model C. `parse` přijímá bajty souboru jako `Uint8Array`; bajt, který není
součástí žádné správně utvořené sekvence UTF-8, se nese jako jeden nespárovaný dolní surrogate
(U+DC00 + bajt), měří se jako jeden bajt a `encodeBytes` jej zapíše zpět jako tento bajt.
Workery korpusu nyní čtou a zapisují bajty, takže stejná změna uzavřela i zbytek rodiny: `1472`
(šířky popisků, počet bajtů operace `T` v xdot, obě varování o záložním Latin-1; bajtově shodné
s nativní verzí na `-Tdot` i `-Txdot`), řádky `plain` u `graphs-b56` na sedmi modulech a řádky
`json` u `share-Latin1` a `windows-Latin1`.

**Co řetězec stále neumí.** `renderSvg`, `tryRenderSvg` a `renderSvgAsync` přijímají řetězec, a
`parse(string)` také. Řetězec nemá jak říct „bajt `0x80`“: U+0080 je platná dvoubajtová
sekvence `C2 80` a právě tu portace měří a zapisuje. Volající, který pro soubor, jenž není
platné UTF-8, potřebuje nativní výsledek, předá `parse` bajty. Je to kontrakt API, nikoli
odchylka na některém řádku korpusu. Ostatní zbývající případy uvádí ADR-0005: správně utvořená
vícebajtová sekvence v bajtovém vstupu s `charset=latin1` (C ji převádí bajt po bajtu, portace
ponechá znak) a popisky ve stylu HTML, které obsahují neplatné bajty.

**Varování HTML `SIDES` ukazují bajt jako znak.** `sidesfn` (`lib/common/htmllex.c`) varuje
jednou za každý bajt hodnoty, který není `l`, `t`, `r` ani `b`. Bajt vypíše pomocí `%c` a jeho
znaménkovou hodnotu `char` pomocí `%d`. U jiného než ASCII písmene (`é` je `0xC3 0xA9`) nativní
verze zapíše dva osamocené bajty, takže ani její stderr není platné UTF-8. Portace vypíše
stejná dvě varování se stejnými čísly (`-61`, `-87`). Protože její varování jsou řetězce JS,
zobrazí každý bajt jako znak s odpovídajícím kódovým bodem Latin-1 (`Ã`, `©`). #207 to
ponechal, jak to bylo (mimo jeho rozsah).

**Některé číselné odkazy na znaky v popiscích si ponechávají svůj znak.** `htmlEntityUTF8`
(`lib/common/utils.c`) zapisuje hodnotu odkazu sám jako jeden až tři bajty. Pro `&#127;`,
`&#2047;`, surrogate (`&#55296;` až `&#57343;`) a každou hodnotu nad `0xFFFF` (`&#128512;` dává
`FF 98 80`) tyto bajty nejsou platné UTF-8 a nativní verze je zapíše tak, jak jsou. Portace
zapíše znak, který odkaz pojmenovává (U+FFFD pro surrogate). Šířka textu se odhaduje po
bajtech, takže se může lišit i šířka popisku. Popisků HTML se to netýká: expat jejich odkazy
dekóduje na platné UTF-8. Bajtový model by nyní nativní bajty uchovat dokázal, ale jejich
zapisování by změnilo výstup pro řetězcový vstup, což rozhodnutí k #207 vyloučilo; otázkou je
[#339](https://github.com/knowvah/dot-engine/issues/339).

**Surové DEL při `charset=latin1` si ponechá svůj jeden bajt.** `latin1ToUTF8`
(`lib/common/utils.c`) zapíše hodnotu jako jeden bajt jen tehdy, když je menší než `0x7F`,
takže v grafu s `charset=latin1` nativní verze zapíše bajt `7F` jako `C1 BF`, což není platné
UTF-8. Portace ponechá U+007F, stejně jako u `&#127;`, na řetězcovém i bajtovém vstupu; je to
tatáž otázka, #339.

**Důkazy.** Pro `1367` stav před #207: [stránka
srovnání](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(vykreslení vedle sebe + záznam důkazů). Pro uzavření: tabulka dosažených řádků v
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
a 45 sond orákula, které přehrává `src/common/html-entities.bytes.test.ts`.

---

### A6. Přetečení plátna `unsigned int` u degenerovaného vstupu {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Dotčeno:** žádné. sfdp `2556` (rozvržení NaN) se od [#208](https://github.com/knowvah/dot-engine/issues/208) shoduje s nativním; viz [A6b](#a6b-degenerate-nan-layout). `1314` — vstup
odvozený fuzzerem (`fontsize="991836031967s8"`), jehož absurdní velikost písma
nafoukne výkres na ~2.75e11 pt — je s graphviz 16.1 **conformant** a jeho
akceptace je vyřazena: portace nyní zužuje velikost stránky tak, jako nativní
převod `ROUND` (`47f3165d`), a ořez stránky sestavuje v pořadí `setup_page`
(`da6c4a53`). Odstavce o mechanismu níže popisují původní rozdíl.

**Co se děje.** C ukládá `job->width` / `job->height` jako **`unsigned int`**
(`gvcjob.h:327-328`). Výraz `ROUND(...)` z obrovské velikosti v bodech (`emit.c:1249-1250`)
přeteče 32 bitů a zalomí se modulo 2³² a backend SVG ji vydá přes
**znaménkové** `%d` (`gvrender_core_svg.c:258-259`) — takže C vytiskne
`height="-425618343"`. Portace ponechává matematicky konzistentní (nezalomenou)
hodnotu. Každá další hodnota — `cx/cy/rx/ry` elipsy uzlu, kořenový `translate`,
polygon, `font-size` textu — je bajt po bajtu totožná; liší se pouze
width/height nejvyššího `<svg>`.

**Proč se tím nezabýváme.** Replikace 32bitového celočíselného přetečení z C není
chování rozvržení, které by stálo za portaci, a vstup je degenerovaný. Vraťte se k
tomu, pokud upstream přetečení opraví (např. rozšíří pole nebo velikost omezí).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenerované rozvržení s NaN (`sfdp`, patologické `repulsiveforce`) — UZAVŘENO {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Stav (2026-11-30): uzavřeno.** `2556` se od
[#208](https://github.com/knowvah/dot-engine/issues/208) shoduje s nativním v
`plain`, `plain-ext`, `dot`, `xdot`, `svg` i `json` a jeho akceptace je vyřazena.
Sekce je ponechána jako historická dokumentace.

**Třída.** `repulsiveforce=100` (⇒ odpudivá síla používá `pow(dist, 101)`) žene
řešič spring-electrical k **NaN v obou modulech**. Samotné nativní orákulum vydává
všechny pozice uzlů a hran jako `nan` a degenerovaný ohraničující obdélník. Lišilo
se jen to, jak každá strana toto rozvržení zapsala.

**Mechanismus.** Tato sekce dříve tvrdila, že C zaokrouhluje `NaN` na `int`. To
byl omyl. `compute_bb` začíná svůj obdélník na `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) a rozšiřuje jej pomocí
`fmin` / `fmax` (`expandbp` a `expandbbf`, `lib/common/geomprocs.h:45-66`), které
při jednom operandu NaN vrátí druhý operand. Do obdélníku nevstoupí žádný obdélník
uzlu ani bod splinu, takže si ponechá počáteční hodnoty a posun o levý dolní roh
dává `bb="0,0,-4.295e+09,-4.295e+09"`. Portace začínala na ±Infinity, rozšiřovala
obdélník pomocí `Math.min` / `Math.max` (které vracejí NaN) a nakonec přešla na
nulový obdélník.

**Uzavřeno ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Obě kopie
`compute_bb` v portaci používají počáteční hodnoty z C a `fmin` / `fmax` a pro
popisky porovnávají tak, jako to dělá `addLabelBB` (`src/common/compute-bb.ts`);
`plain` tiskne `nan`, `inf` a `-0` tak, jako `%.5g` v C (`lib/common/output.c:71`).
Kreslicí operace hran, které tato sekce rovněž uváděla, se v okamžiku zahájení
#208 už nelišily: `xdot` se lišil jen v `bb` a v polygonu pozadí. Stejná změna
dává nativní rozvržení NaN pro neato `mode=sgd`, když dva uzly členu splývají
(`lib/neatogen/sgd.c:223-225` nemá test na nulu; portace člen dříve přeskakovala).
Jeden rozdíl u takového rozvržení zůstává otevřený a není přijat: když je každý bod
hrany s popiskem NaN, nativ se přeruší v `polylineMidpoint`
(`lib/common/splines.c:1224`) a portace vrátí výstup
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Opravy portace, které to zpřístupnily (nejde o odbytí — skutečné chyby).** Před
nimi se portace do degenerovaného stavu ani nedostala: (1) `armPow`
(`src/common/arm-pow.ts`) vyhazoval výjimku při každém argumentu mimo rychlou cestu; nyní portuje celou speciální
větev ARM `pow.c`, takže `pow(NaN, y) = NaN` jako v libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) se při NaN řídicích bodech točil
donekonečna, protože jeho test konvergence byl naivní negací `while (ABS > .5)` z C
(ekvivalentní pro konečné hodnoty, nikoli pro NaN); nyní zrcadlí C přesně a
na NaN skončí. Obě jsou věrné C a týkají se pouze vstupů s NaN.

---

### A7. Hranice zaokrouhlení stěny boxu v `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Dotčeno:** `graphs-honda-tokoro` a (přidáno 2026-07-28, nové v univerzu
905 položek) jeho sourozenec z `graphs/directed/` `tree-graphs-directed-honda-tokoro`
(oba structural-match, maxΔ ≈ 1 pt na jediné hraně `n012->n011`). Sourozenec
se liší pouze atributy `samearrowhead`, které se vedení tohoto páru nedotýkají —
jeho geometrie `n012->n011` je bajt po bajtu totožná s akceptovaným id na straně
portace i orákula, takže mechanismus níže platí doslova i pro něj.

**V čem se liší.** Stěna boxu koridoru hlavy v `maximal_bbox` dopadne v C na vnitřní
x=90, zatímco v portaci na x=89, a to u sdíleného portu `samehead` dvou
rovnoběžných hran `n012->n011`. Konstrukce sdíleného portu (`buildSharedPort`) i
seskupení rovnoběžek jsou bajt po bajtu shodné s C; mezera 1 px je čistě
artefakt hranice zaokrouhlení v `round()` — ~1e-14 upstreamového šumu plovoucí desetinné
čárky přetlačí hodnotu ležící přesně na hranici `.5` k sousednímu celému číslu.
Vzorec `maximal_bbox` v portaci již přesně zrcadlí C.

**Proč se tím nezabýváme.** `round()` je primitiva, kterou prochází každá vedená hrana v
korpusu; upravovat chování její hranice kvůli tomuto jednomu případu je
riziko regrese napříč korpusem kvůli 1 px na 2 hranách — totéž omezení sdílené
primitivy jako zaokrouhlování řídicí obálky zmíněné v
`bbox-class-control-hull-vs-curve`. Úplná diagnóza:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Zaokrouhlení `fp-contract`/FMA vs. striktní IEEE (`dot`) — UZAVŘENO {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Stav (2026-10-12): uzavřeno.** Pod touto třídou již není akceptováno žádné id
korpusu; sekce je ponechána jako historická dokumentace. Oba známé případy jsou
**`conformant`**: `2620` (2026-07-11) a `2646` (2026-10-12).

**Rozhodnuto na každém místě (2026-12-13, #336).** Výstup kompilátoru samotného orákula
vyjmenovává každé násobení se sčítáním, které clang kontrahuje. Pro každé z nich ve
funkci C, již portace má, uvádí evidence
(`plans/issue-336-fma-contraction/harness/ledger/`), co portace dělá: slučuje je přes
`fma()` (`src/common/fma.ts`), nechává je prosté, protože součin je přesný, nebo je
nechává nesloučené tam, kde tak činí vektorová hlavní smyčka orákula. Volání
`fmin`/`fmax` jdou přes `src/common/libm-fminmax.ts`. `poly_init` se slučoval už před
#336. Následující text je historie.

**Třída.** clang arm64 kompiluje binárku orákula s `-ffp-contract=on`,
čímž vybrané posloupnosti násobení-sčítání slučuje do jednotlivých instrukcí FMA;
portace běží na V8, který provádí striktní zaokrouhlování IEEE-754. Na bitově
identických vstupech se obě liší o 1-2 ULP v tom výrazu, který se kompilátor
rozhodl kontrahovat. Známé byly dva případy, na dvou různých místech, se dvěma
různými mechanismy zesílení:

- **2646** — ULP vznikal uvnitř kubického řešení `points2coeff`/`solve3`
  v `Proutespline` a přímo překlápěl počet kořenů fitteru splines.
- **2620** — ULP vznikal ve smyčce rozsahu vrcholů polygonu v `poly_init`
  (dimenzování uzlu) a byl dále po proudu zesílen věrným celočíselným ořezem
  `ortho` v každém relaxačním kroku do překlopení remízy stejně nákladného
  koridoru bludiště.

**Uzavřeno: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tři úseky dlouhých hran v režimu smode (`edge2575`,
`edge3905`, `edge15467`) končí na stěně překážky s rovnoběžnou tečnou, takže
průsečíková kubika `splinefits` má téměř dvojnásobný kořen. `points2coeff` tuto
kubiku sestavuje přes katastrofické krácení; orákulum fúzuje `route.c:397-398` a
`solvers.c:43`, takže portace se striktním IEEE získala jiný počet kořenů `solve3`,
falešný průsečík a jedno nadbytečné půlení `a` (maxΔ 42.09). Dřívější závěr, že jde
o neredukovatelný jev („softwarová emulace FMA napříč celým fitterem splines“, s
vyvrácenou částečnou opravou), byl vyvrácen: kontrakční místa jsou konečná a
vyčíslitelná. Portace nyní zrcadlí každou kontrakci v `points2coeff`
(`route.c:397-398`), `splineintersectsline` (371-372, 374, 360-361, 383-384),
`solve3` (`solvers.c:41, 43, 46`) a jeho inlinovaném `solve2` (80, 85) a
`solve3`/`solve2`/`solve1` jsou znovu portovány do tvaru C. Všech 42 432
zachycených volání `Proutespline` pro `2646` je bitově identických s orákulem
(řádek deníku „T7 land“). Původní diagnóza (pro mechanismus stále platná):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Dotčeno (historicky):** `2620` (býval structural-match, maxΔ 585; 423 rozdílů
na 24 cestách hran + 22 hrotech šipek). **Zhroutil se na conformant 2026-07-11**:
věrná portace přetečení adjacency bufferu `sgraph` + obousměrného
obsažení `chancmpid` (viz `.agent-notes/ortho-maze-circo-rca.md`) odstranila
odchylku; akceptační záznam je vyřazen a tato sekce je ponechána jako
dokumentace třídy A8.

**V čem se liší.** Řetězec `ortho` (`splines=ortho`) je při identických
vstupech bajt po bajtu shodný s C — prokázáno vstříknutím přesného vstupu bludiště z C
(souřadnice, `xsize`/`ysize`) do fáze ortho v portaci: 378/378 vedených
segmentů vyjde bajt po bajtu totožně, takže na vině není nic v `src/ortho`.
Skutečná odchylka je 1-2 ULP ve *vstupu* bludiště: `ysize` uzlu (a následnou
akumulací v rámci úrovně `ND_coord.y`) vypočtené ve smyčce rozsahu vrcholů polygonu v `poly_init` v C
(`shapes.c`), která při
`-ffp-contract=on` slučuje `R.x += sidelength*cosx` do FMA o ~1
ULP většího než striktní aritmetika IEEE v portaci (obě strany implementují
aritmeticky identický výraz). `2620` má 173 polygonových uzlů s necelou šířkou;
všechny vykazují C ≥ portace o 1-2 ULP. Tento ULP je zesílen — nikoli
zaveden — relaxací Dijkstra v `ortho`, která věrně ořezává svou
běžící vzdálenost po každém kroku (`sgraph.c:165`, v portaci zrcadleno jako
`Math.trunc`) přes váhy odvozené ze surových rozsahů buněk
(`maze.c:257`). Geometrie posunutá o ULP překlopí remízu stejně nákladného koridoru
u 4 vedených hran (cesty + jejich hroty šipek); zbylé rozdíly jsou
následné přečíslování stop o ±1 vyvolané těmito 4 překlopeními.

**Proč to bylo tehdy akceptováno (doloženo řízeným pokusem; historie).** Samostatný
harness v C měnící pouze `-ffp-contract` reprodukoval obě strany na
odchylném vrcholu šestiúhelníku: `-ffp-contract=on` → `310.29250168188713`
(shoduje se s orákulem), `-ffp-contract=off` → `310.29250168188707` (shoduje se
s portací), přičemž odchylná operace byla izolována na vrchol `i=3`
(`R.x=-0.50000000000000011` sloučeno vs. `-0.5` nesloučeno). Druhý
pokus se vstřikováním vstupů (jediná proměnná: vstupní hodnoty ortho) potvrdil
zesilovač: předání přesných `coord`/`xsize`/`ysize` z C do `orthoEdges`
portace zhroutí všechny 4 odchylky koridoru na 0 — kód ortho
nemá žádnou vadu, je jen citlivý (jako vlastní vedení podle nákladů bludiště v C)
na posun vstupu o 1-2 ULP.
Tehdy to bylo přijato jako artefakt kompilace; nyní to portace slučuje.
Úplná diagnóza: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulovaná výjimka (neakceptováno): `visibility.c:area2`.** Jedno kontrakční místo JE
reprodukováno bit po bitu místo akceptování: `area2` v pathplan se kompiluje na `fnmul`+`fmadd`
(přesný první součin − zaokrouhlený druhý), takže jeho znaménko není 0 pro každý bod úsečky,
dokonce ani pro bod dotazu bitově rovný koncovému bodu úsečky. `src/pathplan/visibility.ts`
slučuje tentýž součin a znaménko bere `src/pathplan/triang.ts:area2Sign`: prostý rozdíl
rozhoduje tam, kde se prosté a sloučené znaménko prokazatelně shodují, a sloučená hodnota v
případech blízkých nule. Do graphviz!5265 ([U12](#u12)) se funkce jmenovala `triang.c:ccw` a
`Pshortestpath` selhávalo, když toto znaménko umístilo koncový bod mimo všechny trojúhelníky
(„destination point not in any triangle“): `makeMultiSpline` se pak u každého sloučeného
2-cyklu vracelo k prostému vedení. Od [#450](https://github.com/knowvah/dot-engine/issues/450)
převezme na obou stranách koncový bod ležící mimo o méně než 1e-6 nejbližší trojúhelník.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. 1-ULP u goniometrie libm → překlopení remízy kocirkulárních bodů CDT (multispline `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Třída.** `Math.sin`/`Math.cos` ve V8 nejsou bitově identické s `sin`/`cos` z
Apple libm (prokázáno: nesouhlas o 1 ULP v `2π·4.5/8`, jednom z osmi
rohových úhlů překážky ve tvaru elipsy). Zaokrouhlování goniometrických funkcí ve V8 závisí také na procesoru a verzi Node: v tomto úhlu vrací Node 22–26 na arm64 hodnotu o 1 ULP vedle, zatímco Node 26 na x64 a Node 20 na arm64 vracejí správně zaokrouhlenou hodnotu. Průchody a RCA v tomto registru probíhaly vedle orákula na jeho hostiteli macOS arm64. Rohy opsaného 8úhelníku v `makeObstacle`
zdědí tento ULP, takže vstupní souřadnice trojúhelníkového routeru se od
souřadnic orákula liší o ≤6e-14. Symetrická rozvržení (stejně velké
uzly na úrovni/kruhu) činí čtyřúhelníky routeru v reálné aritmetice **přesně
kocirkulárními**, takže přesný predikát incircle sedí na ostří nože: vstupní ULP
překlopí jeho znaménko, překlopí se úhlopříčka omezené Delaunayovy triangulace
a polygon koridoru, který v orákulu v `Pshortestpath` selhal („destination point not in any triangle“ →
záložní prostý spline), v portaci uspěl (nebo naopak). Výsledné
splines se lišily o ~0.2–0.5pt. Od graphviz!5265 ([U12](#u12)) koridor už neselhává kvůli tomu,
že zaokrouhlení umístí vrchol ven, takže tento účinek třídy je pryč; překlopená úhlopříčka
stále může zvolit jiný koridor. Sourozenec (nyní uzavřených) **A3**/**A8**: neredukovatelné
omezení přenositelnosti plovoucí desetinné čárky pod sémantikou zdroje C — shoda
by vyžadovala reprodukovat v JS přesné zaokrouhlování `sin`/`cos` z Apple libm.

**Nové základní měření 16.1.** V geometrii koridoru multispline chyběla kontrakce
FMA z clangu (radikand rohu elipsy, `mkCtrlPts`, `DIST` = sqrt(fmadd), skalární
součin v `line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) ji zrcadlil. twopi a neato `241_0` — které tato
třída připisovala remíze kocirkulárních bodů níže — se staly **conformant**
(akceptace vyřazeny) a u sfdp `42` se ukázalo, že žádnou remízu nemá (je to drift
A1, viz [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0` se později stal **conformant** po druhé opravě triangulace na straně portace (pořadí vrcholů stěny po výměně hrany; viz odstavec o fdp níže). circo `241_0` se stal **conformant** s `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: `Math.sin(9π/8)` ve V8 je na arm64 o 1 ULP vedle správně zaokrouhlené
hodnoty z libm, což posunulo jeden roh každé eliptické překážky a překlopilo koridor
(akceptace vyřazena). Portace nyní čte všech devět hodnot rohů z tabulky libm hostitele, takže výsledek už nezávisí na `Math.sin` běhového prostředí. sfdp `241_0` byl touto samou úlohou znovu diagnostikován a nyní
je A1 (viz odstavec o sfdp níže).

**Dotčeno:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
vždy 1–2 rozdíly v pozici popisků hran — 1 ULP z libm vzniká v
goniometrii jednotkových vrcholů v `poly_init` (`hypot`/`atan2`/`sin`), posune
vypočtenou výšku jednoho uzlu o ULP za mez minimální velikosti, na které
orákulum přistane přesně, a přes `floor()` při načítání R-stromu xlabelů se kaskáduje do
překlopení jediného kandidáta popisku. Oprava správně zaokrouhleným hypot byla vyzkoušena a
VYVRÁCENA: opravila `2343`, ale zregresovala `2168_3`, jehož dimenzování
osmiúhelníku prochází tímtéž voláním, kde hodnota orákula NENÍ
správně zaokrouhlená — žádná deterministická politika hypot se s orákulem neshoduje na obou).
`2168_1` původně patřil do této třídy, ale stal se
shodným, jakmile portace emulovala fp-kontrahované `ccw` orákula
(pathplan `triang.ts`): jeho selhání koridoru se řídilo odmítnutím koncového
bodu ve vrcholu v `pointintri` s FMA, které portace reprodukovala
bit po bitu, takže se tam remíza ULP v úhlopříčce CDT již neprojevovala. Od graphviz!5265
([U12](#u12)) koridor neselhává na žádné straně a `2168_1` se rovná nativní verzi na neato,
circo, fdp a sfdp.

**Proč akceptováno (neredukovatelnost prokázána řízeným pokusem).**
Samotné CDT je vyvíněno: `mkSurface` v portaci je věrnou portací inkrementálního
vkládání v GTS 0.7.6 (`cdt.c`: rozdělení 1→3 + rekurzivní
`swap_if_in_circle`, hrany omezení předem vytvořené a nezaměnitelné,
vynucení omezení pomocí `remove_intersected_*` + `triangulate_polygon`) a
samostatný harness v C linkující **skutečnou knihovnu GTS** a krmený bitově přesnými
vstupy routeru z portace reprodukuje triangulaci portace stěnu po stěně
(2168_1: 22/22; 241_0: 185/185). Vyhodnocení determinantu incircle v přesných
racionálních číslech na obou množinách vstupů potvrzuje překlopení znaménka (+1 se
vstupy portace, −1 se vstupy orákula). Zbývající proměnná — rozdíl 1 ULP
v goniometrii — byla izolována přímým porovnáním bitových vzorů `Math.sin`/`sin`.

**Akceptace stopy modulu (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **Xdot stopy modulů** twopi/circo
(`parity-twopi.json` / `parity-circo.json`, nativní orákulum `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, sémantické porovnání kreslicích operací na
±0.01 — viz `test/golden/compare-xdot.ts`) odhalují tentýž mechanismus
nezávisle na výše uvedeném průzkumu SVG modulu dot: twopi `2239` (1
rozdíl kreslicí operace — překlopení pozice textu popisku hrany `_ldraw_`, tentýž
ULP goniometrie jednotkových vrcholů v `poly_init` kaskádovaný přes řetězec R-stromu xlabelů s `floor()`;
`2343`, `share-b29` a `windows-b29`, původně akceptované
pod tímto záznamem, byly 2026-07-11 *opraveny* věrnou kontrakcí fmadd
v `polylineMidpoint` — viz odstavec o rodině b29 níže) a circo `241_0` (41
rozdílů kreslicích operací, Δ≈0.2pt na vedeném beziéru hrany `1->2` — totéž
překlopení koridoru podle úhlopříčky CDT; decision journal, 2026-07-10, záznam „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **vyřazeno 2026-10-23** — conformant, protože portace bere `cos`/`sin` z libm
hostitele pro 8úhelník překážky, viz nové základní měření 16.1 výše). Akceptováno na úrovni stopy modulu přes
`test/corpus/accepted-divergences-engines.json`, připojeno do
`PARITY-twopi.md`/`PARITY-circo.md` pomocí `parity-report.ts` — stejné připojení,
jaké provádí `accepted.ts` pro `PARITY-dot.md` na stopě dot.

**circo `2475_2` a `2095_1` — remíza hypot u kocirkulárního closestNode
(opraveno).** V jedné komponentě o 28 uzlech tohoto grafu o 10762 uzlech vybírá
`getRotation` v circo (`circpos.c:73-92`) uzel bloku nejbližší počátku rozvržení
pomocí `hypot`, aby rozhodlo o rotaci podbloku. Dva kocirkulární uzly jsou
prakticky stejně vzdálené; správně zaokrouhlený `Math.hypot` ve V8 a `hypot` z
Apple libm zaokrouhlí tuto vzdálenost o 2 ULP odlišně, což překlopí striktní
`<`, vybere jiný uzel a podblok se otočí/zrcadlí o ~20° (pohne se 18 uzlů, max
296.7pt; ostatních 10744 uzlů je bitově identických, stejně jako strom bloků,
pořadí kružnic a každý `centerAngle`). `2095_1` narazil na tutéž remízu (2197
rozdílů v kreslicích operacích, tři rigidní rotace bloků). Oba byly akceptovány
do 2026-10-16, kdy hledání nejbližšího uzlu přešlo na bitově přesný model
`hypot` z Apple libm v portu (`src/common/libm-hypot.ts`); oba nyní vyhovují.
Samostatná reprodukce: `.agent-notes/circo-2475-590-repro.dot`; úplná analýza
příčiny: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP radiální souřadnice zesílený R-stromem xlabelů.**
(Historie od graphviz 16.1.2: `2470` odešlo ze všech průchodů modulů spolu s
[přeskočením vykreslení](#render-skip-16-1-2) a jeho záznamy v registrech jsou
vyřazeny. Nativní `twopi` ho stále vykresluje.)

2470 je graf se 140 hranami, jehož popisky hran ve formě HTML `<table>` se shlukují
na téměř splývajících radiálních kotvách. V rodině neato jsou popisky hran
umisťovány jako externí popisky hladovým umisťovačem xlabelů (`label/xlabels.c`),
který vybírá kandidátní roh s nejmenším překryvem přes R-strom uspořádaný Hilbertovou křivkou.
Splines a souřadnice uzlů portace se s orákulem shodují na přesnost emise
(nula rozdílů ve splines/uzlech/bbox i při 1e-7), ale radiální
`ND_coord.y` jednoho uzlu se liší o ~2 ULP (Apple libm `sin`/`cos` vs. V8 `Math`) — daleko
pod laťkou shody, přesto však přeskočí hranici `floor(pos.y − sz.y/2)`
přesně na 0 v `objplpmks`, čímž se rect R-stromu daného objektu
překlopí o jednu jednotku. Změna Hilbertova pořadí/seskupení stromu způsobí, že `RTreeSearch`
ořeže jinou větev, takže se ~140 popisků vždy přichytí k sousednímu kandidátnímu
rohu (každý rozdíl je pevný krok (+šířka, −výška řádku)). Umisťovač, pořadí
objektů, zaokrouhlení rectů, `CombineRect` (který věrně zrcadlí zvláštnost min-min z C)
a int32 Hilbertův klíč byly každý ověřeny jako věrné; odchylkou je
upstreamový ULP radiální goniometrie, neredukovatelný ze stejného důvodu
jako twopi `1855`. Akceptováno 2026-07-11; úplná analýza příčiny:
`.agent-notes/twopi-2470-rca.md` (která také dokumentuje, že ranní
„průchod“ tohoto id byl artefaktem zastaralé binárky orákula, nikoli regresí
portace).

**osage `1855` — rozmazání fp-contract ve vrcholech překážek (osage, opraveno).** Odlišné od
záznamu
radiálního zrcadlení twopi `1855` výše: pod osage jsou středy uzlů bitově přesné
vůči orákulu a 110 rozdílů kreslicích operací jsou tři hrany vedené kolem překážek,
umístěné na zrcadlové straně řady uzlů (X bitově přesné, Y zrcadlené). Vrcholy
osmiúhelníkové překážky z
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) se od
C liší o 3–4 ULP, protože `-ffp-contract=on` v clangu slučuje řetězce `a·b±c`
v `ellipse_tangent_slope`/`line_intersection` do FMA s jediným zaokrouhlením,
zatímco V8 zaokrouhluje každou operaci: sloučené zaokrouhlení v C zhroutí sloupec
žlabu hodnot x rohů na jediný bitově identický double (přesně kolineární),
v portaci se rozdělí na dvě hodnoty vzdálené 1 ULP. To překlopí test
tečnosti viditelnosti `clear()` — žlab již není blokován — přidá ~20
hran viditelnosti a Dijkstra rozhodne remízu homotopie nahoru/dolů ve prospěch
zrcadlové strany. Řízený pokus: vstříknutí přesných souřadnic překážek z C do jinak
nedotčené portace dává **nula** rozcházejících se hran, čímž se zcela vyvinil
řetězec legálního uspořádání, viditelnosti, Dijkstra a splines; samotné vstříknutí `cos`/`sin` z libm v C
nemá žádný účinek. Akceptováno
2026-07-11; úplná analýza příčiny: `.agent-notes/osage-spline-family-rca.md`. Opraveno v
`af7e291b`, který modeluje sloučené multiply-add orákula: průchod z 2026-12-16 má u osage
`1855` úspěch na xdot, json i plain, takže jeho záznamy pro moduly, json a plain jsou vyřazeny.
Tentýž průchod vyřazuje záznamy json pro fdp `2183`, `56` a `graphs-viewport`, které nyní
vyhovují.

**Rodina b29 (twopi, opraveno).** Čtyři varianty b29 sdílely jedno ostří nože: popisek
hrany `EqmtTyp` (`Node14732->Node14731`) seděl na přesné remíze při volbě strany v
placeLabels, jejíž výsledek závisel na driftu rozvržení twopi o 1 ULP v okolních
objektech. S věrnou kontrakcí fmadd v `polylineMidpoint` (oprava rodiny states,
2026-07-11) se kotva popisku portace stala bitově identickou s kotvou orákula, a přesto
se remíza stále rozhodovala opačně u dvou ze čtyř variant (`graphs-b29`,
`linux.i386-b29`), zatímco zbylé dvě (`share-b29`, `windows-b29`) se shodovaly — a
akceptovaný rozdíl popisku A9 u `2343` zmizel úplně. Mez: 1 kreslicí operace, Δ12pt y
popisku. Dne 2026-10-20 začalo každé vyhodnocení Bézierovy křivky v portaci procházet
jediným sloučeným `bezier()`, protože clang kontrahuje `Bezier` z graphvizu
(`e37e72f0`). Tím byl upstreamový drift odstraněn: `graphs-b29` a `linux.i386-b29` se
nyní shodují také a jejich akceptace jsou zrušeny. Úplná analýza příčiny:
`.agent-notes/twopi-states-rca.md`.

Totéž ostří nože v placeLabels se projevovalo na stopě **osage** (akceptováno
2026-07-11, úplná analýza příčiny: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` a `share-b29` (vždy 2 rozdíly kreslicích operací — x-ová kotva jednoho
popisku hrany dopadne na 878.28 místo 841.06, umístěná symetricky kolem bitově
identického středu splinu 859.67, tj. ±polovina šířky popisku; obě varianty se zrcadlí
navzájem) a `1652` (2 rozdíly kreslicích operací — dvě hrany vždy překlopí kotvu jednoho
popisku kolem identického středu, jedna v x a jedna v y, s bitově identickými splines a
hroty šipek; orákulum vykresluje zcela, takže nejde o známý nestabilní timeout nativního
sestavení). V každém případě byla geometrie hran bitově přesná a pouze remíza při volbě
strany popisku se rozhodovala opačně na okolí driftujícím o 1 ULP. Sloučené `bezier()` z
2026-10-20 (`e37e72f0`) odstranilo i tento drift: všechny tři se nyní shodují, stejně
jako neakceptovaný osage `2371`, a jejich akceptace jsou zrušeny.

Stopa osage nese trojici `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; akceptováno 2026-07-11, úplná analýza příčiny v
`.agent-notes/patchwork-tail-rca.md`): jedinou rozcházející se operací je
holý transcendentní `cos(π+θ)` ve vrcholu zkresleného čtyřúhelníku s orientací 180 —
`Math.cos` ve V8 je správně zaokrouhlený, zatímco `cos` z Apple libm nese
chybu závislou na argumentu o ±1 ULP (takže jen pod libm platí `|cos(π+θ)| ≠
|cos(θ)|`); rozdíl velikosti uzlu o 1 ULP vstupuje do `GRID`/`ceil` v pack, přetlačí
remízu na obvodu a qsort umístí dvě komponenty do balicích buněk té druhé —
tuhá výměna celých uzlů bez chyby tvaru či vedení. Žádné deterministické
přepsání nemůže reprodukovat nesprávně zaokrouhlenou transcendentní funkci libm,
učebnicový tvar A9.

Stejný mechanismus byl 2026-07-28 potvrzen na větším sourozenci
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nové v
univerzu 905 položek; 112 rozdílů kreslicích operací, pouze osage). Rozcházející se operace
je identické místo `cos(π+θ)` u uzlu `9004` s 1 ULP — hodnoty `bb.x` z C a portace
odpovídají původní analýze příčiny bajt po bajtu — ale na tomto vstupu o 76 uzlech
vede šíření přes `arrayRects` v osage: `acmpf` řadí balicí
buňky podle surového součtu `width+height` a o 1 ULP vyšší šířka z libm způsobí, že
`9004` se zařadí striktně před své otočené sourozence `9000/9002/9006`, zatímco
správně zaokrouhlená hodnota ve V8 ponechá přesnou 4cestnou remízu, kterou
nestabilní qsort uspořádá jinak — jiné buňky po řádcích, výměna `9002`/`9006`
a kaskáda `fmax` šířky sloupce posunující 8 sousedů v x.
Předání vlastním `arrayRects` portace velikostí uzlů z C versus velikostí uzlů z portace
reprodukuje 10 posunutých uzlů z průchodu s bajt po bajtu shodnými delty v x,
čímž se uzavírá kauzální řetěz.

Dva další případy na stopách modulů byly vystopovány do příčiny a akceptovány 2026-07-11
(úplná analýza příčiny: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 rozdílů
kreslicích operací, tehdy připsaných téže remíze incircle kocirkulárních bodů v CDT
jako záznam circo výše; **vyřazeno s graphviz 16.1** — od `f66ac638` je conformant,
takže překlopení koridoru 14 bodů vs. 8 bodů bylo nezrcadlenou kontrakcí FMA,
nikoli remízou) a circo
`windows-tree` (10 rozdílů kreslicích operací na jedné vějířové hraně — goniometrie umisťování v circo
dosadí `node2.y` o jediný ULP nad `node8.y` kolem přesně symetrické
hodnoty 18.0 a výběr dyna portu hlavy v `closestSide` překlopí TOP/BOTTOM na
této přesné remíze; pozice uzlů a boxy jsou jinak bitově identické s
orákulem; **vyřazeno 2026-10-18** — shoduje se, protože DIST2 v portaci nyní používá fúzovaný tvar z clangu, který tuto přesnou remízu rozhoduje stejně jako C).

**Stopa modulu sfdp — `241_0` (překlasifikováno A9 → A1, 2026-10-23; vyřazeno 2026-12-24).** Od
graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) nemá
žádný rozdíl nad 0.01 pt: níže popsaný drift tam stále je a posouvá jen poslední číslice,
protože obě strany nyní vedou každý koridor grafu (nativní verze bere novou větví čtyři koncové
body). Zbytek tohoto odstavce je historie.
<a id="a9-sfdp-fp-ties"></a> Xdot stopa modulu sfdp (`parity-sfdp.json`,
nativní `dot -Ksfdp -Txdot`, ±0.5) zde vedla `241_0` jako remízu incircle kocirkulárních
bodů v CDT. `fix(T28)` jej znovu diagnostikoval pomocí instrumentovaného nativního sfdp:

- `241_0` — 7 rozdílů kreslicích operací na hraně 1->2 (`ptCount 8 vs 20`). Rozvržení
  se odchyluje od prvního členu odpudivé síly, kde `pow(dist, 2)` z libm v macOS vrací
  hodnotu o 1 ULP pod správným zaokrouhlením (nejhrubší úroveň, iterace 22; viz záznam o
  `pow` z libm hostitele v části Mezery ve věrnosti rozvržení) a adaptivní chlazení to
  zesílí do pozic na ostří nože, na nichž je hrana 1->2 vedena jinak. Vstříknutí nativních
  hodnot `pow` činí každý řádek trasování i výsledné xdot shodnými. Zbytek ve vedení
  pozorovaný při vstříknutých pozicích byl zčásti artefaktem vstřikování a zčásti
  `Math.sin(9π/8)` ve V8 (na arm64 o 1 ULP vedle) v 8úhelníku překážky, který portace nyní bere z libm hostitele
  (oprava, která také učinila circo `241_0` conformant). Zbýval A1 drift.

> **sfdp `42` překlasifikováno z A9 na A1-drift (synchronizace s graphviz 16.1).**
> Bylo zde uvedeno jako remíza incircle v CDT/libm. Mise zjistila něco jiného
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): dřívější překlopení
> koridoru bylo chybou portace FMA v geometrii koridoru multispline, opravenou
> `f66ac638` (`fix(neato): mirror fma contraction in multispline routing
> geometry`); s vstříknutými nativními pozicemi nyní portace reprodukuje nativní
> xdot přesně. Zbývající zbytek (posuny uzlů 0.06-0.65 pt) je iterativní drift
> vyvolaný jedním nesouhlasem o 1 ULP mezi `pow(dist, 2)` z Apple libm a `pow` ARM
> v portaci na nejhrubší úrovni, zesíleným jemnějšími úrovněmi — A1 (viz
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` překlasifikováno z A9 na A1-drift (2026-07-22).** Dříve bylo uvedeno
> zde jako „sourozenec hypot“ (drift pod 0.7pt na hranách uzlu s prázdným názvem
> `""->"4"`). Tento zbytek byl **artefaktem harnessu**: regex `GVTS_POS` v
> injektoru atribuce vyžadoval ≥1 znak názvu, takže uzel s názvem `""` se nikdy
> nevstříkl a táhl s sebou své dvě incidentní hrany. Po opravě injektoru, aby
> odpovídal prázdným názvům (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), se sfdp `2095`
> vstříkne na **0 zbytku** — čistý silový drift, pokrytý počítanou třídou
> A1-drift, nikoli FP remíza ve vedení. Jeho akceptace po id byla odstraněna z
> `accepted-divergences-engines.json`. (Stejné zjištění jako u fdp `2095` níže.)

**Čerstvý řízený pokus (2026-07-21).** Sonda `hypot` nativní-vs-V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): zkompilování
systémového `hypot` z C a porovnání s Node `Math.hypot` na reprezentativních
vstupech odchylky ploché hrany ukazuje nesoulad o 1 ULP u 2 ze 6 (Δ 7.1e-15 a
5.7e-14) — ostří nože prahu rozdělení, které překlápí počet podrozdělení.
Neredukovatelné: žádný přenosný hypot nereprodukuje Apple libm (precedent
`arm-pow.ts` pro stejnou hranici). `sfdp.241_0`, kdysi akceptováno v této třídě,
bylo od T28 A1-drift a je vyřazeno (viz výše). `sfdp.42` do této třídy **nepatří**: jeho
záznam v registru je A1 (`comparisons/sfdp-42.md`) a výše uvedená sonda jej
nevysvětlila.

Xdot stopa modulu **fdp** (`parity-fdp.json`, nativní `dot -Kfdp -Txdot`,
±0.5) dříve ukazovala stejný graf, `241_0`, jako tuto třídu: se vstříknutými
přesnými pozicemi orákula před vedením hran zůstalo 11 číselných rozdílů
`unfilled_bezier` na jedné hraně (`0->1#0`, maxΔ 3.39pt) a ty byly připsány
remíze kocirkulárního incircle. Toto připsání bylo chybné. `fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) našel chybu v portaci: GTS
`swap_if_in_circle` vytváří své dvě nové stěny jako `gts_face_new(en, e5, e2)` a
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`) a `gts_triangle_vertices` čte stěnu
podle pořadí jejích hran, takže nativní kód je uvádí jako (v3, v4, v2) a
(v4, v3, v1); portace uložila obě otočené o jednu pozici a `triCenter` routeru
multispline sčítal vrcholy v tomto pořadí. Po opravě pořadí fdp `241_0` odpovídá
nativnímu kódu na všech stopách (xdot projde, json conformant, plain a stderr
shodné) a jeho záznamy v `accepted-divergences-engines.json` a
`accepted-divergences-json.json` jsou vyřazeny. `2095` u fdp je naproti tomu **A1-drift, nikoli A9**: vstříknutí
jediného uzlu s prázdným názvem (poté, co byl injektor atribuce opraven, aby odpovídal uzlům s názvem
`""`) zhroutí jeho zbytek na nulu — dřívější „ocas A9“ byl
nevstříknutý prázdný uzel, který táhl své incidentní hrany. Akceptace sfdp `2095` byla
tatáž slepá skvrna — nová regenerace atribuce sfdp (2026-07-22) s opraveným
injektorem potvrdila, že se také vstříkne na 0, a její akceptace byla odstraněna (viz
poznámka `2095 reclassified` výše).

**sfdp `2168_3` — `sin` z Apple libm o 1 ULP v `poly_init` (vyřešeno 2026-12-24).** Od
graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) obě
strany hranu vedou a nic nevypisují a xdot je bajtově shodný; rozdíl v `sin` tam stále je a
žádný výstup nemění. Zbytek tohoto odstavce je historie. **Dotčeno:** sfdp `2168_3` (pouze
stderr: portace vypíše jedno navíc varování `Pshortestpath`; průchod xdot stopy modulu projde,
protože obě strany přejdou na přímé čáry). **V čem se liší:** `shapes.c:2329` počítá
`temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); pro gamma =
1.0092081171617377 vrací libm v macOS 0.8464104077694533, V8 správně zaokrouhlenou hodnotu
0.8464104077694532 (1 ULP). Rozdíl se dostane do multispline routeru (`neatosplines.c:428,444`
→ `multispline.c:598`) jako bod routeru 10/18, y 28.391789367446776 vs …78; kocirkulární
lichoběžník (body 9, 10, 15, 16) se pak trianguluje jinou Delaunayovou úhlopříčkou, takže
polygon koridoru hrany 1 se liší a `Pshortestpath` na polygonu portace selže. **Proč
akceptováno:** řízený pokus vstřikující pouze tuto hodnotu `sin` učiní stderr, trojúhelníky,
polygony a xdot shodné s nativní verzí (samotný `atan2` ne); pozice sfdp jsou bitově shodné a
predikát incircle, pathplan, hypot v `makeObstacle` i pořadí aritmetiky obrysového prstence
byly vyloučeny. Shoda by vyžadovala bitově přesný model `sin` od Applu, jehož zdroj není
veřejný, takže jej žádný přenosný kód nedokáže reprodukovat (stejná hranice jako precedent
`arm-pow.ts`). **Důkaz:**
[`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md),
řádek 2026-10-20 T13.

---

### A10. Limit velikosti `Map` ve V8 při balení polyomin (`2784`, pět modulů založených na balení) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stav u graphviz 16.1.3: živý, ale od 2026-12-25 mimo průchody a bez záznamů** (poslední
odstavec této sekce). 16.1.3 velikost stránky saturuje
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`) a portace také, takže `2783` a `2784` jsou v průzkumu
`dot` conformant. Samotný limit je beze změny. Portace vyhazuje `Map maximum size exceeded` u
obou id, na všech pěti modulech, v xdot, `json` i imagemap (30 z 30 běhů, 2026-12-14).
Záplatované orákulum 16.1.3 doběhne: u `2783` s `circo` vypíše krok 2147483647 a 2 011 656 764
buněk, tedy stejná čísla, k jakým dojde portace, při 68.4 GB rezidentní paměti (2026-12-15).

Zbytek této sekce popisuje graphviz 16.1.2.

**Dotčeno:** `2784` a `2783` na `circo`, `twopi`, `neato`, `fdp` a `sfdp`.
Portace vyhazuje chybu v průchodech xdot, `json` a imagemap všech pěti modulů. V průchodech
`plain` samo nativní orákulum nedoběhne v limitu 300 s na průchod, takže tyto řádky jsou chyby
orákula (výjimkou je `2783` na `sfdp` `plain-ext`: nativní verze doběhne a portace vyhodí
chybu). Nativní verze na těchto vstupech potřebuje 180 až 410 s, takže řádek `json` nebo
imagemap může při zatíženém stroji také vypadat jako chyba orákula. Na `dot`, `osage` a
`patchwork` projdou obě.

`2783` má stejný tvar jako `2784` a do průchodů vstoupilo u graphviz 16.1.2. U 16.1.2 jeho 15
řádků s chybou portace nemělo záznam v registru, takže je dashboardy ukazovaly jako
neakceptované chyby portace, a stejně tak řádky `json` u `2784` na `twopi`, `neato`, `fdp` a
`sfdp`. Od `1ac8efd5` až do výše uvedených záznamů pro 16.1.3 neměl záznam žádný z těch 30
řádků.

**Co se děje.** `lib/pack/pack.c` zaznamenává buňky, které komponenta zabírá, do `PointSet`. U
`2784` (jediný uzel vysoký 3e16 pt, `splines="ortho"`) věrná celočíselná aritmetika
`step`/umístění potřebuje 2 011 656 764 buněk; nativní 16.1.0 doběhne za 482 s s 67.3 GB
rezidentní paměti (101 GB špička). `PointSet` v portaci je JavaScriptový `Map`, který V8
omezuje na 2^24 položek, takže vyhodí `Map maximum size exceeded`.

**Proč akceptováno.** Běhové omezení pod úrovní kódu, nikoli logická mezera; příčinou je věrná
aritmetika `97fcccd8` (před ní portace vypočetla malé, chybné rozvržení a limitu nikdy
nedosáhla). Akceptovaným výsledkem je vyhozená chyba, nikoli verdikt `diverged`, proto do
2026-12-26 záznamy v `accepted-divergences-engines.json`, `accepted-divergences-json.json` a
`accepted-divergences-map.json` deklarovaly `verdict: "port-error"` s
`errIncludes: "Map maximum size exceeded"`. Důkaz:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Od 2026-12-25 vyloučeno z průchodů.** Obě id jsou pro těchto pět modulů v
`test/corpus/engine-exclusions.json`: nativní verze potřebuje k potvrzení tohoto limitu pokaždé
minuty a asi 65 GB. Jejich záznamy v registrech jsou vyřazeny. Jiné selhání u těchto id by se v
průchodech už neprojevilo.

### A11. Pořadí stěn Delaunayovy triangulace v GTS u degenerovaného vstupu — UZAVŘENO {#a11-gts-delaunay-face-order-on-degenerate-input}

Uzavřeno díky [U13](#u13): orákulum trianguluje bez GTS a vydává své stěny v jednom pevném
pořadí, které portace sleduje ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS
číslovala stěny v pořadí tabulky klíčované ukazatelem, takže vlastní pořadí nativní verze se
mezi běhy měnilo: 60 běhů na jednom degenerovaném vstupu dalo 22 výstupů.
`test/triangulation/oracle.test.ts` porovnává stěny se stěnami z C, v pořadí.

### A12. Žádný prefix `<stdin>: ` u chyb lexeru {#a12-no-stdin-prefix-on-lexer-errors}

**Dotčeno:** Syntaktické chyby DOT hlášené lexerem (`aagerror`) na stderr.

**Co se liší.** Nativní CLI `dot` čtoucí standardní vstup vypíše
`<stdin>: syntax error in line N …`; portace vypíše stejnou zprávu bez prefixu `<stdin>: `.

**Proč akceptováno.** `aagerror` (`lib/cgraph/scan.l:157`) přidá `InputFile: ` jen tehdy, když
je `InputFile` nastaven. CLI jej při čtení standardního vstupu nastaví na `<stdin>`; knihovní
vstup `agmemread`, který portace zrcadlí, jej nechává nenastavený a prefix nevypisuje. Portace
nemá CLI, takže není žádný `InputFile`, který by se dal hlásit. Sonda stderr prefix při
porovnání normalizuje.

### A13. Uvolněná výplňová barva při přehrání `_background` (svg) — UZAVŘENO {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 uvolňuje zarážkové barvy gradientního `bgcolor` až poté, co `emit_xdot`
přehraje kreslicí operace grafu, nikoli předtím (upstreamový issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Operace bez vlastní barvy výplně
nyní i v nativním výstupu vypíše první zarážku gradientu, jak to portace dělala vždy.
`src/gvc/emit-xdot.test.ts` a `draw-replay-a13` obě verze porovnávají přesně.

### A14. Jedna pomocná hrana na každou dvojici sourozeneckých clusterů (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Dotčeno:** `2475_1` v modulu `dot`, graf s 5 711 sourozeneckými clustery. Pod výchozí haldou
V8 (4 192 MB na referenčním stroji) skončí vykreslení portace chybou
`JavaScript heap out of memory`, proto průzkum pro dot dává tomuto jedinému id větší haldu
(`PORT_HEAP_MB` v `test/corpus/survey.ts`).

**Co se děje.** `separate_subclust` (`lib/dotgen/position.c:454`) přidá do grafu omezení pro
souřadnici x jednu pomocnou hranu za každou dvojici sourozeneckých clusterů, jejichž rozsahy
`rank` se překrývají, a všechny zůstávají alokované až do `remove_aux_edges`. V `2475_1` se
překrývá každá dvojice: 16 304 905 hran. Nativní 16.1.0 spotřebuje na každou asi 423 B a ve
špičce má 8.41 GB rezidentní paměti. Portace staví tytéž hrany ve stejném pořadí
(`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Proč akceptováno.** Růst je vlastní algoritmu v C, kvadratický v počtu sourozeneckých
clusterů, a už sama špička nativního běhu je dvojnásobkem výchozí haldy V8. Vlastní podíl
portace je pryč: pomocná hrana dříve stála 995 B, protože každá nesla navíc dva objekty `Port`
a prázdnou atributovou `Map`; nyní stojí 458 B. V tabulce je `cN` prvních N clusterů z `2475_1`
a každá buňka udává špičku rezidentní paměti a dobu běhu.

| Vstup | Dvojice clusterů | Nativní 16.1.0 | Portace před opravou | Portace |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Důkaz: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Barevné řetězce escapované v svg `fill=` a `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Dotčeno:** Výstup svg pro seznam barev, jehož první položka je známý název barvy a jehož
další položky obsahují `"`, `&`, `<` nebo `>`, u výplně bodového uzlu nebo výplně šipky,
například `fillcolor="red:\" onclick=\"x"`.

**Co se liší.** V svg si známý název barvy ponechá celý řetězec seznamu a nativní výstup ho
zapíše surový do atributu (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), takže `"`
atribut ukončí a `onclick="x"` se stane samostatným atributem:
`<ellipse fill="red:" onclick="x" …>`. Portace řetězec escapuje jako XML:
`<ellipse fill="red:&quot; onclick=&quot;x" …>`. Výplň textu (`svg_textspan`) se escapuje
stejně. Řetězec barvy bez těchto čtyř znaků se zapíše bajt po bajtu stejně jako v nativním
výstupu.

**Proč akceptováno.** Jde o bezpečnostní opravu, provedenou rozhodnutím správce (#319,
2026-12-11) namísto pravidla ADR-0003, podle něhož smí chování portace změnit jen přibalená
oprava z upstreamu: nativní výstup umožňuje nedůvěryhodnému DOT přidávat do SVG atributy,
například obslužné rutiny událostí. Upstream issue:
https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts`
zafixuje escapovaný výstup pro sondu
`plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Neúplný znak na konci řetězce xdot se zahodí {#a16-partial-character-in-an-xdot-string}

**Dotčeno:** text xdot napsaný ručně nebo jiným nástrojem, když počet bajtů řetězce končí
uvnitř vícebajtového znaku. Takový text pochází ze tří míst: z `_background`, z uloženého
kreslicího atributu, který `-Tjson` čte zpět (například `_tldraw_`), a z atributu, který čte
`getDrawOps`, protože jej renderer nenahradil (například `_draw_` na neviditelném uzlu).
Graphviz takový počet nikdy nezapisuje. Není známo, že by jej obsahoval některý vstup korpusu.

**Co se liší.** Řetězec končí svým posledním celým znakem. Nativní verze
(`lib/xdot/xdot.c:parseString`) si ponechá i první bajty toho dalšího, které nejsou platné
UTF-8: `T 1 2 0 5 1 -ÿ` má v portaci text `""` a nativně jediný bajt `C3`. S tím se mění i
zpráva, která řetězec jmenuje: u `S 5 -bold中` nativní verze varuje, že styl `bold` + `E4` není
podporován, kdežto portace přečte podporovaný styl `bold` a nevypíše nic. Počet operací a
příznak chyby parsování jsou stejné: obě verze se zastaví na počtu a operace za ním zahodí bez
varování.

**Proč akceptováno.** Rozhodnutí správce k
[#330](https://github.com/knowvah/dot-engine/issues/330): proud operací se řídí C a neúplný
znak se zahodí. `src/xdot/parse-string-bytes.test.ts` jej zafixuje proti výstupu libxdot.

### A17. Topologické rybí oko: konečné polohy tam, kde C dělí nulou {#a17-topological-fisheye}

**Dotčeno:** pouze `@knowvah/dot-engine/topfish`, a to u grafu s jedním uzlem, u grafu, jehož
uzly leží všechny na jednom místě nebo na jedné přímce, a u grafu s tolika uzly na jednom
místě, že celé okolí (až 41 položek) nemá žádný rozměr.

**Co se liší.** `rescale_layout_polar` ve Smyrně (`lib/topfish/rescale_layout.c`) dělí výškou
rozvržení a průměrnou délkou hrany kolem každé položky, a když je některá z nich 0, dává NaN
nebo nekonečno. Portace vždy dává konečné polohy uvnitř plochy. Když na ohnisku leží více než
`fineNodes` uzlů, ukazuje také ohnisko jako samostatnou položku, kde je C může sloučit. Čtyři
věci nemají vliv na to, které obrázky jsou správné, ale způsobují, že se obrázky portace liší
od daného běhu Smyrny: pořadí sousedů (v C se řídí adresami v paměti), volba mezi dvěma
úhlopříčkami bodů na kružnici, náhodná čísla (zde pevně daná) a plocha, která se neořezává na
celá čísla.

**Proč akceptováno.** Prohlížeč nedokáže nakreslit uzel v NaN.
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
uvádí každý rozdíl i s důvodem. `test/topfish/oracle.test.ts` porovnává každý krok s C a
zafixuje, pro které grafy C nedává žádnou konečnou polohu; `src/topfish/topfish.test.ts`
kontroluje polohy portace na stejných grafech.

### A18. Odstranění překryvů: Delaunayovy hrany bodů na jedné kružnici — UZAVŘENO {#a18-delaunay-edges}

Uzavřeno díky [U13](#u13): orákulum se nyní řídí stejnými pravidly jako portace
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md))
a všech 14 přijatých řádků xdot prochází, stejně jako jejich řádky `json`, imagemap a `plain`.
Žádný záznam nezbývá. Od 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430))
do té doby brala portace úhlopříčku z bodu s nejnižším číslem ze čtyř bodů na kružnici, kde
nativní verze vzala tu, ke které GTS zrovna dospěla, a portace si ponechávala hrany konvexního
obalu, které GTS vynechávala. Záznam uchovává [stránka
srovnání](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md).

---

## Přibalené opravy z upstreamu (řada U) {#u-series}

Orákulem shody je graphviz 16.1.3 plus záplaty v `test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Oprava U1 byla v upstreamu sloučena po tagu 16.1.3 jako `e0c59b69a` (graphviz 17.0.0).
Přibalená záplata je nyní tento sloučený commit, přenesený pomocí cherry-pick na tag 16.1.3.
Řádek se do řady U zařadí, teprve když je podán jeho merge request do upstreamu (ADR-0003, D2);
od té doby je záplata přibalená a portace se řídí opravou v C. Oprava, která existuje jen jako
větev forku nebo issue ve forku, zůstává tam, kde je (například pod A15 nebo částí 10). Záznam
v řadě U není akceptovaná odchylka: portace a záplatované orákulum se shodují a záplata se
zahodí, až se oprava dostane do vydání, na které se zafixujeme.

U2 až U4 byly přibaleny 2026-12-12, dříve než je převzala portace
([#374](https://github.com/knowvah/dot-engine/issues/374)). Portace sleduje U2 od
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 od
[#377](https://github.com/knowvah/dot-engine/issues/377) a U4 od
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Oprava | Upstream (MR/issue) | Záplata | Stav | Zahodit, až |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` v `-Tplain` a `-Tplain-ext` již při tisku popisku, který nepotřebuje uvozovky, nečte uvolněnou paměť ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | sloučeno v upstreamu (17.0.0), přibaleno na 16.1.3 | při přesunu fixace na vydání, které obsahuje `e0c59b69a` |
| U2 {#u2} | Uzel, který je v clusteru i v sadě rank, opustí cluster bez ohledu na to, co z obojího je na vstupu dříve, takže clustery a sady rank se již nespojují: `rank.c:collapse_sets` zpracuje sady rank před clustery. Mění 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 a 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace ji sleduje od [#376](https://github.com/knowvah/dot-engine/issues/376) | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U3 {#u3} | Sada omezená na první i poslední rank zůstane na prvním a vypíše se varování, místo aby vznikl cyklus (`trouble in init_rank`): `rank.c:minmax_edges`. Na prvním rank je sada jako `min` nebo `source`, na posledním jako `max` nebo `sink`. Mění 1328 a 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace ji sleduje od [#377](https://github.com/knowvah/dot-engine/issues/377) | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U4 {#u4} | `concentrate=true`: hlavy sloučených hran se ořezávají k vlastnímu uzlu, opakované hrany do clusterů a z nich se kreslí jednou a hrany do různých portů uzlu se již nezahazují. Mění 2764, 2764_1, 2765, 2765_1 a graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace ji sleduje od [#378](https://github.com/knowvah/dot-engine/issues/378) | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U5 {#u5} | neato již při selhání vedení jediné hrany neuvolňuje polygon dvakrát ani mu neuniká paměť: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` bez zvýšení revize pluginu, `842a7cf1f`, `54fcdfaab`) | sloučeno v upstreamu, přibaleno na 16.1.3; týká se jen paměti, není co portovat | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U6 {#u6} | `mode=hier` s více rozměry než uzly již nezapisuje za konec směrových vektorů: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace ji sleduje | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U7 {#u7} | `mode=KK` s `model=circuit` nebo `model=mds` indexuje své matice podle id uzlu, nikoli podle pořadového čísla. `model=circuit` nyní u souvislého grafu dává rozvržení circuit; dříve vždy varoval a použil nejkratší cesty: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace ji sleduje | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U8 {#u8} | fdp při uvolnění odvozeného grafu maže ukazatele na odvozené uzly a uvolňuje jej i při selhání rozvržení clusteru: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | sloučeno v upstreamu, přibaleno na 16.1.3; portace je maže také, beze změny výstupu | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U9 {#u9} | `gvpack` drží své klony clusterů mimo vstupní záznamy a zastaví se jen při chybách, nikoli při varováních | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | sloučeno v upstreamu, přibaleno na 16.1.3; `gvpack` není portován | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U10 {#u10} | `TB_balance` sčítá váhy hran v 64 bitech: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | sloučeno v upstreamu, přibaleno na 16.1.3; není co portovat: portace sčítá váhy v doublech, které nepřetékají | při přesunu fixace na vydání, které obsahuje sloučenou opravu |
| U11 {#u11} | Odstranění překryvů metodou prism považuje dva uzly za překrývající se jen tehdy, když se překrývají. Od Graphvizu 12.0.0 se počítaly každé dva uzly v podobné výšce, ať byly jakkoli daleko od sebe, takže je prism držel od sebe a nedokázal zmenšit rozvržení, které mělo místo. Poloha NaN již nezpůsobí pád při zametání: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | podáno | je zafixováno vydání, které ji obsahuje |
| U12 {#u12} | Koncový bod hrany, který chyba zaokrouhlení posune těsně mimo polygon vedení (o méně než 1e-6), již nezpůsobí selhání `Pshortestpath`: převezme jej nejbližší trojúhelník. Dříve dot hranu ztratil a ostatní moduly ji i všechny rovnoběžné hrany nakreslily jednou záložní cestou: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` se mění na `area2`. Mění graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record a tree-graphs-directed-structs na dot a některé z 2168_1 až 2168_4, 241_0, 241_1, 42 a tree-graphs-undirected-ngk10_4 na circo, twopi, neato, fdp a sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | podáno; portace ji sleduje od [#450](https://github.com/knowvah/dot-engine/issues/450) | je zafixováno vydání, které ji obsahuje |
| U13 {#u13} | Delaunayova triangulace již nepoužívá GTS. Je přesná, z bodů na jedné kružnici bere úhlopříčku z bodu s nejnižším číslem a při každém běhu dává stejný výsledek. Slouží odstranění překryvů metodou prism, volbě `smoothing` v sfdp a vedení hran kolem překážek, kde jiné trojúhelníky mohou dát jinou trasu: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nové `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Ukončuje A11 a A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` až `0036` | podáno (poslední tři jako koncepty); portace ji sleduje od [#433](https://github.com/knowvah/dot-engine/issues/433) | je zafixováno vydání, které ji obsahuje |

**Historie U1.** Do záplaty 0001 byl uvolněný popisek akceptovanou chybou orákula (třída A4,
„canon() use-after-free“). `canon` (`lib/common/output.c`) uvolnil referenci z `agstrdup`
dříve, než řetězec vrátil, takže nativní verze vytiskla prázdný nebo nesmyslný popisek pro text
jako `\N` následované dalším textem. Portace tiskla správný text. Záplatované orákulum tiskne
tento text také. Z 64 akceptovaných záznamů `plain`, které se o to opíraly, je 57 vyřazeno:
všechna id na všech modulech kromě `graphs-b56`. 7 záznamů `graphs-b56` zůstalo s novým
důvodem: nativní verze zapisuje při `charset=latin1` surový bajt Latin-1 tohoto popisku, kdežto
portace tiskla UTF-8. #207 vyřadil i těchto 7: při bajtovém vstupu portace zapisuje stejný
surový bajt ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream opravil vadu u zdroje: sloučený `e0c59b69a` způsobuje, že `agstrcanon`
(`lib/cgraph/write.c`) vždy vrací buffer volajícího, a u 16.1.3 tento commit nahradil původní
záplatu `output.c`.

## Čekající porty z 16.1.1 {#pending-16-1-1-ports}

Orákulum se přesunulo z graphviz 16.1.0 na 16.1.1
([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)).
Každá níže uvedená změna upstreamu odsouvá některá id od portace, která v těchto místech stále
sleduje 16.1.0, dokud změnu nenaportujeme. Počty pocházejí z klasifikace nového základu
(`plans/graphviz-16-1-1-rebaseline/classification/`), která u každé změny verdiktu mezi oběma
orákuly dohledala příčinu. Nejde o akceptované odchylky: každá je otevřenou prací v příslušném
issue.

| issue | změna upstreamu | id, která se při 16.1.1 posunula | moduly |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` přeskakuje rank, jehož příchozí ploché hrany jsou omezené | 34 id průzkumu conformant → diverged (23) nebo structural-match (11), mezi nimi `2368` a `2592`; `2854_1` a `2855` už nativně nevisí a jsou nyní conformant. Golden soubory: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` a 10 `pt-issue-*` fixtur (`test/golden/known-failing.json`) | `dot`; těchto 34 id také opouští každý průchod modulů, který bere conformant id průzkumu |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutace ortho segmentů z libc `rand()` | 6: circo `1658` (nyní chyba orákula), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` zapisuje hrany za uzly těla, v pořadí vytvoření | 2: `1514`, `1581` | `-Tdot`, `-Txdot` výstup |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | selhat rozvržení, když je pomocná hrana příliš dlouhá | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` počítá označené nesousední hrany `other` pro rank abomination | 1: `2723` (nativní verze při 16.1.0 spadla; nyní skončí s kódem 1 a SVG, které portace zatím nevytváří) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | odmítnout cestu, jejíž boxy jsou všechny degenerované | 1: `2778` (stejný vzorec jako `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | nedokumentovaný atribut `compact` je odstraněn | žádné id korpusu; golden soubory `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | zbytek behaviorálních změn 16.1.1 | žádné v korpusu ani v golden souborech | — |

Vstupy, které se každé změny dotýkají, sleduje
[#148](https://github.com/knowvah/dot-engine/issues/148).

**Stav u graphviz 16.1.2:** každé issue v této tabulce je uzavřeno a jeho změna naportována.
Tabulka zůstává jako historie. 34 id z #158, 4 z #160, `2783` (#164) a 14 vstupů, které přidala
16.1.1, je na `dot` opět conformant a zpět ve všech průchodech.

## Porty z 16.1.2 {#pending-16-1-2-ports}

Orákulum se přesunulo z graphviz 16.1.1 na 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Klasifikace nového základu (`plans/graphviz-16-1-2-rebaseline/classification/`) vystopovala
příčinu každého výsledku, který se změnil. Výsledek v korpusu mění jen dvě změny upstreamu:
přeskočení vykreslení, popsané v další části, a změna `mapc`. Ani jedna není akceptovaná
odchylka. Změna `mapc` je portována ([#303](https://github.com/knowvah/dot-engine/issues/303)):
`mapc` nyní hledá název koncového bodu hrany v mapě clusterů a cluster zachová, když platí
`is_a_cluster`, takže z koncového bodu, který jmenuje cluster s `cluster=true` nebo cluster s
jinou velikostí písmen, se stane hrana clusteru, stejně jako v nativní verzi. Její jediné id
korpusu, fdp `2717` (nativní verze u 16.1.1 spadla a u 16.1.2 vykresluje), mělo navíc uzel
`domestic_cats`; nyní se na svg, xdot, `-Tdot`, `plain` a `json` rovná většinovému rozvržení
nativní verze a imagemap již conformant byla. Nativní `2717` je nedeterministické: z 20 pokusů
na formát dává jedno ze dvou rozvržení, většinové ve 13 (`plain`) až 18 (`json`) z nich
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Přeskočení vykreslení portováno není
([#299](https://github.com/knowvah/dot-engine/issues/299)): portace zachovává chování libgvc a
po chybě rozvržení vykresluje. Jeho 26 id průzkumu `dot` a 5 id modulů jsou chyby orákula a
jeho 3 golden soubory si ponechávají referenci z 16.1.1; viz [přeskočení vykreslení u
16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 přidává sedm vstupů. [#298](https://github.com/knowvah/dot-engine/issues/298)
jich šest připustil do korpusu: `2745`, `2762`, `2762_1`, `2764`, `2764_1` a `2870_3`. `2762`,
`2762_1`, `2764` a `2764_1` jsou conformant na svg, xdot, `-Tdot`, `plain`, `json` i imagemap;
`2745` bylo přeskočením vykreslení, dokud záplatované orákulum nepřevzalo graphviz!5211
([U3](#u3)). `2764` a `2764_1` jsou upstreamové vstupy pro záložní postup `conc_slope`, když
uzel nemá vstupní nebo výstupní hrany, který portoval
[#301](https://github.com/knowvah/dot-engine/issues/301): na těchto dvou vstupech pak portace
omezila koncový sklon jedné hrany stejně jako 16.1.2 a kresba byla stejná, protože část trasy,
kterou tento sklon tvaruje, leží uvnitř hlavového uzlu. Na 21 vstupech korpusu s
`concentrate=true` (126 řádků id a formátu na `dot`), včetně jejich vlastních, se tehdy žádný
výstup nezměnil. Od graphviz!5212 ([U4](#u4)) se opakovaná hrana, která se k záložnímu postupu
dostávala, nevede, takže se k němu už žádný z obou vstupů nedostane.
`2870_3` vyhazovalo v portaci chybu, dokud
[#300](https://github.com/knowvah/dot-engine/issues/300) nenaportoval změnu, která je opravila
nativně (`flat_edges` v prohledávání `other` přeskakuje smyčky, takže popisovaná smyčka na
ranku 0 již nepřidá prázdný rank); nyní je conformant na stejných šesti formátech. Sedmé,
`2760`, bylo v karanténě jako `oracle-crash`: nativní 16.1.2 na něm spadne s chybou segmentace
a upstream označuje jeho test jako očekávané selhání. Záplatované orákulum 16.1.3 je vykreslí
([U2](#u2)) a portace se mu od [#376](https://github.com/knowvah/dot-engine/issues/376) rovná
na stejných šesti formátech, takže je [#357](https://github.com/knowvah/dot-engine/issues/357)
připustil. Nezáplatovaná 16.1.3 na něm stále spadne s chybou segmentace.

[#298](https://github.com/knowvah/dot-engine/issues/298) připustil také šest vstupů, které byly
v karanténě jako `oracle-crash`, ale orákulum na nich nespadne: `2746`, `2761`, `2761_1` a tři
soubory mimo `tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` a
`tree-graphs-directed-structs`. Nativní 16.1.2 na každém skončí s kódem 1 a chybou rozvržení,
takže všech šest bylo přeskočením vykreslení; `2761` a `2761_1` se vykreslují od chvíle, kdy
orákulum obsahuje [U2](#u2), a tři id `tree-*` od chvíle, kdy obsahuje [U12](#u12).

**Stav u graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298),
[#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
a [#314](https://github.com/knowvah/dot-engine/issues/314) jsou uzavřeny a portovány a
[#299](https://github.com/knowvah/dot-engine/issues/299) je uzavřeno jako neportované
(přeskočení vykreslení, další sekce).

## Porty z 16.1.3 {#pending-16-1-3-ports}

Orákulum přešlo z graphviz 16.1.2 na 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Klasifikace nového základu (`plans/graphviz-16-1-3-rebaseline/classification/`) vysledovala
každý změněný výsledek k příčině: změně v 16.1.3, commitu portace na main, zastaralému registru
nebo nativní variabilitě. Dvě změny upstreamu posouvají výsledek korpusu. Žádná není
akceptovaná odchylka; každá je otevřená práce v příslušném issue, sledovaná z
[#363](https://github.com/knowvah/dot-engine/issues/363), pokud její řádek neříká, že je
portována.

| issue | změna upstreamu | id, která se u 16.1.3 posunula | moduly |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` a `init_job_pagination` saturují (`f9c0849b3`, `9602a6669`) | 2: `2783` a `2784`, conformant → structural-match v průzkumu `dot`. Obě opustily všechny průchody (56 řádků). Portováno: obě se na `dot` opět rovnají nativní verzi a tabulky se změní při příštím průzkumu | `dot`; každý průchod modulu je ztrácí |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` a `genPorts` u fdp řadí uzly podle `ND_id` (`eb0eda57c`, upstream 2879) | 10 řádků u 7 id, všechny při 16.1.2 nedeterministické u orákula a nyní deterministické. `1652`, `2108`, `2371` a `2475_2` procházejí; `2475_1` se rozchází driftem řešiče; u `json` je `share-b124` conformant a `tree-doc-infosrc-plugins` akceptován. Portace už řadí podle vytvoření, jako 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturace vah v `basic_merge` (#359: portováno spolu se zbytkem `basic_merge` a `merge_oneway`. Graf, jehož sloučené váhy překročily INT_MAX, vyhazoval chybu a nyní se kreslí. Ostatní součty vah od [#403](https://github.com/knowvah/dot-engine/issues/403) přetékají stejně jako v nativní verzi: `merge_chain`, faktor `group` a `merge` v newrank. Součet, který přeteče na zápornou váhu, vyhodí chybu o 32bitovém limitu, kde nativní verze spadne nebo skončí s kódem 1; viz [#397](https://github.com/knowvah/dot-engine/issues/397)); textové operace `_background`; `parseString` s escapovanými zpětnými lomítky (#361: parsování je portováno spolu s [#330](https://github.com/knowvah/dot-engine/issues/330); textové operace, které do `_background` dodává, se nekreslí až do #360); `pack` čte `sortv` jako bezznaménkové (#365: portováno. Záporné `sortv` nyní přeteče a zařadí svou komponentu jako poslední, jako v nativní verzi; portace je dříve četla jako 0 a řadila ji jako první. Čtení se řídí libc v macOS, která čte nejvýše 512 znaků čísla, kdežto glibc ne, takže orákulum sestavené na Linuxu čte delší `sortv` jinak. Komponenty dot dostávají `sortv` jen z uživatelského podgrafu `_cc_<n>`, který portace zatím nepoužívá znovu, [#349](https://github.com/knowvah/dot-engine/issues/349)) | žádné v průchodech korpusu ani v golden souborech | `dot`; xdot; xdot; `pack` |

### Vstupy z 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 přidává sedm vstupů: `2750`, `2753`, `2754`, `2879`, `2880`, `xdot_span` a
`xdot_slash_span`. Byly v karanténě jako `pending-input`, dokud je
[#357](https://github.com/knowvah/dot-engine/issues/357) nepřipustil spolu s `2760` (předchozí
sekce).

- **Conformant na `dot`:** šest z nich a `2760` se rovnají nativní záplatované 16.1.3 na svg,
  xdot, `-Tdot`, `plain`, `json` i imagemap.
  - `2753` a `2754` jsou dvakrát tentýž vstup: `flat_edges` s `nslimit1=0`.
  - `2880` používá `splines=ortho`.
  - `xdot_span` a `xdot_slash_span` nekreslí na žádné straně žádnou operaci `T`. Druhý krok
upstreamu pro `xdot_slash_span` (`neato -n1`) čeká na
[#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` na `dot`:** nativní verze skončí s kódem 1 bez výstupu. Ukončení pochází z knihovny,
  nikoli z přeskočení vykreslení v příkazu `dot` (další sekce): `lib/common/ns.c:x_cutval`
  ohlásí `Error: overflow when computing edge weight sum` a skončí. Portace vypíše stejný řádek
  a vyhodí `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Jeho řádek v průzkumu
  proto hlásí `oracle-error`.
- **Ostatní moduly:** na sedmi ostatních modulech se všech osm id rovná nativní verzi na
  stejných šesti formátech, s těmito výjimkami:

| id | modul | rozdíl | příčina | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | trojúhelník je nakreslen v jiné orientaci | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` v `spring_electrical_embedding` zaokrouhlí téměř remízu jinak v libm v macOS a v `pow` portace; `pcp_rotate` tento drift změní v otočení | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | polohy se rozcházejí nejvýše o 0.037 pt | A1, stejná téměř remíza v `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Těchto osm id zatím nemá řádky v průzkumu ani v průchodech. Do průzkumu a průchodů vstoupí při
příštím úplném běhu správce. Klasifikace je v
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Přeskočení vykreslení u 16.1.2 (neportováno, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 přeskočení ponechává; počty v této sekci platí pro 16.1.3.

Od graphviz 16.1.2 příkaz `dot` nevykresluje, když rozvržení ohlásilo chybu (commit upstreamu
`19b33b581`, `cmd/dot/dot.c:main`): skončí s kódem 1 a nezapíše nic. Graphviz 16.1.1 také
skončil s kódem 1, ale zapsal napůl rozvržený dokument. Portace tyto vstupy stále vykresluje,
jako to dělala 16.1.1.

Správce k [#299](https://github.com/knowvah/dot-engine/issues/299) rozhodl: neportovat. Při
chybě rozvržení (`agerr` na úrovni chyby) nativní `dot` 16.1.2 nezapíše nic a skončí s kódem 1.
Portace kresbu vykreslí a chybu ohlásí přes `console.error`, nebo obslužné funkci nastavené
pomocí `agseterrf`, jako to dělá `gvLayout` z libgvc následované `gvRender`. Kresba vykreslená
po ohlášené chybě pochází z rozvržení, které selhalo v půlce, takže může být neúplná.

Program, který chce přeskočení jako v `dot`, si je může sestavit z hlášení chyb: nainstalujte
obslužnou funkci pomocí `agseterrf`, vykreslete, obnovte předchozí obslužnou funkci (volání ji
vrací) a kresbu zahoďte, když obslužná funkce dostala část `"Error"`. Každá zpráva přichází
obslužné funkci po částech: úroveň (`"Error"` nebo `"Warning"`), pak `": "`, pak text. Obslužná
funkce platí pro celý proces, ne pro jedno vykreslení, a nahrazuje konzoli: bez obslužné funkce
jdou chyby do `console.error` a varování do `console.warn`.

- Změna upstreamu je v příkazu, nikoli v knihovně. V `cmd/dot/dot.c:main` (řádky 70-77 u
  16.1.2) smyčka přes vstupní grafy po `gvLayoutJobs` volá `agreseterrors()` a `gvRenderJobs`
  volá jen tehdy, když vrátí 0. Větev `-P` (`gvPluginsGraph`, řádky 61-63) stále rozvrhuje a
  vykresluje bez této kontroly.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) vrací nejvyšší úroveň chyby, kterou `agerr`
zaznamenal od posledního vynulování, a vynuluje ji, takže varování vykreslení nepřeskočí a
chyba ano.
- Žádná knihovní funkce `agreseterrors` nevolá. U 16.1.2 ji volají `dot` (`cmd/dot/dot.c:71` a
  `:75`) a Qt GUI `gvedit` (`cmd/gvedit/csettings.cpp:405`), dva programy.
- Program, který linkuje libgvc a volá `gvLayout` a pak `gvRender`, tedy po chybě rozvržení
  kresbu stále dostane. Portace je knihovna a dělá to, co libgvc.

Sondou je `digraph { ordering=bogus; a -> b }` (`plans/issue-299-render-skip-docs/harness/`):

| sestavení | návratový kód | výstup | hlášení chyby |
|---|---|---|---|
| nativní záplatovaný `dot` 16.1.2, `-Tsvg` | 1 | 0 bajtů | stderr `Error: ordering 'bogus' not recognized.` |
| nativní záplatovaný `dot` 16.1.1, `-Tsvg` | 1 | 1306 bajtů | stejný řádek |
| portace, `renderSvg(src, 'dot')` | n/a | 1294 bajtů, 2 uzly | `console.error`: `Error: ordering 'bogus' not recognized.` |
| portace s obslužnou funkcí nastavenou pomocí `agseterrf` | n/a | kresba | obslužná funkce dostane `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Bez nativního dokumentu není co porovnávat, takže každý řádek níže je chyba orákula, nikoli
rozdíl ani akceptovaná odchylka. Ne každý řádek `oracle-error` je přeskočením vykreslení:
ukončení nativní verze u `2750` pochází z knihovny ([vstupy z 16.1.3](#inputs-16-1-3)), takže v
této tabulce není.

**Průzkum `dot`, 26 id**, podle první chyby, kterou rozvržení ohlásí. 25 jich bylo v průzkumu u
16.1.1 (všechna conformant kromě `2781` a `2781_1`, která byla structural-match). Zbývající 1
připustil [#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Opětovný průzkum u
16.1.3 je zaznamenává jako chybu orákula.

| první chyba | id |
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

Další čtyři id, `1581`, `2761`, `2761_1` a `2825`, byla v tabulce (`install_in_rank` a
`rebuild_vlists: lead is null for rank 1`), dokud záplatované orákulum nepřevzalo graphviz!5195
([U2](#u2)). Nativní verze nyní vykreslí všechna čtyři a portace se jí od
[#376](https://github.com/knowvah/dot-engine/issues/376) rovná. Jejich řádky v průzkumu
zůstávají do příštího úplného průzkumu chybami orákula. Na `2761` a `2761_1` portace dříve
vyhazovala chybu, protože rozvržení sbalené komponenty ignoruje neúspěšný krok minimalizace
křížení ([#235](https://github.com/knowvah/dot-engine/issues/235)). Tato mezera v kódu stále
zůstává, ale žádný známý vstup se k ní už nedostane.

Další dvě id, `1328` a `2745`, byla v řádku `trouble in init_rank`, dokud záplatované orákulum
nepřevzalo graphviz!5211 ([U3](#u3)). Nativní verze nyní vykreslí obě, s varováním, a portace
se jí od [#377](https://github.com/knowvah/dot-engine/issues/377) rovná. Jejich řádky v
průzkumu zůstávají do příštího úplného průzkumu chybami orákula.

Další čtyři id, `graphs-structs`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` a
`tree-graphs-directed-structs`, byla v řádku `Pshortestpath failed`, dokud záplatované orákulum
nepřevzalo graphviz!5265 ([U12](#u12)). Nativní verze nyní vede jejich hranu s portem záznamu a
portace se jí od [#450](https://github.com/knowvah/dot-engine/issues/450) rovná. Jejich řádky v
průzkumu zůstávají do příštího úplného průzkumu chybami orákula. `1332` a `2470` stále
selhávají, na obou stranách: nejdříve přijde `triangulation failed` a trojúhelníky vytvořené do
té chvíle jsou od koncového bodu vzdáleny 9.8 a 450 pt.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Od [#302](https://github.com/knowvah/dot-engine/issues/302) portace u `2746` hlásí
`in routesplines, Proutespline failed` a `lost 00 1 edge` stejně jako nativní verze a stále
zapíše dokument tam, kde nativní verze nezapíše nic (přeskočení vykreslení, neportováno,
[#299](https://github.com/knowvah/dot-engine/issues/299)); testem je
`src/layout/dot/proutespline-fail-2746.test.ts`.

Dalších pět id, `1879`, `2619`, `2821_0`, `2821_1` a `2821_2`, bylo do
[#314](https://github.com/knowvah/dot-engine/issues/314) uvedeno v řádku s obrázkem: harness
spouštěl nativní verzi z kořene repozitáře, kde se obrázky uvedené v jejich vstupech nenajdou.
Nativní verze se nyní spouští z kořene korpusu, jako to dělá testovací sada upstreamu, a
workery portace určují velikost obrázků stejně jako nativní verze
(`test/corpus/corpus-image-sizer.ts`). Opětovný průzkum u 16.1.3 shledal všech pět conformant a
vrátila se do všech průchodů.

**Každý další průchod.** Průchody `-Tdot`, xdot, `json`, imagemap a `plain` i všech sedm
průchodů modulů berou svá id z množiny conformant průzkumu. Z 29 zkoumaných id, která se u
16.1.2 přestala vykreslovat (25 výše a `1328`, `1581`, `2825` a `graphs-structs`, která se
vykreslují znovu), jich v této množině bylo 16, takže těchto 16 se už neprochází na žádném
modulu ani ve formátu: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`,
`2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` a `graphs-structs`. Jejich
akceptované záznamy v registrech jednotlivých modulů jsou vyřazeny. Většina z nich se nativně
na ostatních modulech stále vykreslí (89 ze 112 dvojic id a modulu), takže moduly ztrácejí
pokrytí, které by mohly udržet.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are
re-derived. -->
`1879` a `2619` byly do #314 také mimo průchody a vrátily se do nich při opětovném běhu u
16.1.3; `1328`, `1581`, `2825` a `graphs-structs` se do nich vrátí při příštím úplném průzkumu.

**Na samotném modulu, 5 id** (řádky xdot, `json`, imagemap a `plain`, všechny u 16.1.1 prošly):

| modul | id | chyba |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (portace toto hlášení zatím nevypisuje, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Registry chyb orákula těchto pět označují `native-crash`, protože klasifikátor nemá jinou třídu
pro „každý pokus selhal“; nativní verze skončí s kódem 1 bez výstupu a nespadne.

**Golden soubory, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` a `pt-issue-31-zuduxu` si
ponechávají referenci z graphviz 16.1.1, protože 16.1.2 a 16.1.3 žádnou nezapíšou
(`test/golden/inputs/PROVENANCE.md`).


## Sledovaný dlouhý chvost (atributy `dot` a okrajové případy) {#tracked-long-tail-dot-attribute-edge-case}

Při **výchozím nastavení** se modul `dot` shoduje s binárkou C v těsné deterministické
toleranci na korpusu golden testů (verdikt `conformant`; viz poznámka na
začátku). Zbývající rozdíly tvoří **dlouhý chvost atributů a
okrajových případů** — historicky nejtěžší část každé portace Graphviz. Na rozdíl od
akceptovaných odchylek výše budou tyto rozdíly *uzavřeny*; sledují se živě, s
počty, v
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategorie | V čem se liší |
|---|---|
| **path-structure** | Vedení splines hran v určitých konfiguracích (např. některé případy plochých hran a hustých koridorů). |
| **element-count** | Funkce, která v některých grafech vydává více/méně elementů SVG než C. |
| **color-stroke** | Rozdíly v emisi tahu/výplně u konkrétních atributů stylu. |
| **parser-gap** | Malý počet vstupů DOT, které parser zatím plně nepřijímá. |

Pokud váš graf používá jen běžné atributy a modul `dot`, jste téměř jistě na cestě
shody v rámci deterministické tolerance. Pokud rozvržení vypadá špatně, zkontrolujte `PARITY-dot.md` pro
danou třídu vstupu — pravděpodobně jde o sledovanou položku s misí opravy ukotvenou na
orákulu, nikoli o neznámou.

> **Poznámka k případům řízeným popisky.** Třída měření textu (A2) je uzavřena —
> žádný graf `dot` pod ní již není akceptován. Graf, který dnes sedí na
> structural-match, je sledovaná mezera, nikoli odchylka v metrice písma.

### Hroty šipek protilehlých hran u `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Když `concentrate=true` sloučí antiparalelní dvojici (`A->B; B->A`) do jedné
přeživší hrany, musí tato hrana kreslit hrot šipky na **obou** koncích. To je nyní
portováno (větev `conc_opp_flag` v `arrow_flags`; viz
`src/common/splines-clip.ts:arrowFlags`), takže `graphs-b135`, `167` a `2087`
se shodují (chybějící hrot šipky jako divergence `element-count` i její vedlejší
efekt neořezaného splinu v `@d` jsou pryč).

Některé grafy s concentrate **si ponechávají samostatný, již dříve existující zbytek**, který
oprava hrotu šipky **neřeší** — jde o rozdíl pozice **x-ové souřadnice** uzlu
(x-network-simplex / kompasový port), nikoli o vadu hrotu šipky:

- **`graphs-b15`, `graphs-b69`** — velké grafy „výtahového“ typu se záznamy/clustery.
  Concentrate se aktivuje a slučuje správně; zbytkem je rozdíl x uzlů ~1pt,
  který se zesiluje do rozdílu `element-count`/splinu `@d`. Samotná emise hrotu
  šipky je nyní správná (b69 získává své chybějící polygony hrotů šipek). Viz
  poznámku agenta `b69-concentrate-undermerge` pro původní příčinu v x-ové souřadnici.
- **`1453`** — stále se rozchází z příčiny `element-count` na nejvyšší úrovni, která
  nesouvisí s hrotem šipky conc_opp_flag.
- **`2825`** — v době této opravy hrotu šipky se rozcházel z příčiny `element-count` na nejvyšší úrovni,
  nesouvisející s conc_opp_flag (nespouští se tam žádné sloučení
  protilehlých dvojic); od té doby uzavřeno misí fix-2825-rebuild-vlists,
  viz A4 výše. Od #376 se rozvrhne bez chyby.

Jde o sledované položky x-ové souřadnice / struktury, **nikoli** o chyby hrotů šipek.

### Mezery ve věrnosti rozvržení z mise věrnosti 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Mise věrnosti 2.0 způsobila, že neportované hodnoty atributů nahlas selhávají (viz
tabulka `UNSUPPORTED_FEATURE` v
[Chyby a výjimky](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Zanechala následující, zaznamenané v `plans/v2-fidelity/decision-journal.md`.

**Hlasité.** Pouze `label_scheme=1` a `3` v sfdp s `overlap=prism` nebo `false`, na nichž
nativní verze padá ([níže](#native-crashes-port-gaps)).

**Známé mezery, stále tiché.** Portace tyto případy vykresluje bez chyby a
liší se od nativního Graphviz. Nalezeno misí `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); nejde o akceptované odchylky.

- **Varování „Unrecognized overlap value“ z `getAdjustMode` se nevydává.**
- **Otočené vrcholy polygonů se mohou od nativních lišit v posledních bitech
  (neredukovatelné: hostitelská matematická knihovna).** `poly_init` orientuje každý vrchol
  pomocí `atan2`, `hypot`, `sin` a `cos`. Při bitově identických vstupech vrací macOS libm a
  V8 odlišné poslední bity (např. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` u dalšího vrcholu:
  libm `…fffd`, V8 `…fffe`), takže obdélník s `orientation=20` dostane y vrcholu
  `-18` v portaci a `-17.999999999999996` nativně. Samotný nativní Graphviz
  se mění podle libm platformy a prohlížeč jej nemůže volat. Vlastní
  aritmetika portace odpovídá C (pořadí `RADIANS` pevně dané; 776 z 1664 vzorkovaných souřadnic
  vrcholů je bitově identických, ostatní se liší pouze kvůli libm). Důsledek:
  verdikty `polyOverlap` při přesném dotyku se mohou překlopit; s nativními vrcholy se
  každý verdikt shoduje.
- **sfdp se může na macOS od nativního lišit (neredukovatelné: hostitelský libm `pow`).**
  Diagnostikováno instrumentovaným nativním sfdp: pozice zůstávají bitově identické,
  dokud jeden člen odpudivé síly, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, takže `pow(x, 2)`), nevrátí z macOS libm o 1 ulp méně než `x*x`
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, správně zaokrouhleno
  `…396`; na macOS `pow(v, 2) != v*v` pro 20 z 16201 vzorkovaných `v`). To mění
  `Fnorm` iterace v posledním bitu; adaptivní chlazení sfdp jej zesílí
  do odlišného (často zrcadleného) rozvržení. `armPow` v portaci je optimalizovaný
  `pow` z optimized-routines od ARM (glibc ≥ 2.28), tedy to, co počítá Graphviz na Linuxu;
  odlišné je orákulum na macOS. Vyloučeno: nasazení generátoru (explicitní hodnoty `start=`
  se shodují), `pcp_rotate` (stejný vstup dává stejný výstup), pozice a
  přitažlivý člen (bitově identické). Příklad: osamělý trojúhelník `a--b; a--c; b--c`
  při výchozím nasazení.
- **fdp se může od nativního lišit přes hostitelský libm `cos`/`sin`.** fdp
  sleduje Graphviz po verzi 15.0.0 (odpuzování podle vzdálenosti hypot,
  `Mlimit`), přičemž `hypot` hostitelského libm je reprodukován bit po bitu
  (`src/common/libm-hypot.ts`, 0 neshod na 400k vzorcích). `atan2` v místech
  portů clusterů (`layout.c:getEdgeList`, `tlayout.c:initPositions`) se počítá
  správně zaokrouhleně (`src/common/libm-atan2.ts`, 0 chyb na 100k vzorcích),
  což odpovídá libm v macOS kromě vzácných vstupů, na nichž macOS nezaokrouhluje
  správně (asi 0,4 % náhodných vstupů; `windows-KW91` a `share-b106` na jeden
  narazí). `conc_slope` v dot (`splines.c`, při `concentrate=true`; v portu
  `concSlope`) volá od [#370](https://github.com/knowvah/dot-engine/issues/370)
  stejný model pro svá čtyři volání `atan2`; všechna ostatní volání `atan2`
  používají `Math.atan2`. `cos`/`sin` při umísťování portů (`T_Wd * cos(alpha)`)
  se nemodelují
  (rozhodnutí k #209) a rozdíl 1 ulp mezi libm v macOS a `Math.cos`/`Math.sin`
  ve V8 tam stále posouvá rozvržení: v macOS je `cos(-2.3840764867756761)` 1 ulp
  od hodnoty V8 a silová smyčka fdp to zesílí asi na 3 palce. Golden vstup
  `parallel-cluster-ldbxtried` a řádky korpusu `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` a
  `tree-doc-dotguide-compound` (jeden `bb` clusteru posunutý o 1.6e-14) se liší
  jen z tohoto důvodu: s dosazenými hodnotami z macOS se rovnají nativnímu
  (graphviz 16.1.3).
- **Pořadí shod ve VPSC podle pořadí vzniku, ne podle adresy na haldě.** Nativní `IncVPSC::splitBlocks` prochází `std::set<Block*>` seřazenou podle adresy na haldě a zároveň do ní vkládá, a `CmpNodePos` rozhoduje shody pozic podle adresy, takže nativní výstup pro `overlap=vpsc|ipsep` a vázaný `mode=ipsep` se při shodě pozic mezi spuštěními liší (jeden případ dal 21 různých výsledků ve 300 spuštěních). Portace řadí shody podle pořadí vzniku a vždy navštíví nové bloky, takže její výstup je deterministický. Pořadí shod u událostí zametací přímky se řídí libc++: portace obsahuje portaci jeho `std::sort`, takže pořadí shod odpovídá nativnímu. Shoduje se s vzorkovaným nativním během u zkoumaných případů shod. Případ se 40 uzly (`dir1 n40`), který se dříve neshodoval s žádným z 29 vzorkovaných nativních výsledků, je vysvětlen: ve 332 nativních během dala `libvpsc.a` orákula 17 různých výstupů, zatímco nativní kopie řadící pouze `Blocks` podle pořadí vzniku dala 1 výstup ve 332 během a portace se mu rovná bit po bitu. Pořadí adres bloků je celým rozdílem v tomto případě; tvrzení je změřeno pouze na `dir1 n40` (následná položka 110).

### `dim`, `dimen` a `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato a sfdp rozvrhují ve `dim` rozměrech v každém režimu, omezených na `MAXDIM` (10) z C. Samotné `dim=3` rozvrhne ve 3-D, ale vypíše 2 souřadnice; samotné `dimen=3` nastaví `dim` na 3 a vypíše 3; `dim=11 dimen=11` vypíše 10. Souřadnice z je dostupná jen přes atributy `pos` a `z`; `getLayout` je beze změny. fdp, circo, twopi, osage a patchwork zůstávají 2-D, jak to vynucuje C. `mode=hier` nad 2-D startuje z rozvržení o (`dim`-1) rozměrech přes `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), které je portováno; graf s `mode=hier` bez orientované hrany nebo bez hierarchie se nyní vykreslí místo vyvolání chyby. `mode=major start=self` stále vyvolá chybu. Větev rendereru `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) není portována: vyžaduje zařízení, které kreslí z, a žádné zde to nedělá.

### Nativní pády a variace podle adres haldy (část 10) {#native-crashes-and-heap-address-variation-part-10}

Každá položka říká, co dělá nativ a co dělá port.

- **`mode=hier dim=3` s `len=0.001`.** Nativ umírá signálem: 3 z 8 běhů při 19 uzlech (SIGBUS) a 8 z 8 při 27 uzlech (SIGBUS, SIGSEGV, SIGTRAP). Zásobník je `mfm_alloc` pod `stress_majorization_kD_mkernel`, což ukazuje poškození haldy; přesné místo není prokázáno. Port vykreslí a tam, kde nativ přežije (19 uzlů, 5 z 8 běhů), je bajtově shodný.
- **Druhá rozvržení fdp na jednom grafu se v nativu mění podle adres haldy.** `deriveGraph` a `genPorts` porovnávají ukazatele uzlů (`lib/fdpgen/layout.c:466,501,637`). Při 12 nativních bězích každý spadá vykreslení 2 u `graphs-fdp` jako `plain` do 2 tříd (1 a 11 běhů) a `1581` jako `dot` do 2 tříd (8 a 4 běhy); port je bajtově shodný s jednoběhovou třídou `plain` a v rozmezí 5e-13 od čtyřběhové třídy `dot`. Nativ přeložený s těmito třemi porovnáními na `ND_id` se opakuje 8 z 8 a u `plain` je bajtově shodný s portem. Volba pouze portu: nativní `attach_attrs` končí `undoClusterEdges` (`lib/common/output.c:403-404`). Zapisovače `json` a `json0` v portu proxy před zápisem vrátí, jako to dělá C; zapisovače `dot` a `xdot` proxy `__0:` čtou, takže pro ně vrácení probíhá při dalším rozvržení, ne při vykreslení.
  Issue ve forku: https://gitlab.com/knowvah/graphviz/-/work_items/4 (větev `fix/fdp-pointer-compare`).
- **neato na podgrafu.** Nativ skončil s kódem 139 při rozvržení obou podgrafů jednoho testovaného grafu, běžného podgrafu i clusteru. Port vrátí výstup.
- **`sep` nebo `esep` bez čísla.** Pro prázdnou hodnotu, mezery nebo samotné `+` vrací
  `sscanf` EOF, což `parseFactor` (`lib/neatogen/adjust.c:1019`) považuje za úspěch:
  nativní program pokračuje se dvěma neinicializovanými čísly. Portace z atributu žádný
  okraj nepřečte, takže platí výchozí okraj.

### Nativní pády a zatuhnutí v portech z 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` nebo `3` s `overlap=prism` nebo `false` (sfdp).** Nativní verze spadne při
  každém běhu: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) pro tato schémata ponechá
  `x00` null a `StressMajorizationSmoother_smooth` jej čte. Portace vyhodí
  `UNSUPPORTED_FEATURE`. Schémata `2` a `4` se vykreslují, ale sama nativní verze se na
  některých grafech mezi běhy měnila, když se naposledy měřilo, s GTS ([U13](#u13)).
- **`splines=compound` s hranou, která začíná uvnitř jiného uzlu (fdp).** Nativní verze nikdy
  neskončí: `Pobspath` (`lib/pathplan/cvt.c`) se vrací zpět z uzlu, který nemá předchůdce, a
  čte `dad[-1]`. Portace tuto chůzi ukončí a hranu nakreslí.
- **Váhy hran, jejichž hodnoty řezu přesahují 2147483647 (dot).** Nativní verze sčítá hodnoty
  řezu v `int` (`treeupdate`, `lib/common/ns.c`). Když takový součet přeteče, nativní verze se
  často zacyklí nebo spadne. Portace uchovává přesný součet a graf nakreslí. Tam, kde jej
  nakreslí i nativní verze, byly oba stejné
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` s popisky hran pod `neato -n2` nebo `-n3`.** Nativní verze čte text popisku, který
  už uvolnila, a spadne. Portace popisky zachová.

### Výsledky části 11

- **Dlouhé řetězce ve výstupu `xdot` a `dot` (uzavřeno).** Nativ zalomí řetězec v uvozovkách zpětným lomítkem na konci řádku po 128 sloupcích, nebo po `linelength` kořenového grafu, je-li 0 nebo alespoň 60 (`lib/cgraph/write.c:160-195,670-677`). Port nyní řetězce rodiny `_draw_` zalamuje stejně, bajtově shodně s nativem.
- **fdp `json` a `json0` s hranami ke clusterům (uzavřeno).** Nativní verze před zápisem json
  vrací proxy hran clusterů (`lib/common/output.c:403`); portace tiskla proxy `__0:` a nyní je
  nejprve vrací. Nativní fdp z 16.1.1 končilo na `2717` kódem 139 v každém formátu; 16.1.2 je
  vykreslí a od [#303](https://github.com/knowvah/dot-engine/issues/303) se `json` portace
  rovná většinovému rozvržení nativní verze (nativní `2717` se u 16.1.2 měnilo mezi dvěma;
  16.1.3 dává jen to jedno).
- **2-D `mode=sgd` (přijato, A1).** Port modeluje `hypot` z libm na macOS v `lib/neatogen/sgd.c:223` pomocí `src/common/libm-hypot.ts`. Rozvržení se od nativu stále liší v posledním bitu `exp` (`sgd.c:216`), nejvýše o 0,01 bodu na testovaném grafu. Model `exp` pro macOS se neplánuje (#133, PR 119). Když dva uzly členu splývají, je rozvržení NaN stejně jako u nativu ([#208](https://github.com/knowvah/dot-engine/issues/208); viz [A6b](#a6b-degenerate-nan-layout)).
- **Podgraf vykreslený před kořenem, u fdp a osage (uzavřeno).** Nativ tiskne uložené hodnoty atributů (pozdější vykreslení si ponechá `_draw_`, `_ldraw_` a `xdotversion` dřívějšího), tiskne `inf` a `nan` jako printf v C a testuje box splinu každé hrany vůči ořezu stránky (`edge_in_box`, `lib/common/emit.c:2692`). Port nyní dělá všechny tři a rovná se nativu, kromě jedné hodnoty bounding boxu clusteru při vlastním driftu fdp (1.6e-11 proti -3.3e-11). Nativní fdp samo kolísá podle adres na haldě (`lib/fdpgen/layout.c:466,501,637`), včetně prvního vykreslení `graphs-fdp`, takže srovnání používá nativ s těmito porovnáními odstraněnými. Vedlejším účinkem je, že `1581` jako svg získá dvě prázdné skupiny `<g id="edgeN">` pro popisené smyčky, jak je má nativ.

---

## Záměrně neportováno (necíle) {#intentionally-not-ported-non-goals}

Jde o záměrné hranice rozsahu, nikoli o chyby. Knihovna cílí na **SVG**
(plus textové mezilehlé formáty `json` / `xdot` / `dot` / `plain` / imagemap).

- **Jiné výstupní formáty.** Rastrové (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  a GUI/interaktivní backendy jsou mimo rozsah. Použijte výstup SVG a v případě
  potřeby rastru jej převeďte dále.
- **Stránkování `page=` pro SVG.** Nativní `dot` SVG také nestránkuje (zařízení
  SVG nenastavuje příznak stránkování), takže `page=` je na této cestě v obou
  implementacích bez účinku — zde uvedeno jen proto, že jde o častý zdroj
  nedorozumění.
- **`gvpr`** (skriptovací jazyk pro zpracování grafů) — mimo rozsah.
- **Pohodlné obaly pro C++** (`cgraph++`, `gvc++`) — nejprve se portuje API v C;
  případná vrstva pro pohodlí v idiomatickém TypeScriptu by byla
  samostatným balíčkem.
- **`fontnames=svg|ps` při měření textu v prohlížeči.** V prohlížeči
  canvasový měřič sestavuje své písmo ze seznamu rodin `fontnames=native`
  pro alias PostScriptu (`Times-Roman` → `Times, serif`), tedy stejné
  řezy, které emitor SVG vykresluje ve výchozím stavu. `TextMeasurer` nenese žádný
  kontext grafu, takže grafy nastavující `fontnames=svg` nebo `fontnames=ps` se měří
  podle nativního seznamu, zatímco SVG uvádí rodinu svg/ps. Váhy aliasů,
  které CSS nedefinuje (`book`, `demi`, `light`, `medium`, `roman`),
  se vydávají doslova jako v C; prohlížeče je ignorují a vykreslí normální
  váhu a měřič měří normální váhu, aby odpovídal. Výstup v Node
  tím dotčen není (canvasový měřič nikdy nepoužívá).
- **Vstup s více grafy a `NULL` pro prázdný vstup.** `parse` a `renderSvg` čtou jeden
  řetězec DOT tak, jak to dělá `agmemread` z cgraph. Po uzavírací závorce prvního grafu
  `endgraph` (`lib/cgraph/grammar.y`) volá `aglexeof` (`lib/cgraph/scan.l`), který vrátí
  zpět token konce souboru, takže se za touto závorkou už nic nelexuje: koncový text,
  neukončené řetězce či komentáře a další grafy se ignorují bez chyby i varování. CLI
  `dot` naproti tomu volá `agread` znovu a vykreslí každý graf v souboru, takže soubor
  se dvěma grafy tam dá dva dokumenty SVG a zde jeden (vykreslení portace odpovídá
  prvnímu dokumentu CLI u korpusových souborů s více grafy `1845`, `2835` a
  `graphs-multi`, které zůstávají v karanténě). Chcete-li vykreslit více grafů, rozdělte
  zdroj a zavolejte `renderSvg` jednou pro každý graf. Pro prázdný vstup nebo vstup jen
  s komentáři vrací `agmemread` hodnotu `NULL` a CLI nevypíše nic; `parse` místo toho
  vrací prázdný neorientovaný graf a `renderSvg` jej vykreslí, protože API vrací jeden
  `Graph` a jedno SVG na volání.
- **Přeskočení vykreslení po chybě rozvržení.** Od graphviz 16.1.2 příkaz `dot` nezapíše nic a
  skončí s kódem 1, když rozvržení ohlásí chybu. Žádná knihovní funkce to nedělá, takže portace
  vykresluje jako `gvLayout` a `gvRender` z libgvc a chybu ohlásí přes `console.error` nebo
  `agseterrf` ([přeskočení vykreslení u 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Mechanismy pouze nativní** nahrazené ekvivalenty bezpečnými pro prohlížeč: dynamické
  načítání pluginů (`dlopen`) je nahrazeno statickou registrací modulů/rendererů;
  čtení souborového systému (písma, obrázky, konfigurace) je nahrazeno funkcemi zpětného volání
  dodanými volajícím (např. `setImageSizer`). Chování je zachováno; mechanismus se liší.

- **Typ obrázku a varování `imagepath`.** Obrázek známý jen přes `setImageSizer` (bez bajtů z resolveru) nemá typ, a proto nevypisuje varování `No loadimage plugin`; nativní verze soubor vždy čte, a typ tedy vždy zná. `GV_FILE_PATH` a `SERVER_NAME` se nerespektují a hostitele se nikdy neptá na název `<dir>/<name>` z `imagepath`.

---

## Nahlášení odchylky {#reporting-a-divergence}

Pokud najdete výstup, který se liší od C a **není** akceptovanou odchylkou výše,
není v `PARITY-dot.md` a není necílem, jde o chybu, kterou stojí za to nahlásit — zdrojový
kód v C je specifikace a nevyjmenované odchylky se považují za vady, nikoli za
akceptované chování.
