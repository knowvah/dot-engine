---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Þekkt frávik frá C-útgáfu Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine stefnir að sem mestu mögulegu trúnaði við upprunalegu C-útfærsluna.
C-frumkóðinn er skilgreiningin; ólistaður munur er
meðhöndlaður sem galli, ekki sem samþykkt hegðun.

> **Hvað „samsvörun“ þýðir hér.** Jöfnuðardómur safnsins sem heitir `conformant`
> er **þröng ákvarðandi vikmörk**, *ekki* bókstaflegt bæti-fyrir-bæti
> jafngildi SVG: tölugildi hnita og ferla verða að vera innan **±0.01** og allt
> sem er ekki tölur (merki, litir, texti) verður að vera nákvæmlega eins
> (`compareSvg(…, 'deterministic')`). Í þessu skjali vísa „samsvörun“ og
> „samræmt“ til þessa dóms um vikmörk. Full skilgreining:
> [Samræmi](./conformance.md).

Þar sem úttakið *er* ólíkt fellur það í nákvæmlega einn af fjórum flokkum:

1. **Samþykkt frávik** — munur sem við höfum rannsakað, skiljum til hlítar
   niður í rót og höfum **viljandi ákveðið að gera ekki samræmdan**. Hvert um sig er afmarkað,
   lýst og rökstutt hér á eftir. Þetta eru ekki gallar og þeim verður ekki
   „lagað“ án sérstakrar, sérafmarkaðrar ástæðu.
2. **Rekjanlegur langur hali** — þekktar eyður sem *verða* lokaðar, hver með
   leiðréttingu sem er fest við véfréttina. Þær eru raktar með lifandi talningum í
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Utan markmiða** — viljandi mörk umfangs (snið og vélrænar útfærslur sem við
   ætluðum aldrei að endurskapa).
4. **Meðfylgjandi upstream-lagfæringar (U-röðin)** — upprunagalli í véfréttinni sem
   við höfum lagað og lagt fram sem sameiningarbeiðni í graphviz. Smíði véfréttarinnar ber
   lagfæringuna sem bót, svo yfirfærslan og véfréttin eru sammála. Sjá
   [Meðfylgjandi upstream-lagfæringar](#u-series).

Áreiðanlegu, sífellt uppfærðu skrárnar eru
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(jöfnuðarmælaborð fyrir hvert inntak gegn innbyggðu `dot`) og
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(birgðaskrá yfir stöðu yfirfærslunnar á reikniritastigi).

**Véllesanleg** heimild sannleikans um hvaða graf eru *samþykkt* (flokkur 1
hér á eftir) er
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Verkfærin tengja hana saman við skýrslugerð: `PARITY-dot.md` aðgreinir **samþykkt frávik** frá
**rakta** vinnulistanum, og reglnahliðið sækir leyfislista sinn í hana. Textakaflarnir hér á eftir
útskýra hverja færslu (A1 er virk; A2, A3, A6b og A8 eru lokuð og
varðveitt sem saga; A10 hefur enga virka færslu síðan graphviz 16.1.3 tók id hennar út úr
yfirferðunum). Tvær CI-prófanir koma í veg fyrir að þessi listi úreldist án þess að nokkur
taki eftir: `accepted-divergences.test.ts` tryggir að hvert samþykkt graf víki enn,
og `registry-staleness.test.ts` fellur þegar færsla í skrá vélar passar ekki lengur
við innsettu yfirferðarlínuna sína.

---

## Samþykkt frávik (við gerum þau viljandi ekki samræmd) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Við samþykkjum frávik — frekar en að elta bætajöfnuð — aðeins þegar **öll** eftirfarandi
skilyrði eiga við:

- Rótin er **flytjanleikahömlun** (eitthvað sem JavaScript-/
  vafrakeyrsluumhverfið getur ekki endurskapað upp á punkt), ekki rökvilla í
  yfirfærslunni.
- Munurinn er **ósýnilegur** og sannanlega **afmarkaður**.
- Lagfæring hefði **óhóflegan kostnað og áhrifasvið** miðað við
  ávinninginn (jafnan: hún myndi snerta sameiginlegan grunnþátt sem hundruð
  þegar samræmdra grafa nota, og tefla áhættu á afturförum fyrir
  ávinning upp á brot úr díl).

Þegar við samþykkjum frávik lýsum við því hér svo notendur verði aldrei hissa.
Graf sem frávik hefur áhrif á eru sannreynd gegn **byggingar- og vikmarkaviðmiði**
í stað bætaviðmiðs.

### A1. Kommutöluákveðni (kraftstýrðar vélar) {#a1-floating-point-determinism-force-directed-engines}

**Fyrir áhrifum:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (ítrekandi
gormalíkansvélarnar). *Uppsetning* `dot`-vélarinnar verður **ekki** fyrir áhrifum af þessari
ákveðni ítrekandi líkana; fyrri kommutölufrávik í leggjaleiðingu `dot` með splínum
(A3, A8) eru lokuð og varðveitt hér á eftir sem saga.

> **Umfang, sögulega óunnin fyrirvari — nú að hluta mældur.** **Aðal-SVG-könnunin fyrir dot-vélina**
> (`test/corpus/survey.ts`) er enn
> **eingöngu dot**: innbyggða véfréttin keyrir undir `GVBINDIR=/tmp/ghl1613-carried`, sem
> tengir með táknrænum tenglum **aðeins** íbótirnar `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` fer í gegnum nákvæmlega `core dot_layout`
> — engin uppsetningaríbót fyrir `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` er til staðar),
> og bæði véfréttin og yfirfærslan eru ræstar með `dot`-vélinni. Auðkenni í safninu
> eins og `*_neato` / `*_circo` / `root_twopi` eru því *skráarheiti* sem eru sett upp með
> `dot` í þeirri könnun, ekki með sinni eigin vél, og A1 á við um **engin**
> graf þar — ekki vegna þess að vélarnar hafi sannast samræmdar, heldur vegna þess að
> þessi tiltekna könnun reynir þær aldrei.
>
> **En allar sex A1-vélarnar hafa nú sína eigin könnun með innbyggðu
> vélinni**, með `test/corpus/engine-walk.ts` + `parity-report.ts` (óháð `GVBINDIR` —
> hver ræsir `dot -K <engine> -Txdot` beint), á tveimur ólíkum
> strangleikastigum sem eru skjalfest sérstaklega hér á eftir: `circo`/`twopi`/`osage` keyra með sömu
> **±0.01 ákvarðandi** vikmörkum og dot-könnunin, með rótarorsakagreiningu fyrir hvert auðkenni
> („Samþykki ferils vélar“ hér á eftir); `neato`/`fdp`/`sfdp` keyra með rýmri
> **±0.5 einkennavikmörkum** og með rakningu fyrir hvert auðkenni
> („Einkenni ítrekandi véla“ hér á eftir). Núverandi tölur þvert á vélar:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Einkenni.** Þessar vélar keyra ítrekandi tölulega uppsetningu þar sem niðurstöður
ráðast af kommutölunámundun — nánar tiltekið samruna margföldunar og samlagningar (FMA) og
`Math.pow`, sem geta verið ólík milli JavaScript-véla og
örgjörvaarkitektúra. Yfirfærslan fylgir aðgerðaröð C þar sem hún getur
(`src/common/fma.ts`, `src/common/arm-pow.ts`) — t.d. er `sfdp` fest við um 6 markverða tölustafi gagnvart
innbyggðu véfréttinni með samstilltum slembitölugjafa og `fma` — en nákvæm, hnitaeins
endurgerð er **ekki tryggð milli kerfa**. Grannfræðin varðveitist; mögulegt
frávik liggur í fínum hnútahnitum.

**Hvers vegna samþykkt.** Þetta er hörð takmörkun þess að keyra í JS, ekki hönnunarval
— sömu ættar og (síðar lokuð) næmi A3/A8 fyrir `hypot`/FMA. Engin leið er að tryggja
bitaeins torræð föll/FMA-niðurstöður yfir öll markkeyrsluumhverfi, svo bætaviðmið
væri óprófanlegt fremur en aðeins dýrt. **Mat á A1** (öfugt við að
setja bara fyrirvara) krafðist sérstaks jöfnuðarferils með innbyggðri vél — smíðaður
2026-07-11 sem `test/corpus/engine-walk.ts` + `parity-report.ts`, sem kannar hvert
inntak undir sinni eigin vél í stað `dot`. Hreinskilið þak þeirrar vinnu er
að **þrengja** A1 í „ekkert virkt frávik á viðmiðunarkerfinu“, aldrei að
útrýma fyrirvaranum um mismunandi kerfi; niðurstöðurnar hingað til (hér á eftir) standast það
þak: `circo`/`twopi`/`osage` hafa hver um sig afhjúpað og rótargreint nokkur
raunveruleg A1/A9-tilvik, og `neato`/`fdp`/`sfdp` eru nú í 100/98.6/69.4%
innan 0.5pt frá innbyggðu á 955 atriða heildinni (graphviz 16.1.3), sem þýðir að yfirfærða
reikningsaðferðin (`fma.ts`, `arm-pow.ts`, samstilltur slembitölugjafi) heldur fyrir flest graf —
og hvert eitt afgangsfráviksauðkenni á 955 atriða heildinni er rakið sérstaklega með innsprautun (rek lausnara
á móti galla í yfirfærslu) í stað þess að vera skilið eftir sem óflokkað rek. Sjá einkenni ítrekandi véla hér á eftir.

**Samþykki ferils vélar: twopi-örvafjölskyldan.** <a id="a1-twopi-arrows-family"></a>
Fyrirvarinn hér að ofan lýsir SVG-könnun dot-vélarinnar, þar sem A1 á við um engin
graf; sérstakur **xdot-vélarferill** fyrir `twopi` (`parity-twopi.json`, innbyggð
véfrétt `dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) keyrir *vissulega* undir sinni
eigin vél og afhjúpar áþreifanlegt, staðfest A1-tilvik á 9 auðkennum í safninu:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
og (bætt við 2026-07-28, nýtt í 905 atriða heildinni) systurskrána í directed/
`tree-graphs-directed-oldarrows` — hvert þeirra víkur á einum ráðandi legg
(`Z->I` eða `i->Z`; 12–64 mismunur í teikniaðgerðum). Innsprautunarprófun A/B (ákvörðunardagbók, færsla 2026-07-10 „injection A/B verdicts:
twopi arrows family EXONERATED...“) sannaði verkunina beint:
með því að sækja `ND_pos` við inngang `spline_edges` í innbyggðu útgáfunni og sprauta því inn í
`splineEdgesShifted` í yfirfærslunni fæst **fullkomlega samræmt** úttak fyrir
`graphs-arrows` (`Z->I` verður bæta-eins og véfréttin, sama 7/14 punkta
splína) — þannig að fráviksorsökin er 100% rek á hnútastöðum fyrir leiðingu úr
PRISM-lausnaranum í `twopi` sem fjarlægir skörun, og leggjaleiðing/úttak
yfirfærslunnar er sýknað. Sýnilega einkennið á 6 af 8 auðkennum er flipp í fjölda
Bézier-punkta (`unfilled_bezier[ptCount]: 8 vs 14`): fjöldi hluta sem `Proutespline`
aðlagar
er viðkvæmur fyrir því hvoru megin við hindrunarmörk rekin hnútastaða
lendir, þannig að staðsetningarmunur undir einum ULP eftir ítrekandi
lausn PRISM flippar hlutafjölda aðlöguðu splínunnar (hin 2 auðkennin,
`graphs-arrowsize`/`nshare-arrows_dot`, sýna sama rek sem minni
staðsetningarmun eingöngu, án flipps á hlutafjölda). Samþykkt á
vélaferlisstigi með `test/corpus/accepted-divergences-engines.json`, tengt við
`PARITY-twopi.md` með `parity-report.ts` — sama tenging og `accepted.ts` framkvæmir
fyrir `PARITY-dot.md` á dot-ferlinum. Öll níu id lesast nú `oracle-nondeterministic`
á xdot-ferli twopi, af því að innbyggða forritið er sjálft breytilegt á þeim: sjá
úrskurðarmálsgreinina hér að neðan.

Rótargreiningin á `oldarrows` (2026-07-28) negldi nákvæman flipp-stað á
punktafjöldaeinkenni fjölskyldunnar. Blævængur `i`–`Z`–`I` liggur á beinni línu eftir þvermáli hrings, og
`intersect()` í `directVis` í pathplan lokar fyrir sjónlínu þegar hornpunktur hindrunar
liggur „á“ striki — þar sem 1e-4 línuleikavikmörk `wind()`
gera að jafnvel hnútur í 270pt fjarlægð frá strikinu telst á línunni, og
`inBetween()` (sem gerir ráð fyrir línuleika) skreppur þá saman í að prófa aðeins
**x-vörpunina**: hornpunkturinn lokar ef og aðeins ef x hans er strangt innan
ULP-þröngs bilsins milli x-hnita endapunktanna. Hvor speglaða geislalaga leggjanna
beygir ræðst því af röðun síðasta ULP í
þremur nafnvirðis jöfnum x-gildum úr lausn PRISM — C beygir `Z->I`
(ásahornpunktur hnúts `i` lendir innan bils síns), yfirfærslan beygir `i->Z`
(hornpunktur hnúts `I` lendir innan síns eigin). Að endurtaka `directVis` án nettengingar á
hindranasafni hvorrar hliðar sem var sótt endurskapar ákvörðun hvorrar hliðar nákvæmlega,
og innsprautun á `ND_pos` véfréttarinnar fyrir leiðingu inn í yfirfærsluna gefur 0 mun
(`attribution-twopi.json`) — leiðing og úttak eru trú upp á bæti.

**Innbyggða forritið endurtekur þessa leggi frá [U13](#u13) (2026-12-26).** Áður teiknaði það
`Z->I` og `i->Z` á tvo eða þrjá vegu milli keyrslna, því GTS raðar leggjum eftir
úthlutunarvistfangi og skörunarfjarlæging twopi þríhyrningaskiptir í gegnum
`lib/neatogen/overlap.c:call_tri`. Id-in níu lesast því
`oracle-nondeterministic` á xdot-ferli twopi, fimm þeirra vegna festingar (*pin*) í
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nú gefa 40 af 40 keyrslum eitt
úttak fyrir hvert id. Yfirfærslan teiknar `i->Z` eins og innbyggða forritið frá #336 og leiðir `Z->I`
þar sem innbyggða forritið teiknar hann beinan: 10, 20 eða 36 mismunir í teikniaðgerðum, allir á þeim legg. Að sprauta inn
stöðum innbyggða forritsins fyrir leiðingu gefur 0 mun á öllum níu (`attribution-twopi.json`), svo
verkunin hér að ofan stendur enn; aðeins leggurinn sem er ólíkur, og hliðin sem beygir hann,
hafa breyst. Festingarnar eru farnar og færslurnar níu í
`accepted-divergences-engines.json` samþykkja línurnar.

**Festingar.** Festingalistinn er tómur. Festing merkir línu þar sem úttak innbyggða forritsins er breytilegt á þann hátt
að þrjár aukaútdrættir yfirferðarinnar missa oft af því; athugasemdin í skránni segir hvernig á að mæla slíkt.
Skrá yfirferðarinnar sjálfrar um slíka útdrætti er haldin fyrir hverja innbyggða smíð
(`oracle-env.ts:oracleBuildSig`), af því að meðfylgjandi bót getur bundið enda á breytileikann.

<a id="a1-fdp-b143-json"></a>`graphs-b143` á fdp `json` var líka fest: innbyggða forritið gaf tvö
mengi af staðsetningum leggjamerkja. Það gefur eitt frá [U13](#u13) (40 af 40 keyrslum) og
yfirfærslan er jöfn því.

`1855` er geisla-/stjörnu-**spegil**afbrigði af sama PRISM-FP-verkun
fyrir leiðingu (samþykkt 2026-07-11): 31 lauf þess liggja nákvæmlega á einum hring, þannig að
stjörnuuppsetningin er speglunarsamhverf og skörunarfjarlæging PRISM situr á
jafnvægi sem er óstöðugt gagnvart samhverfu; 1 ULP munur V8 og libm á `cos`/`sin` við 5
laufhorn í `setAbsolutePos` í `circleLayout` velur gagnstæða spegilskál,
og öll geislauppsetningin lendir sem nákvæm x-ása-speglun
véfréttarinnar (mesta hnútafærsla 6.04pt, umlykjandi kassi varðveittur). Innsprautun A/B sannaði
báðar áttir: að mata PRISM í yfirfærslunni með nákvæmum `circleLayout`-stöðum C endurskapar véfréttina
hnút fyrir hnút (3e-14), og að endurheimta aðeins 5
laufstöður sem víkja um ULP flippar allri uppsetningunni aftur í speglun
yfirfærslunnar. Full rótargreining: `.agent-notes/twopi-radial-drift-rca.md` (ákvörðunardagbók
2026-07-11).

Sama stjarnan vék einnig frá á `circo`-brautinni (samþykkt 2026-10-16, 599
frávik í teikniaðgerðum, mest 0.71pt) þar til [U13](#u13), og stenst síðan: þríhyrningaskiptingin
er ekki lengur háð úthlutunarvistföngum. Frásögnin fer hér á eftir. Yfirfærslan líkir eftir FMA-samdrætti og
matsröð clang í `circpos.c`, svo 31 af þeim 32 stöðum sem fara inn í PRISM eru
bitanákvæmar. Sú síðasta munar 1 ULP, því V8 og libm frá Apple námunda
`cos`/`sin` á ólíkan hátt við þrjú barnahorn í `positionChildren`.
Delaunay-þríhyrningun PRISM snýr þá einni nánast samhringa hornalínu á
speglunarásnum. Innsprautun A/B: með innbyggðu `cos`/`sin`-gildunum passar
yfirfærslan við véfréttina. Með gildum V8 gefur innbyggða smíðin uppsetningu
véfréttarinnar í 22 af 30 keyrslum og uppsetningu yfirfærslunnar í hinum 8, því
GTS raðar leggjum sínum eftir úthlutunarvistfangi.

**Einkenni ítrekandi véla: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Ólíkt vélaferlunum `circo`/`twopi`/`osage` hér að ofan, þar sem vikmörkin ±0.01 gilda,
eru `neato`/`fdp`/`sfdp` bornar saman með ±0.5pt vikmörkum og hvert fráviksauðkenni þeirra
er rakið, eins og lýst er hér að neðan — `engine-walk.ts` skráir reitinn `tolerance: 0.5`
fyrir þessar þrjár og `parity-report.ts` birtir þær í sérstökum kafla
„Iterative engines (±0.5 characterization)“ í
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
sem er beinlínis **ekki** sambærilegur við ±0.01 ákvarðandi árangurshlutföll annars staðar
í þessu skjali. Núverandi talningar gegn graphviz 16.1.3 (955 atriða heild; árangurshlutfall sleppir
inntaki sem C-véfréttin getur ekki teiknað og inntaki þar sem úttak upprunalega forritsins
breytist milli keyrslna, samkvæmt [Samræmi](./conformance.md)):

| vél | könnuð | innan ±0.5pt | ósamræmd | villa í yfirfærslu / tímamörk | villa í véfrétt | véfrétt ekki ákvörðuð |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Ekkert inntak er lengur óákvarðað. Úttak innbyggða forritsins var breytilegt milli keyrslna
þar til graphviz fór að þríhyrningaskipta án GTS ([U13](#u13)). `share-b51` og
`graphs-b143` á `fdp`, og `linux.x86-neatosplines_neato1` á `sfdp`, lesast nú
eins í hverjum útdrætti og standast. `2620` og `windows-proc3d` á `fdp` gera það líka
(40 af 40 keyrslum, 2026-12-26) og víkja vegna reks lausnarans. `1879` á `fdp`
(`splines=compound`) var yfirfærsluvilla þar til leiðing leggja sem forðast klasa var yfirfærð
([#354](https://github.com/knowvah/dot-engine/issues/354)); það víkur nú eingöngu vegna
reks lausnarans. Fjórar af sex villum `fdp` í véfrétt eru
[teiknunarsleppan](#render-skip-16-1-2) á `fdp` sjálfu.

(Heildin minnkaði úr 957 í 955 þann 2026-12-25: `2783` og `2784` fóru úr
yfirferðum þessara véla, `circo` og `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Innbyggt fdp hrundi áður á `2239` og, í sumum keyrslum, á `2620`. Bót `0011`
([U8](#u8)) bindur enda á bæði hrunin. `2239` teiknast nú eins í hvert
sinn og yfirfærslan er aðeins ólík vegna reks lausnarans; það gerir `2620` líka frá
[U13](#u13).)

(Heildin stækkaði úr 942 í 957 með fullu yfirferðunum 2026-12-16 til 12-18:
15 id bættust í conformant-mengi `dot`-könnunarinnar, þar á meðal `2783` og `2784`.)

(Heildin stækkaði úr 933 í 942 í graphviz 16.1.3 án breytingar á yfirfærslunni. 11 id komu inn í conformant-mengi `dot`-könnunarinnar: `1367` (bætanákvæmt inntak, `678646ad`), fimm id úr #314 sem innbyggða forritið finnur nú myndir fyrir, og fimm inntök sem #298 tók inn. `2783` og `2784` fóru út.)

(Heildin stækkaði úr 898 í 933 í graphviz 16.1.2 án breytingar á yfirfærslunni: 53 id sem fyrri lagfæringar á yfirfærslunni höfðu þegar gert conformant komu inn í yfirferðirnar þegar `dot`-könnunin var keyrð aftur, og 18 id teiknunarsleppunnar fóru út.)

(Árangurshlutfall `fdp` hækkaði frá 77.5%
vegna þess að fyrri innsetta yfirferðin var á undan stöðu yfirfærslunnar í fyrra
verkefni.
Árangurshlutfall `neato` hækkaði úr 90.5% þegar samrunnu stress-kjarnarnir úr
sundurliðun 16.1 náðu til kD-slóðar framleiðslu (eftirfylgni eftir 16.1, hluti 5, T15):
83 auðkenni sem höfðu vikið vegna reks lausnarans standast nú, þar á meðal áður
samþykktur afgangur fyrir einstakt auðkenni `2619_2`, en samþykkt hans er afturkölluð;
í graphviz 16.1.2 voru auðkennin tvö í `neato` utan ±0.5pt `2784` (A10) og `2371` (A1-rek);
í 16.1.3 er `2784` utan yfirferðanna fram að næstu `dot`-könnun (#358) og `2371`
er eina auðkennið.)

(Fyrsta yfirferðin, 2026-07-11 við 762 atriði, mældi 263/311/260 innan
±0.5pt — stökkið í núverandi hlutföll kom frá lagfæringum fyrir einstök auðkenni sem hafa lent síðan,
einkum óyfirfærðri meðhöndlun `user_pos`/`P_SET` í neato, sameiningu
vélarræsingar og lagfæringunni á `setEdgeType` (fjölvi á móti falli).)

Ólíkt fyrstu yfirferð eru fráviksraðirnar á 955 atriða heildinni allar
raktar sérstaklega gagnvart graphviz 16.1.3: innsprautunarverkfærið
(`test/corpus/attribute-divergence.ts`) matar yfirfærsluna á `ND_pos` véfréttarinnar
fyrir leiðingu og ber saman á ný, og
hvert fráviksauðkenni er `drift-exonerated` (leiðing og úttak yfirfærslunnar
endurskapa véfréttina nákvæmlega þegar rek lausnarans er fjarlægt). Þau síðustu sem voru
rakin voru sfdp-nýliðarnir `2753` og `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) og `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), 2026-12-26. fdp `1436`
var undantekning þar til
[#211](https://github.com/knowvah/dot-engine/issues/211), og fdp `2717`
þar til [#303](https://github.com/knowvah/dot-engine/issues/303)
yfirfærði `mapc` úr 16.1.2 (sjá [yfirfærslur í 16.1.2](#pending-16-1-2-ports)): yfirfærslan
gefur nú meirihlutauppsetningu innbyggða forritsins. Í graphviz 16.1.2 var úttak innbyggða forritsins sjálfs fyrir
`2717` breytilegt milli tveggja uppsetninga (meirihlutinn í 13 til 18 af 20 útdráttum, eftir
sniði); 16.1.3 gefur aðeins meirihlutauppsetninguna og `2717` stenst í hverri
yfirferð. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` og
`2769_2` voru einn ákvarðandi galli
([#224](https://github.com/knowvah/dot-engine/issues/224)) og standast í hverri yfirferð
síðan hann var lagaður: tveir klasar, eða klasi og hnútur, með sama nafn deila
afleiddum hnút í `deriveGraph` innbyggða forritsins, og yfirfærslan bjó til tvo. Ef leggur fer úr
fyrri tveggja systkinaklasa með sama nafn hrynur innbyggða forritið með segfault
(`agedge` á hnút annars grafs); yfirfærslan teiknar grafið og hunsar þann
legg meðan hún staðsetur hnúta klasans. Eitt var sérstaklega samþykktur afgangur fyrir einstakt auðkenni: libm-`pow`-rek
hýsilsins í sfdp `241_0` (endurgreint í T28; inndælingarlína þess er
`drift-exonerated` frá `12dddc48`). Það er undir 0.01 pt frá
[#450](https://github.com/knowvah/dot-engine/issues/450) og samþykki þess
er fellt úr gildi. NaN-útlit sfdp `2556` var annar
afgangur; það er jafnt innbyggðu útgáfunni frá
[#208](https://github.com/knowvah/dot-engine/issues/208) og samþykki þess er
fellt úr gildi ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` stenst síðan
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (sjá málsgreinina um
fdp undir A9). fdp `2471` og sfdp `2371` héldu áður
staðsetningum jaðarmerkimiða (`lp`) sem voru ólíkar eftir innsprautun, þ.e.
xlabel-staðsetjarinn valdi annan frambjóðanda. `2471` leystist þegar `dotneato_closest`
í portinu fór að rúna eins og samrunninn de Casteljau-reikningur og DIST2 clang: akkeri
jaðarmerkimiða viku um 1–2 ULP, sem sneri ströngu innihaldsprófi staðsetjarans. `2371`
leystist þegar R-tré portsins fór að afrita rétthyrninga sem gildi, eins og C gerir.
Innbyggða fdp-útlitið fyrir `2471` er breytilegt milli keyrslna, svo röð þess skráir
eina keyrslu. (sfdp `42` er A1-rek, sjá
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Flokkssamþykktin hér á eftir festir í sessi hópinn sem er sýknaður; lifandi talningar í
mælaborðum hverrar vélar
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Hvar rek sfdp-lausnarans byrjar (hluti 10, T2).** Tækjabúin innfædd útgáfa af sfdp, rakin á móti portinu á litlum id-um, víkur fyrst í síðasta bita `pow(dist, 1-p)` í fráhrindikraftinum (`lib/sfdpgen/spring_electrical.c:625,617`; portið `spring-electrical.ts:260`). Í `flatedge` gefur `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` `...8811p+2` í innfædda og `...8812p+2` í portinu; `graphs-p` og `1767` byrja eins. Aðlögunarkæling magnar bitann: hann nær `x[0]` í ítrun 5, `max|dx|` er 2.4e-9 í ítrun 100 og 3.9e-5 í 200, og skrefið snýst í ítrun 244. Tvær stýrðar keyrslur staðfesta þetta. Með bitum innfædda nákvæmlega í þessum 8 köllum er 62090 lína rakning `flatedge` eins, og með raunverulegu `pow` macOS á bak við Node-API viðbót hafa 288 af 292 id-um sem stóðust ekki bita-eins rakningar (hin 4, öll `overlap=false`, eru aðeins ólík við `xfinal`). Röð aðgerða og samruni í lausnaranum, margþrepa hlutanum, quadtree og gisnum kóða voru útilokuð. Þetta er libm gestgjafans, samþykkt undir A1 (sjá `pow`-liðinn í lista yfir þekktar eyður hér á eftir); `src/` breyttist ekki, svo tölurnar haldast 632 af 929. Tilraunin sem aðeins keyrði á macOS náði um 923 af 929; hún mælir `pow` véfréttarinnar og er ekki eitthvað sem bókasafnið getur gert á hverjum gestgjafa. `Math.pow` í fráhrindikraftinum stenst 153 af þessum 292 en lætur 6 id sem standast í dag versna, svo hún var ekki tekin í notkun. Sfdp-röð töflunnar er jöfn röðinni í [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 frábrugðin plús 291 samþykkt gefa 294 hjá graphviz 16.1.3, og eitt id (`linux.x86-neatosplines_neato1`) er þar skráð sem óákvarðandi hjá véfréttinni.

**Flokkssamþykki A1-rek (ítrekandi vélar, reiknuð aðild).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
geymir eina **flokks**færslu `"A1-drift"` fyrir hverja ítrekandi vél (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — aðgreinda frá
færslunum fyrir einstök auðkenni sem ferlarnir `circo`/`twopi`/`osage` hér að ofan nota (D2,
`plans/iterative-parity-campaign/decisions.md`). Ólíkt færslu fyrir einstakt auðkenni er
aðild að flokki aldrei talin upp í höndunum í skránni: `parity-report.ts`
reiknar hana við skýrslugerð út frá viðeigandi `attribution-<engine>.json`
(innsprautunarrekjuverkfæri T1, `test/corpus/attribute-divergence.ts`)
— hvert fráviksauðkenni þar sem `ND_pos` innbyggðu vélarinnar fyrir leiðingu var sprautað inn í
yfirfærsluna og borið saman á ný og samræmist við ±0.5 fær `verdict: 'drift-exonerated'` í
þeirri skrá, sem þýðir að ítrekandi lausnarar vélanna tveggja runnu saman í
tölulega ólíkar en hvor um sig innbyrðis samkvæmar uppsetningar (munur á uppsöfnun
kommutalna samkvæmt einkennalýsingu A1 hér að ofan, ekki galli í leiðingu
eða úttaki yfirfærslunnar). Gögn fyrir einstök auðkenni — lögun fötu, munur á grunni og eftir innsprautun
í fjölda, greining á samræmdri færslu/speglun — er að finna í
rekjuskránni sjálfri, ekki tvítekin í þessu skjali eða skránni (D2). Auðkenni
sem síðar fer að standast án fyrirvara, eða þar sem ný rakning breytir dómi,
dettur sjálfkrafa úr flokknum við næstu endurgerð skýrslu — engin úrelt
breyting á samþykki nauðsynleg og engin bilun í varnarprófun. Vélar þar sem
`attribution-<engine>.json` hefur ekki enn verið búin til birta flokkinn sem
„attribution pending“ með engum meðlimum, eins og ekkert samþykki væri til
— flokksfærslan má koma á undan gögnum sínum (sjá
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Textamæling (leturmælikvarðar) → textadrifin uppsetning — LOKAÐ <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Staða (2026-07-01): lokað.** Ekkert auðkenni í safninu er lengur samþykkt undir þessum flokki;
kaflinn er varðveittur sem söguleg skjölun á
verkuninni og á innsprautanlega `TextMeasurer`-tengipunktinum sem gerði hana óvirka.
Röð lagfæringa á textamælingu (umskiptin yfir í `EstimateTextMeasurer`,
leturmeðvitaðir lóðréttir mælikvarðar, lagfæringin á UTF-8-bætum utan ASCII) leystu nánast
hvert textadrifið uppsetningarfrávik sem áður átti heima hér. **`proc3d`** —
fyrrum helsta A2-dæmið — er fullkomlega **`conformant`** í öllum þremur
möppum safnsins (`graphs-`/`share-`/`windows-proc3d`): samsvarandi umlykjandi kassi, engir
mismunir í ferilgögnum, engir mismunir í textafestingum.

**Síðustu meðlimirnir hættu (2026-07-01).** **`NaN`-fjölskyldan**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) var höfð hér löngu eftir að
hnútarúmfræði hennar passaði þegar nákvæmlega við C (76/76 viðmiðunarpunktar). Raunverulegur
afgangur hennar — 8 endapunktar beinna leggja á fjórum gagnstæðum tveggja-hringja pörum
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) færðir um 6–14 pt — var greindur að nýju og reyndist
**alls ekki áhrif leturmælikvarða**, heldur tveir gallar í yfirfærslunni í fjöllegga-leiðingu dot
(verkefni `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Akreinaröð gagnstæðra para.** Yfirfærslan endurraðaði hverjum hópi samsíða leggja
   eftir upphaflegu sköpunarröðinni áður en hún úthlutaði Multisep-akreinahliðrunum; C
   úthlutar akreinum í safnaðri röð edgecmp (MAINGRAPH-framvísandi fulltrúi
   fyrst, AUXGRAPH-umsnúinn meðlimur annar — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Tveggja-hringur þar sem umsnúni meðlimurinn var
   lýstur yfir fyrst teiknaði hvorn legg á 18 pt gangi hins.
2. **Fölsk flatsvæðisnánd á samruna leggjum milli þrepa.** `markAdjacent`
   merkti færslur í `ND_other` án varnarinnar hjá C um sama þrep
   (`flat.c:272-276`), sem lét skammhlaup `groupSize` fyrir flatnándina
   gleypa hópaskil portcmp.

Með báðum lagfærðum af trúnaði er fjölskyldan **`conformant`** í öllum þremur
möppum (eftir frumefnum: hnútar 0, leggir 0 ólíkir), og sama verkun
lokaði `42`, `clust2`, `ngk10_4` (structural-match → conformant) og færði
`b124` úr diverged í structural-match — allt á tveggja-hringjum/samsíða pörum.

**Báðar hliðar könnunarinnar keyra sama matskerfið — mælingin er gerð óvirk.**
Innbyggða `dot`-véfréttin keyrir undir ósýnilegu (headless) `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) sem tengir aðeins
íbæturnar `core` og `dot_layout` — engin textauppsetningaríbót `gd`/`pango`/`quartz`.
Þegar það hólf er tómt hverfur graphviz aftur í innbyggða
`estimate_textspan_size`. `EstimateTextMeasurer` í TypeScript-yfirfærslunni
(`src/common/textmeasure.ts`) er trú yfirfærsla sömu rútínu og er
sjálfgefið í Node, leyst af `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Báðar hliðar hvers jöfnuðarsamanburðar
mæla því texta með nákvæmlega sama matskerfinu** — raunveruleg
FreeType-/pango-stafabreidd kemur aldrei inn í samanburðinn. Þess vegna bendir afturför í
dómi hér á uppsetningarkóða, ekki á letur, og þess vegna lokaði lagfæring á göllum
matskerfisins sjálfs (talning UTF-8-bæta, leturmeðvitund lóðréttra mælikvarða) mestum
hluta þessa flokks fyrir fullt og allt í stað þess að þrengja aðeins bil í leturmælikvörðum.

**Innsprautanlegi `TextMeasurer`-tengipunkturinn.** Þessi hlutleysing er aðeins möguleg
vegna þess að textamæling er viljandi tengipunktur, ekki fastvírað inn í hvora
vélina. `TextMeasurer` er viðmót með einni aðferð (`measure(text, font, size,
flags) → {w, h, …}`) sem er sprautað inn sem ósjálfstæði í hvern stað sem stærðarákvarðar texta —
`polyInit`, `recordInit`, `initEdgeLabels` og `makeNodeLabel` taka hvert um sig
mælinn sem færibreytu; ekkert mælir texta í gegnum altæka breytu. Hann er
festur fyrir próf/CI með `setTextMeasurer(...)` eða `GV_TEXT_MEASURER=estimate`.
Tengipunkturinn gerir líka kleift að *sanna* að afgangur sé eingöngu mæling: mata yfirfærsluna á
nákvæmri breidd sem C mældi (sótt úr véfréttinni) og athuga hvort uppsetningin
endurskapar þá C nákvæmlega. Sú tilraun er það sem upphaflega réttlætti
A2-dóminn fyrir `proc3d` (sjá söguviðaukann hér á eftir) — aðferðin
er enn í gildi. Andhverfa hennar lokaði flokknum: þar sem mæling var
sannanlega hlutlaus á báðum hliðum könnunarinnar gat `NaN`-leggjaafgangurinn ekki
verið áhrif leturmælikvarða, sem knúði fram endurgreininguna sem fann
leiðingargallana tvo hér að ofan.

::: details Söguleg greining (leyst af hólmi 2026-06-30) — varðveitt til skráningar
Efnið hér á eftir lýsir eldra ástandi þessa flokks, áður en
umskiptin yfir í `EstimateTextMeasurer`, leturmeðvitaðir lóðréttir mælikvarðar og
lagfæringin á UTF-8-bætum utan ASCII lokuðu mestum hluta hans. Það lýsir ekki lengur núverandi
hegðun — er aðeins geymt svo rökin sem leiddu okkur hingað glatist ekki. Einkum:
(1) „innbyggðu C“-breiddartölurnar í mælingatöflunni hér á eftir eru
**FreeType**-gildi úr raunverulegri leturteikningarleið; jöfnuðarkönnunin
reynir þá leið aldrei — báðar hliðar keyra `estimate_textspan_size` (sjá
að ofan) — svo taflan endurspeglar ekki hvernig jöfnuður er mældur núna; (2)
yfirlagsmyndirnar og golden-/okkar-teikningarnar hér á eftir sýna **utansafns**
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt) sem er ekki hluti af
jöfnuðarkönnuninni; `proc3d`-afbrigði safnsins eru nú samræmd án
nokkurs mismunar, svo ekkert yfirlag er til að sýna fyrir þau; (3) frásögnin um
hnútastöðu x í `NaN`/`ratio=compress` hér á eftir er úrelt — núverandi mæling sýnir að allir 76 hnútapunktar
passa nákvæmlega, svo keðjan breiddarvilla → hnútafærsla sem hún lýsir
gildir ekki lengur fyrir `NaN`.

**`NaN` undir `ratio=compress` (söguleg).**
`NaN.gv`-fjölskyldan (`orientation=landscape; ratio=compress; size="16,10"`) var
A2-tilvik þar sem dómurinn á þeim tíma lenti á *diverged* fremur en
*structural-match*. Þjöppunarferill x-netsímplex var trúr — allt inntak
skorða passaði við C (gildi breiddarskorðu, minlens fyrir `containNodes`,
fjöldi hjálparleggja 471/wt 1612, `lrBalance` og allar þreparaðir eins)
*nema* hálfbreidd 9 hnúta, sem mælirinn skilaði 0.5–1.03 pt
breiðari en C. Pökkun `ratio=compress` með vægi 1000 gerði venjulega slaka
skorður um aðskilnað frá vinstri til hægri **bindandi**, þannig að sú undirdíla
breiddarvilla — ósýnileg án compress — kom fram sem −3..−5 pt innri
x-færsla. Sú færsla velti beinu splínunni `Target<->TThread` 0.55 pt
yfir vegg hnútakassa, svo leiðarinn beygði hana í aukabút úr Bézier (7
punktar á móti 4 hjá C) — *byggingarlegur* munur, þar með *diverged*. Að þvinga
breiddirnar 9 í gildi C endurskapaði C nákvæmlega (hnútar x 53/76→0/76 frá; splína 7→4 punktar),
sem staðfesti að afgangurinn var 100% leturmælikvarðar ofar í ferlinu, ekki þjöppunar- eða
splínukóðinn, **fyrir það fyrrverandi frávik**. Öll gögn (með sjónrænum
golden-á-móti-okkar samanburði hlið við hlið + yfirlagi á muninum 4 á móti 7 punktum í splínu):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (textagrein:
`…/nan-compress-xcoord.md`).

**Dæmi um mælingu á leturmælikvörðum (söguleg — FreeType á móti mati).**
Innbyggt Graphviz, þegar það er keyrt með raunverulegri textauppsetningaríbót (ekki ósýnilegu
véfréttinni sem jöfnuðarkönnunin notar), mælir texta með FreeType-/libgd-stafabreidd.
`EstimateTextMeasurer` í yfirfærslunni endurskapar ekki stafarasterara. Fyrir flesta strengi
eru þau alveg sammála; fyrir suma munar broti úr punkti. Mælt
dæmi — Times-Roman 14 pt, strengurinn
`"/home/ek/work/src/lefty/lefty.c"` (31 stafur):

| | breidd |
|---|---|
| innbyggt C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (mat) | 176.75 pt |
| munur | **+0.75 pt (+0.43%)** |

Hin textalína sama hnúts, `"93736-32246"`, mældist **eins**
(96.00 pt í báðum) — villan er háð strengnum og safnast upp á staf, ekki
einn jafn kvörðunarstuðull. Þetta bil á milli FreeType og matsins er raunverulegt en er
**ekki** það sem jöfnuðarkönnunin mælir (báðar hliðar keyra `estimate`); það myndi
aðeins skipta máli ef úttak @knowvah/dot-engine væri borið saman við C-teikningu með raunverulegu letri
utan þessarar könnunar.

**Afleidd áhrif á fyrrum `proc3d`-frávik (söguleg).** Breidd
texta ræður stærð hnúts, sem ræður uppsetningu:

1. Breiðari texti → örlítið breiðari hnútakassi (fyrir *sporöskju*-hnút er breidd
   að auki margfölduð með √2, svo +0.75 pt af texta → +0.53 pt af hálfbreidd).
2. Hálfbreidd hnúta ákvarðar skorður um aðskilnað frá vinstri til hægri í
   x-hnita-netsímplex; þær skorður eru `ROUND()`-aðar í
   heiltölur, svo undirdílabreyting á breidd getur velt skorðu úr *N* í
   *N+1*.
3. Netsímplexinn velur þá aðra — en jafn bestu — heiltölu-x-úthlutun og færir
   sumar x-stöður hnúta um 1–2 einingar.

Fyrir `proc3d.gv` utan safns (`graphs/directed/proc3d.gv`, ~2620 pt, ekki
meðlimur í jöfnuðarkönnun) gaf það **≤ 3.55 pt** mun á x-útbreiðslu
(**0.13%**), lagt yfir hér á eftir — **grænt = innbyggt C `dot` (golden), rautt =
@knowvah/dot-engine (okkar)**:

![Yfirlag proc3d, golden á móti okkar: grænt = C, rautt = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Þegar rennt var nær birtist jaðarinn nánast alfarið á löngu
skráarslóðasporöskjutextunum:

![Yfirlag proc3d, rennt að breiðu slóðasporöskjunum: grænt = C, rautt = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — innbyggt `dot` | Okkar — @knowvah/dot-engine |
|---|---|
| ![proc3d teiknað af C-útgáfu Graphviz](/img/proc3d-golden.svg) | ![proc3d teiknað af @knowvah/dot-engine](/img/proc3d-ours.svg) |

Sjálfstæða greinargerðin (rót, tölur fyrir hvern mælikvarða, skipun til að endurskapa)
er á sinni eigin síðu:
[**proc3d — hið kanóníska A2-frávik í leturmælikvörðum (söguleg)**](/is/divergences-proc3d-a2).
Sú síða lýsir leystu fráviki á inntaki utan safns; núverandi
`proc3d`-afbrigði safnsins eru samræmd.

**Hvers vegna þetta var samþykkt á sínum tíma.** Að passa bæti FreeType fyrir bæti við stafabreidd
á hvert letur og streng hefði krafist þess að endurskapa mælitöflur þess,
vísbendingar (hinting) og námundun — stórt, brothætt og samt ekki
tryggt nákvæmt. Textamælirinn er sameiginlegur grunnþáttur: hver texti í
safninu fer í gegnum hann, svo lagfæring sem beindist að einum streng gat valdið afturför í
öðrum fyrir ósýnilegan ávinning.
:::

### A3. Jafnteflisúrlausn með `hypot` í splínuleiðingu (`dot`) — LOKAÐ {#a3-hypot-tie-break-in-spline-routing-dot}

**Staða (2026-10-12): lokað.** Ekkert auðkenni í safninu er lengur samþykkt undir
þessum flokki; kaflinn er varðveittur sem söguleg skjölun á verkuninni. Fyrri
meðlimir (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) eru allir **`conformant`** í nýju yfirferðinni
(`test/corpus/parity-probe.json`).

**Verkunin og það sem lokaði henni.** Splínuaðlagarinn (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) klýfur aðlagaðan Bézier við innri
leiðarpunktinn með mesta frávikið. Á rúmfræðilega samhverfri rás eru frávik
frambjóðendanna ólík um ~1 ULP, svo sigurvegarinn ræðst af reikningi í síðasta
bita. Yfirfærslunni hafði verið eignuð óhjákvæmileg gjá („Apple `hypot` passar við
ekkert flytjanlegt `hypot`“) og hún bætt upp með umburðarlyndri, færslujafnstæðri
jafnteflisúrlausn. Þeirri eignun var hrakin: jafnteflið ræðst af *nákvæmum*
reikningi C, sem er endurskapanlegur. Commit-ið `cdf597bc` (`fix(pathplan): split
splines at C's max-deviation point bit for bit`) yfirfærði hann: libm-`hypot` fyrir
fjarlægðina (`route.c:448`), stranga `>`-samanburðinn í C (`route.c:139`) og
`fp-contract`-sameiningu clang á Bézier-útreikningnum (`route.c:137-138`),
ákvörðunum í `mkspline` (`route.c:181-183`), `dot` (459), `normv` (413), `B01` (488)
og `B23` (494). Umburðarlynda jafnteflisúrlausnin er farin; hnúturinn í `241_0` er
festur í leiðingaramma C, því C er ekki færslujafnstæð við slík jafntefli. Þetta
lokaði `2368`, `2371`, `2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` og
`graphs-decorate`. Í graphviz 16.1.1 vék `2368` aftur frá af óskyldri ástæðu, breytingu upprunalega forritsins á `flat_reorder` ([#158](#pending-16-1-1-ports)); það er aftur conformant núna þegar breytingin hefur verið yfirfærð.

`241_1` var ekki `hypot`-jafntefli: það var lokað með `87347711` (`fix(dot): match
port-less edge endpoints in flat-adjacent aux layout`). C flokkar alla aðliggjandi
lárétta leggi sem deila aðalleggi í eitt kall á `make_flat_adj_edges` og prófar
hafnir yfir allan hópinn, svo systkini án hafnar við legg með höfn er leitt í
gegnum hjálparrafið. Yfirfærslan skipti hópnum eftir því hvort hafnir væru til
staðar og leiddi systkinið í gegnum `makeSimpleFlat`, þar sem klippingin lendir á
öðrum `bezier_clip`-punkti (54.28 á móti 54.46 í innbyggðu).

Báðar lagfæringarnar voru staðfestar með nýjum yfirferðum yfir safnið án afturfara
(færslur í dagbók „T5 land“ og „T6 land“,
`plans/plantuml-tracker-2/decision-journal.md`).

**Sönnunargögn fyrir lagfæringu (söguleg).** `2368` var viðmiðunarmeðlimurinn.
Bogi hans `376->76` klofnaði í átt að andstæðu horni miðað við C; grafið og C- og
yfirfærsluferlar þess boga fyrir lagfæringu eru varðveitt til skráningar.

::: details Graf-skilgreining (`2368.dot`)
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


### A4. Véfrétt í viðurkenndu biluðu ástandi (init_rank-/pathplan-fjölskyldan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Frá og með graphviz 16.1.2 skrifar véfréttin ekkert fyrir þessa fjölskyldu.** `dot`
> sleppir nú teiknun þegar umbrotið tilkynnir villu, svo `1939`, `2470`, `2471` og
> `2796` eru villur í véfrétt í könnuninni, ekki conformant- eða
> diverged-raðir; `1435` er óbreytt. Yfirfærslan teiknar þau
> enn eins og lýst er hér á eftir. Sjá [teiknunarsleppa í
> 16.1.2](#render-skip-16-1-2). Textinn hér á eftir lýsir ástandinu fram að graphviz 16.1.1.
>
> **`graphs-structs` er ekki lengur meðlimur.** Námundunarskekkja setti endapunkt
> leggs þess að record-tengi utan leiðingarmarghyrningsins. Bætta véfréttin
> tekur við þeim punkti frá graphviz!5265 ([U12](#u12)): hún leiðir legginn og
> yfirfærslan er jöfn henni frá [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` og `2825` eru ekki lengur meðlimir.** Hvort um sig hefur hnút í klasa og
> í þrepamengi sem lýst er yfir á eftir honum, sem braut þrep klasans.
> graphviz!5195 lagaði þá orsök ([U2](#u2)). Bætta véfréttin hefur lagfæringuna og
> yfirfærslan fylgir henni frá [#376](https://github.com/knowvah/dot-engine/issues/376): bæði
> gröfin reikna uppsetninguna án villu og yfirfærslan er jöfn innbyggða forritinu. Það sem sagt er
> um þau hér að neðan er staðan fyrir þá lagfæringu.

**Fyrir áhrifum (graphviz 16.1 yfirferð):** `1435` (structural-match, maxΔ 0.39 á
einum stýripunkti splínu; var 503 gegn 15.x véfréttinni — lækkunin var ekki rakin
með helmingunarleit) og `1581` (diverged: fjöldi barna á efsta stigi 39 á móti 22,
maxΔ 0). Meðlimir
fjölskyldunnar `1939` og `2825` eru **conformant** og bera enga færslu, og `2470`
og `graphs-structs` bættust í þann hóp 2026-07-11 (bæði urðu samræmd
eftir að lagfæringarnar á ortho-aðliggjandi yfirfalli/chancmpid, fmadd `polylineMidpoint` og
námundun jafnteflis að jöfnu (half-even) lentu — yfirfærslan endurskapar nú
úttak véfréttarinnar við endurheimt upp á punkt, þar með taldir sömu töpuðu leggir);
samþykktarfærslur þeirra eru dregnar til baka. **`2796` og `2471` bættust í hópinn
með graphviz 16.1** (bæði `conformant` í nýju yfirferðinni, samþykktarfærslur
dregnar til baka): yfirfærslan og 16.1-véfréttin eru nú sammála um úttak
`init_rank`-endurheimtar, þar með talda töpuðu leggi. Orsökin var ekki einangruð
með helmingunarleit (16.1-dotgen-yfirfærslan `3cfbf55c` og lagfæringin á notkun
töpuðu leggjanna `5b6b9bfc` eru tilgátur); lýsingin á `init_rank` hér á eftir er
varðveitt sem verkun flokksins og auðkennin tvö eru fest sem conformant með
jöfnuðaryfirferðinni.

`1581` og `2825` voru hrunendurheimtartilvik (verkefnið fix-element-count-bucket):
fuzzer-/úrkynjað inntak þar sem prófanir upprunans fullyrða **aðeins**
að dot hrynji ekki (`test_1581`: ekkert ASan-brot; `test_2825`: ekkert
hrun þegar `rebuild_vlists` skilar -1). C rekst á innri `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`) og endurheimtin
fleygir uppsetningarefni; yfirfærslan kemst að **sömu ákvörðunum um eyðingu
röðunarsetta** (jöfnuður viðvarana staðfestur: sömu hnúta-/grafheiti í
viðvörunum „already in a rankset“ frá `mark_clusters`, cluster.c:317-320).

`2825` er nú fullkomlega lokað. Verkefnið fix-2825-rebuild-vlists (eftir 1581)
lokaði fyrst bilinu um eitt lag: yfirfærslan nær nákvæmlega innra villuástandi C
— stderr bæta-eins þar með talin röð skilaboða
(`Error: rebuild_vlists: lead is null for rank 1` og svo framhaldið án forskeytis
`agerr(AGPREV, ...)` `concentrate=true may not work
correctly.`) — þar sem `dotLayoutPipeline` miðlar bilun
`dot_position` rétt áfram til að sleppa `dot_splines`/`dotneato_postprocess`,
í samræmi við `dotLayout` í C (`if (r != 0) return r;` eftir `dot_position`,
dotinit.c:322-325). Framhald (hluti 2) lokaði síðan afganginum af bilinu í
teikningarlaginu: `emit_node` í C hliðar hvern hnút á `node_in_box(n,
job->clip)` (emit.c:1806-1809), og á þessari hætti-slóð er `job->clip`
úrkynjað vegna þess að `GD_bb` var aldrei sett af `set_aspect` (innan
sleppta halans á `dot_position`) — svo C gefur út *engan* hnút, aðeins (einnig
úrkynjaða) klasaramma. Yfirfærslan yfirfærði sama `node_in_box`-hlið
(`src/gvc/device.ts:renderNode`, með `job.bb`/`job.pad` sem
jafngildi `job->clip` fyrir eina síðu) og hætti að endurreikna
sennilegan umlykjandi kassa út frá lifandi hnútastöðum þegar `g.info.bb` er ósett
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` orðrétt, sem speglar
`gvc->bb = GD_bb(g)` í `init_gvc`, emit.c:3272) — hver uppsetningarvél
setur `g.info.bb` sjálf áður en `render()` keyrir á hverri slóð sem hættir ekki,
svo þetta er bæta-eins á heilbrigðum grafum og breytir aðeins úttaki
á þessari hætti-slóð. `2825` er nú `conformant` (úttak með 4 frumefnum,
bæta-eins og véfréttin). Sjá
`.agent-notes/2825-rebuild-vlists-abort.md` fyrir fullan verkunarferil
beggja hluta. `1581` nær aldrei ósamkvæmu ástandi (*annar*
galli í klasagluggum upprunans, ekki `rebuild_vlists`), svo það
setti upp eftirlifandi graf sitt í heild; það bil lokaðist með
[#376](https://github.com/knowvah/dot-engine/issues/376). Úttak véfréttarinnar
fyrir `1581` var rusl úr endurheimt án merkingar sem upprunaverkefnið skilgreinir. Gögn:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Í
öllum þessum inntökum er það **C-véfréttin** sem er biluð, samkvæmt
frásögn graphviz sjálfs: `2471`, `1939` og `1435` eru
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
í upprunanum (villur
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), sbr.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); eina
lagfæringartilraunin, [drög MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
eru enn ósamþykkt drög (síðast breytt 2026-03-20). `graphs-structs` var
hinn forni flokkur taps á hafnarleggjum í leiðingu record-hnúta (#102/#242/#274/#1323) sem stöðug
útgáfa graphviz 15.0.0 teiknar rétt — afturför í véfrétt úr þróunarsmíð, lagfærð með
graphviz!5265 ([U12](#u12)).

**Hvað C gerir.** Í `init_rank`-meðlimunum (`2796`, `2471`, `1939`)
lokar hjálparnet innbyggðs dot fyrir x-hnit stefndum hring í gegnum
skorðuleggi klasaveggja; [`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
þess getur ekki skannað alla hnúta, prentar `Error: trouble in init_rank`, og
uppsetningin heldur áfram frá því endurheimtarástandi — í `2471`/`2796` endar hún í
rusli úr `Pshortestpath`-þríhyrningun og týndum leggjum. Í `1435` og
`graphs-structs` er biluð áfanginn pathplan sjálft (blindgötur í þríhyrningun með
eyrnaklippingu; týndur record-hafnarleggur).

**Inntök staðfest, síðan gerð trú (þetta er burðarhlutinn).**
Verkefnið `verify-oracle-bug-family`
([lýsing](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
sótti skorðunetið sem báðar hliðar mata netsímplex á, línu fyrir línu,
fyrir hvern meðlim fjölskyldunnar — og komst að því að „hrein“ hegðun yfirfærslunnar fyrr á
þessari fjölskyldu kom frá **fjórum raunverulegum göllum í yfirfærslunni**, öllum lagfærðum:

1. `flatEdges` sleppti kalli C á
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333),
   sem skildi eftir úrelta þreparglugga klasa eftir innsetningu vnode fyrir flata merkimiða
   (þetta eitt lét yfirfærsluna tapa **9** leggjum í `2471` þar sem C
   tapar 6).
2. Refsingin fyrir leggi í sama `group` virkjaðist á lykkjuleggjum í stað
   endapunkta í sama ekki-tóma hópi
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` notaði `_WIN32`-gildi C, 100; viðmiðunarkerfi véfréttarinnar notar 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Blindgata í þríhyrningun stöðvaði `Pshortestpath` í stað þess að C
   varar við og heldur áfram + varaleið með beinni línu
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Eftir lagfæringar eru NS-skorðuúttök fjölskyldunnar **línu-eins** og hjá C
(253 rank2-köll í `2471`; öll köll í `1939`/`1435`/`graphs-structs`),
og yfirfærslan fylgir C í gegnum viðurkennda bilaða endurheimt: sömu
töpuðu leggir (`3->16` í 2796; sömu 6 í 2471), sömu frumefnatré.
`1939` varð fullkomlega samræmt. Afgangsmunur í tölum (og ólíkt pathplan-rusl
í 1435) er hegðun *innan* endurheimtarástandsins, sem
stefna verkefnisins eltir viljandi ekki.

**`2723` (segfault; fest, ekki elt).** Innbyggt `dot` fær segfault (útgangskóði 139)
á `tests/2723.dot` (óstefnt, `rank=same`-hópar, leggir með merkimiða), svo C hefur
ekkert úttak til að passa við. Villa [#2723](https://gitlab.com/graphviz/graphviz/-/issues/2723)
í upprunanum er opin og
`tests/test_regression.py:test_2723` er `xfail`. Yfirfærslan kastar
`InternalError` (`INTERNAL_ERROR`, með `TypeError` sem orsök frá
`src/layout/dot/flat.ts:flatLabelYpos`, þar sem `rank[r-1]` er óskilgreint). Án
réttrar véfréttar stendur hreinskilin bilun og yfirfærslunni er ekki breytt;
`src/layout/dot/flat-2723.test.ts` festir hana. Uppfærðu þá prófun ef upprunaverkefnið lagar
villuna.

**Athugasemd um stefnu.** Fyrri afstaða A4 („yfirfærslan uppfyllir væntingar
villunnar; ekki endurskapa“) byggðist á þeirri trú að óhringlaga
hjálparnet yfirfærslunnar kæmi frá meinlausu staðbundnu afbrigði. Svo var ekki — það kom
frá galla (1), sem sannanlega villti um fyrir `2471`. Trúnaður við C-frumkóðann
vann: yfirfærslan endurskapar nú viðurkenndar bilaðar niðurstöður C úr
staðfest-eins inntökum, og sérhverja færslu hér ætti að **mæla að nýju
þegar upprunaverkefnið lagar samsvarandi villu** (úttak véfréttarinnar
breytist; búast má við að þessi auðkenni lýsist upp sem afturfarir við þá uppfærslu — það
er af ásettu ráði, ekki fúi).

**Gögn.** Samanburðarsíður fyrir hvert auðkenni (teikningar hlið við hlið + sönnunarskrár):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(grunnlína fyrir lagfæringu varðveitt á
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Greiningarskrár: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ógild inntaksbæti (framsetning kóðunar) {#a5-invalid-input-bytes-encoding-representation}

**Fyrir áhrifum:** ekkert í könnuninni frá #207. `1367` var eina færslan
(diverged, maxΔ 0, einn byggingarlegur munur); það er **conformant** nú og
samþykki þess er fellt úr gildi. Það sem er áfram undir A5 er eigin takmörkun strengja-API-sins og
málsgreinarnar tvær hér undir henni.

**Hvað var ólíkt.** `1367` inniheldur nakið UTF-8-eftirfylgdarbæti (`0x80`) inni í
hnútanafni. C meðhöndlar nakin eftirfylgdarbæti 0x80–0xBF sem „gilda
stafi sem standa fyrir sig sjálfa“ (`lib/common/utils.c:htmlEntityUTF8`, engin viðvörun),
og `<title>`-texti hnútanafns sleppir stafasettsumbreytingu alfarið (bæti úr `agnameof`
renna beint í `gvputs_xml`). SVG véfréttarinnar inniheldur því
hrábætið og er **ekki gilt UTF-8** þrátt fyrir yfirlýsta kóðun. Prófunarumgjörð
safnsins afkóðaði áður slíka skrá sem Latin-1 (`0x80 → U+0080`), svo
yfirfærslan skrifaði vel myndað UTF-8 (`\xc2\x80`).

**Hvernig því var lokað.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
gefur yfirfærslunni bætalíkan C. `parse` tekur bæti skrárinnar sem
`Uint8Array`; bæti sem er ekki hluti af neinni rétt myndaðri UTF-8-runu er borið
sem eitt óparað lágt staðgengilstákn (U+DC00 + bætið), mælt sem eitt bæti og
skrifað aftur sem það bæti með `encodeBytes`. Vinnslurnar í safninu lesa og
skrifa nú bæti, svo sama breyting lokaði afganginum af fjölskyldunni: `1472`
(breidd merkja, bætafjöldi xdot-`T`, báðar Latin-1-varaviðvaranirnar; bæta-
jafnt innbyggða forritinu á `-Tdot` og `-Txdot`), `plain`-línum `graphs-b56` á
sjö vélum og `json`-línum `share-Latin1` og `windows-Latin1`.

**Það sem strengur getur enn ekki.** `renderSvg`, `tryRenderSvg` og
`renderSvgAsync` taka streng, og það gerir `parse(string)` líka. Strengur getur
ekki sagt „bætið `0x80`“: U+0080 er gilda tveggja bæta runan
`C2 80` og það er það sem yfirfærslan mælir og skrifar fyrir það. Kallandi sem
þarf niðurstöðu innbyggða forritsins fyrir skrá sem er ekki gilt UTF-8 gefur `parse`
bætin. Þetta er samningur API-sins, ekki frávik á neinni línu safnsins. Hin
afgangstilvikin eru talin upp í ADR-0005: rétt mynduð fjölbæta
runa í bætainntaki með `charset=latin1` (C umbreytir henni bæti fyrir bæti, yfirfærslan
heldur stafnum) og HTML-leg merki sem innihalda ógild bæti.

**HTML-`SIDES`-viðvaranir sýna bæti sem staf.** `sidesfn`
(`lib/common/htmllex.c`) varar einu sinni við hverju bæti gildisins sem er ekki
`l`, `t`, `r` eða `b`. Það prentar bætið með `%c` og gildi þess sem undirritaðs `char`
með `%d`. Fyrir staf sem er ekki ASCII (`é` er `0xC3 0xA9`) skrifar innbyggða forritið
tvö stök bæti, svo stderr þess er heldur ekki gilt UTF-8. Yfirfærslan prentar
sömu tvær viðvaranirnar með sömu tölum (`-61`, `-87`). Af því að viðvaranir hennar
eru JS-strengir sýnir hún hvert bæti sem stafinn með þann Latin-1-kóðapunkt
(`Ã`, `©`). #207 lét þetta vera eins og það var (utan umfangs þess).

**Sumar tölulegar stafatilvísanir í merkjum halda staf sínum.**
`htmlEntityUTF8` (`lib/common/utils.c`) skrifar sjálft gildi tilvísunar sem eitt til
þrjú bæti. Fyrir `&#127;`, `&#2047;`, staðgengil (`&#55296;` til
`&#57343;`) og hvert gildi yfir `0xFFFF` (`&#128512;` gefur `FF 98 80`)
eru þau bæti ekki gilt UTF-8 og innbyggða forritið skrifar þau eins og þau eru.
Yfirfærslan skrifar stafinn sem tilvísunin nefnir (U+FFFD fyrir staðgengil).
Breidd texta er metin fyrir hvert bæti, svo breidd merkisins getur líka verið önnur.
HTML-merki verða ekki fyrir áhrifum: expat afkóðar tilvísanir þeirra í gilt UTF-8.
Bætalíkanið gæti nú haldið bætum innbyggða forritsins, en að skrifa þau myndi breyta
úttaki strengjainntaks, sem úrskurðurinn um #207 útilokaði; spurningin
er [#339](https://github.com/knowvah/dot-engine/issues/339).

**Hrátt DEL undir `charset=latin1` heldur sínu eina bæti.** `latin1ToUTF8`
(`lib/common/utils.c`) skrifar gildi sem eitt bæti aðeins þegar það er undir
`0x7F`, svo í grafi með `charset=latin1` skrifar innbyggða forritið bætið `7F` sem
`C1 BF`, sem er ekki gilt UTF-8. Yfirfærslan heldur U+007F, eins og hún gerir fyrir
`&#127;`, bæði við strengja- og bætainntak; það er sama spurningin, #339.

**Gögn.** Fyrir `1367`, staðan fyrir #207:
[samanburðarsíða](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(teikning hlið við hlið + sönnunarskrá). Fyrir lokunina: taflan um
línur sem ná til hennar í
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
og þær 45 véfréttarkannanir sem `src/common/html-entities.bytes.test.ts` endurspilar.

---

### A6. Yfirflæði `unsigned int` á striga við úrkynjað inntak {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Fyrir áhrifum:** ekkert. sfdp `2556` (NaN-uppsetning) er jafngilt innbyggðu útgáfunni frá [#208](https://github.com/knowvah/dot-engine/issues/208); sjá [A6b](#a6b-degenerate-nan-layout).
`1314` — inntak sem er unnið úr fuzzer (`fontsize="991836031967s8"`)
þar sem fáránleg leturstærð blæs teikninguna upp í ~2.75e11 pt — er **conformant** í graphviz 16.1 og samþykki
þess er dregið til baka: yfirfærslan þrengir nú síðustærðina eins og innbyggða
`ROUND`-umbreytingin gerir (`47f3165d`) og smíðar síðuklippinguna í röð
`setup_page` (`da6c4a53`). Málsgreinarnar um verkun hér á eftir lýsa upprunalega
muninum.

**Hvað gerist.** C geymir `job->width` / `job->height` sem **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` á hinni risastóru punktastærð (`emit.c:1249-1250`)
yfirflæðir 32 bita og vefst yfir mod 2³², og SVG-bakendinn skrifar það út í gegnum
**formerkt** `%d` (`gvrender_core_svg.c:258-259`) — svo C prentar
`height="-425618343"`. Yfirfærslan heldur stærðfræðilega samkvæma (óvafða)
gildinu. Öll önnur gildi — `cx/cy/rx/ry` hnútasporöskju, `translate` rótar,
marghyrningurinn, `font-size` textans — eru bæta-eins; aðeins breidd/hæð
`<svg>` á efsta stigi eru ólík.

**Hvers vegna við eltum þetta ekki.** Að endurskapa 32 bita heiltöluyfirflæði C er ekki
uppsetningarhegðun sem er þess virði að yfirfæra, og inntakið er úrkynjað. Endurskoðum ef upprunaverkefnið
lagar yfirflæðið (t.d. með því að víkka reitinn eða takmarka stærðina).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Úrkynjuð NaN-uppsetning (`sfdp`, sjúklegt `repulsiveforce`) — LOKAÐ {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Staða (2026-11-30): lokað.** `2556` er jafngilt innbyggðu útgáfunni í `plain`,
`plain-ext`, `dot`, `xdot`, `svg` og `json` frá
[#208](https://github.com/knowvah/dot-engine/issues/208) og samþykki þess er
dregið til baka. Kaflinn er varðveittur sem söguleg skjölun.

**Flokkur.** `repulsiveforce=100` (⇒ fráhrindikrafturinn notar `pow(dist, 101)`)
rekur gorma-rafsviðslausnarann í **NaN í báðum vélum**. Innbyggða véfréttin sjálf
gefur út allar hnúta- og leggjastöður sem `nan` og úrkynjaðan umlykjandi kassa.
Það eina sem var ólíkt var hvernig hvor hlið ritaði þessa uppsetningu út.

**Verkun.** Þessi kafli sagði áður að C námundi `NaN` í `int`. Það var rangt.
`compute_bb` byrjar kassa sinn í `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}`
(`lib/common/utils.c:596-597`) og stækkar hann með `fmin` / `fmax` (`expandbp` og
`expandbbf`, `lib/common/geomprocs.h:45-66`), sem skila hinu stakinu þegar annað
er NaN. Enginn hnútakassi og enginn splínupunktur kemst inn í kassann, svo hann
heldur upphafsgildum sínum, og tilfærslan um neðra vinstra hornið gefur
`bb="0,0,-4.295e+09,-4.295e+09"`. Yfirfærslan byrjaði í ±Infinity, stækkaði
kassann með `Math.min` / `Math.max` (sem skila NaN) og féll aftur á núllkassa.

**Lokað ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Bæði
eintökin af `compute_bb` í yfirfærslunni nota upphafsgildi C og `fmin` / `fmax` og
bera saman fyrir merkimiða eins og `addLabelBB` gerir (`src/common/compute-bb.ts`);
`plain` prentar `nan`, `inf` og `-0` eins og `%.5g` í C gerir
(`lib/common/output.c:71`). Teikniaðgerðir leggja, sem þessi kafli taldi einnig
upp, voru ekki lengur ólíkar þegar #208 hófst: `xdot` var aðeins ólíkt í `bb` og
bakgrunnsmarghyrningnum. Sama breyting gefur NaN-uppsetningu innbyggðu útgáfunnar
fyrir neato `mode=sgd` þegar tveir hnútar liðar falla saman
(`lib/neatogen/sgd.c:223-225` hefur ekkert núllpróf; yfirfærslan sleppti liðnum
áður).
Einn munur á slíkri uppsetningu er óleystur og ekki samþykktur: þegar allir punktar
leggs með merkimiða eru NaN hættir innbyggða útgáfan keyrslu í `polylineMidpoint`
(`lib/common/splines.c:1224`) en yfirfærslan skilar úttaki
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Lagfæringar í yfirfærslunni sem gerðu þetta aðgengilegt (ekki eltar burt — raunverulegir gallar).** Áður en
þær komu gat yfirfærslan ekki einu sinni náð úrkynjaða ástandinu: (1) `armPow`
(`src/common/arm-pow.ts`) kastaði á hvert gildi utan hraðleiðar; það yfirfærir nú alla sérstilfellagrein
ARM `pow.c` þannig að `pow(NaN, y) = NaN` eins og í libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) lykkjaðist endalaust á NaN-stýripunktum
því samrunaprófið var einföld neitun á `while (ABS > .5)` í C (jafngilt
fyrir endanleg gildi, ekki fyrir NaN); það speglar nú C nákvæmlega og
lýkur á NaN. Báðar eru C-trúar og hafa aðeins áhrif á NaN-inntak.

---

### A7. Námundunarmörk á kassavegg með `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Fyrir áhrifum:** `graphs-honda-tokoro` og (bætt við 2026-07-28, nýtt í 905 atriða
heildinni) systurskrá þess í `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(bæði structural-match, maxΔ ≈ 1 pt á eina leggnum `n012->n011`). Systurskráin
er aðeins ólík vegna `samearrowhead`-eiginda, sem snerta ekki leiðingu þessa pars —
rúmfræði `n012->n011` í henni er bæta-eins og hjá samþykkta auðkenninu á
báðum hliðum, yfirfærslu og véfréttar, svo verkunin hér á eftir flyst orðrétt.

**Hvað er ólíkt.** Kassaveggur `maximal_bbox` fyrir höfuðgang lendir við innra
x=90 í C en x=89 í yfirfærslunni fyrir sameiginlega `samehead`-höfn leggjanna
tveggja `n012->n011` sem eru samsíða. Smíði sameiginlegu hafnarinnar (`buildSharedPort`) og
samsíða hópunin eru bæði bæta-samræmd C; 1 dílsbilið er eingöngu
gripur námundunarmarka `round()` — ~1e-14 af kommutölusuði ofar í ferlinu
velta gildi sem situr nákvæmlega á `.5`-mörkum yfir á nágrannaheiltöluna.
Formúla `maximal_bbox` í yfirfærslunni speglar nú þegar C upp á punkt.

**Hvers vegna við eltum þetta ekki.** `round()` er grunnþáttur sem hver leiddur leggur
í safninu fer í gegnum; að þoka hegðun hans á mörkunum til að passa við þetta eina tilvik er
afturfaráhætta fyrir allt safnið fyrir 1 díl á 2 leggjum — sama takmörkun á sameiginlegum grunnþætti
og námundunarsuðið á stýriskel sem er nefnt í
`bbox-class-control-hull-vs-curve`. Full greining:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-námundun á móti ströngu IEEE (`dot`) — LOKAÐ {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Staða (2026-10-12): lokað.** Ekkert auðkenni í safninu er lengur samþykkt undir
þessum flokki; kaflinn er varðveittur sem söguleg skjölun. Bæði þekktu tilvikin eru
**`conformant`**: `2620` (2026-07-11) og `2646` (2026-10-12).

**Ákveðið á hverjum stað (2026-12-13, #336).** Úttak þýðanda véfréttarinnar sjálfrar
telur upp hverja margföldun-samlagningu sem clang dregur saman. Fyrir hverja þeirra í
C-falli sem yfirfærslan hefur segir skrá
(`plans/issue-336-fma-contraction/harness/ledger/`) hvað yfirfærslan gerir: hún sameinar
hana með `fma()` (`src/common/fma.ts`), lætur hana vera venjulega af því að margfeldið
er nákvæmt, eða lætur hana vera ósameinaða þar sem vigurvædd aðallykkja véfréttarinnar
gerir það. Köll á `fmin`/`fmax` fara um `src/common/libm-fminmax.ts`. `poly_init` var
sameinað fyrir #336. Það sem á eftir fer er saga.

**Flokkur.** clang arm64 þýðir véfréttarkeyrsluskrána með `-ffp-contract=on`,
sem sameinar valdar margföldunar-og-samlagningarrunur í einstakar FMA-skipanir; yfirfærslan
keyrir á V8, sem framkvæmir stranga IEEE-754-námundun. Á bitaeins inntaki eru þau ósammála um 1–2 ULP í hverri
segð sem þýðandinn valdi að sameina. Tvö tilvik voru þekkt, á tveimur ólíkum stöðum, með tveimur ólíkum mögnunarverkunum:

- **2646** — ULP varð til inni í þriðjastigsleysingu `Proutespline`, `points2coeff`/`solve3`,
  og flippaði beint fjölda róta hjá splínuaðlagaranum.
- **2620** — ULP varð til í lykkju `poly_init` sem finnur hornpunktaútbreiðslu marghyrnings
  (stærðarákvörðun hnúta) og var magnað ofar í ferlinu af trúrri heiltölustyttingu `ortho` í hverju losunarskrefi
  yfir í flipp á jafndýru jafntefli í völundarhúsagangi.

**Lokað: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Þrír langir leggjaleggir í smode (`edge2575`, `edge3905`,
`edge15467`) enda á hindrunarvegg með samsíða snertli, svo skurðarþriðjastigsfallið
í `splinefits` hefur næstum tvöfalda rót. `points2coeff` smíðar það með hörmulegri
útstrikun; véfréttin sameinar `route.c:397-398` og `solvers.c:43`, svo yfirfærslan
með ströngu IEEE fékk annan rótafjölda í `solve3`, falska skurðun og eina auka
helmingun á `a` (maxΔ 42.09). Fyrri niðurstaðan um að þetta væri óhjákvæmilegt
(„hugbúnaðar-FMA-hermun í öllum splínuaðlagaranum“, með hraktri hlutalagfæringu)
var afsönnuð: sameiningarstaðirnir eru endanlegir og hægt að telja þá upp.
Yfirfærslan speglar nú hverja sameiningu í `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3` (`solvers.c:41,
43, 46`) og innfelldu `solve2` þess (80, 85), og `solve3`/`solve2`/`solve1` hafa
verið yfirfærð upp á nýtt í mynd C. Öll 42 432 föngnu köll á `Proutespline` fyrir
`2646` eru bita-eins og hjá véfréttinni (dagbókarfærsla „T7 land“). Upprunaleg
greining (gildir enn um verkunina):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Fyrir áhrifum (söguleg):** `2620` (var structural-match, maxΔ 585; 423 mismunir
á 24 leggjaferlum + 22 örvaroddum). **Féll saman í conformant 2026-07-11**:
trú yfirfærsla á yfirflæði aðliggjandi-biðminnis í `sgraph` + tvíátta
innihaldsprófi í `chancmpid` (sjá `.agent-notes/ortho-maze-circo-rca.md`) fjarlægði
fráviksorsökina; samþykktarfærslan er dregin til baka og þessi kafli er varðveittur sem
skjölun á A8-flokknum.

**Hvað er ólíkt.** `ortho`-ferlið (`splines=ortho`) er bæta-samræmt
C með eins inntaki — sannað með því að sprauta nákvæmu völundarhúsainntaki C
(hnit, `xsize`/`ysize`) inn í ortho-áfanga yfirfærslunnar: 378/378 leidd
bútar koma út bæta-eins, svo ekkert í `src/ortho` er sekt.
Raunverulegi munurinn er 1–2 ULP í *inntaki* völundarhússins: `ysize` hnúts (og, með
uppsöfnun innan þreps, `ND_coord.y`) reiknað í lykkju C í `poly_init` sem finnur
hornpunktaútbreiðslu marghyrnings (`shapes.c`), sem undir
`-ffp-contract=on` sameinar `R.x += sidelength*cosx` í FMA sem er ~1
ULP stærra en ströng IEEE-reikniaðferð yfirfærslunnar (báðar hliðar útfæra
stærðfræðilega eins segð). `2620` hefur 173 marghyrningshnúta með brotabreidd;
allir sýna C ≥ yfirfærsla um 1–2 ULP. Sá ULP er magnaður — ekki
innleiddur — af Dijkstra-losun `ortho`, sem sker trúlega af
vegalengd sína í hverju skrefi (`sgraph.c:165`, speglað í yfirfærslunni sem
`Math.trunc`) yfir vægi sem er leitt af hráum stærðum reita
(`maze.c:257`). Rúmfræðin með ULP-færslunni flippar jafndýru jafntefli í gangi
fyrir 4 leidda leggi (ferla + örvaodda þeirra); afgangsmunur er
afleidd endurnúmering á ±1 braut vegna þessara 4 flippa.

**Hvers vegna það var þá samþykkt (sýnt með stýrðri tilraun; saga).** Sjálfstætt
C-tilraunaforrit sem breytti aðeins `-ffp-contract` endurskapaði báðar hliðar
á hornpunkti sexhyrningsins sem er ólíkur: `-ffp-contract=on` → `310.29250168188713`
(passar við véfréttina), `-ffp-contract=off` → `310.29250168188707` (passar við
yfirfærsluna), og ólíka aðgerðin einangruð við hornpunkt `i=3`
(`R.x=-0.50000000000000011` sameinað á móti `-0.5` ósameinað). Önnur
innsprautunartilraun (eina breytan: inntaksgildi ortho) staðfesti
magnarann: að mata `orthoEdges` í yfirfærslunni sjálfri á nákvæm `coord`/`xsize`/`ysize` frá C lækkar öll 4 gangafrávik í 0 — ortho-kóðinn
hefur engan galla, hann er bara viðkvæmur (eins og eigin völundarhúsakostnaðarleiðing C) fyrir 1–2 ULP færslu í
inntaki sínu.
Á sínum tíma var þetta samþykkt sem gripur þýðingar; nú sameinar yfirfærslan það líka.
Full greining: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Hermd undantekning (ekki samþykkt): `visibility.c:area2`.** Einn sameiningarstaður
ER endurskapaður bita fyrir bita í stað þess að vera samþykktur: `area2` í pathplan
þýðist í `fnmul`+`fmadd` (nákvæm fyrra margfeldið − námundað seinna), svo
formerki þess er ekki 0 fyrir alla punkta á striki, ekki einu sinni fyrir fyrirspurnarpunkt
sem er bita-jafn endapunkti striks. `src/pathplan/visibility.ts` sameinar sama
margfeldið og `src/pathplan/triang.ts:area2Sign` tekur formerkið: venjulegi
mismunurinn ræður þar sem sannanlegt er að venjuleg og sameinuð formerki eru sammála, og sameinaða
gildið ræður í tilvikum nærri núlli. Fram að graphviz!5265 ([U12](#u12)) var
fallið `triang.c:ccw` og `Pshortestpath` mistókst þegar það formerki setti
endapunkt utan allra þríhyrninga („destination point not in any triangle“):
`makeMultiSpline` féll þá aftur á einfalda leiðingu fyrir hvern samrunninn tveggja-hring.
Frá [#450](https://github.com/knowvah/dot-engine/issues/450) fær endapunktur sem er minna en 1e-6 utan við næsta
þríhyrning, báðum megin.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm-hornaföll með 1 ULP → flipp á CDT-jafntefli á einum hring (`circo`/`twopi` multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Flokkur.** `Math.sin`/`Math.cos` í V8 eru ekki bita-eins og `sin`/`cos` í Apple libm
(sannað: 1 ULP ósamkomulag við `2π·4.5/8`, eitt af átta
hornum sporöskjuhindrunar). Námundun hornafalla í V8 fer einnig eftir örgjörvanum og útgáfu Node: við það horn skila Node 22–26 á arm64 gildinu sem er 1 ULP frá, en Node 26 á x64 og Node 20 á arm64 skila rétt námunduðu gildi. Göngurnar og RCA í þessari skrá voru keyrðar við hlið véfréttarinnar á macOS arm64 hýsli hennar. Horn umritaðs 8-hyrnings í `makeObstacle`
erfa þann ULP, svo hnit inntaks þríhyrningaleiðarans eru ólík
véfréttarinnar um ≤6e-14. Samhverfar uppsetningar (jafnstórir hnútar í þrepi/hring) gera
ferhyrninga leiðarans **nákvæmlega á einum hring** í raunverulegri reikningslist, svo nákvæma
innhringsforsendan situr á hnífsegg: inntaks-ULP flippar formerki hennar,
hornalína þvingaðrar Delaunay-þríhyrningunar flippar, og gangamarghyrningurinn sem mistókst í
`Pshortestpath` í véfréttinni („destination point not in any triangle“ →
varaleið með einfaldri splínu) tókst í yfirfærslunni (eða öfugt). Splínurnar sem
komu út voru ólíkar um ~0.2–0.5pt. Frá graphviz!5265 ([U12](#u12)) mistekst gangur
ekki lengur af því að námundun setji hornpunkt fyrir utan, svo þessi áhrif flokksins
eru horfin; flippuð hornalína getur enn valið annan gang. Systkini (nú lokuðu) **A3**/**A8**: óhjákvæmileg
flytjanleikahömlun í kommutölum fyrir neðan merkingu frumkóða — að passa
krefðist þess að endurskapa nákvæma `sin`/`cos`-námundun Apple libm í JS.

**Endurmat á 16.1.** Í rúmfræði fjölsplínugangsins vantaði FMA-sameiningu clang
(rótarstofn sporöskjuhorns, `mkCtrlPts`, `DIST` = sqrt(fmadd), depilmargfeldið í
`line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in multispline
routing geometry`) speglaði hana. `241_0` í twopi og neato — sem þessi flokkur
hafði eignað jafnteflinu á einum hring hér á eftir — urðu **conformant**
(samþykki dregin til baka), og í ljós kom að sfdp `42` er alls ekki með neitt
jafntefli (það er A1-rek, sjá [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` í fdp varð síðar **conformant**, eftir aðra lagfæringu í portinu á
þríhyrningaskiptingunni (hornaröð flata eftir skipti á legg; sjá málsgreinina um fdp hér á
eftir). `241_0` í circo varð **conformant** með `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: `Math.sin(9π/8)` í V8 er á arm64 1 ULP frá rétt námunduðu libm-gildi, sem
færði eitt horn hverrar sporöskjulaga hindrunar og flippaði ganginum (samþykki dregið til
baka). Portið les nú öll níu hornagildin úr libm-töflu hýsilsins, svo niðurstaðan er ekki lengur háð `Math.sin` keyrsluumhverfisins. `241_0` í sfdp var endurgreint af sama verkefni og er nú A1 (sjá sfdp-málsgreinina
hér á eftir).

**Fyrir áhrifum:** `2343`, `2239`, `share-b29`, `windows-b29`
(twopi,
1–2 mismunir á stöðu leggjamerkimiða hvert — libm-1-ULP verður til í
einingahornpunktahornaföllum `poly_init` (`hypot`/`atan2`/`sin`), setur reiknaða
hæð eins hnúts einum ULP fram yfir lágmarksstærðartakmarkið sem véfréttin lendir á
nákvæmlega, og fossar í gegnum `floor()` í R-trés-hleðslu xlabel inn í
eitt flipp á merkimiðaframbjóðanda. Lagfæring með rétt-námundað hypot var reynd og
HRAKIN: hún lagaði `2343` en olli afturför í `2168_3`, þar sem áttstrendingsstærðin
fer í gegnum sama kallið þar sem gildi véfréttarinnar er EKKI það sem er rétt
námundað — engin ákvarðandi hypot-stefna passar við véfréttina í báðum).
`2168_1` var upphaflega í þessum flokki en varð
samræmt þegar yfirfærslan fór að herma eftir `ccw` véfréttarinnar með fp-sameiningu
(`triang.ts` í pathplan): gangabilun þess réðst af FMA-reiknaðri
endapunktahöfnun hornpunkta í `pointintri`, sem yfirfærslan endurskapaði
bita fyrir bita, svo ULP-jafntefli CDT-hornalínunnar kom þar ekki lengur fram. Frá
graphviz!5265 ([U12](#u12)) mistekst gangurinn hvorugum megin og
`2168_1` er jafnt innbyggða forritinu á neato, circo, fdp og sfdp.

**Hvers vegna samþykkt (óhjákvæmileiki sannaður með stýrðri tilraun).**
CDT sjálf er sýknuð: `mkSurface` í yfirfærslunni er trú yfirfærsla á stigvaxandi
innsetningu GTS 0.7.6 (`cdt.c`: 1→3 klofningur + endurkvæm
`swap_if_in_circle`, þvingunarleggir fyrirfram búnir til og ósnúanlegir,
`remove_intersected_*` + `triangulate_polygon` þvingun skorða), og
sjálfstætt C-tilraunaforrit sem tengist **hinu raunverulega GTS-safni** og er mataður bitanákvæmu
leiðarainntaki yfirfærslunnar endurskapar þríhyrningun yfirfærslunnar flöt fyrir flöt
(2168_1: 22/22; 241_0: 185/185). Nákvæm hlutfallstölumat á
ákvörðunarstuðli innhringsins á inntakssettunum tveimur staðfestir formerkisflippið (+1 með inntaki
yfirfærslunnar, −1 með inntaki véfréttarinnar). Afgangsbreytan — 1-ULP
munur í hornaföllum — var einangruð með því að bera bitamynstur `Math.sin`/`sin`
beint saman.

**Samþykki ferils vélar (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **xdot-vélaferlarnir** fyrir twopi/circo
(`parity-twopi.json` / `parity-circo.json`, innbyggð véfrétt `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, merkingarbær samanburður á teikniaðgerðum við
±0.01 — sjá `test/golden/compare-xdot.ts`) afhjúpa sömu verkun
óháð SVG-könnun dot-vélarinnar sem vísað er til hér að ofan: twopi `2239` (1
mismunur í teikniaðgerð — flipp á textastöðu leggjamerkimiða í `_ldraw_`, sami
ULP í hornaföllum einingahornpunkta í `poly_init` sem fossar í gegnum `floor()`-keðju xlabel
R-trésins; `2343`, `share-b29` og `windows-b29`, upphaflega samþykkt
undir þessari færslu, voru *lagfærð* 2026-07-11 með trúrri fmadd-sameiningu
í `polylineMidpoint` — sjá málsgreinina um b29-fjölskylduna hér á eftir) og circo `241_0` (41
mismunur í teikniaðgerðum, Δ≈0.2pt á leiddum Bézier leggjar `1->2` — sama
gangaflipp CDT-hornalínu; ákvörðunardagbók, færsla 2026-07-10 „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **dregið til baka 2026-10-23** — conformant þar sem portið tekur `cos`/`sin` úr
libm hýsilsins fyrir 8-hyrning hindrunarinnar, sjá endurmatið á 16.1 hér að ofan). Samþykkt á vélaferlisstigi með
`test/corpus/accepted-divergences-engines.json`, tengt við
`PARITY-twopi.md`/`PARITY-circo.md` með `parity-report.ts` — sama tenging
og `accepted.ts` framkvæmir fyrir `PARITY-dot.md` á dot-ferlinum.

**circo `2475_2` og `2095_1` — jafntefli í hypot fyrir næsta hnút á einum
hring (lagað).** Í einum 28 hnúta hluta þessa 10762 hnúta grafs velur
`getRotation` í circo (`circpos.c:73-92`) blokkarhnútinn sem er næstur uppruna
uppsetningarinnar með `hypot` til að ákvarða snúning undirblokkarinnar. Tveir
hnútar á einum hring eru í reynd jafnlangt frá; rétt-námundað `Math.hypot` í V8
og `hypot` í Apple libm námunda þá fjarlægð 2 ULP í sundur, sem flippar stranga
`<`, velur annan hnút, og snýr/speglar undirblokkina um ~20° (18 hnútar færast,
mest 296.7pt; hinir 10744 hnútarnir eru bita-eins, sem og blokkartréð,
hringröðin og hvert `centerAngle`). `2095_1` lenti í sama jafntefli (2197 frávik
í teikniaðgerðum, þrír stífir blokkarsnúningar). Báðir voru samþykktir fram til
2026-10-16, þegar leitin að næsta hnút skipti yfir í bitanákvæmt líkan
yfirfærslunnar af `hypot` frá Apple (`src/common/libm-hypot.ts`); báðir eru nú
samræmdir. Sjálfstæð endurgerð: `.agent-notes/circo-2475-590-repro.dot`; full
rótargreining: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP í geislahnitum magnaður af R-tré xlabel.**
(Saga frá graphviz 16.1.2: `2470` fór úr öllum vélayfirferðum með
[teiknunarsleppunni](#render-skip-16-1-2) og færslur þess í skrám hafa verið felldar niður.
Innbyggt `twopi` teiknar það enn.)
2470 er graf með 140 leggjum þar sem HTML-`<table>`-leggjamerkimiðar þyrpast á
nærri samfallandi geislafestingum. Í neato-fjölskyldunni eru leggjamerkimiðar settir
sem ytri merkimiðar af gráðuga xlabel-staðsetjaranum (`label/xlabels.c`), sem
velur frambjóðandahornið með minnsta skörun í gegnum R-tré í Hilbert-röð.
Splínur og hnútahnit yfirfærslunnar passa við véfréttina upp á útgáfunákvæmni
(engir mismunir í splínum/hnútum/umlykjandi kassa jafnvel við 1e-7), en geisla-`ND_coord.y` eins hnúts
er ólíkt um ~2 ULP (Apple libm `sin`/`cos` á móti `Math` í V8) — langt
undir samræmisviðmiðinu, en það liggur yfir mörkum `floor(pos.y − sz.y/2)`
við nákvæmlega 0 í `objplpmks`, sem flippar R-trés-rétthyrningi þess hlutar
um eina einingu. Breytingin á Hilbert-röð/trjáhópun lætur `RTreeSearch` klippa
aðra grein, svo ~140 merkimiðar fara hver á nágrannahornið
(hver mismunur fast skref (+breidd, −línuhæð)). Staðsetjarinn, röð hluta,
námundun rétthyrninga, `CombineRect` (sem speglar trúlega min-min-sérkenni C) og
int32-Hilbert-lykillinn voru hvert um sig staðfest trú; fráviksorsökin
er ULP í geislahornaföllum ofar í ferlinu, óhjákvæmilegur af sömu ástæðu
og twopi `1855`. Samþykkt 2026-07-11; full rótargreining:
`.agent-notes/twopi-2470-rca.md` (sem skjalfestir einnig að „stóðst“
auðkennisins um morguninn var gripur úr úreltri véfréttarkeyrsluskrá, ekki afturför í
yfirfærslu).

**osage `1855` — fp-contract-útstrikun á hindrunarhornpunktum (osage, lagað).** Aðgreint frá twopi-
`1855`-geislaspeglunarfærslunni hér að ofan: undir osage eru hnútamiðjur bita-nákvæmar
miðað við véfréttina, og 110 mismunir í teikniaðgerðum eru þrír hindrunarleiddir leggir
settir á speglaða hlið hnútaraðar (X bita-nákvæmt, Y speglað). Hornpunktar
áttstrendingshindrunar frá
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) eru ólíkir
C um 3–4 ULP því `-ffp-contract=on` í clang sameinar `a·b±c`-keðjurnar í
`ellipse_tangent_slope`/`line_intersection` í FMA með einni námundun
meðan V8 námundar hverja aðgerð: sameinuð námundun C fellir rennudálk af hornpunkta-x-gildum
í eitt bita-eins tvöfalt gildi (nákvæmlega á einni línu),
yfirfærslan klýfur það í tvö gildi 1 ULP í sundur. Það flippar
snertiprófi `clear()` fyrir sýnileika — rennan er ekki lengur lokuð — sem bætir við ~20
sýnileikaleggjum, og Dijkstra leysir upp/niður-grannfræðijafnteflið á
speglaðri hlið. Stýrð tilraun: að sprauta nákvæmum hindrunarhnitum C
inn í yfirfærsluna sem er að öðru leyti ósnert gefur **enga** frávikandi
leggi, sem sýknar löglegu-skipanina, sýnileikann, Dijkstra og splínukeðjuna
alfarið; að sprauta eingöngu `cos`/`sin` úr libm hjá C gerir ekkert. Samþykkt
2026-07-11; full rótargreining: `.agent-notes/osage-spline-family-rca.md`. Lagað með
`af7e291b`, sem líkir eftir sameinuðu margföldunar- og samlagningaraðgerðum véfréttarinnar: yfirferðin 2026-12-16
sýnir osage `1855` standast á xdot, json og plain, svo færslur þess fyrir vélar, json
og plain eru felldar úr gildi. Sama yfirferð fellir úr gildi json-færslurnar fyrir
fdp `2183`, `56` og `graphs-viewport`, sem nú eru conformant.

**b29-fjölskyldan (twopi, lagfært).** Afbrigðin fjögur af b29 deildu einni hnífsegg:
leggjamerkimiðinn `EqmtTyp` (`Node14732->Node14731`) sat á nákvæmu jafntefli í
hliðarvali placeLabels sem niðurstaðan réðst af 1-ULP reki twopi-uppsetningar í nálægum
hlutum. Með trúrri fmadd-sameiningu í `polylineMidpoint` (lagfæring
states-fjölskyldunnar, 2026-07-11) varð merkimiðafesting yfirfærslunnar bita-eins og
véfréttarinnar, en jafnteflið leystist samt öfugt í tveimur af fjórum afbrigðum
(`graphs-b29`, `linux.i386-b29`) meðan hin tvö (`share-b29`, `windows-b29`) samræmdust —
og samþykkti A9- merkimiðamunur `2343` hreinsaðist alveg. Mörk: 1 teikniaðgerð, Δ12pt á
y merkimiða. Þann 2026-10-20 fór hvert Bézier-mat yfirfærslunnar að ganga í gegnum eitt
sameinað `bezier()`, líkt og clang sameinar `Bezier` í graphviz (`e37e72f0`). Það
útrýmdi rekinu ofar í ferlinu: `graphs-b29` og `linux.i386-b29` samræmast nú líka og
samþykktir þeirra eru felldar úr gildi. Full rótargreining:
`.agent-notes/twopi-states-rca.md`.

Sama hnífseggin í placeLabels kom fram á **osage**-ferlinum (samþykkt 2026-07-11, full
rótargreining: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` og `share-b29`
(2 mismunir í teikniaðgerðum hvort — x-festing eins leggjamerkimiða lendir á 878.28 á
móti 841.06, sett samhverft um bita-eins miðpunkt splínunnar 859.67, þ.e. ±hálf breidd
merkimiðans; afbrigðin tvö spegla hvort annað) og `1652` (2 mismunir í teikniaðgerðum —
tveir leggir flippa hvor einni merkimiðafestingu um eins miðpunkt, einn í x og einn í y,
með bita-eins splínum og örvaoddum; véfréttin teiknar fullkomlega, svo þetta er ekki
þekkta tímamarkaflökt innbyggðu útgáfunnar). Í öllum tilvikum var rúmfræði leggja
bita-nákvæm og aðeins hliðarvalsjafntefli merkimiðans leystist öfugt í nágrenni sem
hefur rekið um 1 ULP. Sameinaða `bezier()` frá 2026-10-20 (`e37e72f0`) útrýmdi þessu
reki líka: öll þrjú samræmast nú, eins og ósamþykkta osage-`2371`, og samþykktir þeirra
eru felldar úr gildi.

Osage-ferillinn ber þrenndina `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; samþykkt 2026-07-11, full rótargreining í
`.agent-notes/patchwork-tail-rca.md`): eina frávikandi aðgerðin er
berfættu torræðu aðgerðin `cos(π+θ)` við hornpunkt með stefnu 180 í brenglaðri ferhyrningi —
`Math.cos` í V8 er rétt námundað meðan `cos` í Apple libm ber
±1 ULP villu sem er háð færibreytu (svo aðeins undir libm er `|cos(π+θ)| ≠
|cos(θ)|`); 1 ULP munur á hnútastærð fer í `GRID`/`ceil` í pack, veltir
jafntefli um ummál, og qsort setur tvo hluta í pökkunarreiti hvors annars —
stíf skipti á heilum hnútum án lögunar- eða leiðingarvillu. Engin
ákvarðandi umritun getur endurskapað torræða aðgerð í libm sem er ekki rétt námunduð,
sem er skólabókardæmi um A9-lögun.

Sama verkun var staðfest 2026-07-28 á stærra systurskjalinu
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nýtt í
905 atriða heildinni; 112 mismunir í teikniaðgerðum, aðeins osage). Frávikandi aðgerðin
er sami 1-ULP-staðurinn `cos(π+θ)` fyrir hnút `9004` — gildin `bb.x` hjá C og
yfirfærslunni passa við upprunalegu rótargreininguna bæti fyrir bæti — en á þessu 76 hnúta inntaki
fer útbreiðslan í gegnum `arrayRects` í osage í staðinn: `acmpf` raðar pökkunarreitum
eftir hráu summunni `width+height`, og 1 ULP of há breidd í libm lætur
`9004` raðast strangt á undan snúnu systkinunum `9000/9002/9006` meðan
rétt-námundað gildi V8 skilur eftir nákvæmt 4-hliða jafntefli sem óstöðugt
qsort raðar á annan hátt — ólíkir raðbundnir reitir, skipti á `9002`/`9006`,
og `fmax`-foss á dálkbreidd sem færir 8 nágranna í x.
Að mata `arrayRects` yfirfærslunnar á hnútastærðum C á móti hnútastærðum yfirfærslunnar
endurskapar 10 færðu hnúta könnunarinnar með bita-samsvarandi x-mismun,
sem lokar orsakakeðjunni.

Tvö vélaferilstilvik til viðbótar voru rótargreind og samþykkt 2026-07-11
(full rótargreining: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 mismunir í
teikniaðgerðum, eignaðir þá sama CDT-innhringsjafntefli á einum hring og
circo-færslan hér að ofan; **dregið til baka í graphviz 16.1** — hún er conformant
frá `f66ac638`, svo gangaflipp með 14 punktum á móti 8 punktum var óspegluð
FMA-sameining, ekki jafntefli) og circo
`windows-tree` (10 mismunir í teikniaðgerðum á einum blævængarlegg — staðsetningarhornaföll circo
lenda `node2.y` einum ULP ofan við `node8.y` í kringum nákvæmlega samhverfa
gildið 18.0, og val dyna-höfuðhafnar í `closestSide` flippar TOP/BOTTOM við
það nákvæma jafntefli; hnútastöður og kassar eru að öðru leyti bita-eins og hjá
véfréttinni; **fellt niður 2026-10-18** — samræmist, þar sem DIST2 portsins notar samrunna mynd clang, sem sker úr þessu nákvæma jafntefli eins og C).

**xdot-vélaferill sfdp — `241_0` (endurflokkað A9 → A1, 2026-10-23; fellt úr gildi
2026-12-24).** Það hefur engan mun yfir 0.01 pt frá graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): rekið hér að neðan er enn til staðar og
færir aðeins síðustu tölustafina, því báðar hliðar leiða nú hvern gang
grafsins (innbyggða forritið tekur fjóra endapunkta í gegnum nýju greinina). Afgangur þessarar
málsgreinar er saga.
<a id="a9-sfdp-fp-ties"></a> xdot-vélaferill sfdp (`parity-sfdp.json`,
innbyggt `dot -Ksfdp -Txdot`, ±0.5) skráði `241_0` hér sem CDT-innhringsjafntefli á einum
hring. `fix(T28)` greindi það upp á nýtt með mælitækjaútbúnu innbyggðu sfdp:

- `241_0` — 7 mismunir í teikniaðgerðum á legg 1->2 (`ptCount 8 vs 20`). Útlitið rekur frá
  fyrsta fráhrindikraftsliðnum þar sem `pow(dist, 2)` í libm á macOS skilar 1 ULP undir
  réttri námundun (grófasta stig, ítrun 22; sjá færsluna um libm-`pow` hýsilsins undir
  eyðum í uppsetningartrúnaði), og aðlögunarkæling magnar það upp í hnífseggjastöður þar
  sem leggur 1->2 er leiddur öðruvísi. Innsprautun innbyggðra `pow`-gilda gerir hverja
  ferillínu og lokaútgáfu xdot eins. Leiðingarafgangurinn sem sást með innsprautuðum
  stöðum var að hluta gripur innsprautunarinnar og að hluta `Math.sin(9π/8)` í V8 (1 ULP frá á arm64) í
  8-hyrningi hindrunarinnar, sem portið tekur nú úr libm hýsilsins (lagfæringin sem gerði
  einnig `241_0` í circo conformant). Það sem eftir stóð var A1-rek.

> **sfdp `42` endurflokkað úr A9 í A1-drift (graphviz 16.1 samstilling).** Það var
> skráð hér sem CDT-/libm-innhringsjafntefli. Verkefnið komst að öðru
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): fyrra gangaflipp var FMA-villa í
> yfirfærslunni í rúmfræði fjölsplínugangsins, lagfærð með `f66ac638` (`fix(neato):
> mirror fma contraction in multispline routing geometry`); með innbyggðum stöðum
> innsprautuðum endurskapar yfirfærslan nú xdot innbyggðu útgáfunnar nákvæmlega.
> Afgangurinn (hnútafrávik 0.06-0.65 pt) er ítrekandi rek sem hófst með einu 1 ULP
> ósamkomulagi milli `pow(dist, 2)` í Apple libm og ARM-`pow` yfirfærslunnar á
> grófasta stiginu og magnaðist upp á fínni stigum — A1 (sjá
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` endurflokkað úr A9 í A1-drift (2026-07-22).** Það var áður skráð
> hér sem „hypot-systkinið“ (rek undir 0.7pt á leggjum hnúts með tómt heiti
> `""->"4"`). Sá afgangur var **gripur í prófunarumgjörð**: regluleg segð `GVTS_POS` í
> innsprautara rekjunnar krafðist ≥1 stafs í heiti, svo hnúturinn með heitið `""` var aldrei
> innsprautaður og dró með sér leggina tvo sem að honum liggja. Eftir að innsprautarinn var lagaður til að passa við tóm
> heiti (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`) innsprautast sfdp `2095`
> í **0 afgang** — hreint kraftarek, fellur undir reiknaða A1-drift-
> flokkinn, ekki FP-jafntefli í leiðingu. Samþykki þess fyrir einstakt auðkenni var fjarlægt úr
> `accepted-divergences-engines.json`. (Sama niðurstaða og fyrir fdp `2095` hér á eftir.)

**Ný stýrð tilraun (2026-07-21).** Samanburðarprófun á `hypot` í innbyggðu á móti V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): með því að þýða
`hypot` úr C-kerfissafni og bera saman við `Math.hypot` í Node á dæmigerðu
frávikainntaki fyrir lárétta leggi kemur fram 1 ULP ósamkomulag í 2 af 6 (Δ 7.1e-15 og
5.7e-14) — klofningsþröskuldshnífseggin sem flippar fjölda undirskiptinga.
Óhjákvæmilegt: ekkert flytjanlegt hypot endurskapar Apple libm (fordæmi
`arm-pow.ts` fyrir sömu mörk). `sfdp.241_0`, sem eitt sinn var samþykkt undir þessum flokki,
var A1-drift frá T28 og er fellt úr gildi (sjá hér að ofan). `sfdp.42` er **ekki** hluti af þessum flokki:
skráarfærsla þess er A1 (`comparisons/sfdp-42.md`), og könnunin hér að ofan skýrði
það ekki.

**fdp**-xdot-vélaferillinn (`parity-fdp.json`, innbyggt `dot -Kfdp -Txdot`,
±0.5) sýndi áður sama graf, `241_0`, sem þennan flokk: með nákvæmum stöðum
véfréttarinnar fyrir leiðingu innsprautuðum voru eftir 11 tölulegir
`unfilled_bezier`-mismunir á einum legg (`0->1#0`, maxΔ 3.39pt) og þeir voru
eignaðir CDT-jafnteflinu á einum hring. Sú eignun var röng.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) fann villu í portinu: GTS
`swap_if_in_circle` smíðar nýju fletina tvo sem `gts_face_new(en, e5, e2)` og
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`), og `gts_triangle_vertices` les flöt út frá
röð leggja hans, svo innbyggða útgáfan telur þá upp sem (v3, v4, v2) og (v4, v3, v1);
portið geymdi báða snúna um eitt sæti og `triCenter` í fjölsplínuleiðaranum lagði
hornpunktana saman í þeirri röð. Eftir að röðin var löguð passar fdp `241_0` við innbyggðu
útgáfuna á öllum ferlum (xdot stenst, json conformant, plain og stderr eins) og færslur
þess í `accepted-divergences-engines.json` og `accepted-divergences-json.json` eru
afturkallaðar. `2095` í fdp er hins vegar **A1-drift, ekki A9**: að innsprauta
eina hnútinn með tómt heiti (eftir að rekjuinnsprautarinn var lagaður til að passa við
hnúta með heitið `""`) fellir afganginn niður í núll — fyrri „A9-halinn“ var
óinnsprautaði hnúturinn með tómt heiti sem dró leggi sína með sér. Samþykki sfdp `2095` var
sama blindsvæðið — ný endurgerð rekju fyrir sfdp (2026-07-22) með lagaða
innsprautaranum staðfesti að það innsprautast einnig í 0, og samþykki þess var fjarlægt (sjá
athugasemdina `2095 reclassified` hér að ofan).

**sfdp `2168_3` — Apple-libm `sin` 1 ULP í `poly_init` (leyst 2026-12-24).** Frá graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) leiða báðar hliðar legginn og prenta ekkert, og xdot er bæta-eins; `sin`-munurinn er enn til staðar og breytir engu úttaki. Afgangur þessarar málsgreinar er saga. **Áhrif:** sfdp `2168_3` (aðeins stderr: portið skrifar eina auka `Pshortestpath`-viðvörun; yfirferð xdot-vélaferils stenst, þar sem báðar hliðar falla aftur á beinar línur). **Hvað er ólíkt:** `shapes.c:2329` reiknar `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); fyrir gamma = 1.0092081171617377 skilar macOS-libm 0.8464104077694533, V8 rétt námunduðu gildi 0.8464104077694532 (1 ULP). Munurinn berst til multispline-beinisins (`neatosplines.c:428,444` → `multispline.c:598`) sem beinispunktur 10/18, y 28.391789367446776 á móti …78; samhringlaga trapisan (punktar 9, 10, 15, 16) er þá þríhyrningaskipt með öðrum Delaunay-hornalínu, svo gangapólýgon brúnar 1 er ólíkt og `Pshortestpath` mistekst á pólýgoni portsins. **Hvers vegna samþykkt:** stýrð tilraun sem sprautar aðeins inn þessu `sin`-gildi gerir stderr, þríhyrninga, pólýgon og xdot eins og upprunalega (`atan2` eitt og sér gerir það ekki); sfdp-staðsetningar eru bitajafnar og incircle-umsögnin, pathplan, `makeObstacle`-hypot og reikniröð útlínuhringsins voru útilokuð. Til að ná samræmi þarf bitnákvæmt líkan af `sin` hjá Apple, sem frumkóði er ekki opinber; enginn færanlegur kóði getur endurgert það (sömu mörk og fordæmið `arm-pow.ts`). **Sönnunargögn:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), lína 2026-10-20 T13.

---

### A10. Stærðarmörk V8 `Map` í pökkun marghyrningasamsetninga (`2784`, fimm vélar sem byggja á pökkun) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Staða í graphviz 16.1.3: virk, en utan yfirferðanna og án færslna frá
2026-12-25** (síðasta málsgrein þessa kafla). 16.1.3 mettar blaðsíðustærðina
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), og það gerir yfirfærslan líka, svo `2783` og `2784`
eru conformant í `dot`-könnuninni. Mörkin sjálf eru óbreytt. Yfirfærslan kastar
`Map maximum size exceeded` á báðum id, á öllum fimm vélunum, í xdot, `json` og
imagemap (30 af 30 keyrslum, 2026-12-14). Bætta 16.1.3-véfréttin lýkur verkinu: á `2783`
með `circo` prentar hún skrefið 2147483647 og 2 011 656 764 reiti, sömu tölur og
yfirfærslan nær, með 68.4 GB í minni (2026-12-15).

Afgangur þessa kafla lýsir graphviz 16.1.2.

**Fyrir áhrifum:** `2784` og `2783` á `circo`, `twopi`, `neato`, `fdp` og `sfdp`.
Yfirfærslan kastar villu í xdot-, `json`- og imagemap-yfirferðum allra fimm vélanna.
Í `plain`-yfirferðunum lýkur innbyggða véfréttin sjálf ekki innan 300 s tímaramma
yfirferðarinnar, svo þær línur eru villur í véfrétt (`2783` á `sfdp` `plain-ext`
er undantekningin: innbyggða forritið lýkur en yfirfærslan kastar villu).
Innbyggða forritið er 180 til 410 s með þessi inntök, svo `json`- eða
imagemap-lína getur einnig birst sem villa í véfrétt þegar vélin er undir álagi.
Á `dot`, `osage` og `patchwork` standast bæði.

`2783` hefur sömu gerð og `2784` og kom inn í yfirferðirnar í graphviz 16.1.2. Í
16.1.2 höfðu 15 yfirfærsluvillulínur þess enga færslu í skrá, svo mælaborðin sýndu þær sem
ósamþykktar yfirfærsluvillur, og það gerðu líka `json`-línur `2784` á `twopi`, `neato`, `fdp` og
`sfdp`. Frá `1ac8efd5` og fram að 16.1.3-færslunum hér að ofan
hafði engin af línunum 30 færslu.

**Hvað gerist.** `lib/pack/pack.c` skráir reitina sem hluti tekur upp í `PointSet`.
Fyrir `2784` (einn hnútur sem er 3e16 pt hár, `splines="ortho"`) þarf trúr
heiltölureikningur `step`/staðsetningar 2 011 656 764 reiti; innbyggða 16.1.0 lýkur
á 482 s með 67.3 GB í minni (101 GB hámark). `PointSet` yfirfærslunnar er
JavaScript-`Map`, sem V8 takmarkar við 2^24 færslur, svo það kastar `Map maximum
size exceeded`.

**Hvers vegna samþykkt.** Takmörkun á keyrsluumhverfi fyrir neðan kóðann, ekki
rökgat; orsökin er trúr reikningur `97fcccd8` (fyrir hann reiknaði yfirfærslan
litla, ranga uppsetningu og náði aldrei mörkunum). Samþykkta niðurstaðan er kastað
villa fremur en `diverged`-dómur, svo fram til 2026-12-26 tilgreindu færslurnar í
`accepted-divergences-engines.json`, `accepted-divergences-json.json` og
`accepted-divergences-map.json` `verdict: "port-error"` með
`errIncludes: "Map maximum size exceeded"`. Sönnunargögn:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Útilokað úr yfirferðunum frá 2026-12-25.** Bæði id eru í
`test/corpus/engine-exclusions.json` fyrir þessar fimm vélar: innbyggða forritið þarf mínútur
og um 65 GB í hvert sinn til að staðfesta þessi mörk. Skráarfærslur þeirra eru
felldar úr gildi. Önnur bilun á þessum id myndi
ekki lengur koma fram í yfirferðunum.

### A11. Röð Delaunay-flata í GTS við úrkynjað inntak — LOKAÐ {#a11-gts-delaunay-face-order-on-degenerate-input}

Lokað með [U13](#u13): véfréttin þríhyrningaskiptir án GTS og gefur fleti sína í einni fastri röð sem yfirfærslan fylgir ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS númeraði fleti í röð töflu með bendi sem lykil, svo röð innbyggða forritsins sjálfs breyttist milli keyrslna: 60 keyrslur á einu úrkynjuðu inntaki gáfu 22 úttök. `test/triangulation/oracle.test.ts` ber fletina saman við fleti C, í röð.

### A12. Ekkert forskeytið `<stdin>: ` á lesgreinarvillum {#a12-no-stdin-prefix-on-lexer-errors}

**Fyrir áhrifum:** DOT-setningafræðivillur sem lesgreinirinn (`aagerror`) tilkynnir á stderr.

**Hvað er ólíkt.** Upprunalega `dot`-skipanalínuforritið skrifar `<stdin>: syntax error in line N …` þegar það les staðalinntak; portið skrifar sömu skilaboð án forskeytisins `<stdin>: `.

**Hvers vegna samþykkt.** `aagerror` (`lib/cgraph/scan.l:157`) bætir `InputFile: ` við aðeins þegar `InputFile` er stillt. Skipanalínuforritið stillir það á `<stdin>` við lestur staðalinntaks; safninngangurinn `agmemread`, sem portið speglar, skilur það eftir óstillt og skrifar ekkert forskeyti. Portið hefur ekkert skipanalínuforrit, svo ekkert `InputFile` er til að tilkynna. stderr-könnunin normalíserar forskeytið við samanburð.

### A13. Leyst fyllilitur í endurspilun `_background` (svg) — LOKAÐ {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 losar stöðvunarliti litstiguls-`bgcolor` eftir að `emit_xdot` hefur endurspilað teikniaðgerðir grafsins, ekki fyrir (upprunavilla [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Aðgerð án eigin fyllilitar prentar nú fyrsta lit litstigulsins líka í úttaki innbyggða forritsins, eins og yfirfærslan gerði alltaf. `src/gvc/emit-xdot.test.ts` og `draw-replay-a13` bera þetta tvennt nákvæmlega saman.

### A14. Einn hjálparleggur fyrir hvert par systkinaklasa (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Fyrir áhrifum:** `2475_1` á `dot`, graf með 5 711 systkinaklösum. Undir sjálfgefnu heap-minni V8 (4 192 MB á viðmiðunarvélinni) endar teiknun yfirfærslunnar í `JavaScript heap out of memory`, svo dot-könnunin gefur þessu eina auðkenni stærra heap-minni (`PORT_HEAP_MB` í `test/corpus/survey.ts`).

**Hvað gerist.** `separate_subclust` (`lib/dotgen/position.c:454`) bætir einum hjálparlegg við skorðugrafið fyrir x-hnitið fyrir hvert par systkinaklasa þar sem `rank`-bilin skarast, og þeir haldast allir úthlutaðir fram að `remove_aux_edges`. Í `2475_1` skarast hvert par: 16 304 905 leggir. Innbyggða 16.1.0 notar um 423 B í hvern og nær hámarki í 8,41 GB í minni. Yfirfærslan byggir sömu leggi í sömu röð (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Hvers vegna samþykkt.** Vöxturinn er C-algrímsins sjálfs, í öðru veldi af fjölda systkinaklasa, og hámark innbyggðu útgáfunnar eitt og sér er tvöfalt sjálfgefið heap-minni V8. Eigin hlutur yfirfærslunnar er horfinn: hjálparleggur kostaði áður 995 B, því hver þeirra bar að auki tvo `Port`-hluti og tómt eiginda-`Map`; nú kostar hann 458 B. Í töflunni er `cN` fyrstu N klasarnir í `2475_1`, og hver reitur gefur hámark minnisnotkunar og keyrslutíma.

| Inntak | Klasapör | Innbyggt 16.1.0 | Yfirfærslan fyrir lagfæringu | Yfirfærslan |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Sönnunargögn: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Litastrengir escape-aðir í svg `fill=` og `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Fyrir áhrifum:** svg-úttak fyrir litalista þar sem fyrsta stak er þekkt litaheiti og síðari stök innihalda `"`, `&`, `<` eða `>`, á fyllingu punktahnúts eða fyllingu örvaroddar, til dæmis `fillcolor="red:\" onclick=\"x"`.

**Hvað er ólíkt.** Fyrir svg heldur þekkt litaheiti öllum listastrengnum og upprunalega útgáfan skrifar hann óunninn í eigindina (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), svo `"` lýkur eigindinni og `onclick="x"` verður sjálfstæð eigind: `<ellipse fill="red:" onclick="x" …>`. Gáttin XML-escape-ar strenginn: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Textafylling (`svg_textspan`) er escape-uð á sama hátt. Litastrengur án þessara fjögurra stafa er skrifaður bæti fyrir bæti eins og upprunalega útgáfan skrifar hann.

**Hvers vegna samþykkt.** Þetta er öryggisleiðrétting, gerð með úrskurði umsjónarmanns (#319, 2026-12-11) í stað reglu ADR-0003 um að aðeins flutt upstream-leiðrétting megi breyta hegðun gáttarinnar: úttak upprunalegu útgáfunnar leyfir ótraustu DOT að bæta eigindum, svo sem atburðameðhöndlurum, við SVG. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` festir escape-aða úttakið fyrir könnunina `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Hlutastaf í lok xdot-strengs er sleppt {#a16-partial-character-in-an-xdot-string}

**Fyrir áhrifum:** xdot-texti skrifaður í höndunum eða af öðru verkfæri, þegar bætafjöldi strengs endar inni í fjölbæta staf. Slíkur texti kemur úr þremur áttum: `_background`, geymt teiknieigindi sem `-Tjson` les til baka (til dæmis `_tldraw_`) og eigindi sem `getDrawOps` les af því að teiknivélin skipti því ekki út (til dæmis `_draw_` á ósýnilegum hnút). Graphviz skrifar aldrei slíkan fjölda. Ekki er vitað um neitt inntak í safninu sem inniheldur slíkt.

**Hvað er ólíkt.** Strengurinn endar á síðasta heila staf sínum. Innbyggða forritið (`lib/xdot/xdot.c:parseString`) heldur líka fyrstu bætum þess næsta, sem eru ekki gilt UTF-8: `T 1 2 0 5 1 -ÿ` hefur textann `""` í yfirfærslunni og staka bætið `C3` í innbyggða forritinu. Skilaboð sem nefna strenginn breytast með því: fyrir `S 5 -bold中` varar innbyggða forritið við að stíllinn `bold` + `E4` sé ekki studdur, en yfirfærslan les studda stílinn `bold` og prentar ekkert. Fjöldi aðgerða og villuflagg þáttunar eru þau sömu: báðar hætta við fjöldann og sleppa aðgerðunum á eftir, án viðvörunar.

**Hvers vegna samþykkt.** Úrskurður umsjónarmanns um [#330](https://github.com/knowvah/dot-engine/issues/330): aðgerðastraumurinn fylgir C og hlutastafnum er sleppt. `src/xdot/parse-string-bytes.test.ts` festir það á móti úttaki libxdot.

### A17. Grannfræðilegt fiskauga: endanlegar staðsetningar þar sem C deilir með núlli {#a17-topological-fisheye}

**Fyrir áhrifum:** eingöngu `@knowvah/dot-engine/topfish`, fyrir graf með einum hnút, graf þar sem allir hnútar liggja á einum stað eða á einni línu, eða graf með svo marga hnúta á einum stað að heilt nágrenni (allt að 41 atriði) hefur enga útbreiðslu.

**Hvað er ólíkt.** `rescale_layout_polar` í Smyrna (`lib/topfish/rescale_layout.c`) deilir með hæð uppsetningarinnar og með meðallengd leggja umhverfis hvert atriði og gefur NaN eða óendanlegt þegar önnur þeirra er 0. Yfirfærslan gefur alltaf endanlegar staðsetningar innan svæðisins. Hún sýnir líka brennipunktinn sem sjálfstætt atriði þegar fleiri en `fineNodes` hnútar liggja á honum, þar sem C getur sameinað hann. Fjögur atriði hafa engin áhrif á hvaða myndir eru réttar en gera myndir yfirfærslunnar ólíkar tiltekinni keyrslu Smyrna: röð nágranna (röð C fylgir minnisvistföngum), valið milli tveggja hornalína punkta á hring, slembitölurnar (fastar hér) og svæðið, sem er ekki skorið niður í heilar tölur.

**Hvers vegna samþykkt.** Skoðari getur ekki teiknað hnút á NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) telur upp hvern mun með ástæðu. `test/topfish/oracle.test.ts` ber hvert skref saman við C og festir fyrir hvaða gröf C gefur enga endanlega staðsetningu; `src/topfish/topfish.test.ts` athugar staðsetningar yfirfærslunnar á sömu gröfum.

### A18. Að fjarlægja skörun: Delaunay-leggir punkta á einum hring — LOKAÐ {#a18-delaunay-edges}

Lokað með [U13](#u13): véfréttin fylgir nú sömu reglum og yfirfærslan ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)) og allar 14 samþykktu xdot-línurnar standast, eins og `json`-, imagemap- og `plain`-línur þeirra. Engin færsla er eftir. Frá 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) og þar til þá tók yfirfærslan hornalínuna frá þeim lægst númeraða af fjórum punktum á hring, þar sem innbyggða forritið tók þá sem GTS vildi svo til að ná til, og yfirfærslan hélt leggjum kúpta hjúpsins sem GTS sleppti. [Samanburðarsíðan](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) geymir frásögnina.

---

## Meðfylgjandi upstream-lagfæringar (U-röðin) {#u-series}

Samræmisvéfréttin er graphviz 16.1.3 auk bótanna í
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Lagfæring U1 var sameinuð upstream eftir 16.1.3-merkið, sem `e0c59b69a` (graphviz 17.0.0).
Meðfylgjandi bótin er nú það sameinaða commit, tínt (cherry-pick) ofan á 16.1.3-
merkið.
Lína kemst aðeins í U-röðina þegar upstream-sameiningarbeiðni hennar hefur verið lögð fram
(ADR-0003, D2); bótin fylgir þaðan í frá og yfirfærslan fylgir lagfæringu
C. Lagfæring sem er aðeins til sem grein eða issue í fork er áfram þar sem hún er
(til dæmis undir A15 eða hluta 10). U-færsla er ekki samþykkt frávik:
yfirfærslan og bætta véfréttin eru sammála og bótinni er sleppt þegar lagfæringin
nær útgáfu sem við festum.

U2 til U4 voru teknar með 2026-12-12, á undan yfirfærslunni
([#374](https://github.com/knowvah/dot-engine/issues/374)). Yfirfærslan fylgir U2
frá [#376](https://github.com/knowvah/dot-engine/issues/376), U3 frá
[#377](https://github.com/knowvah/dot-engine/issues/377) og U4 frá
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Lagfæring | Upstream (MR/issue) | Bót | Staða | Sleppt þegar |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` í `-Tplain` og `-Tplain-ext` les ekki lengur losað minni þegar það prentar merki sem þarf ekki gæsalappir ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | sameinuð upstream (17.0.0), tekin með á 16.1.3 | festingin færist í útgáfu sem inniheldur `e0c59b69a` |
| U2 {#u2} | Hnútur sem er bæði í klasa og þrepamengi fer úr klasanum hvort þeirra sem kemur fyrr í inntakinu, svo klasar og þrepamengi eru ekki lengur sameinuð: `rank.c:collapse_sets` keyrir þrepamengin á undan klösunum. Breytir 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 og 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan fylgir henni frá [#376](https://github.com/knowvah/dot-engine/issues/376) | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U3 {#u3} | Mengi sem er bundið bæði við fyrsta og síðasta þrep er áfram á því fyrsta, með viðvörun, í stað þess að mynda hring (`trouble in init_rank`): `rank.c:minmax_edges`. Mengi er á fyrsta þrepinu sem `min` eða `source` og á því síðasta sem `max` eða `sink`. Breytir 1328 og 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan fylgir henni frá [#377](https://github.com/knowvah/dot-engine/issues/377) | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U4 {#u4} | `concentrate=true`: hausar sameinaðra leggja eru klipptir að eigin hnút, endurteknir leggir til og frá klösum eru teiknaðir einu sinni og leggjum í ólík tengi hnúts er ekki lengur sleppt. Breytir 2764, 2764_1, 2765, 2765_1 og graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan fylgir henni frá [#378](https://github.com/knowvah/dot-engine/issues/378) | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U5 {#u5} | neato losar ekki lengur marghyrning tvisvar, eða lekur, þegar leiðing staks leggs mistekst: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` án hækkunar þess á útgáfunúmeri viðbótar, `842a7cf1f`, `54fcdfaab`) | sameinuð upstream, tekin með á 16.1.3; aðeins minni, ekkert að yfirfæra | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U6 {#u6} | `mode=hier` með fleiri víddir en hnúta skrifar ekki lengur framhjá stefnuvigrunum: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan fylgir henni | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U7 {#u7} | `mode=KK` með `model=circuit` eða `model=mds` vísar í fylki sín eftir auðkenni hnúts, ekki raðnúmeri. `model=circuit` gefur nú rafrásaruppsetningu (circuit) á samhangandi grafi; áður varaði það alltaf við og notaði stystu leiðir: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan fylgir henni | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U8 {#u8} | fdp hreinsar bendana á afleidda hnúta þegar það losar afleidda grafið og losar það þegar uppsetning klasa mistekst: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | sameinuð upstream, tekin með á 16.1.3; yfirfærslan hreinsar þá líka, án breytingar á úttaki | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U9 {#u9} | `gvpack` heldur klasaklónum sínum utan inntaksfærslnanna og stöðvast aðeins við villur, ekki viðvaranir | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | sameinuð upstream, tekin með á 16.1.3; `gvpack` er ekki yfirfært | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U10 {#u10} | `TB_balance` leggur saman þyngdir leggja í 64 bitum: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | sameinuð upstream, tekin með á 16.1.3; ekkert að yfirfæra: yfirfærslan leggur þyngdir saman sem double-tölur, sem vefjast ekki | festingin færist í útgáfu sem inniheldur sameinuðu lagfæringuna |
| U11 {#u11} | Skörunarfjarlæging prism telur tvo hnúta skarast aðeins þegar þeir gera það. Frá Graphviz 12.0.0 töldust hvaða tveir hnútar sem er í svipaðri hæð, hversu langt sem var á milli þeirra, svo prism hélt þeim aðskildum og gat ekki minnkað uppsetningu sem hafði pláss. NaN-staðsetning fellir ekki lengur sópunina: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | lögð fram | útgáfa sem inniheldur hana er fest |
| U12 {#u12} | Endapunktur leggs sem námundunarskekkja setur rétt utan leiðingarmarghyrningsins (minna en 1e-6) fellir ekki lengur `Pshortestpath`: næsti þríhyrningur tekur við honum. Áður týndi dot leggnum og hinar vélarnar teiknuðu hann, og alla samsíða leggi, eftir einni varaleið: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` verður `area2`. Breytir graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record og tree-graphs-directed-structs á dot, og sumum af 2168_1 til 2168_4, 241_0, 241_1, 42 og tree-graphs-undirected-ngk10_4 á circo, twopi, neato, fdp og sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | lögð fram; yfirfærslan fylgir henni frá [#450](https://github.com/knowvah/dot-engine/issues/450) | útgáfa sem inniheldur hana er fest |
| U13 {#u13} | Delaunay-þríhyrningunin notar ekki lengur GTS. Hún er nákvæm, tekur hornalínuna frá lægst númeraða punktinum af punktum á einum hring og gefur sömu niðurstöðu í hverri keyrslu. Hún þjónar skörunarfjarlægingu prism, `smoothing` í sfdp og leiðingu leggja fram hjá hindrunum, þar sem aðrir þríhyrningar geta gefið aðra leið: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nýjar `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Bindur enda á A11 og A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` til `0036` | lögð fram (þrjár þær síðustu sem drög); yfirfærslan fylgir henni frá [#433](https://github.com/knowvah/dot-engine/issues/433) | útgáfa sem inniheldur hana er fest |

**Saga U1.** Fram að bót 0001 var losaða merkið samþykktur véfréttargalli
(flokkur A4, „canon() use-after-free“). `canon` (`lib/common/output.c`) sleppti
`agstrdup`-tilvísuninni áður en það skilaði strengnum, svo innbyggða forritið prentaði
tómt merki eða rusl fyrir texta eins og `\N` með öðrum texta á eftir. Yfirfærslan
prentaði rétta textann. Bætta véfréttin prentar þann texta líka. Af þeim 64
samþykktu `plain`-færslum sem hvíldu á því eru 57 felldar úr gildi: hvert id á hverri
vél nema `graphs-b56`. `graphs-b56`-færslurnar 7 stóðu eftir, með nýrri ástæðu:
innbyggða forritið skrifar hrátt Latin-1-bæti merkisins undir `charset=latin1` og yfirfærslan
prentaði UTF-8. #207 felldi þær 7 úr gildi líka: með bætainntaki skrifar yfirfærslan sama
hráa bætið ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upprunaverkefnið lagaði gallann við rótina: sameinaða `e0c59b69a` lætur
`agstrcanon` (`lib/cgraph/write.c`) alltaf skila biðminni kallandans, og í
16.1.3 kom það commit í stað upphaflegu `output.c`-bótarinnar.

## Yfirfærslur fyrir 16.1.1 í bið {#pending-16-1-1-ports}

Véfréttin færðist úr graphviz 16.1.0 í 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Hver upstream-breyting hér að neðan færir sum id frá yfirfærslunni, sem þar fylgir enn 16.1.0, þar til breytingin hefur verið yfirfærð. Fjöldatölurnar koma úr flokkun endurgrunnlínunnar (`plans/graphviz-16-1-1-rebaseline/classification/`), sem rakti hverja dómbreytingu milli véfréttanna tveggja til orsakar. Þetta eru ekki samþykkt frávik: hvert þeirra er opið verk í sínu issue.

| issue | upstream-breyting | id sem færðust í 16.1.1 | vélar |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` sleppir röð þar sem innkomandi flatar brúnir eru bundnar | 34 könnunar-id conformant → diverged (23) eða structural-match (11), þar á meðal `2368` og `2592`; `2854_1` og `2855` hanga ekki lengur í upprunalega forritinu og eru nú conformant. Golden-skrár: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` og 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; id-in 34 hverfa einnig úr hverri vélarferð, sem tekur conformant id könnunarinnar |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-hlutaröðun úr libc `rand()` | 6: circo `1658` (nú villa í véfréttinni), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` skrifar brúnir á eftir hnútum búks, í sköpunarröð | 2: `1514`, `1581` | `-Tdot`, `-Txdot` úttak |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | láta útlitið mistakast þegar hjálparbrún er of löng | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` telur merktar ónálægar `other`-brúnir fyrir abomination-röðina | 1: `2723` (upprunalega forritið hrundi í 16.1.0; nú skilar það útgildi 1 með SVG, sem yfirfærslan býr ekki enn til) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | hafna slóð þar sem allir kassar eru úrkynjaðir | 1: `2778` (sama mynstur og `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | óskjalfesta eigindin `compact` er fjarlægð | ekkert id í safninu; golden-skrár `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | afgangurinn af hegðunarbreytingum 16.1.1 | engin í safninu eða golden-skrám | — |

Inntök sem ná til hverrar breytingar eru rakin í [#148](https://github.com/knowvah/dot-engine/issues/148).

**Staða í graphviz 16.1.2:** hvert issue í þessari töflu er lokað og breytingin
yfirfærð. Taflan er varðveitt sem saga. 34 id úr #158, 4 úr #160, `2783` (#164) og 14
inntök sem 16.1.1 bætti við eru aftur conformant á `dot` og komin aftur í allar yfirferðir.

## Yfirfærslur í 16.1.2 {#pending-16-1-2-ports}

Véfréttin færðist úr graphviz 16.1.1 í 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Flokkun endurgrunnlínunnar
(`plans/graphviz-16-1-2-rebaseline/classification/`) rakti hverja niðurstöðu sem
breyttist til orsakar. Aðeins tvær upstream-breytingar hreyfa niðurstöðu í safninu: teiknunarsleppan,
sem lýst er í næsta kafla, og `mapc`-breytingin. Hvorug er
samþykkt frávik. `mapc`-breytingin hefur verið yfirfærð
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` flettir nú upp
nafni endapunkts leggs í klasavörpuninni og heldur klasanum þegar
`is_a_cluster` gildir, svo endapunktur sem nefnir klasa með `cluster=true` eða klasa með
annarri há- og lágstafasetningu verður klasaleggur, eins og í innbyggða forritinu. Eina id þess í safninu, fdp `2717`
(innbyggða forritið hrundi í 16.1.1 og teiknar í 16.1.2), hafði aukahnútinn
`domestic_cats`; það er nú jafnt meirihlutauppsetningu innbyggða forritsins á svg, xdot, `-Tdot`,
`plain` og `json`, og imagemap var þegar conformant. `2717` í innbyggða forritinu er
óákvarðandi: yfir 20 útdrætti á hverju sniði gefur það aðra af tveimur uppsetningum, meirihlutann
í 13 (`plain`) til 18 (`json`) þeirra
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Teiknunarsleppan hefur
ekki verið yfirfærð ([#299](https://github.com/knowvah/dot-engine/issues/299)): yfirfærslan
heldur hegðun libgvc og teiknar eftir uppsetningarvillu. 26 `dot`-könnunarid hennar
og 5 vélaid eru villur í véfrétt, og 3 golden hennar halda
tilvísun sinni úr 16.1.1; sjá [teiknunarsleppa í 16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 bætir við sjö inntökum. [#298](https://github.com/knowvah/dot-engine/issues/298)
tók sex þeirra inn í safnið: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
og `2870_3`. `2762`, `2762_1`, `2764` og `2764_1` eru conformant á svg, xdot,
`-Tdot`, `plain`, `json` og imagemap; `2745` var teiknunarsleppa þar til
bætta véfréttin tók við graphviz!5211 ([U3](#u3)). `2764` og
`2764_1` eru inntök upprunaverkefnisins fyrir varaleið `conc_slope` þegar hnútur hefur enga
inn- eða útleggi, sem [#301](https://github.com/knowvah/dot-engine/issues/301)
yfirfærði: á þessum tveimur inntökum þvingaði yfirfærslan þá lokahalla eins leggs
eins og 16.1.2 gerir, og teikningin var sú sama, af því að sá bútur leiðarinnar
sem hallinn mótar liggur inni í haushnútnum. Ekkert úttak breyttist þá á 21
`concentrate=true`-inntökum safnsins (126 línur id og sniða á `dot`), þeirra
þar með töldum. Frá graphviz!5212 ([U4](#u4)) er endurtekni leggurinn sem náði
varaleiðinni ekki leiddur, svo hvorugt inntakið nær henni lengur.
`2870_3` kastaði villu í yfirfærslunni þar til [#300](https://github.com/knowvah/dot-engine/issues/300)
yfirfærði breytinguna sem lagaði það í innbyggða forritinu (`flat_edges` sleppir lykkjum í
`other`-skönnuninni, svo merkt lykkja í þrepi 0 bætir ekki lengur við tómu þrepi); það er
nú conformant á sömu sex sniðum. Það sjöunda, `2760`, var
sett í sóttkví sem `oracle-crash`: innbyggða 16.1.2 deyr með segmentation fault á
því og upprunaverkefnið merkir próf þess sem væntanlega bilun. Bætta 16.1.3-
véfréttin teiknar það ([U2](#u2)) og yfirfærslan er jöfn henni á sömu sex sniðum
frá [#376](https://github.com/knowvah/dot-engine/issues/376), svo
[#357](https://github.com/knowvah/dot-engine/issues/357) tók það inn.
Óbreytt 16.1.3 deyr enn með segmentation fault á því.

[#298](https://github.com/knowvah/dot-engine/issues/298) tók líka inn sex
inntök sem voru í sóttkví sem `oracle-crash` en fella ekki véfréttina:
`2746`, `2761`, `2761_1` og þrjár skrár utan
`tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` og
`tree-graphs-directed-structs`. Innbyggða 16.1.2 lýkur með 1 á hverju þeirra með
uppsetningarvillu, svo öll sex voru teiknunarsleppur; `2761` og `2761_1` teiknast frá því að véfréttin
fékk [U2](#u2), og `tree-*`-id-in þrjú frá því hún fékk [U12](#u12).

**Staða í graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
og [#314](https://github.com/knowvah/dot-engine/issues/314) eru lokuð og yfirfærð, og [#299](https://github.com/knowvah/dot-engine/issues/299) er lokað án
yfirfærslu (teiknunarsleppan, næsti kafli).

## Yfirfærslur í 16.1.3 {#pending-16-1-3-ports}

Véfréttin færðist úr graphviz 16.1.2 í 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Flokkun endurgrunnlínunnar
(`plans/graphviz-16-1-3-rebaseline/classification/`) rakti hverja niðurstöðu sem
breyttist til orsakar: breyting í 16.1.3, yfirfærsluinnlegg á main, úrelt skrá
eða breytileiki í innbyggða forritinu. Tvær upstream-breytingar færa niðurstöðu í safninu. Hvorug er
samþykkt frávik; hvor um sig er opin vinna á sínu issue, rakin frá
[#363](https://github.com/knowvah/dot-engine/issues/363), nema lína hennar segi
að hún hafi verið yfirfærð.

| issue | upstream-breyting | id sem færðust í 16.1.3 | vélar |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` og `init_job_pagination` mettast (`f9c0849b3`, `9602a6669`) | 2: `2783` og `2784`, conformant → structural-match í `dot`-könnuninni. Bæði fóru úr öllum yfirferðum (56 raðir). Yfirfært: bæði eru aftur jöfn innbyggða forritinu á `dot` og töflurnar breytast við næstu könnun | `dot`; allar yfirferðir véla missa þau |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` og `genPorts` í fdp raða hnútum eftir `ND_id` (`eb0eda57c`, upstream 2879) | 10 raðir á 7 id, öll óákvörðuð í véfrétt í 16.1.2 og ákvarðandi nú. `1652`, `2108`, `2371` og `2475_2` standast; `2475_1` víkur vegna reks lausnarans; á `json` er `share-b124` conformant og `tree-doc-infosrc-plugins` samþykkt. Yfirfærslan raðar nú þegar eftir stofnun, eins og 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | mettun þyngdar í `basic_merge` (#359: yfirfært, með afganginum af `basic_merge` og `merge_oneway`. Graf þar sem sameinuð þyngd fór yfir INT_MAX kastaði villu og teiknast nú. Hinar þyngdarsummurnar vefjast eins og í innbyggða forritinu frá [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, `group`-stuðullinn og `merge` í newrank. Summa sem vefst í neikvæða þyngd kastar villunni um 32-bita mörkin, þar sem innbyggða forritið hrynur eða lýkur með 1; sjá [#397](https://github.com/knowvah/dot-engine/issues/397)); textaaðgerðir `_background`; `parseString` og undanskilin bakstrik (#361: þáttunin er yfirfærð, með [#330](https://github.com/knowvah/dot-engine/issues/330); textaaðgerðirnar sem hún matar í `_background` eru ekki teiknaðar fyrr en #360); `pack` les `sortv` sem óundirritað (#365: yfirfært. Neikvætt `sortv` vefst nú og raðar einingu sinni síðast, eins og innbyggða forritið gerir; yfirfærslan las það áður sem 0 og raðaði því fyrst. Lesturinn fylgir libc á macOS, sem les í mesta lagi 512 stafi af tölunni en glibc ekki, svo véfrétt smíðuð á Linux les lengra `sortv` á annan hátt. Einingar dot fá `sortv` aðeins úr `_cc_<n>`-hlutneti notanda, sem yfirfærslan endurnýtir ekki enn, [#349](https://github.com/knowvah/dot-engine/issues/349)) | ekkert í yfirferðum safnsins eða golden-skrám | `dot`; xdot; xdot; `pack` |

### Inntök 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 bætir við sjö inntökum: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` og `xdot_slash_span`. Þau voru í sóttkví sem `pending-input`
þar til [#357](https://github.com/knowvah/dot-engine/issues/357) tók þau inn,
ásamt `2760` (fyrri kafli).

- **Conformant á `dot`:** sex þeirra og `2760` eru jöfn bættu 16.1.3 innbyggðu útgáfunni
  á svg, xdot, `-Tdot`, `plain`, `json` og imagemap.
  - `2753` og `2754` eru sama inntakið tvisvar: `flat_edges` með `nslimit1=0`.
  - `2880` notar `splines=ortho`.
  - `xdot_span` og `xdot_slash_span` teikna enga `T`-aðgerð hvorugum megin.
    Seinna skref upprunaverkefnisins fyrir `xdot_slash_span` (`neato -n1`) bíður
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` á `dot`:** innbyggða forritið lýkur með 1 án úttaks. Lokin koma úr
  safninu, ekki úr teiknunarsleppu `dot`-skipunarinnar (næsti kafli):
  `lib/common/ns.c:x_cutval` tilkynnir `Error: overflow when computing edge
  weight sum` og hættir. Yfirfærslan prentar sömu línu og kastar
  `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Því lesist
  könnunarlína þess `oracle-error`.
- **Aðrar vélar:** á hinum sjö vélunum eru öll átta id jöfn innbyggða forritinu
  á sömu sex sniðum, nema þessi:

| id | vél | munur | orsök | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | þríhyrningurinn er teiknaður í annarri stefnu | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` í `spring_electrical_embedding` námundar næstum-jafntefli á ólíkan hátt í libm á macOS og í `pow` yfirfærslunnar; `pcp_rotate` breytir rekinu í snúning | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | staðsetningar reka um í mesta lagi 0.037 pt | A1, sama `pow`-næstum-jafntefli | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Id-in átta hafa engar könnunar- eða yfirferðarlínur enn. Þau koma inn í könnunina og
yfirferðirnar við næstu fullu keyrslu umsjónarmanns. Flokkunin er
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Teiknunarsleppa í 16.1.2 (ekki yfirfærð, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 heldur sleppunni; tölurnar í þessum kafla eru við 16.1.3.

Frá graphviz 16.1.2 teiknar skipunin `dot` ekki þegar uppsetningin tilkynnti
villu (upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): hún lýkur með 1 og skrifar
ekkert. Graphviz 16.1.1 lauk líka með 1 en skrifaði hálfuppsetta skjalið.
Yfirfærslan teiknar þessi inntök enn, eins og 16.1.1 gerði.

Umsjónarmaðurinn úrskurðaði um [#299](https://github.com/knowvah/dot-engine/issues/299):
ekki yfirfært. Við uppsetningarvillu (`agerr` á villustigi) skrifar innbyggða `dot` 16.1.2
ekkert og lýkur með 1. Yfirfærslan teiknar teikninguna og tilkynnir villuna
í gegnum `console.error`, eða til fallsins sem sett var með `agseterrf`, eins og
`gvLayout` og síðan `gvRender` í libgvc gera. Teikning sem gerð er eftir tilkynnta
villu kemur úr uppsetningu sem mistókst hálfa leið, svo hún getur verið ófullkomin.

Forrit sem vill sleppu `dot` getur byggt hana á villutilkynningunni:
settu upp fall með `agseterrf`, teiknaðu, settu fyrra fallið aftur (kallið
skilar því) og fleygðu teikningunni þegar fallið fékk hlutann
`"Error"`. Hver skilaboð berast fallinu í hlutum: stigið (`"Error"`
eða `"Warning"`), síðan `": "`, síðan textinn. Fallið gildir fyrir allt ferlið,
ekki fyrir hverja teikningu, og kemur í stað stjórnborðsins: án falls fara villur til
`console.error` og viðvaranir til `console.warn`.

- Upstream-breytingin er í skipuninni, ekki í safninu. Í
  `cmd/dot/dot.c:main` (línur 70-77 í 16.1.2) kallar lykkjan yfir inntaksgröf
  á `agreseterrors()` eftir `gvLayoutJobs` og kallar aðeins á `gvRenderJobs`
  þegar það skilar 0. `-P`-greinin (`gvPluginsGraph`, línur 61-63) reiknar
  enn uppsetningu og teiknar án athugunarinnar.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) skilar hæsta villustigi sem
  `agerr` sá frá síðustu endurstillingu og hreinsar það, svo viðvörun sleppir ekki
  teikningunni en villa gerir það.
- Ekkert fall í söfnunum kallar á `agreseterrors`. Í 16.1.2 eru kallendur þess `dot`
  (`cmd/dot/dot.c:71` og `:75`) og Qt-viðmótið `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), tvö forrit.
- Forrit sem tengir libgvc og kallar á `gvLayout` og síðan `gvRender` fær því samt
  teikninguna eftir uppsetningarvillu. Yfirfærslan er safn og gerir það sem
  libgvc gerir.

Prófunarinntakið er `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| smíð | lokakóði | úttak | villutilkynning |
|---|---|---|---|
| innbyggt `dot` 16.1.2 bætt, `-Tsvg` | 1 | 0 bæti | stderr `Error: ordering 'bogus' not recognized.` |
| innbyggt `dot` 16.1.1 bætt, `-Tsvg` | 1 | 1306 bæti | sama línan |
| yfirfærslan, `renderSvg(src, 'dot')` | á ekki við | 1294 bæti, 2 hnútar | `console.error`: `Error: ordering 'bogus' not recognized.` |
| yfirfærslan, með falli sett með `agseterrf` | á ekki við | teikningin | fallið fær `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Án innbyggðs skjals er ekkert til að bera saman við, svo hver lína hér að neðan er
villa í véfrétt, ekki frávik og ekki samþykkt frávik. Ekki er hver
`oracle-error`-lína teiknunarsleppa: lok innbyggða forritsins á `2750` koma úr
safninu ([inntök 16.1.3](#inputs-16-1-3)), svo það er ekki í þessari töflu.

**`dot`-könnun, 26 id**, eftir fyrstu villu sem uppsetningin tilkynnir. 25 voru í
könnuninni í 16.1.1 (öll conformant nema `2781` og `2781_1`, sem voru
structural-match). Það eina sem eftir er var tekið inn af
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Endurkeyrsla
könnunarinnar í 16.1.3 skráir það sem villu í véfrétt.

| fyrsta villa | id |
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

Fjögur id til viðbótar, `1581`, `2761`, `2761_1` og `2825`, voru í töflunni
(`install_in_rank`, og `rebuild_vlists: lead is null for rank 1`) þar til
bætta véfréttin tók við graphviz!5195 ([U2](#u2)). Innbyggða forritið teiknar öll fjögur nú og
yfirfærslan er jöfn því frá [#376](https://github.com/knowvah/dot-engine/issues/376). Könnunarlínur
þeirra verða villur í véfrétt fram að næstu fullu könnun. Á `2761` og `2761_1` kastaði
yfirfærslan áður villu, af því að uppsetning pakkaðrar einingar hunsar misheppnað
skref í fækkun skurðpunkta ([#235](https://github.com/knowvah/dot-engine/issues/235)). Sú
eyða er enn opin í kóðanum, en ekkert þekkt inntak nær henni lengur.

Tvö id til viðbótar, `1328` og `2745`, voru í `trouble in init_rank`-línunni þar til
bætta véfréttin tók við graphviz!5211 ([U3](#u3)). Innbyggða forritið teiknar bæði nú, með
viðvörun, og yfirfærslan er jöfn því frá
[#377](https://github.com/knowvah/dot-engine/issues/377). Könnunarlínur þeirra verða
villur í véfrétt fram að næstu fullu könnun.

Fjögur id til viðbótar, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` og `tree-graphs-directed-structs`, voru í
`Pshortestpath failed`-línunni þar til bætta véfréttin tók við graphviz!5265
([U12](#u12)). Innbyggða forritið leiðir record-tengilegg þeirra nú og yfirfærslan er jöfn því
frá [#450](https://github.com/knowvah/dot-engine/issues/450). Könnunarlínur þeirra
verða villur í véfrétt fram að næstu fullu könnun. `1332` og `2470` mistakast enn,
báðum megin: `triangulation failed` kemur fyrst og þríhyrningarnir sem búnir voru til fram
að því eru 9.8 og 450 pt frá endapunktinum.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Frá
[#302](https://github.com/knowvah/dot-engine/issues/302) tilkynnir yfirfærslan
`in routesplines, Proutespline failed` og `lost 00 1 edge` fyrir `2746` eins og innbyggða forritið, og
skrifar samt skjal þar sem innbyggða forritið skrifar ekkert (teiknunarsleppan, ekki
yfirfærð, [#299](https://github.com/knowvah/dot-engine/issues/299));
prófið er `src/layout/dot/proutespline-fail-2746.test.ts`.

Fimm id til viðbótar, `1879`, `2619`, `2821_0`, `2821_1` og `2821_2`, voru talin í
myndalínunni þar til
[#314](https://github.com/knowvah/dot-engine/issues/314): prófunarumgjörðin keyrði innbyggða forritið
úr rót hugbúnaðarsafnsins, þar sem myndirnar sem inntök þeirra nefna finnast ekki.
Innbyggða forritið keyrir nú úr rót safnsins, eins og prófunarsafn upprunaverkefnisins gerir, og
vinnslurnar í yfirfærslunni stærðarmæla myndir eins og innbyggða forritið
(`test/corpus/corpus-image-sizer.ts`). Endurkeyrsla könnunarinnar í 16.1.3 fann öll
fimm conformant og þau gengu aftur inn í allar yfirferðir.

**Allar aðrar yfirferðir.** Yfirferðirnar `-Tdot`, xdot, `json`, imagemap og `plain` og
allar sjö vélayfirferðirnar sækja id sín í conformant-mengi könnunarinnar. Af
þeim 29 könnuðu id sem hættu að teiknast í 16.1.2 (þau 25 hér að ofan, og `1328`,
`1581`, `2825` og `graphs-structs`, sem teiknast aftur) voru 16 í því mengi, svo þau 16 eru
ekki lengur yfirfarin á neinni vél eða sniði: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` og
`graphs-structs`. Samþykktar færslur þeirra í skrám hverrar vélar hafa verið
felldar niður. Flest þeirra teiknast enn í innbyggða forritinu á hinum vélunum (89 af
112 pörum id og vélar), svo vélarnar missa þekju sem þær gætu haldið.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` og `2619` voru líka utan yfirferðanna fram að #314 og gengu aftur inn í þær við
endurkeyrsluna í 16.1.3; `1328`, `1581`, `2825` og `graphs-structs` ganga aftur inn í þær við
næstu fullu könnun.

**Á vélinni sjálfri, 5 id** (xdot-, `json`-, imagemap- og `plain`-línur, öll
stóðust í 16.1.1):

| vél | id | villa |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (yfirfærslan prentar þessa ekki enn, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Skrár yfir villur í véfrétt merkja þessi fimm `native-crash`, af því að
flokkarinn hefur engan annan flokk fyrir „allar tilraunir mistókust“; innbyggða forritið lýkur með 1 án
úttaks og hrynur ekki.

**Golden, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` og
`pt-issue-31-zuduxu` halda tilvísun sinni úr graphviz 16.1.1, af því að 16.1.2 og
16.1.3 skrifa enga (`test/golden/inputs/PROVENANCE.md`).

## Rakinn langur hali (eigindir og jaðartilvik í `dot`) {#tracked-long-tail-dot-attribute-edge-case}

Við **sjálfgefin gildi** passar `dot`-vélin við C-keyrsluskrána innan þröngra ákvarðandi
vikmarka á golden-safninu (dómurinn `conformant`; sjá athugasemdina efst).
Það sem eftir stendur er **langi halinn af eigindum og
jaðartilvikum** — sögulega erfiði hluti hverrar Graphviz-yfirfærslu. Ólíkt
samþykktu fráviki hér að ofan *verða* þessi lokuð; þau eru rakin lifandi, með
talningum, í
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Flokkur | Hvað er ólíkt |
|---|---|
| **path-structure** | Splínuleiðing leggja í tilteknum stillingum (t.d. sum tilvik með láréttum leggjum og þéttum göngum). |
| **element-count** | Eiginleiki sem gefur út fleiri/færri SVG-frumefni en C í tilteknum grafum. |
| **color-stroke** | Munur á útgáfu útlínu/fyllingar fyrir tilteknar stíleigindir. |
| **parser-gap** | Fáein DOT-inntök sem þáttarinn tekur ekki enn að fullu við. |

Ef grafið þitt notar aðeins algengar eigindir og `dot`-vélina ertu nær örugglega
á leið samsvörunar innan ákvarðandi vikmarka. Ef uppsetning lítur rangt út skaltu athuga `PARITY-dot.md` fyrir
þann inntaksflokk — líklega er það rakin færsla með lagfæringarverkefni sem er fest við véfréttina,
ekki óþekkt.

> **Athugasemd um textadrifin tilvik.** Flokkur textamælingar (A2) er lokaður —
> ekkert `dot`-graf er lengur samþykkt undir honum. Graf sem situr á
> structural-match í dag er rakin eyða, ekki munur á leturmælikvörðum.

### Örvaoddar gagnstæðra leggja við `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Þegar `concentrate=true` sameinar andsamsíða par (`A->B; B->A`) í einn
eftirlifandi legg verður sá leggur að teikna örvarodd á **báðum** endum. Þetta er nú
yfirfært (greinin `conc_opp_flag` í `arrow_flags`; sjá
`src/common/splines-clip.ts:arrowFlags`), svo `graphs-b135`, `167` og `2087`
passa (`element-count`-fráviki vegna örvarodds sem vantaði og aukaáhrif þess á óklippta splínu,
`@d`, eru bæði horfin).

Sum concentrate-graf **halda sérstökum, fyrri afgangi** sem lagfæringin á
örvaroddum tekur **ekki** á — það er munur á **x-hnitum** hnúta
(x-netsímplex / áttavitahöfn), ekki galli í örvaroddum:

- **`graphs-b15`, `graphs-b69`** — stóru record-/klasa-„lyftu“-grafin.
  Concentrate virkjast og sameinar rétt; afgangurinn er ~1pt munur á x hnúta
  sem magnast upp í mun á `element-count`/splínu `@d`. Útgáfa örvaroddanna
  sjálf er nú rétt (b69 fær örvaroddamarghyrningana sem vantaði). Sjá
  athugasemd umboðsmanns `b69-concentrate-undermerge` fyrir rót x-hnitanna.
- **`1453`** — víkur enn vegna `element-count`-orsakar á efsta stigi sem er óskyld
  örvaroddinum í conc_opp_flag.
- **`2825`** — þegar þessi lagfæring á örvaroddum var gerð vék það vegna `element-count`-orsakar á efsta stigi
  óskyldrar conc_opp_flag (engin sameining andstæðra para
  er kveikt þar); síðan lokað með verkefninu fix-2825-rebuild-vlists,
  sjá A4 hér að ofan. Það reiknar uppsetningu án villu frá #376.

Þetta eru rakin x-hnita-/byggingaratriði, **ekki** gallar í örvaroddum.

### Eyður í uppsetningartrúnaði úr trúnaðarverkefni 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Trúnaðarverkefni 2.0 lét óyfirfærð eigindagildi mistakast hátt (sjá töfluna
`UNSUPPORTED_FEATURE` í
[Villur og undantekningar](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Það skildi eftir eftirfarandi, skráð í `plans/v2-fidelity/decision-journal.md`.

**Hátt.** Aðeins `label_scheme=1` og `3` í sfdp með `overlap=prism` eða `false`, þar sem
innbyggða forritið hrynur ([hér að neðan](#native-crashes-port-gaps)).

**Þekktar eyður, enn hljóðar.** Yfirfærslan teiknar þetta án villu og
er ólík innbyggðu Graphviz. Fundið af verkefninu `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); ekki samþykkt frávik.

- **Viðvörunin „Unrecognized overlap value“ frá `getAdjustMode` er ekki gefin út.**
- **Hornpunktar snúinna marghyrninga geta verið ólíkir innbyggðu í síðustu bitum
  (óhjákvæmilegt: stærðfræðisafn hýsilsins).** `poly_init` stefnir hvern hornpunkt með
  `atan2`, `hypot`, `sin` og `cos`. Með bita-eins inntaki skila libm á macOS og
  V8 ólíkum síðustu bitum (t.d. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` við næsta hornpunkt:
  libm `…fffd`, V8 `…fffe`), svo kassi með `orientation=20` fær hornpunkts-y
  `-18` í yfirfærslunni og `-17.999999999999996` í innbyggðu. Innbyggt Graphviz sjálft
  er breytilegt eftir libm á kerfinu, og vafri getur ekki kallað í það. Eigin
  reikningur yfirfærslunnar passar við C (röð `RADIANS` fest; 776 af 1664 sýnatökum á hornpunktahnitum
  eru bita-eins, hin eru ólík eingöngu vegna libm). Áhrif:
  `polyOverlap`-dómar um nákvæma snertingu geta flippað; með innbyggðum hornpunktum passar hver
  dómur.
- **sfdp getur verið ólíkt innbyggðu á macOS (óhjákvæmilegt: `pow` í libm hýsilsins).**
  Greint með tækjavæddu innbyggðu sfdp: stöður haldast bita-eins
  þar til einn fráhrindikraftsliður, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1` svo `pow(x, 2)`), skilar 1 ulp minna en `x*x` úr libm á macOS
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, rétt námundað
  `…396`; `pow(v, 2) != v*v` á macOS fyrir 20 af 16201 sýnatökugildum `v`). Það breytir
  `Fnorm` ítrunarinnar í síðasta bita; aðlögunarkæling sfdp magnar það
  upp í ólíka (oft speglaða) uppsetningu. `armPow` í yfirfærslunni er `pow` úr
  optimized-routines hjá ARM (glibc ≥ 2.28), þ.e. það sem Graphviz á Linux reiknar;
  macOS-véfréttin er sú sem sker sig úr. Útilokað: sáning (skýr gildi `start=`
  passa), `pcp_rotate` (sama inntak gefur sama úttak), stöður og
  aðdráttarliðurinn (bita-eins). Dæmi: stakur þríhyrningur `a--b; a--c; b--c`
  við sjálfgefið sáðgildi.
- **fdp getur verið ólíkt innbyggðu vegna `cos`/`sin` í libm hýsilsins.** fdp
  fylgir Graphviz eftir 15.0.0 (fráhrinding eftir hypot-fjarlægð, `Mlimit`), þar
  sem `hypot` í libm hýsilsins er endurgert bita fyrir bita
  (`src/common/libm-hypot.ts`, 0 frávik á 400k sýnum). `atan2` á stöðum
  klasahafna (`layout.c:getEdgeList`, `tlayout.c:initPositions`) er reiknað rétt
  námundað (`src/common/libm-atan2.ts`, 0 skekkjur á 100k sýnum), sem fellur
  saman við libm macOS nema á þeim fátíðu inntökum þar sem macOS námundar ekki
  rétt (um 0,4% slembiinntaka; `windows-KW91` og `share-b106` rekast á eitt).
  `conc_slope` í dot (`splines.c`, með `concentrate=true`; í portinu
  `concSlope`) kallar á sama líkan fyrir fjögur `atan2`-köll sín frá
  [#370](https://github.com/knowvah/dot-engine/issues/370); öll önnur
  `atan2`-köll nota `Math.atan2`.
  `cos`/`sin` við staðsetningu hafna (`T_Wd * cos(alpha)`) eru ekki líkönuð
  (úrskurður í #209), og 1 ulp munur þar milli libm macOS og
  `Math.cos`/`Math.sin` í V8 færir enn uppsetninguna: á macOS er
  `cos(-2.3840764867756761)` 1 ulp frá gildi V8, og kraftalykkja fdp magnar það
  upp í um 3 tommur. Golden-inntakið `parallel-cluster-ldbxtried` og
  safnlínurnar `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` og `tree-doc-dotguide-compound` (eitt `bb` klasa
  hliðrað um 1.6e-14) víkja frá af þeirri ástæðu einni: með gildum macOS
  sprautuðum inn jafngilda þær innbyggðu (graphviz 16.1.3).
- **Jafntefli í VPSC fylgja sköpunarröð, ekki hrúguvistfangi.** Innbyggða `IncVPSC::splitBlocks` gengur í gegnum `std::set<Block*>` sem er raðað eftir hrúguvistfangi á meðan það setur inn í það, og `CmpNodePos` sker úr um jafnar staðsetningar eftir vistfangi, svo innbyggt úttak fyrir `overlap=vpsc|ipsep` og takmarkað `mode=ipsep` er breytilegt milli keyrslna þegar staðsetningar eru jafnar (eitt tilvik gaf 21 mismunandi niðurstöðu í 300 keyrslum). Gáttin raðar jafnteflum eftir sköpunarröð og heimsækir alltaf nýja kubba, svo úttak hennar er ákvarðandi. Jafntefli sópunarviðburða fylgja libc++: gáttin inniheldur gátt á `std::sort` þess, svo jafnteflisröðin samsvarar innbyggðu. Hún jafngildir sýnatekinni innbyggðri keyrslu í jafnteflistilvikunum sem voru athuguð. Tilvikið með 40 hnútum (`dir1 n40`), sem áður samsvaraði engri af 29 sýnatekinni innbyggðum niðurstöðum, er skýrt: í 332 innbyggðum keyrslum gaf `libvpsc.a` véfréttarinnar 17 mismunandi úttök, en innbyggt afrit sem raðar aðeins `Blocks` eftir sköpunarvísi gaf 1 í 332, og gáttin er bita fyrir bita eins og það. Vistfangaröð kubba er allur munurinn í því tilviki; fullyrðingin er mæld aðeins á `dir1 n40` (eftirfylgni 110).

### `dim`, `dimen` og `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato og sfdp raða út í `dim` víddum í öllum hömum, takmarkað við `MAXDIM` (10) í C. `dim=3` eitt og sér raðar í 3-D en skrifar 2 hnit; `dimen=3` eitt og sér stillir `dim` á 3 og skrifar 3; `dim=11 dimen=11` skrifar 10. Z-hnitið er aðeins aðgengilegt í gegnum eigindin `pos` og `z`; `getLayout` er óbreytt. fdp, circo, twopi, osage og patchwork haldast 2-D, eins og C þvingar. `mode=hier` yfir 2-D byrjar á uppröðun með (`dim`-1) víddir í gegnum `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), sem er portað; `mode=hier` gráfur án stefndrar brúnar eða án stigveldis er nú teiknaður í stað þess að kasta villu. `mode=major start=self` kastar enn villu. Teiknigrein `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) er ekki portuð: hún krefst tækis sem teiknar z, og ekkert hér gerir það.

### Hrun í innfædda og breytileiki eftir hrúguvistföngum (hluti 10) {#native-crashes-and-heap-address-variation-part-10}

Hver liður segir hvað innfædda gerir og hvað portið gerir.

- **`mode=hier dim=3` með `len=0.001`.** Innfædda deyr af merki: 3 af 8 keyrslum með 19 hnúta (SIGBUS) og 8 af 8 með 27 hnúta (SIGBUS, SIGSEGV, SIGTRAP). Staflinn er `mfm_alloc` undir `stress_majorization_kD_mkernel`, sem sýnir hrúguspillingu; nákvæmur staður er ekki sannaður. Portið teiknar, og þar sem innfædda lifir af (19 hnútar, 5 af 8 keyrslum) er það bæta-eins.
- **Önnur uppröðun fdp á sama grafi breytist í innfædda með hrúguvistföngum.** `deriveGraph` og `genPorts` bera saman hnútabendla (`lib/fdpgen/layout.c:466,501,637`). Yfir 12 innfæddar keyrslur hvor fellur teikning 2 af `graphs-fdp` sem `plain` í 2 flokka (1 og 11 keyrslur) og `1581` sem `dot` í 2 flokka (8 og 4 keyrslur); portið er bæta-eins og 1 keyrslu flokkur `plain` og innan 5e-13 frá 4 keyrslu flokki `dot`. Innfædda byggt með þessum þremur samanburðum á `ND_id` endurtekur sig 8 af 8 og er bæta-eins og portið á `plain`. Val eingöngu í portinu: innfædda `attach_attrs` endar á `undoClusterEdges` (`lib/common/output.c:403-404`). `json`- og `json0`-ritarar yfirfærslunnar afturkalla milliliðina áður en skrifað er, eins og C gerir; `dot`- og `xdot`-ritararnir lesa `__0:` milliliðina, svo hjá þeim keyrir afturköllunin við næsta umbrot, ekki við teikningu.
  Issue í fork: https://gitlab.com/knowvah/graphviz/-/work_items/4 (grein `fix/fdp-pointer-compare`).
- **neato á undirgrafi.** Innfædda hætti með 139 við uppröðun beggja hlutneta í því eina grafi sem var prófað, venjulegs hlutnets og klasa. Portið skilar úttaki.
- **`sep` eða `esep` án tölu.** Fyrir tómt gildi, bil eða stakt `+` skilar `sscanf` EOF,
  sem `parseFactor` (`lib/neatogen/adjust.c:1019`) telur heppnað: innfædda forritið
  heldur áfram með tvær ófrumstilltar tölur. Yfirfærslan les enga spássíu úr eigindinni,
  svo sjálfgefna spássían gildir.

### Hrun og hengingar innbyggða forritsins í yfirfærslunum 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` eða `3` með `overlap=prism` eða `false` (sfdp).** Innbyggða forritið
  hrynur í hverri keyrslu: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  skilur `x00` eftir sem null fyrir þessi skem, og `StressMajorizationSmoother_smooth`
  les það. Yfirfærslan kastar `UNSUPPORTED_FEATURE`. Skemin `2` og `4` teikna, en
  innbyggða forritið sjálft var breytilegt milli keyrslna á sumum gröfum þegar síðast var mælt, með GTS
  ([U13](#u13)).
- **`splines=compound` með legg sem byrjar inni í öðrum hnút (fdp).**
  Innbyggða forritinu lýkur aldrei: `Pobspath` (`lib/pathplan/cvt.c`) gengur til baka frá
  hnút sem hefur engan forvera og les `dad[-1]`. Yfirfærslan lýkur þeirri göngu og
  teiknar legginn.
- **Leggjaþyngdir þar sem skurðgildin fara yfir 2147483647 (dot).** Innbyggða forritið leggur skurðgildi saman
  í `int` (`treeupdate`, `lib/common/ns.c`). Þegar slík summa vefst lendir innbyggða forritið
  oft í endalausri lykkju eða hrynur. Yfirfærslan heldur nákvæmu summunni og teiknar
  grafið. Þar sem innbyggða forritið teiknar það líka voru þau tvö jöfn
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` með leggjamerkjum undir `neato -n2` eða `-n3`.** Innbyggða forritið les merkistexta
  sem það hefur þegar losað og hrynur. Yfirfærslan heldur merkjunum.

### Niðurstöður 11. hluta

- **Langir strengir í `xdot`- og `dot`-úttaki (lokað).** Upprunalega forritið brýtur gildi í gæsalöppum með öfugu skástriki í lok línu eftir 128 dálka, eða eftir `linelength` rótargrafsins þegar það er 0 eða að minnsta kosti 60 (`lib/cgraph/write.c:160-195,670-677`). Yfirfærslan brýtur nú strengi `_draw_`-fjölskyldunnar eins, bæti fyrir bæti eins og upprunalega forritið.
- **fdp `json` og `json0` með leggjum til klasa (lokað).** Upprunalega forritið afturkallar milliliði klasaleggja áður en json er skrifað (`lib/common/output.c:403`); yfirfærslan prentaði `__0:` milliliðina og afturkallar þá nú fyrst. Upprunalegt fdp 16.1.1 lauk með 139 á `2717` í öllum sniðum; 16.1.2 teiknar það, og frá
  [#303](https://github.com/knowvah/dot-engine/issues/303) er `json` yfirfærslunnar
  jafnt meirihlutauppsetningu innbyggða forritsins (`2717` þess var breytilegt milli tveggja í
  16.1.2; 16.1.3 gefur aðeins þá einu).
- **2-D `mode=sgd` (samþykkt, A1).** Yfirfærslan líkir eftir libm `hypot` frá macOS í `lib/neatogen/sgd.c:223` með `src/common/libm-hypot.ts`. Umbrotið víkur enn frá upprunalega forritinu í síðasta biti `exp` (`sgd.c:216`), um í mesta lagi 0,01 punkt á prófaða grafinu. Líkan af `exp` frá macOS er ekki á áætlun (#133, PR 119). Þegar tveir hnútar liðar falla saman er uppsetningin NaN, eins og hjá innbyggðu útgáfunni ([#208](https://github.com/knowvah/dot-engine/issues/208); sjá [A6b](#a6b-degenerate-nan-layout)).
- **Undirgraf teiknað á undan rót sinni, í fdp og osage (lokað).** Upprunalega forritið prentar geymd eigindagildi (síðari teikning heldur `_draw_`, `_ldraw_` og `xdotversion` fyrri teikningar), prentar `inf` og `nan` eins og printf í C og prófar splínukassa hvers leggjar gegn síðuklippingunni (`edge_in_box`, `lib/common/emit.c:2692`). Yfirfærslan gerir nú allt þrennt og jafnast á við upprunalega forritið, nema eitt jaðarkassagildi klasa við eigin rek fdp (1.6e-11 á móti -3.3e-11). Upprunalegt fdp breytist sjálft eftir hrúguvistföngum (`lib/fdpgen/layout.c:466,501,637`), þar með talin fyrsta teikning `graphs-fdp`, svo samanburðurinn notar upprunalega forritið án þessara samanburða. Aukaverkun er að `1581` sem svg fær tvo tóma `<g id="edgeN">` hópa fyrir merktar sjálflykkjur, eins og upprunalega forritið.

---

## Viljandi ekki yfirfært (utan markmiða) {#intentionally-not-ported-non-goals}

Þetta eru viljandi mörk umfangs, ekki gallar. Safnið miðar við **SVG**
(auk millitextasniðanna `json` / `xdot` / `dot` / `plain` / imagemap).

- **Önnur úttakssnið.** Punktamyndir (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  og myndræn/gagnvirk bakendi eru utan umfangs. Notaðu SVG-úttakið
  og umbreyttu síðar ef þú þarft punktamynd.
- **`page=`-síðuskipting fyrir SVG.** Innbyggt `dot` síðuskiptir SVG heldur ekki (SVG-
  tækið setur engan síðuskiptingarfána), svo `page=` gerir ekkert á þessari leið í báðum
  útfærslum — skjalfest hér aðeins vegna þess að það er algengur
  ruglingspunktur.
- **`gvpr`** (forskriftarmálið til graf-vinnslu) — utan umfangs.
- **C++-þægindaumbúðir** (`cgraph++`, `gvc++`) — C-API er yfirfært
  fyrst; hefðbundið TypeScript-þægindalag, ef óskað er, yrði
  sérstakur pakki.
- **`fontnames=svg|ps` í textamælingu í vafra.** Í vafra byggir
  canvas-mælirinn letur sitt úr fjölskyldulistanum `fontnames=native` fyrir
  PostScript-aliasið (`Times-Roman` → `Times, serif`), sama
  letur og SVG-útgefandinn teiknar sjálfgefið. `TextMeasurer` ber ekkert
  grafssamhengi, svo graf sem setja `fontnames=svg` eða `fontnames=ps` eru mæld
  gegn innbyggða listanum meðan SVG nefnir svg/ps-fjölskylduna. Aliasþyngdir
  sem CSS skilgreinir ekki (`book`, `demi`, `light`, `medium`, `roman`)
  eru gefnar út orðrétt, eins og í C; vafrar hunsa þær og teikna venjulega
  þyngd, og mælirinn mælir venjulega þyngd til að passa. Node-úttak
  verður ekki fyrir áhrifum (það notar aldrei canvas-mælinn).
- **Inntak með mörgum netum og `NULL` við tómt inntak.** `parse` og `renderSvg` lesa
  einn DOT-streng eins og `agmemread` í cgraph. Eftir lokasviga fyrsta netsins kallar
  `endgraph` (`lib/cgraph/grammar.y`) á `aglexeof` (`lib/cgraph/scan.l`), sem ýtir
  skráarlokamerki til baka, þannig að ekkert eftir þann sviga er orðgreint: textaleifar,
  óendaðir strengir eða athugasemdir og fleiri net eru hunsuð án villu eða viðvörunar.
  `dot` skipanalínuviðmótið kallar hins vegar aftur á `agread` og teiknar hvert net í
  skrá, þannig að skrá með tveimur netum gefur þar tvö SVG-skjöl en hér eitt (teiknun
  yfirfærslunnar passar við fyrsta skjal skipanalínuviðmótsins í gagnasafnsskrám með
  mörgum netum, `1845`, `2835` og `graphs-multi`, sem eru áfram í sóttkví). Til að
  teikna mörg net skal skipta upprunanum og kalla á `renderSvg` einu sinni fyrir hvert
  net. Fyrir tómt inntak eða inntak með eingöngu athugasemdum skilar `agmemread` `NULL`
  og skipanalínuviðmótið prentar ekkert; `parse` skilar þess í stað tómu óstefnugerðu
  neti og `renderSvg` teiknar það, því forritaskilin skila einu `Graph` og einu SVG í
  hverju kalli.
- **Að sleppa teikningunni eftir uppsetningarvillu.** Frá graphviz 16.1.2 skrifar
  skipunin `dot` ekkert og lýkur með 1 þegar uppsetningin tilkynnir villu. Ekkert fall
  í safninu gerir þetta, svo yfirfærslan teiknar eins og `gvLayout` og
  `gvRender` í libgvc gera og tilkynnir villuna í gegnum `console.error` eða `agseterrf`
  ([teiknunarsleppa í 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Vélrænt eingöngu innbyggt** skipt út fyrir vafraörugg jafngildi: kvikt
  íbótahlaðning (`dlopen`) er skipt út fyrir kyrrstæða skráningu véla/teiknara;
  skráakerfislestri (letur, myndir, stillingar) er skipt út fyrir
  endurkall frá kallanda (t.d. `setImageSizer`). Hegðun varðveitist; vélrænan er ólík.

- **Myndgerð og `imagepath` viðvaranir.** Mynd sem er aðeins þekkt í gegnum `setImageSizer` (án resolver-bæta) hefur enga gerð og prentar því ekki viðvörunina `No loadimage plugin`; upprunalega útgáfan les alltaf skrána og þekkir því alltaf gerðina. `GV_FILE_PATH` og `SERVER_NAME` eru ekki virt og gestgjafinn er aldrei spurður um `<dir>/<name>`-nafn `imagepath`.

---

## Að tilkynna frávik {#reporting-a-divergence}

Ef þú finnur úttak sem er ólíkt C og er **ekki** samþykkt frávik hér að ofan,
ekki í `PARITY-dot.md` og ekki utan markmiða, er það galli sem vert er að tilkynna — C-
frumkóðinn er skilgreiningin og ólistað frávik eru meðhöndluð sem gallar, ekki sem
samþykkt hegðun.
