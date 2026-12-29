---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tunnetut poikkeamat C Graphvizista {#known-divergences-from-c-graphviz}

@knowvah/dot-engine tavoittelee mahdollisimman tarkkaa uskollisuutta kanoniselle
C-toteutukselle. C-lähdekoodi on määrittely; luettelosta puuttuva ero
käsitellään virheenä, ei hyväksyttynä käyttäytymisenä.

> **Mitä ”vastaavuus” tarkoittaa tässä.** Korpuksen pariteettiarvio nimeltä
> `conformant` on **tiukka deterministinen toleranssi**, *ei* SVG:n
> kirjaimellista tavu tavulta -yhtäläisyyttä: numeeristen koordinaattien ja
> polkujen on täsmättävä **±0.01**:n sisällä, ja kaiken ei-numeerisen sisällön
> (tagit, värit, teksti) on oltava täsmälleen sama
> (`compareSvg(…, 'deterministic')`). Tässä dokumentissa ”vastaavuus” ja
> ”yhdenmukainen” viittaavat tähän toleranssiarvioon. Täydellinen määritelmä:
> [Yhdenmukaisuus](./conformance.md).

Kun tuloste *todella* eroaa, ero kuuluu täsmälleen yhteen neljästä luokasta:

1. **Hyväksytyt erot** — erot, jotka olemme tutkineet, ymmärtäneet juurisyyhyn
   asti ja **päättäneet tietoisesti olla tekemättä yhdenmukaisiksi**. Jokainen on
   rajattu, luonnehdittu ja perusteltu alla. Nämä eivät ole virheitä, eikä niitä
   ”korjata” ilman erityistä, erikseen rajattua syytä.
2. **Seurattu pitkä häntä** — tunnetut aukot, jotka *suljetaan*, kukin
   oraakkeliin sidotulla korjauksella. Ne ovat ajantasaisine lukuineen
   tiedostossa
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Ei-tavoitteet** — tarkoituksellisia soveltamisalan rajoja (muodot ja
   mekanismit, joita emme koskaan aikoneet toistaa).
4. **Mukana kuljetetut upstream-korjaukset (U-sarja)** — oraakkelin upstream-vika, jonka
   olemme korjanneet ja jättäneet graphvizin yhdistämispyyntönä. Oraakkelikäännös
   sisältää korjauksen paikkana, joten portti ja oraakkeli ovat yhtä mieltä. Katso
   [Mukana kuljetetut upstream-korjaukset](#u-series).

Ensisijaiset, jatkuvasti päivitettävät tietueet ovat
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(syötekohtainen pariteettikojelauta natiivia `dot`ia vastaan) ja
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(algoritmitason porttauksen tilaluettelo).

**Koneluettava** totuuden lähde sille, mitkä graafit on *hyväksytty* (luokka 1
alla), on
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Työkalut yhdistävät sen raportointihetkellä: `PARITY-dot.md` erottaa
**hyväksytyt erot** **seuratusta** työjonosta, ja sääntöportti ottaa sallittujen
luettelonsa siitä. Alla olevat proosaosiot selittävät jokaisen merkinnän (A1 on
voimassa; A2, A3, A6b ja A8 on suljettu ja säilytetty historiana; A10:llä ei ole ollut voimassa olevaa merkintää sen jälkeen, kun graphviz 16.1.3 poisti sen id:t läpikäynneistä). Kaksi CI-testiä
estää tätä luetteloa rapistumasta huomaamatta: `accepted-divergences.test.ts`
valvoo, että jokainen hyväksytty graafi yhä poikkeaa, ja
`registry-staleness.test.ts` epäonnistuu, kun moottorikohtaisen rekisterin
merkintä ei enää vastaa commitoidun läpikäynnin riviään.

---

## Hyväksytyt erot (emme tietoisesti tee niitä yhdenmukaisiksi) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Hyväksymme eron — sen sijaan että jahtaisimme tavupariteettia — vain, kun **kaikki**
seuraavat ehdot täyttyvät:

- Juurisyy on **siirrettävyysrajoite** (jotain, mitä JavaScript-/
  selainajoympäristö ei pysty toistamaan täsmälleen), ei loogista virhettä
  porttauksessa.
- Ero on **alle havaintokynnyksen** ja todistettavasti **rajattu**.
- Korjauksella olisi **suhteeton hinta ja vaikutusalue** hyötyyn nähden
  (tyypillisesti: se koskisi jaettua primitiiviä, jota satojen jo
  yhdenmukaisten graafien käsittely käyttää, ja riskinä olisivat regressiot
  murto-osapikselin hyödyn vuoksi).

Kun hyväksymme eron, luonnehdimme sen tässä, jotta käyttäjät eivät koskaan joudu
yllätetyiksi. Hyväksytyn eron koskemat graafit validoidaan **rakenteellisella /
toleranssi**-vaatimuksella tavuvaatimuksen sijaan.

### A1. Liukulukudeterminismi (voimaperusteiset moottorit) {#a1-floating-point-determinism-force-directed-engines}

**Koskee:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (iteratiiviset,
jousimallia käyttävät moottorit). `dot`-moottorin *asettelua* tämä
iteratiivisten mallien determinismi **ei** koske; erillinen, kapeasti rajattu
`dot`in entiset splinereititykseen liittyvät liukuluku-erot (A3, A8) on suljettu ja
säilytetty alla historiana.

> **Soveltamisala, historiallisesti mittaamaton varaus — nyt osittain mitattu.**
> **Pää-dot-moottorin SVG-kartoitus** (`test/corpus/survey.ts`) on yhä
> **vain dot**: natiivi oraakkeli ajetaan `GVBINDIR=/tmp/ghl1613-carried`-asetuksella, joka
> linkittää symbolisesti **vain** `core`- ja `dot_layout`-liitännäiset
> (`test/corpus/gen-headless-gvbindir.sh` käy läpi täsmälleen `core dot_layout`
> — yhtään `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`-asettelutiedostoliitännäistä
> ei ole), ja sekä oraakkeli että porttaus kutsutaan `dot`-moottorilla. Korpuksen
> tunnisteet kuten `*_neato` / `*_circo` / `root_twopi` ovat siis tuossa
> kartoituksessa *tiedostonimiä*, jotka on aseteltu `dot`illa, eivät niiden
> natiivilla moottorilla, ja A1 vastaa tässä **nollaa** graafia — ei siksi, että
> moottorit olisi todistettu yhdenmukaisiksi, vaan koska tuo kartoitus ei
> koskaan käytä niitä.
>
> **Mutta kaikilla kuudella A1-moottorilla on nyt oma natiivimoottorikartoituksensa**
> tiedostojen `test/corpus/engine-walk.ts` + `parity-report.ts` kautta
> (`GVBINDIR`-riippumaton — kukin käynnistää `dot -K <engine> -Txdot`in
> suoraan), kahdella eri tarkkuustasolla, jotka on dokumentoitu erikseen
> alla: `circo`/`twopi`/`osage` ajetaan samalla **±0.01:n deterministisellä**
> toleranssilla kuin dot-kartoitus ja tunnistekohtaisella juurisyyluokittelulla
> (”Moottoriraidan hyväksyntä” alla); `neato`/`fdp`/`sfdp` ajetaan
> väljemmällä **±0.5:n luonnehdinta**-toleranssilla, ja jokainen poikkeama
> selitetään tunnistekohtaisesti (”Iteratiivisten moottorien luonnehdinta” alla).
> Nykyiset moottorien väliset luvut:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Luonnehdinta.** Nämä moottorit suorittavat iteratiivisia numeerisia asetteluja,
joiden tulokset riippuvat liukulukupyöristyksestä — erityisesti
yhdistetystä kerto-yhteenlaskusta (FMA) ja funktiosta `Math.pow`, jotka voivat
poiketa JavaScript-moottorien ja suoritinarkkitehtuurien välillä. Porttaus
vastaa C:n operaatiojärjestystä, missä voi (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — esim. `sfdp` kiinnittyy noin kuuteen
merkitsevään numeroon natiivia oraakkelia vasten täsmäävällä PRNG:llä ja
`fma`:lla — mutta täsmällinen, identtiset koordinaatit tuottava toisto **ei ole
taattu alustojen välillä**. Topologia säilyy; mahdollinen poikkeama on
solmujen hienoissa koordinaateissa.

**Miksi hyväksytty.** Tämä on JS:ssä ajamisen kova rajoite, ei suunnitteluvalinta
— samaa perhettä kuin (sittemmin suljetut) A3:n/A8:n `hypot`-/FMA-herkkyydet. Ei ole keinoa taata
bittitarkasti identtisiä transsendentti-/FMA-tuloksia kaikissa kohdeajoympäristöissä,
joten tavuvaatimus olisi testaamaton eikä pelkästään kallis. **A1:n arviointi**
(pelkän varauksen esittämisen sijaan) vaati erillisen natiivimoottoripariteettiraidan —
rakennettu 2026-07-11 nimellä `test/corpus/engine-walk.ts` + `parity-report.ts`,
joka kartoittaa jokaisen syötteen sen omalla moottorilla `dot`in sijaan. Rehellinen
katto tälle työlle on **kaventaa** A1 muotoon ”ei aktiivista poikkeamaa
vertailualustalla”, ei koskaan poistaa alustojen välistä varausta; tähänastiset
tulokset (alla) pysyvät tuossa katossa: `circo`/`twopi`/`osage` ovat kukin
tuoneet esiin ja juurisyyanalysoineet kourallisen aitoja A1/A9-tapauksia, ja
`neato`/`fdp`/`sfdp` ovat nyt 100/98.6/69.4 %:ssa 0.5 pt:n sisällä natiivista
955 kohteen joukossa (graphviz 16.1.3), mikä tarkoittaa, että porttattu aritmetiikka
(`fma.ts`, `arm-pow.ts`, vastaava PRNG) pitää useimmilla graafeilla — ja
jokainen 955 kohteen joukon poikkeava tunniste on yksitellen selitetty injektiolla
(ratkaisijan ajelehtiminen vs. porttauksen vika) eikä jätetty luokittelemattomaksi
ajelehtimiseksi. Katso iteratiivisten
moottorien luonnehdinta alla.

**Moottoriraidan hyväksyntä: twopi-nuolten perhe.** <a id="a1-twopi-arrows-family"></a>
Yllä oleva lainauslohko kuvaa dot-moottorin SVG-kartoitusta, jossa A1 vastaa nollaa
graafia; erillinen `twopi` **xdot-moottoriraita** (`parity-twopi.json`, natiivi
`dot -K twopi -Txdot` -oraakkeli, `test/corpus/engine-walk.ts`) ajetaan
*natiivilla* moottorillaan ja tuo esiin konkreettisen, varmennetun A1-tapauksen
9 korpuksen tunnisteella:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
ja (lisätty 2026-07-28, uusi 905 kohteen joukossa) directed/-sisar
`tree-graphs-directed-oldarrows` — kukin poikkeaa yhdellä hallitsevalla kaarella
(`Z->I` tai `i->Z`; 12–64 piirto-operaatioeroa). Injektio-A/B (päätöspäiväkirja,
2026-07-10 -merkintä ”injection A/B verdicts:
twopi arrows family EXONERATED...”) osoitti mekanismin suoraan:
natiivin `spline_edges`in sisääntulo-`ND_pos`in tallennus ja injektointi
porttauksen `splineEdgesShifted`iin tuottaa **täysin yhdenmukaisen** tulosteen
tunnisteella `graphs-arrows` (`Z->I` muuttuu tavu tavulta identtiseksi oraakkelin
kanssa, sama 7/14 pisteen splini) — joten ero on 100-prosenttisesti
reititystä edeltävää solmusijaintien ajelehtimista `twopi`n PRISM-päällekkäisyyden
poistoratkaisijasta, ja porttauksen splinereititys/-emissio on vapautettu epäilystä.
Näkyvä oire 8 tunnisteesta 6:lla on bezier-pistemäärän
kääntyminen (`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`n sovitettu palamäärä
on herkkä sille, kummalle puolelle esteen rajaa ajelehtinut solmusijainti
osuu, joten PRISMin iteratiivisen ratkaisun jälkeinen alle ULP:n sijaintiero
kääntää sovitetun splinin segmenttimäärän (kaksi muuta tunnistetta,
`graphs-arrowsize`/`nshare-arrows_dot`, näyttävät saman ajelehtimisen pienempänä
pelkkänä sijaintierona ilman palamäärän kääntymistä). Hyväksytty moottoriraidan
tasolla tiedoston `test/corpus/accepted-divergences-engines.json` kautta, joka
yhdistetään `PARITY-twopi.md`:hen `parity-report.ts`:llä — sama yhdistäminen, jonka
`accepted.ts` tekee dot-raidan `PARITY-dot.md`:lle. Kaikki yhdeksän tunnistetta
saavat nyt twopin xdot-raidalla arvion `oracle-nondeterministic`, koska natiivi itse
vaihtelee niillä: katso alla oleva ratkaisua koskeva kappale.

`oldarrows`-juurisyyanalyysi (2026-07-28) paikansi perheen pistemääräoireen täsmällisen
kääntymiskohdan. Sen `i`–`Z`–`I`-viuhka on kollineaarinen renkaan halkaisijalla, ja
pathplanin `directVis`in `intersect()` estää näkölinjan, kun esteen
kärki on ”segmentillä” — jolloin `wind()`in 1e-4:n kollineaarisuustoleranssi
saa jopa 270 pt segmentistä etäällä olevan solmun lasketuksi kollineaariseksi, ja
`inBetween()` (joka olettaa kollineaarisuuden) rappeutuu testaamaan vain
**x-projektion**: kärki estää silloin ja vain silloin, kun sen x on tiukasti
kahden päätepisteen x-koordinaatin välisen ULP:n levyisen välin sisällä. Kumpi
kahdesta peilatusta säteittäisestä kaaresta taipuu, riippuu siis PRISMin
ratkaisun kolmen nimellisesti yhtä suuren x-arvon viimeisen ULP:n järjestyksestä
— C taivuttaa `Z->I`:n (solmun `i` akselikärki osuu sen välin sisään), porttaus
taivuttaa `i->Z`:n (solmun `I` kärki osuu omaan väliinsä). `directVis`in
toistaminen offline-tilassa kummankin puolen tallennetulla estejoukolla
toistaa kummankin puolen päätöksen täsmälleen, ja oraakkelin reititystä
edeltävän `ND_pos`in injektointi porttaukseen tuottaa 0 eroa
(`attribution-twopi.json`) — reititys ja emissio ovat tavutarkasti uskollisia.

**Natiivi toistaa nämä kaaret [U13](#u13):sta lähtien (2026-12-26).** Sitä ennen natiivi
piirsi kaaret `Z->I` ja `i->Z` ajosta toiseen kahdella tai kolmella tavalla, koska GTS
järjestää kaaret varausosoitteen mukaan ja twopin päällekkäisyyksien poisto tekee
kolmioinnin funktiolla `lib/neatogen/overlap.c:call_tri`. Siksi yhdeksän tunnistetta
saavat twopin xdot-raidalla arvion `oracle-nondeterministic`, niistä viisi tiedostossa
`test/corpus/oracle-nondeterministic.json` olevan kiinnityksen (*pin*) vuoksi
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nyt 40 ajoa 40:stä antaa
kullekin tunnisteelle yhden tulosteen. Portti piirtää kaaren `i->Z` kuten natiivi
#336:sta lähtien ja reitittää kaaren `Z->I` paikassa, jossa natiivi piirtää sen suorana:
10, 20 tai 36 piirto-operaatioeroa, kaikki tuolla kaarella. Natiivin reititystä
edeltävien sijaintien injektointi antaa 0 eroa kaikilla yhdeksällä
(`attribution-twopi.json`), joten yllä kuvattu mekanismi pätee yhä; vain eroava kaari ja
sitä taivuttava puoli ovat vaihtuneet. Kiinnitykset on poistettu, ja tiedoston
`accepted-divergences-engines.json` yhdeksän merkintää hyväksyvät rivit.

**Kiinnitykset.** Kiinnitysten luettelo on tyhjä. Kiinnitys merkitsee rivin, jonka
natiivituloste vaihtelee tavalla, jonka läpikäynnin kolme ylimääräistä ajoa usein jättävät
huomaamatta; tiedoston kommentti kertoo, miten sellainen mitataan. Läpikäynnin oma tieto
tällaisista ajoista säilytetään natiivikäännöskohtaisesti (`oracle-env.ts:oracleBuildSig`),
koska mukana kulkeva paikka voi lopettaa vaihtelun.

<a id="a1-fdp-b143-json"></a>Myös `graphs-b143` oli kiinnitetty fdp:n `json`-raidalla:
natiivi antoi kaksi eri joukkoa kaarten nimiöiden sijainteja. [U13](#u13):sta lähtien se
antaa yhden (40 ajoa 40:stä), ja portti vastaa sitä.

`1855` on saman reititystä edeltävän PRISM-FP-mekanismin säteittäinen/tähtimäinen
**peilivariantti** (hyväksytty 2026-07-11): sen 31 lehteä ovat täsmälleen
samalla ympyrällä, joten tähtiasettelu on peilisymmetrinen ja PRISMin
päällekkäisyyden poisto on symmetriaepästabiilissa tasapainossa; 1 ULP:n V8-vs-libm
`cos`/`sin`-ero 5 lehtikulmassa `circleLayout`in `setAbsolutePos`issa valitsee
vastakkaisen peilialtaan, ja koko säteittäinen asettelu päätyy oraakkelin
täsmälliseksi x-akselipeilikuvaksi (suurin solmusiirtymä 6.04 pt, bb säilyy).
Injektio-A/B osoitti molemmat suunnat: C:n täsmällisten `circleLayout`-sijaintien
syöttäminen porttauksen PRISMiin toistaa oraakkelin solmu solmulta (3e-14), ja
vain 5 ULP-poikkeavan lehtisijainnin palauttaminen kääntää koko asettelun takaisin
porttauksen peiliin. Täysi juurisyyanalyysi: `.agent-notes/twopi-radial-drift-rca.md` (päätöspäiväkirja
2026-07-11).

Sama tähti poikkesi myös `circo`-raidalla (hyväksytty 2026-10-16, 599
piirto-operaatioeroa, enintään 0.71pt) [U13](#u13):een asti, ja läpäisee sen jälkeen:
kolmiointi ei enää riipu varausosoitteista. Kirjaus seuraa. Portti jäljittelee clangin
FMA-kontraktiota ja evaluointijärjestystä tiedostossa `circpos.c`, joten 31
PRISMiin menevästä 32 sijainnista on bittitarkkoja. Viimeinen poikkeaa 1 ULP:n
verran, koska V8 ja Applen libm pyöristävät `cos`/`sin`-arvot eri tavoin
kolmessa lapsikulmassa funktiossa `positionChildren`. PRISMin
Delaunay-kolmiointi kääntää sitten yhden lähes samalla ympyrällä olevan
lävistäjän peiliakselilla. Injektion A/B: natiiveilla `cos`/`sin`-arvoilla
portti vastaa oraakkelia. V8:n arvoilla natiivi build tuottaa oraakkelin
asettelun 22 ajossa 30:stä ja portin asettelun lopuissa 8:ssa, koska GTS
järjestää särmänsä varausosoitteen mukaan.

**Iteratiivisten moottorien luonnehdinta: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Toisin kuin edellä olevat `circo`/`twopi`/`osage`-moottoriraidat, joilta vaaditaan ±0.01,
`neato`/`fdp`/`sfdp` verrataan ±0.5pt:n toleranssilla, ja jokainen niiden poikkeava tunniste
on selitetty, kuten alla kuvataan — `engine-walk.ts` kirjaa näille kolmelle
kentän `tolerance: 0.5`, ja `parity-report.ts` renderöi ne erilliseen
”Iteratiiviset moottorit (±0.5 luonnehdinta)” -osioon tiedostossa
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
nimenomaisesti **ei** vertailukelpoisina muualla tässä dokumentissa esiintyviin
±0.01:n deterministisiin läpäisyprosentteihin. Nykyiset lukumäärät graphviz 16.1.3:a vasten (955 kohteen joukko; läpäisyprosentti jättää pois syötteet, joita C-oraakkeli ei
pysty renderöimään, ja syötteet, joiden natiivituloste vaihtelee ajosta toiseen, kohdan
[Yhdenmukaisuus](./conformance.md) mukaisesti):

| moottori | kartoitettu | ±0.5 pt:n sisällä | ei-yhdenmukainen | porttausvirhe / aikakatkaisu | oraakkelivirhe | oraakkeli epädeterministinen |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Yksikään syöte ei ole enää epädeterministinen. Natiivin tuloste vaihteli ajosta toiseen,
kunnes graphviz alkoi kolmioida ilman GTS:ää ([U13](#u13)). `share-b51` ja `graphs-b143`
`fdp`:llä sekä `linux.x86-neatosplines_neato1` `sfdp`:llä lukevat nyt samoin joka ajolla
ja läpäisevät. Niin myös `2620` ja `windows-proc3d` `fdp`:llä (40 ajoa 40:stä,
2026-12-26), ja ne poikkeavat ratkaisijan ajautuman vuoksi. `1879` `fdp`:llä
(`splines=compound`) oli porttausvirhe, kunnes klusterit väistävä kaarten reititys
porttattiin ([#354](https://github.com/knowvah/dot-engine/issues/354)); nyt se poikkeaa
pelkän ratkaisijan ajautuman vuoksi. Neljä `fdp`:n kuudesta oraakkelivirheestä on
[renderöinnin ohitus](#render-skip-16-1-2) `fdp`:llä itsellään.

(Joukko pieneni 957:stä 955:een 2026-12-25: `2783` ja `2784` poistuivat näiden
moottorien sekä `circo`:n ja `twopi`:n läpikäynneistä
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Natiivi fdp kaatui ennen syötteellä `2239` ja joillakin ajoilla syötteellä `2620`.
Paikka `0011` ([U8](#u8)) lopettaa molemmat kaatumiset. `2239` renderöityy nyt joka
kerta samoin, ja portti eroaa vain ratkaisijan ajautuman vuoksi; niin myös `2620`
[U13](#u13):sta lähtien.)

(Joukko kasvoi 942:sta 957:ään 2026-12-16–12-18 ajetuissa täysissä läpikäynneissä:
15 id:tä liittyi `dot`-kyselyn conformant-joukkoon, niiden joukossa `2783` ja `2784`.)

(Joukko kasvoi graphviz 16.1.3:ssa 933:sta 942:een ilman porttauksen muutosta.
11 id:tä liittyi `dot`-kyselyn conformant-joukkoon: `1367` (tavutarkka syöte,
`678646ad`), viisi #314:n id:tä, joiden kuvat natiivi nyt löytää, ja viisi syötettä,
jotka #298 päästi mukaan. `2783` ja `2784` poistuivat siitä.)

(Joukko kasvoi graphviz 16.1.2:ssa 898:sta 933:een ilman porttauksen muutosta:
53 id:tä, jotka aiemmat porttauksen korjaukset olivat jo tehneet yhdenmukaisiksi, tulivat
läpikäynteihin, kun `dot`-kysely ajettiin uudelleen, ja 18 renderöinnin ohituksen id:tä
poistui.)

(`fdp`:n läpäisyprosentti nousi 77.5 %:sta,
koska aiempi commitoitu läpikäynti edelsi edellisen mission porttaustilaa.
`neato`:n läpäisyprosentti nousi 90.5 %:sta, kun 16.1:n disassemblyn yhdistetyt
stress-ytimet saavuttivat tuotannon kD-polun (16.1:n jälkeiset jatkotyöt, osa 5, T15):
83 id:tä, jotka poikkesivat ratkaisijan ajautuman vuoksi, läpäisee nyt, niiden joukossa
aiemmin hyväksytty id-kohtainen jäänne `2619_2`, jonka hyväksyntä on peruttu; graphviz 16.1.2:ssa kaksi `neato`-id:tä ±0.5 pt:n ulkopuolella olivat `2784` (A10) ja `2371` (A1-ajautuma); versiossa 16.1.3 `2784` on pois läpikäynneistä seuraavaan `dot`-kyselyyn asti (#358) ja `2371` on ainoa.)

(Ensimmäinen ajo, 2026-07-11 762 kohteella, mittasi 263/311/260 ±0.5 pt:n
sisällä — hyppy nykyisiin lukemiin tuli sittemmin toteutetuista
tunnistekohtaisista korjauksista, pääasiassa neaton porttaamattoman `user_pos`/`P_SET`-käsittelyn,
moottorin alustuksen yhdistämisen ja `setEdgeType`-makro-vs-funktio-korjauksen ansiosta.)

Toisin kuin ensimmäisellä ajolla, 955 kohteen joukon poikkeavat rivit on kaikki selitetty
yksitellen graphviz 16.1.3:a vasten: injektiotyökalu
(`test/corpus/attribute-divergence.ts`) syöttää natiivin oraakkelin reititystä edeltävän
`ND_pos`in porttaukseen ja vertaa uudelleen, ja jokainen poikkeava tunniste on
`drift-exonerated` (porttauksen reititys ja emissio toistavat oraakkelin täsmälleen, kun
ratkaisijan ajelehtiminen poistetaan). Viimeisinä selitettiin sfdp:n uudet tulokkaat
`2753` ja `2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) sekä `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)) 2026-12-26. fdp:n `1436` oli
poikkeus [#211](https://github.com/knowvah/dot-engine/issues/211):een asti ja fdp:n `2717`,
kunnes [#303](https://github.com/knowvah/dot-engine/issues/303) porttasi 16.1.2:n
`mapc`-funktion (katso [16.1.2-porttaukset](#pending-16-1-2-ports)): portti antaa nyt
natiivin enemmistöasettelun. Graphviz 16.1.2:ssa natiivin oma tuloste syötteelle `2717`
vaihteli kahden asettelun välillä (enemmistö 13–18 ajossa 20:stä formaatin mukaan);
16.1.3 antaa vain enemmistöasettelun, ja `2717` läpäisee jokaisessa läpikäynnissä. fdp:n
`1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` ja `2769_2` olivat yksi
deterministinen vika ([#224](https://github.com/knowvah/dot-engine/issues/224)) ja
läpäisevät jokaisessa läpikäynnissä sen korjauksen jälkeen: kaksi samannimistä klusteria
tai klusteri ja solmu jakavat johdetun solmun natiivin `deriveGraph`-funktiossa, ja portti
rakensi kaksi. Jos kaari lähtee kahdesta samannimisestä sisarklusterista ensimmäisestä,
natiivi päättyy segmentointivirheeseen (`agedge` toisen graafin solmulla); portti piirtää
graafin ja ohittaa tuon kaaren sijoittaessaan klusterin solmuja. Yksi oli erikseen
hyväksytty tunnistekohtainen jäännös: sfdp:n `241_0`:n isäntä-libm:n `pow`-ajelehtiminen
(T28 diagnosoi uudelleen; sen injektiorivi on `12dddc48`:stä lähtien `drift-exonerated`).
Se on alle 0.01 pt [#450](https://github.com/knowvah/dot-engine/issues/450):stä lähtien,
ja sen hyväksyntä on poistettu. sfdp:n `2556`:n NaN-asettelu oli toinen; se vastaa natiivia
[#208](https://github.com/knowvah/dot-engine/issues/208):stä lähtien, ja sen hyväksyntä on
poistettu ([A6b](#a6b-degenerate-nan-layout)). fdp:n `241_0` läpäisee
testin korjauksesta `fix(T9): start swapped cdt faces at the new diagonal as gts does` lähtien (katso fdp-kappale kohdassa A9). fdp:n `2471` ja sfdp:n `2371` kaarten nimiöiden sijainnit (`lp`)
poikkesivat aiemmin injektion jälkeen, eli xlabel-sijoittaja valitsi eri ehdokkaan.
`2471` korjaantui, kun porttauksen `dotneato_closest` alkoi pyöristää kuten clangin
yhdistetty de Casteljau -laskenta ja DIST2: kaarten nimiöiden ankkurit erosivat 1–2
ULP:tä, mikä kallisti sijoittajan tiukan sisältymistestin. `2371` korjaantui, kun
porttauksen R-puu alkoi kopioida suorakulmiot arvoina, kuten C tekee. Natiivi
fdp-asettelu `2471`:llä vaihtelee ajosta toiseen, joten sen rivi kirjaa yhden ajon. (sfdp:n `42` on A1-drift, katso
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Alla oleva luokkahyväksyntä vahvistaa vapautetun joukon; ajantasaiset luvut
moottorikohtaisilla kojelaudoilla
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Missä sfdp:n ratkaisijan ajautuma alkaa (osa 10, T2).** Instrumentoitu natiivi sfdp, jota seurattiin porttia vastaan pienillä id:illä, poikkeaa ensimmäisen kerran hylkimisvoiman `pow(dist, 1-p)` viimeisessä bitissä (`lib/sfdpgen/spring_electrical.c:625,617`; portti `spring-electrical.ts:260`). Kohteessa `flatedge` `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` antaa natiivisti `...8811p+2` ja portissa `...8812p+2`; `graphs-p` ja `1767` alkavat samoin. Mukautuva jäähdytys vahvistaa bitin: se yltää arvoon `x[0]` iteraatiolla 5, `max|dx|` on 2.4e-9 iteraatiolla 100 ja 3.9e-5 iteraatiolla 200, ja askel kääntyy iteraatiolla 244. Kaksi kontrolloitua ajoa vahvistaa tämän. Kun natiivin bitit asetetaan täsmälleen näille 8 kutsulle, `flatedge`n 62090-rivinen jälki on identtinen, ja macOS:n oikealla `pow`:lla Node-API-lisäosan takana 288:lla 292:sta läpäisemättömästä id:stä on bitti bitiltä identtinen jälki (loput 4, kaikki `overlap=false`, eroavat vain kohdassa `xfinal`). Operaatiojärjestys ja fuusio ratkaisijassa, monitasossa, quadtreessa ja harvassa koodissa suljettiin pois. Tämä on isännän libm, hyväksytty luokassa A1 (ks. `pow`-kohta alla olevassa tunnettujen aukkojen luettelossa); `src/` ei muuttunut, joten luvut pysyvät 632:ssa 929:stä. Vain macOS:llä tehty koe yltää noin 923:een 929:stä; se mittaa oraakkelin `pow`:ia eikä ole jotain, minkä kirjasto osaa kaikilla isänteillä. `Math.pow` hylkimisvoimassa läpäisee 153 näistä 292:sta mutta heikentää 6 tänään läpäisevää id:tä, joten sitä ei otettu käyttöön. Taulukon sfdp-rivi vastaa [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md):n riviä: 3 poikkeavaa plus 291 hyväksyttyä antaa 294 graphviz 16.1.3:lla, ja yksi id (`linux.x86-neatosplines_neato1`) on siellä merkitty oraakkelin ei-deterministiseksi.

**A1-drift-luokkahyväksyntä (iteratiiviset moottorit, laskettu jäsenyys).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
sisältää yhden `"A1-drift"`-**luokka**merkinnän iteratiivista moottoria kohti (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — erillään
`circo`/`twopi`/`osage`-raidoilla yllä käytetyistä tunnistekohtaisista merkinnöistä (D2,
`plans/iterative-parity-campaign/decisions.md`). Toisin kuin tunnistekohtaisessa merkinnässä,
luokan jäsenyyttä ei koskaan luetella käsin rekisterissä: `parity-report.ts`
laskee sen raportointihetkellä vastaavasta `attribution-<engine>.json`ista
(T1:n injektioselitystyökalu, `test/corpus/attribute-divergence.ts`)
— jokainen poikkeava tunniste, jonka natiivi reititystä edeltävä `ND_pos` injektoitiin
porttaukseen ja vertailu uudelleen on yhdenmukainen ±0.5:llä, saa
`verdict: 'drift-exonerated'` tuossa tiedostossa, mikä tarkoittaa, että kahden moottorin
iteratiiviset ratkaisijat suppenivat numeerisesti erilaisiin mutta kumpikin sisäisesti
johdonmukaisiin asetteluihin (liukulukujen kertymäero yllä olevan A1-luonnehdinnan mukaan,
ei porttauksen reitityksen tai emission virhe). Tunnistekohtainen näyttö — ämpärin muoto, perus- vs. injektoitu eromäärä,
tasaisen siirron/peilin tunnistus — on itse selitetiedostossa,
ei kopioituna tähän dokumenttiin tai rekisteriin (D2). Tunniste,
joka myöhemmin alkaa läpäistä suoraan tai jonka uudelleenselityksen arvio muuttuu,
putoaa luokasta automaattisesti seuraavassa raportin uudelleengeneroinnissa — ei vanhentunutta
hyväksyntämuokkausta eikä vartiotestin epäonnistumista. Moottorit, joiden
`attribution-<engine>.json`ia ei ole vielä generoitu, renderöivät luokan
muodossa ”attribution pending” nollalla jäsenellä, identtisesti kuin jos hyväksyntää
ei olisi lainkaan — luokkamerkintä saa edeltää dataansa (katso
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Tekstinmittaus (fonttimetriikka) → nimiölähtöinen asettelu — SULJETTU <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Tila (2026-07-01): suljettu.** Tämän luokan alla ei enää hyväksytä yhtään
korpuksen tunnistetta; osio säilytetään historiallisena dokumentaationa
mekanismista ja sen neutraloineesta injektoitavasta `TextMeasurer`-liitäntäkohdasta.
Peräkkäiset tekstinmittauskorjaukset (`EstimateTextMeasurer`-siirtymä,
fonttitietoiset pystymetriikat, ei-ASCII-UTF-8-tavukorjaus) ratkaisivat lähes
jokaisen nimiölähtöisen asetteluerotuksen, joka tähän ennen kuului. **`proc3d`** —
entinen kanoninen A2-esimerkki — on täysin **`conformant`** kaikissa kolmessa
korpushakemistossa (`graphs-`/`share-`/`windows-proc3d`): vastaava bbox, nolla
polkudataeroa, nolla nimiön ankkurieroa.

**Viimeiset jäsenet poistettiin (2026-07-01).** **`NaN`-perhe**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) oli täällä pitkään sen jälkeen, kun sen
solmugeometria jo vastasi C:tä täsmälleen (76/76 vertailupistettä). Sen todellinen
jäännös — 8 suoran kaaren päätepistettä neljällä vastakkaisella 2-syklin parilla
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) siirtyneinä 6–14 pt — diagnosoitiin uudelleen, ja se osoittautui
**ei lainkaan fonttimetriikkailmiöksi**, vaan kahdeksi porttauksen viaksi dotin
monikaarireitityksessä (mission `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Vastakkaisparin kaistajärjestys.** Porttaus järjesti jokaisen rinnakkaiskaariryhmän
   uudelleen alkuperäisen luontijärjestysnumeron mukaan ennen Multisep-kaistasiirtymien
   määräämistä; C määrää kaistat edgecmp-keruujärjestyksessä (MAINGRAPH-eteenpäinedustaja
   ensin, AUXGRAPH-käänteinen jäsen toisena — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). 2-sykli, jonka käänteinen jäsen oli määritelty
   ensin, piirsi kumpikin kaaren toisen 18 pt:n käytävälle.
2. **Turha litteä vierekkäisyys rankien yli yhdistetyillä kaarilla.** `markAdjacent`
   merkitsi `ND_other`-merkinnät ilman C:n samaa rankia koskevaa vartijaa
   (`flat.c:272-276`), jolloin `groupSize`n flat-adjacent-oikopolku nielaisi
   portcmp-ryhmärajat.

Kun molemmat on korjattu uskollisesti, perhe on **`conformant`** kaikissa kolmessa
hakemistossa (elementeittäin: solmuja 0, kaaria 0 poikkeavaa), ja sama mekanismi
sulki tunnisteet `42`, `clust2`, `ngk10_4` (structural-match → conformant) ja siirsi
`b124`:n arviosta diverged arvioon structural-match — kaikki 2-sykli-/rinnakkaispareja.

**Molemmat kartoituspuolet käyttävät samaa estimaattoria — mittaus on neutraloitu.**
Natiivi `dot`-oraakkeli ajetaan headless-`GVBINDIR`:llä
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), joka linkittää symbolisesti vain
`core`- ja `dot_layout`-liitännäiset — ei `gd`/`pango`/`quartz`-tekstiasetteluliitännäistä.
Kun tuo paikka on tyhjä, graphviz turvautuu sisäänrakennettuun
`estimate_textspan_size`en. TypeScript-porttauksen `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) on saman rutiinin uskollinen porttaus ja
Noden oletus, jonka `createMeasurer()` ratkaisee
(`src/common/textmeasure-factory.ts`). **Molemmat puolet jokaisessa pariteettivertailussa
mittaavat siis tekstin identtisellä estimaattorilla** — todelliset
FreeType-/pango-glyfien etenemät eivät koskaan tule vertailuun. Siksi tämän verdiktin
regressio osoittaa asettelukoodiin, ei fonttiin, ja siksi estimaattorin omien
virheiden korjaaminen (UTF-8-tavulaskenta, pystymetriikan fonttitietoisuus) sulki
suurimman osan tästä luokasta kokonaan eikä vain kaventanut fonttimetriikkaeroa.

**Injektoitava `TextMeasurer`-liitäntäkohta.** Tämä neutralointi on mahdollinen vain siksi,
että tekstinmittaus on tietoinen liitäntäkohta, ei kovakoodattu kumpaankaan
moottoriin. `TextMeasurer` on yhden metodin rajapinta (`measure(text, font, size,
flags) → {w, h, …}`), joka injektoidaan jokaiseen nimiön koon laskentakohtaan —
`polyInit`, `recordInit`, `initEdgeLabels` ja `makeNodeLabel` ottavat kukin
mittaajan parametrina; mikään ei mittaa tekstiä globaalin kautta. Se kiinnitetään
testeille/CI:lle kutsulla `setTextMeasurer(...)` tai `GV_TEXT_MEASURER=estimate`.
Liitäntäkohta mahdollistaa myös sen *todistamisen*, että jäännös on pelkkää mittausta: syötä
porttaukselle täsmälleen ne leveydet, jotka C mittasi (otettu oraakkelista), ja tarkista,
toistaako asettelu sen jälkeen C:n täsmälleen. Tuo koe alun perin oikeutti
A2-arvion `proc3d`:lle (katso historiallinen liite alla) — tekniikka
on yhä pätevä. Sen käänteinen käyttö sulki luokan: koska mittaus oli
todistettavasti neutraloitu kummallakin kartoituspuolella, `NaN`-kaaren jäännös ei voinut
olla fonttimetriikkailmiö, mikä pakotti uudelleendiagnoosiin, joka löysi kaksi yllä olevaa
reitityksen vikaa.

::: details Historiallinen analyysi (korvattu 2026-06-30) — säilytetty tietueeksi
Alla oleva aineisto kuvaa tämän luokan aiempaa tilaa, ennen kuin
`EstimateTextMeasurer`-siirtymä, fonttitietoiset pystymetriikat ja
ei-ASCII-UTF-8-tavukorjaus sulkivat sen suurimmaksi osaksi. Se ei enää kuvaa nykyistä
käyttäytymistä — säilytetty vain, jottei tähän johtanut päättely katoa.
Erityisesti: (1) alla olevan mittaustaulukon ”natiivi C” -leveysluvut ovat
**FreeType**-arvoja todellisen fonttipolun renderöinnistä; pariteettikartoitus
ei koskaan käytä tuota polkua — molemmat puolet ajavat `estimate_textspan_size`a (katso
yllä) — joten taulukko ei kuvasta, miten pariteetti nykyisin mitataan; (2)
päällekkäiskuvat ja golden/meidän-renderöinnit alla esittävät **ei-korpus**-`proc3d`:n
(`graphs/directed/proc3d.gv`, ~2620 pt), joka ei kuulu
pariteettikartoitukseen; korpuksen `proc3d`-variantit ovat nyt yhdenmukaisia nolla
erolla, joten niille ei ole päällekkäiskuvaa näytettäväksi; (3) alla oleva
`NaN`/`ratio=compress`-solmu-x-kertomus on korvattu — nykyinen mittaus näyttää kaikkien 76 solmupisteen
täsmäävän täsmälleen, joten sen kuvaama leveysvirhe → solmusiirtymä -ketju ei
enää päde `NaN`:lle.

**`NaN` asetuksella `ratio=compress` (historiallinen).**
`NaN.gv`-perhe (`orientation=landscape; ratio=compress; size="16,10"`) oli
A2-tapaus, jonka arvio tuolloin päätyi arvoon *diverged* eikä
*structural-match*. Compress-x-verkkosimpleksipolku oli uskollinen — jokainen
rajoitesyöte vastasi C:tä (leveysrajoitearvo, `containNodes`-minlenit,
apukaarimäärät 471/wt 1612, `lrBalance` ja rankjärjestykset identtisiä)
*lukuun ottamatta* 9 solmun puolileveyksiä, jotka mittaaja raportoi
0.5–1.03 pt leveämmiksi kuin C. `ratio=compress`in painon 1000 pakkaus teki
normaalisti löysistä vasemmalta oikealle -erotusrajoitteista **sitovia**, joten
tuo alipikselin leveysvirhe — näkymätön ilman compressia — nousi esiin −3..−5 pt:n
sisäisenä x-siirtymänä. Tuo siirtymä työnsi `Target<->TThread`-suoran splinin 0.55 pt
solmulaatikon seinän yli, joten reititin taivutti sen ylimääräiseksi bezier-palaksi (7
pistettä vs. C:n 4) — *rakenteellinen* ero, siksi *diverged*. 9 leveyden pakottaminen
C:n arvoihin toisti C:n täsmälleen (solmu-x 53/76→0/76 pielessä; splini 7→4 pistettä),
mikä vahvisti, että jäännös oli 100-prosenttisesti ylävirran fonttimetriikkaa, ei compress- tai
splinekoodia, **tuon entisen poikkeaman osalta**. Täysi näyttö (visuaalisella
golden-vs-meidän-rinnakkaiskuvalla + 4-vs-7-pisteen splinieron päällekkäiskuvalla):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (proosakirjoitus:
`…/nan-compress-xcoord.md`).

**Fonttimetriikan mittausesimerkki (historiallinen — FreeType vs. estimate).**
Natiivi Graphviz mittaa tekstin, kun sitä ajetaan todellisella tekstiasetteluliitännäisellä (ei
pariteettikartoituksen käyttämällä headless-oraakkelilla), FreeType-/libgd-glyfien
etenemillä. Porttauksen `EstimateTextMeasurer` ei jäljennä glyfirasteroijaa.
Useimmilla merkkijonoilla nämä täsmäävät täsmälleen; joillakin ne eroavat
murto-osan pistettä. Mitattu esimerkki — Times-Roman 14 pt, merkkijono
`"/home/ek/work/src/lefty/lefty.c"` (31 merkkiä):

| | leveys |
|---|---|
| natiivi C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| ero | **+0.75 pt (+0.43%)** |

Saman solmun toinen nimiörivi, `"93736-32246"`, mitattiin **identtisesti**
(96.00 pt molemmilla) — virhe riippuu merkkijonosta ja kertyy glyfeittäin,
ei ole tasainen skaalauskerroin. Tämä FreeType-vs-estimate-ero on todellinen, mutta
**ei** sitä, mitä pariteettikartoitus mittaa (molemmat puolet ajavat `estimate`a); sillä olisi
merkitystä vain, jos @knowvah/dot-enginen tulostetta verrattaisiin todellisella fontilla
tehtyyn C-renderöintiin tämän kartoituksen ulkopuolella.

**Alavirran vaikutus entiseen `proc3d`-poikkeamaan (historiallinen).** Nimiön
leveys vaikuttaa solmun kokoon, joka vaikuttaa asetteluun:

1. Leveämpi nimiö → hieman leveämpi solmulaatikko (*ellipsisolmulla* leveys
   skaalataan lisäksi √2:lla, joten +0.75 pt tekstiä → +0.53 pt puolileveyttä).
2. Solmujen puolileveydet määräävät x-koordinaattiverkkosimpleksin vasemmalta oikealle
   -erotusrajoitteet; nuo rajoitteet `ROUND()`-pyöristetään kokonaisluvuiksi, joten
   alipikselin leveysmuutos voi kääntää rajoitteen arvosta *N* arvoon
   *N+1*.
3. Verkkosimpleksi valitsee sitten erilaisen — mutta yhtä optimaalisen —
   kokonaislukuisen x-sijoittelun, siirtäen joidenkin solmujen x-sijainteja 1–2 yksikköä.

Ei-korpus-`proc3d.gv`:llä (`graphs/directed/proc3d.gv`, ~2620 pt, ei
pariteettikartoituksen jäsen) tämä tuotti **≤ 3.55 pt**:n eron x-ulottuvuudessa
(**0.13%**), päällekkäin alla — **vihreä = natiivi C `dot` (golden), punainen =
@knowvah/dot-engine (meidän)**:

![proc3d golden-vs-meidän-päällekkäiskuva: vihreä = C, punainen = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Zoomattuna reunus oli lähes kokonaan pitkissä tiedostopolkuovaalinimiöissä:

![proc3d-päällekkäiskuva zoomattuna leveisiin polkunimiöovaaleihin: vihreä = C, punainen = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natiivi `dot` | Meidän — @knowvah/dot-engine |
|---|---|
| ![proc3d C Graphvizin renderöimänä](/img/proc3d-golden.svg) | ![proc3d @knowvah/dot-enginen renderöimänä](/img/proc3d-ours.svg) |

Erillinen kirjoitus (juurisyy, metriikkakohtaiset luvut, toistokomento)
on omalla sivullaan:
[**proc3d — kanoninen A2-fonttimetriikkapoikkeama (historiallinen)**](/fi/divergences-proc3d-a2).
Tuo sivu kuvaa ratkaistun poikkeaman ei-korpus-syötteellä; nykyiset
korpuksen `proc3d`-variantit ovat yhdenmukaisia.

**Miksi tämä hyväksyttiin tuolloin.** FreeTypen glyfikohtaisten
etenemien täsmäyttäminen tavu tavulta jokaisella fontilla ja merkkijonolla olisi vaatinut sen
metriikkataulukoiden, hinttauksen ja pyöristyksen jäljentämistä — laajaa, hauraata ja silti ei
taatusti täsmällistä. Tekstinmittaaja on jaettu primitiivi: jokainen korpuksen
nimiö kulkee sen läpi, joten yhteen merkkijonoon tähdätty korjaus riskeerasi regressiot
muille havaintokynnyksen alapuolisen hyödyn vuoksi.
:::

### A3. `hypot`-tasapelin ratkaisu splinereitityksessä (`dot`) — SULJETTU {#a3-hypot-tie-break-in-spline-routing-dot}

**Tila (2026-10-12): suljettu.** Tämän luokan alla ei enää hyväksytä yhtään
korpuksen tunnistetta; osio säilytetään mekanismin historiallisena dokumentaationa.
Entiset jäsenet (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) ovat kaikki **`conformant`** tuoreessa ajossa
(`test/corpus/parity-probe.json`).

**Mekanismi ja mikä sen sulki.** Splinesovitin (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`) jakaa sovitetun bezierin reitin sisäpisteessä, jossa
poikkeama on suurin. Geometrisesti symmetrisellä väylällä ehdokkaiden poikkeamat
eroavat ~1 ULP:n verran, joten voittajan ratkaisee viimeisen bitin aritmetiikka.
Porttaukselle oli selitetty palautumaton aukko (”Applen `hypot` ei vastaa mitään
siirrettävää `hypot`ia”), ja sitä kompensoitiin sietävällä, siirtoekvariantilla
tasapelin ratkaisulla. Tämä selitys kumottiin: tasapelin ratkaisee C:n *täsmällinen*
aritmetiikka, joka on toistettavissa. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) porttasi sen:
libm-`hypot` etäisyydelle (`route.c:448`), C:n tiukka `>`-vertailu (`route.c:139`) ja
clangin `fp-contract`-yhdistäminen bezier-arvioinnissa (`route.c:137-138`),
`mkspline`-determinantit (`route.c:181-183`), `dot` (459), `normv` (413), `B01` (488)
ja `B23` (494). Sietävä tasapelin ratkaisu on poistettu; `241_0`:n splinen solmupiste
on lukittu C:n reititysruudukkoon, koska C ei ole siirtoekvariantti tällaisilla
tasapeleillä. Tämä sulki `2368`:n, `2371`:n, `2413_1`:n, `2413_2`:n, `graphs-b100`:n,
`graphs-b104`:n ja `graphs-decorate`:n. Graphviz 16.1.1:ssä `2368` poikkesi jälleen asiaan liittymättömästä syystä, natiiviversion `flat_reorder`-muutoksen vuoksi ([#158](#pending-16-1-1-ports)); se on taas conformant, kun muutos on porttattu.

`241_1` ei ollut `hypot`-tasapeli: sen sulki `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C ryhmittelee
kaikki päärunkokaarta jakavat vierekkäiset litteät kaaret yhteen
`make_flat_adj_edges`-kutsuun ja testaa portit koko ryhmästä, joten porttia
vailla oleva sisarkaari porttia käyttävälle kaarelle reititetään apugraafin kautta.
Porttaus jakoi ryhmän porttien olemassaolon mukaan ja reitti sisarkaaren
`makeSimpleFlat`in kautta, jonka leikkaus osuu eri `bezier_clip`-pisteeseen (54.28 vs.
natiivi 54.46).

Molemmat korjaukset varmennettiin tuoreilla korpusajoilla ilman regressioita
(päiväkirjan rivit ”T5 land” ja ”T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Todiste ennen korjausta (historiallinen).** `2368` oli vertailujäsen. Sen
`376->76`-kaari jakautui C:hen nähden vastakkaiseen kulmaan; graafi sekä kyseisen
kaaren korjausta edeltävät C- ja porttauspolut säilytetään tietueeksi.

::: details Graafin määritelmä (`2368.dot`)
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

### A4. Oraakkeli tunnustetusti rikkinäisessä tilassa (init_rank / pathplan -perhe) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Graphviz 16.1.2:sta lähtien oraakkeli ei kirjoita tälle perheelle mitään.** `dot`
> ohittaa nyt renderöinnin, kun asettelu ilmoittaa virheestä, joten `1939`,
> `2470`, `2471` ja `2796` ovat kartoituksessa oraakkelivirheitä eivätkä conformant- tai
> diverged-rivejä; `1435` ei muutu.
> Porttaus renderöi ne yhä alla kuvatulla tavalla. Katso
> [16.1.2:n renderöinnin ohitus](#render-skip-16-1-2). Alla oleva teksti kuvaa
> tilaa graphviz 16.1.1:een asti.
>
> **`graphs-structs` ei enää kuulu perheeseen.** Pyöristysvirhe pani sen
> record-porttikaaren päätepisteen reitityspolygonin ulkopuolelle. Paikattu oraakkeli
> ottaa tuon pisteen graphviz!5265:stä ([U12](#u12)) lähtien: se reitittää kaaren, ja
> portti vastaa sitä [#450](https://github.com/knowvah/dot-engine/issues/450):stä lähtien.
>
> **`1581` ja `2825` eivät enää kuulu perheeseen.** Kummassakin on solmu klusterissa ja
> sen jälkeen määritellyssä tasojoukossa (rank set), mikä rikkoi klusterin tasot.
> graphviz!5195 korjasi tuon syyn ([U2](#u2)). Paikatussa oraakkelissa on korjaus, ja
> portti noudattaa sitä [#376](https://github.com/knowvah/dot-engine/issues/376):sta
> lähtien: kumpikin graafi saa asettelun ilman virhettä, ja portti vastaa natiivia. Se,
> mitä niistä sanotaan alla, kuvaa tilaa ennen tuota korjausta.


**Koskee (graphviz 16.1 -ajo):** `1435` (structural-match, maxΔ 0.39 yhdellä
splinen ohjauspisteellä; oli 503 15.x-oraakkelia vasten — pudotusta ei bisektoitu) ja
`1581` (diverged: ylimmän tason lasten määrä 39 vs. 22, maxΔ 0). Perheen
jäsenet `1939` ja `2825` ovat **yhdenmukaisia** eikä niillä ole merkintää, ja `2470`
sekä `graphs-structs` liittyivät niihin 2026-07-11 (molemmat muuttuivat yhdenmukaisiksi
ortho-vierekkäisyysvuodon/chancmpidin, fmadd-`polylineMidpoint`in ja
puolipariton tasapelipyöristyksen korjausten laskeuduttua — porttaus toistaa nyt
oraakkelin palautustulosteen täsmälleen, mukaan lukien identtiset kadonneet kaaret);
niiden hyväksyntämerkinnät on poistettu. **`2796` ja `2471` liittyivät niihin graphviz
16.1:ssä** (molemmat `conformant` tuoreessa ajossa, hyväksyntämerkinnät poistettu):
porttaus ja 16.1-oraakkeli ovat nyt yhtä mieltä `init_rank`-palautuksen tulosteesta,
mukaan lukien kadonneet kaaret. Syytä ei eristetty bisektiolla (ehdokkaita ovat 16.1:n
dotgen-porttaus `3cfbf55c` ja kadonneiden kaarten kulutuksen korjaus `5b6b9bfc`);
alla oleva `init_rank`-kuvaus säilytetään luokan mekanismina, ja nämä kaksi tunnistetta
on lukittu yhdenmukaisiksi pariteettiajolla.

`1581` ja `2825` olivat kaatumisen palautumistapauksia (fix-element-count-bucket
mission): fuzzer-/rappeutuneita syötteitä, joissa upstreamin testit varmistavat **vain**,
ettei dot kaadu (`test_1581`: ei ASan-rikkomusta; `test_2825`: ei
kaatumista, kun `rebuild_vlists` palauttaa -1). C osuu sisäiseen `Error:`iin
(`install_in_rank` / `rebuild_vlists: lead is null`) ja sen palautuminen
hylkää asettelusisällön; porttaus päätyy **identtisiin rankset-poistopäätöksiin**
(varoituspariteetti varmennettu: samat solmu-/graafinimet
`mark_clusters`in ”already in a rankset” -varoituksissa, cluster.c:317-320).

`2825` on nyt täysin suljettu. fix-2825-rebuild-vlists-mission (1581:n jälkeen)
sulki aukon ensin yhden kerroksen verran: porttaus saavuttaa C:n *täsmällisen* sisäisen
virhetilan — tavu tavulta identtinen stderr viestijärjestyksineen
(`Error: rebuild_vlists: lead is null for rank 1` ja sitten etuliitteetön
`agerr(AGPREV, ...)`-jatko `concentrate=true may not work
correctly.`) — kun `dotLayoutPipeline` välittää oikein
`dot_position`in epäonnistumisen ohittaakseen `dot_splines`/`dotneato_postprocess`in,
vastaten C:n `dotLayout`ia (`if (r != 0) return r;` `dot_position`in jälkeen,
dotinit.c:322-325). Jatkotyö (osa 2) sulki sitten jäljellä olevan
renderöintikerroksen aukon: C:n `emit_node` portittaa jokaisen solmun ehdolla `node_in_box(n,
job->clip)` (emit.c:1806-1809), ja tällä keskeytyspolulla `job->clip` on
rappeutunut, koska `GD_bb`tä ei koskaan asetettu `set_aspect`illa (ohitetun
`dot_position`in lopun sisällä) — joten C emittoi *nolla* solmua, vain (myös
rappeutuneet) klusterikehykset. Porttaus porttasi saman `node_in_box`-portin
(`src/gvc/device.ts:renderNode`, käyttäen `job.bb`/`job.pad`ia
`job->clip`in yhden sivun vastineena) ja lopetti uskottavan bboxin
uudelleenlaskennan elävistä solmusijainneista, kun `g.info.bb` on asettamatta
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` sellaisenaan, vastaten
`init_gvc`in `gvc->bb = GD_bb(g)`:tä, emit.c:3272) — jokainen asettelumoottori
asettaa `g.info.bb`n itse ennen kuin `render()` ajetaan kaikilla
ei-keskeytyspoluilla, joten tämä on tavu tavulta identtinen terveillä graafeilla ja muuttaa
tulostetta vain tällä keskeytyspolulla. `2825` on nyt `conformant` (4 elementin tuloste,
tavu tavulta identtinen oraakkelin kanssa). Katso
`.agent-notes/2825-rebuild-vlists-abort.md` molempien osien täydellistä
mekanismijäljitystä varten. `1581` ei koskaan edes saavuta epäjohdonmukaista tilaa (*toinen*
upstreamin klusteri-ikkunavika, ei `rebuild_vlists`), joten se asettelee
eloonjääneen graafinsa kokonaan; tuo aukko sulkeutui
[#376](https://github.com/knowvah/dot-engine/issues/376):ssa. Oraakkelin tuloste
tunnisteella `1581` oli palautumisjätettä, jolla ei ollut upstreamin määrittelemää semantiikkaa. Näyttö:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Jokaisella
näistä syötteistä **C-oraakkeli** on rikki graphvizin oman tilityksen mukaan: `2471`, `1939` ja `1435` ovat
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstreamissa (issuet
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), vrt.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); ainoa
korjausyritys, [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
on yhä yhdistämätön luonnos (viimeksi muokattu 2026-03-20). `graphs-structs` oli
muinainen record-reitityksen häviöluokka (#102/#242/#274/#1323), jonka vakaa
graphviz 15.0.0 renderöi oikein — dev-build-oraakkelin regressio, jonka
graphviz!5265 ([U12](#u12)) korjasi.

**Mitä C tekee.** `init_rank`-jäsenillä (`2796`, `2471`, `1939`)
natiivin dotin x-koordinaattiapugraafi sulkee suunnatun syklin klusterin
seinärajoitekaarten kautta; sen
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
ei pysty skannaamaan jokaista solmua, tulostaa `Error: trouble in init_rank`, ja
asettelu jatkuu tuosta palautumistilasta — tunnisteilla `2471`/`2796` päätyen
`Pshortestpath`-kolmiointijätteeseen ja kadonneisiin kaariin. Tunnisteilla `1435` ja
`graphs-structs` rikkinäinen vaihe on itse pathplan (korvaleikkauskolmioinnin
umpikujat; kadonnut record-porttikaari).

**Syötteet varmennettu, sitten tehty uskollisiksi (tämä on kantava osa).**
`verify-oracle-bug-family`-mission
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
tallensi rajoitegraafin, jonka kumpikin puoli syöttää verkkosimpleksille, rivi riviltä
jokaiselle perheen jäsenelle — ja havaitsi, että porttauksen aiempi ”siisti” käyttäytyminen
tällä perheellä johtui **neljästä aidosta porttausviasta**, jotka kaikki korjattiin:

1. `flatEdges` ohitti C:n
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   -kutsun, jolloin klusterin rankikkunat jäivät vanhentuneiksi flat-label-vnoden
   lisäyksen jälkeen (tämä yksin sai porttauksen menettämään **9** kaarta tunnisteella `2471`, kun C
   menettää 6).
2. Saman-`group`-kaarirangaistus laukesi silmukkakaarilla eikä saman
   ei-tyhjän ryhmän päätepisteillä
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` käytti C:n `_WIN32`-arvoa 100; oraakkelialusta käyttää arvoa 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Kolmioinnin umpikuja keskeytti `Pshortestpath`in C:n varoita-ja-jatka +
   suoraviivaisen varareitin sijaan
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Korjausten jälkeen perheen NS-rajoitetallenteet ovat **rivi riviltä identtiset** C:n kanssa
(253 rank2-kutsua tunnisteella `2471`; kaikki kutsut tunnisteilla `1939`/`1435`/`graphs-structs`),
ja porttaus seuraa C:tä tunnustetusti rikkinäisen palautumisen läpi: samat
kadonneet kaaret (`3->16` tunnisteella 2796; identtiset 6 tunnisteella 2471), samat elementtipuut.
`1939` muuttui täysin yhdenmukaiseksi. Jäljelle jääneet numeeriset erot (ja tunnisteen 1435
poikkeava pathplan-jäte) ovat käyttäytymistä palautumistilan *sisällä*, jota
projektin politiikka tietoisesti ei jahtaa.

**`2723` (segfault; kiinnitetty, ei jahdattu).** Natiivi `dot` kaatuu segfaultiin (poistumiskoodi 139)
tiedostolla `tests/2723.dot` (suuntaamaton, `rank=same`-ryhmät, nimetyt kaaret), joten C:llä
ei ole tulostetta, johon täsmätä. Upstreamin
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) on auki ja
`tests/test_regression.py:test_2723` on `xfail`. Porttaus heittää
`InternalError`in (`INTERNAL_ERROR`, `TypeError`-syyllä
kohdasta `src/layout/dot/flat.ts:flatLabelYpos`, jossa `rank[r-1]` on määrittelemätön). Ilman
oikeaa oraakkelia rehellinen epäonnistuminen pysyy eikä porttausta muuteta;
`src/layout/dot/flat-2723.test.ts` kiinnittää sen. Päivitä tuo testi, jos upstream korjaa
issuen.

**Politiikkahuomautus.** Aiempi A4-kanta (”porttaus täyttää issuen
odotukset; älä toista”) perustui uskomukseen, että porttauksen
syklitön apugraafi tuli hyvänlaatuisesta paikallisesta variantista. Se ei tullut — se tuli
viasta (1), joka todistettavasti hukkasi `2471`:n. Uskollisuus C-lähdekoodille
voitti: porttaus toistaa nyt C:n tunnustetusti rikkinäiset lopputulokset
varmennetusti identtisistä syötteistä, ja jokainen tämän osion merkintä tulee
**mitata uudelleen, kun upstream korjaa vastaavan issuen** (oraakkelin tuloste
muuttuu; odota näiden tunnisteiden syttyvän regressioina tuossa päivityksessä — se
on tarkoituksellista, ei rapistumista).

**Näyttö.** Tunnistekohtaiset vertailusivut (rinnakkaisrenderöinnit + näyttötietueet):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(korjausta edeltävä perustaso säilytetty tiedostossa
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnoosiartefaktit: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Virheelliset syötetavut (koodauksen esitys) {#a5-invalid-input-bytes-encoding-representation}

**Koskee:** ei yhtään kartoituksessa #207:stä lähtien. `1367` oli ainoa merkintä
(diverged, maxΔ 0, yksi rakenne-ero); se on nyt **yhdenmukainen**, ja sen hyväksyntä on
poistettu. A5:n alle jää merkkijono-API:n oma rajoitus ja sen alla olevat kaksi kappaletta.

**Mikä erosi.** `1367` sisältää alastoman UTF-8-jälkitavun (`0x80`) solmun nimen sisällä.
C käsittelee alastomat jälkitavut 0x80–0xBF ”kelvollisina itseään edustavina merkkeinä”
(`lib/common/utils.c:htmlEntityUTF8`, ei varoitusta), ja solmunimen `<title>`-teksti
ohittaa merkistömuunnoksen kokonaan (`agnameof`-tavut virtaavat suoraan `gvputs_xml`ään).
Oraakkelin SVG sisältää siksi raakatavun eikä ole **kelvollista UTF-8:aa** ilmoitetusta
koodauksestaan huolimatta. Korpuksen testikehys dekoodasi aiemmin tällaisen tiedoston
Latin-1:nä (`0x80 → U+0080`), joten portti emittoi hyvinmuodostettua UTF-8:aa
(`\xc2\x80`).

**Miten se suljettiin.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
antaa portille C:n tavumallin. `parse` ottaa tiedoston tavut `Uint8Array`-arvona; tavu,
joka ei kuulu mihinkään hyvin muodostettuun UTF-8-jonoon, kulkee yhtenä parittomana
alasurrogaattina (U+DC00 + tavu), mitataan yhtenä tavuna, ja `encodeBytes` kirjoittaa sen
takaisin tuoksi tavuksi. Korpuksen workerit lukevat ja kirjoittavat nyt tavuja, joten sama
muutos sulki perheen loput tapaukset: `1472` (nimiöiden leveydet, xdotin `T`-tavumäärä,
molemmat Latin-1-varareittivaroitukset; tavutasolla sama kuin natiivi muodoissa `-Tdot` ja
`-Txdot`), `graphs-b56`:n `plain`-rivit seitsemällä moottorilla sekä `share-Latin1`- ja
`windows-Latin1`-`json`-rivit.

**Mitä merkkijono ei vieläkään pysty tekemään.** `renderSvg`, `tryRenderSvg` ja
`renderSvgAsync` ottavat merkkijonon, ja niin ottaa myös `parse(string)`. Merkkijonolla ei
voi ilmaista ”tavu `0x80`”: U+0080 on kelvollinen kaksitavuinen jono `C2 80`, ja sen portti
mittaa ja kirjoittaa sille. Kutsuja, joka tarvitsee natiivin tuloksen tiedostolle, joka ei
ole kelvollista UTF-8:aa, antaa `parse`lle tavut. Tämä on API:n sopimus, ei poikkeama
millään korpuksen rivillä. Muut jäännöstapaukset on lueteltu ADR-0005:ssä: hyvin
muodostettu monitavuinen jono `charset=latin1`-tavusyötteessä (C muuntaa sen tavu
kerrallaan, portti säilyttää merkin) ja HTML-tyyppiset nimiöt, joissa on virheellisiä
tavuja.

**HTML:n `SIDES`-varoitukset näyttävät tavun merkkinä.** `sidesfn` (`lib/common/htmllex.c`)
varoittaa kerran jokaisesta arvon tavusta, joka ei ole `l`, `t`, `r` tai `b`. Se tulostaa
tavun muotoilulla `%c` ja sen etumerkillisen `char`-arvon muotoilulla `%d`. Ei-ASCII-
kirjaimelle (`é` on `0xC3 0xA9`) natiivi kirjoittaa kaksi yksinäistä tavua, joten sen
stderr ei sekään ole kelvollista UTF-8:aa. Portti tulostaa samat kaksi varoitusta samoilla
luvuilla (`-61`, `-87`). Koska sen varoitukset ovat JS-merkkijonoja, se näyttää kunkin
tavun merkkinä, jolla on kyseinen Latin-1-koodipiste (`Ã`, `©`). #207 jätti tämän
ennalleen (se ei kuulunut sen soveltamisalaan).

**Jotkin nimiöiden numeeriset merkkiviittaukset säilyttävät merkkinsä.** `htmlEntityUTF8`
(`lib/common/utils.c`) kirjoittaa viittauksen arvon itse yhdestä kolmeen tavuna.
Viittauksille `&#127;` ja `&#2047;`, surrogaatille (`&#55296;`–`&#57343;`) ja mille
tahansa arvon `0xFFFF` ylittävälle (`&#128512;` antaa `FF 98 80`) nuo tavut eivät ole
kelvollista UTF-8:aa, ja natiivi kirjoittaa ne sellaisinaan. Portti kirjoittaa merkin,
jonka viittaus nimeää (surrogaatille U+FFFD). Tekstin leveys arvioidaan tavua kohden,
joten myös nimiön leveys voi erota. HTML-nimiöihin tämä ei vaikuta: expat dekoodaa niiden
viittaukset kelvolliseksi UTF-8:ksi. Tavumalli voisi nyt säilyttää natiivin tavut, mutta
niiden kirjoittaminen muuttaisi merkkijonosyötteen tulostetta, minkä #207:n ratkaisu rajasi
pois; kysymys on [#339](https://github.com/knowvah/dot-engine/issues/339).

**Raaka DEL asetuksella `charset=latin1` pitää yhden tavunsa.** `latin1ToUTF8`
(`lib/common/utils.c`) kirjoittaa arvon yhtenä tavuna vain, kun se on alle `0x7F`, joten
`charset=latin1`-graafissa natiivi kirjoittaa tavun `7F` muodossa `C1 BF`, joka ei ole
kelvollista UTF-8:aa. Portti säilyttää U+007F:n, kuten se tekee viittaukselle `&#127;`,
sekä merkkijono- että tavusyötteellä; kyse on samasta kysymyksestä, #339.

**Näyttö.** Tunnisteelle `1367`, #207:ää edeltävä tila:
[vertailusivu](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(rinnakkaisrenderöinti + näyttötietue). Sulkemiselle: saavutettujen rivien taulukko
tiedostossa
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
sekä 45 oraakkelikoetinta, jotka `src/common/html-entities.bytes.test.ts` toistaa.

---

### A6. `unsigned int` -piirtoalueen ylivuoto rappeutuneella syötteellä {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Koskee:** ei mitään. sfdp `2556` (NaN-asettelu) vastaa natiivia [#208](https://github.com/knowvah/dot-engine/issues/208):stä lähtien; katso [A6b](#a6b-degenerate-nan-layout). `1314` —
fuzzerilla johdettu syöte (`fontsize="991836031967s8"`), jonka järjetön fonttikoko
paisuttaa piirroksen noin 2.75e11 pt:n kokoiseksi — on **conformant** graphviz
16.1:ssä ja sen hyväksyntä on poistettu: porttaus kaventaa nyt sivukoon samoin kuin
natiivi `ROUND`-muunnos (`47f3165d`) ja rakentaa sivuleikkeen `setup_page`-järjestyksessä
(`da6c4a53`). Alla olevat mekanismikappaleet kuvaavat alkuperäisen eron.

**Mitä tapahtuu.** C tallentaa `job->width` / `job->height` **`unsigned int`**-tyyppisinä
(`gvcjob.h:327-328`). Valtavan pistekoon `ROUND(...)` (`emit.c:1249-1250`)
ylivuotaa 32 bittiä ja kiertyy modulo 2³², ja SVG-taustajärjestelmä emittoi sen
**etumerkillisen** `%d`:n kautta (`gvrender_core_svg.c:258-259`) — joten C tulostaa
`height="-425618343"`. Porttaus säilyttää matemaattisesti johdonmukaisen (kiertymättömän)
arvon. Jokainen muu arvo — solmuellipsin `cx/cy/rx/ry`, juuren `translate`, 
polygoni, tekstin `font-size` — on tavu tavulta identtinen; vain ylimmän tason `<svg>`:n
width/height eroavat.

**Miksi emme jahtaa sitä.** C:n 32-bittisen kokonaislukuylivuodon toistaminen ei ole
asettelukäyttäytymistä, jota kannattaisi porttata, ja syöte on rappeutunut. Palaa asiaan, jos upstream
korjaa ylivuodon (esim. levittää kentän tai rajaa koon).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Rappeutunut NaN-asettelu (`sfdp`, patologinen `repulsiveforce`) — SULJETTU {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Tila (2026-11-30): suljettu.** `2556` vastaa natiivia muodoissa `plain`,
`plain-ext`, `dot`, `xdot`, `svg` ja `json`
[#208](https://github.com/knowvah/dot-engine/issues/208):stä lähtien, ja sen
hyväksyntä on poistettu. Osio säilytetään historiallisena dokumentaationa.

**Luokka.** `repulsiveforce=100` (⇒ hylkivä voima käyttää `pow(dist, 101)`) ajaa
jousi-sähköratkaisijan **NaN:iin molemmissa moottoreissa**. Natiivi oraakkeli itse
emittoi kaikki solmu- ja kaarisijainnit arvona `nan` ja rappeutuneen rajaavan
laatikon. Eroa oli vain siinä, miten kumpikin puoli kirjoitti tämän asettelun
ulos.

**Mekanismi.** Tämä osio sanoi aiemmin, että C pyöristää `NaN`in `int`iksi. Se oli
väärin. `compute_bb` aloittaa laatikkonsa arvoista `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) ja kasvattaa sitä
funktioilla `fmin` / `fmax` (`expandbp` ja `expandbbf`,
`lib/common/geomprocs.h:45-66`), jotka palauttavat toisen operandin, kun toinen on
NaN. Mikään solmun laatikko eikä mikään splinen piste tule laatikkoon, joten se
säilyttää alkuarvonsa, ja siirto vasemman alakulman verran antaa
`bb="0,0,-4.295e+09,-4.295e+09"`. Porttaus aloitti arvosta ±Infinity, kasvatti
laatikkoa funktioilla `Math.min` / `Math.max` (jotka palauttavat NaN:n) ja palasi
nollalaatikkoon.

**Suljettu ([#208](https://github.com/knowvah/dot-engine/issues/208)).**
Porttauksen kaksi `compute_bb`-kopiota käyttävät C:n alkuarvoja ja funktioita
`fmin` / `fmax` ja vertaavat nimiöitä samoin kuin `addLabelBB`
(`src/common/compute-bb.ts`); `plain` tulostaa `nan`, `inf` ja `-0` kuten C:n
`%.5g` (`lib/common/output.c:71`). Kaaren piirto-operaatiot, jotka tämä osio myös
luetteli, eivät enää eronneet, kun #208 alkoi: `xdot` erosi vain kohdassa `bb` ja
taustapolygonissa. Sama muutos antaa natiivin NaN-asettelun neaton `mode=sgd`-tilassa,
kun termin kaksi solmua osuvat yhteen (`lib/neatogen/sgd.c:223-225` ei sisällä
nollatestiä; porttaus ohitti termin aiemmin).
Yksi ero tällaisessa asettelussa on avoin eikä sitä ole hyväksytty: kun nimiöllisen
kaaren jokainen piste on NaN, natiivi keskeytyy funktiossa `polylineMidpoint`
(`lib/common/splines.c:1224`) ja porttaus palauttaa tulosteen
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Porttauksen korjaukset, jotka tekivät tämän saavutettavaksi (ei pois jahdattu — aitoja vikoja).** Ennen
näitä porttaus ei päässyt edes rappeutuneeseen tilaan: (1) `armPow`
(`src/common/arm-pow.ts`) heitti poikkeuksen jokaisesta ei-pikapolun argumentista; se porttaa nyt
ARM `pow.c`:n koko erikoistapaushaaran, joten `pow(NaN, y) = NaN` kuten libm:ssä. (2)
`bezierClip` (`src/common/splines-geom.ts`) pyöri ikuisesti NaN-ohjauspisteillä,
koska sen suppenemistesti oli C:n `while (ABS > .5)`:n naiivi negaatio
(ekvivalentti äärellisille arvoille, ei NaN:lle); se peilaa nyt C:tä täsmälleen ja
päättyy NaN:illa. Molemmat ovat C-uskollisia ja koskevat vain NaN-syötteitä.

---

### A7. `round()`-laatikkoseinän pyöristysraja (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Koskee:** `graphs-honda-tokoro` ja (lisätty 2026-07-28, uusi 905 kohteen
joukossa) sen `graphs/directed/`-sisar `tree-graphs-directed-honda-tokoro`
(molemmat structural-match, maxΔ ≈ 1 pt yksittäisellä kaarella `n012->n011`).
Sisar eroaa vain `samearrowhead`-attribuuteilla, jotka eivät vaikuta tämän parin
reititykseen — sen `n012->n011`-geometria on tavu tavulta identtinen hyväksytyn tunnisteen kanssa
sekä porttauksen että oraakkelin puolella, joten alla oleva mekanismi pätee sellaisenaan.

**Mikä eroaa.** `maximal_bbox`in pääkäytävälaatikon seinä päätyy sisäiseen
x=90:een C:ssä vs. x=89:ään porttauksessa kahden
`n012->n011`-rinnakkaiskaaren jaetulle `samehead`-portille. Jaetun portin rakenne (`buildSharedPort`) ja
rinnakkaisryhmittely ovat molemmat tavutarkasti yhdenmukaisia C:n kanssa; 1 px:n ero on puhtaasti
`round()`-pyöristysrajan artefakti — ~1e-14 ylävirran liukulukukohinaa
kääntää täsmälleen `.5`-rajalla olevan arvon naapurikokonaisluvuksi. Porttauksen
`maximal_bbox`-kaava jäljittelee jo täsmälleen C:n kaavaa.

**Miksi emme jahtaa sitä.** `round()` on primitiivi, jonka läpi jokainen korpuksen reititetty kaari kulkee;
sen rajakäyttäytymisen nykäisy tämän yhden tapauksen täsmäämiseksi on koko korpuksen regressioriski
1 px:n vuoksi kahdella kaarella — sama jaetun primitiivin rajoite kuin
kohdassa `bbox-class-control-hull-vs-curve` mainittu ohjausverhon pyöristys. Täysi diagnoosi:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-pyöristys vs. tiukka IEEE (`dot`) — SULJETTU {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Tila (2026-10-12): suljettu.** Tämän luokan alla ei enää hyväksytä yhtään
korpuksen tunnistetta; osio säilytetään historiallisena dokumentaationa. Molemmat
tunnetut tapaukset ovat **`conformant`**: `2620` (2026-07-11) ja `2646` (2026-10-12).

**Ratkaistu jokaisessa kohdassa (2026-12-13, #336).** Oraakkelin oman kääntäjän tuloste
luettelee jokaisen kerto-yhteenlaskun, jonka clang supistaa. Jokaisesta niistä, joka on
porttauksessa olevassa C-funktiossa, luettelo
(`plans/issue-336-fma-contraction/harness/ledger/`) kertoo, mitä porttaus tekee: se
yhdistää sen funktiolla `fma()` (`src/common/fma.ts`), jättää sen tavalliseksi, koska
tulo on tarkka, tai jättää sen yhdistämättä siellä, missä oraakkelin vektoroitu
pääsilmukka tekee niin. `fmin`/`fmax`-kutsut kulkevat tiedoston
`src/common/libm-fminmax.ts` kautta. `poly_init` oli yhdistetty jo ennen #336:ta.
Seuraava on historiaa.

**Luokka.** clang arm64 kääntää oraakkelibinäärin asetuksella `-ffp-contract=on`,
yhdistäen valitut kerto-yhteenlaskujonot yksittäisiksi FMA-käskyiksi;
porttaus ajetaan V8:lla, joka suorittaa tiukan IEEE-754-pyöristyksen. Bitti bitiltä
identtisillä syötteillä nämä ovat 1–2 ULP eri mieltä siinä lausekkeessa, jonka
kääntäjä päätti yhdistää. Kaksi tapausta tunnettiin, kahdessa eri kohdassa, kahdella
eri vahvistusmekanismilla:

- **2646** — ULP syntyi `Proutespline`n `points2coeff`/`solve3`
  -kuutioratkaisussa ja käänsi suoraan splinesovittimen juurimäärän.
- **2620** — ULP syntyi `poly_init`in polygonin kärkiulottuvuussilmukassa
  (solmun mitoitus), ja `ortho`n uskollinen relax-kohtainen
  int-typistys vahvisti sen alavirrassa yhtä kalliiksi labyrinttikäytävän tasapelin käännöksi.

**Suljettu: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Kolme smode-pitkän kaaren osuutta (`edge2575`, `edge3905`,
`edge15467`) päättyy esteseinälle yhdensuuntaisella tangentilla, joten
`splinefits`in leikkauskuutiolla on lähes kaksoisjuuri. `points2coeff` rakentaa
tuon kuution katastrofaalisen kumoutumisen kautta; oraakkeli yhdistää
`route.c:397-398` ja `solvers.c:43`, joten tiukka IEEE-porttaus sai eri
`solve3`-juurimäärän, valheellisen leikkauksen ja yhden ylimääräisen `a`:n
puolituksen (maxΔ 42.09). Aiempi päätelmä, että tämä oli palautumaton
(”ohjelmisto-FMA-emulointi koko splinesovittimessa”, osittainen korjaus kumottuna),
kumottiin: yhdistämiskohdat ovat äärellisiä ja luettelointikelpoisia. Porttaus
peilaa nyt jokaisen yhdistämisen kohdissa `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) ja sen inline-`solve2` (80, 85), ja
`solve3`/`solve2`/`solve1` on porttattu uudelleen C:n muotoon. Kaikki 42 432
tallennettua `Proutespline`-kutsua tiedostossa `2646` ovat bitti bitiltä identtisiä
oraakkelin kanssa (päiväkirjan rivi ”T7 land”). Alkuperäinen diagnoosi (mekanismin
osalta yhä voimassa): `plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Koskee (historiallinen):** `2620` (oli structural-match, maxΔ 585; 423 eroa
24 kaaripolulla + 22 nuolenkärjessä). **Muuttui yhdenmukaiseksi 2026-07-11**:
uskollinen `sgraph`in vierekkäisyyspuskurin vuoto + `chancmpid`in kaksisuuntaisen
sisältymisen porttaus (katso `.agent-notes/ortho-maze-circo-rca.md`) poisti
eron; hyväksyntämerkintä on poistettu ja tämä osio säilytetään
A8-luokan dokumentaationa.

**Mikä eroaa.** `ortho`-putki (`splines=ortho`) on tavutarkasti yhdenmukainen
C:n kanssa identtisillä syötteillä — todistettu injektoimalla C:n täsmällinen labyrinttisyöte
(koordinaatit, `xsize`/`ysize`) porttauksen ortho-vaiheeseen: 378/378 reititettyä
segmenttiä tulee ulos tavu tavulta identtisinä, joten `src/ortho`ssa ei ole vikaa.
Todellinen ero on 1–2 ULP labyrinttisyötteessä: solmun `ysize` (ja
ranksisäisen kertymän kautta `ND_coord.y`) laskettuna C:n `poly_init`in
polygonin kärkiulottuvuussilmukassa (`shapes.c`), joka asetuksella
`-ffp-contract=on` yhdistää `R.x += sidelength*cosx`:n FMA:ksi, joka on ~1
ULP suurempi kuin porttauksen tiukka IEEE-aritmetiikka (molemmat puolet toteuttavat
aritmeettisesti identtisen lausekkeen). `2620`:ssä on 173 murtoleveyksistä
polygonisolmua; kaikissa C ≥ porttaus 1–2 ULP:lla. Tuo ULP vahvistuu — ei
synny — `ortho`n Dijkstra-relaxissa, joka uskollisesti typistää
juoksevan etäisyytensä askeleittain (`sgraph.c:165`, porttauksessa peilattu
`Math.trunc`ina) painoilla, jotka on johdettu raakasolujen ulottuvuuksista
(`maze.c:257`). ULP-siirtynyt geometria kääntää yhtä kalliin käytävätasapelin
4 reititetylle kaarelle (polut + niiden nuolenkärjet); jäljelle jäävät erot
ovat näistä 4 käännöksestä seuraavaa ±1-raidan uudelleennumerointia.

**Miksi se tuolloin hyväksyttiin (osoitettu kontrolloidulla kokeella; historiaa).** Erillinen
C-työkalu, joka vaihtoi vain `-ffp-contract`ia, toisti molemmat puolet
poikkeavalla kuusikulmion kärjellä: `-ffp-contract=on` → `310.29250168188713`
(täsmää oraakkeliin), `-ffp-contract=off` → `310.29250168188707` (täsmää
porttaukseen), poikkeava operaatio eristettynä kärkeen `i=3`
(`R.x=-0.50000000000000011` yhdistettynä vs. `-0.5` yhdistämättä). Toinen
syötteeninjektiokoe (ainoa muuttuja: ortho-syötearvot) vahvisti
vahvistimen: porttauksen omalle `orthoEdges`ille C:n täsmällisten
`coord`/`xsize`/`ysize`n syöttäminen romahduttaa kaikki 4 käytäväeroa nollaan —
ortho-koodissa ei ole vikaa, se on vain herkkä (kuten C:n oma labyrintti-
kustannusreititys) 1–2 ULP:n siirtymälle syötteessään.
Aikanaan tämä hyväksyttiin käännösartefaktina; nyt porttaus yhdistää senkin.
Täysi diagnoosi: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emuloitu poikkeus (ei hyväksytty): `visibility.c:area2`.** Yksi yhdistämiskohta
TOISTETAAN bitti bitiltä eikä hyväksytä: pathplanin `area2` kääntyy `fnmul`+`fmadd`iksi
(täsmällinen ensimmäinen tulo − pyöristetty toinen), joten sen etumerkki ei ole 0 jokaiselle
segmentillä olevalle pisteelle, ei edes segmentin päätepisteeseen bitti bitiltä yhtä
suurelle kyselypisteelle. `src/pathplan/visibility.ts` yhdistää saman tulon, ja
`src/pathplan/triang.ts:area2Sign` ottaa etumerkin: tavallinen erotus ratkaisee, kun
tavallinen ja yhdistetty etumerkki todistettavasti täsmäävät, ja yhdistetty arvo ratkaisee
lähes-nollatapauksissa. graphviz!5265:een ([U12](#u12)) asti funktio oli `triang.c:ccw`, ja
`Pshortestpath` epäonnistui, kun tuo etumerkki pani päätepisteen kaikkien kolmioiden
ulkopuolelle (”destination point not in any triangle”): `makeMultiSpline` palasi silloin
tavalliseen reititykseen jokaiselle yhdistetylle 2-syklille.
[#450](https://github.com/knowvah/dot-engine/issues/450):stä lähtien alle 1e-6:n päässä
ulkopuolella oleva päätepiste saa lähimmän kolmion, kummallakin puolella.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm-trigonometrian 1 ULP → CDT:n samalle ympyrälle osuvan tasapelin käännös (`circo`/`twopi`-multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Luokka.** V8:n `Math.sin`/`Math.cos` eivät ole bitti bitiltä identtisiä Apple libm:n
`sin`/`cos`in kanssa (todistettu: 1 ULP:n ero kohdassa `2π·4.5/8`, yhdessä kahdeksasta
ellipsiesteen kulmakulmasta). V8:n trigonometrinen pyöristys riippuu myös suorittimesta ja Node-versiosta: tässä kulmassa Node 22–26 arm64:llä palauttavat 1 ULP:n verran pielessä olevan arvon, kun taas Node 26 x64:llä ja Node 20 arm64:llä palauttavat oikein pyöristetyn. Tämän kirjanpidon läpikäynnit ja RCA:t ajettiin oraakkelin rinnalla sen macOS arm64 -isännällä. `makeObstacle`n ympäri piirretyn 8-kulmion kulmat
perivät tuon ULP:n, joten kolmioreitittimen syötekoordinaatit eroavat
oraakkelin koordinaateista ≤6e-14:n verran. Symmetriset asettelut (yhtä suuret solmut rankilla/renkaalla)
tekevät reitittimen nelikulmioista **täsmälleen samalla ympyrällä olevia** reaaliaritmetiikassa,
joten täsmällinen incircle-predikaatti on veitsenterällä: syötteen ULP kääntää sen etumerkin,
rajoitettu Delaunay-lävistäjä kääntyy, ja käytäväpolygoni, joka epäonnistui
oraakkelissa `Pshortestpath`issa (”destination point not in any triangle” →
tavallisen splinin varareitti), onnistui portissa (tai päinvastoin). Tuloksena olevat
splinit erosivat ~0.2–0.5 pt. graphviz!5265:stä ([U12](#u12)) lähtien käytävä ei enää
epäonnistu sen vuoksi, että pyöristys panee kärjen ulkopuolelle, joten tämä luokan
vaikutus on poissa; kääntynyt lävistäjä voi yhä valita toisen käytävän. (Nyt suljettujen)
**A3**:n/**A8**:n sisar: palautumaton liukulukusiirrettävyysrajoite C:n lähdesemantiikan
alapuolella — täsmäys vaatisi Apple libm:n täsmällisen `sin`/`cos`-pyöristyksen
toistamista JS:ssä.

**16.1:n uusi perustaso.** Multispline-käytävän geometriasta puuttui clangin FMA-yhdistäminen
(ellipsin kulman radikandi, `mkCtrlPts`, `DIST` = sqrt(fmadd), `line_intersect`in
pistetulo); `f66ac638` (`fix(neato): mirror fma contraction in multispline routing
geometry`) peilasi sen. twopi:n ja neaton `241_0` — jotka tämä luokka oli selittänyt
alla olevalla samalle ympyrälle osuvalla tasapelillä — muuttuivat **yhdenmukaisiksi**
(hyväksynnät poistettu), ja sfdp:n `42`:lla ei osoittautunutkaan olevan tasapeliä
lainkaan (se on A1-drift, katso [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)).
fdp:n `241_0` muuttui myöhemmin **yhdenmukaiseksi** kolmioinnin toisen porttauspuolen korjauksen jälkeen (tahkon kärkien järjestys kaarenvaihdon jälkeen; katso fdp-kappale alla). circon `241_0` muuttui **yhdenmukaiseksi** korjauksella `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: arm64:llä V8:n `Math.sin(9π/8)` on 1 ULP:n päässä oikein pyöristetystä
libm-arvosta, mikä siirsi jokaisen ellipsiesteen yhtä kulmaa ja käänsi käytävän
(hyväksyntä poistettu). Porttaus lukee nyt kaikki yhdeksän kulma-arvoa isäntä-libm-taulukosta, joten tulos ei enää riipu ajoympäristön `Math.sin`:stä. sfdp:n `241_0` diagnosoitiin uudelleen samassa tehtävässä ja se on
nyt A1 (katso sfdp-kappale alla).

**Koskee:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 kaarinimiön sijaintieroa kukin — libm:n 1 ULP syntyy
`poly_init`in yksikkökärkitrigonometriassa (`hypot`/`atan2`/`sin`), asettaa yhden solmun
lasketun korkeuden ULP:n verran minimikokorajan yli, jolle oraakkeli osuu
täsmälleen, ja kaskadoituu `floor()`in kautta xlabel-R-puun latauksessa
yhdeksi nimiöehdokkaan käännökseksi. Oikein pyöristävän hypotin korjausta kokeiltiin ja
se KUMOTTIIN: se korjasi tunnisteen `2343` mutta regressoi `2168_3`:n, jonka
kahdeksankulmion mitoitus kulkee saman kutsun kautta, jossa oraakkelin arvo EI ole
oikein pyöristetty — mikään deterministinen hypot-politiikka ei täsmää oraakkeliin molemmilla).
`2168_1` kuului alun perin tähän luokkaan mutta muuttui
yhdenmukaiseksi, kun porttaus emuloi oraakkelin fp-yhdistettyä `ccw`:ta
(pathplan `triang.ts`): sen käytäväepäonnistuminen määräytyi FMA-yhdistetyn
`pointintri`n kärkipäätepisteen hylkäyksen mukaan, jonka porttaus toisti
bitti bitiltä, joten CDT-lävistäjän ULP-tasapeli ei enää ilmennyt siellä.
graphviz!5265:stä ([U12](#u12)) lähtien käytävä ei epäonnistu kummallakaan puolella, ja
`2168_1` vastaa natiivia neatolla, circolla, fdp:llä ja sfdp:llä.

**Miksi hyväksytty (palautumattomuus todistettu kontrolloidulla kokeella).**
CDT itse on vapautettu epäilystä: porttauksen `mkSurface` on GTS 0.7.6:n
inkrementaalisen lisäyksen uskollinen porttaus (`cdt.c`: 1→3-jako + rekursiivinen
`swap_if_in_circle`, rajoitekaaret luotu etukäteen ja vaihtamattomia,
`remove_intersected_*` + `triangulate_polygon` -rajoitteen pakotus), ja
erillinen C-työkalu, joka linkittää **todellisen GTS-kirjaston** ja jolle syötetään porttauksen
bittitarkat reitittimen syötteet, toistaa porttauksen kolmioinnin tahko tahkolta
(2168_1: 22/22; 241_0: 185/185). Incircle-determinantin täsmällinen rationaaliarvointi
kahdella syötejoukolla vahvistaa etumerkin käännöksen (+1 porttauksen
syötteillä, −1 oraakkelin syötteillä). Jäännösmuuttuja — 1 ULP:n
trigonometriaero — eristettiin vertaamalla `Math.sin`/`sin`in bittikuvioita
suoraan.

**Moottoriraidan hyväksyntä (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Twopi-/circo-**xdot-moottoriraidat**
(`parity-twopi.json` / `parity-circo.json`, natiivi `dot -K <engine>
-Txdot` -oraakkeli, `test/corpus/engine-walk.ts`, semanttinen piirto-operaatiovertailu
±0.01:llä — katso `test/golden/compare-xdot.ts`) tuovat esiin saman mekanismin
riippumatta yllä viitatusta dot-moottorin SVG-kartoituksesta: twopi `2239` (1
piirto-operaatioero — `_ldraw_`-kaarinimiön tekstisijainnin käännös, sama
`poly_init`in yksikkökärkitrigonometrian ULP kaskadoituen `floor()`-xlabel-
R-puuketjun kautta; `2343`, `share-b29` ja `windows-b29`, jotka alun perin hyväksyttiin
tämän merkinnän alla, *korjattiin* 2026-07-11 uskollisella fmadd-yhdistämisellä
`polylineMidpoint`issa — katso b29-perhettä käsittelevä kappale alla) ja circo `241_0` (41
piirto-operaatioeroa, Δ≈0.2 pt kaaren `1->2` reititetyssä bezierissä — sama
CDT-lävistäjän käytäväkäännös; päätöspäiväkirja, 2026-07-10 -merkintä ”CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **poistettu 2026-10-23** — yhdenmukainen, koska porttaus ottaa esteen
8-kulmiolle isäntä-libm:n `cos`/`sin`:in, katso 16.1:n uusi perustaso yllä). Hyväksytty moottoriraidan tasolla tiedoston
`test/corpus/accepted-divergences-engines.json` kautta, yhdistettynä
`PARITY-twopi.md`:hen/`PARITY-circo.md`:hen `parity-report.ts`llä — sama yhdistäminen,
jonka `accepted.ts` tekee dot-raidan `PARITY-dot.md`:lle.

**circo `2475_2` ja `2095_1` — samalla ympyrällä olevan closestNode-hypotin
tasapeli (korjattu).** Yhdessä tämän 10762 solmun graafin 28 solmun
komponentissa circon `getRotation` (`circpos.c:73-92`) valitsee lähimpänä
asettelun origoa olevan lohkosolmun `hypot`in avulla päättääkseen alilohkon
kierron. Kaksi samalla ympyrällä olevaa solmua ovat käytännössä yhtä kaukana;
V8:n oikein pyöristävä `Math.hypot` ja Apple libm:n `hypot` pyöristävät tuon
etäisyyden 2 ULP:n päähän toisistaan, mikä kääntää tiukan `<`:n, valitsee eri
solmun ja kiertää/peilaa alilohkon ~20° (18 solmua liikkuu, enintään 296.7 pt;
muut 10744 solmua ovat bitti bitiltä identtisiä, samoin lohkopuu,
ympyräjärjestys ja jokainen `centerAngle`). `2095_1` osui samaan tasapeliin
(2197 piirto-operaatioeroa, kolme jäykkää lohkokiertoa). Molemmat olivat
hyväksyttyjä 2026-10-16 asti, jolloin lähimmän solmun haku siirtyi käyttämään
portin bittitarkkaa mallia Applen `hypot`-funktiosta
(`src/common/libm-hypot.ts`); nyt molemmat ovat yhdenmukaisia. Itsenäinen
toisto: `.agent-notes/circo-2475-590-repro.dot`; täysi juurisyyanalyysi:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — xlabel-R-puun vahvistama säteittäiskoordinaatin ULP.**
(Historiaa graphviz 16.1.2:sta alkaen: `2470` poistui kaikista moottoriläpikäynneistä
[renderöinnin ohituksen](#render-skip-16-1-2) mukana, ja sen rekisterimerkinnät on
poistettu. Natiivi `twopi` renderöi sen yhä.)

2470 on 140 kaaren graafi, jonka HTML-`<table>`-kaarinimiöt kasautuvat
lähes yhtenevien säteittäisten ankkureiden ympärille. Neato-perheessä kaarinimiöt sijoitetaan
ulkoisina nimiöinä ahneella xlabel-sijoittajalla (`label/xlabels.c`),
joka valitsee vähiten päällekkäisen ehdokaskulman Hilbert-järjestetyn R-puun kautta.
Porttauksen splinit ja solmukoordinaatit täsmäävät oraakkeliin emissiotarkkuudella
(nolla spliini-/solmu-/bbox-eroa jopa 1e-7:ssä), mutta yhden solmun säteittäinen
`ND_coord.y` eroaa ~2 ULP:n verran (Apple libm `sin`/`cos` vs. V8 `Math`) — selvästi
yhdenmukaisuusrajan alapuolella, mutta se ylittää `floor(pos.y − sz.y/2)`
-rajan täsmälleen kohdassa 0 funktiossa `objplpmks`, kääntäen kyseisen objektin R-puun suorakulmion
yhdellä yksiköllä. Hilbert-järjestyksen/puuryhmittelyn muutos saa `RTreeSearch`in karsimaan
eri haaran, joten ~140 nimiötä kukin napsahtaa naapuriehdokaskulmaan
(kukin ero kiinteä (+leveys, −rivinkorkeus) -askel). Sijoittaja, objektijärjestys,
suorakulmion pyöristys, `CombineRect` (joka uskollisesti peilaa C:n min-min-oikun) ja
int32-Hilbert-avain varmennettiin kukin uskollisiksi; ero on
ylävirran säteittäisen trigonometrian ULP, palautumaton samasta syystä
kuin twopi `1855`. Hyväksytty 2026-07-11; täysi juurisyyanalyysi:
`.agent-notes/twopi-2470-rca.md` (joka dokumentoi myös, että tunnisteen
aamuinen ”läpäisy” oli vanhentuneen oraakkelibinäärin artefakti, ei porttauksen
regressio).

**osage `1855` — esteen kärkien fp-contract-tahriutuminen (osage, korjattu).** Erillään yllä olevasta twopi
`1855`:n säteittäisestä peilimerkinnästä: osagella solmujen keskipisteet ovat bittitarkkoja
oraakkelin kanssa, ja 110 piirto-operaatioeroa ovat kolme esteitä kiertävää kaarta,
jotka on sijoitettu solmurivin peilipuolelle (X bittitarkka, Y peilattu).
Kahdeksankulmioesteen kärjet funktiosta
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) eroavat
C:stä 3–4 ULP, koska clangin `-ffp-contract=on` yhdistää `a·b±c`
-ketjut kohdissa `ellipse_tangent_slope`/`line_intersection` yksittäispyöristyksellä
FMA:iksi, kun V8 pyöristää jokaisen operaation: C:n yhdistetty pyöristys romahduttaa
kulmakärkien x-arvojen kuilusarakkeen yhdeksi bitti bitiltä identtiseksi doubleksi (täsmälleen kollineaarinen),
porttaus jakaa sen kahdeksi toisistaan 1 ULP:n päässä oleviksi arvoiksi. Se kääntää näkyvyyden
`clear()`-tangenttitestin — kuilu ei enää ole estetty — lisäten ~20
näkyvyyskaarta, ja Dijkstra ratkaisee ylös/alas-homotopiatasapelin
peilipuolelle. Kontrolloitu koe: C:n täsmällisten estekoordinaattien injektointi
muutoin koskemattomaan porttaukseen tuottaa **nolla** poikkeavaa
kaarta, vapauttaen laillisen järjestelyn, näkyvyyden, Dijkstran ja splinen
ketjun kokonaan epäilystä; pelkän C:n libm `cos`/`sin`in injektointi ei vaikuta mihinkään. Hyväksytty
2026-07-11; täysi juurisyyanalyysi: `.agent-notes/osage-spline-family-rca.md`. Korjattu
commitilla `af7e291b`, joka mallintaa oraakkelin yhdistetyt kerto-yhteenlaskut:
2026-12-16:n ajossa osagen `1855` läpäisee xdot-, json- ja plain-muodoissa, joten sen
moottorien, jsonin ja plainin merkinnät on poistettu. Sama ajo poistaa json-merkinnät
fdp:n tunnisteilta `2183`, `56` ja `graphs-viewport`, jotka ovat nyt yhdenmukaisia.

**b29-perhe (twopi, korjattu).** Neljällä b29-variantilla oli yksi yhteinen veitsenterä:
`EqmtTyp`-kaarinimiö (`Node14732->Node14731`) oli täsmällisessä placeLabels-
puolenvalinnan tasapelissä, jonka lopputulos riippui ympäröivien objektien 1 ULP:n
twopi-asetteluajelehtimisesta. Uskollisella fmadd-yhdistämisellä `polylineMidpoint`issa
(states-perheen korjaus, 2026-07-11) porttauksen nimiöankkurista tuli bitti bitiltä
identtinen oraakkelin kanssa, mutta tasapeli ratkesi silti vastakkain kahdella neljästä
variantista (`graphs-b29`, `linux.i386-b29`), kun taas kaksi muuta (`share-b29`,
`windows-b29`) olivat yhdenmukaisia — ja `2343`:n hyväksytty A9- nimiöero poistui
kokonaan. Raja: 1 piirto-operaatio, Δ12 pt nimiön y. 2026-10-20 jokainen
Bezier-evaluointi portissa alkoi kulkea yhden yhdistetyn `bezier()`-funktion kautta,
kuten clang yhdistää graphvizin `Bezier`-funktion (`e37e72f0`). Se poisti ylävirran
ajelehtimisen: `graphs-b29` ja `linux.i386-b29` ovat nyt myös yhdenmukaisia, ja niiden
hyväksynnät on kumottu. Täysi juurisyyanalyysi: `.agent-notes/twopi-states-rca.md`.

Sama placeLabels-veitsenterä ilmeni **osage**-raidalla (hyväksytty 2026-07-11, täysi
juurisyyanalyysi: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` ja
`share-b29` (2 piirto-operaatioeroa kummassakin — yhden kaarinimiön x-ankkuri päätyy
arvoon 878.28 vs. 841.06, sijoitettuna symmetrisesti bitti bitiltä identtisen splinen
keskipisteen 859.67 ympärille, eli ±puolet nimiön leveydestä; nämä kaksi varianttia
peilaavat toisiaan) ja `1652` (2 piirto-operaatioeroa — kaksi kaarta kumpikin kääntää
yhden nimiöankkurin identtisen keskipisteen ympäri, toisen x:ssä ja toisen y:ssä, bitti
bitiltä identtisillä splineillä ja nuolenkärjillä; oraakkeli renderöi kokonaan, joten
tämä ei ole tunnettu natiivin aikakatkaisun epävakaus). Kaikissa tapauksissa kaaren
geometria oli bittitarkka ja vain nimiön puolenvalinnan tasapeli ratkesi vastakkain 1
ULP:n ajelehtineessa ympäristössä. Yhdistetty `bezier()` 2026-10-20 (`e37e72f0`) poisti
myös tuon ajelehtimisen: kaikki kolme ovat nyt yhdenmukaisia, samoin hyväksymätön osagen
`2371`, ja niiden hyväksynnät on kumottu.

Osage-raidalla on `polypoly`-kolmikko (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; hyväksytty 2026-07-11, täysi juurisyyanalyysi
tiedostossa `.agent-notes/patchwork-tail-rca.md`): ainoa poikkeava operaatio on
paljas transsendenttifunktio `cos(π+θ)` vääristyneen nelikulmion suunnan 180
-kärjessä — V8:n `Math.cos` on oikein pyöristetty, kun taas Apple libm:n `cos` kantaa
±1 ULP:n argumenttiriippuvaisen virheen (joten vain libm:ssä `|cos(π+θ)| ≠
|cos(θ)|`); 1 ULP:n solmukokoero syöttyy packin `GRID`/`ceil`iin, kääntää
kehätasapelin, ja qsort sijoittaa kaksi komponenttia toistensa pakkaussoluihin —
jäykkä koko solmun vaihto ilman muoto- tai reititysvirhettä. Mikään
deterministinen uudelleenkirjoitus ei voi toistaa ei-oikein-pyöristävää libm-
transsendenttifunktiota, oppikirjamainen A9-muoto.

Sama mekanismi vahvistettiin 2026-07-28 suuremmalla sisarella
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, uusi
905 kohteen joukossa; 112 piirto-operaatioeroa, vain osage). Poikkeava operaatio
on identtinen solmun `9004` `cos(π+θ)`:n 1 ULP:n kohta — C:n ja porttauksen `bb.x`
-arvot täsmäävät alkuperäiseen juurisyyanalyysiin tavu tavulta — mutta tällä 76 solmun syötteellä
eteneminen kulkee osagen `arrayRects`in kautta: `acmpf` lajittelee pakkaussolut
raa'an `width+height`-summan mukaan, ja libm:n 1 ULP korkeampi leveys saa
`9004`:n lajittumaan tiukasti kiertyneiden sisarustensa `9000/9002/9006` edelle, kun taas
V8:n oikein pyöristetty arvo jättää täsmällisen nelisuuntaisen tasapelin epästabiilille
qsortille järjestettäväksi toisin — eri rivijärjestyssolut, `9002`/`9006`
-vaihto ja sarakeleveyden `fmax`-kaskadi siirtävät 8 naapuria x:ssä.
Porttauksen oman `arrayRects`in syöttäminen C:n solmukoilla vs. porttauksen solmukoilla
toistaa ajon 10 siirtynyttä solmua tavu tavulta täsmäävin x-delta-arvoin,
sulkien kausaaliketjun.

Kaksi muuta moottoriraidan tapausta juurisyyanalysoitiin ja hyväksyttiin 2026-07-11
(täysi juurisyyanalyysi: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 piirto-operaatio-
eroa, jotka selitettiin silloin samalla CDT:n samalle ympyrälle osuvalla
incircle-tasapelillä kuin yllä oleva circo-merkintä; **poistettu käytöstä graphviz
16.1:ssä** — se on `f66ac638`:sta lähtien conformant, joten 14 pisteen vs. 8 pisteen
käytäväkäännös oli peilaamaton FMA-yhdistäminen, ei tasapeli) ja circo
`windows-tree` (10 piirto-operaatioeroa yhdellä viuhkakaarella — circon sijoitustrigonometria
asettaa `node2.y`:n yhden ULP:n verran arvon `node8.y` yläpuolelle täsmälleen symmetrisen
arvon 18.0 ympärillä, ja `closestSide`n dyna-pääportin valinta kääntää TOP/BOTTOM
tuossa täsmällisessä tasapelissä; solmusijainnit ja laatikot ovat muutoin bitti bitiltä identtiset
oraakkelin kanssa; **poistettu 2026-10-18** — se on yhdenmukainen, koska porttauksen DIST2 käyttää clangin yhdistettyä muotoa, joka ratkaisee tämän tarkan tasapelin kuten C).

**sfdp-moottoriraita — `241_0` (luokiteltu uudelleen A9 → A1, 2026-10-23; poistettu
2026-12-24).** graphviz!5265:stä ([U12](#u12),
[#450](https://github.com/knowvah/dot-engine/issues/450)) lähtien siinä ei ole yli
0.01 pt:n eroa: alla kuvattu ajelehtiminen on yhä olemassa ja siirtää vain viimeisiä
numeroita, koska molemmat puolet reitittävät nyt graafin jokaisen käytävän (natiivi vie
neljä päätepistettä uuden haaran kautta). Kappaleen loppuosa on historiaa.
<a id="a9-sfdp-fp-ties"></a> sfdp-xdot-moottoriraita (`parity-sfdp.json`,
natiivi `dot -Ksfdp -Txdot`, ±0.5) luetteli täällä `241_0`:n CDT:n samalla ympyrällä
olevana incircle-tasapelinä. `fix(T28)` diagnosoi sen uudelleen instrumentoidulla
natiivilla sfdp:llä:

- `241_0` — 7 piirto-operaatioeroa kaarella 1->2 (`ptCount 8 vs 20`). Asettelu ajelehtii
  ensimmäisestä hylkivän voiman termistä, jossa macOS-libm:n `pow(dist, 2)` palauttaa
  1 ULP:n oikeaa pyöristystä vähemmän (karkein taso, iteraatio 22; katso isäntä-libm:n
  `pow`-merkintä asettelun uskollisuusaukkojen alla), ja adaptiivinen jäähdytys vahvistaa
  sen veitsenterä-sijainneiksi, joissa kaari 1->2 reititetään toisin. Natiivien
  `pow`-arvojen injektointi tekee jokaisesta jälkirivistä ja lopullisesta xdotista
  identtisen. Injektoiduilla sijainneilla nähty reitityksen jäännös oli osittain
  injektion artefakti ja osittain V8:n `Math.sin(9π/8)` (arm64:llä 1 ULP pielessä) esteen 8-kulmiossa, jonka
  porttaus nyt ottaa isäntä-libm:stä (korjaus, joka teki myös circon `241_0`:n
  yhdenmukaiseksi). Jäljelle jäi A1-drift.

> **sfdp:n `42` luokiteltiin uudelleen A9 → A1-drift (graphviz 16.1 -synkronointi).**
> Se oli lueteltu täällä CDT-/libm-incircle-tasapelinä. Missio löysi muuta
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): entinen käytäväkäännös oli
> porttauspuolen FMA-virheporttaus multispline-käytävän geometriassa, korjattu
> `f66ac638`:lla (`fix(neato): mirror fma contraction in multispline routing
> geometry`); natiivien sijaintien injektoinnilla porttaus toistaa nyt natiivin xdotin
> täsmälleen. Jäljelle jäävä jäännös (solmusiirtymät 0.06-0.65 pt) on iteratiivista
> ajelehtimista, jonka sai alkunsa yhdestä 1 ULP:n erimielisyydestä Apple libm:n
> `pow(dist, 2)`:n ja porttauksen ARM-`pow`:n välillä karkeimmalla tasolla,
> vahvistuneena hienommilla tasoilla — A1 (katso
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` luokiteltiin uudelleen A9 → A1-drift (2026-07-22).** Se oli aiemmin lueteltu
> täällä ”hypot-sisarena” (alle 0.7 pt:n ajelehtiminen tyhjännimisen
> solmun `""->"4"` kaarilla). Tuo jäännös oli **työkaluartefakti**: attribuutioinjektorin
> `GVTS_POS`-regex vaati ≥1 nimimerkkiä, joten `""`-nimistä solmua ei
> koskaan injektoitu ja se veti mukanaan kaksi siihen liittyvää kaarta. Kun injektori korjattiin
> täsmäämään tyhjiin nimiin (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), sfdp `2095`
> injektoituu **0 jäännökseen** — puhdasta voima-ajelehtimista, jonka laskettu A1-drift-
> luokka kattaa, ei reititys-FP-tasapeli. Sen tunnistekohtainen hyväksyntä poistettiin tiedostosta
> `accepted-divergences-engines.json`. (Sama havainto kuin fdp `2095` alla.)

**Tuore kontrolloitu koe (2026-07-21).** Natiivi-vs-V8-`hypot`-luotain
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): järjestelmän C-`hypot`in
kääntäminen ja vertailu Noden `Math.hypot`iin edustavilla litteän kaaren poikkeamasyötteillä näyttää 1 ULP:n
eron 2:ssa 6:sta (Δ 7.1e-15 ja
5.7e-14) — jakokynnyksen veitsenterä, joka kääntää alajaon määrän.
Palautumaton: mikään siirrettävä hypot ei toista Apple libm:ää (`arm-pow.ts`
-ennakkotapaus samalle rajalle). `sfdp.241_0`, joka oli aikoinaan hyväksytty tässä luokassa,
oli A1-drift T28:sta lähtien ja on poistettu (katso yllä). `sfdp.42` **ei** kuulu tähän
luokkaan: sen rekisterimerkintä on A1 (`comparisons/sfdp-42.md`), eikä yllä oleva
luotain selittänyt sitä.

**fdp**-xdot-moottoriraita (`parity-fdp.json`, natiivi `dot -Kfdp -Txdot`,
±0.5) näytti aiemmin saman graafin, `241_0`, tähän luokkaan kuuluvana: kun
oraakkelin täsmälliset reititystä edeltävät sijainnit injektoitiin, yhdelle
kaarelle (`0->1#0`, maxΔ 3.39 pt) jäi 11 numeerista `unfilled_bezier`-eroa, ja ne
selitettiin samalle ympyrälle osuvalla incircle-tasapelillä. Tämä selitys oli
väärä. `fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) löysi porttauspuolen
virheen: GTS:n `swap_if_in_circle` rakentaa kaksi uutta tahkoaan muodossa
`gts_face_new(en, e5, e2)` ja `gts_face_new(en, e3, e4)` (`cdt.c:509-511`), ja
`gts_triangle_vertices` lukee tahkon sen kaarijärjestyksestä, joten natiivi
luettelee ne muodossa (v3, v4, v2) ja (v4, v3, v1); porttaus tallensi molemmat
yhden paikan verran kierrettyinä, ja multispline-reitittimen `triCenter` summasi
kärjet tässä järjestyksessä. Kun järjestys on korjattu, fdp:n `241_0` täsmää
natiiviin kaikilla raidoilla (xdot läpäisee, json yhdenmukainen, plain ja stderr
yhtä), ja sen merkinnät tiedostoissa `accepted-divergences-engines.json` ja
`accepted-divergences-json.json` on poistettu. fdp:n `2095` sitä vastoin on **A1-drift, ei A9**: yksittäisen
tyhjännimisen solmun injektointi (kun attribuutioinjektori oli korjattu täsmäämään
`""`-nimisiin solmuihin) romahduttaa sen jäännöksen nollaan — aiempi ”A9-häntä” oli
injektoimaton tyhjä solmu, joka veti mukanaan siihen liittyviä kaaria. Sfdp:n `2095`-hyväksyntä
oli sama sokea piste — tuore sfdp-attribuution uudelleengenerointi (2026-07-22) korjatulla
injektorilla vahvisti, että sekin injektoituu 0:aan, ja sen hyväksyntä poistettiin (katso
yllä oleva `2095`:n uudelleenluokitusta koskeva huomautus).

**sfdp `2168_3` — Apple-libm:n `sin` 1 ULP tiedostossa `poly_init` (ratkaistu 2026-12-24).** graphviz!5265:stä ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) lähtien molemmat puolet reitittävät kaaren eivätkä tulosta mitään, ja xdot on tavutasolla sama; `sin`-ero on yhä olemassa eikä muuta mitään tulostetta. Kappaleen loppuosa on historiaa. **Koskee:** sfdp `2168_3` (vain stderr: portti tulostaa yhden ylimääräisen `Pshortestpath`-varoituksen; xdot-moottoriradan läpikäynti läpäistään, koska molemmat puolet palaavat suoriin viivoihin). **Mikä eroaa:** `shapes.c:2329` laskee `temp = GAP / sin(gamma)` (portti `src/common/poly-sizing.ts:379`); kun gamma = 1.0092081171617377, macOS-libm palauttaa 0.8464104077694533, V8 oikein pyöristetyn arvon 0.8464104077694532 (1 ULP). Ero etenee multispline-reitittimeen (`neatosplines.c:428,444` → `multispline.c:598`) reitittimen pisteenä 10/18, y 28.391789367446776 vs. …78; samaympyräinen puolisuunnikas (pisteet 9, 10, 15, 16) kolmioidaan silloin toisella Delaunay-lävistäjällä, jolloin kaaren 1 käytäväpolygoni eroaa ja `Pshortestpath` epäonnistuu portin polygonilla. **Miksi hyväksytty:** kontrolloitu koe, jossa syötetään vain tämä `sin`-arvo, tekee stderristä, kolmioista, polygoneista ja xdotista natiivin kaltaisia (pelkkä `atan2` ei); sfdp-sijainnit ovat bitintarkasti samat, ja incircle-predikaatti, pathplan, `makeObstacle`-hypot sekä ääriviivarenkaan laskentajärjestys on suljettu pois. Vastaavuus vaatisi Applen `sin`:n bittitarkan mallin, jonka lähdekoodi ei ole julkinen; mikään siirrettävä koodi ei voi toistaa sitä (sama raja kuin `arm-pow.ts`-ennakkotapauksessa). **Todiste:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), rivi 2026-10-20 T13.

---

### A10. V8:n `Map`-kokoraja polyomino-pakkauksessa (`2784`, viisi pakkaukseen perustuvaa moottoria) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Tila graphviz 16.1.3:ssa: voimassa, mutta poistettu läpikäynneistä ja ilman merkintöjä
2026-12-25:stä lähtien** (tämän osion viimeinen kappale). 16.1.3 saturoi sivukoon
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), ja niin tekee porttikin, joten `2783` ja `2784`
ovat conformant `dot`-kyselyssä. Itse raja on ennallaan. Portti heittää virheen
`Map maximum size exceeded` molemmilla tunnisteilla, kaikilla viidellä moottorilla,
muodoissa xdot, `json` ja imagemap (30 ajoa 30:stä, 2026-12-14). Paikattu
16.1.3-oraakkeli valmistuu: syötteellä `2783` moottorilla `circo` se tulostaa askeleen
2147483647 ja 2 011 656 764 solua, samat luvut kuin portti saavuttaa, käyttäen 68,4 Gt
resident-muistia (2026-12-15).

Tämän osion loppuosa kuvaa graphviz 16.1.2:ta.

**Koskee:** `2784` ja `2783` moottoreilla `circo`, `twopi`, `neato`, `fdp` ja `sfdp`.
Porttaus heittää virheen kaikkien viiden moottorin xdot-, `json`- ja
imagemap-läpikäynneissä. `plain`-läpikäynneissä natiivi oraakkeli itse ei valmistu
läpikäynnin 300 sekunnin budjetin puitteissa, joten nuo rivit ovat oraakkelivirheitä
(poikkeus on `2783` moottorilla `sfdp` `plain-ext`: natiivi valmistuu ja porttaus
heittää virheen). Natiivilta kestää näillä syötteillä 180–410 sekuntia, joten
`json`- tai imagemap-rivi voi kuormitetulla koneella näkyä myös oraakkelivirheenä.
Moottoreilla `dot`, `osage` ja `patchwork` molemmat läpäisevät.

`2783`:lla on sama muoto kuin `2784`:llä, ja se tuli läpikäynteihin graphviz 16.1.2:ssa.
Versiossa 16.1.2 sen 15 porttausvirherivillä ei ollut rekisterimerkintää, joten
kojelaudat näyttivät ne hyväksymättöminä porttausvirheinä; samoin `2784`:n `json`-rivit moottoreilla
`twopi`, `neato`, `fdp` ja `sfdp`. `1ac8efd5`:stä yllä mainittuihin 16.1.3:n
merkintöihin asti yhdelläkään 30 rivistä ei ollut sellaista.

**Mitä tapahtuu.** `lib/pack/pack.c` tallentaa komponentin varaamat solut
`PointSet`iin. Tiedostossa `2784` (yksi 3e16 pt korkea solmu, `splines="ortho"`)
uskollinen kokonaislukuaritmetiikka `step`/sijoittelulle vaatii 2 011 656 764 solua;
natiivi 16.1.0 valmistuu 482 sekunnissa käyttäen 67.3 GB resident-muistia (101 GB
huippu). Porttauksen `PointSet` on JavaScript-`Map`, jonka V8 rajaa 2^24
alkioon, joten se heittää `Map maximum size exceeded`.

**Miksi hyväksytty.** Koodin alapuolinen ajoympäristön rajoite, ei looginen aukko;
syynä on `97fcccd8`:n uskollinen aritmetiikka (ennen sitä porttaus laski pienen,
väärän asettelun eikä koskaan saavuttanut rajaa). Hyväksytty lopputulos on heitetty
virhe `diverged`-tuomion sijaan, joten 2026-12-26:een asti tiedostojen
`accepted-divergences-engines.json`, `accepted-divergences-json.json` ja
`accepted-divergences-map.json` merkinnät ilmoittivat `verdict: "port-error"`
ehdolla `errIncludes: "Map maximum size exceeded"`. Todiste:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Poistettu läpikäynneistä 2026-12-25:stä lähtien.** Molemmat tunnisteet ovat tiedostossa
`test/corpus/engine-exclusions.json` näiden viiden moottorin kohdalla: natiivi tarvitsee
minuutteja ja noin 65 Gt joka kerta tämän rajan vahvistamiseen. Niiden
rekisterimerkinnät on poistettu. Muunlainen virhe näillä tunnisteilla ei enää näkyisi
läpikäynneissä.

### A11. GTS:n Delaunay-pintojen järjestys rappeutuneella syötteellä — SULJETTU {#a11-gts-delaunay-face-order-on-degenerate-input}

[U13](#u13) sulki tämän: oraakkeli kolmioi ilman GTS:ää ja antaa tahkonsa yhdessä kiinteässä
järjestyksessä, jota portti noudattaa ([#433](https://github.com/knowvah/dot-engine/issues/433)).
GTS numeroi tahkot osoitinavaimisen taulukon järjestyksessä, joten natiivin oma järjestys
vaihtui ajosta toiseen: 60 ajoa yhdellä rappeutuneella syötteellä antoi 22 tulostetta.
`test/triangulation/oracle.test.ts` vertaa tahkoja C:n tahkoihin järjestyksessä.

### A12. Ei etuliitettä `<stdin>: ` lekseriviesteissä {#a12-no-stdin-prefix-on-lexer-errors}

**Koskee:** Lekserin (`aagerror`) stderriin ilmoittamat DOT-syntaksivirheet.

**Mikä eroaa.** Natiivi `dot`-CLI tulostaa vakiosyötettä lukiessaan `<stdin>: syntax error in line N …`; portti tulostaa saman viestin ilman etuliitettä `<stdin>: `.

**Miksi hyväksytty.** `aagerror` (`lib/cgraph/scan.l:157`) lisää `InputFile: ` vain, kun `InputFile` on asetettu. CLI asettaa sen arvoon `<stdin>` vakiosyötettä luettaessa; kirjastosisäänkäynti `agmemread`, jota portti peilaa, jättää sen asettamatta eikä tulosta etuliitettä. Portilla ei ole CLI:tä, joten sillä ei ole `InputFile`-arvoa raportoitavaksi. stderr-luotain normalisoi etuliitteen vertailussa.

### A13. Vapautettu täyttöväri `_background`-toistossa (svg) — SULJETTU {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 vapauttaa liukuväri-`bgcolor`in pysäytysvärit vasta sen jälkeen, kun
`emit_xdot` on toistanut graafin piirto-operaatiot, ei ennen (upstreamin issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Operaatio, jolla ei ole omaa
täyttöväriä, tulostaa nyt myös natiivin tulosteessa liukuvärin ensimmäisen
pysäytysvärin, kuten portti on aina tehnyt. `src/gvc/emit-xdot.test.ts` ja
`draw-replay-a13` vertaavat näitä kahta täsmällisesti.

### A14. Yksi apukaari jokaista sisarklusteriparia kohden (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Koskee:** `2475_1` moottorilla `dot`, graafi jossa on 5 711 sisarklusteria. V8:n oletuskeolla (4 192 MB viitekoneella) porttauksen renderöinti päättyy virheeseen `JavaScript heap out of memory`, joten dot-kartoitus antaa tälle yhdelle tunnisteelle suuremman keon (`PORT_HEAP_MB` tiedostossa `test/corpus/survey.ts`).

**Mitä tapahtuu.** `separate_subclust` (`lib/dotgen/position.c:454`) lisää x-koordinaatin rajoitegraafiin yhden apukaaren jokaista sellaista sisarklusteriparia kohden, jonka `rank`-välit menevät päällekkäin, ja ne kaikki pysyvät varattuina kutsuun `remove_aux_edges` asti. Tiedostossa `2475_1` jokainen pari menee päällekkäin: 16 304 905 kaarta. Natiivi 16.1.0 käyttää kuhunkin noin 423 B, ja sen huippu on 8.41 GB resident-muistia. Porttaus rakentaa samat kaaret samassa järjestyksessä (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Miksi hyväksytty.** Kasvu on C-algoritmin omaa, neliöllistä sisarklusterien määrän suhteen, ja jo natiivin huippu yksin on kaksinkertainen V8:n oletuskekoon nähden. Porttauksen oma osuus on poistettu: apukaari maksoi aiemmin 995 B, koska jokaisella oli lisäksi kaksi `Port`-oliota ja tyhjä attribuutti-`Map`; nyt se maksaa 458 B. Taulukossa `cN` on tiedoston `2475_1` N ensimmäistä klusteria, ja jokainen solu kertoo resident-muistin huipun ja ajoajan.

| Syöte | Klusteriparit | Natiivi 16.1.0 | Porttaus ennen korjausta | Porttaus |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Todiste: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Värimerkkijonojen escapointi svg:n `fill=`- ja `stroke=`-attribuuteissa {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Koskee:** svg-tuloste värilistalle, jonka ensimmäinen alkio on tunnettu värinimi ja jonka myöhemmät alkiot sisältävät merkin `"`, `&`, `<` tai `>`, pistesolmun täytössä tai nuolenkärjen täytössä, esimerkiksi `fillcolor="red:\" onclick=\"x"`.

**Mikä eroaa.** svg:ssä tunnettu värinimi säilyttää koko listamerkkijonon, ja natiivi kirjoittaa sen raakana attribuuttiin (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), joten `"` päättää attribuutin ja `onclick="x"` muuttuu omaksi attribuutikseen: `<ellipse fill="red:" onclick="x" …>`. Portti XML-escapaa merkkijonon: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Tekstin täyttö (`svg_textspan`) escapataan samoin. Värimerkkijono ilman näitä neljää merkkiä kirjoitetaan tavu tavulta samoin kuin natiivi sen kirjoittaa.

**Miksi hyväksytty.** Tämä on tietoturvakorjaus, joka tehtiin ylläpitäjän ratkaisulla (#319, 2026-12-11) säännön ADR-0003 sijaan, jonka mukaan vain mukana kannettu upstream-korjaus saa muuttaa portin käyttäytymistä: natiivin tuloste antaa epäluotettavan DOT:n lisätä SVG:hen attribuutteja, kuten tapahtumankäsittelijöitä. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` lukitsee escapatun tulosteen koettimelle `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Vajaa merkki xdot-merkkijonon lopussa pudotetaan {#a16-partial-character-in-an-xdot-string}

**Koskee:** käsin tai toisella työkalulla kirjoitettu xdot-teksti, kun merkkijonon tavumäärä päättyy monitavuisen merkin sisään. Tällainen teksti tulee kolmesta paikasta: `_background`, tallennettu piirtoattribuutti, jonka `-Tjson` lukee takaisin (esimerkiksi `_tldraw_`), ja sellainen, jonka `getDrawOps` lukee, koska renderöijä ei korvannut sitä (esimerkiksi näkymättömän solmun `_draw_`). Graphviz ei koskaan kirjoita tällaista tavumäärää. Yhdenkään korpuksen syötteen ei tiedetä sisältävän sellaista.

**Mikä eroaa.** Merkkijono päättyy viimeiseen kokonaiseen merkkiinsä. Natiivi (`lib/xdot/xdot.c:parseString`) säilyttää myös seuraavan merkin ensimmäiset tavut, jotka eivät ole kelvollista UTF-8:aa: `T 1 2 0 5 1 -ÿ`:n teksti on portissa `""` ja natiivisti yksittäinen tavu `C3`. Viesti, joka nimeää merkkijonon, muuttuu sen mukana: syötteellä `S 5 -bold中` natiivi varoittaa, että tyyliä `bold` + `E4` ei tueta, ja portti lukee tuetun tyylin `bold` eikä tulosta mitään. Operaatioiden määrä ja jäsennysvirhelippu ovat samat: molemmat pysähtyvät tavumäärään ja pudottavat sen jälkeiset operaatiot ilman varoitusta.

**Miksi hyväksytty.** Ylläpitäjän ratkaisu asiassa [#330](https://github.com/knowvah/dot-engine/issues/330): operaatiovirta noudattaa C:tä, ja vajaa merkki pudotetaan. `src/xdot/parse-string-bytes.test.ts` kiinnittää sen libxdotin tulosteeseen.

### A17. Topologinen kalansilmä: äärelliset sijainnit, joissa C jakaa nollalla {#a17-topological-fisheye}

**Koskee:** Vain `@knowvah/dot-engine/topfish`, graafilla, jossa on yksi solmu, jonka solmut ovat kaikki samassa kohdassa tai samalla suoralla, tai jossa on niin monta solmua samassa kohdassa, ettei kokonaisella naapurustolla (enintään 41 kohdetta) ole laajuutta.

**Mikä eroaa.** Smyrnan `rescale_layout_polar` (`lib/topfish/rescale_layout.c`) jakaa asettelun korkeudella ja kunkin kohteen ympärillä olevien kaarten keskipituudella ja antaa NaN:n tai äärettömän, kun jompikumpi on 0. Portti antaa aina äärelliset sijainnit alueen sisällä. Se myös näyttää kohdistuspisteen omana kohteenaan, kun sen päällä on enemmän kuin `fineNodes` solmua, kun taas C voi yhdistää sen. Neljä asiaa, joilla ei ole vaikutusta siihen, mitkä kuvat ovat oikein, saavat portin kuvat eroamaan tietystä Smyrnan ajosta: naapurien järjestys (C:n järjestys seuraa muistiosoitteita), valinta samalla ympyrällä olevien pisteiden kahden lävistäjän välillä, satunnaisluvut (täällä kiinteät) ja alue, jota ei katkaista kokonaisluvuiksi.

**Miksi hyväksytty.** Katseluohjelma ei voi piirtää solmua kohtaan NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) luettelee jokaisen eron syineen. `test/topfish/oracle.test.ts` vertaa jokaista vaihetta C:hen ja kiinnittää, millä graafeilla C ei anna äärellistä sijaintia; `src/topfish/topfish.test.ts` tarkistaa portin sijainnit samoilla graafeilla.

### A18. Päällekkäisyyksien poisto: samalla ympyrällä olevien pisteiden Delaunay-kaaret — SULJETTU {#a18-delaunay-edges}

[U13](#u13) sulki tämän: oraakkeli noudattaa nyt samoja sääntöjä kuin portti ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), ja kaikki 14 hyväksyttyä xdot-riviä läpäisevät, samoin niiden `json`-, imagemap- ja `plain`-rivit. Yhtään merkintää ei ole jäljellä. 2026-12-23:sta ([#430](https://github.com/knowvah/dot-engine/issues/430)) siihen asti portti otti lävistäjän neljästä samalla ympyrällä olevasta pisteestä pieninumeroisimmasta, kun natiivi otti sen, johon GTS sattui päätymään, ja portti säilytti konveksin verhon kaaria, jotka GTS jätti pois. [Vertailusivu](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) säilyttää kirjauksen.

---

## Mukana kuljetetut upstream-korjaukset (U-sarja) {#u-series}

Yhdenmukaisuusoraakkeli on graphviz 16.1.3 sekä tiedoston `test/corpus/oracle-patches/`
paikat
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1:n korjaus yhdistettiin upstreamiin 16.1.3-tagin jälkeen commitina `e0c59b69a`
(graphviz 17.0.0). Mukana kulkeva paikka on nyt tuo yhdistetty commit poimittuna
16.1.3-tagin päälle.
Rivi liittyy U-sarjaan vasta, kun sen upstream-yhdistämispyyntö on jätetty (ADR-0003, D2);
paikka kulkee siitä lähtien mukana, ja portti noudattaa C-korjausta. Korjaus, joka on
olemassa vain forkin haarana tai forkin issuena, pysyy siellä, missä se on (esimerkiksi
kohdassa A15 tai osassa 10). U-sarjan merkintä ei ole hyväksytty ero: portti ja paikattu
oraakkeli ovat yhtä mieltä, ja paikka pudotetaan, kun korjaus päätyy kiinnittämäämme
julkaisuun.

U2–U4 otettiin mukaan 2026-12-12, ennen porttia
([#374](https://github.com/knowvah/dot-engine/issues/374)). Portti noudattaa U2:ta
[#376](https://github.com/knowvah/dot-engine/issues/376):sta lähtien, U3:a
[#377](https://github.com/knowvah/dot-engine/issues/377):sta lähtien ja U4:ää
[#378](https://github.com/knowvah/dot-engine/issues/378):sta lähtien.

| U# | Korjaus | Upstream (MR/issue) | Paikka | Tila | Pudotetaan, kun |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` muodoissa `-Tplain` ja `-Tplain-ext` ei enää lue vapautettua muistia, kun se tulostaa nimiön, joka ei tarvitse lainausmerkkejä ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | yhdistetty upstreamiin (17.0.0), kannettu versioon 16.1.3 | kun kiinnitys siirretään julkaisuun, joka sisältää commitin `e0c59b69a` |
| U2 {#u2} | Sekä klusterissa että tasojoukossa (rank set) oleva solmu poistuu klusterista, kumpi näistä kahdesta tuleekin syötteessä ensin, joten klustereita ja tasojoukkoja ei enää yhdistetä: `rank.c:collapse_sets` käsittelee tasojoukot ennen klustereita. Muuttaa tunnisteita 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 ja 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; portti noudattaa sitä [#376](https://github.com/knowvah/dot-engine/issues/376):sta lähtien | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U3 {#u3} | Joukko, joka on rajoitettu sekä ensimmäiselle että viimeiselle tasolle, pysyy ensimmäisellä varoituksen kera sen sijaan, että syntyisi sykli (`trouble in init_rank`): `rank.c:minmax_edges`. Joukko on ensimmäisellä tasolla arvoilla `min` tai `source` ja viimeisellä arvoilla `max` tai `sink`. Muuttaa tunnisteita 1328 ja 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; portti noudattaa sitä [#377](https://github.com/knowvah/dot-engine/issues/377):sta lähtien | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U4 {#u4} | `concentrate=true`: yhdistettyjen kaarten kärjet leikataan omaan solmuunsa, toistuvat kaaret klustereihin ja klustereista piirretään kerran, eikä kaaria solmun eri portteihin enää pudoteta. Muuttaa tunnisteita 2764, 2764_1, 2765, 2765_1 ja graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; portti noudattaa sitä [#378](https://github.com/knowvah/dot-engine/issues/378):sta lähtien | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U5 {#u5} | neato ei enää vapauta monikulmiota kahdesti eikä vuoda muistia, kun yksittäisen kaaren reititys epäonnistuu: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` ilman sen liitännäisen revisionumeron nostoa, `842a7cf1f`, `54fcdfaab`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; vain muistia, ei portattavaa | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U6 {#u6} | `mode=hier`, jossa ulottuvuuksia on enemmän kuin solmuja, ei enää kirjoita suuntavektorien yli: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; portti noudattaa sitä | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U7 {#u7} | `mode=KK` yhdessä valinnan `model=circuit` tai `model=mds` kanssa indeksoi matriisinsa solmun tunnisteella, ei järjestysnumerolla. `model=circuit` antaa nyt circuit-asettelun yhtenäisellä graafilla; aiemmin se aina varoitti ja käytti lyhimpiä polkuja: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; portti noudattaa sitä | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U8 {#u8} | fdp nollaa johdettujen solmujen osoittimet, kun se vapauttaa johdetun graafin, ja vapauttaa sen, kun klusterin asettelu epäonnistuu: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; porttikin nollaa ne, ilman muutosta tulosteeseen | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U9 {#u9} | `gvpack` pitää klusterikloonit poissa syötteen tietueista ja pysähtyy vain virheisiin, ei varoituksiin | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; `gvpack`-komentoa ei ole portattu | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U10 {#u10} | `TB_balance` laskee kaarten painot yhteen 64-bittisinä: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | yhdistetty upstreamiin, kannettu versioon 16.1.3; ei portattavaa: portti laskee painot yhteen double-lukuina, jotka eivät pyörähdä ympäri | kun kiinnitys siirretään julkaisuun, joka sisältää yhdistetyn korjauksen |
| U11 {#u11} | Prism-päällekkäisyyksien poisto katsoo kahden solmun menevän päällekkäin vain, kun ne menevät. Graphviz 12.0.0:sta lähtien mitkä tahansa kaksi samankorkuisella kohdalla olevaa solmua laskettiin, olivatpa ne kuinka kaukana toisistaan tahansa, joten prism piti ne erillään eikä voinut kutistaa asettelua, jossa oli tilaa. NaN-sijainti ei enää kaada pyyhkäisyä: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | jätetty | kun sen sisältävä julkaisu on kiinnitetty |
| U12 {#u12} | Kaaren päätepiste, jonka pyöristysvirhe panee juuri reitityspolygonin ulkopuolelle (alle 1e-6), ei enää kaada `Pshortestpath`-funktiota: lähin kolmio ottaa sen. Aiemmin dot kadotti kaaren, ja muut moottorit piirsivät sen ja mahdolliset rinnakkaiset kaaret yhtä varapolkua: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` on nyt `area2`. Muuttaa tunnisteita graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record ja tree-graphs-directed-structs dotilla sekä osan tunnisteista 2168_1–2168_4, 241_0, 241_1, 42 ja tree-graphs-undirected-ngk10_4 circolla, twopilla, neatolla, fdp:llä ja sfdp:llä | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | jätetty; portti noudattaa sitä [#450](https://github.com/knowvah/dot-engine/issues/450):stä lähtien | kun sen sisältävä julkaisu on kiinnitetty |
| U13 {#u13} | Delaunay-kolmiointi ei enää käytä GTS:ää. Se on tarkka, ottaa lävistäjän samalla ympyrällä olevista pisteistä pieninumeroisimmasta ja antaa saman tuloksen joka ajolla. Sitä käyttävät prism-päällekkäisyyksien poisto, sfdp:n `smoothing` ja kaarten reititys esteiden ympäri, jossa toiset kolmiot voivat antaa toisen reitin: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; uudet `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Päättää A11:n ja A18:n | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029`–`0036` | jätetty (kolme viimeistä luonnoksina); portti noudattaa sitä [#433](https://github.com/knowvah/dot-engine/issues/433):sta lähtien | kun sen sisältävä julkaisu on kiinnitetty |

**U1:n historia.** Paikkaan 0001 asti vapautettu nimiö oli hyväksytty oraakkelin vika
(luokka A4, ”canon() use-after-free”). `canon` (`lib/common/output.c`) vapautti
`agstrdup`illa otetun viittauksen ennen kuin palautti merkkijonon, joten natiivi tulosti
tyhjän tai roskaa sisältävän nimiön tekstille, kuten `\N`, jota seuraa muuta tekstiä.
Portti tulosti oikean tekstin. Paikattu oraakkeli tulostaa senkin tekstin. 64 hyväksytystä
`plain`-merkinnästä, jotka nojasivat siihen, 57 on poistettu: jokainen tunniste jokaisella
moottorilla paitsi `graphs-b56`. 7 `graphs-b56`-merkintää jäivät uudella perusteella:
natiivi kirjoittaa tuon nimiön raa'an Latin-1-tavun, kun `charset=latin1`, ja portti
tulosti UTF-8:aa. #207 poisti myös nuo 7: tavusyötteellä portti kirjoittaa saman raa'an
tavun ([A5](#a5-invalid-input-bytes-encoding-representation)). Upstream korjasi vian sen
lähteellä: yhdistetty `e0c59b69a` saa `agstrcanon`in (`lib/cgraph/write.c`) palauttamaan
aina kutsujan puskurin, ja versiossa 16.1.3 tuo commit korvasi alkuperäisen
`output.c`-paikan.


## Odottavat 16.1.1-porttaukset {#pending-16-1-1-ports}

Oraakkeli siirtyi graphviz 16.1.0:sta versioon 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Jokainen alla oleva upstream-muutos siirtää joitakin id:itä pois portista, joka seuraa niissä yhä versiota 16.1.0, kunnes muutos on porttattu. Luvut tulevat uuden perustason luokittelusta (`plans/graphviz-16-1-1-rebaseline/classification/`), joka jäljitti jokaisen kahden oraakkelin välisen tuomion muutoksen syyhyn. Nämä eivät ole hyväksyttyjä poikkeamia: jokainen on avointa työtä omassa issuessaan.

| issue | upstream-muutos | id:t, jotka siirtyivät versiossa 16.1.1 | moottorit |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` ohittaa rankin, jonka saapuvat flat-reunat ovat rajoitettuja | 34 kartoituksen id:tä conformant → diverged (23) tai structural-match (11), niiden joukossa `2368` ja `2592`; `2854_1` ja `2855` eivät enää jumitu natiivissa ja ovat nyt conformant. Goldenit: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` ja 10 `pt-issue-*` fixturea (`test/golden/known-failing.json`) | `dot`; nämä 34 id:tä poistuvat myös jokaisesta moottorikierroksesta, joka ottaa kartoituksen conformant-id:t |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-segmenttien permutaatio libc:n `rand()`-funktiosta | 6: circo `1658` (nyt oraakkelivirhe), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` kirjoittaa reunat rungon solmujen jälkeen, luontijärjestyksessä | 2: `1514`, `1581` | `-Tdot`, `-Txdot` tuloste |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | layout epäonnistuu, kun apureuna on liian pitkä | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` laskee nimetyt ei-viereiset `other`-reunat abomination-rankille | 1: `2723` (natiivi kaatui versiossa 16.1.0; nyt se päättyy koodiin 1 ja SVG:hen, jota portti ei vielä tuota) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | hylkää polku, jonka laatikot ovat kaikki rappeutuneita | 1: `2778` (sama kuvio kuin `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | dokumentoimaton `compact`-attribuutti poistetaan | ei korpuksen id:tä; goldenit `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | loput 16.1.1:n käyttäytymismuutoksista | ei yhtään korpuksessa tai goldeneissa | — |


Syötteitä, jotka osuvat kuhunkin muutokseen, seurataan kohdassa [#148](https://github.com/knowvah/dot-engine/issues/148).

**Tila graphviz 16.1.2:ssa:** jokainen tämän taulukon issue on suljettu ja sen muutos porttattu. Taulukko säilytetään historiana. #158:n 34 id:tä, #160:n 4, `2783` (#164) ja 14 syötettä, jotka 16.1.1 lisäsi, ovat taas conformant moottorilla `dot` ja takaisin jokaisessa läpikäynnissä.

## Odottavat 16.1.2-porttaukset {#pending-16-1-2-ports}

Oraakkeli siirtyi graphviz 16.1.1:stä versioon 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Uuden perustason luokittelu (`plans/graphviz-16-1-2-rebaseline/classification/`) jäljitti
jokaisen muuttuneen tuloksen syyhyn. Vain kaksi upstream-muutosta siirtää korpuksen
tulosta: renderöinnin ohitus, jota kuvataan seuraavassa osiossa, ja `mapc`-muutos.
Kumpikaan ei ole hyväksytty ero. `mapc`-muutos on portattu
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` etsii nyt kaaren
päätepisteen nimen klusterikartasta ja säilyttää klusterin, kun `is_a_cluster` pätee, joten
päätepisteestä, joka nimeää `cluster=true`-klusterin tai kirjainkooltaan poikkeavan
klusterin, tulee klusterikaari, kuten natiivissa. Sen ainoassa korpuksen tunnisteessa,
fdp:n `2717`:ssä (natiivi kaatui 16.1.1:ssä ja renderöi 16.1.2:ssa), oli ylimääräinen
solmu `domestic_cats`; nyt se vastaa natiivin enemmistöasettelua muodoissa svg, xdot,
`-Tdot`, `plain` ja `json`, ja imagemap oli jo conformant. Natiivin `2717` on
epädeterministinen: 20 ajossa formaattia kohden se antaa toisen kahdesta asettelusta,
enemmistön 13 (`plain`) – 18 (`json`) ajossa
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Renderöinnin ohitusta ei ole
portattu ([#299](https://github.com/knowvah/dot-engine/issues/299)): portti säilyttää
libgvc:n käyttäytymisen ja renderöi asetteluvirheen jälkeen. Sen 26 `dot`-kyselyn
tunnistetta ja 5 moottorin tunnistetta ovat oraakkelivirheitä, ja sen 3 golden-tiedostoa
säilyttävät 16.1.1-viitteensä; katso [16.1.2:n renderöinnin ohitus](#render-skip-16-1-2).

Graphviz 16.1.2 lisää seitsemän syötettä. [#298](https://github.com/knowvah/dot-engine/issues/298)
otti niistä kuusi korpukseen: `2745`, `2762`, `2762_1`, `2764`, `2764_1` ja `2870_3`.
`2762`, `2762_1`, `2764` ja `2764_1` ovat conformant muodoissa svg, xdot, `-Tdot`, `plain`,
`json` ja imagemap; `2745` oli renderöinnin ohitus, kunnes paikattu oraakkeli otti
graphviz!5211:n ([U3](#u3)). `2764` ja `2764_1` ovat upstreamin syötteet
`conc_slope`-funktion varavaihtoehdolle, kun solmulla ei ole tulevia tai lähteviä kaaria,
jonka [#301](https://github.com/knowvah/dot-engine/issues/301) porttasi: noilla kahdella
syötteellä portti rajoitti silloin yhden kaaren loppukulmakertoimen kuten 16.1.2, ja
piirros oli sama, koska kulmakertoimen muotoilema reitin osa on kärkisolmun sisällä.
Yksikään tuloste ei tuolloin muuttunut korpuksen 21 `concentrate=true`-syötteellä (126
tunniste- ja formaattiriviä `dot`illa), nämä mukaan lukien. graphviz!5212:sta ([U4](#u4))
lähtien varavaihtoehtoon päätynyttä toistuvaa kaarta ei reititetä, joten kumpikaan syöte
ei enää yllä siihen. `2870_3` heitti virheen portissa, kunnes
[#300](https://github.com/knowvah/dot-engine/issues/300) porttasi muutoksen, joka korjasi
sen natiivisti (`flat_edges` ohittaa silmukat `other`-läpikäynnissä, joten nimiöity
tason 0 silmukka ei enää lisää tyhjää tasoa); se on nyt conformant samoissa kuudessa
formaatissa. Seitsemäs, `2760`, oli karanteenissa tilassa `oracle-crash`: natiivi 16.1.2
kaatuu sillä segmentointivirheeseen, ja upstream merkitsee sen testin odotetuksi
epäonnistumiseksi. Paikattu 16.1.3-oraakkeli renderöi sen ([U2](#u2)), ja portti vastaa
sitä samoissa kuudessa formaatissa
[#376](https://github.com/knowvah/dot-engine/issues/376):sta lähtien, joten
[#357](https://github.com/knowvah/dot-engine/issues/357) otti sen mukaan. Paikkaamaton
16.1.3 kaatuu sillä yhä segmentointivirheeseen.

[#298](https://github.com/knowvah/dot-engine/issues/298) otti mukaan myös kuusi syötettä,
jotka olivat karanteenissa tilassa `oracle-crash` mutta eivät kaada oraakkelia: `2746`,
`2761`, `2761_1` sekä kolme `tests/`-hakemiston ulkopuolista tiedostoa,
`tree-doc-infosrc-record`, `tree-doc-dotguide-structs` ja
`tree-graphs-directed-structs`. Natiivi 16.1.2 päättyy koodiin 1 jokaisella
asetteluvirheen vuoksi, joten kaikki kuusi olivat renderöinnin ohituksia; `2761` ja
`2761_1` renderöityvät siitä lähtien, kun oraakkeli otti [U2](#u2):n, ja kolme
`tree-*`-tunnistetta siitä lähtien, kun se otti [U12](#u12):n.

**Tila graphviz 16.1.3:ssa:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
ja [#314](https://github.com/knowvah/dot-engine/issues/314) on suljettu ja portattu, ja
[#299](https://github.com/knowvah/dot-engine/issues/299) on suljettu porttaamattomana
(renderöinnin ohitus, seuraava osio).

## 16.1.3-porttaukset {#pending-16-1-3-ports}

Oraakkeli siirtyi graphviz 16.1.2:sta versioon 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Uuden perustason luokittelu (`plans/graphviz-16-1-3-rebaseline/classification/`) jäljitti
jokaisen muuttuneen tuloksen syyhyn: 16.1.3:n muutokseen, porttauksen commitiin mainissa,
vanhentuneeseen rekisteriin tai natiivin vaihteluun. Kaksi upstream-muutosta siirtää
korpuksen tulosta. Kumpikaan ei ole hyväksytty ero; kumpikin on avointa työtä omassa
issuessaan, jota seurataan kohdasta [#363](https://github.com/knowvah/dot-engine/issues/363),
ellei sen rivi sano, että se on portattu.

| issue | upstream-muutos | id:t, jotka siirtyivät versiossa 16.1.3 | moottorit |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` ja `init_job_pagination` saturoituvat (`f9c0849b3`, `9602a6669`) | 2: `2783` ja `2784`, conformant → structural-match `dot`-kyselyssä. Molemmat poistuivat kaikista läpikäynneistä (56 riviä). Portattu: kumpikin vastaa taas natiivia `dot`illa, ja taulukot muuttuvat seuraavassa kyselyssä | `dot`; jokainen moottorin läpikäynti menettää ne |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp:n `deriveGraph` ja `genPorts` järjestävät solmut `ND_id`:n mukaan (`eb0eda57c`, upstream 2879) | 10 riviä 7 id:llä, kaikki oraakkelin epädeterministisiä versiossa 16.1.2 ja nyt deterministisiä. `1652`, `2108`, `2371` ja `2475_2` läpäisevät; `2475_1` poikkeaa ratkaisijan ajautuman vuoksi; `json`-muodossa `share-b124` on conformant ja `tree-doc-infosrc-plugins` hyväksytty. Portti järjestää jo luontijärjestykseen, kuten 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge`-painojen saturaatio (#359: portattu yhdessä muun `basic_merge`- ja `merge_oneway`-koodin kanssa. Graafi, jonka yhdistetyt painot ylittivät INT_MAX:n, heitti virheen ja piirtyy nyt. Muut painosummat pyörähtävät ympäri kuten natiivin summat [#403](https://github.com/knowvah/dot-engine/issues/403):sta lähtien: `merge_chain`, `group`-kerroin ja newrankin `merge`. Summa, joka pyörähtää negatiiviseksi painoksi, heittää 32-bittisen rajan virheen, kun natiivi kaatuu tai päättyy koodiin 1; katso [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background`-tekstioperaatiot; `parseString` ja escapatut kenoviivat (#361: jäsennys on portattu yhdessä [#330](https://github.com/knowvah/dot-engine/issues/330):n kanssa; tekstioperaatioita, joita se syöttää `_background`iin, ei piirretä ennen #360:tä); `pack` lukee `sortv`:n etumerkittömänä (#365: portattu. Negatiivinen `sortv` pyörähtää nyt ympäri ja järjestää komponenttinsa viimeiseksi, kuten natiivi; portti luki sen aiemmin arvona 0 ja järjesti sen ensimmäiseksi. Luku noudattaa macOS:n libc:tä, joka lukee luvusta enintään 512 merkkiä, ja glibc ei, joten Linuxissa käännetty oraakkeli lukee pidemmän `sortv`:n eri tavalla. dotin komponentit saavat `sortv`:n vain käyttäjän `_cc_<n>`-aligraafista, jota portti ei vielä käytä uudelleen, [#349](https://github.com/knowvah/dot-engine/issues/349)) | ei yhtään korpuksen läpikäynneissä tai golden-tiedostoissa | `dot`; xdot; xdot; `pack` |

### 16.1.3:n syötteet {#inputs-16-1-3}

Graphviz 16.1.3 lisää seitsemän syötettä: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` ja `xdot_slash_span`. Ne olivat karanteenissa tilassa `pending-input`, kunnes
[#357](https://github.com/knowvah/dot-engine/issues/357) otti ne mukaan yhdessä
tunnisteen `2760` kanssa (edellinen osio).

- **Conformant `dot`illa:** niistä kuusi sekä `2760` vastaavat paikattua natiivia 16.1.3:a
  muodoissa svg, xdot, `-Tdot`, `plain`, `json` ja imagemap.
  - `2753` ja `2754` ovat sama syöte kahdesti: `flat_edges` ja `nslimit1=0`.
  - `2880` käyttää asetusta `splines=ortho`.
  - `xdot_span` ja `xdot_slash_span` eivät piirrä `T`-operaatiota kummallakaan puolella.
    Upstreamin toinen vaihe syötteelle `xdot_slash_span` (`neato -n1`) odottaa
    [#399](https://github.com/knowvah/dot-engine/issues/399):ää.
- **`2750` `dot`illa:** natiivi päättyy koodiin 1 ilman tulostetta. Lopetus tulee
  kirjastosta, ei `dot`-komennon renderöinnin ohituksesta (seuraava osio):
  `lib/common/ns.c:x_cutval` ilmoittaa `Error: overflow when computing edge
  weight sum` ja lopettaa. Portti tulostaa saman rivin ja heittää `RenderError`-virheen
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Siksi sen kyselyrivi on `oracle-error`.
- **Muut moottorit:** seitsemällä muulla moottorilla kaikki kahdeksan tunnistetta
  vastaavat natiivia samoissa kuudessa formaatissa, paitsi nämä:

| id:t | moottori | ero | syy | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | kolmio piirtyy eri asentoon | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` funktiossa `spring_electrical_embedding` pyöristää lähes tasapelin eri tavoin macOS:n libm:ssä ja portin `pow`:ssa; `pcp_rotate` muuttaa ajautuman kierroksi | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | sijainnit ajautuvat enintään 0,037 pt | A1, sama `pow`:n lähes tasapeli | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Näillä kahdeksalla tunnisteella ei ole vielä kysely- eikä läpikäyntirivejä. Ne tulevat
kyselyyn ja läpikäynteihin ylläpitäjän seuraavassa täydessä ajossa. Luokittelu on
tiedostossa `plans/issue-357-corpus-1613-inputs/classification.md`.

## 16.1.2:n renderöinnin ohitus (ei porttata, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 säilyttää ohituksen; tämän osion luvut ovat versiosta 16.1.3.

Graphviz 16.1.2:sta lähtien komento `dot` ei renderöi, kun asettelu on ilmoittanut
virheestä (upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): se päättyy koodiin 1 eikä
kirjoita mitään. Graphviz 16.1.1 päättyi myös koodiin 1, mutta kirjoitti puolivalmiiksi
asetellun dokumentin. Portti renderöi nämä syötteet yhä, kuten 16.1.1 teki.

Ylläpitäjä ratkaisi [#299](https://github.com/knowvah/dot-engine/issues/299):n: ei
porttata. Asetteluvirheessä (`agerr` virhetasolla) natiivi `dot` 16.1.2 ei kirjoita mitään
ja päättyy koodiin 1. Portti renderöi piirroksen ja ilmoittaa virheen funktiolla
`console.error` tai `agseterrf`-funktiolla asetetulle käsittelijälle, kuten libgvc:n
`gvLayout` ja sen jälkeen `gvRender` tekevät. Ilmoitetun virheen jälkeen renderöity
piirros tulee asettelusta, joka epäonnistui kesken, joten se voi olla vajaa.

Ohjelma, joka haluaa `dot`:n ohituksen, voi rakentaa sen virheilmoituksesta: asenna
käsittelijä `agseterrf`-funktiolla, renderöi, palauta edellinen käsittelijä (kutsu
palauttaa sen) ja hylkää piirros, kun käsittelijä sai osan `"Error"`. Jokainen viesti
saapuu käsittelijälle osina: taso (`"Error"` tai `"Warning"`), sitten `": "` ja sitten
teksti. Käsittelijä on prosessikohtainen, ei renderöintikohtainen, ja se korvaa konsolin:
ilman käsittelijää virheet menevät funktiolle `console.error` ja varoitukset funktiolle
`console.warn`.

- Upstreamin muutos on komennossa, ei kirjastossa. Funktiossa `cmd/dot/dot.c:main` (rivit
  70–77 versiossa 16.1.2) syötegraafien silmukka kutsuu `agreseterrors()`-funktiota
  `gvLayoutJobs`in jälkeen ja kutsuu `gvRenderJobs`ia vain, kun se palauttaa 0. `-P`-haara
  (`gvPluginsGraph`, rivit 61–63) asettelee ja renderöi yhä ilman tarkistusta.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) palauttaa korkeimman virhetason, jonka
  `agerr` on nähnyt edellisen nollauksen jälkeen, ja nollaa sen, joten varoitus ei ohita
  renderöintiä ja virhe ohittaa.
- Yksikään kirjastofunktio ei kutsu `agreseterrors`ia. Versiossa 16.1.2 sen kutsujat ovat
  `dot` (`cmd/dot/dot.c:71` ja `:75`) ja Qt-käyttöliittymä `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), kaksi ohjelmaa.
- Siksi ohjelma, joka linkittää libgvc:n ja kutsuu `gvLayout`ia ja sitten `gvRender`iä,
  saa yhä piirroksen asetteluvirheen jälkeen. Portti on kirjasto ja tekee sen, mitä libgvc
  tekee.

Koetin on `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| käännös | paluukoodi | tuloste | virheilmoitus |
|---|---|---|---|
| natiivi `dot` 16.1.2 paikattu, `-Tsvg` | 1 | 0 tavua | stderr `Error: ordering 'bogus' not recognized.` |
| natiivi `dot` 16.1.1 paikattu, `-Tsvg` | 1 | 1306 tavua | sama rivi |
| portti, `renderSvg(src, 'dot')` | n/a | 1294 tavua, 2 solmua | `console.error`: `Error: ordering 'bogus' not recognized.` |
| portti, käsittelijä asetettu `agseterrf`-funktiolla | n/a | piirros | käsittelijä saa osat `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Ilman natiivia dokumenttia ei ole mitään vertailtavaa, joten jokainen alla oleva rivi on
oraakkelivirhe, ei poikkeama eikä hyväksytty ero. Jokainen `oracle-error`-rivi ei ole
renderöinnin ohitus: `2750`:n natiivi lopetus tulee kirjastosta
([16.1.3:n syötteet](#inputs-16-1-3)), joten se ei ole tässä taulukossa.

**`dot`-kysely, 26 tunnistetta**, ensimmäisen asettelun ilmoittaman virheen mukaan. 25 oli
kyselyssä versiossa 16.1.1 (kaikki conformant paitsi `2781` ja `2781_1`, jotka olivat
structural-match). Toisen yhden otti mukaan
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Versiolla 16.1.3 uudelleen
ajettu kysely kirjaa sen oraakkelivirheeksi.

| ensimmäinen virhe | id:t |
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

Neljä muuta tunnistetta, `1581`, `2761`, `2761_1` ja `2825`, olivat taulukossa
(`install_in_rank` sekä `rebuild_vlists: lead is null for rank 1`), kunnes paikattu
oraakkeli otti graphviz!5195:n ([U2](#u2)). Natiivi renderöi nyt kaikki neljä, ja portti
vastaa sitä [#376](https://github.com/knowvah/dot-engine/issues/376):sta lähtien. Niiden
kyselyrivit pysyvät oraakkelivirheinä seuraavaan täyteen kyselyyn asti. Tunnisteilla
`2761` ja `2761_1` portti heitti aiemmin virheen, koska pakatun komponentin asettelu
ohittaa epäonnistuneen risteämien minimointivaiheen
([#235](https://github.com/knowvah/dot-engine/issues/235)). Tuo aukko on yhä koodissa,
mutta yksikään tunnettu syöte ei enää yllä siihen.

Kaksi muuta tunnistetta, `1328` ja `2745`, olivat `trouble in init_rank` -rivillä, kunnes
paikattu oraakkeli otti graphviz!5211:n ([U3](#u3)). Natiivi renderöi nyt molemmat
varoituksen kera, ja portti vastaa sitä
[#377](https://github.com/knowvah/dot-engine/issues/377):sta lähtien. Niiden kyselyrivit
pysyvät oraakkelivirheinä seuraavaan täyteen kyselyyn asti.

Neljä muuta tunnistetta, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` ja `tree-graphs-directed-structs`, olivat
`Pshortestpath failed` -rivillä, kunnes paikattu oraakkeli otti graphviz!5265:n
([U12](#u12)). Natiivi reitittää nyt niiden record-porttikaaren, ja portti vastaa sitä
[#450](https://github.com/knowvah/dot-engine/issues/450):stä lähtien. Niiden kyselyrivit
pysyvät oraakkelivirheinä seuraavaan täyteen kyselyyn asti. `1332` ja `2470` epäonnistuvat
yhä, molemmilla puolilla: `triangulation failed` tulee ensin, ja siihen mennessä tehdyt
kolmiot ovat 9,8 ja 450 pt:n päässä päätepisteestä.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

[#302](https://github.com/knowvah/dot-engine/issues/302):sta lähtien portti ilmoittaa
`2746`:n viestit `in routesplines, Proutespline failed` ja `lost 00 1 edge` kuten natiivi ja
kirjoittaa yhä dokumentin siinä, missä natiivi ei kirjoita mitään (renderöinnin ohitus, ei
portattu, [#299](https://github.com/knowvah/dot-engine/issues/299)); testi on
`src/layout/dot/proutespline-fail-2746.test.ts`.

Viisi muuta tunnistetta, `1879`, `2619`, `2821_0`, `2821_1` ja `2821_2`, olivat
kuvarivillä [#314](https://github.com/knowvah/dot-engine/issues/314):een asti:
testikehys ajoi natiivin repositorion juuresta, jossa niiden syötteiden nimeämiä kuvia ei
löydy. Natiivi ajetaan nyt korpuksen juuresta, kuten upstreamin testisarja tekee, ja
portin workerit mitoittavat kuvat kuten natiivi (`test/corpus/corpus-image-sizer.ts`).
Versiolla 16.1.3 uudelleen ajettu kysely totesi kaikki viisi conformant-tapauksiksi, ja ne
palasivat kaikkiin läpikäynteihin.

**Jokainen muu läpikäynti.** Läpikäynnit `-Tdot`, xdot, `json`, imagemap ja `plain` sekä
kaikki seitsemän moottoriläpikäyntiä ottavat id:nsä kyselyn conformant-joukosta. Niistä 29
kartoitetusta tunnisteesta, jotka lakkasivat renderöitymästä 16.1.2:ssa (yllä olevat 25
sekä `1328`, `1581`, `2825` ja `graphs-structs`, jotka renderöityvät taas), 16 kuului
tuohon joukkoon, joten noita 16:ta ei enää käydä läpi millään moottorilla tai formaatilla:
`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`,
`2516`, `2619_1`, `2619_2`, `2796`, `2825` ja `graphs-structs`. Niiden hyväksytyt merkinnät
moottorikohtaisissa rekistereissä on poistettu. Useimmat niistä renderöityvät yhä
natiivisti muilla moottoreilla (89 tunniste- ja moottoriparia 112:sta), joten moottorit
menettävät kattavuutta, jonka ne voisivat säilyttää.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` ja `2619` olivat myös poissa läpikäynneistä #314:ään asti ja palasivat niihin
16.1.3:n uusinta-ajossa; `1328`, `1581`, `2825` ja `graphs-structs` palaavat niihin
seuraavassa täydessä kyselyssä.

**Itse moottorilla, 5 tunnistetta** (xdot-, `json`-, imagemap- ja `plain`-rivit, kaikki
läpäisivät versiossa 16.1.1):

| moottori | id:t | virhe |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (portti ei tulosta tätä vielä, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Oraakkelivirherekisterit merkitsevät nämä viisi tilalla `native-crash`, koska luokittelijalla
ei ole muuta luokkaa tilanteelle ”jokainen yritys epäonnistui”; natiivi päättyy koodiin 1
ilman tulostetta eikä kaadu.

**Goldenit, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` ja `pt-issue-31-zuduxu`
säilyttävät graphviz 16.1.1 -viitteensä, koska 16.1.2 ja 16.1.3 eivät kirjoita yhtään
(`test/golden/inputs/PROVENANCE.md`).


## Seurattu pitkä häntä (`dot`-attribuutit ja reunatapaukset) {#tracked-long-tail-dot-attribute-edge-case}

**Oletusarvoilla** `dot`-moottori vastaa C-binääriä tiukalla deterministisellä
toleranssilla golden-korpuksella (arvio `conformant`; katso huomautus aivan
alussa). Jäljelle jääneet erot ovat **attribuuttien ja reunatapausten pitkä häntä**
— minkä tahansa Graphviz-porttauksen historiallisesti vaikea osa. Toisin kuin yllä olevat
hyväksytyt erot, nämä *suljetaan*; niitä seurataan elävästi, lukuineen,
tiedostossa
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Luokka | Mikä eroaa |
|---|---|
| **path-structure** | Kaarten splinereititys tietyissä kokoonpanoissa (esim. jotkin litteän kaaren ja tiheän käytävän tapaukset). |
| **element-count** | Ominaisuus, joka emittoi tietyillä graafeilla enemmän/vähemmän SVG-elementtejä kuin C. |
| **color-stroke** | Viivan/täytön emissioerot tietyille tyyliattribuuteille. |
| **parser-gap** | Pieni määrä DOT-syötteitä, joita jäsennin ei vielä täysin hyväksy. |

Jos graafisi käyttää vain yleisiä attribuutteja ja `dot`-moottoria, olet lähes
varmasti deterministisen toleranssin täsmäysreitillä. Jos asettelu näyttää väärältä, tarkista `PARITY-dot.md`
tälle syöteluokalle — se on todennäköisesti seurattu kohde oraakkeliin sidotulla korjausmissiolla,
ei tuntematon.

> **Huomautus nimiölähtöisistä tapauksista.** Tekstinmittausluokka (A2) on suljettu —
> yhtään `dot`-graafia ei enää hyväksytä sen alla. Graafi, joka on tänään tilassa
> structural-match, on seurattu aukko, ei fonttimetriikkaero.

### `concentrate=true` — vastakkaisten kaarten nuolenkärjet {#concentrate-true-opposing-edge-arrowheads}

Kun `concentrate=true` yhdistää antirinnakkaisen parin (`A->B; B->A`) yhdeksi
eloonjääväksi kaareksi, kaaren on piirrettävä nuolenkärki **molempiin** päihin. Tämä on nyt
porttattu (`arrow_flags`in `conc_opp_flag`-haara; katso
`src/common/splines-clip.ts:arrowFlags`), joten `graphs-b135`, `167` ja `2087`
täsmäävät (puuttuvan nuolenkärjen `element-count`-ero ja sen leikkaamattoman splinen
`@d`-sivuvaikutus ovat kumpikin poissa).

Joillakin concentrate-graafeilla on **erillinen, aiemmin olemassa ollut jäännös**, jota
nuolenkärkikorjaus **ei** käsittele — se on solmun **x-koordinaatin** sijaintiero
(x-verkkosimpleksi / kompassiportti), ei nuolenkärkivika:

- **`graphs-b15`, `graphs-b69`** — suuret record-/klusterihissigraafit.
  Concentrate aktivoituu ja yhdistää oikein; jäännös on ~1 pt:n solmu-x-ero,
  joka vahvistuu `element-count`-/spliini-`@d`-eroksi. Nuolenkärjen emissio
  itsessään on nyt oikea (b69 saa puuttuvat nuolenkärkipolygoninsa). Katso
  `b69-concentrate-undermerge`-agenttimuistiinpano x-koordinaatin juurisyystä.
- **`1453`** — poikkeaa yhä ylimmän tason `element-count`-syystä, joka ei liity
  conc_opp_flag-nuolenkärkeen.
- **`2825`** — tämän nuolenkärkikorjauksen aikaan poikkesi ylimmän tason
  `element-count`-syystä, joka ei liittynyt conc_opp_flagiin (vastakkaisparin yhdistämistä
  ei laukaista siellä); sittemmin suljettu fix-2825-rebuild-vlists-missionilla,
  katso A4 yllä. Se saa asettelun ilman virhettä #376:sta lähtien.

Nämä ovat seurattuja x-koordinaatti-/rakennekohteita, **ei** nuolenkärkivikoja.

### Asettelun uskollisuusaukot 2.0-uskollisuusmissiosta (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0-uskollisuusmissio sai porttaamattomat attribuuttiarvot epäonnistumaan äänekkäästi (katso
`UNSUPPORTED_FEATURE`-taulukko sivulla
[Virheet ja poikkeukset](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Se jätti jäljelle seuraavat, kirjattuna tiedostoon `plans/v2-fidelity/decision-journal.md`.

**Äänekkäät.** Vain sfdp:n `label_scheme=1` ja `3` yhdessä valinnan `overlap=prism` tai
`false` kanssa, joilla natiivi kaatuu ([alla](#native-crashes-port-gaps)).

**Tunnetut aukot, yhä äänettömiä.** Porttaus renderöi nämä ilman virhettä ja
eroaa natiivista Graphvizista. Löydetty `v2-silent-gaps`-missionilla
(`plans/v2-silent-gaps/decision-journal.md`); ei hyväksyttyjä eroja.

- **`getAdjustMode`n ”Unrecognized overlap value” -varoitusta ei emittoida.**
- **Kierrettyjen polygonien kärjet voivat erota natiivista viimeisissä biteissä
  (palautumaton: isäntämatematiikkakirjasto).** `poly_init` orientoi jokaisen kärjen
  `atan2`, `hypot`, `sin` ja `cos` -funktioilla. Bitti bitiltä identtisillä syötteillä macOS:n libm ja
  V8 palauttavat eri viimeiset bitit (esim. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` seuraavassa kärjessä:
  libm `…fffd`, V8 `…fffe`), joten laatikon, jolla on `orientation=20`, kärjen y on
  `-18` porttauksessa ja `-17.999999999999996` natiivisti. Natiivi Graphviz itse
  vaihtelee alustan libm:n mukaan, eikä selain voi kutsua sitä. Porttauksen oma
  aritmetiikka vastaa C:tä (`RADIANS`-järjestys kiinnitetty; 776 / 1664 otantakärkikoordinaatista
  on bitti bitiltä identtisiä, loput eroavat vain libm:n kautta). Vaikutus:
  tarkan kosketuksen `polyOverlap`-arviot voivat kääntyä; natiiveilla kärjillä jokainen
  arvio täsmää.
- **sfdp voi erota natiivista macOS:llä (palautumaton: isäntä-libm:n `pow`).**
  Diagnosoitu instrumentoidulla natiivilla sfdp:llä: sijainnit pysyvät bitti bitiltä identtisinä,
  kunnes yksi hylkivän voiman termi, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1` joten `pow(x, 2)`), palauttaa macOS:n libm:stä 1 ulp vähemmän kuin `x*x`
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, oikein pyöristetty
  `…396`; macOS:llä `pow(v, 2) != v*v` 20:lle 16201 otanta-arvosta `v`). Se muuttaa
  iteraation `Fnorm`in viimeistä bittiä; sfdp:n adaptiivinen jäähdytys vahvistaa sen
  erilaiseksi (usein peilatuksi) asetteluksi. Porttauksen `armPow` on ARMin
  optimized-routines-`pow` (glibc ≥ 2.28), eli sitä, mitä Linux-Graphviz laskee;
  macOS-oraakkeli on poikkeus. Poissuljettu: siementäminen (eksplisiittiset `start=`-arvot
  täsmäävät), `pcp_rotate` (sama syöte antaa saman tulosteen), sijainnit ja
  vetävä termi (bitti bitiltä identtiset). Esimerkki: yksinäinen kolmio `a--b; a--c; b--c`
  oletussiemenellä.
- **fdp voi erota natiivista isäntä-libm:n `cos`/`sin`in kautta.** fdp seuraa
  15.0.0:n jälkeistä Graphvizia (hylkiminen hypot-etäisyyden mukaan, `Mlimit`),
  ja isäntä-libm:n `hypot` toistetaan bitilleen (`src/common/libm-hypot.ts`, 0
  poikkeamaa 400k näytteessä). `atan2` klusteriporttien kohdissa
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) lasketaan oikein
  pyöristettynä (`src/common/libm-atan2.ts`, 0 virhettä 100k näytteessä), mikä
  vastaa macOS:n libm:ää paitsi niillä harvoilla syötteillä, joilla macOS ei
  pyöristä oikein (noin 0,4 % satunnaisista syötteistä; `windows-KW91` ja
  `share-b106` osuvat yhteen). dotin `conc_slope` (`splines.c`, kun
  `concentrate=true`; portissa `concSlope`) kutsuu samaa mallia neljässä
  `atan2`-kutsussaan [#370](https://github.com/knowvah/dot-engine/issues/370)
  lähtien; kaikki muut `atan2`-kutsut käyttävät funktiota `Math.atan2`. Porttien
  sijoittelun `cos`/`sin`
  (`T_Wd * cos(alpha)`) ei mallinneta (ratkaisu #209:ssä), ja siellä 1 ulp:n ero
  macOS:n libm:n ja V8:n `Math.cos`/`Math.sin`:n välillä siirtää yhä asettelua:
  macOS:llä `cos(-2.3840764867756761)` on 1 ulp:n päässä V8:n arvosta, ja fdp:n
  voimasilmukka vahvistaa sen noin 3 tuumaan. Golden-syöte
  `parallel-cluster-ldbxtried` sekä korpusrivit `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` ja
  `tree-doc-dotguide-compound` (yhden klusterin `bb` 1.6e-14 sivussa) eroavat
  vain tästä syystä: kun macOS:n arvot syötetään, ne vastaavat natiivia
  (graphviz 16.1.3).
- **VPSC:n tasatilanteet seuraavat luontijärjestystä, eivät kasan osoitetta.** Natiivi `IncVPSC::splitBlocks` käy läpi kasan osoitteen mukaan järjestettyä `std::set<Block*>`-joukkoa lisäten siihen samalla alkioita, ja `CmpNodePos` ratkaisee sijaintien tasatilanteet osoitteella, joten natiivin tuloste valinnoille `overlap=vpsc|ipsep` ja rajoitetulle `mode=ipsep` vaihtelee ajosta toiseen, kun sijainnit ovat samat (yhdessä tapauksessa 300 ajosta tuli 21 eri tulosta). Portti järjestää tasatilanteet luontijärjestyksen mukaan ja käy aina uusissa lohkoissa, joten sen tuloste on deterministinen. Pyyhkäisytapahtumien tasatilanteet seuraavat libc++:aa: portti sisältää sen `std::sort`-funktion portin, joten tasatilanteiden järjestys vastaa natiivia. Se vastaa otosta natiiviajoa tarkistetuissa tasatilannetapauksissa. 40 solmun tapaus (`dir1 n40`), joka ei aiemmin vastannut yhtäkään 29 otoksen natiivitulosta, on selitetty: 332 natiiviajossa oraakkelin `libvpsc.a` antoi 17 eri tulostetta, kun taas natiivikopio, joka järjesti vain `Blocks`-joukon luontiindeksin mukaan, antoi 1 tulosteen 332 ajossa, ja portti on bitilleen sama. Lohkojen osoitejärjestys on tämän tapauksen koko ero; väite on mitattu vain tapauksesta `dir1 n40` (jatkotoimi 110).

### `dim`, `dimen` ja `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato ja sfdp asettelevat `dim` ulottuvuudessa jokaisessa tilassa, rajattuna C:n `MAXDIM`-arvoon (10). Pelkkä `dim=3` asettelee 3-D:ssä mutta tulostaa 2 koordinaattia; pelkkä `dimen=3` asettaa `dim`:n arvoon 3 ja tulostaa 3; `dim=11 dimen=11` tulostaa 10. Z-koordinaatti on saatavilla vain attribuuteilla `pos` ja `z`; `getLayout` ei muutu. fdp, circo, twopi, osage ja patchwork pysyvät 2-D:nä, kuten C pakottaa. `mode=hier` yli 2-D:n lähtee (`dim`-1)-ulotteisesta asettelusta `opt_smart_init`:n kautta (`constrained_majorization.c:95`, `stress.c:874`), joka on portattu; `mode=hier`-graafi ilman suunnattua särmää tai ilman hierarkiaa renderöityy nyt virheen heittämisen sijaan. `mode=major start=self` heittää edelleen virheen. Renderöijän haara `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) ei ole portattu: se tarvitsee laitteen, joka piirtää z:n, eikä täällä ole sellaista.

### Natiivit kaatumiset ja kekoosoitteista riippuva vaihtelu (osa 10) {#native-crashes-and-heap-address-variation-part-10}

Jokainen kohta kertoo, mitä natiivi tekee ja mitä portti tekee.

- **`mode=hier dim=3` ja `len=0.001`.** Natiivi kuolee signaaliin: 3 ajoa 8:sta 19 solmulla (SIGBUS) ja 8 8:sta 27 solmulla (SIGBUS, SIGSEGV, SIGTRAP). Pino on `mfm_alloc` funktion `stress_majorization_kD_mkernel` alla, mikä osoittaa keon turmeltumista; tarkkaa kohtaa ei ole todistettu. Portti renderöi, ja missä natiivi selviää (19 solmua, 5 ajoa 8:sta) se on tavutasolla sama.
- **fdp:n toiset asettelut samalle graafille vaihtelevat natiivissa kekoosoitteiden mukaan.** `deriveGraph` ja `genPorts` vertaavat solmuosoittimia (`lib/fdpgen/layout.c:466,501,637`). 12 natiivin ajon aikana kummallakin `graphs-fdp`:n renderöinti 2 muodossa `plain` jakautuu 2 luokkaan (1 ja 11 ajoa) ja `1581` muodossa `dot` 2 luokkaan (8 ja 4 ajoa); portti on tavutasolla sama kuin `plain`-muodon 1 ajon luokka ja 5e-13:n sisällä `dot`-muodon 4 ajon luokasta. Natiivi, joka on käännetty näillä kolmella vertailulla `ND_id`:llä, toistuu 8 kertaa 8:sta ja on `plain`-muodossa tavutasolla sama kuin portti. Vain portin valinta: natiivi `attach_attrs` päättyy `undoClusterEdges`:iin (`lib/common/output.c:403-404`). Portin `json`- ja `json0`-kirjoittajat kumoavat välityssolmut ennen kirjoittamista, kuten C; sen `dot`- ja `xdot`-kirjoittajat lukevat `__0:`-välityssolmut, joten niillä kumoaminen tapahtuu seuraavalla asettelulla, ei renderöinnissä.
  Forkin issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (haara `fix/fdp-pointer-compare`).
- **neato aligraafilla.** Natiivi poistui koodilla 139 asetellessaan kumpaakin aligraafia yhdessä testatussa graafissa, tavallista aligraafia ja klusteria. Portti palauttaa tulosteen.
- **`sep` tai `esep` ilman lukua.** Tyhjällä arvolla, välilyönneillä tai pelkällä
  `+`-merkillä `sscanf` palauttaa EOF:n, jota `parseFactor`
  (`lib/neatogen/adjust.c:1019`) pitää onnistumisena: natiivi jatkaa kahdella
  alustamattomalla luvulla. Porttaus ei lue attribuutista marginaalia, joten
  oletusmarginaali on voimassa.

### Natiivit kaatumiset ja jumit 2026-12:n porttauksissa {#native-crashes-port-gaps}

- **`label_scheme=1` tai `3` yhdessä valinnan `overlap=prism` tai `false` kanssa (sfdp).**
  Natiivi kaatuu joka ajolla: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) jättää
  `x00`:n nulliksi näillä kaavoilla, ja `StressMajorizationSmoother_smooth` lukee sen.
  Portti heittää `UNSUPPORTED_FEATURE`-virheen. Kaavat `2` ja `4` renderöityvät, mutta
  natiivi itse vaihteli ajosta toiseen joillakin graafeilla viimeksi mitattaessa, GTS:n
  kanssa ([U13](#u13)).
- **`splines=compound` ja kaari, joka alkaa toisen solmun sisältä (fdp).** Natiivi ei
  lopu koskaan: `Pobspath` (`lib/pathplan/cvt.c`) kulkee taaksepäin solmusta, jolla ei ole
  edeltäjää, ja lukee `dad[-1]`:n. Portti päättää tuon kulun ja piirtää kaaren.
- **Kaarten painot, joiden leikkausarvot ylittävät luvun 2147483647 (dot).** Natiivi laskee
  leikkausarvot yhteen `int`-muuttujassa (`treeupdate`, `lib/common/ns.c`). Kun tällainen
  summa pyörähtää ympäri, natiivi usein jää ikuiseen silmukkaan tai kaatuu. Portti
  säilyttää täsmällisen summan ja piirtää graafin. Missä natiivikin piirtää sellaisen,
  nämä kaksi olivat samat ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` ja kaarten nimiöt komennolla `neato -n2` tai `-n3`.** Natiivi lukee nimiön
  tekstiä, jonka se on jo vapauttanut, ja kaatuu. Portti säilyttää nimiöt.

### Osan 11 tulokset

- **Pitkät merkkijonot `xdot`- ja `dot`-tulosteessa (suljettu).** Natiivi katkaisee lainausmerkeissä olevan arvon rivin lopun kenoviivalla 128 sarakkeen jälkeen tai juurikaavion `linelength`-arvon jälkeen, kun se on 0 tai vähintään 60 (`lib/cgraph/write.c:160-195,670-677`). Portti rivittää nyt `_draw_`-perheen merkkijonot samoin, tavutasolla samoin kuin natiivi.
- **fdp `json` ja `json0` klusteriin johtavilla särmillä (suljettu).** Natiivi kumoaa klusterisärmien välityssolmut ennen jsonin kirjoittamista (`lib/common/output.c:403`); portti tulosti `__0:`-välityssolmut ja kumoaa ne nyt ensin. Natiivi 16.1.1:n fdp päättyi `2717`:llä koodiin 139 jokaisessa muodossa; 16.1.2 renderöi sen, ja [#303](https://github.com/knowvah/dot-engine/issues/303):sta lähtien portin `json` vastaa natiivin enemmistöasettelua (natiivin `2717` vaihteli kahden välillä 16.1.2:ssa; 16.1.3 antaa vain sen yhden).
- **2-D `mode=sgd` (hyväksytty, A1).** Portti mallintaa macOS:n libm:n `hypot`-funktion kohdassa `lib/neatogen/sgd.c:223` tiedostolla `src/common/libm-hypot.ts`. Asettelu poikkeaa natiivista yhä `exp`-funktion (`sgd.c:216`) viimeisessä bitissä, testatulla kaaviolla enintään 0,01 pistettä. macOS:n `exp`-mallia ei ole suunnitteilla (#133, PR 119). Kun termin kaksi solmua osuvat yhteen, asettelu on NaN kuten natiivissakin ([#208](https://github.com/knowvah/dot-engine/issues/208); katso [A6b](#a6b-degenerate-nan-layout)).
- **Ennen juurtaan renderöity alikaavio, fdp ja osage (suljettu).** Natiivi tulostaa tallennetut attribuuttiarvot (myöhempi renderöinti säilyttää aiemman `_draw_`, `_ldraw_` ja `xdotversion`), tulostaa `inf` ja `nan` kuten C:n printf ja testaa jokaisen särmän splinelaatikon sivun leikkausta vasten (`edge_in_box`, `lib/common/emit.c:2692`). Portti tekee nyt kaikki kolme ja vastaa natiivia, lukuun ottamatta yhtä klusterin rajalaatikon arvoa fdp:n oman ajautuman kohdalla (1.6e-11 vs. -3.3e-11). Natiivi fdp itse vaihtelee keon osoitteiden mukaan (`lib/fdpgen/layout.c:466,501,637`), myös `graphs-fdp`:n ensimmäisessä renderöinnissä, joten vertailussa käytetään natiivia ilman näitä vertailuja. Sivuvaikutuksena `1581` svg:nä saa kaksi tyhjää `<g id="edgeN">`-ryhmää nimetyille silmukoille, kuten natiivilla.

---

## Tarkoituksella porttaamatta (ei-tavoitteet) {#intentionally-not-ported-non-goals}

Nämä ovat tarkoituksellisia soveltamisalan rajoja, ei vikoja. Kirjasto kohdistuu **SVG**:hen
(sekä tekstimuotoisiin välimuotoihin `json` / `xdot` / `dot` / `plain` / imagemap).

- **Muut tulostemuodot.** Rasteri (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  sekä GUI-/interaktiiviset taustajärjestelmät ovat soveltamisalan ulkopuolella. Käytä SVG-tulostetta ja muunna
  jatkokäsittelyssä, jos tarvitset rasterin.
- **`page=`-sivutus SVG:lle.** Natiivi `dot` ei sivuta SVG:tä myöskään (SVG-laite
  ei aseta sivutuslippua), joten `page=` on tällä polulla tyhjäoperaatio molemmissa
  toteutuksissa — dokumentoitu tässä vain, koska se on yleinen sekaannuksen
  aihe.
- **`gvpr`** (graafinkäsittelyn skriptauskieli) — soveltamisalan ulkopuolella.
- **C++-mukavuuskääreet** (`cgraph++`, `gvc++`) — C-API porttataan
  ensin; idiomaattinen TypeScript-mukavuuskerros, jos sellaista halutaan, olisi
  erillinen paketti.
- **`fontnames=svg|ps` selaimen tekstinmittauksessa.** Selaimessa
  canvas-mittaaja rakentaa fontin PostScript-aliaksen
  `fontnames=native`-perheluettelosta (`Times-Roman` → `Times, serif`), samasta
  kasvosta, jolla SVG-emitteri oletuksena renderöi. `TextMeasurer` ei kanna mitään
  graafikontekstia, joten graafit, jotka asettavat `fontnames=svg` tai `fontnames=ps`, mitataan
  natiivia luetteloa vasten, kun taas SVG nimeää svg/ps-perheen. Aliaspainot,
  joita CSS ei määrittele (`book`, `demi`, `light`, `medium`, `roman`),
  emittoidaan sellaisinaan kuten C:ssä; selaimet ohittavat ne ja renderöivät normaalipainon,
  ja mittaaja mittaa normaalipainon vastaavasti. Noden tuloste
  ei ole vaikutuksen alainen (se ei koskaan käytä canvas-mittaajaa).
- **Usean kaavion syöte ja tyhjän syötteen `NULL`.** `parse` ja `renderSvg` lukevat
  yhden DOT-merkkijonon samalla tavalla kuin cgraphin `agmemread`. Ensimmäisen kaavion
  lopettavan aaltosulun jälkeen `endgraph` (`lib/cgraph/grammar.y`) kutsuu
  `aglexeof`-funktiota (`lib/cgraph/scan.l`), joka työntää tiedoston loppu -tokenin
  takaisin, joten sen sulun jälkeen mitään ei lekseroida: perässä oleva teksti,
  päättämättömät merkkijonot tai kommentit ja lisäkaaviot ohitetaan ilman virhettä tai
  varoitusta. `dot`-komentorivi sen sijaan kutsuu `agread`-funktiota uudelleen ja
  renderöi tiedoston jokaisen kaavion, joten kahden kaavion tiedosto tuottaa siellä
  kaksi SVG-dokumenttia ja täällä yhden (porttauksen renderöinti vastaa komentorivin
  ensimmäistä dokumenttia usean kaavion korpustiedostoissa `1845`, `2835` ja
  `graphs-multi`, jotka pysyvät karanteenissa). Useiden kaavioiden renderöimiseksi jaa
  lähde ja kutsu `renderSvg` kerran kaaviota kohden. Tyhjälle tai pelkkiä kommentteja
  sisältävälle syötteelle `agmemread` palauttaa `NULL` ja komentorivi ei tulosta mitään;
  `parse` palauttaa sen sijaan tyhjän suuntaamattoman kaavion ja `renderSvg` renderöi
  sen, koska rajapinta palauttaa yhden `Graph`-olion ja yhden SVG:n kutsua kohden.
- **Renderöinnin ohittaminen asetteluvirheen jälkeen.** Graphviz 16.1.2:sta lähtien komento
  `dot` ei kirjoita mitään ja päättyy koodiin 1, kun asettelu ilmoittaa virheestä. Mikään
  kirjastofunktio ei tee niin, joten portti renderöi kuten libgvc:n `gvLayout` ja
  `gvRender` ja ilmoittaa virheen funktiolla `console.error` tai `agseterrf`
  ([16.1.2:n renderöinnin ohitus](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Vain natiivit mekanismit**, jotka on korvattu selaimen kanssa turvallisilla vastineilla: dynaaminen
  liitännäisten lataus (`dlopen`) korvataan staattisella moottori-/renderöijärekisteröinnillä;
  tiedostojärjestelmälukemat (fontit, kuvat, konfiguraatio) korvataan kutsujan toimittamilla
  takaisinkutsuilla (esim. `setImageSizer`). Käyttäytyminen säilyy; mekanismi eroaa.

- **Kuvatyyppi ja `imagepath`-varoitukset.** Vain `setImageSizer`-funktion kautta tunnetulla kuvalla (ilman resolverin tavuja) ei ole tyyppiä, joten se ei tulosta varoitusta `No loadimage plugin`; natiivi lukee tiedoston aina ja tuntee siksi tyypin aina. `GV_FILE_PATH` ja `SERVER_NAME` eivät ole huomioon otettavia, eikä isännältä koskaan kysytä `imagepath`-attribuutin `<dir>/<name>`-nimeä.

---

## Poikkeaman ilmoittaminen {#reporting-a-divergence}

Jos löydät tulosteen, joka eroaa C:stä ja **ei** ole yllä hyväksytty ero,
ei ole tiedostossa `PARITY-dot.md` eikä ole ei-tavoite, se on ilmoittamisen arvoinen vika — C-
lähdekoodi on määrittely, ja luetteloimattomat poikkeamat käsitellään virheinä, ei
hyväksyttynä käyttäytymisenä.
