---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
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

Þar sem úttakið *er* ólíkt fellur það í nákvæmlega einn af þremur flokkum:

1. **Samþykkt frávik** — munur sem við höfum rannsakað, skiljum til hlítar
   niður í rót og höfum **viljandi ákveðið að gera ekki samræmdan**. Hvert um sig er afmarkað,
   lýst og rökstutt hér á eftir. Þetta eru ekki gallar og þeim verður ekki
   „lagað“ án sérstakrar, sérafmarkaðrar ástæðu.
2. **Rekjanlegur langur hali** — þekktar eyður sem *verða* lokaðar, hver með
   leiðréttingu sem er fest við véfréttina. Þær eru raktar með lifandi talningum í
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Utan markmiða** — viljandi mörk umfangs (snið og vélrænar útfærslur sem við
   ætluðum aldrei að endurskapa).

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
yfirferðunum og er varðveitt sem saga). Tvær CI-prófanir koma í veg fyrir að þessi listi úreldist án þess að nokkur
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
raunveruleg A1/A9-tilvik, og `neato`/`fdp`/`sfdp` eru nú í 99.9/97.3/69.0%
innan 0.5pt frá innbyggðu á 942 atriða heildinni (graphviz 16.1.3, mælt fyrir #336), sem þýðir að yfirfærða
reikningsaðferðin (`fma.ts`, `arm-pow.ts`, samstilltur slembitölugjafi) heldur fyrir flest graf —
og hvert eitt afgangsfráviksauðkenni á 942 atriða heildinni er rakið sérstaklega með innsprautun (rek lausnara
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
fyrir `PARITY-dot.md` á dot-ferlinum.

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

**Innfædda forritið endurtekur ekki þessa leggi (2026-12-13, #336).** Innfædda forritið
teiknar `Z->I` og `i->Z` á tvo eða þrjá vegu milli keyrslna, því GTS raðar leggjum eftir
úthlutunarvistfangi. Frá #336 er einn leggur rangur í yfirfærslunni þar sem þeir voru
tveir, mælt á móti þeirri teikningu sem innfædda forritið gerir oftast; á móti keyrslu
sem teiknar `Z->I` beinan er yfirfærslan verri en áður. Textinn hér að ofan lýsir
stöðunni fyrir #336. Óskað er eftir úrskurði í
[#391](https://github.com/knowvah/dot-engine/issues/391).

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

Sama stjarnan víkur einnig frá á `circo`-brautinni (samþykkt 2026-10-16, 599
frávik í teikniaðgerðum, mest 0.71pt). Yfirfærslan líkir eftir FMA-samdrætti og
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
í þessu skjali. Núverandi talningar gegn graphviz 16.1.3 (942 atriða heild; árangurshlutfall sleppir
inntaki sem C-véfréttin getur ekki teiknað og inntaki þar sem úttak upprunalega forritsins
breytist milli keyrslna, samkvæmt [Samræmi](./conformance.md)):

| vél | könnuð | innan ±0.5pt | ósamræmd | villa í yfirfærslu / tímamörk | villa í véfrétt | véfrétt ekki ákvörðuð |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9%) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3%) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0%) | 292 | 0 | 0 | 1 |

Óákvörðuð inntök, þar sem úttak upprunalega forritsins breytist milli keyrslna, eru ekki talin með í hverju árangurshlutfalli: 3 hjá `fdp`, 1 hjá hvorri `neato` og `sfdp`. Graphviz 16.1.3 raðar hnútum `fdp` eftir stofnun ([#362](https://github.com/knowvah/dot-engine/issues/362)), sem gerði fimm af átta hjá `fdp` í 16.1.2 ákvarðandi. Fjögur þeirra standast nú og `2475_1` víkur vegna reks lausnarans. Yfirfærsluvilla `fdp` er `1879` (`splines=compound`: leiðing leggja sem forðast klasa er ekki yfirfærð, [#354](https://github.com/knowvah/dot-engine/issues/354)). Það gekk aftur inn í yfirferðirnar þegar könnunin var keyrð aftur í 16.1.3: frá [#314](https://github.com/knowvah/dot-engine/issues/314) keyrir innbyggða forritið úr rót safnsins, þar sem það finnur myndina. `neato` og `sfdp` hafa enga yfirfærsluvillu. `2783`, yfirfærsluvillan á hverri vél í 16.1.2 ([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)), fór úr öllum yfirferðum í 16.1.3 ([#358](https://github.com/knowvah/dot-engine/issues/358)). Fjórar af sjö villum `fdp` í véfrétt eru [teiknunarsleppan](#render-skip-16-1-2) á `fdp` sjálfu.

(Heildin stækkaði úr 933 í 942 í graphviz 16.1.3 án breytingar á yfirfærslunni. 11 id komu inn í conformant-mengi `dot`-könnunarinnar: `1367` (bætanákvæmt inntak, `678646ad`), fimm id úr #314 sem innbyggða forritið finnur nú myndir fyrir, og fimm inntök sem #298 tók inn. `2783` og `2784` fóru út (#358).)

(Heildin stækkaði úr 898 í 933 í graphviz 16.1.2 án breytingar á yfirfærslunni: 53 id sem fyrri lagfæringar á yfirfærslunni höfðu þegar gert conformant komu inn í yfirferðirnar þegar `dot`-könnunin var keyrð aftur, og 18 id teiknunarsleppunnar fóru út.)

(Árangurshlutfall `fdp` hækkaði frá 77.5%
vegna þess að fyrri innsetta yfirferðin var á undan stöðu yfirfærslunnar í fyrra
verkefni.
Árangurshlutfall `neato` hækkaði úr 90.5% þegar samrunnu stress-kjarnarnir úr
sundurliðun 16.1 náðu til kD-slóðar framleiðslu (eftirfylgni eftir 16.1, hluti 5, T15):
83 auðkenni sem höfðu vikið vegna reks lausnarans standast nú, þar á meðal áður
samþykktur afgangur fyrir einstakt auðkenni `2619_2`, en samþykkt hans er afturkölluð;
í graphviz 16.1.2 voru auðkennin tvö í `neato` utan ±0.5pt `2784` (A10) og `2371` (A1-rek);
í 16.1.3 er `2784` farið úr yfirferðunum og `2371` er eina auðkennið.)

(Fyrsta yfirferðin, 2026-07-11 við 762 atriði, mældi 263/311/260 innan
±0.5pt — stökkið í núverandi hlutföll kom frá lagfæringum fyrir einstök auðkenni sem hafa lent síðan,
einkum óyfirfærðri meðhöndlun `user_pos`/`P_SET` í neato, sameiningu
vélarræsingar og lagfæringunni á `setEdgeType` (fjölvi á móti falli).)

Ólíkt fyrstu yfirferð er hver fráviksröð á 942 atriða heildinni rakin sérstaklega
gagnvart graphviz 16.1.3: innsprautunarverkfærið (`test/corpus/attribute-divergence.ts`)
matar yfirfærsluna á `ND_pos` véfréttarinnar fyrir leiðingu og ber saman á ný, og
hvert núverandi fráviksauðkenni er `drift-exonerated` (leiðing og úttak yfirfærslunnar
endurskapa véfréttina nákvæmlega þegar rek lausnarans er fjarlægt) nema fdp `2717` ([yfirfærsla fyrir 16.1.2 í bið](#pending-16-1-2-ports)), fdp `1436`
([#211](https://github.com/knowvah/dot-engine/issues/211): sjö undirgraf þess bera sama nafn, svo verkfærið getur ekki staðsett
kassa þeirra) og sfdp `graphs-clustlabel` ([#315](https://github.com/knowvah/dot-engine/issues/315)). Raðirnar sex í fdp, `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` og `2769_2`, sýna `drift-exonerated` en
eru ákvarðandi gallinn [#224](https://github.com/knowvah/dot-engine/issues/224); þær eru ekki samþykktar undir A1.
Eitt er sérstaklega samþykktur afgangur fyrir einstakt auðkenni: libm-`pow`-rek hýsilsins í sfdp
`241_0` (endurgreint í T28; inndælingarlína þess er `drift-exonerated` frá `12dddc48`). NaN-útlit sfdp `2556` var annar afgangur; það er jafngilt innbyggðu útgáfunni frá [#208](https://github.com/knowvah/dot-engine/issues/208) og samþykki þess er dregið til baka ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` stenst síðan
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

**Hvar rek sfdp-lausnarans byrjar (hluti 10, T2).** Tækjabúin innfædd útgáfa af sfdp, rakin á móti portinu á litlum id-um, víkur fyrst í síðasta bita `pow(dist, 1-p)` í fráhrindikraftinum (`lib/sfdpgen/spring_electrical.c:625,617`; portið `spring-electrical.ts:260`). Í `flatedge` gefur `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` `...8811p+2` í innfædda og `...8812p+2` í portinu; `graphs-p` og `1767` byrja eins. Aðlögunarkæling magnar bitann: hann nær `x[0]` í ítrun 5, `max|dx|` er 2.4e-9 í ítrun 100 og 3.9e-5 í 200, og skrefið snýst í ítrun 244. Tvær stýrðar keyrslur staðfesta þetta. Með bitum innfædda nákvæmlega í þessum 8 köllum er 62090 lína rakning `flatedge` eins, og með raunverulegu `pow` macOS á bak við Node-API viðbót hafa 288 af 292 id-um sem stóðust ekki bita-eins rakningar (hin 4, öll `overlap=false`, eru aðeins ólík við `xfinal`). Röð aðgerða og samruni í lausnaranum, margþrepa hlutanum, quadtree og gisnum kóða voru útilokuð. Þetta er libm gestgjafans, samþykkt undir A1 (sjá `pow`-liðinn í lista yfir þekktar eyður hér á eftir); `src/` breyttist ekki, svo tölurnar haldast 632 af 929. Tilraunin sem aðeins keyrði á macOS náði um 923 af 929; hún mælir `pow` véfréttarinnar og er ekki eitthvað sem bókasafnið getur gert á hverjum gestgjafa. `Math.pow` í fráhrindikraftinum stenst 153 af þessum 292 en lætur 6 id sem standast í dag versna, svo hún var ekki tekin í notkun. Sfdp-röð töflunnar er jöfn röðinni í [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 1 frábrugðið plús 291 samþykkt gefur 292 hjá graphviz 16.1.3, og eitt id (`linux.x86-neatosplines_neato`) er þar skráð sem óákvarðandi hjá véfréttinni.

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
> sleppir nú teiknun þegar umbrotið tilkynnir villu, svo `1581`, `1939`, `2470`,
> `2471`, `2796`, `2825` og `graphs-structs` eru villur í véfrétt í könnuninni,
> ekki conformant- eða diverged-raðir; `1435` er óbreytt. Yfirfærslan teiknar þau
> enn eins og lýst er hér á eftir. Sjá [teiknunarsleppa í
> 16.1.2](#render-skip-16-1-2). Textinn hér á eftir lýsir ástandinu fram að graphviz 16.1.1.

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
setur upp eftirlifandi graf sitt í heild — það bil er enn opið. Úttak véfréttarinnar
fyrir `1581` er rusl úr endurheimt án merkingar sem upprunaverkefnið skilgreinir. Gögn:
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
eru enn ósamþykkt drög (síðast breytt 2026-03-20). `graphs-structs` er
hinn forni flokkur taps á hafnarleggjum í leiðingu record-hnúta (#102/#242/#274/#1323) sem stöðug
útgáfa graphviz 15.0.0 teiknar rétt — afturför í véfrétt úr þróunarsmíð.

**Hvað C gerir.** Í `init_rank`-meðlimunum (`2796`, `2471`, `1939`)
lokar hjálparnet innbyggðs dot fyrir x-hnit stefndum hring í gegnum
skorðuleggi klasaveggja; `init_rank` þess
([`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146))
getur ekki skannað alla hnúta, prentar `Error: trouble in init_rank`, og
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

**Fyrir áhrifum:** `1367` (diverged, maxΔ 0 — nákvæmlega einn byggingarlegur munur).

**Hvað er ólíkt.** Inntaksskráin inniheldur nakið UTF-8-eftirfylgdarbæti (`0x80`)
inni í hnútaheiti. C meðhöndlar nakin eftirfylgdarbæti 0x80–0xBF sem „gild
tákn sem standa fyrir sig sjálf“ (`lib/common/utils.c:1200-1207`, engin
viðvörun), og `<title>`-texti hnútaheitis sleppir stafasettsumbreytingu alfarið
(bæti úr `agnameof` renna beint í `gvputs_xml`). SVG véfréttarinnar inniheldur því
hrábætið og er **ekki gilt UTF-8** þrátt fyrir yfirlýsta
kóðun. Yfirfærslan afkóðar ógilt UTF-8-inntak með latin1-varaleið
(`0x80 → U+0080`) og skilar vel mótuðu UTF-8 (`\xc2\x80`).

**Hvers vegna samþykkt.** Inntaks-/úttaksmörk yfirfærslunnar eru JS-strengir (vafrasafn).
Hrátt ógilt bæti kemst ekki hring í gegnum skilagildi `renderSvg` sem er strengur;
að passa bæti C þýddi að skemma úttakskóðun fyrir hvern
notanda. latin1-varaleiðin speglar eigin endurheimtarsemantík C, „treated as Latin-1“
(`utils.c:1249`). Þetta er takmörkun fyrir neðan kóðann —
framsetningarlagið — ekki flytjanleg hegðun sem við neituðum að yfirfæra.
Allt annað í 1367 er samræmt: fjöldi frumefna (23 polyline /
103 text / 44 polygon / 24 path) og öll hnit passa eftir
lagfæringuna á decorate (T6).

**Það sama gildir um HTML-`SIDES`-viðvaranir.** `sidesfn` (`lib/common/htmllex.c`)
varar einu sinni við hverju bæti gildisins sem er ekki `l`, `t`, `r` eða `b`. Það
prentar bætið með `%c` og undirritað `char`-gildi þess með `%d`. Fyrir staf sem er
ekki ASCII (`é` er `0xC3 0xA9`) skrifar upprunalega útgáfan tvö stök bæti, svo
stderr hennar er heldur ekki gilt UTF-8. Yfirfærslan prentar sömu tvær viðvaranirnar
með sömu tölum (`-61`, `-87`). Þar sem viðvaranir hennar eru JS-strengir sýnir hún
hvert bæti sem stafinn með þann Latin-1 kóðapunkt (`Ã`, `©`).

**Sama gildir um sumar tölulegar stafatilvísanir í merkjum.** `htmlEntityUTF8` (`lib/common/utils.c`) skrifar sjálft gildi tilvísunar sem eitt til þrjú bæti. Fyrir `&#127;`, `&#2047;`, staðgengil (`&#55296;` til `&#57343;`) og hvert gildi yfir `0xFFFF` (`&#128512;` gefur `FF 98 80`) eru þessi bæti ekki gilt UTF-8 og upprunalega útgáfan skrifar þau óbreytt. Portið skrifar stafinn sem tilvísunin nefnir. Breidd texta er metin fyrir hvert bæti, svo breidd merkisins getur líka verið önnur. HTML-merki verða ekki fyrir áhrifum: expat afkóðar tilvísanir þeirra í gilt UTF-8.

**Gögn.**
Samanburðarsíða fyrir [`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(teikning hlið við hlið + sönnunarskrá).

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
verið yfirfærð upp á nýtt í mynd C. Öll 42.432 föngnu köll á `Proutespline` fyrir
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

**Hermd undantekning (ekki samþykkt): `triang.c:ccw`.** Einn sameiningarstaður
ER endurskapaður bita fyrir bita í stað þess að vera samþykktur: `ccw` í pathplan
þýðist í `fnmul`+`fmadd` (nákvæm fyrri margfeldi − námundað seinna), svo
fyrirspurnarpunktur bita-jafn endapunkti striks prófast sem ISCW/ISCCW í stað
ISON. `shortest.c:pointintri` hafnar þá endapunktum sem eru hornpunktar marghyrnings
(„destination point not in any triangle“) og `makeMultiSpline` hverfur aftur
í einfalda leiðingu fyrir hvern samrunninn tveggja-hring — stór, stakræn
hegðun um allt safnið sem yfirfærslan verður að passa. Ólíkt stöðunum `solve3`/`poly_init`
hér að ofan (djúpt inni í þýddum segðartrjám, lagfæring hrakin) er `ccw`
eitt sjálfstætt þýtt fall með skýra merkingu, svo
`src/pathplan/triang.ts` hermir eftir því: einföld tvöföld-nákvæmni hraðleið með
varfærinni skekkjumörkun þar sem einföld og sameinuð formerki sanna að séu sammála, og
nákvæm Dekker-margfeldi + tvíundar-BigInt leið fyrir tilvik nærri núlli.

---

### A9. libm-hornaföll með 1 ULP → flipp á CDT-jafntefli á einum hring (`circo`/`twopi` multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Flokkur.** `Math.sin`/`Math.cos` í V8 eru ekki bita-eins og `sin`/`cos` í Apple libm
(sannað: 1 ULP ósamkomulag við `2π·4.5/8`, eitt af átta
hornum sporöskjuhindrunar). Námundun hornafalla í V8 fer einnig eftir örgjörvanum og útgáfu Node: við það horn skila Node 22–26 á arm64 gildinu sem er 1 ULP frá, en Node 26 á x64 og Node 20 á arm64 skila rétt námunduðu gildi. Göngurnar og RCA í þessari skrá voru keyrðar við hlið véfréttarinnar á macOS arm64 hýsli hennar. Horn umritaðs 8-hyrnings í `makeObstacle`
erfa þann ULP, svo hnit inntaks þríhyrningaleiðarans eru ólík
véfréttarinnar um ≤6e-14. Samhverfar uppsetningar (jafnstórir hnútar í þrepi/hring) gera
ferhyrninga leiðarans **nákvæmlega á einum hring** í raunverulegri reikningslist, svo nákvæma
innhringsforsendan situr á hnífsegg: inntaks-ULP flippar formerki hennar,
hornalína þvingaðrar Delaunay-þríhyrningunar flippar, og gangamarghyrningurinn sem mistekst í
`Pshortestpath` í véfréttinni („destination point not in any triangle“ →
varaleið með einfaldri splínu) tekst í yfirfærslunni (eða öfugt). Splínurnar sem
koma út eru ólíkar um ~0.2–0.5pt. Systkini (nú lokuðu) **A3**/**A8**: óhjákvæmileg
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
(`triang.ts` í pathplan): gangabilun þess ræðst af FMA-hafnaðri
endapunktahöfnun hornpunkta í `pointintri`, sem yfirfærslan endurskapar nú
bita fyrir bita, svo ULP-jafntefli CDT-hornalínunnar kemur þar ekki lengur fram.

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

**circo `2475_2` og `2095_1` — jafntefli í `hypot` fyrir næsta hnút á einum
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

**osage `1855` — fp-contract-útstrikun á hindrunarhornpunktum.** Aðgreint frá twopi-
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
2026-07-11; full rótargreining: `.agent-notes/osage-spline-family-rca.md`.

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

**xdot-vélaferill sfdp — `241_0` (endurflokkað A9 → A1, 2026-10-23).** <a id="a9-sfdp-fp-ties"></a> xdot-vélaferill sfdp (`parity-sfdp.json`,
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
  einnig `241_0` í circo conformant). Það sem eftir stendur er A1-rek.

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
er A1-drift frá T28 (sjá hér að ofan). `sfdp.42` er **ekki** hluti af þessum flokki:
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
athugasemdina um `2095` endurflokkað hér að ofan).

**sfdp `2168_3` — Apple-libm `sin` 1 ULP í `poly_init` (lokað, óafturkræft).** **Áhrif:** sfdp `2168_3` (aðeins stderr: portið skrifar eina auka `Pshortestpath`-viðvörun; yfirferð xdot-vélaferils stenst, þar sem báðar hliðar falla aftur á beinar línur). **Hvað er ólíkt:** `shapes.c:2329` reiknar `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); fyrir gamma = 1.0092081171617377 skilar macOS-libm 0.8464104077694533, V8 rétt námunduðu gildi 0.8464104077694532 (1 ULP). Munurinn berst til multispline-beinisins (`neatosplines.c:428,444` → `multispline.c:598`) sem beinispunktur 10/18, y 28.391789367446776 á móti …78; samhringlaga trapisan (punktar 9, 10, 15, 16) er þá þríhyrningaskipt með öðrum Delaunay-hornalínu, svo gangapólýgon brúnar 1 er ólíkt og `Pshortestpath` mistekst á pólýgoni portsins. **Hvers vegna samþykkt:** stýrð tilraun sem sprautar aðeins inn þessu `sin`-gildi gerir stderr, þríhyrninga, pólýgon og xdot eins og upprunalega (`atan2` eitt og sér gerir það ekki); sfdp-staðsetningar eru bitajafnar og incircle-umsögnin, pathplan, `makeObstacle`-hypot og reikniröð útlínuhringsins voru útilokuð. Til að ná samræmi þarf bitnákvæmt líkan af `sin` hjá Apple, sem frumkóði er ekki opinber; enginn færanlegur kóði getur endurgert það (sömu mörk og fordæmið `arm-pow.ts`). **Sönnunargögn:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), lína 2026-10-20 T13.

---

### A10. Stærðarmörk V8 `Map` í pökkun marghyrningasamsetninga (`2784`, fimm vélar sem byggja á pökkun) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Staða í graphviz 16.1.3: engin virk færsla.** Breyting 16.1.3 á blaðsíðuskiptingu ([#358](https://github.com/knowvah/dot-engine/issues/358), `lib/common/emit.c:init_job_pagination`) gerir `2783` og `2784` að structural-match í `dot`-könnuninni, svo þau fóru úr conformant-menginu og öllum yfirferðum, og skráarfærslur þeirra eru afturkallaðar. Mörkin sjálf eru óbreytt og gilda aftur ef þau snúa aftur í yfirferðirnar. Afgangur þessa kafla lýsir graphviz 16.1.2.

**Fyrir áhrifum:** `2784` og `2783` á `circo`, `twopi`, `neato`, `fdp` og `sfdp`.
Yfirfærslan kastar villu í xdot-, `json`- og imagemap-yfirferðum allra fimm vélanna.
Í `plain`-yfirferðunum lýkur innbyggða véfréttin sjálf ekki innan 300 s tímaramma
yfirferðarinnar, svo þær línur eru villur í véfrétt (`2783` á `sfdp` `plain-ext`
er undantekningin: innbyggða forritið lýkur en yfirfærslan kastar villu).
Innbyggða forritið er 180 til 410 s með þessi inntök, svo `json`- eða
imagemap-lína getur einnig birst sem villa í véfrétt þegar vélin er undir álagi.
Á `dot`, `osage` og `patchwork` standast bæði.

`2783` hefur sömu gerð og `2784` og kom inn í yfirferðirnar í graphviz 16.1.2. Þær
15 yfirfærsluvillulínur hafa enga færslu í skrá enn, svo mælaborðin sýna þær sem
ósamþykktar yfirfærsluvillur; það gera líka `json`-línur `2784` á `twopi`, `neato`, `fdp` og
`sfdp`.

**Hvað gerist.** `lib/pack/pack.c` skráir reitina sem hluti tekur upp í `PointSet`.
Fyrir `2784` (einn hnútur sem er 3e16 pt hár, `splines="ortho"`) þarf trúr
heiltölureikningur `step`/staðsetningar 2.011.656.764 reiti; innbyggða 16.1.0 lýkur
á 482 s með 67.3 GB í minni (101 GB hámark). `PointSet` yfirfærslunnar er
JavaScript-`Map`, sem V8 takmarkar við 2^24 færslur, svo það kastar `Map maximum
size exceeded`.

**Hvers vegna samþykkt.** Takmörkun á keyrsluumhverfi fyrir neðan kóðann, ekki
rökgat; orsökin er trúr reikningur `97fcccd8` (fyrir hann reiknaði yfirfærslan
litla, ranga uppsetningu og náði aldrei mörkunum). Samþykkta niðurstaðan er kastað
villa fremur en `diverged`-dómur, svo færslurnar í
`accepted-divergences-engines.json`, `accepted-divergences-json.json` og
`accepted-divergences-map.json` tilgreina `verdict: "port-error"` með
`errIncludes: "Map maximum size exceeded"`: þær samþykkja villu í yfirfærslu aðeins
þegar hún ber þessi skilaboð. Önnur bilun á `2784` kæmi fram sem ósamþykkt bilun,
og `registry-staleness.test.ts` myndi merkja færsluna sem úrelta. Sönnunargögn:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

### A11. Röð Delaunay-flata í GTS við úrkynjað inntak — óafturkræf {#a11-gts-delaunay-face-order-on-degenerate-input}

**Fyrir áhrifum:** Útlit sem þríhyrningaskipta í gegnum GTS (`lib/neatogen/delaunay.c`; 16.1-véfréttin tengir GTS 0.7.6) þegar inntakið er úrkynjað: punktar á jöðrum eða samhringlaga net.

**Hvað er ólíkt.** Portið númerar Delaunay-fleti og raðar nágrönnum hvers flatar (`neigh`) eftir sköpunarröð. Upprunalega GTS númerar fleti í `GHashTable`-röð: `closest_face` fer yfir töflu með bendi sem lykil, þannig að auðkenni flata og nágrannaröð ráðast af heap-vistföngum og breytast milli keyrslna. Allt sem leitt er af flataröðinni getur því verið frábrugðið tiltekinni upprunalegri keyrslu.

**Hvers vegna samþykkt.** Ekkert ákvarðandi markmið er til. 60 keyrslur upprunalega tvíundarskráarinnar á einu úrkynjuðu inntaki gáfu 22 ólík úttök, jafnvel með ASLR slökkt og `MallocNanoZone=0`; breytileikinn er eiginleiki véfréttarinnar undir kóðanum, ekki galli í portinu. Berðu fleti saman eftir hornpunktamengi, ekki auðkenni. Sönnun: GTS-athugasemdir úr hluta 3 (`.agent-notes/post-16-1-followups-3.md`, „GTS face vertex order and nondeterminism“).

### A12. Ekkert forskeytið `<stdin>: ` á lesgreinarvillum {#a12-no-stdin-prefix-on-lexer-errors}

**Fyrir áhrifum:** DOT-setningafræðivillur sem lesgreinirinn (`aagerror`) tilkynnir á stderr.

**Hvað er ólíkt.** Upprunalega `dot`-skipanalínuforritið skrifar `<stdin>: syntax error in line N …` þegar það les staðalinntak; portið skrifar sömu skilaboð án forskeytisins `<stdin>: `.

**Hvers vegna samþykkt.** `aagerror` (`lib/cgraph/scan.l:157`) bætir `InputFile: ` við aðeins þegar `InputFile` er stillt. Skipanalínuforritið stillir það á `<stdin>` við lestur staðalinntaks; safninngangurinn `agmemread`, sem portið speglar, skilur það eftir óstillt og skrifar ekkert forskeyti. Portið hefur ekkert skipanalínuforrit, svo ekkert er að tilkynna. stderr-könnunin normalíserar forskeytið við samanburð.

### A13. Leyst fyllilitur í endurspilun `_background` (svg) {#a13-freed-fill-in-the-background-replay}

**Fyrir áhrifum:** svg-úttak fyrir inntak með handskrifuðu `_background` (eða `_draw_` grafsins) þar sem fyrsta fyllta aðgerðin hefur engan eigin fyllilit, á grafi með litasveigju-`bgcolor` eins og `bgcolor="red:blue"`.

**Hvað er ólíkt.** Upprunalega útgáfan skrifar `fill=""` á þá aðgerð; gáttin skrifar fyrsta lit litasveigjunnar. xdot leysist í RGBA og er sammála gáttinni, svo aðeins svg er ólíkt.

**Hvers vegna samþykkt.** `emit_background` losar `clrs[0]` (`lib/common/emit.c:1518`) á meðan fyllistaða svg bendir enn á það (`gvrender_resolve_color` heldur `color->u.string = name`, `lib/gvc/gvrender.c:193`), svo upprunalega úttakið er losað minni, ekki litur; það var `fill=""` í öllum 8 af 8 mældum keyrslum. Gáttin skrifar litinn sem C ætlaði. Ekkert inntak í safninu nær hingað; `src/gvc/emit-xdot.test.ts` festir það.

### A14. Einn hjálparleggur fyrir hvert par systkinaklasa (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Fyrir áhrifum:** `2475_1` á `dot`, graf með 5.711 systkinaklösum. Undir sjálfgefnu heap-minni V8 (4.192 MB á viðmiðunarvélinni) endar teiknun yfirfærslunnar í `JavaScript heap out of memory`, svo dot-könnunin gefur þessu eina auðkenni stærra heap-minni (`PORT_HEAP_MB` í `test/corpus/survey.ts`).

**Hvað gerist.** `separate_subclust` (`lib/dotgen/position.c:454`) bætir einum hjálparlegg við skorðugrafið fyrir x-hnitið fyrir hvert par systkinaklasa þar sem `rank`-bilin skarast, og þeir haldast allir úthlutaðir fram að `remove_aux_edges`. Í `2475_1` skarast hvert par: 16.304.905 leggir. Innbyggða 16.1.0 notar um 423 B í hvern og nær hámarki í 8,41 GB í minni. Yfirfærslan byggir sömu leggi í sömu röð (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Hvers vegna samþykkt.** Vöxturinn er C-algrímsins sjálfs, í öðru veldi af fjölda systkinaklasa, og hámark innbyggðu útgáfunnar eitt og sér er tvöfalt sjálfgefið heap-minni V8. Eigin hlutur yfirfærslunnar er horfinn: hjálparleggur kostaði áður 995 B, því hver þeirra bar að auki tvo `Port`-hluti og tómt eiginda-`Map`; nú kostar hann 458 B. Í töflunni er `cN` fyrstu N klasarnir í `2475_1`, og hver reitur gefur hámark minnisnotkunar og keyrslutíma.

| Inntak | Klasapör | Innbyggt 16.1.0 | Yfirfærslan fyrir lagfæringu | Yfirfærslan |
|---|---:|---|---|---|
| c400 | 79.800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319.600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1.279.200 | 844 MB, 35 s | 2.424 MB, 131 s | 1.621 MB, 131 s |
| `2475_1` | 16.304.905 | 8,41 GB, 1.412 s | `JavaScript heap out of memory` | 10,15 GB, 4.197 s, `conformant` |

Sönnunargögn: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Litastrengir escape-aðir í svg `fill=` og `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Fyrir áhrifum:** svg-úttak fyrir litalista þar sem fyrsta stak er þekkt litaheiti og síðari stök innihalda `"`, `&`, `<` eða `>`, á fyllingu punktahnúts eða fyllingu örvaroddar, til dæmis `fillcolor="red:\" onclick=\"x"`.

**Hvað er ólíkt.** Fyrir svg heldur þekkt litaheiti öllum listastrengnum og upprunalega útgáfan skrifar hann óunninn í eigindina (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), svo `"` lýkur eigindinni og `onclick="x"` verður sjálfstæð eigind: `<ellipse fill="red:" onclick="x" …>`. Gáttin XML-escape-ar strenginn: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Textafylling (`svg_textspan`) er escape-uð á sama hátt. Litastrengur án þessara fjögurra stafa er skrifaður bæti fyrir bæti eins og upprunalega útgáfan skrifar hann.

**Hvers vegna samþykkt.** Þetta er öryggisleiðrétting, gerð með úrskurði umsjónarmanns (#319, 2026-12-11) í stað reglu ADR-0003 um að aðeins flutt upstream-leiðrétting megi breyta hegðun gáttarinnar: úttak upprunalegu útgáfunnar leyfir ótraustu DOT að bæta eigindum, svo sem atburðameðhöndlurum, við SVG. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` festir escape-aða úttakið fyrir könnunina `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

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

## Yfirfærslur fyrir 16.1.2 í bið {#pending-16-1-2-ports}

Véfréttin færðist úr graphviz 16.1.1 í 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Flokkun endurgrunnlínunnar
(`plans/graphviz-16-1-2-rebaseline/classification/`) rakti hverja niðurstöðu sem
breyttist til orsakar. Aðeins tvær upstream-breytingar hreyfa niðurstöðu í safninu:
teiknunarsleppan, sem lýst er í næsta hluta, og `mapc`-breytingin hér að neðan. Þetta eru ekki
samþykkt frávik: hvert þeirra er opið verk í sínu issue.

| issue | upstream-breyting | id sem færðust í 16.1.2 | vélar |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` ákveður hvort undirgraf er klasi með `is_a_cluster`, ekki eftir `cluster`-nafnforskeytinu | 1: `2717`. Innbyggða forritið hrundi í 16.1.1 og teiknar í 16.1.2; yfirfærslan bætir enn við hnútnum `domestic_cats` og víkur frá í xdot-, `json`- og `plain`-yfirferðum (imagemap er conformant) | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | `dot` sleppir teiknun þegar umbrotið tilkynnir villu | 34 id í könnun, 5 id véla og 3 golden: sjá [teiknunarsleppa í 16.1.2](#render-skip-16-1-2) | allar |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` sleppir lykkjum í `other`-skönnuninni | ekkert í yfirfarna safninu | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | `conc_slope` grípur til varagildis þegar hnútur hefur enga inn- eða útleggi | ekkert í yfirfarna safninu | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | `reallyroutespline` mistekst þegar enginn skiptipunktur finnst | ekkert í yfirfarna safninu (inntakið `2746` í sóttkví hrynur ekki lengur í innbyggða forritinu; nú er það teiknunarsleppa) | allar |

Inntökin sjö sem 16.1.2 bætir við (`2745`, `2760`, `2762`, `2762_1`, `2764`, `2764_1`,
`2870_3`) eru í sóttkví sem `pending-input` og eru ekki yfirfarin fyrr en
[#298](https://github.com/knowvah/dot-engine/issues/298) tekur þau inn.

**Staða í graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) og [#314](https://github.com/knowvah/dot-engine/issues/314) eru lokuð og yfirfærð, og [#299](https://github.com/knowvah/dot-engine/issues/299) er lokað án yfirfærslu (teiknunarsleppan, næsti kafli).

## Yfirfærslur í 16.1.3 {#pending-16-1-3-ports}

Véfréttin færðist úr graphviz 16.1.2 í 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Flokkun endurgrunnlínunnar (`plans/graphviz-16-1-3-rebaseline/classification/`) rakti hverja niðurstöðu sem breyttist til orsakar: breytingar í 16.1.3, yfirfærsluinnleggs á main, úreltrar skrár eða breytileika í innbyggða forritinu. Tvær upstream-breytingar færa niðurstöðu í safninu. Hvorug er samþykkt frávik; hvor um sig er opin vinna á sínu issue, rakin frá [#363](https://github.com/knowvah/dot-engine/issues/363).

| issue | upstream-breyting | id sem færðust í 16.1.3 | vélar |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` og `init_job_pagination` mettast (`f9c0849b3`, `9602a6669`) | 2: `2783` og `2784`, conformant → structural-match í `dot`-könnuninni. Bæði fara úr öllum yfirferðum (56 raðir) | `dot`; allar yfirferðir véla missa þau |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` og `genPorts` í fdp raða hnútum eftir `ND_id` (`eb0eda57c`, upstream 2879) | 10 raðir á 7 id, öll óákvörðuð í véfrétt í 16.1.2 og ákvarðandi nú. `1652`, `2108`, `2371` og `2475_2` standast; `2475_1` víkur vegna reks lausnarans; á `json` er `share-b124` conformant og `tree-doc-infosrc-plugins` samþykkt. Yfirfærslan raðar nú þegar eftir stofnun, eins og 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | mettun þyngdar í `basic_merge`; textaaðgerðir `_background`; `parseString` og undanskilin bakstrik; `pack` les `sortv` sem óundirritað | ekkert í könnunum safnsins eða golden-skrám | `dot`; xdot; xdot; `pack` |

Graphviz 16.1.3 bætir við sjö inntökum. Þau eru í sóttkví sem `pending-input`
þar til [#357](https://github.com/knowvah/dot-engine/issues/357) tekur þau inn.

## Teiknunarsleppa í 16.1.2 (bíður #299) {#render-skip-16-1-2}

Graphviz 16.1.3 heldur sleppunni.

Frá og með graphviz 16.1.2 teiknar skipunin `dot` ekki þegar umbrotið tilkynnti
villu (upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): hún hættir með kóðann 1 og skrifar
ekkert. Graphviz 16.1.1 hætti líka með 1 en skrifaði hálfumbrotna skjalið.
Yfirfærslan teiknar þessi inntök enn, eins og 16.1.1 gerði.
Hvort yfirfærslan fylgir er [#299](https://github.com/knowvah/dot-engine/issues/299), sem bíður úrskurðar umsjónarmanns; þangað til
breytist ekkert í bókasafninu vegna þess.

Án innbyggðs skjals er ekkert til að bera saman, svo hver lína hér að neðan er
villa í véfrétt, ekki frávik og ekki samþykkt frávik.

**`dot`-könnun, 34 id** (öll voru conformant í 16.1.1 nema `2781` og
`2781_1`, sem voru structural-match), eftir fyrstu villu sem umbrotið tilkynnir:

| fyrsta villa | id |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1328`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470`, `graphs-structs` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `install_in_rank` | `1581` |
| `rebuild_vlists: lead is null for rank 1` | `2825` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2`, og `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

Síðustu fimm (`1879` til `2821_2`) mistakast aðeins vegna þess að yfirferðirnar keyra
innbyggða forritið úr rót hugbúnaðarsafnsins, þar sem myndskrárnar sem merkimiðar þeirra nefna finnast ekki
([#314](https://github.com/knowvah/dot-engine/issues/314)); keyrð úr eigin möppu teikna báðar útgáfur graphviz þau.

**Allar aðrar yfirferðir.** Yfirferðirnar `-Tdot`, xdot, `json`, imagemap og `plain` og
allar sjö vélayfirferðirnar sækja id sín í conformant-mengi könnunarinnar, svo
18 þessara id sem voru í menginu eru ekki lengur yfirfarin á neinni vél eða
sniði: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`,
`1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` og
`graphs-structs`. Samþykktar færslur þeirra í skrám hverrar vélar hafa verið
felldar niður. Flest þeirra teiknast enn í innbyggða forritinu á hinum vélunum (89 af
126 pörum id og vélar), svo vélarnar missa þekju sem þær gætu haldið.

**Á vélinni sjálfri, 5 id** (xdot-, `json`-, imagemap- og `plain`-línur, öll
stóðust í 16.1.1):

| vél | id | villa |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (yfirfærslan prentar þessa ekki enn, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Skrár yfir villur í véfrétt merkja þessi fimm `native-crash`, vegna þess að
flokkarinn hefur engan annan flokk fyrir „allar tilraunir mistókust"; innbyggða forritið hættir með 1 án
úttaks og hrynur ekki.

**Golden, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` og
`pt-issue-31-zuduxu` halda tilvísun sinni úr graphviz 16.1.1, því 16.1.2 og 16.1.3
skrifa enga (`test/golden/inputs/PROVENANCE.md`).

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
  sjá A4 hér að ofan.

Þetta eru rakin x-hnita-/byggingaratriði, **ekki** gallar í örvaroddum.

### Eyður í uppsetningartrúnaði úr trúnaðarverkefni 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Trúnaðarverkefni 2.0 lét óyfirfærð eigindagildi mistakast hátt (sjá töfluna
`UNSUPPORTED_FEATURE` í
[Villur og undantekningar](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Það skildi eftir eftirfarandi, skráð í `plans/v2-fidelity/decision-journal.md`.

**Hátt, óyfirfært.** `overlap=voronoi` með skarandi hnúta kastar enn
`UNSUPPORTED_FEATURE` í neato, twopi, circo og sfdp: Voronoi-aðlagarinn
sjálfur (reiknirit `vAdjust`) er ekki yfirfærður. Skörunarprófið sem ákveður
hvort kastað er er eigið próf C (`countOverlap` yfir `poly.c`-hnútamarghyrninga).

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
  (`pow(1.4116727416983157, 2)`: libm `1.9928198986540394`, rétt námundað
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
- **Innbyggð hrun sem yfirfærslan skilgreinir.** Innbyggða Graphviz lýkur með 139 í neato `mode=KK` með `model=mds` og legg með `len` í næstum hverri keyrslu (1 lifði af um 1500; `mds_model` vísar í `GD_dist` með raðnúmeri sem byrjar á 1: yfirflæði á hrúgu). Gáttin sleppir hólfum utan marka og niðurstaða hennar samsvarar þeirri keyrslu innan 0,01. `circuit_model` vísar með `AGSEQ` sem byrjar á 1 (`circuit.c:46`), svo lína 0 í fylki þess er aldrei skrifuð og fylkið er sérstætt fyrir hvert netrit, samhangandi eða ekki: innbyggt `mode=KK` með `model=circuit` skilar aldrei circuit-uppsetningu. Þegar ferlið lifir af skrifar það `Warning: graph <name> is disconnected. Hence, the circuit model` og fellur aftur á stystu leiðir; sama villa les út fyrir línubendafylkið þegar síðast búni hnúturinn hefur legg, svo innbyggða útgáfan lýkur oftast með 139 (um 3 keyrslur af 4 á prófunarnetritinu). Gáttin tekur alltaf leiðina sem lifir af: viðvörunina og síðan stystu leiðir, samhangandi netrit eða ekki. Með `pack=true` hrundi innbyggða útgáfan í hverri keyrslu (0 lifðu af úr yfir 3000 á hvoru tveggja netritanna); samkvæmt ákvörðun varar gáttin við fyrir hvern hluta undir eigin nafni (`_neato_cc0`, `_neato_cc1`, ...), notar stystu leiðir og pakkar. Ekkert innbyggt úttak er til fyrir þá samsetningu; uppsetningin jafngildir innbyggðu `model=shortpath` fyrir sama netrit.
- **Jafntefli í VPSC fylgja sköpunarröð, ekki hrúguvistfangi.** Innbyggða `IncVPSC::splitBlocks` gengur í gegnum `std::set<Block*>` sem er raðað eftir hrúguvistfangi á meðan það setur inn í það, og `CmpNodePos` sker úr um jafnar staðsetningar eftir vistfangi, svo innbyggt úttak fyrir `overlap=vpsc|ipsep` og takmarkað `mode=ipsep` er breytilegt milli keyrslna þegar staðsetningar eru jafnar (eitt tilvik gaf 21 mismunandi niðurstöðu í 300 keyrslum). Gáttin raðar jafnteflum eftir sköpunarröð og heimsækir alltaf nýja kubba, svo úttak hennar er ákvarðandi. Jafntefli sópunarviðburða fylgja libc++: gáttin inniheldur gátt á `std::sort` þess, svo jafnteflisröðin samsvarar innbyggðu. Hún jafngildir sýnatekinni innbyggðri keyrslu í jafnteflistilvikunum sem voru athuguð. Tilvikið með 40 hnútum (`dir1 n40`), sem áður samsvaraði engri af 29 sýnatekinni innbyggðum niðurstöðum, er skýrt: í 332 innbyggðum keyrslum gaf `libvpsc.a` véfréttarinnar 17 mismunandi úttök, en innbyggt afrit sem raðar aðeins `Blocks` eftir sköpunarvísi gaf 1 í 332, og gáttin er bita fyrir bita eins og það. Vistfangaröð kubba er allur munurinn í því tilviki; fullyrðingin er mæld aðeins á `dir1 n40` (eftirfylgni 110).

### `dim`, `dimen` og `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato og sfdp raða út í `dim` víddum í öllum hömum, takmarkað við `MAXDIM` (10) í C. `dim=3` eitt og sér raðar í 3-D en skrifar 2 hnit; `dimen=3` eitt og sér stillir `dim` á 3 og skrifar 3; `dim=11 dimen=11` skrifar 10. Z-hnitið er aðeins aðgengilegt í gegnum eigindin `pos` og `z`; `getLayout` er óbreytt. fdp, circo, twopi, osage og patchwork haldast 2-D, eins og C þvingar. `mode=hier` yfir 2-D byrjar á uppröðun með (`dim`-1) víddir í gegnum `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), sem er portað; `mode=hier` gráfur án stefndrar brúnar eða án stigveldis er nú teiknaður í stað þess að kasta villu. `mode=major start=self` kastar enn villu. Teiknigrein `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) er ekki portuð: hún krefst tækis sem teiknar z, og ekkert hér gerir það.

### Hrun í innfædda og breytileiki eftir hrúguvistföngum (hluti 10) {#native-crashes-and-heap-address-variation-part-10}

Hver liður segir hvað innfædda gerir og hvað portið gerir.

- **`mode=hier dim=4` á tveimur hnútum.** Innfædda skrifar framhjá `directions` (`lib/neatogen/stress.c:514`) og stöðvast í sumum keyrslum (útgönguskilakóði 133 í 5 af 16 keyrslum). Portið teiknar.
- **`mode=hier dim=3` með `len=0.001`.** Innfædda deyr af merki: 3 af 8 keyrslum með 19 hnúta (SIGBUS) og 8 af 8 með 27 hnúta (SIGBUS, SIGSEGV, SIGTRAP). Staflinn er `mfm_alloc` undir `stress_majorization_kD_mkernel`, sem sýnir hrúguspillingu; nákvæmur staður er ekki sannaður. Portið teiknar, og þar sem innfædda lifir af (19 hnútar, 5 af 8 keyrslum) er það bæta-eins.
- **Önnur uppröðun fdp á sama grafi breytist í innfædda með hrúguvistföngum.** `deriveGraph` og `genPorts` bera saman hnútabendla (`lib/fdpgen/layout.c:466,501,637`). Yfir 12 innfæddar keyrslur hvor fellur teikning 2 af `graphs-fdp` sem `plain` í 2 flokka (1 og 11 keyrslur) og `1581` sem `dot` í 2 flokka (8 og 4 keyrslur); portið er bæta-eins og 1 keyrslu flokkur `plain` og innan 5e-13 frá 4 keyrslu flokki `dot`. Innfædda byggt með þessum þremur samanburðum á `ND_id` endurtekur sig 8 af 8 og er bæta-eins og portið á `plain`. Val eingöngu í portinu: innfædda `attach_attrs` endar á `undoClusterEdges` (`lib/common/output.c:403-404`). `json`- og `json0`-ritarar yfirfærslunnar afturkalla milliliðina áður en skrifað er, eins og C gerir; `dot`- og `xdot`-ritararnir lesa `__0:` milliliðina, svo hjá þeim keyrir afturköllunin við næsta umbrot, ekki við teikningu.
- **neato á undirgrafi.** Innfædda hætti með 139 við uppröðun beggja undirgrafa í því eina grafi sem var prófað, venjulegs undirgrafs og klasa. Portið skilar úttaki.
- **`sep` eða `esep` án tölu.** Fyrir tómt gildi, bil eða stakt `+` skilar `sscanf` EOF,
  sem `parseFactor` (`lib/neatogen/adjust.c:1019`) telur heppnað: innfædda forritið
  heldur áfram með tvær ófrumstilltar tölur. Yfirfærslan les enga spássíu úr eigindinni,
  svo sjálfgefna spássían gildir.

### Niðurstöður 11. hluta

- **Langir strengir í `xdot`- og `dot`-úttaki (lokað).** Upprunalega forritið brýtur gildi í gæsalöppum með öfugu skástriki í lok línu eftir 128 dálka, eða eftir `linelength` rótargrafsins þegar það er 0 eða að minnsta kosti 60 (`lib/cgraph/write.c:160-195,670-677`). Yfirfærslan brýtur nú strengi `_draw_`-fjölskyldunnar eins, bæti fyrir bæti eins og upprunalega forritið.
- **fdp `json` og `json0` með leggjum til klasa (lokað).** Upprunalega forritið afturkallar milliliði klasaleggja áður en json er skrifað (`lib/common/output.c:403`); yfirfærslan prentaði `__0:` milliliðina og afturkallar þá nú fyrst. Upprunalegt fdp lýkur með 139 á `2717` í öllum sniðum, svo ekkert viðmið er til.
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
