---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Teadaolevad erinevused C Graphvizist {#known-divergences-from-c-graphviz}

@knowvah/dot-engine püüab saavutada võimalikult suure ustavuse kanoonilise C
teostuse suhtes. C lähtekood on spetsifikatsioon; loetlemata erinevust
käsitletakse veana, mitte aktsepteeritud käitumisena.

> **Mida „vaste“ siin tähendab.** Korpuse paarsushinnang nimega `conformant`
> on **range deterministlik tolerants**, *mitte* sõna-sõnaline bait-baidilt
> SVG võrdsus: arvulised koordinaadid ja teed peavad ühtima **±0.01** piires ning kogu
> mittearvuline sisu (sildid, värvid, tekst) peab olema täpselt võrdne
> (`compareSvg(…, 'deterministic')`). Selles dokumendis viitavad „vaste“ ja
> „vastav“ sellele tolerantsihinnangule. Täielik definitsioon:
> [Vastavus](./conformance.md).

Kui väljund *erineb*, kuulub see täpselt ühte neljast klassist:

1. **Aktsepteeritud deltad** — erinevused, mida oleme uurinud, mõistame algpõhjuseni
   ja oleme **teadlikult otsustanud mitte vastavaks muuta**. Igaüks on piiratud,
   iseloomustatud ja allpool põhjendatud. Need ei ole vead ning neid ei
   „parandata“ ilma konkreetse, eraldi piiritletud põhjuseta.
2. **Jälgitav pikk saba** — teadaolevad lüngad, mis *suletakse*, igaühel
   oraaklile kinnitatud parandus. Need asuvad jooksvate arvudega failis
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Mitte-eesmärgid** — tahtlikud ulatuse piirid (vormingud ja mehhanismid, mida me
   kunagi ei kavatsenud reprodutseerida).
4. **Kaasas kantud upstreami parandused (U-seeria)** — upstreami viga oraaklis, mille oleme
   parandanud ja esitanud graphvizi liitmistaotlusena. Oraakli ehitus kannab
   parandust paigana, seega port ja oraakel on ühel meelel. Vt
   [Kaasas kantud upstreami parandused](#u-series).

Autoriteetsed, pidevalt uuendatavad kirjed on
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(sisendipõhine paarsuse töölaud vs natiivne `dot`) ja
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(algoritmitaseme pordi olekuinventuur).

**Masinloetav** tõeallikas selle kohta, millised graafid on *aktsepteeritud* (allpool
klass 1), on
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Tööriistad liidavad selle aruande koostamise ajal: `PARITY-dot.md` eraldab **aktsepteeritud deltad**
**jälgitavast** mahajäämusest ja reeglivärav võtab sealt oma lubatute loendi. Allolevad
proosajaotised selgitavad iga kirjet (A1 on kehtiv; A2, A3, A6b ja A8 on suletud
ja säilitatud ajaloona; A10-l pole olnud kehtivat kirjet, sest graphviz 16.1.3 võttis selle
id-d läbimistest välja). Kaks CI testi ei lase sel loendil vaikselt vananeda:
`accepted-divergences.test.ts` nõuab, et iga aktsepteeritud graaf erineks endiselt,
ja `registry-staleness.test.ts` ebaõnnestub, kui mootorikohase registri kirje ei
vasta enam oma sisseviidud läbimise reale.

---

## Aktsepteeritud deltad (me ei muuda neid teadlikult vastavaks) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Aktsepteerime delta — selle asemel, et taga ajada bait-baidilt paarsust — ainult siis, kui **kõik**
järgnevad tingimused kehtivad:

- Algpõhjus on **portatiivsuspiirang** (midagi, mida JavaScripti/
  brauseri käitusaeg ei suuda täpselt reprodutseerida), mitte loogikaviga pordis.
- Erinevus on **tajumatu** ja tõestatavalt **piiratud**.
- Parandusel oleks tasuga võrreldes **ebaproportsionaalne maksumus ja mõjuulatus**
  (tavaliselt: see puudutaks jagatud primitiivi, mida kasutavad sajad
  juba vastavad graafid, riskides regressioonidega murdosa piksli
  võidu nimel).

Kui delta aktsepteerime, iseloomustame seda siin, et tarbijaid ei tabaks üllatus.
Aktsepteeritud deltaga mõjutatud graafe valideeritakse **struktuuri- /
tolerantsilati** vastu, mitte baidilati vastu.

### A1. Ujukoma determinism (jõupõhised mootorid) {#a1-floating-point-determinism-force-directed-engines}

**Mõjutatud:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (iteratiivsed,
vedrumudeliga mootorid). `dot` mootori *paigutust* see iteratiivse mudeli
determinism **ei** mõjuta; endised `dot` splaini marsruutimise ujukomadeltad
(A3, A8) on suletud ja säilitatud allpool ajaloona.

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **Ulatus, ajalooliselt mõõtmata reservatsioon — nüüd osaliselt mõõdetud.**
> **Põhiline dot-mootori SVG-uuring** (`test/corpus/survey.ts`) on endiselt
> **ainult dot**: natiivne oraakel töötab keskkonnas `GVBINDIR=/tmp/ghl1613-carried`, mis
> lingib sümboolselt **ainult** `core` + `dot_layout` pluginad
> (`test/corpus/gen-headless-gvbindir.sh` käib läbi täpselt `core dot_layout`
> — ühtegi `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` paigutuspluginat ei ole),
> ning nii oraaklit kui ka porti kutsutakse `dot` mootoriga. Seega korpuse id-d
> nagu `*_neato` / `*_circo` / `root_twopi` on selles uuringus *failinimed*, mis on paigutatud
> `dot`-iga, mitte nende natiivse mootoriga, ja A1 sobib seal **nulli**
> graafiga — mitte sellepärast, et mootorid oleks tõestatult vastavad, vaid sellepärast, et
> see konkreetne uuring neid kunagi ei koorma.
>
> **Kuid nüüd on kõigil kuuel A1 mootoril oma natiivse mootori uuring**, failide
> `test/corpus/engine-walk.ts` + `parity-report.ts` kaudu (`GVBINDIR`-st sõltumatu —
> kumbki käivitab otse `dot -K <engine> -Txdot`), kahel erineval rangusastmel,
> mida on allpool eraldi dokumenteeritud: `circo`/`twopi`/`osage` töötavad sama
> **±0.01 deterministliku** tolerantsiga nagu dot-uuring koos id-põhise
> algpõhjuse sorteerimisega („Mootoriraja aktsepteerimine“ allpool); `neato`/`fdp`/`sfdp` töötavad
> lõdvema **±0.5 iseloomustus**-tolerantsiga ja id-põhise omistamisega
> („Iteratiivsete mootorite iseloomustus“ allpool). Praegused mootoriteülesed arvud:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Iseloomustus.** Need mootorid käivitavad iteratiivseid numbrilisi paigutusi, mille tulemused
sõltuvad ujukoma ümardamisest — täpsemalt liit-korrutamis-liitmisest (FMA) ja
`Math.pow`-ist, mis võivad JavaScripti mootorite ja protsessoriarhitektuuride lõikes erineda.
Port järgib C tehete järjekorda, kus saab (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — nt `sfdp` kinnistub ~6 olulise numbrini natiivse
oraakli suhtes sobitatud PRNG-ga ja `fma`-ga —, kuid täpne, identsete koordinaatidega
reprodutseerimine **ei ole platvormideüleselt garanteeritud**. Topoloogia säilib; võimalik
erinevus on sõlmede peenkoordinaatides.

**Miks aktsepteeritud.** See on JS-is töötamise range piirang, mitte disainivalik
— sama pere mis (vahepeal suletud) A3/A8 `hypot`/FMA tundlikkused. Ei ole võimalik tagada
bitiliselt identseid transtsendent-/FMA-tulemusi kõigis sihtkäitusaegades, seega oleks baidilatt
testimatu, mitte lihtsalt kallis. **A1 hindamine** (vastandina pelgale
reservatsioonile) nõudis eraldi natiivse mootori paarsusrada — ehitatud
2026-07-11 kujul `test/corpus/engine-walk.ts` + `parity-report.ts`, mis uurib iga
sisendit tema enda mootoriga, mitte `dot`-iga. Selle töö aus ülempiir on
**kitsendada** A1 kujule „viiteplatvormil pole ühtegi aktiivset erinevust“, mitte kunagi
kõrvaldada platvormidevahelist reservatsiooni; senised tulemused (allpool) jäävad selle
ülempiiri juurde: `circo`/`twopi`/`osage` on igaüks toonud esile ja juurpõhjuseni jälitanud käputäie
tõelisi A1/A9 eksemplare ning `neato`/`fdp`/`sfdp` on nüüd 100/98.6/69.4%
ulatuses 0.5pt piires natiivsest 955 kirjega universumis (graphviz 16.1.3), mis tähendab,
et portitud aritmeetika (`fma.ts`, `arm-pow.ts`, sobitatud PRNG) peab enamiku
graafide puhul — ja 955 kirjega universumi iga lahknev id on eraldi
süstimisega omistatud (lahendaja triiv vs pordi viga), mitte jäetud
sorteerimata triiviks. Vt allpool iteratiivsete mootorite iseloomustust.

**Mootoriraja aktsepteerimine: twopi nooltepere.** <a id="a1-twopi-arrows-family"></a>
Ülaltoodud plokktsitaat kirjeldab dot-mootori SVG-uuringut, kus A1 sobib nulli
graafiga; eraldi `twopi` **xdot-mootorirada** (`parity-twopi.json`, natiivne
`dot -K twopi -Txdot` oraakel, `test/corpus/engine-walk.ts`) aga *töötab* oma
natiivse mootoriga ja toob 9 korpuse id-l esile konkreetse, kontrollitud A1 eksemplari:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
ja (lisatud 2026-07-28, uus 905 kirjega universumis) sõsar kaustast directed/
`tree-graphs-directed-oldarrows` — igaüks erineb ühel domineerival serval
(`Z->I` või `i->Z`; 12–64 joonistusoperatsiooni erinevust). Süstimise A/B (otsustuspäevik, 2026-07-10 kirje „injection A/B verdicts:
twopi arrows family EXONERATED...“) tõestas mehhanismi otse:
natiivse `spline_edges` sisendi `ND_pos` väljastamine ja süstimine pordi
`splineEdgesShifted`-i annab `graphs-arrows` puhul **täielikult vastava** väljundi
(`Z->I` muutub oraakliga bait-baidilt identseks, sama 7/14-punktine
splain) — seega on erinevus 100% marsruutimiseelne sõlmeasukohtade triiv
`twopi` PRISM-i kattuvuse eemaldamise lahendajast ning pordi splainimarsruutimine ja -väljastus
on süüst vabastatud. Nähtav sümptom 6 id-l 8-st on Bézier' punktide arvu
ümberlülitus (`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`-i sobitatud lõikude arv
on tundlik selle suhtes, kummale poole takistuse piiri triivinud sõlme asukoht
langeb, seega lülitab ULP-st väiksem asukohaerinevus PRISM-i iteratiivsest
lahendusest allavoolu ümber sobitatud splaini lõikude arvu (ülejäänud 2 id-d,
`graphs-arrowsize`/`nshare-arrows_dot`, näitavad sama triivi väiksema
ainult asukoha deltana ilma lõikude arvu ümberlülituseta). Aktsepteeritud mootoriraja
tasemel failiga `test/corpus/accepted-divergences-engines.json`, mille `parity-report.ts`
ühendab faili `PARITY-twopi.md` — sama ühendus, mida `accepted.ts` teeb
dot-raja `PARITY-dot.md` jaoks. Kõik üheksa id-d on nüüd twopi xdot-rajal
`oracle-nondeterministic`, sest natiivne ise varieerub neil: vt allpool
otsuse lõiku.

`oldarrows` RCA (2026-07-28) kinnitas pere punktide arvu sümptomi täpse
ümberlülituskoha. Selle `i`–`Z`–`I` lehvik on kollineaarne ringi diameetril ja
pathplani `directVis` funktsiooni `intersect()` blokeerib nähtavusjoone, kui takistuse
tipp asub lõigul „peal“ — kus `wind()` 1e-4 kollineaarsuse tolerants
paneb isegi lõigust 270pt kaugusel oleva sõlme kollineaarseks lugema, ja
`inBetween()` (mis eeldab kollineaarsust) taandub seejärel ainult
**x-projektsiooni** testimisele: tipp blokeerib parajasti siis, kui selle x jääb rangelt
kahe lõpp-punkti x-koordinaadi vahelisse ULP-laiusesse vahemikku. Kumb kahest
peegeldatud radiaalserva kõverdub, sõltub seega PRISM-i lahendusest tulevate
kolme nominaalselt võrdse x-väärtuse viimasest ULP järjestusest — C kõverdab `Z->I`
(sõlme `i` telje tipp langeb selle vahemikku), port kõverdab `i->Z`
(sõlme `I` tipp langeb oma vahemikku). `directVis`-i reprodutseerimine võrguväliselt
kummagi poole väljastatud takistuste hulgal reprodutseerib kummagi poole otsuse täpselt,
ja oraakli marsruutimiseelse `ND_pos` süstimine porti annab 0 erinevust
(`attribution-twopi.json`) — marsruutimine ja väljastus on bait-baidilt ustavad.

**Natiivne kordab neid servi alates muudatusest [U13](#u13) (2026-12-26).** Enne seda joonistas natiivne
servad `Z->I` ja `i->Z` käivitusest käivitusse kahel või kolmel viisil, sest GTS järjestab servi
mäluaadressi järgi ja twopi kattuvuse eemaldamine trianguleerib funktsiooni
`lib/neatogen/overlap.c:call_tri` kaudu. Seetõttu on need üheksa id-d twopi xdot-rajal
`oracle-nondeterministic`, neist viis kinnituse (pin) tõttu failis
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nüüd annab 40 käivitust 40-st iga id kohta
ühe väljundi. Port joonistab serva `i->Z` nagu natiivne alates #336 ja marsruudib serva `Z->I`
seal, kus natiivne joonistab selle sirgelt: 10, 20 või 36 joonistusoperatsiooni erinevust, kõik sellel serval. Natiivse
marsruutimiseelsete asukohtade süstimine annab kõigil üheksal 0 erinevust (`attribution-twopi.json`), seega
kehtib ülaltoodud mehhanism endiselt; muutunud on ainult see, milline serv erineb ja kumb pool seda
painutab. Kinnitused on kadunud ning üheksa kirjet failis
`accepted-divergences-engines.json` aktsepteerivad need read.

**Kinnitused (pin).** Kinnituste loend on tühi. Kinnitus märgib rida, mille natiivne väljund varieerub viisil,
mida läbimise kolm lisakäivitust sageli ei taba; faili kommentaar ütleb, kuidas sellist mõõta.
Läbimise enda kirjet sellistest käivitustest hoitakse natiivse ehituse kaupa
(`oracle-env.ts:oracleBuildSig`), sest kaasas kantud paik võib varieerumise lõpetada.

<a id="a1-fdp-b143-json"></a>Ka `graphs-b143` fdp `json`-il oli kinnitatud: natiivne andis kaks
servasiltide asukohtade komplekti. Alates muudatusest [U13](#u13) annab see ühe (40 käivitust 40-st) ja
port on sellega võrdne.

`1855` on sama marsruutimiseelse PRISM FP mehhanismi radiaalne/tähtkuju **peegel**
variant (aktsepteeritud 2026-07-11): selle 31 lehte on täpselt kaasringsed, seega
tähtpaigutus on peegelsümmeetriline ja PRISM-i kattuvuse eemaldamine asub
sümmeetria suhtes ebastabiilses tasakaalus; 1-ULP V8-vs-libm `cos`/`sin` erinevus 5
lehenurgal funktsioonis `circleLayout`-i `setAbsolutePos` valib vastupidise peegelbasseini,
ja kogu radiaalpaigutus satub oraakli täpseks x-telje peegelpildiks (suurim
sõlme nihe 6.04pt, bb säilib). Süstimise A/B tõestas mõlemat suunda:
C täpsete `circleLayout` positsioonide söötmine pordi PRISM-i reprodutseerib oraakli
sõlm sõlme haaval (3e-14), ja ainult 5 ULP-lahknevast lehepositsioonist taastamine
lülitab kogu paigutuse tagasi pordi peegli juurde. Täielik RCA: `.agent-notes/twopi-radial-drift-rca.md` (otsustuspäevik
2026-07-11).

Sama täht erines `circo` rajal (aktsepteeritud 2026-10-16, 599
joonistusoperatsiooni erinevust, maksimaalselt 0.71pt) kuni muudatuseni [U13](#u13) ja läbib sellest ajast: 
triangulatsioon ei sõltu enam mäluaadressidest. Järgneb kirje. Port peegeldab clangi FMA kontraktsiooni ja
arvutusjärjestust failis `circpos.c`, seega on 31 PRISM-i sisenevast 32 asukohast
bititäpsed. Viimane on nihkes 1 ULP võrra, sest V8 ja Apple libm ümardavad
`cos`/`sin` funktsioonis `positionChildren` kolmel lapsnurgal erinevalt. PRISM-i
Delaunay triangulatsioon lülitab seejärel peegelteljel ümber ühe peaaegu kaasringse
diagonaali. Süstimise A/B: natiivsete `cos`/`sin` väärtustega ühtib port
oraakliga. V8 väärtustega annab natiivne ehitus oraakli paigutuse 22
käivitusel 30-st ja pordi paigutuse ülejäänud 8-l, sest GTS järjestab oma servi
mäluaadressi järgi.

**Iteratiivsete mootorite iseloomustus: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Erinevalt ülaltoodud `circo`/`twopi`/`osage` mootoriradadest, mille latt on ±0.01,
võrreldakse mootoreid `neato`/`fdp`/`sfdp` ±0.5pt juures ja iga nende lahknev id
omistatakse, nagu kirjeldatud allpool — `engine-walk.ts` salvestab neile kolmele välja
`tolerance: 0.5` ja `parity-report.ts` kuvab need eraldi
jaotises „Iterative engines (±0.5 characterization)“ failis
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
mis **ei ole** selgesõnaliselt võrreldav selle dokumendi mujal toodud ±0.01 deterministlike
läbimismääradega. Praegused arvud graphviz 16.1.3 vastu (955 kirjega
universum; läbimise % jätab välja sisendid, mida C oraakel ei suuda renderdada, ja sisendid,
mille natiivne väljund varieerub käivitusest käivitusse, vt [Vastavus](./conformance.md)):

| mootor | uuritud | ±0.5pt piires | mittevastav | pordi viga / ajalõpp | oraakli viga | oraakel mittedeterministlik |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Ükski sisend ei ole enam mittedeterministlik. Natiivse väljund varieerus käivitusest käivitusse,
kuni graphviz hakkas trianguleerima ilma GTS-ita ([U13](#u13)). `share-b51` ja
`graphs-b143` mootoril `fdp` ning `linux.x86-neatosplines_neato1` mootoril `sfdp` annavad nüüd
igal käivitusel sama tulemuse ja läbivad. `2620` ja `windows-proc3d` mootoril `fdp` annavad samuti
(40 käivitust 40-st, 2026-12-26) ja erinevad lahendaja triivi tõttu. `1879` mootoril `fdp`
(`splines=compound`) oli pordi viga, kuni klastreid vältiv servade trasseerimine portiti
([#354](https://github.com/knowvah/dot-engine/issues/354)); nüüd erineb see ainult
lahendaja triivi tõttu. Neli `fdp` kuuest oraakli veast on
[renderdamise vahelejätmine](#render-skip-16-1-2) `fdp`-l endal.

(Universum kahanes 957-lt 955-le 2026-12-25: `2783` ja `2784` lahkusid
nende mootorite, `circo` ja `twopi` läbimistest
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Natiivne fdp jooksis varem kokku sisendil `2239` ja mõnel käivitusel sisendil `2620`. Paik `0011`
([U8](#u8)) lõpetab mõlemad kokkujooksmised. `2239` renderdub nüüd iga
kord samamoodi ja port erineb ainult lahendaja triivi tõttu; nii ka `2620` alates muudatusest
[U13](#u13).)

(Universum kasvas 942-lt 957-le täisläbimistega 2026-12-16 kuni 12-18:
15 id-d liitusid `dot` uuringu vastavate hulgaga, nende seas `2783` ja `2784`.)

(Universum kasvas graphviz 16.1.3 puhul 933-lt 942-le ilma pordi muudatuseta.
11 id-d liitusid `dot` uuringu vastavate hulgaga: `1367` (baiditäpne sisend,
`678646ad`), viis #314 id-d, mille pilte natiivne nüüd leiab, ja viis sisendit,
mille #298 vastu võttis. `2783` ja `2784` lahkusid sealt.)

(Universum kasvas graphviz 16.1.2 puhul 898-lt 933-le ilma pordi muudatuseta: 53 id-d, mille varasemad pordi parandused olid juba conformant'iks teinud, jõudsid läbimistesse, kui `dot` uuring uuesti käivitati, ning 18 renderdamise vahelejätmise id-d lahkusid.)

(`fdp` läbimismäär tõusis 77.5%-st, sest varasem sisseviidud läbimine
eelnes eelmise missiooni pordi seisule.
`neato` läbimismäär tõusis 90.5%-st, kui 16.1 disassembleeringu sulatatud stress-tuumad
jõudsid tootmise kD-rajale (16.1-järgsed järeltööd, 5. osa, T15): 83 id-d, mis erinesid
lahendaja triivi tõttu, läbivad nüüd, nende hulgas varem aktsepteeritud id-põhine jääk
`2619_2`, mille aktsepteerimine on tühistatud; graphviz 16.1.2 puhul olid kaks `neato` id-d
väljaspool ±0.5pt `2784` (A10) ja `2371` (A1 triiv); versioonil 16.1.3 on `2784` läbimistest
väljas kuni järgmise `dot` uuringuni (#358) ja `2371`
on ainus.)

(Esimene pühkimine (2026-07-11, 762 kirjega) mõõtis 263/311/260 piires
±0.5pt — hüpe praegustele määradele tuli sellest ajast maandunud id-põhistest parandustest,
peamiselt neato portimata `user_pos`/`P_SET` käsitlusest, mootori init-i
konsolideerimisest ja `setEdgeType` makro-vs-funktsiooni parandusest.)

Erinevalt esimesest pühkimisest on 955 kirjega universumi lahknevad read kõik
eraldi omistatud graphviz 16.1.3 vastu: süstimiskoormus
(`test/corpus/attribute-divergence.ts`) söödab natiivse oraakli
marsruutimiseelse `ND_pos`-i porti ja võrdleb uuesti ning iga
lahknev id on `drift-exonerated` (pordi marsruutimine ja väljastus
reprodutseerivad oraaklit täpselt, kui lahendaja triiv on eemaldatud). Viimasena
omistati sfdp uustulnukad `2753` ja `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) ning `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), 2026-12-26. fdp `1436`
oli erand kuni teemani
[#211](https://github.com/knowvah/dot-engine/issues/211) ja fdp `2717`
kuni [#303](https://github.com/knowvah/dot-engine/issues/303)
portis versiooni 16.1.2 `mapc`-i (vt [16.1.2 portimised](#pending-16-1-2-ports)): port
annab nüüd natiivse enamuspaigutuse. Graphviz 16.1.2 puhul varieerus natiivse enda väljund
`2717` jaoks kahe paigutuse vahel (enamus 13 kuni 18 käivitusel 20-st, olenevalt
vormingust); 16.1.3 annab ainult enamuspaigutuse ja `2717` läbib igal
läbimisel. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` ja
`2769_2` olid üks deterministlik viga
([#224](https://github.com/knowvah/dot-engine/issues/224)) ja läbivad igal läbimisel
alates selle parandamisest: kaks sama nimega klastrit või klaster ja sõlm jagavad
natiivses `deriveGraph`-is tuletatud sõlme, port aga ehitas kaks. Kui serv väljub
kahest sama nimega õdeklastrist esimesest, lõpeb natiivne segfaultiga
(`agedge` teise graafi sõlmel); port joonistab graafi ja eirab seda
serva klastri sõlmede paigutamise ajal. Üks oli eraldi aktsepteeritud id-põhine jääk: sfdp `241_0`
hosti libm-i `pow` triiv (T28 diagnoosis selle uuesti; selle süstimisrida on alates
`12dddc48` `drift-exonerated`). See on alates teemast
[#450](https://github.com/knowvah/dot-engine/issues/450) alla 0.01 pt ja selle
aktsepteerimine on tühistatud. sfdp `2556` NaN-paigutus oli teine
selline; see ühtib natiivsega alates
[#208](https://github.com/knowvah/dot-engine/issues/208) ja selle aktsepteerimine on
pensionile saadetud ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` läbib alates muudatusest
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (vt A9 all
fdp lõiku). fdp `2471` ja sfdp `2371`
hoidsid varem servasiltide asukohti (`lp`), mis erinesid pärast süstimist, st
xlabel-paigutaja valis teise kandidaadi. `2471` lahenes, kui
pordi `dotneato_closest` hakkas ümardama nagu clangi liidetud de Casteljau arvutus
ja DIST2: selle servasiltide ankrud olid erinenud 1-2 ULP võrra, mis kallutas
paigutaja range sisalduvuse testi. `2371` lahenes, kui pordi R-puu hakkas
ristkülikuid väärtuse järgi kopeerima, nagu teeb C. `2471` natiivne fdp paigutus varieerub käivitusest
käivitusse, seega kirjeldab selle rida üht käivitust. (sfdp `42`
on A1 triiv, vt [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Kust sfdp lahendaja triiv algab (10. osa, T2).** Instrumenteeritud natiivne
sfdp, väikestel id-del pordiga võrreldult jälitatud, erineb esimest korda tõukejõu
`pow(dist, 1-p)` viimases bitis (`lib/sfdpgen/spring_electrical.c:625,617`;
port `spring-electrical.ts:260`). `flatedge` puhul annab
`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` natiivselt `...8811p+2`
ja pordis `...8812p+2`; `graphs-p` ja `1767` algavad samamoodi.
Adaptiivne jahutus võimendab biti: see jõuab väärtuseni `x[0]` 5. iteratsioonil,
`max|dx|` on 100. iteratsioonil 2.4e-9 ja 200. iteratsioonil 3.9e-5 ning samm lülitub ümber
244. iteratsioonil. Kaks kontrollitud käivitust kinnitavad seda. Natiivse bitid täpselt nendes 8
kutses teevad `flatedge` 62090-realise jälje identseks ja kui macOS-i päris
`pow` on Node-API lisandmooduli taga, on 292 mitteläbinud id-st 288 jäljed
bitiliselt identsed (ülejäänud 4, kõik `overlap=false`, erinevad ainult
`xfinal` juures). Tehete järjekord ja liitmine lahendajas, mitmetasandilisuses, nelipuus ja
hõredas koodis välistati. See on hosti libm, aktsepteeritud A1 all (vt `pow`
punkti allolevas teadaolevate lünkade loendis); `src/` ei muutunud, seega jäävad arvud
632 peale 929-st. Ainult macOS-il tehtud eksperiment jõudis umbes 923-ni 929-st, mis
mõõdab oraakli `pow`-i ega ole midagi, mida teek saaks igal hostil
teha. `Math.pow` tõukejõus läbib 292-st 153, kuid tekitab regressiooni 6
praegu läbival id-l, seega seda ei rakendatud. Tabeli sfdp rida võrdub faili
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)
omaga:
3 lahknevat pluss 291 aktsepteeritut annab graphviz 16.1.3 puhul 294 ja üks id
(`linux.x86-neatosplines_neato1`) on seal märgitud oraakli mittedeterministlikuks.

Allolev klassiaktsepteerimine vormistab süüst vabastatud hulga; jooksvad arvud
on mootorikohastes töölaudades
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**A1-drift klassi aktsepteerimine (iteratiivsed mootorid, arvutatud liikmelisus).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
sisaldab iga iteratiivse mootori (`neato`,
`fdp`, `sfdp`) kohta ühe `"A1-drift"` **klassi** kirje — `{ class: true, attributionFile, ref }` — mis erineb
ülaltoodud `circo`/`twopi`/`osage` radade id-põhistest kirjetest (D2,
`plans/iterative-parity-campaign/decisions.md`). Erinevalt id-põhisest kirjest ei
loendata klassi liikmelisust registris kunagi käsitsi: `parity-report.ts`
arvutab selle aruande koostamisel vastavast `attribution-<engine>.json`-ist
(T1 süstimisomistamise koormus, `test/corpus/attribute-divergence.ts`)
— iga lahknev id, mille natiivne marsruutimiseelne `ND_pos` süstiti
porti ja võrreldi uuesti ning mis vastab ±0.5 juures, saab selles failis
`verdict: 'drift-exonerated'`, mis tähendab, et kahe mootori iteratiivsed lahendajad
koondusid arvuliselt erinevate, kuid kumbki sisemiselt järjekindlate paigutusteni (ujukoma
akumulatsiooni erinevus ülaltoodud A1 iseloomustuse järgi, mitte pordi marsruutimise
või väljastuse viga). Id-põhised tõendid — ämbri kuju, baas- vs süstitud erinevuste
arv, ühtlase nihke/peegli tuvastus — asuvad omistusartefaktis endas, mitte ei ole
dubleeritud sellesse dokumenti ega registrisse (D2). Id, mis
hiljem hakkab täielikult läbima või mille uuesti omistamine muudab hinnangut,
langeb klassist automaatselt välja järgmisel aruande taasgenereerimisel — vana aktsepteerimist
pole vaja redigeerida ega teki valvetesti ebaõnnestumist. Mootorid, mille
`attribution-<engine>.json` pole veel genereeritud, renderdavad klassi kui
„omistamine ootel“ ja nullliikmega, identselt aktsepteerimise puudumisega
üldse — klassikirjel on lubatud andmetest ette jõuda (vt
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Tekstimõõtmine (fondimeetrika) → sildipõhine paigutus — SULETUD <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Olek (2026-07-01): suletud.** Ühtegi korpuse id-d ei aktsepteerita enam selle klassi all;
jaotis on säilitatud mehhanismi ajaloolise dokumentatsioonina ning selle
neutraliseerinud süstitava `TextMeasurer`-i liidespunkti kirjeldusena.
Järjestikused tekstimõõtmise parandused (`EstimateTextMeasurer`-i üleminek,
fonditeadlikud vertikaalmeetrikad, mitte-ASCII UTF-8-baitide parandus) lahendasid peaaegu
iga sildipõhise paigutuse erinevuse, mis siin kunagi asus. **`proc3d`** —
endine kanooniline A2 näide — on täielikult **`conformant`** kõigis kolmes
korpuse kaustas (`graphs-`/`share-`/`windows-proc3d`): ühtiv bbox, null
teeandmete erinevust, null sildiankrute erinevust.

**Viimased liikmed pensionile saadetud (2026-07-01).** **`NaN` pere**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) kanti siin pikalt edasi, kuigi selle
sõlmegeomeetria juba ühtis C-ga täpselt (76/76 viitepunkti). Selle tegelik
jääk — 8 sirgserva lõpp-punkti neljal vastassuunalisel 2-tsüklilisel paaril
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) nihkus 6–14 pt — diagnoositi uuesti ja selgus, et see
ei olnud **üldse fondimeetrika efekt**, vaid kaks pordi viga dot-i
mitmikservade marsruutimises (missioon `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Vastassuunalise paari rajajärjestus.** Port sorteeris iga paralleelservade
   rühma enne Multisep rajanihete määramist uuesti algse loomisjärjekorra (seq) järgi; C
   määrab rajad edgecmp-i kogutud järjekorras (MAINGRAPH edasisuunaline esindaja
   esimesena, AUXGRAPH pööratud liige teisena — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). 2-tsükkel, mille pööratud liige deklareeriti esimesena,
   joonistas kumbagi serva teise 18 pt koridori.
2. **Vale lamedaljärgsus tasemeülestel liidetud servadel.** `markAdjacent`
   märkis `ND_other` kirjeid ilma C sama-astme kaitsmeta
   (`flat.c:272-276`), lastes `groupSize`-i lamedaljärgsuse lühiskeemil
   alla neelata portcmp rühmapiirid.

Mõlema ustava parandusega on pere **`conformant`** kõigis kolmes
kaustas (elemendi kaupa: sõlmi 0, servi 0 erinevat), ja sama mehhanism
sulges `42`, `clust2`, `ngk10_4` (structural-match → conformant) ja viis
`b124` lahknevast structural-match'i — kõik 2-tsükli/paralleelpaaridel.

**Mõlemad uuringupooled kasutavad sama hindajat — mõõtmine on neutraliseeritud.**
Natiivne `dot` oraakel töötab peata `GVBINDIR` all
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), mis lingib sümboolselt ainult
`core` ja `dot_layout` pluginad — ühtegi `gd`/`pango`/`quartz` teksti paigutuse pluginat pole.
Kui see pesa on tühi, langeb graphviz tagasi oma sisseehitatud
`estimate_textspan_size`-ile. TypeScripti pordi `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) on sama rutiini ustav port ja
on Node'i vaikimisi mõõtja, mille lahendab `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Iga paarsusvõrdluse mõlemad pooled
mõõdavad seega teksti identse hindajaga** — päris
FreeType'i/pango glüüfi laiused ei satu kunagi võrdlusse. Seepärast osutab siinne
hinnangu regressioon paigutuskoodile, mitte fondile, ning seepärast sulges hindaja enda vigade
parandamine (UTF-8 baitide lugemine, vertikaalmeetrika
fonditeadlikkus) suure osa sellest klassist täielikult, mitte ei kitsendanud pelgalt fondimeetrika lõhet.

**Süstitav `TextMeasurer`-i liidespunkt.** See neutraliseerimine on võimalik ainult
seetõttu, et tekstimõõtmine on tahtlik liidespunkt, mitte kummagi
mootorisse kõvasti seotud. `TextMeasurer` on ühemeetodiline liides (`measure(text, font, size,
flags) → {w, h, …}`), mis on sõltuvussüstina antud igale sildi suuruse arvutamise
kutsekohale — `polyInit`, `recordInit`, `initEdgeLabels` ja `makeNodeLabel` võtavad
kõik mõõtja parameetrina; miski ei mõõda teksti globaalse kaudu. See kinnistatakse
testide/CI jaoks `setTextMeasurer(...)` või `GV_TEXT_MEASURER=estimate` kaudu.
Liidespunkt võimaldab ka jääki *tõestada* pelgalt mõõtmisest tulenevaks: söötke porti
täpsed laiused, mida C mõõtis (oraaklist püütud), ja kontrollige, kas paigutus
reprodutseerib siis C täpselt. See eksperiment andis algselt aluse
A2 hinnangule `proc3d` kohta (vt allolevat ajaloolist lisa) — tehnika
kehtib endiselt. Selle pöördvõte sulges klassi: kuna mõõtmine oli
tõendatult neutraliseeritud mõlemal uuringupoolel, ei saanud `NaN` serva jääk
olla fondimeetrika efekt, mis sundis uuesti diagnoosima ja leidis ülaltoodud kaks
marsruutimisviga.

::: details Ajalooline analüüs (aegunud 2026-06-30) — säilitatud arhiivi jaoks
Allolev materjal kirjeldab selle klassi varasemat olekut, enne seda kui
`EstimateTextMeasurer`-i üleminek, fonditeadlikud vertikaalmeetrikad ja
mitte-ASCII UTF-8-baitide parandus selle enamiku sulgesid. See ei kirjelda enam praegust
käitumist — säilitatud ainult selleks, et siia viinud arutluskäik ei läheks kaduma.
Eelkõige: (1) allolevas mõõtmistabelis olevad „natiivse C“ laiuse arvud
on päris fondi renderdusteelt pärit **FreeType'i** väärtused; paarsusuuring
seda teed kunagi ei koorma — mõlemad pooled käitavad `estimate_textspan_size`-i (vt
ülal) — seega ei kajasta tabel seda, kuidas paarsust praegu mõõdetakse; (2)
allolevad katte-joonised ja golden/meie renderdused kujutavad **mittekorpuse**
`proc3d`-i (`graphs/directed/proc3d.gv`, ~2620 pt), mis ei kuulu
paarsusuuringusse; korpuse `proc3d` variandid on nüüd vastavad null
erinevusega, seega pole nende jaoks katet näidata; (3) allolev `NaN`/`ratio=compress`
sõlme-x narratiiv on aegunud — praegune mõõtmine näitab, et kõik 76 sõlmepunkti
ühtivad täpselt, seega laiusvea → sõlmenihke ahel, mida see kirjeldab, ei
kehti enam `NaN` puhul.

**`NaN` režiimis `ratio=compress` (ajalooline).** Pere
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) oli
A2 juhtum, mille hinnang tollal maandus *diverged*, mitte
*structural-match*. Compressi x-võrgu simpleksi tee oli ustav — iga
piirangu sisend ühtis C-ga (laiusepiirangu väärtus, `containNodes` minlen-id,
aux-servade arvud 471/kaal 1612, `lrBalance` ja astmete järjestused kõik identsed)
*välja arvatud* 9 sõlme poolläbimõõdud, mille mõõtja teatas 0.5–1.03 pt
laiemana kui C. `ratio=compress`-i kaal-1000 pakkimine muutis tavaliselt lõdvad
vasakult-paremale eraldusnõuded **siduvaks**, nii et see piksli-alune laiusviga —
ilma compressita nähtamatu — ilmnes −3..−5 pt sisemise
x-nihkena. See nihe viis `Target<->TThread` sirge splaini 0.55 pt
üle sõlmekasti seina, nii et marsruuter painutas selle täiendavaks bezier-lõiguks (7
punkti vs C 4) — *struktuurne* delta, seega *diverged*. 9 laiuse sundimine
C väärtustele reprodutseeris C täpselt (sõlme-x 53/76→0/76 lahku; splain 7→4 punkti),
kinnitades, et jääk oli 100% ülesvoolu fondimeetrika, mitte compressi ega
splaini kood, **selle endise erinevuse puhul**. Täielikud tõendid (visuaalse
golden-vs-meie kõrvutuse + 4-vs-7-punkti splaini delta kattega):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (proosakirjeldus:
`…/nan-compress-xcoord.md`).

**Fondimeetrika mõõtmise näide (ajalooline — FreeType vs estimate).**
Natiivne Graphviz mõõdab päris teksti paigutuse pluginaga (mitte paarsusuuringus
kasutatava peata oraakliga) teksti FreeType'i/libgd glüüfilaiustega.
Pordi `EstimateTextMeasurer` ei kopeeri glüüfi rasterdajat. Enamiku stringide puhul
ühtivad need täpselt; mõne puhul erinevad nad
murdosa punkti võrra. Mõõdetud näide — Times-Roman 14 pt, string
`"/home/ek/work/src/lefty/lefty.c"` (31 märki):

| | laius |
|---|---|
| natiivne C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

Sama sõlme teine sildirida `"93736-32246"` mõõdeti **identselt**
(96.00 pt mõlemal) — viga sõltub stringist ja kogunevad glüüfi kaupa,
mitte ühtlane skaleerimistegur. See FreeType-vs-estimate lõhe on päris, kuid
**ei ole** see, mida paarsusuuring mõõdab (mõlemad pooled käitavad `estimate`-i); sellel oleks
tähtsust ainult siis, kui @knowvah/dot-engine'i väljundit võrreldaks päris fondiga C
renderdusega väljaspool seda uuringut.

**Allavoolu mõju endisele `proc3d` erinevusele (ajalooline).** Sildi
laius mõjutab sõlme suurust, mis mõjutab paigutust:

1. Laiem silt → veidi laiem sõlmekast (*ellipsi* sõlme puhul skaleeritakse laiust
   lisaks √2-ga, nii et +0.75 pt teksti → +0.53 pt poolläbimõõtu).
2. Sõlme poolläbimõõdud määravad x-koordinaadi võrgusimpleksi vasakult-paremale
   eraldusnõuded; need nõuded on `ROUND()`-itud täisarvudeks,
   seega võib piksli-alune laiusemuutus lükata nõude *N*-lt väärtusele
   *N+1*.
3. Võrgusimpleks valib seejärel erineva — kuid võrdselt optimaalse —
   täisarvulise x-jaotuse, nihutades mõnede sõlmede x-positsioone 1–2 ühiku võrra.

Mittekorpuse `proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, mitte
paarsusuuringu liige) puhul andis see **≤ 3.55 pt** erinevuse x-ulatuses
(**0.13%**), kaetuna allpool — **roheline = natiivne C `dot` (golden), punane =
@knowvah/dot-engine (meie)**:

![proc3d golden-vs-ours kate: roheline = C, punane = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Suurendatuna ilmus ääris peaaegu täielikult pikkadele failiteede ovaalsetele
siltidele:

![proc3d kate, suurendatud laiadele teesiltide ovaalidele: roheline = C, punane = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natiivne `dot` | Meie — @knowvah/dot-engine |
|---|---|
| ![proc3d, renderdatud C Graphvizi poolt](/img/proc3d-golden.svg) | ![proc3d, renderdatud @knowvah/dot-engine'i poolt](/img/proc3d-ours.svg) |

Eraldiseisev kirjeldus (algpõhjus, mõõdikupõhised arvud, reprodutseerimiskäsk)
asub oma lehel:
[**proc3d — kanooniline A2 fondimeetrika erinevus (ajalooline)**](/et/divergences-proc3d-a2).
See leht kirjeldab lahendatud erinevust mittekorpuse sisendil; praegused
korpuse `proc3d` variandid on vastavad.

**Miks see tollal aktsepteeriti.** FreeType'i glüüfikaupa laiuste bait-baidilt
kopeerimine iga fondi ja stringi puhul oleks nõudnud selle meetrikatabelite,
vihjamise ja ümardamise kopeerimist — suur, habras ja ikkagi mitte
garanteeritult täpne. Tekstimõõtja on jagatud primitiiv: iga korpuse silt
läbib seda, seega riskis ühele stringile suunatud parandus teisi
tajumatu tasu nimel regresseerida.
:::

### A3. `hypot` viigilahendus splaini marsruutimisel (`dot`) — SULETUD {#a3-hypot-tie-break-in-spline-routing-dot}

**Olek (2026-10-12): suletud.** Selle klassi all ei aktsepteerita enam ühtegi korpuse
id-d; jaotis on säilitatud mehhanismi ajaloolise dokumentatsioonina. Endised liikmed
(`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) on kõik värskes pühkimises **`conformant`**
(`test/corpus/parity-probe.json`).

**Mehhanism ja mis selle sulges.** Splaini sobitaja (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`) lõhestab sobitatud bézier' marsruudi sisepunktis, kus
hälve on suurim. Geomeetriliselt sümmeetrilisel kanalil erinevad kandidaatide hälbed
~1 ULP võrra, seega otsustab võitja viimase biti aritmeetika. Pordile oli omistatud
taandamatu lõhe („Apple `hypot` ei sobi ühegi portatiivse `hypot`-iga“) ja see
kompenseeris seda sallivalt, nihkeekvivariantse viigilahendusega. See omistus lükati
ümber: viigi otsustab C *täpne* aritmeetika, mis on reprodutseeritav. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) portis selle:
libm `hypot` kauguse jaoks (`route.c:448`), C range `>` võrdlus (`route.c:139`) ja
clangi `fp-contract` liitmine bézier' arvutuses (`route.c:137-138`), `mkspline`
determinandid (`route.c:181-183`), `dot` (459), `normv` (413), `B01` (488) ja `B23`
(494). Salliv viigilahendus on kadunud; `241_0` sõlmpunkt on C marsruutimisraamistikus
fikseeritud, sest C ei ole sellistel viikidel nihkeekvivariantne. See sulges `2368`,
`2371`, `2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` ja `graphs-decorate`. Graphviz 16.1.1 puhul erines `2368` taas, sellega mitteseotud põhjusel, natiivse versiooni `flat_reorder` muudatuse tõttu ([#158](#pending-16-1-1-ports)); see on jälle conformant, kuna muudatus on portitud.

`241_1` ei olnud `hypot` viik: selle sulges `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C rühmitab
kõik külgnevad lamedad servad, mis jagavad peaserva, üheks `make_flat_adj_edges`
kutseks ja kontrollib porte kogu rühma ulatuses, seega marsruuditakse pordiga serva
pordita õde abigraafi kaudu. Port jagas rühma pordi olemasolu järgi ja marsruutis õe
läbi `makeSimpleFlat`, mille lõige maandub teises `bezier_clip` punktis (54.28 vs
natiivne 54.46).

Mõlemad parandused kontrolliti värskete korpuse pühkimistega ilma regressioonideta
(päeviku read „T5 land“ ja „T6 land“,
`plans/plantuml-tracker-2/decision-journal.md`).

**Tõendid enne parandust (ajalooline).** `2368` oli võrdlusliige. Selle `376->76`
kaar lõhestati C-ga võrreldes vastasnurga poole; graaf ning selle kaare parandusjärgsed
C ja pordi teed enne parandust on säilitatud arhiivi jaoks.

::: details Graafi definitsioon (`2368.dot`)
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


### A4. Oraakel tunnistatult rikutud olekus (init_rank / pathplani pere) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Alates graphviz 16.1.2-st ei kirjuta oraakel selle pere jaoks midagi.** `dot`
> jätab nüüd renderdamise vahele, kui paigutus teatab veast, seega `1939`, `2470`, `2471` ja
> `2796` on uuringus oraakli vead, mitte vastavad ega
> lahknevad read; `1435` seda ei puuduta. Port renderdab need endiselt, nagu allpool
> kirjeldatud. Vt [16.1.2 renderdamise vahelejätmine](#render-skip-16-1-2). Allolev tekst kirjeldab
> seisu kuni graphviz 16.1.1-ni.
>
> **`graphs-structs` ei kuulu enam siia.** Ümardamisviga viis selle record-pordi serva
> lõpp-punkti marsruutimishulknurgast välja. Kaasas kantud oraakel
> võtab selle punkti alates graphviz!5265-st ([U12](#u12)) vastu: see trasseerib serva ja
> port on sellega võrdne alates teemast [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` ja `2825` ei kuulu enam siia.** Kummalgi on sõlm klastris ja
> hiljem deklareeritud astmehulgas, mis rikkus klastri astmed.
> graphviz!5195 parandas selle põhjuse ([U2](#u2)). Kaasas kantud oraaklil on parandus ja
> port järgib seda alates teemast [#376](https://github.com/knowvah/dot-engine/issues/376): mõlemad
> graafid paigutuvad veata ja port on natiivsega võrdne. Allpool nende kohta öeldu
> kirjeldab seisu enne seda parandust.

**Mõjutatud (graphviz 16.1 pühkimine):** `1435` (structural-match, maxΔ 0.39 ühel
splaini kontrollpunktil; oli 503 15.x oraakli vastu — langust ei bisekteeritud) ja
`1581` (diverged: ülemise taseme laste arv 39 vs 22, maxΔ 0). Pere
liikmed `1939` ja `2825` on **conformant** ja neil pole kirjet, ning `2470`
ja `graphs-structs` liitusid nendega 2026-07-11 (mõlemad kukkusid vastavaks
pärast ortho külgnevuse-ülevoolu/chancmpid, fmadd `polylineMidpoint` ja
poolpaarisarvulise viigi ümardamise parandusi — port reprodutseerib nüüd oraakli
taastamisväljundi täpselt, sealhulgas identsed kaotatud servad);
nende aktsepteerimiskirjed on pensionile saadetud. **`2796` ja `2471` liitusid nendega
graphviz 16.1-ga** (mõlemad `conformant` värskes pühkimises, aktsepteerimiskirjed
pensionile saadetud): port ja 16.1 oraakel nõustuvad nüüd `init_rank` taastamisväljundis,
sealhulgas kaotatud servades. Põhjust ei isoleeritud bisektsiooniga (kandidaadid on 16.1
dotgen'i port `3cfbf55c` ja kaotatud servade tarbimise parandus `5b6b9bfc`);
allolev `init_rank` kirjeldus on säilitatud klassi mehhanismina ja need kaks id-d on
pariteedipühkimisega fikseeritud vastavatena.

`1581` ja `2825` olid krahhitaaste juhtumid (fix-element-count-bucket
missioon): fuzzeri/degenereerunud sisendid, kus ülesvoolu testid väidavad **ainult**,
et dot ei jookse kokku (`test_1581`: ASan rikkumist pole; `test_2825`: krahhi pole,
kui `rebuild_vlists` tagastab -1). C satub sisemisele `Error:`-ile
(`install_in_rank` / `rebuild_vlists: lead is null`) ja selle taaste
loobub paigutuse sisust; port jõuab **identsete rankset-kustutamise
otsusteni** (hoiatuste paarsus kontrollitud: samad sõlme-/graafinimed
`mark_clusters`-i hoiatustes „already in a rankset“, cluster.c:317-320).

`2825` on nüüd täielikult suletud. Missioon fix-2825-rebuild-vlists (pärast 1581)
sulges kõigepealt ühe kihi lünga: port jõuab C *täpse* sisemise vea
seisuni — bait-baidilt identne stderr koos teadete järjekorraga
(`Error: rebuild_vlists: lead is null for rank 1`, siis eesliiteta
`agerr(AGPREV, ...)` jätk `concentrate=true may not work
correctly.`) — kusjuures `dotLayoutPipeline` edastab õigesti
`dot_position`-i ebaõnnestumise, et jätta vahele `dot_splines`/`dotneato_postprocess`,
mis vastab C `dotLayout`-ile (`if (r != 0) return r;` pärast `dot_position`-i,
dotinit.c:322-325). Järeltöö (2. osa) sulges seejärel allesjäänud
renderduskihi lünga: C `emit_node` filtreerib iga sõlme tingimusega `node_in_box(n,
job->clip)` (emit.c:1806-1809) ja sellel katkestusteel on `job->clip`
degenereerunud, sest `GD_bb`-d ei seadnud kunagi `set_aspect` (vahele jäetud
`dot_position`-i sabas) — seega väljastab C *null* sõlme, ainult (samuti
degenereerunud) klastri raamid. Port portis sama `node_in_box` värava
(`src/gvc/device.ts:renderNode`, kasutades `job.bb`/`job.pad` `job->clip`-i
ühelehe-vastena) ja lakkas arvutamast usutavat piirkasti
sõlmede elavatest asukohtadest, kui `g.info.bb` on seadmata
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` sõna-sõnalt, peegeldades
`init_gvc`-i `gvc->bb = GD_bb(g)`, emit.c:3272) — iga paigutusmootor
seab niigi ise `g.info.bb` enne `render()`-i igal mittekatkestaval
teel, seega on see tervetel graafidel bait-baidilt identne ja muudab väljundit
ainult sellel katkestusteel. `2825` on nüüd `conformant` (4-elemendine väljund,
bait-baidilt oraakliga identne). Vt
`.agent-notes/2825-rebuild-vlists-abort.md` mõlema osa mehhanismi täielikku jälge.
`1581` ei jõua vastuolulisse seisu üldse (*teistsugune*
upstreami klastriakna viga, mitte `rebuild_vlists`), seega paigutas see
oma allesjäänud graafi täielikult; see lünk suleti teemaga
[#376](https://github.com/knowvah/dot-engine/issues/376). Oraakli väljund
`1581` puhul oli taastamisjääk, millel puudus upstreami määratletud semantika. Tõendid:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Kõigil
neil sisenditel on katki **C oraakel**, nii
graphvizi enda sõnul: `2471`, `1939` ja `1435` on upstreamis
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
(teemad
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), vrd
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); ainus paranduskatse,
[mustandina MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
on endiselt liitmata mustand (viimati muudetud 2026-03-20). `graphs-structs` kuulus
vana record-marsruutimise kao klassi (#102/#242/#274/#1323), mille stabiilne
graphviz 15.0.0 renderdab õigesti — arendusehituse oraakli regressioon, mille parandas
graphviz!5265 ([U12](#u12)).

**Mida C teeb.** `init_rank` liikmetel (`2796`, `2471`, `1939`)
sulgeb natiivse dot-i x-koordinaadi abigraaf suunatud tsükli läbi
klastriseina piiranguservade; selle
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
ei suuda kõiki sõlmi läbi vaadata, trükib `Error: trouble in init_rank`, ja
paigutus jätkub sellest taaste olekust — failidel `2471`/`2796` lõpeb see
`Pshortestpath` triangulatsioonijäägi ja kaotatud servadega. Failidel `1435` ja
`graphs-structs` on rikutud etapp pathplan ise (kõrvalõikamise
triangulatsiooni ummikud; kaotatud record-pordi serv).

**Sisendid kontrollitud, seejärel muudetud ustavaks (see on kandev osa).**
Missioon `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
väljastas piirangugraafi, mida mõlemad pooled söödavad võrgusimpleksile, rida realt,
iga pere liikme kohta — ja leidis, et pordi varasem „puhas“ käitumine
selles peres tulenes **neljast tõelisest pordi veast**, mis kõik on parandatud:

1. `flatEdges` jättis vahele C
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   kutse, jättes klastri astmeaknad vananenuks pärast lamesildi vnode-i
   lisamist (see üksi pani pordi kaotama **9** serva failil `2471`, kus C
   kaotab 6).
2. Sama-`group` serva karistus rakendus iseendasse suunduvatel servadel, mitte
   sama mittetühja rühma lõpp-punktidel
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` kasutas C `_WIN32` väärtust 100; oraakli platvorm kasutab 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Triangulatsiooni ummik katkestas `Pshortestpath`-i C hoiata-ja-jätka +
   sirgjoone varuvariandi asemel
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Pärast parandust on pere NS piirangute väljastused C-ga **rea-identsed**
(253 rank2 kutset failil `2471`; kõik kutsed failidel `1939`/`1435`/`graphs-structs`),
ja port järgib C-d läbi tunnistatult rikutud taaste: samad
kaotatud servad (`3->16` failil 2796; identsed 6 failil 2471), samad elemendipuud.
`1939` muutus täielikult vastavaks. Jääkarvulised deltad (ja 1435
erinev pathplani jääk) on käitumine *taaste oleku sees*, mida
projekti poliitika tahtlikult ei jälita.

**`2723` (segfault; kinnistatud, mitte jälitatud).** Natiivne `dot` segfaultib (exit 139)
failil `tests/2723.dot` (suunamata, `rank=same` rühmad, sildistatud servad), seega pole C-l
väljundit, millega ühtida. Ülesvoolu
[probleem #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) on avatud ja
`tests/test_regression.py:test_2723` on `xfail`. Port viskab
`InternalError` (`INTERNAL_ERROR`, `TypeError` põhjusega failist
`src/layout/dot/flat.ts:flatLabelYpos`, kus `rank[r-1]` on undefined). Õiget oraaklit
puudumisel jääb aus ebaõnnestumine kehtima ja porti ei muudeta;
`src/layout/dot/flat-2723.test.ts` kinnistab selle. Uuendage seda testi, kui ülesvool parandab
probleemi.

**Poliitikamärkus.** Varasem A4 seisukoht („port vastab probleemi
ootustele; ärge replitseerige“) põhines uskumusel, et pordi
atsükliline abigraaf tuli healoomulisest lokaalsest variandist. See ei tulnud — see tuli
veast (1), mis `2471` tõendatult paigast viis. Ustavus C
lähtekoodile võitis: port reprodutseerib nüüd C tunnistatult rikutud tulemusi
kontrollitult identsetest sisenditest, ja iga siinne kirje tuleks
**uuesti mõõta, kui ülesvool vastava probleemi parandab** (oraakli väljund
muutub; oodake, et need id-d süttivad selle uuenduse juures regressioonidena — see
on kavandatud, mitte mädanemine).

**Tõendid.** Id-põhised võrdluslehed (kõrvuti renderdused + tõenduskirjed):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(paranduseelne baasjoon säilitatud failis
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnoosiartefaktid: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Kehtetud sisendbaidid (kodeeringu esitus) {#a5-invalid-input-bytes-encoding-representation}

**Mõjutatud:** uuringus alates #207 mitte midagi. `1367` oli ainus kirje
(diverged, maxΔ 0, üks struktuurne erinevus); nüüd on see **conformant** ja selle
aktsepteerimine on pensionile saadetud. A5 alla jäävad sõne-API enda piirang ja
kaks sellele järgnevat lõiku.

**Mis erines.** `1367` sisaldab sõlme nime sees alasti UTF-8 jätkubaiti (`0x80`).
C käsitleb alasti jätkubaite 0x80–0xBF kui „kehtivaid
märke, mis esindavad iseennast“ (`lib/common/utils.c:htmlEntityUTF8`, hoiatust pole),
ja sõlme nime `<title>` tekst möödub märgistikukonversioonist täielikult (`agnameof`
baidid voolavad otse `gvputs_xml`-i). Oraakli SVG sisaldab seega
toorbaiti ja **ei ole kehtiv UTF-8** vaatamata deklareeritud kodeeringule. Korpuse
koormus dekodeeris sellise faili varem Latin-1-na (`0x80 → U+0080`), nii et
port väljastas korrektse UTF-8 (`\xc2\x80`).

**Kuidas see suleti.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
annab pordile C baidimudeli. `parse` võtab faili baidid `Uint8Array`-na;
bait, mis ei kuulu ühtegi korrektsesse UTF-8 jadasse, kantakse
ühe paariliseta alumise surrogaadina (U+DC00 + bait), mõõdetakse ühe baidina ja
kirjutatakse `encodeBytes`-iga tagasi selle baidina. Korpuse töötajad loevad ja
kirjutavad nüüd baite, seega sulges sama muudatus ka ülejäänud pere: `1472`
(sildilaiused, xdot `T` baidiarv, mõlemad Latin-1 varuvariandi hoiatused; baidilt
võrdne natiivsega `-Tdot` ja `-Txdot` puhul), `graphs-b56` `plain` read
seitsmel mootoril ning `share-Latin1` ja `windows-Latin1` `json` read.

**Mida sõne endiselt ei suuda.** `renderSvg`, `tryRenderSvg` ja
`renderSvgAsync` võtavad sõne ning nii ka `parse(string)`. Sõnel pole
viisi öelda „bait `0x80`“: U+0080 on kehtiv kahebaidine jada
`C2 80` ning seda port selle eest mõõdab ja kirjutab. Kutsuja, kes
vajab natiivse tulemust faili puhul, mis pole kehtiv UTF-8, annab funktsioonile `parse` baidid.
See on API leping, mitte erinevus ühelgi korpuse real.
Ülejäänud jääkjuhtumid on loetletud ADR-0005-s: korrektne mitmebaidine
jada `charset=latin1` baidisisendis (C teisendab selle bait-baidilt, port
säilitab märgi) ja HTML-laadsed sildid, mis sisaldavad kehtetuid baite.

**HTML `SIDES` hoiatused näitavad baiti märgina.** `sidesfn`
(`lib/common/htmllex.c`) hoiatab üks kord iga väärtuse baidi kohta, mis ei ole
`l`, `t`, `r` ega `b`. See trükib baidi `%c` abil ja selle märgiga `char`
väärtuse `%d` abil. Mitte-ASCII tähe puhul (`é` on `0xC3 0xA9`) kirjutab natiivne
kaks üksikut baiti, mistõttu ka selle stderr ei ole kehtiv UTF-8. Port trükib
samad kaks hoiatust samade arvudega (`-61`, `-87`). Kuna selle hoiatused
on JS-i sõned, kuvab see iga baidi märgina, mille Latin-1 koodipunkt see on
(`Ã`, `©`). #207 jättis selle nii, nagu oli (väljaspool selle ulatust).

**Mõned numbrilised märgiviited siltides säilitavad oma märgi.**
`htmlEntityUTF8` (`lib/common/utils.c`) kirjutab viite väärtuse ise ühe kuni
kolme baidina. Viidete `&#127;`, `&#2047;`, surrogaadi (`&#55296;` kuni
`&#57343;`) ja iga `0xFFFF`-st suurema väärtuse korral (`&#128512;` annab `FF 98 80`)
ei ole need baidid kehtiv UTF-8 ning natiivne kirjutab need muutmata. Port
kirjutab märgi, mida viide nimetab (surrogaadi puhul U+FFFD).
Teksti laiust hinnatakse baidi kaupa, seega võib erineda ka sildi laius.
HTML-silte see ei puuduta: expat dekodeerib nende viited kehtivaks UTF-8-ks.
Baidimudel suudaks nüüd hoida natiivse baite, kuid nende kirjutamine muudaks
sõnesisendi väljundit, mille #207 otsus välistas; küsimus on
teemas [#339](https://github.com/knowvah/dot-engine/issues/339).

**Toores DEL `charset=latin1` all säilitab oma ühe baidi.** `latin1ToUTF8`
(`lib/common/utils.c`) kirjutab väärtuse ühe baidina ainult siis, kui see on alla
`0x7F`, seega `charset=latin1` graafis kirjutab natiivne baidi `7F` kujul
`C1 BF`, mis pole kehtiv UTF-8. Port säilitab U+007F, nagu ta teeb ka
`&#127;` puhul, nii sõne- kui ka baidisisendil; see on sama küsimus, #339.

**Tõendid.** `1367` #207-eelse seisu kohta:
[võrdlusleht](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(kõrvuti renderdus + tõenduskirje). Sulgemise kohta: ulatusridade
tabel failis
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
ja 45 oraakli katset, mida taasesitab `src/common/html-entities.bytes.test.ts`.

---

### A6. `unsigned int` lõuendi ülevool degenereerunud sisendil {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Mõjutatud:** puudub. sfdp `2556` (NaN paigutus) ühtib natiivsega alates [#208](https://github.com/knowvah/dot-engine/issues/208); vt [A6b](#a6b-degenerate-nan-layout). `1314` —
fuzzerist tuletatud sisend (`fontsize="991836031967s8"`), mille absurdne fondisuurus
paisutab joonise ~2.75e11 pt-ni — on graphviz 16.1-s **conformant** ja selle
aktsepteerimine on pensionile saadetud: port kitsendab nüüd lehe suuruse samamoodi nagu
natiivne `ROUND` teisendus (`47f3165d`) ja ehitab lehe kärpe `setup_page` järjekorras
(`da6c4a53`). Allolevad mehhanismilõigud kirjeldavad algset erinevust.

**Mis juhtub.** C salvestab `job->width` / `job->height` kui **`unsigned int`**
(`gvcjob.h:327-328`). Hiiglasliku punktisuuruse `ROUND(...)` (`emit.c:1249-1250`)
ületäitub 32 bitis ja pakitakse mod 2³², ning SVG taustaprogramm väljastab selle
**märgiga** `%d` kaudu (`gvrender_core_svg.c:258-259`) — seega trükib C
`height="-425618343"`. Port hoiab matemaatiliselt järjekindlat (pakkimata)
väärtust. Iga teine väärtus — sõlme ellipsi `cx/cy/rx/ry`, juure `translate`,
hulknurk, teksti `font-size` — on bait-baidilt identne; erinevad ainult ülataseme `<svg>`
laius/kõrgus.

**Miks me seda ei jälita.** C 32-bitise täisarvu ülevoolu replitseerimine ei ole
portimist väärt paigutuskäitumine ja sisend on degenereerunud. Vaadake uuesti üle, kui ülesvool
parandab ülevoolu (nt laiendab välja või piirab suurust).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenereerunud NaN-paigutus (`sfdp`, patoloogiline `repulsiveforce`) — SULETUD {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Olek (2026-11-30): suletud.** `2556` ühtib alates
[#208](https://github.com/knowvah/dot-engine/issues/208) natiivsega formaatides
`plain`, `plain-ext`, `dot`, `xdot`, `svg` ja `json` ning selle aktsepteerimine on
pensionile saadetud. Jaotis on säilitatud ajaloolise dokumentatsioonina.

**Klass.** `repulsiveforce=100` (⇒ tõukejõud kasutab `pow(dist, 101)`) viib
vedru-elektrilise lahendaja **NaN-ini mõlemas mootoris**. Natiivne oraakel ise
väljastab kõik sõlmede ja servade positsioonid `nan`-ina ja degenereerunud
piirdekasti. Erinev oli ainult see, kuidas kumbki pool selle paigutuse välja
kirjutas.

**Mehhanism.** See jaotis väitis varem, et C ümardab `NaN`-i `int`-iks. See oli
vale. `compute_bb` alustab oma kasti väärtustest `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) ja laiendab seda
funktsioonidega `fmin` / `fmax` (`expandbp` ja `expandbbf`,
`lib/common/geomprocs.h:45-66`), mis tagastavad teise operandi, kui üks on NaN.
Ükski sõlme kast ega splaini punkt ei satu kasti, seega säilitab see algväärtused
ning nihutamine alumise vasaku nurga võrra annab `bb="0,0,-4.295e+09,-4.295e+09"`.
Port alustas väärtusest ±Infinity, laiendas kasti funktsioonidega `Math.min` /
`Math.max` (mis tagastavad NaN-i) ja langes tagasi nullkastile.

**Suletud ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Pordi kaks
`compute_bb` koopiat kasutavad C algväärtusi ja `fmin` / `fmax` ning võrdlevad
silte nii, nagu seda teeb `addLabelBB` (`src/common/compute-bb.ts`); `plain`
prindib `nan`, `inf` ja `-0` nii nagu C `%.5g` (`lib/common/output.c:71`). Serva
joonistusoperatsioonid, mida see jaotis samuti loetles, ei erinenud enam, kui #208
algas: `xdot` erines ainult `bb` ja taustahulknurga poolest. Sama muudatus annab
natiivse NaN-paigutuse neato `mode=sgd` jaoks, kui liikme kaks sõlme langevad
kokku (`lib/neatogen/sgd.c:223-225` ei sisalda nulltesti; port jättis liikme varem
vahele).
Üks erinevus sellise paigutuse puhul on lahtine ega ole aktsepteeritud: kui sildiga
serva iga punkt on NaN, katkestab natiivne töö funktsioonis `polylineMidpoint`
(`lib/common/splines.c:1224`) ja port tagastab väljundi
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Pordi parandused, mis selle ligipääsetavaks tegid (mitte ära jälitatud — tõelised vead).** Enne
neid ei suutnud port degenereerunud olekusse isegi jõuda: (1) `armPow`
(`src/common/arm-pow.ts`) viskas erandi igal mittekiirtee argumendil; nüüd portib see ARM
`pow.c` täieliku erijuhtumi haru, nii et `pow(NaN, y) = NaN` nagu libm-is. (2)
`bezierClip` (`src/common/splines-geom.ts`) tsüklis lõputult NaN kontrollpunktidel,
sest selle koonduvustest oli C `while (ABS > .5)` naiivne eitus
(ekvivalentne lõplike väärtuste jaoks, mitte NaN-i jaoks); nüüd peegeldab see C-d täpselt ja
lõpeb NaN-il. Mõlemad on C-ustavad ja mõjutavad ainult NaN sisendeid.

---

### A7. `round()` kastiseina ümardamispiir (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Mõjutatud:** `graphs-honda-tokoro` ja (lisatud 2026-07-28, uus 905-kirjelises
universumis) selle `graphs/directed/` sõsar `tree-graphs-directed-honda-tokoro`
(mõlemad structural-match, maxΔ ≈ 1 pt ühel real `n012->n011`). Sõsar
erineb ainult `samearrowhead` atribuutide poolest, mis ei puuduta selle paari
marsruutimist — selle `n012->n011` geomeetria on aktsepteeritud id-ga bait-baidilt identne
nii pordi kui ka oraakli poolel, seega kandub allolev mehhanism sõna-sõnalt üle.

**Mis erineb.** `maximal_bbox`-i pea-koridori kasti sein maandub sisemisele
x=90 juures C-s versus x=89 pordis kahe
`n012->n011` paralleeli jagatud `samehead` pordi jaoks. Jagatud pordi konstruktsioon (`buildSharedPort`) ja
paralleelide rühmitamine on mõlemad C-ga bait-baidilt vastavad; 1 px lõhe on puhtalt
`round()` ümardamispiiri artefakt — ~1e-14 ülesvoolu ujukoma müra
lükkab täpselt `.5` piiril oleva väärtuse naabertäisarvuni. Pordi
`maximal_bbox` valem peegeldab juba C-d täpselt.

**Miks me seda ei jälita.** `round()` on primitiiv, mida läbib iga korpuse marsruuditud
serv; selle piirikäitumise nügimine selle ühe juhtumi järgi on
korpuseülene regressioonirisk 1 px nimel 2 serval — sama jagatud primitiivi
piirang nagu `bbox-class-control-hull-vs-curve` all märgitud kontrollkesta ümardusmüra puhul. Täielik diagnoos:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA ümardamine vs range IEEE (`dot`) — SULETUD {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Olek (2026-10-12): suletud.** Selle klassi all ei aktsepteerita enam ühtegi korpuse
id-d; jaotis on säilitatud ajaloolise dokumentatsioonina. Mõlemad teadaolevad
eksemplarid on **`conformant`**: `2620` (2026-07-11) ja `2646` (2026-10-12).

**Otsustatud igas kohas (2026-12-13, #336).** Oraakli enda kompilaatori väljund loetleb
iga korrutamise-liitmise, mille clang kokku tõmbab. Iga sellise kohta C funktsioonis,
mis pordis olemas on, ütleb register
(`plans/issue-336-fma-contraction/harness/ledger/`), mida port teeb: sulatab selle
funktsiooniga `fma()` (`src/common/fma.ts`), jätab selle tavaliseks, sest korrutis on
täpne, või jätab selle sulatamata seal, kus seda teeb oraakli vektoriseeritud
põhitsükkel. `fmin`/`fmax` kutsed käivad läbi `src/common/libm-fminmax.ts`. `poly_init`
oli sulatatud juba enne #336. Järgnev on ajalugu.

**Klass.** clang arm64 kompileerib oraakli binaari lipuga `-ffp-contract=on`,
sulatades valitud korrutus-liitmisjadad üksikuteks FMA käskudeks;
port jookseb V8-l, mis teostab ranget IEEE-754 ümardamist. Bitiliselt identsete
sisendite korral lähevad need lahku 1-2 ULP võrra mis tahes avaldises, mille
kompilaator otsustas kontraheerida. Teada oli kaks eksemplari, kahes erinevas
kohas, kahe erineva võimendusmehhanismiga:

- **2646** — ULP tekkis `Proutespline`-i `points2coeff`/`solve3`
  kuupvõrrandi lahendis ja lülitas otse ümber splaini sobitaja juurte arvu.
- **2620** — ULP tekkis `poly_init`-i hulknurga tipuulatuse tsüklis
  (sõlme suurus) ja seda võimendas allavoolu `ortho` ustav sammupõhine
  täisarvuline kärpimine võrdse maksumusega labürindikoridori viigi ümberlülituseks.

**Suletud: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Kolm smode pikka servalõiku (`edge2575`, `edge3905`,
`edge15467`) lõpevad paralleelse puutujaga tõkkeseinal, seega on `splinefits`
lõikekuupvõrrandil peaaegu kahekordne juur. `points2coeff` ehitab selle kuupvõrrandi
katastroofilise taandumise kaudu; oraakel liidab `route.c:397-398` ja `solvers.c:43`,
nii et range IEEE-ga port sai teistsuguse `solve3` juurte arvu, võlts-ristumise ja
ühe lisa `a`-poolitamise (maxΔ 42.09). Varasem järeldus, et see on taandamatu
(„tarkvaraline FMA emulatsioon kogu splaini sobitajas“, ümberlükatud osalise
parandusega), lükati ümber: kontraktsioonikohad on lõplikud ja loendatavad. Port
peegeldab nüüd iga kontraktsiooni funktsioonides `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) ja selle sisseehitatud `solve2` (80, 85), ning
`solve3`/`solve2`/`solve1` on C kujule ümber portitud. Kõik 42 432 jäädvustatud
`Proutespline` kutset failis `2646` on oraaklist bitiliselt identsed (päeviku rida
„T7 land“). Algne diagnoos (mehhanismi osas endiselt kehtiv):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Mõjutatud (ajalooline):** `2620` (oli structural-match, maxΔ 585; 423 erinevust
24 serva teel + 22 nooleotsal). **Kukkus vastavaks 2026-07-11**:
ustav `sgraph` külgnevuspuhvri ülevool + `chancmpid` kahesuunalise
sisalduvuse port (vt `.agent-notes/ortho-maze-circo-rca.md`) kõrvaldas
lahknevuse; aktsepteerimiskirje on pensionile saadetud ja see jaotis on säilitatud
A8 klassi dokumentatsioonina.

**Mis erineb.** `ortho` (`splines=ortho`) torujuhe on C-ga bait-baidilt vastav
identsete sisendite korral — tõestatud C täpse labürindisisendi
(koordinaadid, `xsize`/`ysize`) süstimisega pordi ortho etappi: 378/378 marsruuditud
lõiku tulevad bait-baidilt identsed, seega ei ole `src/ortho`-s midagi süüdi.
Tegelik lahknevus on 1-2 ULP labürindi *sisendis*: sõlme `ysize` (ja astmesisese
akumulatsiooni kaudu `ND_coord.y`), mis arvutatakse C `poly_init`
hulknurga tipuulatuse tsüklis (`shapes.c`), mis
`-ffp-contract=on` all sulatab `R.x += sidelength*cosx` FMA-ks, mis on ~1
ULP suurem kui pordi range IEEE aritmeetika (mõlemad pooled teostavad
aritmeetiliselt identset avaldist). `2620`-l on 173 murdlaiusega
hulknurksõlme; kõik näitavad C ≥ port 1-2 ULP võrra. Seda ULP-d võimendab — mitte
ei põhjusta — `ortho` Dijkstra lõdvendus, mis kärbib ustavalt oma
jooksvat kaugust samm-sammult (`sgraph.c:165`, pordis peegeldatud kui
`Math.trunc`) kaaludel, mis on tuletatud toorrakkude ulatustest
(`maze.c:257`). ULP-nihutatud geomeetria lülitab ümber võrdse maksumusega koridori viigi
4 marsruuditud serval (teed + nende nooleotsad); ülejäänud erinevused on
±1-raja ümbernummerdamise kõrvalnähud neist 4 ümberlülitusest.

**Miks see toona aktsepteeriti (näidatud kontrollitud eksperimendiga; ajalugu).** Eraldiseisev
C koormus, mis varieeris ainult `-ffp-contract`-i, reprodutseeris mõlemad pooled
lahknevas kuusnurga tipus: `-ffp-contract=on` → `310.29250168188713`
(ühtib oraakliga), `-ffp-contract=off` → `310.29250168188707` (ühtib
pordiga), kusjuures lahknev operatsioon on isoleeritud tipuni `i=3`
(`R.x=-0.50000000000000011` sulatatud vs `-0.5` sulatamata). Teine
sisendisüstimise eksperiment (ainus muutuja: ortho sisendväärtused) kinnitas
võimendi: pordi enda `orthoEdges`-i söötmine C täpse
`coord`/`xsize`/`ysize`-ga kukutab kõik 4 koridori lahknevust 0-ni — ortho
koodil pole viga, see on lihtsalt tundlik (nagu C enda labürindi-maksumuse
marsruutimine) oma sisendi 1-2 ULP nihkele.
Toona aktsepteeriti seda kompileeritud artefaktina; nüüd sulatab port ka selle.
Täielik diagnoos: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emuleeritud erand (mitte aktsepteeritud): `visibility.c:area2`.** Üks kontraktsioonikoht
SIISKI reprodutseeritakse bitt-bitilt, selle asemel et seda aktsepteerida: pathplani `area2`
kompileerub käskudeks `fnmul`+`fmadd` (täpne esimene korrutis − ümardatud teine), seega ei ole selle
märk 0 iga lõigul oleva punkti puhul, isegi mitte päringupunkti puhul, mis on
bitiliselt võrdne lõigu otspunktiga. `src/pathplan/visibility.ts` liidab sama
korrutise ja `src/pathplan/triang.ts:area2Sign` võtab märgi: tavaline
vahe otsustab seal, kus tavaline ja liidetud märk tõestatavalt ühtivad, ja liidetud
väärtus otsustab nullilähedastel juhtudel. Kuni graphviz!5265-ni ([U12](#u12)) oli
funktsioon `triang.c:ccw` ja `Pshortestpath` ebaõnnestus, kui see märk pani
lõpp-punkti väljapoole iga kolmnurka („destination point not in any triangle“):
`makeMultiSpline` langes siis iga kokku liidetud 2-tsükli puhul tagasi tavalisele marsruutimisele.
Alates teemast [#450](https://github.com/knowvah/dot-engine/issues/450) võtab vähem kui 1e-6 väljas olev lõpp-punkt mõlemal poolel
lähima kolmnurga.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm trig 1-ULP → CDT kaasringse viigi ümberlülitus (`circo`/`twopi` multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klass.** V8 `Math.sin`/`Math.cos` ei ole bitiliselt identsed Apple libm-i
`sin`/`cos`-iga (tõestatud: 1-ULP lahknevus nurgal `2π·4.5/8`, mis on üks kaheksast
ellipsitakistuse nurgast). V8 trigonomeetria ümardamine sõltub ka protsessorist
ja Node'i versioonist: sellel nurgal tagastab Node 22–26 arm64-l 1 ULP nihkega
väärtuse, samas kui Node 26 x64-l ja Node 20 arm64-l tagastavad korrektselt ümardatud
väärtuse. Selle registri läbimised ja RCA-d käisid oraakli kõrval selle macOS
arm64 masinal. `makeObstacle`-i ümber ringi joonestatud 8-nurga tipud
pärivad selle ULP, seega erinevad kolmnurkmarsruuteri sisendkoordinaadid
oraakli omadest ≤6e-14 võrra. Sümmeetrilised paigutused (võrdse suurusega sõlmed astmel/rõngal) teevad
marsruuteri nelinurgad reaalarvulises aritmeetikas **täpselt kaasringseks**, seega on täpne
incircle-predikaat noaterval: sisendi ULP muudab selle märki,
piiranguga Delaunay diagonaal lülitub ümber ja koridorihulknurk, mille puhul
`Pshortestpath` oraaklis ebaõnnestus („destination point not in any triangle“ →
tavalise splaini varuvariant), õnnestus pordis (või vastupidi). Saadud
splainid erinesid ~0.2–0.5pt võrra. Alates graphviz!5265-st ([U12](#u12)) koridor
enam ei ebaõnnestu seetõttu, et ümardamine viib tipu välja, seega on klassi see mõju
kadunud; ümber lülitunud diagonaal võib endiselt valida teise koridori. (Nüüd suletud)
**A3**/**A8** sugulane: taandamatu
ujukoma portatiivsuspiirang allpool C lähtekoodi semantikat — ühtimine
nõuaks Apple libm-i täpse `sin`/`cos` ümardamise reprodutseerimist JS-is.

**16.1 uus lähtejoon.** Multispline koridori geomeetriast puudus clangi FMA kontraktsioon
(ellipsi nurga radikand, `mkCtrlPts`, `DIST` = sqrt(fmadd), `line_intersect` skalaarkorrutis);
`f66ac638` (`fix(neato): mirror fma contraction in multispline routing geometry`)
peegeldas selle. twopi ja neato `241_0` — mille see klass oli omistanud allolevale
kaasringsele viigile — said **conformant** (aktsepteerimised pensionile saadetud) ja
sfdp `42` osutus viigita (see on A1 triiv, vt
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0` muutus hiljem **conformant**, pärast teist triangulatsiooni pordipoolset parandust (tahkude tippude järjestus servavahetuse järel; vt allolevat fdp lõiku). circo `241_0` muutus **conformant**, kasutades `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: arm64-l on V8 `Math.sin(9π/8)` 1 ULP korrektselt ümardatud libm-i väärtusest
kõrval, mis nihutas iga ellipsitakistuse ühte nurka ja lülitas koridori ümber
(aktsepteerimine pensionile saadetud). Port loeb nüüd kõik üheksa nurgaväärtust hosti libm-i tabelist, seega tulemus ei sõltu enam käitusaja `Math.sin`-ist. sfdp `241_0` diagnoositi sama ülesandega uuesti ja
on nüüd A1 (vt allolevat sfdp lõiku).

**Mõjutatud:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
igaühel 1–2 servasildi asukoha erinevust — libm-i 1 ULP tekib
`poly_init`-i ühikutipu trigonomeetrias (`hypot`/`atan2`/`sin`), viib ühe sõlme
arvutatud kõrguse ULP võrra üle miinimumsuuruse piirangu, millele oraakel
maandub täpselt, ja kaskaadib `floor()` kaudu xlabel R-puu laadimises
üheks sildikandidaadi ümberlülituseks. Korrektselt ümardatud hypot-parandust prooviti ja
see LÜKATI ÜMBER: see parandas `2343`, kuid tekitas regressiooni `2168_3`-l, mille kaheksanurga suurus
läbib sama kutset, kus oraakli väärtus EI OLE korrektselt
ümardatud — ükski deterministlik hypot-poliitika ei ühti oraakliga mõlemal).
`2168_1` kuulus algselt sellesse klassi, kuid muutus
vastavaks, kui port emuleeris oraakli fp-kontraheeritud `ccw`-d
(pathplan `triang.ts`): selle koridori ebaõnnestumist juhtis FMA-ga liidetud
`pointintri` tipu-otspunkti tagasilükkamine, mille port reprodutseeris
bitt-bitilt, nii et CDT-diagonaali ULP viik seal enam ei ilmnenud. Alates
graphviz!5265-st ([U12](#u12)) ei ebaõnnestu koridor kummalgi poolel ja
`2168_1` on natiivsega võrdne mootoritel neato, circo, fdp ja sfdp.

**Miks aktsepteeritud (taandamatus tõestatud kontrollitud eksperimendiga).**
CDT ise on süüst vabastatud: pordi `mkSurface` on GTS
0.7.6 inkrementaalse lisamise ustav port (`cdt.c`: 1→3 lõhe + rekursiivne
`swap_if_in_circle`, piiranguservad eelloodud ja vahetamatud,
`remove_intersected_*` + `triangulate_polygon` piirangute jõustamine), ja
eraldiseisev C koormus, mis lingib **päris GTS teegiga** ja mida söödeti pordi
bit-täpsete ruuteri sisenditega, reprodutseerib pordi triangulatsiooni tahk-tahult
(2168_1: 22/22; 241_0: 185/185). Incircle determinandi täpne ratsionaalarvuline
hindamine kahel sisendikomplektil kinnitab märgi ümberlülitumist (+1 pordi
sisenditega, −1 oraakli omadega). Jääkmuutuja — 1-ULP
trigonomeetria erinevus — isoleeriti `Math.sin`/`sin` bitimustrite
otsese võrdlemisega.

**Mootoriraja aktsepteerimine (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Twopi/circo **xdot-mootorirajad**
(`parity-twopi.json` / `parity-circo.json`, natiivne `dot -K <engine>
-Txdot` oraakel, `test/corpus/engine-walk.ts`, semantiline joonistusoperatsioonide võrdlus
±0.01 juures — vt `test/golden/compare-xdot.ts`) toovad esile sama mehhanismi
sõltumatult ülaltsiteeritud dot-mootori SVG-uuringust: twopi `2239` (1
joonistusoperatsiooni erinevus — `_ldraw_` serva sildi tekstipositsiooni ümberlülitus, sama
`poly_init` ühikutipu trigonomeetria ULP, mis kaskaadib läbi `floor()` xlabel
R-puu ahela; `2343`, `share-b29` ja `windows-b29`, mis algselt aktsepteeriti
selle kirje all, *parandati* 2026-07-11 ustava fmadd kontraktsiooniga
`polylineMidpoint`-is — vt allolevat b29-pere lõiku) ja circo `241_0` (41
joonistusoperatsiooni erinevust, Δ≈0.2pt serva `1->2` marsruuditud bezieril — sama
CDT-diagonaali koridori ümberlülitus; otsustuspäevik, 2026-07-10 kirje „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **pensionile saadetud 2026-10-23** — conformant, kuna port võtab takistuse
8-nurga jaoks hosti libm-i `cos`/`sin`, vt 16.1 uut lähtejoont ülal). Aktsepteeritud mootoriraja tasemel failiga
`test/corpus/accepted-divergences-engines.json`, mille `parity-report.ts` ühendab
faili `PARITY-twopi.md`/`PARITY-circo.md` — sama ühendus, mida `accepted.ts` teeb
dot-raja `PARITY-dot.md` jaoks.

**circo `2475_2` ja `2095_1` — kaasringne closestNode hypot viik (parandatud).**
Ühes selle 10762-sõlmelise graafi 28-sõlmelises komponendis valib circo
`getRotation` (`circpos.c:73-92`) paigutuse alguspunktile lähima ploki sõlme
`hypot` abil, et otsustada alamploki pööre. Kaks kaasringset sõlme on
efektiivselt võrdsel kaugusel; V8 korrektselt ümardatud `Math.hypot` ja Apple
libm-i `hypot` ümardavad selle kauguse 2 ULP võrra erinevalt, mis lülitab ümber
range `<`, valib teise sõlme ja pöörab/peegeldab alamploki ~20° (18 sõlme
liigub, max 296.7pt; ülejäänud 10744 sõlme on bitiliselt identsed, nagu ka
plokipuu, ringi järjestus ja iga `centerAngle`). `2095_1` tabas sama viigi (2197
joonistusoperatsiooni erinevust, kolm jäika plokipööret). Mõlemad olid
aktsepteeritud kuni 2026-10-16, mil lähima sõlme otsing läks üle pordi
bititäpsele Apple'i `hypot` mudelile (`src/common/libm-hypot.ts`); nüüd vastavad
mõlemad nõuetele. Eraldiseisev reprodutseerimine:
`.agent-notes/circo-2475-590-repro.dot`; täielik RCA:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — radiaalkoordinaadi ULP, mida võimendab xlabel R-puu.**
(Ajalugu alates graphviz 16.1.2-st: `2470` lahkus koos
[renderdamise vahelejätmisega](#render-skip-16-1-2) igalt mootoriläbimiselt ja selle registrikirjed on pensionile saadetud.
Natiivne `twopi` renderdab selle endiselt.)
2470 on 140 servaga graaf, mille HTML `<table>` servasildid kogunevad
peaaegu kokkulangevatele radiaalsetele ankrutele. neato peres paigutatakse servasildid
välissiltidena ahne xlabel-paigutaja (`label/xlabels.c`) abil,
mis valib Hilberti järjestuses R-puu kaudu kõige vähem kattuva kandidaatnurga.
Pordi splainid ja sõlmekoordinaadid ühtivad oraakliga väljastustäpsuseni
(null splaini/sõlme/bbox erinevust isegi 1e-7 juures), kuid ühe sõlme radiaalne
`ND_coord.y` erineb ~2 ULP võrra (Apple libm `sin`/`cos` vs V8 `Math`) — kaugelt
allpool vastavuslatti, kuid see asub `floor(pos.y − sz.y/2)`
piiril täpselt 0 juures funktsioonis `objplpmks`, nihutades selle objekti R-puu ristkülikut
ühe ühiku võrra. Hilberti järjestuse/puu rühmitamise muutus paneb `RTreeSearch`-i
kärpima teist haru, nii et ~140 silti hüppavad igaüks naaberkandidaatnurka
(iga erinevus on fikseeritud (+laius, −reakõrgus) samm). Paigutaja, objektide
järjestus, ristkülikute ümardamine, `CombineRect` (mis peegeldab ustavalt C min-min
veidrust) ja int32 Hilberti võti kontrolliti igaüks ustavaks; lahknevus
on upstreami radiaaltrigonomeetria ULP, taandamatu samal põhjusel
mis twopi `1855`. Aktsepteeritud 2026-07-11; täielik RCA:
`.agent-notes/twopi-2470-rca.md` (mis dokumenteerib ka, et selle id
hommikune „läbimine“ oli aegunud oraakli binaari artefakt, mitte pordi
regressioon).

**osage `1855` — takistuse tipu fp-kontraktsiooni hajumine (osage, parandatud).** Eraldi ülaltoodud twopi
`1855` radiaalpeegli kirjest: osage all on sõlmede keskpunktid oraakliga bititäpsed
ja 110 joonistusoperatsiooni erinevust on kolm takistusi vältivat serva,
mis on paigutatud sõlmerea peegelpoolele (X bititäpne, Y peegeldatud).
Kaheksanurksed takistuse tipud funktsioonist
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) erinevad
C omadest 3–4 ULP võrra, sest clangi `-ffp-contract=on` liidab `a·b±c`
ahelad funktsioonides `ellipse_tangent_slope`/`line_intersection` üheümarduselisteks
FMA-deks, V8 aga ümardab iga tehte: C liidetud ümardamine tõmbab nurga-x väärtuste
rennveeru kokku üheks bitiliselt identseks double'iks (täpselt kollineaarne),
pordi oma jagab selle kaheks 1 ULP kaugusel olevaks väärtuseks. See muudab nähtavuse
`clear()` puutetesti tulemust — renn pole enam blokeeritud — lisades ~20
nähtavusserva, ja Dijkstra lahendab üles/alla homotoopia viigi
peegelpoole kasuks. Kontrollitud eksperiment: C täpsete takistuskoordinaatide
süstimine muus osas puutumata porti annab **null** lahknevat
serva, mis vabastab süüst täielikult lubatud paigutuse, nähtavuse, Dijkstra ja splaini
ahela; ainult C libm-i `cos`/`sin` süstimine ei muuda midagi. Aktsepteeritud
2026-07-11; täielik RCA: `.agent-notes/osage-spline-family-rca.md`. Parandas
`af7e291b`, mis modelleerib oraakli liidetud korrutamis-liitmisi: 2026-12-16
pühkimises läbib osage `1855` xdot-, json- ja plain-vormingus, seega on selle mootorite, json-
ja plain-kirjed pensionile saadetud. Sama pühkimine saadab pensionile json-kirjed
fdp `2183`, `56` ja `graphs-viewport` jaoks, mis nüüd vastavad.

**b29 pere (twopi, parandatud).** Neli b29 varianti jagasid ühte noaterva: serva silt
`EqmtTyp` (`Node14732->Node14731`) asus täpsel placeLabels külje valiku viigil, mille
tulemus sõltus ümbritsevate objektide 1-ULP twopi paigutustriivist. `polylineMidpoint`-i
ustava fmadd kontraktsiooniga (states-pere parandus, 2026-07-11) sai pordi sildiankur
bitiliselt identseks oraakli omaga, kuid viik lahenes ikka vastupidiselt neljast
variandist kahel (`graphs-b29`, `linux.i386-b29`), samas kui teised kaks (`share-b29`,
`windows-b29`) vastasid — ja `2343` aktsepteeritud A9 sildierinevus kadus täielikult.
Piir: 1 joonistusoperatsioon, Δ12pt sildi y. 2026-10-20 hakkas iga Bézieri kõvera
arvutus pordis käima läbi ühe liidetud `bezier()` kaudu, nagu clang kontraheerib
graphvizi `Bezier` (`e37e72f0`). See kõrvaldas ülesvoolu triivi: `graphs-b29` ja
`linux.i386-b29` vastavad nüüd samuti ning nende aktsepteerimised on kehtetuks tehtud.
Täielik RCA: `.agent-notes/twopi-states-rca.md`.

Sama placeLabels noaterv ilmnes **osage** rajal (aktsepteeritud 2026-07-11, täielik RCA:
`.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` ja `share-b29` (2
joonistusoperatsiooni erinevust mõlemal — ühe serva sildi x-ankur maandub 878.28 vs
841.06, paigutatud sümmeetriliselt bitiliselt identse splaini keskpunkti 859.67 ümber,
st ±pool sildi laiust; need kaks varianti peegeldavad teineteist) ja `1652` (2
joonistusoperatsiooni erinevust — kaks serva lülitavad ümber igaüks ühe sildiankru
identse keskpunkti ümber, üks x-is ja üks y-is, bitiliselt identsete splainide ja
nooleotstega; oraakel renderdab täielikult, seega ei ole see teadaolev natiivse ajalõpu
lipp). Igal juhul oli serva geomeetria bit-täpne ja ainult sildi külje valiku viik
lahenes vastupidiselt 1-ULP triivinud ümbruses. 2026-10-20 liidetud `bezier()`
(`e37e72f0`) kõrvaldas ka selle triivi: kõik kolm vastavad nüüd, nagu ka aktsepteerimata
osage `2371`, ning nende aktsepteerimised on kehtetuks tehtud.

Osage rada kannab `polypoly` kolmikut (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; aktsepteeritud 2026-07-11, täielik RCA failis
`.agent-notes/patchwork-tail-rca.md`): ainus lahknev operatsioon on
paljas transtsendentne `cos(π+θ)` moonutatud nelinurga orientatsiooni-180 tipus —
V8 `Math.cos` on korrektselt ümardatud, samas kui Apple libm-i `cos` kannab
±1-ULP argumendist sõltuvat viga (seega ainult libm-i all `|cos(π+θ)| ≠
|cos(θ)|`); 1-ULP sõlme suuruse delta söödab paki `GRID`/`ceil`-i, lükkab
ümber perimeetri viigi ja qsort paigutab kaks komponenti teineteise pakkimis-
rakkudesse — jäik terve sõlme vahetus ilma kuju- või marsruutimisveata. Ükski
deterministlik ümberkirjutus ei saa reprodutseerida mittekorrektselt ümardatud libm-i
transtsendentfunktsiooni, õpikuline A9 kuju.

Sama mehhanism kinnitati 2026-07-28 suuremal sõsaral
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, uus
905-kirjelises universumis; 112 joonistusoperatsiooni erinevust, ainult osage). Lahknev operatsioon
on identne sõlme `9004` `cos(π+θ)` 1-ULP koht — C ja pordi `bb.x`
väärtused ühtivad algse RCA-ga bait-baidilt —, kuid sellel 76-sõlmelisel sisendil
kulgeb levik hoopis osage `arrayRects` kaudu: `acmpf` sorteerib paki
rakud toorsumma `width+height` järgi ja libm-i 1-ULP-võrra kõrge laius paneb
`9004` sorteeruma rangelt oma pööratud sõsarate `9000/9002/9006` ette, samas kui
V8 korrektselt ümardatud väärtus jätab täpse 4-suunalise viigi, mille ebastabiilne
qsort järjestab teisiti — erinevad reapõhised rakud, `9002`/`9006`
vahetus ja veerulaiuse `fmax` kaskaad, mis nihutab 8 naabrit x-is.
Pordi enda `arrayRects`-i söötmine C sõlmesuurustega versus pordi sõlme
suurustega reprodutseerib uuringu 10 liikunud sõlme bait-baidilt ühtivate x-deltadega,
sulgedes põhjusliku ahela.

Veel kaks mootoriraja eksemplari said algpõhjuseni jälitatud ja aktsepteeritud 2026-07-11
(täielik RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 joonistusoperatsiooni
erinevust, mis omistati siis samale CDT kaasringsele incircle viigile nagu ülaltoodud
circo kirje; **pensionile saadetud graphviz 16.1-s** — see on `f66ac638` järgi conformant,
seega 14-punktise vs 8-punktise koridori ümberlülitus oli peegeldamata FMA
kontraktsioon, mitte viik) ja circo
`windows-tree` (10 joonistusoperatsiooni erinevust ühel lehvikuserval — circo paigutustrigonomeetria
paneb `node2.y` ühe ULP võrra `node8.y` kohale täpselt sümmeetrilise
väärtuse 18.0 ümber, ja `closestSide`-i dyna pea-pordi valik lülitab TOP/BOTTOM
sellel täpsel viigil ümber; sõlmepositsioonid ja kastid on muus osas bitiliselt identsed
oraakliga; **eemaldatud 2026-10-18** — see on vastav, sest pordi DIST2 kasutab clangi liidetud kuju, mis lahendab selle täpse viigi nagu C).

**sfdp mootorirada — `241_0` (ümber klassifitseeritud A9 → A1, 2026-10-23; pensionile saadetud
2026-12-24).** Sellel pole alates graphviz!5265-st üle 0.01 pt erinevust
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): allpool kirjeldatud triiv on endiselt olemas ja
muudab ainult viimaseid numbreid, sest mõlemad pooled trasseerivad nüüd graafi iga koridori
(natiivne viib neli lõpp-punkti läbi uue haru). Selle lõigu
ülejäänud osa on ajalugu.
<a id="a9-sfdp-fp-ties"></a> sfdp xdot-mootorirada (`parity-sfdp.json`,
natiivne `dot -Ksfdp -Txdot`, ±0.5) loetles `241_0` siin CDT kaasringse
incircle viiguna. `fix(T28)` diagnoosis selle instrumenteeritud natiivse sfdp-ga uuesti:

- `241_0` — 7 joonistusoperatsiooni erinevust serval 1->2 (`ptCount 8 vs 20`). Paigutus
  triivib alates esimesest tõukejõu liikmest, kus macOS-i libm-i `pow(dist, 2)`
  tagastab 1 ULP korrektsest ümardamisest väiksema väärtuse (kõige jämedam tasand, iteratsioon 22; vt
  hosti libm-i `pow` kirjet paigutusustavuse lünkade all), ja adaptiivne jahutus
  võimendab selle noaterval olevateks asukohtadeks, kus serv 1->2 marsruuditakse
  erinevalt. Natiivsete `pow` väärtuste süstimine teeb iga jäljerea ja
  lõpliku xdot'i identseks. Süstitud asukohtadega nähtud marsruutimisjääk oli
  osalt süstimise artefakt ja osalt V8 `Math.sin(9π/8)`
  takistuse 8-nurgas (arm64-l 1 ULP kõrval), mille port nüüd võtab hosti
  libm-ist (parandus, mis tegi ka circo `241_0` vastavaks). Alles jäi A1 triiv.

> **sfdp `42` klassifitseeriti ümber A9 → A1-drift (graphviz 16.1 sünkroonimine).**
> Seda loetleti siin kui CDT/libm incircle viiku. Missioon leidis muud
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): endine koridori
> ümberlülitus oli pordipoolne FMA valesti portimine multispline koridori geomeetrias,
> parandatud `f66ac638`-ga (`fix(neato): mirror fma contraction in multispline routing
> geometry`); natiivsete positsioonide süstimisel reprodutseerib port nüüd natiivse xdot'i
> täpselt. Allesjääv jääk (sõlmede nihked 0.06-0.65 pt) on iteratiivne triiv, mille
> põhjustas üks 1-ULP lahknevus Apple libm `pow(dist, 2)` ja pordi ARM `pow` vahel
> kõige jämedamal tasemel, võimendatuna peenemate tasemetega — A1 (vt
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` klassifitseeriti ümber A9 → A1-drift (2026-07-22).** Seda loetleti varem
> siin kui „hypot sõsarat“ (alla 0.7pt triiv tühja nimega
> sõlme `""->"4"` servadel). See jääk oli **koormuse artefakt**: omistamise
> süstija `GVTS_POS` regex nõudis ≥1 nimemärki, seega `""`-nimega sõlme ei
> süstitud kunagi ja see lohistas kaht külgnevat serva. Kui süstija parandati tühje
> nimesid sobitama (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), süstib sfdp `2095`
> **0 jäägini** — puhas jõutriiv, mida katab arvutatud A1-drift
> klass, mitte marsruutimise FP-viik. Selle id-põhine aktsepteerimine eemaldati failist
> `accepted-divergences-engines.json`. (Sama leid mis fdp `2095` allpool.)

**Värske kontrollitud eksperiment (2026-07-21).** Natiivse ja V8 `hypot` võrdlussond
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): süsteemi C
`hypot` kompileerimine ja võrdlemine Node'i `Math.hypot`-iga representatiivsetel
lameserva hälbe sisenditel näitab 1 ULP lahknevust 2 juhul 6-st (Δ 7.1e-15 ja
5.7e-14) — jagamisläve noaterv, mis muudab alajaotuste arvu.
Taandamatu: ükski portatiivne hypot ei reprodutseeri Apple libm-i (sama piiri
pretsedent on `arm-pow.ts`). Kunagi selle klassi all aktsepteeritud `sfdp.241_0`
oli alates T28-st A1 triiv ja on pensionile saadetud (vt ülal). `sfdp.42` **ei kuulu**
sellesse klassi: selle registrikirje on A1 (`comparisons/sfdp-42.md`) ja ülaltoodud sond
seda ei selgitanud.

**fdp** xdot-mootorirada (`parity-fdp.json`, natiivne `dot -Kfdp -Txdot`,
±0.5) näitas varem sama graafi `241_0` selle klassi osana: kui oraakli täpsed
marsruutimiseelsed positsioonid olid süstitud, jäi ühele servale (`0->1#0`, maxΔ
3.39pt) 11 arvulist `unfilled_bezier` erinevust ning need omistati kaasringsele
incircle viigile. See omistus oli vale. `fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) leidis pordipoolse
vea: GTS `swap_if_in_circle` ehitab oma kaks uut tahku kui
`gts_face_new(en, e5, e2)` ja `gts_face_new(en, e3, e4)` (`cdt.c:509-511`), ning
`gts_triangle_vertices` loeb tahku selle servade järjestusest, nii et natiivne
loetleb need kui (v3, v4, v2) ja (v4, v3, v1); port salvestas mõlemad ühe koha
võrra pööratuna ning multispline marsruuteri `triCenter` summeeris tipud selles
järjekorras. Pärast järjestuse parandamist ühtib fdp `241_0` natiivsega igal
rajal (xdot läbib, json conformant, plain ja stderr võrdsed) ning selle kirjed
failides `accepted-divergences-engines.json` ja `accepted-divergences-json.json`
on pensionile saadetud. fdp `2095` on seevastu **A1-drift, mitte A9**: ainsa tühja nimega
sõlme süstimine (pärast omistamise süstija parandamist `""`-nimega sõlmi
sobitama) kukutab selle jäägi nulli — varasem „A9 saba“ oli
süstimata tühi sõlm, mis lohistas oma külgnevaid servi. sfdp `2095` aktsepteerimine oli
sama pimeala — värske sfdp omistamise taasgenereerimine (2026-07-22) parandatud
süstijaga kinnitas, et ka see süstib 0 jäägini, ja selle aktsepteerimine eemaldati (vt
ülaltoodud märkust `2095 reclassified`).

**sfdp `2168_3` — Apple libm-i `sin` 1 ULP funktsioonis `poly_init` (lahendatud 2026-12-24).** Alates graphviz!5265-st ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) trasseerivad mõlemad pooled serva ega trüki midagi ning xdot on bait-baidilt võrdne; `sin` erinevus on endiselt olemas ja ei muuda väljundit. Selle lõigu ülejäänud osa on ajalugu. **Mõjutatud:** sfdp `2168_3` (ainult stderr: port trükib ühe lisahoiatuse `Pshortestpath`; xdot-mootoriraja läbimine läbib, sest mõlemad pooled langevad tagasi sirgjoontele). **Mis erineb:** `shapes.c:2329` arvutab `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); väärtusel gamma = 1.0092081171617377 tagastab macOS-i libm 0.8464104077694533, V8 aga korrektselt ümardatud 0.8464104077694532 (1 ULP). Erinevus jõuab multispline marsruuterini (`neatosplines.c:428,444` → `multispline.c:598`) marsruuteripunktina 10/18, y 28.391789367446776 vs …78; kaasringne trapets (punktid 9, 10, 15, 16) trianguleerub siis teise Delaunay diagonaaliga, nii et serva 1 koridorihulknurk erineb ja `Pshortestpath` ebaõnnestub pordi hulknurgal. **Miks aktsepteeritud:** kontrollitud eksperiment, mis süstib ainult selle `sin` väärtuse, teeb stderr-i, kolmnurgad, hulknurgad ja xdot'i natiivsega identseks (`atan2` üksi seda ei tee); sfdp asukohad on bitiliselt võrdsed ning incircle-predikaat, pathplan, `makeObstacle` hypot ja kontuurirõnga aritmeetika järjekord välistati. Ühtimine vajaks Apple'i `sin`-i bititäpset mudelit, mille lähtekood pole avalik, seega ei suuda ükski portatiivne kood seda reprodutseerida (sama piir nagu `arm-pow.ts` pretsedendil). **Tõendid:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), 2026-10-20 T13 rida.

---

### A10. V8 `Map` suuruspiirang polüomino pakkimisel (`2784`, viis pakkimispõhist mootorit) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Seis graphviz 16.1.3 puhul: kehtiv, kuid alates 2026-12-25 läbimistest väljas ja
kirjeteta** (selle jaotise viimane lõik). 16.1.3 küllastab lehe suuruse
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`) ja nii teeb ka port, seega `2783` ja `2784`
on `dot` uuringus vastavad. Piirang ise on muutmata. Port viskab
`Map maximum size exceeded` mõlemal id-l, kõigil viiel mootoril, xdot-is, `json`-is ja
pildikaardis (30 käivitust 30-st, 2026-12-14). Kaasas kantud 16.1.3 oraakel viib töö lõpuni: `2783` puhul
mootoriga `circo` trükib see sammu 2147483647 ja 2 011 656 764 lahtrit, samad arvud, milleni
port jõuab, 68.4 GB resident-mälu juures (2026-12-15).

Selle jaotise ülejäänud osa kirjeldab graphviz 16.1.2.

**Mõjutatud:** `2784` ja `2783` mootoritel `circo`, `twopi`, `neato`, `fdp` ja `sfdp`.
Port viskab vea kõigi viie mootori xdot-, `json`- ja imagemap-läbimistel. `plain`
läbimistel ei jõua natiivne oraakel ise läbimise 300 s eelarve piires lõpuni, seega on
need read oraakli vead (erand on `2783` mootoril `sfdp` `plain-ext`: natiivne jõuab
lõpuni ja port viskab vea). Natiivne vajab nendel sisenditel 180 kuni 410 s, seega
võib `json`- või imagemap-rida koormatud masinal samuti paista oraakli veana.
Mootoritel `dot`, `osage` ja `patchwork` on mõlemad edukad.

`2783`-l on sama kuju mis `2784`-l ja see liitus läbimistega graphviz 16.1.2 puhul. Versioonil
16.1.2 polnud selle 15 pordivea real registrikirjet, seega näitasid töölauad neid
aktsepteerimata pordivigadena ning nii ka `2784` `json` ridu mootoritel `twopi`,
`neato`, `fdp` ja `sfdp`. Alates `1ac8efd5`-st kuni ülaltoodud 16.1.3 kirjeteni
polnud neist 30 reast ühelgi kirjet.

**Mis juhtub.** `lib/pack/pack.c` salvestab komponendi hõivatud lahtrid
`PointSet`-i. `2784` puhul (üks 3e16 pt kõrgune sõlm, `splines="ortho"`) vajab
ustav täisarvuline `step`/paigutuse aritmeetika 2 011 656 764 lahtrit; natiivne
16.1.0 lõpetab 482 s jooksul, kasutades 67.3 GB resident-mälu (101 GB tipp). Pordi
`PointSet` on JavaScripti `Map`, mille V8 piirab 2^24 kirjega, seega viskab see
`Map maximum size exceeded`.

**Miks aktsepteeritud.** Koodist allpool asuv käitusaja piirang, mitte loogikalünk; põhjus on
`97fcccd8` ustav aritmeetika (enne seda arvutas port väikese,
vale paigutuse ega jõudnud kunagi piirini). Aktsepteeritud tulemus on visatud
viga, mitte hinnang `diverged`, seega deklareerisid kuni 2026-12-26 kirjed failides
`accepted-divergences-engines.json`, `accepted-divergences-json.json` ja
`accepted-divergences-map.json` `verdict: "port-error"` koos väärtusega
`errIncludes: "Map maximum size exceeded"`. Tõendid:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Alates 2026-12-25 läbimistest välja jäetud.** Mõlemad id-d on nende viie mootori jaoks failis
`test/corpus/engine-exclusions.json`: natiivne vajab selle piirangu kinnitamiseks iga kord
minuteid ja umbes 65 GB. Nende registrikirjed on
pensionile saadetud. Teistsugune tõrge nendel id-del ei
ilmneks enam läbimistes.

### A11. GTS-i Delaunay tahkude järjekord degenereerunud sisendil — SULETUD {#a11-gts-delaunay-face-order-on-degenerate-input}

Sulges [U13](#u13): oraakel trianguleerib ilma GTS-ita ja annab tahud ühes kindlas järjekorras, mida port järgib ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS nummerdas tahke viida järgi võtmestatud tabeli järjekorras, seega muutus natiivse enda järjekord käivitusest käivitusse: 60 käivitust ühel degenereerunud sisendil andsid 22 väljundit. `test/triangulation/oracle.test.ts` võrdleb tahke C omadega järjekorras.

### A12. Lekseri vigadel puudub eesliide `<stdin>: ` {#a12-no-stdin-prefix-on-lexer-errors}

**Mõjutatud:** Lekseri (`aagerror`) stderr-i teatatud DOT-i süntaksivead.

**Mis erineb.** Natiivne `dot` CLI prindib standardsisendi lugemisel `<stdin>: syntax error in line N …`; port prindib sama teate ilma eesliiteta `<stdin>: `.

**Miks aktsepteeritud.** `aagerror` (`lib/cgraph/scan.l:157`) lisab `InputFile: ` ainult siis, kui `InputFile` on seatud. CLI seab selle standardsisendi lugemisel väärtuseks `<stdin>`; teegi sisenemispunkt `agmemread`, mida port peegeldab, jätab selle seadmata ega trüki eesliidet. Pordil CLI-d pole, seega pole `InputFile`-i, millest teatada. stderr-i sond normaliseerib eesliite võrdlemisel.

### A13. Vabastatud täitevärv `_background` taasesituses (svg) — SULETUD {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 vabastab värviülemineku `bgcolor` peatusvärvid pärast seda, kui `emit_xdot` on graafi joonistusoperatsioonid taasesitanud, mitte enne (upstreami teema [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Oma täitevärvita operatsioon trükib nüüd ka natiivses väljundis värviülemineku esimese peatuse, nagu port on alati teinud. `src/gvc/emit-xdot.test.ts` ja `draw-replay-a13` võrdlevad neid kahte täpselt.

### A14. Üks abiserv iga õdeklastrite paari kohta (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Mõjutatud:** `2475_1` mootoriga `dot`, graaf 5 711 õdeklastriga. V8 vaikekuhjaga (4 192 MB viitemasinal) lõpeb pordi renderdus veaga `JavaScript heap out of memory`, seega annab dot'i uuring sellele ühele id-le suurema kuhja (`PORT_HEAP_MB` failis `test/corpus/survey.ts`).

**Mis juhtub.** `separate_subclust` (`lib/dotgen/position.c:454`) lisab x-koordinaadi kitsenduste graafi ühe abiserva iga õdeklastrite paari kohta, mille `rank`-vahemikud kattuvad, ja need kõik jäävad eraldatuks kuni `remove_aux_edges` kutseni. Failis `2475_1` kattub iga paar: 16 304 905 serva. Natiivne 16.1.0 kulutab igaühele umbes 423 B ja selle tipp on 8.41 GB resident-mälu. Port ehitab samad servad samas järjekorras (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Miks aktsepteeritud.** Kasv on C-algoritmi enda oma, ruutsõltuvuses õdeklastrite arvust, ja juba natiivse tipp üksi on kaks korda suurem kui V8 vaikekuhi. Pordi enda osa on kadunud: abiserv maksis varem 995 B, sest igaüks kandis lisaks kaht `Port`-objekti ja tühja atribuutide `Map`-i; nüüd maksab see 458 B. Tabelis on `cN` faili `2475_1` esimesed N klastrit ja iga lahter annab resident-mälu tipu ja tööaja.

| Sisend | Klastripaarid | Natiivne 16.1.0 | Port enne parandust | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Tõendid: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Värvistringide paendamine svg `fill=` ja `stroke=` puhul {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Mõjutatud:** svg-väljund värvinimekirjale, mille esimene element on tuntud värvinimi ja mille hilisemad elemendid sisaldavad märke `"`, `&`, `<` või `>`, punktsõlme täitel või noolepea täitel, näiteks `fillcolor="red:\" onclick=\"x"`.

**Mis erineb.** svg puhul säilitab tuntud värvinimi kogu nimekirja stringi ja natiivne kirjutab selle toorelt atribuuti (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), nii et `"` lõpetab atribuudi ja `onclick="x"` muutub omaette atribuudiks: `<ellipse fill="red:" onclick="x" …>`. Port paendab stringi XML-i reeglite järgi: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Teksti täide (`svg_textspan`) paendatakse samamoodi. Värvistring ilma nende nelja märgita kirjutatakse bait baidi haaval nii, nagu natiivne selle kirjutab.

**Miks aktsepteeritud.** See on turvaparandus, mis tehti hooldaja otsusega (#319, 2026-12-11) ADR-0003 reegli asemel, mille järgi võib pordi käitumist muuta ainult kaasas kantud upstreami parandus: natiivse väljund laseb ebausaldusväärsel DOT-il lisada SVG-sse atribuute, näiteks sündmusekäitlejaid. Upstreami teema: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` kinnistab põgendatud väljundi katsesisendil `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Poolik märk xdot-sõne lõpus jäetakse ära {#a16-partial-character-in-an-xdot-string}

**Mõjutatud:** käsitsi või teise tööriistaga kirjutatud xdot-tekst, kui sõne baidiarv lõpeb mitmebaidise märgi sees. Selline tekst pärineb kolmest kohast: `_background`, salvestatud joonistusatribuut, mille `-Tjson` tagasi loeb (näiteks `_tldraw_`), ja atribuut, mille `getDrawOps` loeb, sest renderdaja ei asendanud seda (näiteks `_draw_` nähtamatul sõlmel). Graphviz ei kirjuta kunagi sellist arvu. Ühegi korpuse sisendi kohta pole teada, et see sellist sisaldaks.

**Mis erineb.** Sõne lõpeb oma viimase tervikliku märgiga. Natiivne (`lib/xdot/xdot.c:parseString`) säilitab ka järgmise märgi esimesed baidid, mis ei ole kehtiv UTF-8: `T 1 2 0 5 1 -ÿ` tekst on pordis `""` ja natiivselt üksik bait `C3`. Sõne nimetav teade muutub sellega: `S 5 -bold中` puhul hoiatab natiivne, et stiil `bold` + `E4` pole toetatud, port aga loeb toetatud stiili `bold` ega trüki midagi. Operatsioonide arv ja parsimisvea lipp on samad: mõlemad peatuvad arvu juures ja jätavad selle järgsed operatsioonid ära, hoiatuseta.

**Miks aktsepteeritud.** Hooldaja otsus teemas [#330](https://github.com/knowvah/dot-engine/issues/330): operatsioonivoog järgib C-d ja poolik märk jäetakse ära. `src/xdot/parse-string-bytes.test.ts` kinnistab selle libxdot'i väljundi vastu.

### A17. Topoloogiline kalasilm: lõplikud asukohad seal, kus C jagab nulliga {#a17-topological-fisheye}

**Mõjutatud:** ainult `@knowvah/dot-engine/topfish`, ühesõlmelise graafi puhul, graafi puhul, mille kõik sõlmed asuvad ühes kohas või ühel sirgel, või graafi puhul, kus ühes kohas on nii palju sõlmi, et tervel naabruskonnal (kuni 41 üksust) puudub ulatus.

**Mis erineb.** Smyrna `rescale_layout_polar` (`lib/topfish/rescale_layout.c`) jagab paigutuse kõrgusega ja iga üksuse ümbruse keskmise servapikkusega ning annab NaN-i või lõpmatuse, kui üks neist on 0. Port annab alati ala sees lõplikud asukohad. Samuti näitab see fookust omaette üksusena, kui sellel asub rohkem kui `fineNodes` sõlme, kus C võib selle liita. Neli asja ei mõjuta seda, millised pildid on õiged, kuid teevad pordi omad Smyrna antud käivituse omadest erinevaks: naabrite järjekord (C oma järgib mäluaadresse), valik kahe diagonaali vahel ringil asuvate punktide puhul, juhuslikud arvud (siin fikseeritud) ja ala, mida ei lõigata täisarvudeks.

**Miks aktsepteeritud.** Vaatur ei saa joonistada sõlme asukohas NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) loetleb iga erinevuse koos põhjusega. `test/topfish/oracle.test.ts` võrdleb iga sammu C omaga ja kinnistab, milliste graafide puhul C lõplikku asukohta ei anna; `src/topfish/topfish.test.ts` kontrollib pordi omi samadel graafidel.

### A18. Kattuvuste eemaldamine: ühel ringil asuvate punktide Delaunay servad — SULETUD {#a18-delaunay-edges}

Sulges [U13](#u13): oraakel järgib nüüd samu reegleid mis port ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)) ja kõik 14 aktsepteeritud xdot-rida läbivad, nagu ka nende `json`, pildikaardi ja `plain` read. Ühtegi kirjet ei jäänud. Alates 2026-12-23-st ([#430](https://github.com/knowvah/dot-engine/issues/430)) kuni selle ajani võttis port diagonaali ringil asuva nelja punkti väikseima numbriga punktist, natiivne aga võttis selle, milleni GTS juhtus jõudma, ja port säilitas kumera katte servi, mille GTS välja jättis. [Võrdlusleht](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) hoiab kirjet.

---

## Kaasas kantud upstreami parandused (U-seeria) {#u-series}

Vastavusoraakel on graphviz 16.1.3 pluss paigad kaustas
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1 parandus liideti upstreami pärast silti 16.1.3 kujul `e0c59b69a` (graphviz 17.0.0).
Kaasas kantud paik on nüüd see liidetud commit, mis on cherry-pick'itud sildile
16.1.3.
Rida liitub U-seeriaga alles siis, kui selle upstreami liitmistaotlus on esitatud
(ADR-0003, D2); paika kantakse sellest ajast ja port järgib C parandust.
Parandus, mis on ainult hargi harus või hargi teemas, jääb sinna, kus see on
(näiteks A15 või 10. osa all). U-seeria kirje ei ole aktsepteeritud delta:
port ja kaasas kantud oraakel ühtivad ning paik jäetakse ära, kui parandus
jõuab väljalaskesse, mille me kinnitame.

U2 kuni U4 võeti kaasa 2026-12-12, enne porti
([#374](https://github.com/knowvah/dot-engine/issues/374)). Port järgib U2
alates teemast [#376](https://github.com/knowvah/dot-engine/issues/376), U3 alates teemast
[#377](https://github.com/knowvah/dot-engine/issues/377) ja U4 alates teemast
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Parandus | Upstream (MR/teema) | Paik | Seis | Ära jätta, kui |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` vormingutes `-Tplain` ja `-Tplain-ext` ei loe enam vabastatud mälu, kui trükib silti, mis ei vaja jutumärke ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | liidetud upstreami (17.0.0), kantud versioonile 16.1.3 | kui kinnitus liigub väljalaskele, mis sisaldab `e0c59b69a` |
| U2 {#u2} | Sõlm, mis on nii klastris kui ka astmehulgas, lahkub klastrist olenemata sellest, kumb neist sisendis esimesena tuleb, seega klastreid ja astmehulki enam ei ühendata: `rank.c:collapse_sets` käitab astmehulgad enne klastreid. Muudab 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 ja 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | liidetud upstreami, kantud versioonile 16.1.3; port järgib seda alates teemast [#376](https://github.com/knowvah/dot-engine/issues/376) | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U3 {#u3} | Hulk, mis on piiratud nii esimesele kui ka viimasele astmele, jääb hoiatusega esimesele, mitte ei tekita tsüklit (`trouble in init_rank`): `rank.c:minmax_edges`. Hulk on esimesel astmel kui `min` või `source` ja viimasel kui `max` või `sink`. Muudab 1328 ja 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | liidetud upstreami, kantud versioonile 16.1.3; port järgib seda alates teemast [#377](https://github.com/knowvah/dot-engine/issues/377) | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U4 {#u4} | `concentrate=true`: liidetud servade pead kärbitakse nende enda sõlme juurde, klastritesse ja sealt tulevad korduvad servad joonistatakse üks kord ning sõlme eri portidesse minevaid servi enam ära ei jäeta. Muudab 2764, 2764_1, 2765, 2765_1 ja graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | liidetud upstreami, kantud versioonile 16.1.3; port järgib seda alates teemast [#378](https://github.com/knowvah/dot-engine/issues/378) | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U5 {#u5} | neato ei vabasta enam hulknurka kaks korda ega leki, kui ühe serva marsruutimine ebaõnnestub: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` ilma selle plugina revisjoni tõstmiseta, `842a7cf1f`, `54fcdfaab`) | liidetud upstreami, kantud versioonile 16.1.3; ainult mälu, midagi portida pole | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U6 {#u6} | `mode=hier`, kus mõõtmeid on rohkem kui sõlmi, ei kirjuta enam suunavektorite lõpust üle: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | liidetud upstreami, kantud versioonile 16.1.3; port järgib seda | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U7 {#u7} | `mode=KK` koos `model=circuit` või `model=mds`-iga indekseerib oma maatriksid sõlme id, mitte järjekorranumbri järgi. `model=circuit` annab nüüd sidusal graafil ahelpaigutuse; varem hoiatas see alati ja kasutas lühimaid teid: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | liidetud upstreami, kantud versioonile 16.1.3; port järgib seda | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U8 {#u8} | fdp tühjendab tuletatud sõlmede viidad, kui vabastab tuletatud graafi, ja vabastab selle, kui klastri paigutus ebaõnnestub: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | liidetud upstreami, kantud versioonile 16.1.3; port tühjendab need samuti, väljund ei muutu | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U9 {#u9} | `gvpack` hoiab oma klastrikloonid sisendkirjetest eemal ja peatub ainult vigade, mitte hoiatuste korral | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | liidetud upstreami, kantud versioonile 16.1.3; `gvpack`-i ei ole portitud | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U10 {#u10} | `TB_balance` summeerib servakaale 64 bitis: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | liidetud upstreami, kantud versioonile 16.1.3; midagi portida pole: port liidab kaalud double'itena, mis ei pööru ümber | kui kinnitus liigub väljalaskele, mis sisaldab liidetud parandust |
| U11 {#u11} | Prism-kattuvuse eemaldamine loeb kahte sõlme kattuvaks ainult siis, kui nad seda on. Alates Graphviz 12.0.0-st loeti kattuvaks iga kaks sarnasel kõrgusel sõlme, ükskõik kui kaugel, seega hoidis prism neid lahus ega saanud kokku tõmmata paigutust, kus ruumi oli. NaN-asukoht ei pane enam pühkimist kokku jooksma: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | esitatud | kinnitatakse seda sisaldav väljalase |
| U12 {#u12} | Serva lõpp-punkt, mille ümardamisviga viib napilt marsruutimishulknurgast välja (vähem kui 1e-6), ei pane enam `Pshortestpath`-i ebaõnnestuma: lähim kolmnurk võtab selle. Varem kaotas dot serva ja teised mootorid joonistasid selle ning kõik paralleelservad ühel varuteel: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` saab nimeks `area2`. Muudab graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record ja tree-graphs-directed-structs mootoril dot ning osa sisenditest 2168_1 kuni 2168_4, 241_0, 241_1, 42 ja tree-graphs-undirected-ngk10_4 mootoritel circo, twopi, neato, fdp ja sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | esitatud; port järgib seda alates teemast [#450](https://github.com/knowvah/dot-engine/issues/450) | kinnitatakse seda sisaldav väljalase |
| U13 {#u13} | Delaunay triangulatsioon ei kasuta enam GTS-i. See on täpne, võtab diagonaali ühel ringil olevatest punktidest väikseima numbriga punktist ja annab igal käivitusel sama tulemuse. Seda kasutavad prism-kattuvuse eemaldamine, sfdp `smoothing` ja takistusi vältiv servade trasseerimine, kus teised kolmnurgad võivad anda teise marsruudi: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; uued `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Lõpetab A11 ja A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` kuni `0036` | esitatud (kolm viimast mustanditena); port järgib seda alates teemast [#433](https://github.com/knowvah/dot-engine/issues/433) | kinnitatakse seda sisaldav väljalase |

**U1 ajalugu.** Kuni paigani 0001 oli vabastatud silt aktsepteeritud oraakli viga
(klass A4, „canon() use-after-free“). `canon` (`lib/common/output.c`) vabastas
`agstrdup`-iga võetud viite enne sõne tagastamist, seega trükkis natiivne
tühja või prügisildi tekstile nagu `\N`, millele järgneb muu tekst. Port
trükkis õige teksti. Kaasas kantud oraakel trükib samuti selle teksti. 64-st
sellele toetunud aktsepteeritud `plain` kirjest on 57 pensionile saadetud: kõik id-d igal
mootoril peale `graphs-b56`. 7 `graphs-b56` kirjet jäid uue põhjendusega:
natiivne kirjutab `charset=latin1` all selle sildi toore Latin-1 baidi ja port
trükkis UTF-8. #207 saatis pensionile ka need 7: baidisisendiga kirjutab port
sama toore baidi ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream parandas vea selle allikas: liidetud `e0c59b69a` paneb
`agstrcanon`-i (`lib/cgraph/write.c`) alati tagastama kutsuja puhvri ja versioonil
16.1.3 asendas see commit algse `output.c` paiga.

## Ootel 16.1.1 portimised {#pending-16-1-1-ports}

Oraakel liikus graphviz 16.1.0-lt versioonile 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Iga allpool loetletud upstreami muudatus nihutab mõned id-d pordist eemale, mis seal järgib endiselt 16.1.0, kuni muudatus on portitud. Arvud pärinevad uue baasjoone klassifikatsioonist (`plans/graphviz-16-1-1-rebaseline/classification/`), mis jälgis iga kahe oraakli vahelise otsuse muutuse põhjuseni. Need ei ole aktsepteeritud erinevused: igaüks on lahtine töö oma issue all.

| issue | upstreami muudatus | id-d, mis nihkusid versioonis 16.1.1 | mootorid |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` jätab vahele ranki, mille sissetulevad tasased servad on piiratud | 34 uuringu id-d conformant → diverged (23) või structural-match (11), nende hulgas `2368` ja `2592`; `2854_1` ja `2855` ei jää natiivselt enam rippuma ja on nüüd conformant. Goldenid: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` ja 10 `pt-issue-*` fixture'i (`test/golden/known-failing.json`) | `dot`; need 34 id-d lahkuvad ka igast mootorikäigust, mis võtab uuringu conformant id-d |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho segmentide permutatsioon libc `rand()` põhjal | 6: circo `1658` (nüüd oraakli viga), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` kirjutab servad keha sõlmede järel, loomise järjekorras | 2: `1514`, `1581` | `-Tdot`, `-Txdot` väljund |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | paigutus ebaõnnestub, kui abiserv on liiga pikk | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` loeb abomination-ranki jaoks sildistatud mittenaabruses olevaid `other` servi | 1: `2723` (natiivne jooksis versioonis 16.1.0 kokku; nüüd lõpeb see väljumiskoodiga 1 ja SVG-ga, mida port veel ei tekita) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | lükka tagasi tee, mille kastid on kõik degenereerunud | 1: `2778` (sama muster mis `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | dokumenteerimata atribuut `compact` eemaldatakse | korpuse id-d pole; goldenid `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | ülejäänud 16.1.1 käitumismuudatused | ühtegi korpuses ega goldenites | — |

Sisendeid, mis iga muudatuseni jõuavad, jälgitakse teemas [#148](https://github.com/knowvah/dot-engine/issues/148).

**Olek graphviz 16.1.2 puhul:** iga selle tabeli issue on suletud ja selle muudatus portitud. Tabel jääb ajaloona alles. #158 34 id-d, #160 4 id-d, `2783` (#164) ja 14 sisendit, mille 16.1.1 lisas, on `dot` peal jälle conformant ja tagasi igas läbimises.

## 16.1.2 portimised {#pending-16-1-2-ports}

Oraakel liikus graphviz 16.1.1-lt versioonile 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Uue baasjoone klassifikatsioon
(`plans/graphviz-16-1-2-rebaseline/classification/`) jälgis iga muutunud tulemuse
põhjuseni. Ainult kaks upstreami muudatust nihutavad korpuse tulemust: renderdamise
vahelejätmine, mida kirjeldab järgmine jaotis, ja `mapc` muudatus. Kumbki ei ole
aktsepteeritud delta. `mapc` muudatus on portitud
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` otsib nüüd serva
otspunkti nime klastrikaardist ja säilitab klastri, kui
`is_a_cluster` kehtib, seega muutub `cluster=true` või teise tähesuurusega
klastrit nimetav otspunkt klastriservaks, nagu natiivses. Selle ainsal korpuse id-l, fdp `2717`
(natiivne jooksis 16.1.1 puhul kokku ja renderdab 16.1.2 puhul), oli lisasõlm
`domestic_cats`; nüüd on see natiivse enamuspaigutusega võrdne svg-s, xdot-is, `-Tdot`-is,
`plain`-is ja `json`-is ning pildikaart oli juba vastav. Natiivse `2717` on
mittedeterministlik: 20 käivituse jooksul vormingu kohta annab see ühe kahest paigutusest,
enamuspaigutuse 13 (`plain`) kuni 18 (`json`) käivitusel
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Renderdamise vahelejätmist
ei ole portitud ([#299](https://github.com/knowvah/dot-engine/issues/299)): port
säilitab libgvc käitumise ja renderdab pärast paigutusviga. Selle 26 `dot`
uuringu id-d ja 5 mootori id-d on oraakli vead ning selle 3 golden'it säilitavad oma
16.1.1 viite; vt [16.1.2 renderdamise vahelejätmine](#render-skip-16-1-2).

Graphviz 16.1.2 lisab seitse sisendit. [#298](https://github.com/knowvah/dot-engine/issues/298)
võttis neist kuus korpusesse: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
ja `2870_3`. `2762`, `2762_1`, `2764` ja `2764_1` on vastavad svg-s, xdot-is,
`-Tdot`-is, `plain`-is, `json`-is ja pildikaardis; `2745` oli renderdamise vahelejätmine, kuni
kaasas kantud oraakel võttis graphviz!5211 ([U3](#u3)). `2764` ja
`2764_1` on upstreami sisendid `conc_slope`-i varuvariandi jaoks, kui sõlmel pole
sisse- ega väljaminevaid servi, mille [#301](https://github.com/knowvah/dot-engine/issues/301)
portis: nendel kahel sisendil piiras port siis ühe serva lõpukallet
nagu 16.1.2 ja joonis oli sama, sest marsruudi see osa,
mida kalle kujundab, asub pea-sõlme sees. Korpuse 21
`concentrate=true` sisendil (126 id ja vormingu rida mootoril `dot`), nende
oma kaasa arvatud, ei liikunud siis ükski väljund. Alates graphviz!5212-st ([U4](#u4)) ei marsruudita enam korduvat serva, mis
jõudis varuvariandini, seega kumbki sisend selleni enam ei jõua.
`2870_3` viskas pordis, kuni [#300](https://github.com/knowvah/dot-engine/issues/300)
portis muudatuse, mis selle natiivselt parandas (`flat_edges` jätab `other`
skannimisel enesesilmused vahele, seega sildistatud astme-0 silmus ei lisa enam tühja astet); see
on nüüd vastav samas kuues vormingus. Seitsmes, `2760`, oli
karantiinis kui `oracle-crash`: natiivne 16.1.2 jookseb sellel segmenteerimisveaga kokku
ja upstream märgib selle testi oodatavaks ebaõnnestumiseks. Kaasas kantud 16.1.3
oraakel renderdab selle ([U2](#u2)) ja port on sellega samas kuues vormingus võrdne
alates teemast [#376](https://github.com/knowvah/dot-engine/issues/376), seega võttis
[#357](https://github.com/knowvah/dot-engine/issues/357) selle vastu.
Puutumata 16.1.3 jookseb sellel endiselt segmenteerimisveaga kokku.

[#298](https://github.com/knowvah/dot-engine/issues/298) võttis vastu ka kuus
sisendit, mis olid karantiinis kui `oracle-crash`, kuid ei pane oraaklit kokku jooksma:
`2746`, `2761`, `2761_1` ja kolm faili väljaspool kausta
`tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` ja
`tree-graphs-directed-structs`. Natiivne 16.1.2 lõpetab neil kõigil koodiga 1 paigutusveaga,
seega olid kõik kuus renderdamise vahelejätmised; `2761` ja `2761_1` renderduvad, kuna oraakel
kannab [U2](#u2), ja kolm `tree-*` id-d, kuna see kannab [U12](#u12).

**Seis graphviz 16.1.3 puhul:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) ja [#314](https://github.com/knowvah/dot-engine/issues/314) on suletud ja portitud, ning [#299](https://github.com/knowvah/dot-engine/issues/299) on suletud portimata (renderdamise vahelejätmine, järgmine jaotis).

## Portimised versioonile 16.1.3 {#pending-16-1-3-ports}

Oraakel liikus graphviz 16.1.2-lt versioonile 16.1.3 ([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)). Uuesti baseerimise klassifikatsioon (`plans/graphviz-16-1-3-rebaseline/classification/`) jälgis iga muutunud tulemuse põhjuseni: muudatus versioonis 16.1.3, pordi commit main'is, vananenud register või natiivne varieeruvus. Kaks upstreami muudatust nihutavad korpuse tulemust. Kumbki ei ole aktsepteeritud lahknevus; kumbki on lahtine töö oma issues, jälgitud kirjest [#363](https://github.com/knowvah/dot-engine/issues/363), välja arvatud juhul, kui selle rida ütleb, et see on portitud.

| issue | upstreami muudatus | id-d, mis 16.1.3 puhul nihkusid | mootorid |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` ja `init_job_pagination` küllastuvad (`f9c0849b3`, `9602a6669`) | 2: `2783` ja `2784`, conformant → structural-match `dot` uuringus. Mõlemad lahkusid igalt läbimiselt (56 rida). Portitud: mõlemad on `dot` peal jälle natiivsega võrdsed ja tabelid muutuvad järgmisel uuringul | `dot`; iga mootoriläbimine kaotab need |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp `deriveGraph` ja `genPorts` järjestavad sõlmed `ND_id` järgi (`eb0eda57c`, upstream 2879) | 10 rida 7 id peal, kõik versioonil 16.1.2 oraakli mittedeterministlikud ja nüüd deterministlikud. `1652`, `2108`, `2371` ja `2475_2` läbivad; `2475_1` erineb lahendaja triivi tõttu; `json` puhul on `share-b124` conformant ja `tree-doc-infosrc-plugins` aktsepteeritud. Port järjestab juba loomise järgi, nagu 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` kaalu küllastumine (#359: portitud koos `basic_merge` ja `merge_oneway` ülejäänuga. Graaf, mille liidetud kaalud ületasid INT_MAX-i, viskas vea ja nüüd joonistub. Teised kaalusummad pöörduvad ümber nagu natiivsel alates teemast [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, `group`-tegur ja newrank'i `merge`. Summa, mis pöördub negatiivseks kaaluks, viskab 32-bitise piiri vea, kus natiivne jookseb kokku või lõpeb koodiga 1; vt [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background` tekstioperatsioonid; `parseString`-i põgendatud kurakaldkriipsud (#361: parsimine on portitud koos teemaga [#330](https://github.com/knowvah/dot-engine/issues/330); tekstioperatsioone, mida see `_background`-is toidab, ei joonistata enne #360); `pack` loeb `sortv` märgita arvuna (#365: portitud. Negatiivne `sortv` pöördub nüüd ümber ja sorteerib oma komponendi viimaseks, nagu natiivne; port luges seda varem kui 0 ja sorteeris selle esimeseks. Lugemine järgib macOS-i libc-d, mis loeb arvust kuni 512 märki, glibc aga mitte, seega Linuxis ehitatud oraakel loeb pikemat `sortv`-d erinevalt. dot-i komponendid saavad `sortv` ainult kasutaja `_cc_<n>` alamgraafist, mida port veel ei taaskasuta, [#349](https://github.com/knowvah/dot-engine/issues/349)) | korpuse läbimistes ega golden'ites mitte ühtegi | `dot`; xdot; xdot; `pack` |

### 16.1.3 sisendid {#inputs-16-1-3}

Graphviz 16.1.3 lisab seitse sisendit: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` ja `xdot_slash_span`. Need olid karantiinis kui `pending-input`,
kuni [#357](https://github.com/knowvah/dot-engine/issues/357) need vastu võttis,
koos `2760`-ga (eelmine jaotis).

- **`dot` peal vastavad:** neist kuus ja `2760` on kaasas kantud natiivse 16.1.3-ga võrdsed
  svg-s, xdot-is, `-Tdot`-is, `plain`-is, `json`-is ja pildikaardis.
  - `2753` ja `2754` on üks sisend kaks korda: `flat_edges` koos `nslimit1=0`-ga.
  - `2880` kasutab `splines=ortho`.
  - `xdot_span` ja `xdot_slash_span` ei joonista kummalgi poolel ühtegi `T` operatsiooni.
    Upstreami teine samm `xdot_slash_span` jaoks (`neato -n1`) ootab teemat
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` mootoril `dot`:** natiivne lõpeb koodiga 1 ilma väljundita. Väljumine tuleb
  teegist, mitte käsu `dot` renderdamise vahelejätmisest (järgmine jaotis):
  `lib/common/ns.c:x_cutval` teatab `Error: overflow when computing edge
  weight sum` ja väljub. Port trükib sama rea ja viskab
  `RenderError`-i (`src/layout/dot/ns-range.ts:cutvalOverflow`). Seega on selle uuringu
  rida `oracle-error`.
- **Teised mootorid:** ülejäänud seitsmel mootoril on kõik kaheksa id-d natiivsega
  samas kuues vormingus võrdsed, välja arvatud järgmised:

| id-d | mootor | erinevus | põhjus | teema |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | kolmnurk joonistatakse teises suunas | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` funktsioonis `spring_electrical_embedding` ümardab peaaegu-viigi macOS-i libm-is ja pordi `pow`-is erinevalt; `pcp_rotate` muudab triivi pöördeks | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | asukohad triivivad maksimaalselt 0.037 pt | A1, sama `pow` peaaegu-viik | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Kaheksal id-l pole veel uuringu- ega läbimisridu. Need lisatakse uuringusse ja
läbimistesse hooldaja järgmisel täiskäivitusel. Klassifikatsioon on
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Renderdamise vahelejätmine versioonis 16.1.2 (ei portita, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 säilitab vahelejätmise; selle jaotise arvud kehtivad versioonil 16.1.3.

Alates graphviz 16.1.2-st ei renderda käsk `dot`, kui paigutus on veast teatanud
(upstreami commit `19b33b581`, `cmd/dot/dot.c:main`): see lõpeb koodiga 1 ega kirjuta
midagi. Graphviz 16.1.1 lõpetas samuti koodiga 1, kuid kirjutas poolikult paigutatud
dokumendi. Port renderdab neid sisendeid endiselt, nagu 16.1.1.

Hooldaja otsustas teemas [#299](https://github.com/knowvah/dot-engine/issues/299):
ei portida. Paigutusvea korral (`agerr` vea tasemel) ei kirjuta natiivne `dot` 16.1.2
midagi ja lõpeb koodiga 1. Port renderdab joonise ja teatab veast
`console.error` kaudu või `agseterrf`-iga seatud käitlejale, nagu teeb libgvc
`gvLayout`, millele järgneb `gvRender`. Pärast teatatud viga renderdatud joonis
pärineb poolel teel ebaõnnestunud paigutusest, seega võib see olla puudulik.

Programm, mis soovib `dot`-i vahelejätmist, saab selle ehitada veateate põhjal:
paigaldage `agseterrf`-iga käitleja, renderdage, taastage eelmine käitleja (kutse
tagastab selle) ja visake joonis ära, kui käitleja sai tüki
`"Error"`. Iga teade jõuab käitlejani tükkidena: tase (`"Error"`
või `"Warning"`), siis `": "`, siis tekst. Käitleja on protsessiülene,
mitte renderdusekohane, ja asendab konsooli: ilma käitlejata lähevad vead
`console.error`-isse ja hoiatused `console.warn`-i.

- Upstreami muudatus on käsus, mitte teegis. Failis
  `cmd/dot/dot.c:main` (read 70-77 versioonis 16.1.2) kutsub sisendgraafide tsükkel
  `agreseterrors()` pärast `gvLayoutJobs`-i ja kutsub `gvRenderJobs`-i ainult
  siis, kui see tagastab 0. Haru `-P` (`gvPluginsGraph`, read 61-63)
  paigutab ja renderdab endiselt ilma kontrollita.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) tagastab kõrgeima veataseme, mida
  `agerr` on alates viimasest lähtestamisest näinud, ja tühjendab selle, seega hoiatus ei jäta
  renderdamist vahele, viga aga küll.
- Ükski teegifunktsioon ei kutsu `agreseterrors`-it. Versioonil 16.1.2 kutsuvad seda `dot`
  (`cmd/dot/dot.c:71` ja `:75`) ning Qt GUI `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), kaks programmi.
- Seega programm, mis lingib libgvc ja kutsub `gvLayout`-i ning siis `gvRender`-i, saab
  pärast paigutusviga joonise endiselt. Port on teek ja teeb seda, mida teeb
  libgvc.

Katsesisend on `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| ehitus | väljumiskood | väljund | veateade |
|---|---|---|---|
| natiivne `dot` 16.1.2 kaasas kantud, `-Tsvg` | 1 | 0 baiti | stderr `Error: ordering 'bogus' not recognized.` |
| natiivne `dot` 16.1.1 kaasas kantud, `-Tsvg` | 1 | 1306 baiti | sama rida |
| port, `renderSvg(src, 'dot')` | n/a | 1294 baiti, 2 sõlme | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port koos `agseterrf`-iga seatud käitlejaga | n/a | joonis | käitleja saab `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Natiivse dokumendita pole midagi võrrelda, seega on iga allolev rida
oraakli viga, mitte erinevus ega aktsepteeritud delta. Mitte iga
`oracle-error` rida pole renderdamise vahelejätmine: `2750` natiivne väljumine tuleb
teegist ([16.1.3 sisendid](#inputs-16-1-3)), seega pole see tabelis.

**`dot` uuring, 26 id-d**, esimese paigutuse teatatud vea järgi. 25 olid
uuringus versioonil 16.1.1 (kõik vastavad peale `2781` ja `2781_1`, mis olid
struktuuriliselt vastavad). Ülejäänud 1 võttis vastu
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Versioonil 16.1.3 korratud
uuring märgib selle oraakli veaks.

| esimene viga | id-d |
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

Veel neli id-d, `1581`, `2761`, `2761_1` ja `2825`, olid tabelis
(`install_in_rank` ja `rebuild_vlists: lead is null for rank 1`), kuni
kaasas kantud oraakel võttis graphviz!5195 ([U2](#u2)). Natiivne renderdab kõik neli nüüd ja
port on sellega võrdne alates teemast [#376](https://github.com/knowvah/dot-engine/issues/376). Nende uuringuread
jäävad järgmise täisuuringuni oraakli vigadeks. Sisenditel `2761` ja `2761_1` viskas
port varem vea, sest pakitud komponendi paigutus eirab ebaõnnestunud
ristumiste minimeerimise sammu ([#235](https://github.com/knowvah/dot-engine/issues/235)). See
lünk on koodis endiselt avatud, kuid ükski teadaolev sisend selleni enam ei jõua.

Veel kaks id-d, `1328` ja `2745`, olid real `trouble in init_rank`, kuni
kaasas kantud oraakel võttis graphviz!5211 ([U3](#u3)). Natiivne renderdab nüüd mõlemad
hoiatusega ja port on sellega võrdne alates teemast
[#377](https://github.com/knowvah/dot-engine/issues/377). Nende uuringuread jäävad
järgmise täisuuringuni oraakli vigadeks.

Veel neli id-d, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` ja `tree-graphs-directed-structs`, olid real
`Pshortestpath failed`, kuni kaasas kantud oraakel võttis graphviz!5265
([U12](#u12)). Natiivne trasseerib nüüd nende record-pordi serva ja port on sellega võrdne
alates teemast [#450](https://github.com/knowvah/dot-engine/issues/450). Nende uuringuread
jäävad järgmise täisuuringuni oraakli vigadeks. `1332` ja `2470` ebaõnnestuvad endiselt,
mõlemal poolel: `triangulation failed` tuleb esimesena ja selleks ajaks tehtud
kolmnurgad on lõpp-punktist 9.8 ja 450 pt kaugusel.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Alates teemast
[#302](https://github.com/knowvah/dot-engine/issues/302) teatab port `2746` veateated
`in routesplines, Proutespline failed` ja `lost 00 1 edge` nagu natiivne ning
kirjutab endiselt dokumendi, kus natiivne ei kirjuta midagi (renderdamise vahelejätmine, mida ei
portita, [#299](https://github.com/knowvah/dot-engine/issues/299));
test on `src/layout/dot/proutespline-fail-2746.test.ts`.

Veel viis id-d, `1879`, `2619`, `2821_0`, `2821_1` ja `2821_2`, olid loetletud
pildireal kuni teemani
[#314](https://github.com/knowvah/dot-engine/issues/314): koormus käitas natiivset
repositooriumi juurkataloogist, kus nende sisendites nimetatud pilte ei leita.
Natiivne käivitatakse nüüd korpuse juurkataloogist, nagu teeb upstreami testikomplekt, ja
pordi töötajad mõõdavad pilte nagu natiivne
(`test/corpus/corpus-image-sizer.ts`). Versioonil 16.1.3 korratud uuring leidis kõik
viis vastavad ja need naasesid igasse läbimisse.

**Kõik teised läbimised.** Läbimised `-Tdot`, xdot, `json`, pildikaart ja `plain` ning
kõik seitse mootoriläbimist võtavad oma id-d uuringu vastavate hulgast. 29 uuritud id-st,
mis lakkasid versioonil 16.1.2 renderdumast (ülaltoodud 25 ja `1328`,
`1581`, `2825` ja `graphs-structs`, mis renderduvad taas), kuulus sellesse hulka 16, seega neid 16
ei läbita enam ühelgi mootoril ega vormingus: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` ja
`graphs-structs`. Nende aktsepteeritud kirjed mootorikohastes registrites on
pensionile saadetud. Enamik neist renderdub teistel mootoritel endiselt natiivselt (89
112-st id ja mootori paarist), seega kaotavad mootorid katvust, mille nad võiksid säilitada.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
Ka `1879` ja `2619` olid läbimistest väljas kuni #314-ni ja naasesid neisse
versioonil 16.1.3 korratud uuringul; `1328`, `1581`, `2825` ja `graphs-structs` naasevad neisse
järgmisel täisuuringul.

**Mootoril endal, 5 id-d** (xdot-, `json`-, imagemap- ja `plain`-read, kõik 16.1.1 puhul edukad):

| mootor | id-d | viga |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (port ei väljasta seda veel, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Oraakli vigade registrid märgivad need viis kui `native-crash`, sest klassifikaatoril pole muud klassi sõnastusele „iga katse ebaõnnestus“; natiivne lõpeb koodiga 1 ilma väljundita ega jookse kokku.

**Golden'id, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` ja `pt-issue-31-zuduxu` säilitavad oma graphviz 16.1.1 viite, kuna 16.1.2 ja 16.1.3 ei kirjuta ühtegi (`test/golden/inputs/PROVENANCE.md`).

## Jälgitav pikk saba (`dot` atribuudid ja äärejuhtumid) {#tracked-long-tail-dot-attribute-edge-case}

**Vaikeseadetel** ühtib `dot` mootor C binaariga range deterministliku
tolerantsi piires golden-korpusel (`conformant` hinnang; vt märkust
alguses). Allesjäänud erinevused on **atribuutide ja
äärejuhtumite pikk saba** — iga Graphvizi pordi ajalooliselt raske osa. Erinevalt
ülaltoodud aktsepteeritud deltadest need *suletakse*; neid jälgitakse elavalt, arvudega,
failis
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategooria | Mis erineb |
|---|---|
| **path-structure** | Serva splaini marsruutimine konkreetsetes konfiguratsioonides (nt mõned lamedaserva ja tiheda koridori juhtumid). |
| **element-count** | Funktsioon, mis väljastab teatud graafides C-st rohkem/vähem SVG elemente. |
| **color-stroke** | Joone/täite väljastuse erinevused konkreetsete stiiliatribuutide puhul. |
| **parser-gap** | Väike hulk DOT sisendeid, mida parser veel täielikult ei aktsepteeri. |

Kui Teie graaf kasutab ainult tavalisi atribuute ja `dot` mootorit, olete
peaaegu kindlasti deterministliku tolerantsi vaste teel. Kui paigutus näeb vale välja, kontrollige faili `PARITY-dot.md`
selle sisendiklassi kohta — tõenäoliselt on see jälgitav kirje oraaklile kinnitatud
paranduse missiooniga, mitte tundmatu.

> **Märkus sildipõhiste juhtumite kohta.** Tekstimõõtmise klass (A2) on suletud —
> ühtegi `dot` graafi ei aktsepteerita selle all enam. Graaf, mis täna istub
> structural-match juures, on jälgitav lünk, mitte fondimeetrika delta.

### `concentrate=true` vastassuunaliste servade nooleotsad {#concentrate-true-opposing-edge-arrowheads}

Kui `concentrate=true` liidab antiparalleelse paari (`A->B; B->A`) üheks
ellujäänud serva, peab see serv joonistama nooleotsa **mõlemasse** otsa. See on nüüd
portitud (`arrow_flags`-i `conc_opp_flag` haru; vt
`src/common/splines-clip.ts:arrowFlags`), seega `graphs-b135`, `167` ja `2087`
ühtivad (puuduva nooleotsa `element-count` erinevus ja selle lõikamata splaini
`@d` kõrvalmõju on mõlemad kadunud).

Mõnel concentrate graafil **säilib eraldi, varem olemasolev jääk**, mida
nooleotsa parandus **ei** käsitle — see on sõlme **x-koordinaadi** positsiooni
delta (x-võrgusimpleks / kompassiport), mitte nooleotsa viga:

- **`graphs-b15`, `graphs-b69`** — suured record/klastri „lifti“ graafid.
  Concentrate aktiveerub ja liidab õigesti; jääk on ~1pt sõlme-x delta,
  mis võimendub `element-count`/splaini `@d` erinevuseks. Nooleotsa
  väljastus ise on nüüd õige (b69 saab oma puuduvad nooleotsa hulknurgad). Vt
  agendi märget `b69-concentrate-undermerge` x-koordinaadi algpõhjuse kohta.
- **`1453`** — lahkneb endiselt ülataseme `element-count` põhjusel, mis ei seostu
  conc_opp_flag nooleotsaga.
- **`2825`** — selle nooleotsa parandamise ajal lahknes ülataseme
  `element-count` põhjusel, mis ei seostunud conc_opp_flag-iga (seal ei
  käivitu vastassuunalise paari liitmist); sellest ajast suletud
  missiooniga fix-2825-rebuild-vlists, vt A4 ülal. Alates #376-st paigutub see veata.

Need on jälgitavad x-koordinaadi / struktuurilised kirjed, **mitte** nooleotsa vead.

### Paigutusustavuse lüngad 2.0 ustavusmissioonist (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0 ustavusmissioon pani portimata atribuudiväärtused valjusti ebaõnnestuma (vt
`UNSUPPORTED_FEATURE` tabelit jaotises
[Vead ja erandid](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
See jättis alles järgmised, mis on registreeritud failis `plans/v2-fidelity/decision-journal.md`.

**Valjud.** Ainult sfdp `label_scheme=1` ja `3` koos `overlap=prism` või `false`-ga, mille puhul
natiivne jookseb kokku ([allpool](#native-crashes-port-gaps)).

**Teadaolevad lüngad, endiselt vaikivad.** Port renderdab need ilma veata ja
erineb natiivsest Graphvizist. Leitud missiooniga `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); mitte aktsepteeritud deltad.

- **`getAdjustMode`-i hoiatust „Unrecognized overlap value“ ei väljastata.**
- **Pööratud hulknurga tipud võivad natiivsest viimastes bittides erineda
  (taandamatu: hostiteegi matemaatikateek).** `poly_init` orienteerib iga tipu
  `atan2`, `hypot`, `sin` ja `cos` abil. Bitiliselt identsete sisendite korral tagastavad macOS-i libm ja
  V8 erinevad viimased bitid (nt `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` järgmisel tipul:
  libm `…fffd`, V8 `…fffe`), seega saab kast, mille `orientation=20`, tipu y
  `-18` pordis ja `-17.999999999999996` natiivselt. Natiivne Graphviz ise
  varieerub platvormi libm-i järgi ja brauser ei saa seda kutsuda. Pordi enda
  aritmeetika ühtib C-ga (`RADIANS` järjekord fikseeritud; 776 valimisse võetud 1664 tipu
  koordinaadist on bitiliselt identsed, ülejäänud erinevad ainult libm-i kaudu). Mõju:
  täpse puute `polyOverlap` hinnangud võivad ümber lülituda; natiivsete tippudega
  ühtib iga hinnang.
- **sfdp võib macOS-is natiivsest erineda (taandamatu: hosti libm `pow`).**
  Diagnoositud instrumenteeritud natiivse sfdp-ga: asukohad jäävad bitiliselt identseks,
  kuni üks tõukejõu liige, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, seega `pow(x, 2)`), tagastab macOS-i libm-ist 1 ulp vähem kui `x*x`
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, korrektselt ümardatud
  `…396`; macOS-is `pow(v, 2) != v*v` 20 korral 16201 valimisse võetud `v` hulgast). See muudab
  iteratsiooni `Fnorm`-i viimases bitis; sfdp adaptiivne jahutus võimendab selle
  erinevaks (sageli peegeldatud) paigutuseks. Pordi `armPow` on ARM-i
  optimized-routines `pow` (glibc ≥ 2.28), st see, mida Linuxi Graphviz arvutab;
  macOS-i oraakel on erand. Välistatud: seemendamine (selgesõnalised `start=` väärtused
  ühtivad), `pcp_rotate` (sama sisend annab sama väljundi), asukohad ja
  tõmbeliige (bitiliselt identsed). Näide: üksik kolmnurk `a--b; a--c; b--c`
  vaikimisi seemnega.
- **fdp võib natiivsest erineda hosti libm `cos`/`sin` kaudu.** fdp järgib
  Graphvizi pärast versiooni 15.0.0 (tõukumine hypot-kauguse järgi, `Mlimit`),
  kusjuures hosti libm-i `hypot` on bitt-biti haaval taasesitatud
  (`src/common/libm-hypot.ts`, 0 erinevust 400k valimil). `atan2` klastri
  pordikohtades (`layout.c:getEdgeList`, `tlayout.c:initPositions`) arvutatakse
  korrektselt ümardatuna (`src/common/libm-atan2.ts`, 0 möödalasku 100k
  valimil), mis ühtib macOS-i libm-iga, välja arvatud harvadel sisenditel, kus
  macOS ei ümarda korrektselt (umbes 0,4% juhuslikest sisenditest;
  `windows-KW91` ja `share-b106` satuvad ühele). dot'i `conc_slope`
  (`splines.c`, `concentrate=true` korral; pordis `concSlope`) kutsub alates
  [#370](https://github.com/knowvah/dot-engine/issues/370) oma nelja
  `atan2`-kutse jaoks sama mudelit; kõik teised `atan2`-kutsed kasutavad
  funktsiooni `Math.atan2`. Pordipaigutuse `cos`/`sin`
  (`T_Wd * cos(alpha)`) ei modelleerita (otsus #209 kohta) ning seal nihutab
  macOS-i libm-i ja V8 `Math.cos`/`Math.sin` vaheline 1 ulp-i erinevus endiselt
  paigutust: macOS-is on `cos(-2.3840764867756761)` V8 väärtusest 1 ulp kaugusel
  ja fdp jõutsükkel võimendab selle umbes 3 tollini. Golden-sisend
  `parallel-cluster-ldbxtried` ning korpuse read `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` ja
  `tree-doc-dotguide-compound` (ühe klastri `bb` nihkes 1.6e-14) erinevad ainult
  sel põhjusel: macOS-i väärtustega asendatuna võrduvad need natiivsega
  (graphviz 16.1.3).
- **VPSC viigijärjestus järgib loomisjärjestust, mitte kuhja aadressi.** Natiivne `IncVPSC::splitBlocks` käib läbi kuhja aadressi järgi järjestatud `std::set<Block*>`, lisades samal ajal sellesse elemente, ja `CmpNodePos` lahendab asukohaviigid aadressi järgi, mistõttu natiivne väljund valikute `overlap=vpsc|ipsep` ja piiratud `mode=ipsep` korral muutub võrdsete asukohtade puhul käivituselt käivitusele (üks juhtum andis 300 käivitusel 21 erinevat tulemust). Port järjestab viigid loomisjärjestuse järgi ja külastab alati uusi blokke, mistõttu tema väljund on deterministlik. Pühkimissündmuste viigid järgivad libc++-i: port sisaldab selle `std::sort`-i porti, mistõttu viigijärjestus ühtib natiivsega. See ühtib valimi natiivse käivitusega kontrollitud viigijuhtudel. 40 sõlmega juhtum (`dir1 n40`), mis varem ei ühtinud ühegi 29 valimi natiivse tulemusega, on selgitatud: 332 natiivsel käivitusel andis oraakli `libvpsc.a` 17 erinevat väljundit, samas kui natiivne koopia, mis järjestab ainult `Blocks` loomisindeksi järgi, andis 332-st 1 ja port on sellega bitthaaval võrdne. Plokkide aadressijärjestus on selle juhtumi kogu erinevus; väide on mõõdetud ainult juhtumil `dir1 n40` (järeltöö 110).


### `dim`, `dimen` ja `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato ja sfdp paigutavad igas režiimis `dim` mõõtmes, piiratuna C-i `MAXDIM`-iga (10). Üksi `dim=3` paigutab 3-D-s, kuid kirjutab 2 koordinaati; üksi `dimen=3` seab `dim`-i 3-ks ja kirjutab 3; `dim=11 dimen=11` kirjutab 10. Z-koordinaat on saadaval ainult atribuutide `pos` ja `z` kaudu; `getLayout` ei muutu. fdp, circo, twopi, osage ja patchwork jäävad 2-D-ks, nagu C seda nõuab. `mode=hier` üle 2-D alustab (`dim`-1)-mõõtmelisest paigutusest `opt_smart_init` kaudu (`constrained_majorization.c:95`, `stress.c:874`), mis on portitud; `mode=hier` graaf ilma suunatud servata või ilma hierarhiata renderdatakse nüüd vea viskamise asemel. `mode=major start=self` viskab endiselt vea. Renderdaja haru `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) ei ole portitud: see vajab seadet, mis joonistab z-i, ja siin ei tee seda ükski.

### Natiivsed kokkujooksmised ja kuhjaadressidest sõltuv varieeruvus (10. osa) {#native-crashes-and-heap-address-variation-part-10}

Iga punkt ütleb, mida natiivne teeb ja mida port teeb.

- **`mode=hier dim=3` ja `len=0.001`.** Natiivne sureb signaali tõttu: 3 jooksu 8-st 19 sõlmega (SIGBUS) ja 8 8-st 27 sõlmega (SIGBUS, SIGSEGV, SIGTRAP). Pinu on `mfm_alloc` funktsiooni `stress_majorization_kD_mkernel` all, mis näitab kuhja riknemist; täpne koht ei ole tõendatud. Port renderdab ning kus natiivne ellu jääb (19 sõlme, 5 jooksu 8-st), on see baidi täpsusega võrdne.
- **fdp teised paigutused samal graafil varieeruvad natiivses kuhjaaadressidega.**
  `deriveGraph` ja `genPorts` võrdlevad sõlmeviitu
  (`lib/fdpgen/layout.c:466,501,637`). 12 natiivse käivituse jooksul kummagi kohta langeb
  `graphs-fdp` 2. renderdus `plain`-ina 2 klassi (1 ja 11 käivitust) ja `1581` `dot`-ina
  2 klassi (8 ja 4 käivitust); port on bait-baidilt võrdne 1-käivituse `plain` klassiga ja
  5e-13 piires 4-käivituse `dot` klassist. Natiivne, mis on uuesti ehitatud nii, et need kolm võrdlust toimuvad
  `ND_id` järgi, kordub 8 käivitust 8-st ja on `plain`-is pordiga bait-baidilt võrdne. Üks
  ainult pordile omane valik: natiivse `attach_attrs` lõpeb `undoClusterEdges`-iga
  (`lib/common/output.c:403-404`). Pordi `json` ja `json0` kirjutajad võtavad
  vahendusservad enne kirjutamist tagasi, nagu C; selle `dot` ja `xdot` kirjutajad loevad
  `__0:` vahendussõlmi, seega toimub nende jaoks tagasivõtmine järgmisel paigutusel, mitte renderdusel.
  Hargi teema: https://gitlab.com/knowvah/graphviz/-/work_items/4 (haru `fix/fdp-pointer-compare`).
- **neato alamgraafil.** Natiivne väljus koodiga 139 mõlema alamgraafi paigutamisel ühel testitud graafil, tavalise alamgraafi ja klastri puhul. Port tagastab väljundi.
- **`sep` või `esep` ilma arvuta.** Tühja väärtuse, tühikute või üksiku `+` korral
  tagastab `sscanf` EOF, mida `parseFactor` (`lib/neatogen/adjust.c:1019`) peab
  õnnestumiseks: natiivne programm jätkab kahe initsialiseerimata arvuga. Port ei loe
  atribuudist ühtegi veerist, seega kehtib vaikeveeris.

### Natiivsed kokkujooksmised ja rippuma jäämised 2026-12 portimistes {#native-crashes-port-gaps}

- **`label_scheme=1` või `3` koos `overlap=prism` või `false`-ga (sfdp).** Natiivne
  jookseb kokku igal käivitusel: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  jätab nende skeemide puhul `x00` nulliks ja `StressMajorizationSmoother_smooth`
  loeb seda. Port viskab `UNSUPPORTED_FEATURE`. Skeemid `2` ja `4` renderduvad, kuid
  natiivne ise varieerus mõnel graafil käivitusest käivitusse, kui seda viimati mõõdeti, GTS-iga
  ([U13](#u13)).
- **`splines=compound` servaga, mis algab teise sõlme seest (fdp).**
  Natiivne ei lõpeta kunagi: `Pobspath` (`lib/pathplan/cvt.c`) kõnnib tagasi
  sõlmest, millel pole eellast, ja loeb `dad[-1]`. Port lõpetab selle kõnni ja
  joonistab serva.
- **Servakaalud, mille lõikeväärtused ületavad 2147483647 (dot).** Natiivne liidab lõikeväärtused
  `int`-is (`treeupdate`, `lib/common/ns.c`). Kui selline summa pöördub ümber, jääb natiivne
  sageli igavesse tsüklisse või jookseb kokku. Port hoiab täpset summat ja joonistab
  graafi. Kus ka natiivne joonistab, olid need kaks võrdsed
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` koos servasiltidega `neato -n2` või `-n3` all.** Natiivne loeb juba vabastatud
  sildi teksti ja jookseb kokku. Port säilitab sildid.

### Osa 11 tulemused {#part-11-outcomes}

- **Pikad stringid `xdot` ja `dot` väljundis (suletud).** Natiivne murrab jutumärkides väärtuse lõpetava kaldkriipsuga pärast 128 veergu või juurgraafi `linelength` järel, kui see on 0 või vähemalt 60 (`lib/cgraph/write.c:160-195,670-677`). Port murrab nüüd `_draw_` perekonna stringid samamoodi, baidi täpsusega nagu natiivne.
- **fdp `json` ja `json0` servadega klastritesse (suletud).** Natiivne võtab
  klastriservade vahendussõlmed enne json-i kirjutamist tagasi (`lib/common/output.c:403`); port
  trükkis `__0:` vahendussõlmed ja võtab need nüüd esmalt tagasi. Natiivne 16.1.1 fdp
  lõpetas `2717` peal igas vormingus koodiga 139; 16.1.2 renderdab selle ja alates
  teemast [#303](https://github.com/knowvah/dot-engine/issues/303) on pordi `json`
  natiivse enamuspaigutusega võrdne (natiivse `2717` varieerus versioonil
  16.1.2 kahe vahel; 16.1.3 annab ainult selle ühe).
- **2-D `mode=sgd` (aktsepteeritud, A1).** Port modelleerib macOS-i libm `hypot`-i kohas `lib/neatogen/sgd.c:223` failiga `src/common/libm-hypot.ts`. Paigutus erineb natiivsest endiselt `exp` (`sgd.c:216`) viimases bitis, katsetatud graafil kuni 0,01 punkti võrra. macOS-i `exp` mudelit ei ole kavas (#133, PR 119). Kui liikme kaks sõlme langevad kokku, on paigutus NaN nagu natiivselgi ([#208](https://github.com/knowvah/dot-engine/issues/208); vt [A6b](#a6b-degenerate-nan-layout)).
- **Alamgraaf renderdatud enne oma juurt, fdp ja osage puhul (suletud).** Natiivne trükib salvestatud atribuudiväärtused (hilisem renderdus säilitab varasema `_draw_`, `_ldraw_` ja `xdotversion`), trükib `inf` ja `nan` nagu C printf ning testib iga serva splaini kasti lehe lõike vastu (`edge_in_box`, `lib/common/emit.c:2692`). Port teeb nüüd kõiki kolme ja võrdub natiivsega, välja arvatud ühe klastri piirkasti väärtuse puhul fdp enda triivi korral (1.6e-11 vs -3.3e-11). Natiivne fdp ise varieerub kuhja aadressidega (`lib/fdpgen/layout.c:466,501,637`), sealhulgas `graphs-fdp` esimene renderdus, seega kasutab võrdlus natiivset ilma nende võrdlusteta. Kõrvalmõjuna saab `1581` svg-na kaks tühja `<g id="edgeN">` gruppi sildistatud enesesilmuste jaoks, nagu natiivsel.

---

## Tahtlikult portimata (mitte-eesmärgid) {#intentionally-not-ported-non-goals}

Need on tahtlikud ulatuse piirid, mitte vead. Teek sihib **SVG-d**
(pluss `json` / `xdot` / `dot` / `plain` / imagemap vahetekstivorminguid).

- **Muud väljundvormingud.** Rasteri (PNG/JPG/GIF/WebP/BMP), PostScripti/PDF/EPS
  ja GUI/interaktiivsed taustaprogrammid on ulatusest väljas. Kasutage SVG väljundit ja konverteerige
  allavoolu, kui vajate rasterit.
- **`page=` lehekülgedeks jaotamine SVG jaoks.** Natiivne `dot` ei jaota SVG-d samuti lehekülgedeks (SVG
  seade ei sea lehekülgede lippu), seega on `page=` sellel teel mõlemas
  teostuses tühitoiming — dokumenteeritud siin ainult seetõttu, et see on levinud
  segaduskoht.
- **`gvpr`** (graafitöötluse skriptikeel) — ulatusest väljas.
- **C++ mugavusümbrised** (`cgraph++`, `gvc++`) — C API on portitud
  esimesena; idiomaatiline TypeScripti mugavuskiht, kui soovitakse, oleks
  eraldi pakett.
- **`fontnames=svg|ps` brauseri tekstimõõtmises.** Brauseris ehitab
  lõuendimõõtja oma fondi PostScripti aliase
  `fontnames=native` perekonnaloendist (`Times-Roman` → `Times, serif`), sama
  näo, mida SVG väljastaja vaikimisi renderdab. `TextMeasurer` ei kanna
  graafi konteksti, seega mõõdetakse graafe, mis seavad `fontnames=svg` või `fontnames=ps`,
  natiivse loendi vastu, samas kui SVG nimetab svg/ps perekonna. Aliasekaalud,
  mida CSS ei defineeri (`book`, `demi`, `light`, `medium`, `roman`),
  väljastatakse sõna-sõnalt, nagu C-s; brauserid ignoreerivad neid ja renderdavad tavalise
  kaaluga, ning mõõtja mõõdab sobitamiseks tavalist kaalu. Node'i väljundit
  see ei mõjuta (see ei kasuta kunagi lõuendimõõtjat).
- **Mitme graafiga sisend ja tühja sisendi `NULL`.** `parse` ja `renderSvg` loevad ühe
  DOT-stringi nii, nagu cgraphi `agmemread`. Pärast esimese graafi sulgevat looksulgu
  kutsub `endgraph` (`lib/cgraph/grammar.y`) välja `aglexeof` (`lib/cgraph/scan.l`), mis
  lükkab faili lõpu märgi tagasi, nii et pärast seda sulgu ei lekseerita enam midagi:
  lõputekst, lõpetamata stringid või kommentaarid ja täiendavad graafid jäetakse vea või
  hoiatuseta tähelepanuta. CLI `dot` aga kutsub uuesti `agread` ja renderdab faili iga
  graafi, nii et kahe graafiga fail annab seal kaks SVG dokumenti ja siin ühe (pordi
  renderdus ühtib CLI esimese dokumendiga mitme graafiga korpusefailidel `1845`, `2835`
  ja `graphs-multi`, mis jäävad karantiini). Mitme graafi renderdamiseks jagage allikas
  ja kutsuge `renderSvg` iga graafi jaoks üks kord. Tühja või ainult kommentaaridest
  koosneva sisendi korral tagastab `agmemread` `NULL` ja CLI ei trüki midagi; `parse`
  tagastab selle asemel tühja suunamata graafi ja `renderSvg` renderdab selle, sest API
  tagastab ühe kutse kohta ühe `Graph` ja ühe SVG.
- **Renderdamise vahelejätmine pärast paigutusviga.** Alates graphviz 16.1.2-st ei kirjuta
  käsk `dot` midagi ja lõpeb koodiga 1, kui paigutus teatab veast. Ükski teegifunktsioon
  seda ei tee, seega renderdab port nagu libgvc `gvLayout` ja
  `gvRender` ning teatab veast `console.error` või `agseterrf` kaudu
  ([16.1.2 renderdamise vahelejätmine](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Ainult natiivsed mehhanismid**, mis on asendatud brauseriturvaliste vastetega: dünaamiline
  pluginate laadimine (`dlopen`) on asendatud staatilise mootori/renderdaja registreerimisega;
  failisüsteemi lugemised (fondid, pildid, konfiguratsioon) on asendatud kutsuja antud
  tagasikutsetega (nt `setImageSizer`). Käitumine säilib; mehhanism erineb.

- **Pildi tüüp ja `imagepath`-i hoiatused.** Ainult `setImageSizer` kaudu tuntud pildil (ilma resolveri baitideta) pole tüüpi, seega ei trüki see hoiatust `No loadimage plugin`; natiivne loeb faili alati ja teab seetõttu tüüpi alati. `GV_FILE_PATH` ja `SERVER_NAME` ei ole arvestatud ning hostilt ei küsita kunagi `imagepath`-i `<dir>/<name>`-nime.

---

## Erinevusest teatamine {#reporting-a-divergence}

Kui leiate väljundi, mis erineb C-st ja **ei ole** ülaltoodud aktsepteeritud delta,
ei ole failis `PARITY-dot.md` ega ole mitte-eesmärk, siis on see teatamist väärt viga — C
lähtekood on spetsifikatsioon ja loetlemata erinevusi käsitletakse vigadena, mitte
aktsepteeritud käitumisena.
