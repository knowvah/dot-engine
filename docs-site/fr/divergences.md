---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Divergences connues par rapport à C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine vise la plus grande fidélité possible à l’implémentation C
canonique. Le code source C fait office de spécification ; une différence non
répertoriée est traitée comme un défaut, et non comme un comportement accepté.

> **Ce que « correspondre » signifie ici.** Le verdict de parité du corpus
> nommé `conformant` est une **tolérance déterministe stricte**, et *non* une
> égalité littérale octet pour octet du SVG : les coordonnées et chemins
> numériques doivent concorder à **±0.01** près et tout le contenu non numérique
> (balises, couleurs, texte) doit être exactement égal
> (`compareSvg(…, 'deterministic')`). Dans tout ce document, « correspondre » et
> « conforme » renvoient à ce verdict de tolérance. Définition complète :
> [Conformité](./conformance.md).

Lorsque la sortie *diffère* effectivement, elle relève d’exactement une de ces
quatre classes :

1. **Écarts acceptés** — des différences que nous avons étudiées, dont nous
   comprenons la cause racine et que nous avons **délibérément choisi de ne pas
   rendre conformes**. Chacune est bornée, caractérisée et justifiée ci-dessous.
   Ce ne sont pas des bogues et elles ne seront pas « corrigées » sans une
   raison précise, traitée séparément.
2. **Longue traîne suivie** — des écarts connus qui *seront* comblés, chacun
   avec un correctif épinglé sur l’oracle. Ils figurent, avec des compteurs à
   jour, dans
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Non-objectifs** — des limites de périmètre intentionnelles (des formats et
   des mécanismes que nous n’avons jamais cherché à reproduire).
4. **Correctifs amont embarqués (série U)** — un défaut amont de l’oracle que nous avons
   corrigé et déposé comme merge request graphviz. Le build de l’oracle embarque le
   correctif sous forme de patch ; le portage et l’oracle concordent donc. Voir
   [Correctifs amont embarqués](#u-series).

Les registres de référence, mis à jour en continu, sont
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(tableau de bord de parité par entrée face à `dot` natif) et
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventaire de l’état du portage au niveau des algorithmes).

La source de vérité **lisible par machine** qui indique quels graphes sont
*acceptés* (classe 1 ci-dessus) est
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
L’outillage la joint au moment de produire les rapports : `PARITY-dot.md`
sépare les **écarts acceptés** du retard **suivi**, et la porte de contrôle des
règles en tire sa liste d’autorisations. Les sections en prose ci-dessous
expliquent chaque entrée (A1 est active ; A2, A3, A6b et A8 sont closes et conservées à
titre d’historique ; A10 n’a plus d’entrée active depuis que graphviz 16.1.3 a sorti ses
identifiants des balayages). Deux tests d’intégration continue empêchent cette
liste de se périmer en silence : `accepted-divergences.test.ts` vérifie que chaque
graphe accepté diverge toujours, et `registry-staleness.test.ts` échoue lorsqu’une
entrée d’un registre par moteur ne correspond plus à sa ligne de balayage validée.

---

## Écarts acceptés (nous ne les rendons délibérément pas conformes) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Nous acceptons un écart — plutôt que de courir après la parité octet pour
octet — uniquement lorsque **toutes** les conditions suivantes sont réunies :

- La cause racine est une **contrainte de portabilité** (quelque chose que
  l’environnement d’exécution JavaScript/navigateur ne peut pas reproduire
  exactement), et non une erreur de logique dans le portage.
- La différence est **infra-perceptible** et démontrablement **bornée**.
- Un correctif aurait un **coût et un rayon d’impact disproportionnés** par
  rapport au gain (en général : il toucherait une primitive partagée utilisée
  par des centaines de graphes déjà conformes, au risque de régressions pour un
  gain d’une fraction de pixel).

Lorsque nous acceptons un écart, nous le caractérisons ici afin que les
utilisateurs ne soient jamais surpris. Les graphes touchés par un écart accepté
sont validés selon un critère **structurel / de tolérance** plutôt qu’un
critère d’égalité d’octets.

### A1. Déterminisme en virgule flottante (moteurs à forces) {#a1-floating-point-determinism-force-directed-engines}

**Concernés :** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (les moteurs
itératifs, à modèle de ressorts). La *disposition* du moteur `dot` n’est **pas**
touchée par ce déterminisme du modèle itératif ; les anciens écarts en virgule flottante du routage des splines de `dot`
(A3, A8) sont clos et conservés ci-dessous à titre d’historique.

> **Périmètre : longtemps une réserve non mesurée, désormais en partie
> mesurée.** Le **relevé SVG principal du moteur dot** (`test/corpus/survey.ts`)
> reste **limité à dot** : l’oracle natif s’exécute sous
> `GVBINDIR=/tmp/ghl1613-carried`, qui ne lie symboliquement **que** les greffons `core` +
> `dot_layout` (`test/corpus/gen-headless-gvbindir.sh` ne parcourt que
> `core dot_layout` — aucun greffon de disposition `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`
> n’est présent), et l’oracle comme le portage sont invoqués avec le moteur
> `dot`. Ainsi, des identifiants du corpus comme `*_neato` / `*_circo` /
> `root_twopi` sont des *noms de fichiers* disposés avec `dot` dans ce relevé, et
> non avec leur moteur natif, et A1 ne correspond à **aucun** graphe dans ce
> relevé — non pas parce que les moteurs seraient prouvés conformes, mais parce
> que ce relevé particulier ne les sollicite jamais.
>
> **Mais les six moteurs concernés par A1 disposent désormais de leur propre
> relevé en moteur natif**, via `test/corpus/engine-walk.ts` +
> `parity-report.ts` (indépendant de `GVBINDIR` — chacun lance directement
> `dot -K <engine> -Txdot`), à deux niveaux de rigueur différents documentés
> séparément plus bas : `circo`/`twopi`/`osage` s’exécutent à la même tolérance
> **déterministe de ±0.01** que le relevé dot, avec un triage de cause racine
> par identifiant (« Acceptation au niveau de la piste d’un moteur » plus bas) ;
> `neato`/`fdp`/`sfdp` s’exécutent à une tolérance de **caractérisation de
> ±0.5**, plus lâche, avec attribution par identifiant
> (« Caractérisation des moteurs itératifs » plus bas). Chiffres actuels tous
> moteurs confondus :
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Caractérisation.** Ces moteurs exécutent des dispositions numériques
itératives dont les résultats dépendent de l’arrondi en virgule flottante —
précisément de l’opération fusionnée multiplication-addition (FMA) et de
`Math.pow`, qui peuvent différer selon les moteurs JavaScript et les
architectures de processeur. Le portage reproduit l’ordre des opérations de C
là où il le peut (`src/common/fma.ts`, `src/common/arm-pow.ts`) — par exemple
`sfdp` s’aligne sur l’oracle natif à environ 6 chiffres significatifs avec un
PRNG et un `fma` concordants — mais une reproduction exacte, à coordonnées
identiques, **n’est pas garantie d’une plateforme à l’autre**. La topologie est
préservée ; la divergence potentielle se situe dans les coordonnées fines des
nœuds.

**Pourquoi c’est accepté.** C’est une contrainte dure de l’exécution en JS, et
non un choix de conception — de la même famille que les sensibilités `hypot`/FMA de
A3/A8 (closes depuis). Il n’existe aucun moyen de garantir des résultats
transcendants/FMA identiques au bit près sur tous les environnements cibles ;
un critère d’égalité d’octets serait donc infaisable à tester plutôt que
simplement coûteux. **Évaluer A1** (par opposition à simplement l’assortir
d’une réserve) a exigé une piste de parité distincte en moteur natif —
construite le 2026-07-11 sous la forme de `test/corpus/engine-walk.ts` +
`parity-report.ts`, qui relève chaque entrée sous son propre moteur plutôt que
sous `dot`. Le plafond honnête de ce travail est de **réduire** A1 à « aucune
divergence active sur la plateforme de référence », jamais d’éliminer la réserve
inter-plateformes ; les résultats obtenus jusqu’ici (ci-dessous) respectent ce
plafond : `circo`/`twopi`/`osage` ont chacun fait apparaître et expliqué par
leur cause racine une poignée d’instances authentiques de A1/A9, et
`neato`/`fdp`/`sfdp` se situent désormais à 100/98.6/69.4 % à moins de 0.5pt du
natif sur l’univers de 955 éléments (graphviz 16.1.3), ce qui signifie que l’arithmétique
portée (`fma.ts`, `arm-pow.ts`, PRNG concordant) tient pour la plupart des
graphes — et chaque identifiant divergent de l’univers de 955 éléments est attribué
individuellement par injection (dérive du solveur ou défaut du portage) au lieu d’être
laissé en dérive non triée. Voir la caractérisation des moteurs itératifs ci-dessous.

**Acceptation au niveau de la piste d’un moteur : famille des flèches de twopi.** <a id="a1-twopi-arrows-family"></a>
Le bloc de citation ci-dessus décrit le relevé SVG du moteur dot, où A1 ne
correspond à aucun graphe ; la **piste xdot du moteur** `twopi`, distincte
(`parity-twopi.json`, oracle natif `dot -K twopi -Txdot`,
`test/corpus/engine-walk.ts`), s’exécute *bel et bien* sous son moteur natif et
met en évidence une instance concrète et vérifiée de A1 sur 9 identifiants du
corpus : `graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`,
`linux.x86-arrows_dot`, `macosx-arrows_dot`, `nshare-arrows_dot`,
`share-newarrows`, `windows-newarrows` et (ajouté le 2026-07-28, nouveau dans
l’univers de 905 éléments) son jumeau du répertoire directed/,
`tree-graphs-directed-oldarrows` — chacun divergeant sur une seule arête
dominante (`Z->I` ou `i->Z` ; 12 à 64 différences d’opérations de dessin).
L’A/B par injection (journal de décisions, entrée du 2026-07-10 « injection A/B
verdicts: twopi arrows family EXONERATED... ») a prouvé directement le
mécanisme : exporter le `ND_pos` d’entrée de `spline_edges` natif et
l’injecter dans le `splineEdgesShifted` du portage produit une sortie
**entièrement conforme** sur `graphs-arrows` (`Z->I` devient identique octet
pour octet à l’oracle, avec la même spline de 7/14 points) — la divergence est
donc à 100 % une dérive des positions de nœuds avant routage, issue du solveur
de suppression de chevauchements PRISM de `twopi`, et le routage et l’émission
des splines du portage sont disculpés. Le symptôme visible sur 6 des 8
identifiants est une bascule du nombre de points de Bézier
(`unfilled_bezier[ptCount]: 8 vs 14`) : le nombre de morceaux ajustés par
`Proutespline` est sensible au côté de la frontière d’un obstacle sur lequel
tombe la position dérivée du nœud, de sorte qu’une différence de position
inférieure à l’ULP en aval de la résolution itérative de PRISM fait basculer le
nombre de segments de la spline ajustée (les 2 autres identifiants,
`graphs-arrowsize`/`nshare-arrows_dot`, montrent la même dérive sous la forme
d’un écart de position plus faible, sans bascule du nombre de morceaux).
Accepté au niveau de la piste du moteur via
`test/corpus/accepted-divergences-engines.json`, joint à `PARITY-twopi.md` par
`parity-report.ts` — la même jointure que `accepted.ts` effectue pour
`PARITY-dot.md` sur la piste dot. Les neuf identifiants indiquent désormais
`oracle-nondeterministic` sur la piste xdot de twopi, parce que le natif lui-même varie sur
eux : voir le paragraphe sur la décision ci-dessous.

L’analyse de cause racine d’`oldarrows` (2026-07-28) a localisé le point exact
de bascule du symptôme de nombre de points de la famille. Son éventail
`i`–`Z`–`I` est colinéaire sur un diamètre de l’anneau, et le `intersect()` de
`directVis` de pathplan bloque une ligne de visée lorsqu’un sommet d’obstacle se
trouve « sur » le segment — alors que la tolérance de colinéarité de 1e-4 de
`wind()` fait qu’un nœud situé à 270pt du segment compte quand même comme
colinéaire, et que `inBetween()` (qui suppose la colinéarité) dégénère alors en
ne testant que la **projection en x** : le sommet bloque si et seulement si son
x tombe strictement à l’intérieur de l’intervalle d’un ULP de large entre les
abscisses des deux extrémités. Lequel des deux arcs radiaux en miroir se courbe
dépend donc de l’ordre au dernier ULP de trois valeurs x nominalement égales
issues de la résolution de PRISM — C courbe `Z->I` (le sommet de l’axe du nœud
`i` tombe dans son intervalle), le portage courbe `i->Z` (le sommet du nœud `I`
tombe dans le sien). Répliquer `directVis` hors ligne sur l’ensemble
d’obstacles exporté de chaque côté reproduit exactement la décision de chaque
côté, et injecter dans le portage le `ND_pos` pré-routage de l’oracle donne 0
différence (`attribution-twopi.json`) — le routage et l’émission sont fidèles à
l’octet.

**Le natif répète ces arêtes depuis [U13](#u13) (2026-12-26).** Avant, le natif dessinait
`Z->I` et `i->Z` de deux ou trois façons d’une exécution à l’autre, parce que GTS ordonne
les arêtes par adresse d’allocation et que la suppression de chevauchements de twopi
triangule au moyen de `lib/neatogen/overlap.c:call_tri`. Les neuf identifiants indiquent
donc `oracle-nondeterministic` sur la piste xdot de twopi, cinq d’entre eux par un
épinglage dans `test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Désormais, 40 exécutions sur 40
donnent une même sortie pour chaque identifiant. Le portage dessine `i->Z` comme le natif
depuis #336, et route `Z->I` là où le natif la dessine droite : 10, 20 ou 36 différences
d’opérations de dessin, toutes sur cette arête. Injecter les positions natives d’avant
routage donne 0 différence sur les neuf (`attribution-twopi.json`) ; le mécanisme ci-dessus
tient donc toujours ; seules l’arête qui diffère et le côté qui la courbe ont changé. Les
épinglages ont disparu, et les neuf entrées de `accepted-divergences-engines.json`
acceptent les lignes.

**Épinglages.** La liste des épinglages est vide. Un épinglage marque une ligne dont la
sortie native varie d’une manière que les trois tirages supplémentaires du balayage manquent
souvent ; le commentaire du fichier dit comment en mesurer une. Le relevé que le balayage
tient lui-même de ces tirages est conservé par build natif
(`oracle-env.ts:oracleBuildSig`), parce qu’un correctif embarqué peut mettre fin à la
variation.

<a id="a1-fdp-b143-json"></a>`graphs-b143` sur `json` de fdp était épinglé aussi : le natif
donnait deux jeux de positions d’étiquettes d’arêtes. Il n’en donne qu’un depuis
[U13](#u13) (40 exécutions sur 40), et le portage lui est égal.

`1855` est la variante **en miroir** radiale/en étoile du même mécanisme FP de
PRISM avant routage (acceptée le 2026-07-11) : ses 31 feuilles sont exactement
cocirculaires, si bien que la disposition en étoile est symétrique par réflexion
et que la suppression de chevauchements de PRISM se trouve sur un équilibre
instable par symétrie ; une différence de 1 ULP entre le `cos`/`sin` de V8 et
celui de libm sur 5 angles de feuilles dans le `setAbsolutePos` de
`circleLayout` sélectionne le bassin miroir opposé, et toute la disposition
radiale aboutit au miroir exact, selon l’axe des x, de celle de l’oracle
(déplacement maximal d’un nœud de 6.04pt, boîte englobante préservée). L’A/B par
injection a prouvé les deux sens : fournir à PRISM du portage les positions
exactes de `circleLayout` de C reproduit l’oracle nœud pour nœud (3e-14), et ne
rétablir que les 5 positions de feuilles divergentes à l’ULP rebascule toute la
disposition vers le miroir du portage. Analyse complète :
`.agent-notes/twopi-radial-drift-rca.md` (journal de décisions 2026-07-11).

La même étoile divergeait sur la piste `circo` (accepté le 2026-10-16, 599
différences d’opérations de dessin, au plus 0.71pt) jusqu’à [U13](#u13), et réussit
depuis : la triangulation ne dépend plus des adresses d’allocation. Le relevé suit. Le
portage reproduit la contraction FMA et l’ordre d’évaluation de clang dans `circpos.c`, si
bien que
31 des 32 positions qui entrent dans PRISM sont exactes au bit près. La dernière
diffère de 1 ULP, car V8 et la libm d’Apple arrondissent `cos`/`sin`
différemment pour trois angles d’enfants dans `positionChildren`. La
triangulation de Delaunay de PRISM bascule alors une diagonale presque
cocirculaire sur l’axe de symétrie. Injection A/B : avec les valeurs natives de
`cos`/`sin`, le portage correspond à l’oracle. Avec les valeurs de V8, le build
natif produit la disposition de l’oracle dans 22 exécutions sur 30 et celle du
portage dans les 8 autres, car GTS ordonne ses arêtes selon l’adresse
d’allocation.

**Caractérisation des moteurs itératifs : neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Contrairement aux pistes de moteur `circo`/`twopi`/`osage` ci-dessus, tenues à
±0.01, `neato`/`fdp`/`sfdp` sont comparés à ±0.5pt, et chacun de leurs identifiants
divergents est attribué, comme décrit plus bas —
`engine-walk.ts` consigne un champ `tolerance: 0.5` pour ces trois moteurs et
`parity-report.ts` les présente dans une section distincte, « Iterative engines
(±0.5 characterization) », de
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
explicitement **non comparable** aux taux de réussite déterministes à ±0.01
donnés ailleurs dans ce document. Compteurs actuels face à graphviz 16.1.3 (univers de 955 éléments ;
le pourcentage de réussite laisse de côté les entrées que l’oracle C ne peut pas
rendre et les entrées dont la sortie native varie d’une exécution à l’autre,
conformément à [Conformité](./conformance.md)) :

| moteur | relevées | à ±0.5pt | non conformes | erreur du portage / délai dépassé | erreur de l’oracle | oracle non déterministe |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Plus aucune entrée n’est non déterministe. La sortie du natif variait d’une exécution à
l’autre jusqu’à ce que graphviz triangule sans GTS ([U13](#u13)). `share-b51` et
`graphs-b143` sur `fdp`, et `linux.x86-neatosplines_neato1` sur `sfdp`, se lisent désormais
de la même façon à chaque tirage, et réussissent. `2620` et `windows-proc3d` sur `fdp` aussi
(40 exécutions sur 40, 2026-12-26), et divergent par dérive du solveur. `1879` sur `fdp`
(`splines=compound`) était une erreur de portage jusqu’au portage du routage d’arêtes
évitant les clusters
([#354](https://github.com/knowvah/dot-engine/issues/354)) ; il diverge désormais par la
seule dérive du solveur. Quatre des six erreurs de l’oracle de `fdp` sont le
[saut de rendu](#render-skip-16-1-2) sur `fdp` lui-même.

(L’univers est passé de 957 à 955 éléments le 2026-12-25 : `2783` et `2784` ont quitté les
balayages de ces moteurs, de `circo` et de `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Le fdp natif plantait sur `2239` et, dans certaines exécutions, sur `2620`. Le correctif
`0011` ([U8](#u8)) met fin aux deux plantages. `2239` se rend désormais de la même façon à
chaque fois et le portage ne diffère que par la dérive du solveur ; il en va de même de
`2620` depuis [U13](#u13).)

(L’univers est passé de 942 à 957 éléments avec les balayages complets du 2026-12-16 au
12-18 : 15 identifiants sont entrés dans l’ensemble conformant du relevé `dot`, `2783` et
`2784` parmi eux.)

(L’univers est passé de 933 à 942 éléments avec graphviz 16.1.3 sans changement du portage.
11 identifiants sont entrés dans l’ensemble conformant du relevé `dot` : `1367` (entrée
fidèle à l’octet, `678646ad`), les cinq identifiants de #314 dont le natif trouve désormais
les images, et cinq entrées admises par #298. `2783` et `2784` l’ont quitté.)

(L’univers est passé de 898 à 933 éléments avec graphviz 16.1.2 sans changement du portage : 53 identifiants que des correctifs antérieurs du portage avaient déjà rendus conformant sont entrés dans les balayages quand le relevé `dot` a été relancé, et les 18 identifiants du saut de rendu en sont sortis.)

(Le taux de réussite de `fdp` a augmenté
depuis 77.5 % parce que le balayage validé précédent datait de l’état du
portage de la mission précédente.
Le taux de réussite de `neato` a augmenté depuis 90.5 % lorsque les noyaux de stress
fusionnés du désassemblage de 16.1 ont atteint le chemin kD de production (suites
post-16.1, partie 5, T15) : 83 identifiants qui divergeaient par dérive du solveur
réussissent désormais, parmi eux le résidu par identifiant précédemment accepté
`2619_2`, dont l’acceptation est retirée ; en graphviz 16.1.2, les deux identifiants `neato` hors de ±0.5pt étaient `2784` (A10) et `2371` (dérive A1) ; en 16.1.3, `2784` est sorti des balayages jusqu’au prochain relevé `dot` (#358) et `2371` est le seul.)

(Le premier balayage, le 2026-07-11 à 762 éléments, mesurait 263/311/260 à
±0.5pt — le bond vers les taux actuels vient de correctifs par identifiant
intégrés depuis, principalement la gestion non portée de `user_pos`/`P_SET` dans
neato, la consolidation de l’initialisation des moteurs et la correction
macro-contre-fonction de `setEdgeType`.)

Contrairement au premier balayage, les lignes divergentes de l’univers de 955 éléments sont
toutes attribuées individuellement par rapport à graphviz 16.1.3 : le banc d’injection
(`test/corpus/attribute-divergence.ts`) fournit au portage le `ND_pos` pré-routage de
l’oracle natif et recompare, et chaque identifiant divergent est `drift-exonerated` (le
routage et l’émission du portage reproduisent exactement l’oracle dès que la dérive du
solveur est supprimée). Les derniers à être attribués ont été les nouveaux venus de sfdp
`2753` et `2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) et `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), le 2026-12-26. `1436` pour fdp
était une exception jusqu’à [#211](https://github.com/knowvah/dot-engine/issues/211), et
`2717` pour fdp jusqu’à ce que [#303](https://github.com/knowvah/dot-engine/issues/303)
porte le `mapc` de 16.1.2 (voir [portages 16.1.2](#pending-16-1-2-ports)) : le portage donne
désormais la disposition majoritaire du natif. Avec graphviz 16.1.2, la sortie native
elle-même pour `2717` variait entre deux dispositions (la majoritaire dans 13 à 18 tirages
sur 20, selon le format) ; 16.1.3 ne donne que la disposition majoritaire, et `2717` réussit
à chaque balayage. `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` et `2769_2`
pour fdp étaient un même défaut déterministe
([#224](https://github.com/knowvah/dot-engine/issues/224)) et réussissent à chaque balayage
depuis sa correction : deux clusters, ou un cluster et un nœud, de même nom partagent un
nœud dérivé dans le `deriveGraph` natif, et le portage en construisait deux. Si une arête
part du premier de deux clusters frères de même nom, le natif provoque une erreur de
segmentation (`agedge` sur un nœud d’un autre graphe) ; le portage dessine le graphe et
ignore cette arête pendant qu’il place les nœuds du cluster. L’un était un résidu par
identifiant accepté séparément : la dérive de `pow` de la libm de l’hôte pour `241_0` sur
sfdp (rediagnostiquée par T28 ; sa ligne d’injection indique `drift-exonerated` depuis
`12dddc48`). Elle est inférieure à 0.01 pt depuis
[#450](https://github.com/knowvah/dot-engine/issues/450) et son acceptation est retirée. La
disposition NaN de `2556` pour sfdp en était un second ; elle est égale au natif depuis
[#208](https://github.com/knowvah/dot-engine/issues/208) et son acceptation est retirée
([A6b](#a6b-degenerate-nan-layout)). `241_0` pour fdp passe depuis
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (voir le paragraphe fdp
sous A9). `2471` pour fdp et `2371` pour sfdp conservaient des positions d’étiquettes
d’arête (`lp`) qui différaient après injection, c’est-à-dire que le placeur de xlabels
choisissait un autre candidat. `2471` s’est résolu dès que le `dotneato_closest` du portage
a arrondi comme l’évaluation de De Casteljau fusionnée et le DIST2 de clang : les ancres des
étiquettes d’arête différaient de 1 à 2 ULP, ce qui faisait basculer le test d’inclusion
strict du placeur. `2371` s’est résolu dès que l’arbre R du portage a copié les rectangles
par valeur, comme le fait C. La disposition fdp native de `2471` varie d’une exécution à
l’autre ; sa ligne n’enregistre donc qu’une exécution. (`42` de sfdp relève de la dérive A1,
voir [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
L’acceptation de classe ci-dessous formalise l’ensemble disculpé ;
compteurs à jour dans les tableaux de bord par moteur
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Où commence la dérive du solveur de sfdp (partie 10, T2).** Un sfdp natif instrumenté, tracé face au portage sur de petits ids, diffère d'abord au dernier bit de `pow(dist, 1-p)` dans la force de répulsion (`lib/sfdpgen/spring_electrical.c:625,617` ; portage `spring-electrical.ts:260`). Sur `flatedge`, `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` donne `...8811p+2` en natif et `...8812p+2` dans le portage ; `graphs-p` et `1767` commencent de la même façon. Le refroidissement adaptatif amplifie ce bit : il atteint `x[0]` à l'itération 5, `max|dx|` vaut 2.4e-9 à l'itération 100 et 3.9e-5 à 200, et le pas bascule à l'itération 244. Deux exécutions contrôlées le confirment. Avec les bits du natif à exactement ces 8 appels, la trace de 62090 lignes de `flatedge` est identique, et avec le vrai `pow` de macOS derrière un addon Node-API, 288 des 292 ids qui ne passaient pas ont des traces identiques bit à bit (les 4 autres, tous `overlap=false`, ne diffèrent qu'à `xfinal`). L'ordre des opérations et la fusion dans le solveur, le multiniveau, le quadtree et le code creux ont été écartés. C'est la libm de l'hôte, acceptée sous A1 (voir l'élément `pow` dans la liste des lacunes connues plus bas) ; `src/` n'a pas changé, donc les comptes restent à 632 sur 929. L'expérience réservée à macOS a atteint environ 923 sur 929 ; cela mesure le `pow` de l'oracle et non quelque chose que la bibliothèque sait faire sur tout hôte. `Math.pow` dans la force de répulsion passe 153 des 292 mais fait régresser 6 ids qui passent aujourd'hui, il n'a donc pas été appliqué. La ligne sfdp du tableau est égale à celle de [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) : 3 divergents plus 291 acceptés donnent les 294 avec graphviz 16.1.3, et un id (`linux.x86-neatosplines_neato1`) y figure comme non déterministe côté oracle.

**Acceptation de la classe A1-drift (moteurs itératifs, appartenance calculée).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
porte une entrée de **classe** `"A1-drift"` par moteur itératif (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — distincte des
entrées par identifiant utilisées par les pistes `circo`/`twopi`/`osage`
ci-dessus (D2, `plans/iterative-parity-campaign/decisions.md`). Contrairement à
une entrée par identifiant, l’appartenance à la classe n’est jamais énumérée à
la main dans le registre : `parity-report.ts` la calcule au moment du rapport à
partir du `attribution-<engine>.json` correspondant (le banc d’attribution par
injection de T1, `test/corpus/attribute-divergence.ts`) — chaque identifiant
divergent dont le `ND_pos` natif pré-routage a été injecté dans le portage puis
recomparé, et qui se conforme à ±0.5, reçoit `verdict: 'drift-exonerated'` dans
ce fichier, ce qui signifie que les solveurs itératifs des deux moteurs ont
convergé vers des dispositions numériquement différentes mais chacune
cohérente en interne (une différence d’accumulation en virgule flottante selon
la caractérisation de A1 ci-dessus, et non un bogue de routage ou d’émission du
portage). Les preuves par identifiant — forme du seau, nombre de différences
avant et après injection, détection de translation uniforme/de miroir — se
trouvent dans l’artefact d’attribution lui-même, sans être dupliquées dans ce
document ni dans le registre (D2). Un identifiant qui se met ensuite à réussir
franchement, ou dont la ré-attribution change de verdict, sort automatiquement
de la classe à la prochaine régénération du rapport — aucune modification
d’acceptation périmée n’est nécessaire, et aucun test de garde n’échoue. Les
moteurs dont le `attribution-<engine>.json` n’a pas encore été généré affichent
la classe comme « attribution pending » avec zéro membre, ce qui équivaut à
n’avoir aucune acceptation — l’entrée de classe peut précéder ses données (voir
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Mesure du texte (métriques de police) → disposition pilotée par les étiquettes — CLOS <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Statut (2026-07-01) : clos.** Plus aucun identifiant du corpus n’est accepté
sous cette classe ; la section est conservée comme documentation historique du
mécanisme et du point d’extension `TextMeasurer` injectable qui l’a neutralisé.
Des correctifs successifs de la mesure du texte (la bascule vers
`EstimateTextMeasurer`, les métriques verticales tenant compte de la police, le
correctif des octets UTF-8 non ASCII) ont résolu presque toutes les divergences
de disposition pilotées par les étiquettes qui vivaient ici. **`proc3d`** — le
précédent exemple canonique de A2 — est entièrement **`conformant`** sur les
trois répertoires du corpus (`graphs-`/`share-`/`windows-proc3d`) : boîte
englobante identique, zéro différence de données de chemin, zéro différence
d’ancrage d’étiquette.

**Les derniers membres sortis (2026-07-01).** La **famille `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) a été conservée ici bien après que
la géométrie de ses nœuds eut déjà atteint exactement celle de C (76/76 points
de référence). Son véritable résidu — 8 extrémités d’arêtes droites sur quatre
paires de 2-cycles opposés (`Target↔TThread`, `Interp↔InterpF`,
`Event↔Target`, `AtomProperties↔NRAtom`) décalées de 6 à 14 pt — a été
rediagnostiqué et s’est révélé n’être **absolument pas un effet des métriques
de police**, mais deux défauts du portage dans le routage multi-arêtes de dot
(mission `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`) :

1. **Ordre des couloirs d’une paire opposée.** Le portage retriait chaque
   groupe d’arêtes parallèles selon le numéro de séquence de création d’origine
   avant d’attribuer les décalages de couloir Multisep ; C attribue les couloirs
   dans l’ordre collecté par edgecmp (représentant avant MAINGRAPH d’abord,
   membre inversé AUXGRAPH ensuite — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Un 2-cycle dont le membre inversé avait été
   déclaré en premier dessinait chaque arête sur le couloir de 18 pt de l’autre.
2. **Fausse adjacence à plat sur des arêtes fusionnées entre rangs.**
   `markAdjacent` marquait les entrées `ND_other` sans la garde de même rang de
   C (`flat.c:272-276`), ce qui laissait le court-circuit d’adjacence à plat de
   `groupSize` avaler les ruptures de groupe de portcmp.

Une fois les deux corrigés fidèlement, la famille est **`conformant`** sur les
trois répertoires (par élément : 0 nœud, 0 arête différents), et le même
mécanisme a clos `42`, `clust2`, `ngk10_4` (structural-match → conformant) et
fait passer `b124` de diverged à structural-match — le tout sur des paires de
2-cycles/parallèles.

**Les deux côtés du relevé exécutent le même estimateur — la mesure est
neutralisée.** L’oracle `dot` natif s’exécute sous un `GVBINDIR` sans interface
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) qui ne lie
symboliquement que les greffons `core` et `dot_layout` — aucun greffon de mise
en page de texte `gd`/`pango`/`quartz`. Cet emplacement étant vide, graphviz
retombe sur son `estimate_textspan_size` intégré. Le `EstimateTextMeasurer` du
portage TypeScript (`src/common/textmeasure.ts`) est un portage fidèle de la
même routine et constitue le choix par défaut sous Node, résolu par
`createMeasurer()` (`src/common/textmeasure-factory.ts`). **Les deux côtés de
chaque comparaison de parité mesurent donc le texte avec l’estimateur
identique** — les véritables avances de glyphes de FreeType/pango n’entrent
jamais dans la comparaison. C’est pourquoi une régression de verdict ici
désigne le code de disposition, et non une police, et c’est pourquoi corriger
les propres bogues de l’estimateur (comptage des octets UTF-8, prise en compte
de la police dans les métriques verticales) a clos l’essentiel de cette classe
plutôt que de simplement réduire un écart de métriques de police.

**Le point d’extension `TextMeasurer` injectable.** Cette neutralisation n’est
possible que parce que la mesure du texte est un point d’extension délibéré, et
non quelque chose de câblé en dur dans l’un ou l’autre moteur. `TextMeasurer`
est une interface à une seule méthode (`measure(text, font, size, flags) → {w,
h, …}`) injectée par dépendance dans chaque site d’appel de dimensionnement
d’étiquette — `polyInit`, `recordInit`, `initEdgeLabels` et `makeNodeLabel`
reçoivent chacun le mesureur en paramètre ; rien ne mesure le texte via une
variable globale. Il est fixé pour les tests/l’IC via `setTextMeasurer(...)` ou
`GV_TEXT_MEASURER=estimate`. Ce point d’extension permet aussi de *prouver*
qu’un résidu ne relève que de la mesure : fournir au portage les largeurs
exactes mesurées par C (capturées depuis l’oracle) et vérifier si la
disposition reproduit alors exactement celle de C. C’est cette expérience qui a
d’abord justifié le verdict A2 pour `proc3d` (voir l’annexe historique
ci-dessous) — la technique reste valable. Son inverse a clos la classe : la
mesure étant prouvée neutralisée des deux côtés du relevé, le résidu d’arêtes
de `NaN` ne pouvait pas être un effet des métriques de police, ce qui a imposé
le rediagnostic qui a trouvé les deux défauts de routage ci-dessus.

::: details Analyse historique (supplantée le 2026-06-30) — conservée pour mémoire
Le contenu ci-dessous décrit un état antérieur de cette classe, avant que la
bascule vers `EstimateTextMeasurer`, les métriques verticales tenant compte de
la police et le correctif des octets UTF-8 non ASCII n’en aient clos la plus
grande partie. Il ne décrit plus le comportement actuel — il n’est conservé que
pour que le raisonnement qui a mené ici ne soit pas perdu. En particulier :
(1) les largeurs « C natif » du tableau de mesures ci-dessous sont des valeurs
**FreeType** issues d’un chemin de rendu avec une vraie police ; le relevé de
parité n’exerce jamais ce chemin — les deux côtés exécutent
`estimate_textspan_size` (voir plus haut) — si bien que le tableau ne reflète
pas la manière dont la parité est actuellement mesurée ; (2) les figures de
superposition et les rendus golden/ours ci-dessous représentent un `proc3d`
**hors corpus** (`graphs/directed/proc3d.gv`, ~2620 pt) qui ne fait pas partie
du relevé de parité ; les variantes `proc3d` du corpus sont désormais
conformes, sans aucune différence, et il n’y a donc aucune superposition à
montrer pour elles ; (3) le récit des abscisses de nœuds de `NaN`/`ratio=compress`
ci-dessous est supplanté — la mesure actuelle montre que les 76 points de nœuds
concordent exactement, si bien que la chaîne erreur de largeur → décalage de
nœud qu’il décrit ne tient plus pour `NaN`.

**`NaN` sous `ratio=compress` (historique).** La famille
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) était un cas
A2 dont le verdict d’alors aboutissait à *diverged* plutôt qu’à
*structural-match*. Le chemin du simplexe réseau en x avec compression était
fidèle — chaque entrée de contrainte concordait avec C (valeur de la contrainte
de largeur, `minlen` de `containNodes`, nombre d’arêtes auxiliaires 471/poids
1612, `lrBalance` et ordres de rangs tous identiques) *sauf* les demi-largeurs
de 9 nœuds, que le mesureur donnait 0.5–1.03 pt plus larges que C. Le
tassement à poids 1000 de `ratio=compress` rendait **contraignantes** les
contraintes de séparation gauche-droite normalement lâches, si bien que cette
erreur de largeur infra-pixel — invisible sans compression — apparaissait sous
la forme d’un décalage intérieur en x de −3..−5 pt. Ce décalage faisait passer
la spline droite `Target<->TThread` 0.55 pt au-delà d’une paroi de boîte de
nœud, si bien que le routeur la courbait en un morceau de Bézier
supplémentaire (7 points contre 4 pour C) — un écart *structurel*, d’où
*diverged*. Forcer les 9 largeurs aux valeurs de C reproduisait exactement C
(abscisses de nœuds 53/76→0/76 écartées ; spline 7→4 points), ce qui confirmait
que le résidu venait à 100 % des métriques de police en amont, et non du code de
compression ou de spline, **pour cette ancienne divergence**. Preuves complètes
(avec une comparaison visuelle golden-contre-ours côte à côte + la superposition
de l’écart de spline 4 contre 7 points) :
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (exposé en
prose : `…/nan-compress-xcoord.md`).

**Exemple de mesure de métriques de police (historique — FreeType contre
estimation).** Graphviz natif, lorsqu’il s’exécute avec un vrai greffon de mise
en page de texte (et non l’oracle sans interface utilisé par le relevé de
parité), mesure le texte avec les avances de glyphes de FreeType/libgd. Le
`EstimateTextMeasurer` du portage ne réplique pas un rastériseur de glyphes.
Pour la plupart des chaînes, les deux concordent exactement ; pour certaines,
elles diffèrent d’une fraction de point. Exemple mesuré — Times-Roman 14 pt, la
chaîne `"/home/ek/work/src/lefty/lefty.c"` (31 caractères) :

| | largeur |
|---|---|
| C natif (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimation) | 176.75 pt |
| écart | **+0.75 pt (+0.43%)** |

L’autre ligne d’étiquette du même nœud, `"93736-32246"`, a été mesurée de façon
**identique** (96.00 pt des deux côtés) — l’erreur dépend de la chaîne et
s’accumule par glyphe, et ne résulte pas d’un facteur d’échelle uniforme. Cet
écart FreeType-contre-estimation est réel mais **n’est pas** ce que mesure le
relevé de parité (les deux côtés exécutent `estimate`) ; il ne compterait que si
la sortie de @knowvah/dot-engine était comparée à un rendu C avec une vraie
police en dehors de ce relevé.

**Effet en aval sur l’ancienne divergence de `proc3d` (historique).** La
largeur de l’étiquette détermine la taille du nœud, qui détermine la
disposition :

1. Une étiquette plus large → une boîte de nœud légèrement plus large (pour un
   nœud *ellipse*, la largeur est en outre multipliée par √2, si bien que
   +0.75 pt de texte → +0.53 pt de demi-largeur).
2. Les demi-largeurs des nœuds fixent les contraintes de séparation
   gauche-droite du simplexe réseau des coordonnées x ; ces contraintes sont
   arrondies par `ROUND()` à des entiers, si bien qu’un changement de largeur
   infra-pixel peut faire basculer une contrainte de *N* à *N+1*.
3. Le simplexe réseau sélectionne alors une affectation entière des x
   différente — mais tout aussi optimale —, décalant certaines abscisses de
   nœuds de 1 à 2 unités.

Pour le `proc3d.gv` hors corpus (`graphs/directed/proc3d.gv`, ~2620 pt, qui ne
fait pas partie du relevé de parité), cela a produit une différence d’étendue en
x **≤ 3.55 pt** (**0.13%**), superposée ci-dessous — **vert = `dot` C natif
(golden), rouge = @knowvah/dot-engine (ours)** :

![Superposition proc3d golden contre ours : vert = C, rouge = @knowvah/dot-engine](/img/proc3d-overlay.svg)

En zoomant, la frange apparaissait presque entièrement sur les longues
étiquettes ovales de chemins de fichiers :

![Superposition proc3d, zoomée sur les ovales larges des étiquettes de chemins : vert = C, rouge = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — `dot` natif | Ours — @knowvah/dot-engine |
|---|---|
| ![proc3d rendu par C Graphviz](/img/proc3d-golden.svg) | ![proc3d rendu par @knowvah/dot-engine](/img/proc3d-ours.svg) |

L’exposé autonome (cause racine, chiffres par métrique, commande de
reproduction) se trouve sur sa propre page :
[**proc3d — la divergence canonique A2 de métriques de police (historique)**](/fr/divergences-proc3d-a2).
Cette page décrit une divergence résolue sur une entrée hors corpus ; les
variantes `proc3d` actuelles du corpus sont conformes.

**Pourquoi c’était accepté à l’époque.** Égaler à l’octet les avances par glyphe
de FreeType pour toutes les polices et toutes les chaînes aurait exigé de
répliquer ses tables de métriques, son hinting et ses arrondis — un travail
considérable, fragile, et toujours pas garanti exact. Le mesureur de texte est
une primitive partagée : chaque étiquette du corpus y passe, si bien qu’un
correctif visant une chaîne risquait d’en faire régresser d’autres pour un gain
infra-perceptible.
:::

### A3. Départage par `hypot` dans le routage des splines (`dot`) — CLOS {#a3-hypot-tie-break-in-spline-routing-dot}

**Statut (2026-10-12) : clos.** Plus aucun identifiant du corpus n’est accepté
sous cette classe ; la section est conservée comme documentation historique du
mécanisme. Les anciens membres (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) sont tous **`conformant`** dans le
balayage à neuf (`test/corpus/parity-probe.json`).

**Mécanisme, et ce qui l’a clos.** L’ajusteur de splines (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) scinde une courbe de Bézier ajustée au
point de route intérieur de déviation maximale. Sur un canal géométriquement
symétrique, les déviations candidates diffèrent d’environ 1 ULP, de sorte que le
gagnant est décidé par l’arithmétique du dernier bit. On avait attribué au
portage un écart irréductible (« le `hypot` d’Apple ne concorde avec aucun
`hypot` portable ») et on l’avait compensé par un départage tolérant,
équivariant par translation. Cette attribution a été infirmée : l’égalité est
décidée par l’arithmétique *exacte* de C, laquelle est reproductible. Le commit
`cdf597bc` (`fix(pathplan): split splines at C's max-deviation point bit for
bit`) l’a portée : le `hypot` de libm pour la distance (`route.c:448`), la
comparaison stricte `>` de C (`route.c:139`) et la fusion `fp-contract` de clang
pour l’évaluation de Bézier (`route.c:137-138`), les déterminants de `mkspline`
(`route.c:181-183`), `dot` (459), `normv` (413), `B01` (488) et `B23` (494). Le
départage tolérant a disparu ; le nœud de jonction de `241_0` est épinglé dans le repère de
routage de C, car C n’est pas équivariant par translation sur de telles
égalités. Cela a clos `2368`, `2371`, `2413_1`, `2413_2`, `graphs-b100`,
`graphs-b104` et `graphs-decorate`. Avec graphviz 16.1.1, `2368` divergeait de nouveau pour une raison sans rapport, le changement de `flat_reorder` du natif ([#158](#pending-16-1-1-ports)) ; il est de nouveau conforme depuis que ce changement est porté.

`241_1` n’était pas une égalité de `hypot` : il a été clos par `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
regroupe toutes les arêtes à plat adjacentes partageant une arête principale en
un seul appel à `make_flat_adj_edges` et teste la présence de ports sur tout le
groupe ; une arête sans port, sœur d’une arête à port, est donc routée via le
graphe auxiliaire. Le portage scindait le groupe selon la présence de ports et
routait la sœur par `makeSimpleFlat`, dont le découpage tombe sur un autre point
de `bezier_clip` (54.28 contre 54.46 en natif).

Les deux correctifs ont été vérifiés par des balayages de corpus à neuf sans
aucune régression (lignes du journal « T5 land » et « T6 land »,
`plans/plantuml-tracker-2/decision-journal.md`).

**Preuves avant le correctif (historique).** `2368` était le membre de
référence. Son arc `376->76` était scindé vers le coin opposé à celui de C ; le
graphe et les tracés C et portage de cet arc d’avant le correctif sont conservés
pour mémoire.

::: details Définition du graphe (`2368.dot`)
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


### A4. Oracle dans un état reconnu comme défaillant (la famille init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Depuis graphviz 16.1.2, l’oracle n’écrit rien pour cette famille.** `dot`
> ne rend plus rien lorsque la disposition signale une erreur : `1939`, `2470`, `2471` et
> `2796` sont donc des erreurs de l’oracle dans le relevé, et non des lignes conformant ou
> diverged ; `1435` n’est pas touché. Le portage les rend toujours comme décrit
> ci-dessous. Voir [saut de rendu 16.1.2](#render-skip-16-1-2). Le texte ci-dessous décrit
> l’état jusqu’à graphviz 16.1.1.
>
> **`graphs-structs` n’en fait plus partie.** Une erreur d’arrondi plaçait l’extrémité de
> son arête de port de record hors du polygone de routage. L’oracle patché accepte ce point
> depuis graphviz!5265 ([U12](#u12)) : il route l’arête, et le portage lui est égal depuis
> [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` et `2825` n’en font plus partie.** Chacun a un nœud dans un cluster et dans un
> ensemble de rang déclaré après lui, ce qui cassait les rangs du cluster. graphviz!5195 a
> corrigé cette cause ([U2](#u2)). L’oracle patché contient le correctif et le portage le
> suit depuis [#376](https://github.com/knowvah/dot-engine/issues/376) : les deux graphes se
> disposent sans erreur, et le portage est égal au natif. Ce qui est dit d’eux ci-dessous
> est l’état antérieur à ce correctif.

**Concernés (balayage graphviz 16.1) :** `1435` (structural-match, maxΔ 0.39 sur
un point de contrôle de spline ; il valait 503 face à l’oracle 15.x — la baisse
n’a pas été isolée par bissection) et `1581` (diverged : nombre d’enfants de
premier niveau 39 contre 22, maxΔ 0).
Les membres de la famille `1939` et `2825` sont **conformes** et ne portent
aucune entrée, et `2470` et `graphs-structs` les ont rejoints le 2026-07-11
(tous deux sont devenus conformes après l’intégration des correctifs ortho
adjacency-spill/chancmpid, fmadd `polylineMidpoint` et arrondi half-even des
égalités — le portage reproduit désormais exactement la sortie de récupération
de l’oracle, y compris les arêtes perdues identiques) ; leurs entrées
d’acceptation sont retirées. **`2796` et `2471` les ont rejoints avec
graphviz 16.1** (tous deux `conformant` dans le balayage à neuf, entrées
d’acceptation retirées) : le portage et l’oracle 16.1 s’accordent désormais sur la
sortie de récupération de `init_rank`, y compris les arêtes perdues. La cause n’a
pas été isolée par bissection (le portage dotgen 16.1 `3cfbf55c` et le correctif
de consommation des arêtes perdues `5b6b9bfc` sont les candidats) ; la
description de `init_rank` ci-dessous est conservée comme mécanisme de la
classe, et les deux identifiants sont épinglés comme conformes par le balayage de
parité.

`1581` et `2825` étaient des cas de récupération après plantage (mission
fix-element-count-bucket) : des entrées issues de fuzzing/dégénérées pour
lesquelles les tests amont affirment **uniquement** que dot ne plante pas
(`test_1581` : aucune violation ASan ; `test_2825` : pas de plantage lorsque
`rebuild_vlists` renvoie -1). C rencontre une `Error:` interne
(`install_in_rank` / `rebuild_vlists: lead is null`) et sa récupération jette
du contenu de la disposition ; le portage aboutit aux **mêmes décisions de
suppression de rankset** (parité des avertissements vérifiée : les mêmes noms de
nœuds/graphes dans les avertissements « already in a rankset » de
`mark_clusters`, cluster.c:317-320).

`2825` est désormais entièrement clos. La mission fix-2825-rebuild-vlists
(après 1581) a d’abord comblé l’écart d’une couche : le portage atteint l’état
d’erreur interne *exact* de C — stderr identique à l’octet, y compris l’ordre
des messages (`Error: rebuild_vlists: lead is null for rank 1` puis la
continuation `agerr(AGPREV, ...)` sans préfixe `concentrate=true may not work
correctly.`) — avec `dotLayoutPipeline` propageant correctement l’échec de
`dot_position` pour ignorer `dot_splines`/`dotneato_postprocess`, comme le
`dotLayout` de C (`if (r != 0) return r;` après `dot_position`,
dotinit.c:322-325). Une suite (partie 2) a ensuite comblé l’écart restant dans
la couche de rendu : l’`emit_node` de C conditionne chaque nœud à
`node_in_box(n, job->clip)` (emit.c:1806-1809), et sur ce chemin d’abandon
`job->clip` est dégénéré car `GD_bb` n’a jamais été fixé par `set_aspect` (dans
la fin ignorée de `dot_position`) — C n’émet donc *aucun* nœud, seulement les
cadres de clusters (eux aussi dégénérés). Le portage a porté cette même garde
`node_in_box` (`src/gvc/device.ts:renderNode`, en utilisant `job.bb`/`job.pad`
comme équivalent mono-page de `job->clip`) et a cessé de recalculer une boîte
englobante plausible à partir des positions vivantes des nœuds lorsque
`g.info.bb` n’est pas défini (`src/gvc/device.ts:render`, `job.bb = g.info.bb`
tel quel, comme le `gvc->bb = GD_bb(g)` d’`init_gvc`, emit.c:3272) — chaque
moteur de disposition fixe déjà lui-même `g.info.bb` avant l’exécution de
`render()` sur tout chemin hors abandon, si bien que c’est identique à l’octet
sur les graphes sains et ne modifie la sortie que sur ce chemin d’abandon.
`2825` est désormais `conformant` (sortie de 4 éléments, identique à l’octet à
l’oracle). Voir `.agent-notes/2825-rebuild-vlists-abort.md` pour le suivi
complet du mécanisme des deux parties. `1581` n’atteint jamais l’état
incohérent (c’est un *autre* bogue amont de fenêtre de cluster, pas
`rebuild_vlists`) et dispose donc intégralement son graphe survivant ; cet écart s’est
refermé avec [#376](https://github.com/knowvah/dot-engine/issues/376). La sortie de
l’oracle sur `1581` était un débris de récupération sans sémantique définie par l’amont.
Preuves :
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
Sur chacune de ces entrées, c’est l’**oracle C** qui est défaillant, de l’aveu
même de graphviz : `2471`, `1939` et `1435` sont
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
en amont (tickets
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)) ; la seule
tentative de correctif, la [MR brouillon !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
reste un brouillon non fusionné (dernière modification le 2026-03-20).
`graphs-structs` relevait de l’ancienne classe de perte de routage des records
(#102/#242/#274/#1323) que graphviz 15.0.0 stable rend correctement — une
régression de l’oracle en build de développement, corrigée par graphviz!5265
([U12](#u12)).

**Ce que fait C.** Sur les membres `init_rank` (`2796`, `2471`, `1939`), le
graphe auxiliaire des coordonnées x de dot natif ferme un cycle orienté par les
arêtes de contrainte de paroi de cluster ; son
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
ne peut pas parcourir tous les nœuds, affiche `Error: trouble in init_rank`, et
la disposition se poursuit à partir de cet état de récupération — pour
`2471`/`2796`, jusqu’à des débris de triangulation de `Pshortestpath` et des
arêtes perdues. Sur `1435` et `graphs-structs`, l’étape défaillante est pathplan
lui-même (impasses de la triangulation par découpage d’oreilles ; une arête de
port de record perdue).

**Entrées vérifiées, puis rendues fidèles (c’est la partie déterminante).** La
mission `verify-oracle-bug-family`
([dossier](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
a exporté, ligne par ligne, le graphe de contraintes que chaque côté fournit au
simplexe réseau, pour chaque membre de la famille — et a constaté que le
comportement « propre » antérieur du portage sur cette famille provenait de
**quatre véritables défauts du portage**, tous corrigés :

1. `flatEdges` sautait l’appel à
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   de C, laissant des fenêtres de rangs de clusters obsolètes après l’insertion
   de vnodes d’étiquettes d’arêtes à plat (cela seul faisait perdre **9**
   arêtes au portage sur `2471` là où C en perd 6).
2. La pénalité d’arête de même `group` se déclenchait sur les boucles plutôt que
   sur les extrémités appartenant au même groupe non vide
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` utilisait la valeur `_WIN32` de C, 100 ; la plateforme de l’oracle
   utilise 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Une impasse de triangulation interrompait `Pshortestpath` au lieu du
   avertir-et-continuer de C + repli en ligne droite
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Après correction, les exports de contraintes NS de la famille sont **identiques
ligne à ligne** à C (253 appels rank2 sur `2471` ; tous les appels sur
`1939`/`1435`/`graphs-structs`), et le portage suit C dans la récupération
reconnue comme défaillante : mêmes arêtes perdues (`3->16` sur 2796 ; les 6
identiques sur 2471), mêmes arbres d’éléments. `1939` est devenu entièrement
conforme. Les écarts numériques résiduels (et les débris de pathplan différents
de 1435) relèvent du comportement *à l’intérieur* de l’état de récupération,
que la politique du projet choisit délibérément de ne pas poursuivre.

**`2723` (erreur de segmentation ; épinglé, non poursuivi).** `dot` natif plante
avec une erreur de segmentation (code de sortie 139) sur `tests/2723.dot` (non
orienté, groupes `rank=same`, arêtes étiquetées), si bien que C n’a aucune
sortie à égaler. Le
[ticket amont #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) est
ouvert et `tests/test_regression.py:test_2723` est `xfail`. Le portage lève
`InternalError` (`INTERNAL_ERROR`, avec une cause `TypeError` provenant de
`src/layout/dot/flat.ts:flatLabelYpos`, où `rank[r-1]` est indéfini). Faute
d’oracle correct, l’échec honnête demeure et le portage n’est pas modifié ;
`src/layout/dot/flat-2723.test.ts` l’épingle. Mettez ce test à jour si l’amont
corrige le ticket.

**Note de politique.** La position antérieure sur A4 (« le portage répond aux
attentes du ticket ; ne pas répliquer ») reposait sur la conviction que le
graphe auxiliaire acyclique du portage provenait d’une variante locale bénigne.
Ce n’était pas le cas — il provenait du défaut (1), qui égarait manifestement
`2471`. La fidélité au code source C l’a emporté : le portage reproduit
désormais les résultats défaillants reconnus de C à partir d’entrées dont
l’identité est vérifiée, et chaque entrée ici doit être **re-mesurée lorsque
l’amont corrige le ticket correspondant** (la sortie de l’oracle changera ;
attendez-vous à ce que ces identifiants s’allument comme des régressions lors de
cette mise à niveau — c’est voulu, ce n’est pas de la pourriture).

**Preuves.** Pages de comparaison par identifiant (rendus côte à côte +
dossiers de preuves) :
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(base de référence avant correctif conservée dans
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefacts de diagnostic : `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Octets d’entrée invalides (représentation de l’encodage) {#a5-invalid-input-bytes-encoding-representation}

**Concerné :** aucun dans le relevé depuis #207. `1367` était la seule entrée
(diverged, maxΔ 0, une différence structurelle) ; il est désormais **conformant** et son
acceptation est retirée. Ce qui reste sous A5 est la limite propre à l’API en chaînes et
les deux paragraphes qui la suivent.

**Ce qui différait.** `1367` contient un octet de queue UTF-8 isolé (`0x80`) à l’intérieur
d’un nom de nœud. C traite les octets de queue isolés 0x80–0xBF comme des « caractères
valides se représentant eux-mêmes » (`lib/common/utils.c:htmlEntityUTF8`, sans
avertissement), et le texte `<title>` du nom de nœud contourne entièrement la conversion de
jeu de caractères (les octets d’`agnameof` vont directement à `gvputs_xml`). Le SVG de
l’oracle contient donc l’octet brut et **n’est pas de l’UTF-8 valide** malgré l’encodage
déclaré. Le banc du corpus décodait un tel fichier en Latin-1 (`0x80 → U+0080`), si bien
que le portage émettait de l’UTF-8 bien formé (`\xc2\x80`).

**Comment il a été clos.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
donne au portage le modèle d’octets de C. `parse` prend les octets du fichier sous forme de
`Uint8Array` ; un octet qui n’appartient à aucune séquence UTF-8 bien formée est transporté
comme un surrogate bas non apparié (U+DC00 + octet), mesuré comme un octet, et réécrit
comme cet octet par `encodeBytes`. Les workers du corpus lisent et écrivent désormais des
octets ; le même changement a donc clos le reste de la famille : `1472` (largeurs
d’étiquettes, le décompte d’octets de l’opération `T` de xdot, les deux avertissements de
repli en Latin-1 ; égal à l’octet au natif sur `-Tdot` et `-Txdot`), les lignes `plain` de
`graphs-b56` sur sept moteurs, et les lignes `json` de `share-Latin1` et `windows-Latin1`.

**Ce qu’une chaîne ne peut toujours pas faire.** `renderSvg`, `tryRenderSvg` et
`renderSvgAsync` prennent une chaîne, tout comme `parse(string)`. Une chaîne n’a aucun moyen
de dire « l’octet `0x80` » : U+0080 est la séquence valide de deux octets `C2 80`, et c’est
ce que le portage mesure et écrit pour lui. Un appelant qui a besoin du résultat du natif
pour un fichier qui n’est pas de l’UTF-8 valide donne les octets à `parse`. C’est le contrat
de l’API, et non une divergence sur une ligne du corpus. Les autres cas résiduels sont
énumérés dans ADR-0005 : une séquence multi-octets bien formée dans une entrée en octets
`charset=latin1` (C la convertit octet par octet, le portage garde le caractère), et les
étiquettes de type HTML qui contiennent des octets invalides.

**Les avertissements HTML `SIDES` montrent un octet comme un caractère.** `sidesfn`
(`lib/common/htmllex.c`) avertit une fois pour chaque octet de la valeur qui n’est pas `l`,
`t`, `r` ou `b`. Elle affiche l’octet avec `%c` et sa valeur `char` signée avec `%d`. Pour
une lettre non ASCII (`é` vaut `0xC3 0xA9`), la version native écrit deux octets isolés, si
bien que son stderr n’est pas non plus de l’UTF-8 valide. Le portage affiche les deux mêmes
avertissements avec les mêmes nombres (`-61`, `-87`). Comme ses avertissements sont des
chaînes JS, il montre chaque octet comme le caractère ayant ce point de code Latin-1 (`Ã`,
`©`). #207 a laissé cela tel quel (hors de son périmètre).

**Certaines références numériques de caractère dans les étiquettes gardent leur
caractère.** `htmlEntityUTF8` (`lib/common/utils.c`) écrit lui-même la valeur d’une
référence sur un à trois octets. Pour `&#127;`, `&#2047;`, un surrogate (`&#55296;` à
`&#57343;`) et toute valeur supérieure à `0xFFFF` (`&#128512;` donne `FF 98 80`), ces
octets ne sont pas de l’UTF-8 valide, et la version native les écrit tels quels. Le portage
écrit le caractère que désigne la référence (U+FFFD pour un surrogate). La largeur du texte
est estimée octet par octet, donc la largeur de l’étiquette peut aussi différer. Les
étiquettes HTML ne sont pas concernées : expat décode leurs références en UTF-8 valide. Le
modèle d’octets pourrait désormais contenir les octets du natif, mais les écrire changerait
la sortie pour une entrée sous forme de chaîne, ce que la décision sur #207 excluait ; la
question est [#339](https://github.com/knowvah/dot-engine/issues/339).

**Un DEL brut sous `charset=latin1` garde son unique octet.** `latin1ToUTF8`
(`lib/common/utils.c`) n’écrit une valeur sur un octet que lorsqu’elle est inférieure à
`0x7F` ; dans un graphe `charset=latin1`, le natif écrit donc l’octet `7F` comme `C1 BF`,
qui n’est pas de l’UTF-8 valide. Le portage garde U+007F, comme il le fait pour `&#127;`,
pour une entrée en chaîne comme en octets ; c’est la même question, #339.

**Preuves.** Pour `1367`, l’état antérieur à #207 :
[page de comparaison](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(rendu côte à côte + dossier de preuves). Pour la clôture : le tableau des lignes atteintes
dans
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
et les 45 sondes de l’oracle rejouées par `src/common/html-entities.bytes.test.ts`.

---

### A6. Dépassement de capacité de `unsigned int` du canevas sur une entrée dégénérée {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Concernés :** aucun. sfdp `2556` (une disposition NaN) est égal au natif depuis [#208](https://github.com/knowvah/dot-engine/issues/208) ; voir [A6b](#a6b-degenerate-nan-layout). `1314` — une entrée issue de fuzzing (`fontsize="991836031967s8"`)
dont la taille de police absurde fait gonfler le dessin à environ 2.75e11 pt — est **conforme** avec graphviz 16.1 et son
acceptation est retirée : le portage réduit désormais la taille de page comme le
fait la conversion `ROUND` native (`47f3165d`) et construit le cadrage de page
dans l’ordre de `setup_page` (`da6c4a53`). Les paragraphes de mécanisme
ci-dessous décrivent la différence d’origine.

**Ce qui se passe.** C stocke `job->width` / `job->height` en **`unsigned int`**
(`gvcjob.h:327-328`). Le `ROUND(...)` de cette énorme taille en points
(`emit.c:1249-1250`) dépasse 32 bits et boucle modulo 2³², et le backend SVG
l’émet via un `%d` **signé** (`gvrender_core_svg.c:258-259`) — C affiche donc
`height="-425618343"`. Le portage conserve la valeur mathématiquement cohérente
(sans bouclage). Toutes les autres valeurs — `cx/cy/rx/ry` de l’ellipse du
nœud, le `translate` racine, le polygone, le `font-size` du texte — sont
identiques à l’octet ; seuls la largeur/hauteur de l’élément `<svg>` de plus
haut niveau diffèrent.

**Pourquoi nous ne le poursuivons pas.** Répliquer le dépassement d’entier
32 bits de C n’est pas un comportement de disposition qui mérite d’être porté,
et l’entrée est dégénérée. À réexaminer si l’amont corrige le dépassement (par
exemple en élargissant le champ ou en plafonnant la taille).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Disposition dégénérée en NaN (`sfdp`, `repulsiveforce` pathologique) — CLOS {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Statut (2026-11-30) : clos.** `2556` est égal au natif en `plain`, `plain-ext`,
`dot`, `xdot`, `svg` et `json` depuis
[#208](https://github.com/knowvah/dot-engine/issues/208), et son acceptation est
retirée. La section est conservée comme documentation historique.

**Classe.** `repulsiveforce=100` (⇒ la force répulsive utilise `pow(dist, 101)`)
conduit le solveur à ressorts-électrique à **NaN dans les deux moteurs**. L’oracle
natif lui-même émet des positions de nœuds et d’arêtes toutes `nan` et une boîte
englobante dégénérée. Seule différait la manière dont chaque côté écrivait cette
disposition.

**Mécanisme.** Cette section disait auparavant que C arrondit `NaN` en `int`.
C’était faux. `compute_bb` démarre sa boîte à `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) et l’agrandit avec `fmin` /
`fmax` (`expandbp` et `expandbbf`, `lib/common/geomprocs.h:45-66`), qui renvoient
l’autre opérande lorsque l’un est NaN. Aucune boîte de nœud et aucun point de
spline n’entre dans la boîte, qui garde donc ses valeurs de départ, et la
translation par le coin inférieur gauche donne `bb="0,0,-4.295e+09,-4.295e+09"`.
Le portage démarrait à ±Infinity, agrandissait la boîte avec `Math.min` /
`Math.max` (qui renvoient NaN) et retombait sur une boîte nulle.

**Clos ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Les deux
copies de `compute_bb` du portage utilisent les valeurs de départ de C et `fmin` /
`fmax`, et comparent les étiquettes comme le fait `addLabelBB`
(`src/common/compute-bb.ts`) ; `plain` imprime `nan`, `inf` et `-0` comme le fait
`%.5g` de C (`lib/common/output.c:71`). Les opérations de dessin des arêtes que
cette section énumérait aussi ne différaient plus au début de #208 : `xdot` ne
différait que par `bb` et le polygone d’arrière-plan. Le même changement donne la
disposition NaN du natif pour neato `mode=sgd` lorsque les deux nœuds d’un terme
coïncident (`lib/neatogen/sgd.c:223-225` n’a aucun test de zéro ; le portage
sautait auparavant le terme).
Une différence sur une telle disposition reste ouverte et n’est pas acceptée :
lorsque tous les points d’une arête étiquetée sont NaN, le natif abandonne dans
`polylineMidpoint` (`lib/common/splines.c:1224`) et le portage renvoie une sortie
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Correctifs du portage qui ont rendu cet état atteignable (non écartés :
de vrais bogues).** Auparavant, le portage ne pouvait même pas atteindre l’état
dégénéré : (1) `armPow` (`src/common/arm-pow.ts`) lançait une exception sur tout
argument hors chemin rapide ; il porte désormais toute la branche des cas
particuliers du `pow.c` d’ARM, de sorte que `pow(NaN, y) = NaN` comme dans
libm. (2) `bezierClip` (`src/common/splines-geom.ts`) bouclait indéfiniment sur
des points de contrôle NaN parce que son test de convergence était la négation
naïve du `while (ABS > .5)` de C (équivalente pour des valeurs finies, pas pour
NaN) ; il reflète désormais exactement C et se termine sur NaN. Les deux sont
fidèles à C et ne concernent que des entrées NaN.

---

### A7. Frontière d’arrondi de `round()` pour la paroi de boîte (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Concernés :** `graphs-honda-tokoro` et (ajouté le 2026-07-28, nouveau dans
l’univers de 905 éléments) son jumeau de `graphs/directed/`,
`tree-graphs-directed-honda-tokoro` (tous deux structural-match, maxΔ ≈ 1 pt sur
l’unique arête `n012->n011`). Le jumeau ne diffère que par des attributs
`samearrowhead`, qui ne touchent pas le routage de cette paire — sa géométrie
`n012->n011` est identique à l’octet à celle de l’identifiant accepté, côté
portage comme côté oracle, si bien que le mécanisme ci-dessous s’applique tel
quel.

**Ce qui diffère.** La paroi de la boîte du couloir de tête de `maximal_bbox`
tombe à x=90 en interne dans C contre x=89 dans le portage pour le port
`samehead` partagé des deux parallèles `n012->n011`. La construction du port
partagé (`buildSharedPort`) et le regroupement des parallèles sont tous deux
conformes à C à l’octet ; l’écart de 1 px n’est qu’un artefact de frontière
d’arrondi de `round()` — environ 1e-14 de bruit en virgule flottante en amont
fait basculer vers l’entier voisin une valeur située exactement sur une
frontière `.5`. La formule de `maximal_bbox` du portage reflète déjà
exactement celle de C.

**Pourquoi nous ne le poursuivons pas.** `round()` est une primitive que
traverse chaque arête routée du corpus ; infléchir son comportement à la
frontière pour égaler ce seul cas est un risque de régression à l’échelle du
corpus pour 1 px sur 2 arêtes — la même contrainte de primitive partagée que
l’arrondi de l’enveloppe de contrôle noté dans
`bbox-class-control-hull-vs-curve`. Diagnostic complet :
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Arrondi `fp-contract`/FMA contre IEEE strict (`dot`) — CLOS {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Statut (2026-10-12) : clos.** Plus aucun identifiant du corpus n’est accepté
sous cette classe ; la section est conservée comme documentation historique. Les
deux instances connues sont **`conformant`** : `2620` (2026-07-11) et `2646`
(2026-10-12).

**Décidé à chaque site (2026-12-13, #336).** La sortie du compilateur de l’oracle
lui-même énumère chaque multiplication-addition que clang contracte. Pour chacune dans
une fonction C que le portage possède, un registre
(`plans/issue-336-fma-contraction/harness/ledger/`) indique ce que fait le portage : il
la fusionne au moyen de `fma()` (`src/common/fma.ts`), la laisse simple parce que le
produit est exact, ou la laisse non fusionnée là où la boucle vectorielle principale de
l’oracle le fait. Les appels à `fmin`/`fmax` passent par `src/common/libm-fminmax.ts`.
`poly_init` était déjà fusionné avant #336. La suite est conservée à titre historique.

**Classe.** clang arm64 compile le binaire de l’oracle avec
`-ffp-contract=on`, fusionnant certaines séquences multiplication-addition en
instructions FMA uniques ; le portage s’exécute sur V8, qui applique l’arrondi
IEEE-754 strict. Sur des entrées identiques au
bit près, les deux divergent de 1 à 2 ULP à l’endroit où le compilateur a choisi
de contracter l’expression. Deux instances étaient connues, à deux endroits différents, avec deux mécanismes
d’amplification différents :

- **2646** — l’ULP naissait dans la résolution cubique `points2coeff`/`solve3` de
  `Proutespline` et faisait basculer directement le nombre de racines de l’ajusteur
  de splines.
- **2620** — l’ULP naissait dans la boucle d’étendue des sommets de polygone de
  `poly_init` (dimensionnement des nœuds) et était amplifié en aval par la
  troncature entière fidèle de `ortho` à chaque relaxation, jusqu’à faire
  basculer une égalité de coût entre corridors du labyrinthe.

**Clos : `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Trois tronçons longs en mode smode (`edge2575`,
`edge3905`, `edge15467`) se terminent sur une paroi de barrière avec une
tangente parallèle, de sorte que la cubique d’intersection de `splinefits` a une
quasi racine double. `points2coeff` construit cette cubique par annulation
catastrophique ; l’oracle fusionne `route.c:397-398` et `solvers.c:43`, si bien
que le portage en IEEE strict obtenait un nombre de racines de `solve3`
différent, un croisement parasite et une division par deux de `a` supplémentaire
(maxΔ 42.09). La conclusion antérieure selon laquelle c’était irréductible
(« émulation logicielle du FMA dans tout l’ajusteur de splines », avec un
correctif partiel réfuté) a été infirmée : les sites de contraction sont finis et
énumérables. Le portage reflète désormais chaque contraction dans `points2coeff`
(`route.c:397-398`), `splineintersectsline` (371-372, 374, 360-361, 383-384),
`solve3` (`solvers.c:41, 43, 46`) et son `solve2` inliné (80, 85), et
`solve3`/`solve2`/`solve1` sont re-portés à la forme de C. Les 42 432 appels
capturés à `Proutespline` de `2646` sont identiques au bit près à l’oracle
(ligne du journal « T7 land »). Diagnostic d’origine (toujours valable pour le
mécanisme) : `plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Concerné (historique) :** `2620` (était structural-match, maxΔ 585 ; 423
différences sur 24 chemins d’arêtes + 22 pointes de flèche). **Devenu conforme
le 2026-07-11** : le portage fidèle du débordement du tampon d’adjacence de
`sgraph` + de l’inclusion bidirectionnelle de `chancmpid` (voir
`.agent-notes/ortho-maze-circo-rca.md`) a supprimé la divergence ; l’entrée
d’acceptation est retirée et cette section est conservée comme documentation de
la classe A8.

**Ce qui diffère.** Le pipeline `ortho` (`splines=ortho`) est conforme à C à
l’octet pour des entrées identiques — prouvé en injectant l’entrée exacte du
labyrinthe de C (coordonnées, `xsize`/`ysize`) dans l’étape ortho du portage :
378/378 segments routés ressortent identiques à l’octet, donc rien dans
`src/ortho` n’est en cause. La véritable divergence est de 1 à 2 ULP dans
l’*entrée* du labyrinthe : le `ysize` du nœud (et, par accumulation au sein du
rang, `ND_coord.y`) calculé dans la boucle d’étendue des sommets de polygone de
`poly_init` de C (`shapes.c`), qui sous `-ffp-contract=on` fusionne
`R.x += sidelength*cosx` en un FMA environ 1 ULP plus grand que l’arithmétique
IEEE stricte du portage (les deux côtés implémentent l’expression
arithmétiquement identique). `2620` compte 173 nœuds polygonaux à largeur
fractionnaire ; tous montrent C ≥ portage de 1 à 2 ULP. Cet ULP est amplifié —
et non introduit — par la relaxation de Dijkstra d’`ortho`, qui tronque
fidèlement sa distance courante à chaque pas (`sgraph.c:165`, reflété par le
portage sous la forme de `Math.trunc`) sur des poids dérivés des étendues brutes
des cellules (`maze.c:257`). La géométrie décalée d’un ULP fait basculer une
égalité de coût entre corridors pour 4 arêtes routées (chemins + leurs pointes
de flèche) ; les autres différences sont des renumérotations de ±1 piste en
cascade à partir de ces 4 bascules.

**Pourquoi c’était accepté alors (montré par une expérience contrôlée ; historique).** Un banc autonome en C ne faisant varier que `-ffp-contract` a
reproduit les deux côtés sur le sommet d’hexagone divergent :
`-ffp-contract=on` → `310.29250168188713` (concorde avec l’oracle),
`-ffp-contract=off` → `310.29250168188707` (concorde avec le portage), l’opération
divergente étant isolée au sommet `i=3` (`R.x=-0.50000000000000011` fusionné
contre `-0.5` non fusionné). Une seconde expérience d’injection d’entrée (seule
variable : les valeurs d’entrée d’ortho) a confirmé l’amplificateur : fournir au
propre `orthoEdges` du portage les `coord`/`xsize`/`ysize` exacts de C ramène à 0
les 4 divergences de corridors — le code d’ortho n’a aucun défaut, il est
simplement sensible (comme le propre routage à coûts de labyrinthe de C) à un
décalage de 1 à 2 ULP de son entrée.
À l’époque, cela avait été accepté comme un artefact de compilation ; le portage le
fusionne désormais.
Diagnostic complet :
`plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Exception émulée (non acceptée) : `visibility.c:area2`.** Un site de contraction EST
reproduit au bit près plutôt qu’accepté : le `area2` de pathplan se compile en
`fnmul`+`fmadd` (produit exact moins second produit arrondi), si bien que son signe n’est
pas 0 pour tout point d’un segment, pas même pour un point de requête égal au bit près à
une extrémité de segment. `src/pathplan/visibility.ts` fusionne le même produit, et
`src/pathplan/triang.ts:area2Sign` prend le signe : la différence simple décide là où les
signes simple et fusionné concordent de façon démontrable, et la valeur fusionnée le fait
pour les cas proches de zéro. Jusqu’à graphviz!5265 ([U12](#u12)), la fonction était
`triang.c:ccw`, et `Pshortestpath` échouait lorsque ce signe plaçait une extrémité hors de
tous les triangles (« destination point not in any triangle ») : `makeMultiSpline` retombait
alors sur le routage simple pour chaque 2-cycle fusionné. Depuis
[#450](https://github.com/knowvah/dot-engine/issues/450), une extrémité située à moins de
1e-6 à l’extérieur prend le triangle le plus proche, des deux côtés.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. Trigonométrie de libm à 1 ULP → bascule d’égalité cocirculaire du CDT (multispline `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Classe.** Les `Math.sin`/`Math.cos` de V8 ne sont pas identiques au bit près
aux `sin`/`cos` de libm d’Apple (prouvé : désaccord de 1 ULP à `2π·4.5/8`, l’un
des huit angles de coin d’obstacle ellipse). L’arrondi trigonométrique de V8 dépend aussi du CPU et de la version de Node : à cet angle, Node 22–26 sur arm64 renvoient la valeur décalée de 1 ULP, alors que Node 26 sur x64 et Node 20 sur arm64 renvoient la valeur correctement arrondie. Les parcours et les RCA de ce registre ont été menés aux côtés de l’oracle sur son hôte macOS arm64. Les coins de l’octogone circonscrit
de `makeObstacle` héritent de cet ULP, si bien que les coordonnées d’entrée du
routeur triangulaire diffèrent de celles de l’oracle d’au plus 6e-14. Les
dispositions symétriques (nœuds de même taille sur un rang/anneau) rendent les
quadrilatères du routeur **exactement cocirculaires** en arithmétique réelle, si
bien que le prédicat d’incercle exact se trouve sur le fil du rasoir : l’ULP en
entrée inverse son signe, la diagonale de la triangulation de Delaunay
contrainte bascule, et le polygone de couloir qui faisait échouer `Pshortestpath`
dans l’oracle (« destination point not in any triangle » → repli en spline
simple) réussissait dans le portage (ou inversement). Les splines obtenues différaient
d’environ 0.2–0.5pt. Depuis graphviz!5265 ([U12](#u12)), un couloir n’échoue plus parce que
l’arrondi place un sommet à l’extérieur ; cet effet de la classe a donc disparu ; une
diagonale basculée peut encore choisir un autre couloir. Cousin des **A3**/**A8**
(désormais closes) : une contrainte irréductible de
portabilité en virgule flottante située sous la sémantique du source C — égaler
exigerait de reproduire en JS l’arrondi exact des `sin`/`cos` de libm d’Apple.

**Réévaluation 16.1.** La géométrie du couloir multispline manquait la
contraction FMA de clang (radicande du coin d’ellipse, `mkCtrlPts`, `DIST` =
sqrt(fmadd), le produit scalaire de `line_intersect`) ; `f66ac638` (`fix(neato):
mirror fma contraction in multispline routing geometry`) l’a reflétée. `241_0`
de twopi et de neato — que cette classe avait attribués à l’égalité
cocirculaire ci-dessous — sont devenus **conformes** (acceptations retirées), et
`42` de sfdp s’est révélé ne comporter aucune égalité (c’est de la dérive A1,
voir [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` de fdp est devenu **conforme** plus tard, après une seconde correction côté portage de la triangulation (ordre des sommets des faces après un échange d’arête ; voir le paragraphe fdp ci-dessous). `241_0` de circo est devenu **conforme** avec `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon` : sur arm64, le `Math.sin(9π/8)` de V8 est à 1 ULP de la valeur de libm
correctement arrondie, ce qui déplaçait un coin de chaque obstacle elliptique et faisait
basculer le couloir (acceptation retirée). Le portage lit désormais les neuf valeurs de coin dans une table de la libm de l’hôte, si bien que le résultat ne dépend plus du `Math.sin` du runtime. `241_0` de sfdp a été rediagnostiqué par la même
tâche et relève désormais de A1 (voir le paragraphe sfdp ci-dessous).

**Concernés :** `2343`,
`2239`, `share-b29`, `windows-b29`
(twopi, 1 à 2 différences de position d’étiquette d’arête chacun — l’ULP de
libm naît dans la trigonométrie des sommets unitaires de `poly_init`
(`hypot`/`atan2`/`sin`), place la hauteur calculée d’un nœud un ULP au-delà du
plancher de taille minimale sur lequel l’oracle tombe exactement, et se
propage via `floor()` dans le chargement du R-tree des xlabels jusqu’à une
bascule de candidat d’étiquette unique. Un correctif par `hypot` à arrondi
correct a été essayé et RÉFUTÉ : il corrigeait `2343` mais faisait régresser
`2168_3`, dont le dimensionnement d’octogone passe par le même appel où la
valeur de l’oracle n’est PAS celle arrondie correctement — aucune politique de
`hypot` déterministe n’égale l’oracle sur les deux). `2168_1` figurait à
l’origine dans cette classe mais est devenu conforme dès que le portage a émulé
le `ccw` contracté en FP de l’oracle (`triang.ts` de pathplan) : son échec de
couloir était gouverné par le rejet des extrémités-sommets de `pointintri` sous
FMA, que le portage reproduisait au bit près, si bien que l’égalité d’ULP
de la diagonale CDT n’y apparaissait plus. Depuis graphviz!5265 ([U12](#u12)), le couloir
n’échoue d’aucun côté, et `2168_1` est égal au natif sur neato, circo, fdp et sfdp.

**Pourquoi c’est accepté (irréductibilité prouvée par une expérience
contrôlée).** Le CDT lui-même est disculpé : le `mkSurface` du portage est un
portage fidèle de l’insertion incrémentale de GTS 0.7.6 (`cdt.c` : découpage
1→3 + `swap_if_in_circle` récursif, arêtes de contrainte préalablement créées et
non échangeables, application des contraintes par `remove_intersected_*` +
`triangulate_polygon`), et un banc autonome en C liant la **vraie bibliothèque
GTS** et alimenté par les entrées exactes au bit près du routeur du portage
reproduit la triangulation du portage face pour face (2168_1 : 22/22 ; 241_0 :
185/185). L’évaluation en rationnels exacts du déterminant d’incercle sur les
deux jeux d’entrées confirme l’inversion de signe (+1 avec les entrées du
portage, −1 avec celles de l’oracle). La variable résiduelle — la différence de
1 ULP de la trigonométrie — a été isolée en comparant directement les motifs de
bits de `Math.sin`/`sin`.

**Acceptation au niveau de la piste d’un moteur (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Les **pistes xdot des moteurs**
twopi/circo (`parity-twopi.json` / `parity-circo.json`, oracle natif
`dot -K <engine> -Txdot`, `test/corpus/engine-walk.ts`, comparaison sémantique
des opérations de dessin à ±0.01 — voir `test/golden/compare-xdot.ts`) font
apparaître ce même mécanisme indépendamment du relevé SVG du moteur dot cité
plus haut : twopi `2239` (1 différence d’opération de dessin — la bascule de
position du texte d’étiquette d’arête `_ldraw_`, le même ULP de trigonométrie
des sommets unitaires de `poly_init` se propageant par la chaîne `floor()` du
R-tree des xlabels ; `2343`, `share-b29` et `windows-b29`, acceptés à l’origine
sous cette entrée, ont été *corrigés* le 2026-07-11 par la contraction fmadd
fidèle dans `polylineMidpoint` — voir le paragraphe de la famille b29 plus bas)
et circo `241_0` (41 différences d’opérations de dessin, Δ≈0.2pt sur la Bézier
routée de l’arête `1->2` — la même bascule de couloir de diagonale CDT ; journal
de décisions, entrée du 2026-07-10 « CDT rewritten as faithful GTS port;
2168_3 outline-ring obstacle; 56/osage bb clobber; A9 filed » ; **retirée le 2026-10-23** — conforme depuis que le portage prend le
`cos`/`sin` de la libm de l’hôte pour l’octogone de l’obstacle, voir la réévaluation 16.1
ci-dessus). Accepté au
niveau de la piste du moteur via `test/corpus/accepted-divergences-engines.json`,
joint à `PARITY-twopi.md`/`PARITY-circo.md` par `parity-report.ts` — la même
jointure que `accepted.ts` effectue pour `PARITY-dot.md` sur la piste dot.

**circo `2475_2` et `2095_1` — égalité de `hypot` de closestNode cocirculaire
(corrigé).** Dans une composante de 28 nœuds de ce graphe de 10762 nœuds, le
`getRotation` de circo (`circpos.c:73-92`) choisit le nœud du bloc le plus
proche de l’origine de la disposition via `hypot` pour décider de la rotation du
sous-bloc. Deux nœuds cocirculaires sont effectivement équidistants ; le
`Math.hypot` de V8, à arrondi correct, et le `hypot` de libm d’Apple
arrondissent cette distance à 2 ULP d’écart, ce qui inverse le `<` strict,
sélectionne un nœud différent et fait pivoter/réfléchir le sous-bloc d’environ
20° (18 nœuds bougent, maximum 296.7pt ; les 10744 autres nœuds sont identiques
au bit près, de même que l’arbre des blocs, l’ordre du cercle et chaque
`centerAngle`). `2095_1` tombait sur la même égalité (2197 différences
d’opérations de dessin, trois rotations rigides de blocs). Les deux étaient
acceptés jusqu’au 2026-10-16, date à laquelle la recherche du nœud le plus
proche est passée au modèle exact au bit du `hypot` d’Apple dans le portage
(`src/common/libm-hypot.ts`) ; les deux sont désormais conformes. Reproduction
autonome : `.agent-notes/circo-2475-590-repro.dot` ; analyse de cause racine
complète : `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP de coordonnée radiale amplifié par le R-tree des xlabels.**
(Historique depuis graphviz 16.1.2 : `2470` est sorti de tous les balayages de moteur avec
[le saut de rendu](#render-skip-16-1-2), et ses entrées de registre sont retirées.
`twopi` natif le rend toujours.)
2470 est un graphe de 140 arêtes dont les étiquettes d’arêtes HTML `<table>`
s’agglutinent sur des ancres radiales quasi coïncidentes. Dans la famille neato,
les étiquettes d’arêtes sont placées comme étiquettes externes par le placeur
glouton de xlabels (`label/xlabels.c`), qui choisit le coin candidat qui se
chevauche le moins via un R-tree ordonné de Hilbert. Les splines et coordonnées
de nœuds du portage concordent avec l’oracle à la précision d’émission (zéro
différence de spline/nœud/boîte englobante, même à 1e-7), mais le `ND_coord.y`
radial d’un nœud diffère d’environ 2 ULP (`sin`/`cos` de libm d’Apple contre
`Math` de V8) — bien en dessous du critère de conformité, mais il chevauche
exactement à 0 la frontière `floor(pos.y − sz.y/2)` dans `objplpmks`, faisant
basculer d’une unité le rectangle R-tree de cet objet. Le changement d’ordre de
Hilbert/de regroupement d’arbre fait que `RTreeSearch` élague une branche
différente, si bien qu’environ 140 étiquettes se calent chacune sur le coin
candidat voisin (chaque écart étant un pas fixe (+largeur, −hauteur de ligne)). Le
placeur, l’ordre des objets, l’arrondi des rectangles, `CombineRect` (qui reflète
fidèlement la bizarrerie min-min de C) et la clé de Hilbert int32 ont chacun été
vérifiés fidèles ; la divergence est l’ULP de trigonométrie radiale en amont,
irréductible pour la même raison que twopi `1855`. Accepté le 2026-07-11 ;
analyse de cause racine complète : `.agent-notes/twopi-2470-rca.md` (qui
documente aussi que la « réussite » matinale de cet identifiant était un
artefact d’un binaire d’oracle périmé, et non une régression du portage).

**osage `1855` — bavure fp-contract sur les sommets d’obstacle (osage, corrigé).** Distinct de
l’entrée de miroir radial de twopi `1855` ci-dessus : sous osage, les centres de
nœuds sont exacts au bit près par rapport à l’oracle, et les 110 différences
d’opérations de dessin sont trois arêtes routées autour d’obstacles placées du
côté miroir d’une rangée de nœuds (X exact au bit près, Y en miroir). Les
sommets d’obstacle en octogone issus de
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) diffèrent de
C de 3 à 4 ULP parce que le `-ffp-contract=on` de clang fusionne les chaînes
`a·b±c` d’`ellipse_tangent_slope`/`line_intersection` en FMA à arrondi unique
tandis que V8 arrondit chaque opération : l’arrondi fusionné de C fait
s’effondrer une colonne de gouttière de valeurs x de coins en un seul double
identique au bit près (exactement colinéaire), alors que celui du portage la
scinde en deux valeurs distantes de 1 ULP. Cela inverse le test de tangence de
visibilité `clear()` — la gouttière n’est plus bloquée —, ajoutant environ 20
arêtes de visibilité, et Dijkstra résout l’égalité d’homotopie haut/bas vers le
côté miroir. Expérience contrôlée : injecter les coordonnées exactes d’obstacle
de C dans le portage par ailleurs intact donne **zéro** arête divergente,
disculpant entièrement l’arrangement légal, la visibilité, Dijkstra et la chaîne
de splines ; injecter seulement les `cos`/`sin` de libm de C est sans effet.
Accepté le 2026-07-11 ; analyse de cause racine complète :
`.agent-notes/osage-spline-family-rca.md`. Corrigé par `af7e291b`, qui modélise les
multiplications-additions fusionnées de l’oracle : dans le balayage du 2026-12-16, `1855`
d’osage réussit sur xdot, json et plain ; ses entrées des moteurs, json et plain sont donc
retirées. Le même balayage retire les entrées json de fdp `2183`, `56` et `graphs-viewport`,
désormais conformes.

**Famille b29 (twopi, corrigée).** Les quatre variantes b29 partageaient un même fil du
rasoir : l’étiquette d’arête `EqmtTyp` (`Node14732->Node14731`) se trouvait sur une
égalité exacte de sélection de côté de placeLabels, dont l’issue dépendait d’une dérive
de disposition twopi de 1 ULP dans les objets environnants. Avec la contraction fmadd
fidèle dans `polylineMidpoint` (correctif de la famille states, 2026-07-11), l’ancre
d’étiquette du portage est devenue identique au bit près à celle de l’oracle, et
pourtant l’égalité se résolvait encore à l’opposé sur deux des quatre variantes
(`graphs-b29`, `linux.i386-b29`) tandis que les deux autres (`share-b29`, `windows-b29`)
étaient conformes — et la différence d’étiquette A9 acceptée de `2343` a entièrement
disparu. Borne : 1 opération de dessin, Δ12pt sur le y de l’étiquette. Le 2026-10-20,
chaque évaluation de Bézier du portage est passée par un seul `bezier()` fusionné, comme
clang contracte le `Bezier` de graphviz (`e37e72f0`). Cela a supprimé la dérive
en amont : `graphs-b29` et `linux.i386-b29` sont désormais conformes eux aussi, et leurs
acceptations sont retirées. Analyse de cause racine complète :
`.agent-notes/twopi-states-rca.md`.

Le même fil du rasoir de placeLabels apparaissait sur la piste **osage** (accepté le
2026-07-11, analyse de cause racine complète : `.agent-notes/osage-small-tail-rca.md`) :
`linux.i386-b29` et `share-b29` (2 différences d’opérations de dessin chacun — l’ancre
en x d’une étiquette d’arête tombe à 878.28 contre 841.06, placée symétriquement autour
du milieu de spline, identique au bit près, 859.67, c’est-à-dire ±la demi-largeur de
l’étiquette ; les deux variantes sont le miroir l’une de l’autre) et `1652` (2
différences d’opérations de dessin — deux arêtes font chacune basculer une ancre
d’étiquette autour d’un milieu identique, l’une en x et l’autre en y, avec des splines
et des pointes de flèche identiques au bit près ; l’oracle rend complètement, ce n’est
donc pas l’instabilité connue de délai dépassé du natif). Dans chaque cas, la géométrie
des arêtes était exacte au bit près et seule l’égalité de sélection du côté de
l’étiquette se résolvait à l’opposé sur un environnement dérivé de 1 ULP. Le `bezier()`
fusionné du 2026-10-20 (`e37e72f0`) a supprimé cette dérive aussi : les trois sont
désormais conformes, de même que `2371` d’osage, non accepté, et leurs acceptations sont
retirées.

La piste osage porte le triplet `polypoly` (`graphs-polypoly`, `share-polypoly`,
`windows-polypoly` ; accepté le 2026-07-11, analyse de cause racine complète dans
`.agent-notes/patchwork-tail-rca.md`) : la seule opération divergente est le
`cos(π+θ)` transcendant brut à un sommet de quadrilatère déformé d’orientation
180 — le `Math.cos` de V8 est à arrondi correct tandis que le `cos` de libm
d’Apple porte une erreur de ±1 ULP dépendant de l’argument (si bien que ce n’est
que sous libm que `|cos(π+θ)| ≠ |cos(θ)|`) ; l’écart de taille de nœud de 1 ULP
alimente le `GRID`/`ceil` de pack, fait basculer une égalité de périmètre, et le
qsort place deux composantes dans les cellules d’empaquetage l’une de l’autre —
un échange rigide de nœuds entiers, sans erreur de forme ni de routage. Aucune
réécriture déterministe ne peut reproduire une transcendante de libm qui n’est
pas à arrondi correct, la forme typique de A9.

Le même mécanisme a été confirmé le 2026-07-28 sur le jumeau plus grand
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nouveau dans
l’univers de 905 éléments ; 112 différences d’opérations de dessin, osage
uniquement). L’opération divergente est le même site de 1 ULP, `cos(π+θ)` du nœud
`9004` — les valeurs `bb.x` de C et du portage concordent octet pour octet avec
l’analyse de cause racine d’origine — mais sur cette entrée de 76 nœuds, la
propagation passe plutôt par `arrayRects` d’osage : `acmpf` trie les cellules de
pack selon la somme brute `width+height`, et la largeur plus haute de 1 ULP de
libm fait trier `9004` strictement avant ses frères pivotés `9000/9002/9006`
tandis que la valeur à arrondi correct de V8 laisse une égalité exacte à 4 que le
qsort instable ordonne différemment — cellules en ordre ligne-colonne
différentes, un échange `9002`/`9006`, et une cascade de `fmax` sur la largeur de
colonne décalant 8 voisins en x. Fournir au propre `arrayRects` du portage les
tailles de nœuds de C contre celles du portage reproduit les 10 nœuds déplacés du
balayage avec des écarts en x concordant à l’octet, bouclant la chaîne causale.

Deux autres instances de piste de moteur ont fait l’objet d’une analyse de cause
racine et ont été acceptées le 2026-07-11 (analyse complète :
`.agent-notes/circo-edge-tail-rca.md`) : twopi `241_0` (6 différences
d’opérations de dessin, attribuées alors à la même égalité d’incercle
cocirculaire du CDT que l’entrée circo ci-dessus ; **retirée avec graphviz 16.1**
— elle est conforme depuis `f66ac638`, la bascule de couloir de 14 points contre
8 points était donc la contraction FMA non reflétée, et non une égalité) et circo
`windows-tree` (10 différences d’opérations de dessin sur une
arête d’éventail — la trigonométrie de placement de circo place `node2.y` un
simple ULP au-dessus de `node8.y` autour de la valeur exactement symétrique
18.0, et la sélection du port de tête dyna de `closestSide` bascule TOP/BOTTOM à
cette égalité exacte ; les positions et boîtes des nœuds sont par ailleurs
identiques au bit près à l’oracle ; **retiré le 2026-10-18** — il est conforme depuis que le DIST2 du portage prend la forme fusionnée de clang, qui tranche cette égalité exacte comme C).

**Piste du moteur sfdp — `241_0` (reclassé de A9 à A1, 2026-10-23 ; retiré le
2026-12-24).** Il n’a plus de différence supérieure à 0.01 pt depuis graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) : la dérive
ci-dessous est toujours là et ne déplace que les derniers chiffres, parce que les deux
côtés routent désormais chaque couloir du graphe (le natif fait passer quatre extrémités
par la nouvelle branche). Le reste de ce paragraphe est historique.
<a id="a9-sfdp-fp-ties"></a> La piste xdot du moteur sfdp (`parity-sfdp.json`,
`dot -Ksfdp -Txdot` natif, ±0.5) y répertoriait `241_0` comme l’égalité d’incercle
cocirculaire du CDT. `fix(T28)` l’a rediagnostiquée avec un sfdp natif instrumenté :

- `241_0` — 7 différences d’opérations de dessin sur l’arête 1->2 (`ptCount 8 vs 20`). La
  disposition dérive dès le premier terme de force répulsive, où le `pow(dist, 2)` de la
  libm de macOS renvoie 1 ULP en dessous de l’arrondi correct (niveau le plus grossier,
  itération 22 ; voir l’entrée sur le `pow` de la libm de l’hôte dans les écarts de
  fidélité de disposition), et le refroidissement adaptatif l’amplifie jusqu’à des
  positions au fil du rasoir sur lesquelles l’arête 1->2 est routée différemment. Injecter
  les valeurs natives de `pow` rend identiques chaque ligne de trace et le xdot final. Le
  résidu de routage observé avec les positions injectées était en partie un artefact de
  l’injection et en partie le `Math.sin(9π/8)` de V8 (décalé de 1 ULP sur arm64) dans l’octogone de l’obstacle, que le
  portage prend désormais dans la libm de l’hôte (le correctif qui a aussi rendu `241_0`
  de circo conforme). Ce qui restait était de la dérive A1.

> **`42` de sfdp reclassé de A9 à A1-drift (synchronisation graphviz 16.1).** Il
> était répertorié ici comme une égalité d’incercle CDT/libm. La mission a
> constaté autre chose ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)) : l’ancienne
> bascule de couloir était un mauvais portage FMA côté portage dans la géométrie
> du couloir multispline, corrigé par `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`) ; avec les positions natives
> injectées, le portage reproduit désormais exactement le xdot natif. Le résidu
> restant (décalages de nœuds de 0.06-0.65 pt) est de la dérive itérative,
> amorcée par un désaccord de 1 ULP entre le `pow(dist, 2)` de libm d’Apple et le
> `pow` ARM du portage au niveau le plus grossier, amplifié par les niveaux plus
> fins — A1 (voir [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` reclassé de A9 à A1-drift (2026-07-22).** Il était auparavant
> répertorié ici comme « le cousin hypot » (dérive inférieure à 0.7pt sur les
> arêtes d’un nœud au nom vide `""->"4"`). Ce résidu était un **artefact du
> banc d’essai** : l’expression régulière `GVTS_POS` de l’injecteur
> d’attribution exigeait ≥1 caractère de nom, si bien que le nœud nommé `""`
> n’était jamais injecté et entraînait ses deux arêtes incidentes. Une fois
> l’injecteur corrigé pour accepter les noms vides (`(.+)`→`(.*)`,
> `src/layout/neato/splines.ts`), sfdp `2095` s’injecte à **0 résidu** — pure
> dérive des forces, couverte par la classe A1-drift calculée, et non une
> égalité FP de routage. Son acceptation par identifiant a été retirée de
> `accepted-divergences-engines.json`. (Même constat que pour fdp `2095`
> ci-dessous.)

**Nouvelle expérience contrôlée (2026-07-21).** Une sonde `hypot` natif contre
V8 (`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`) : compiler le
`hypot` C du système et le comparer au `Math.hypot` de Node sur des entrées
représentatives de déviation d’arête à plat montre un désaccord de 1 ULP sur 2
cas sur 6 (Δ 7.1e-15 et 5.7e-14) — le fil du rasoir du seuil de scission qui
fait basculer le nombre de subdivisions. Irréductible : aucun `hypot` portable ne
reproduit celui de libm d’Apple (le précédent d’`arm-pow.ts` pour la même
frontière). `sfdp.241_0`, jadis accepté dans cette classe,
relevait de la dérive A1 depuis T28 et est retiré (voir ci-dessus). `sfdp.42` ne relève **pas** de cette classe :
son entrée de registre est A1 (`comparisons/sfdp-42.md`), et la sonde ci-dessus
ne l’a pas expliqué.

La piste xdot du moteur **fdp** (`parity-fdp.json`, `dot -Kfdp -Txdot` natif,
±0.5) montrait auparavant le même graphe, `241_0`, comme relevant de cette classe :
avec les positions exactes d’avant routage de l’oracle injectées, il restait 11
différences numériques d’`unfilled_bezier` sur une seule arête (`0->1#0`, maxΔ
3.39pt), attribuées à l’égalité d’incercle cocirculaire. Cette attribution était
erronée. `fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) a trouvé
une erreur de portage : `swap_if_in_circle` de GTS construit ses deux nouvelles faces
comme `gts_face_new(en, e5, e2)` et `gts_face_new(en, e3, e4)` (`cdt.c:509-511`),
et `gts_triangle_vertices` lit une face selon l’ordre de ses arêtes, si bien que le
natif les énumère comme (v3, v4, v2) et (v4, v3, v1) ; le portage stockait les deux
décalées d’un cran, et `triCenter` du routeur multispline sommait les sommets dans
cet ordre. Une fois l’ordre corrigé, `241_0` de fdp concorde avec le natif sur
toutes les pistes (xdot réussi, json conforme, plain et stderr identiques), et ses
entrées de `accepted-divergences-engines.json` et de
`accepted-divergences-json.json` sont retirées. En revanche, le `2095` de fdp
relève de **A1-drift, et non de A9** : injecter l’unique nœud au nom vide (après
correction de l’injecteur d’attribution pour qu’il accepte les nœuds nommés
`""`) ramène son résidu à zéro — la « queue A9 » précédente était le nœud vide
non injecté qui entraînait ses arêtes incidentes. L’acceptation de `2095` pour
sfdp relevait du même angle mort — une nouvelle régénération de l’attribution
sfdp (2026-07-22) avec l’injecteur corrigé a confirmé qu’il s’injecte lui aussi à
0, et son acceptation a été retirée (voir la note `2095 reclassified` ci-dessus).

**sfdp `2168_3` — `sin` d’Apple libm à 1 ULP dans `poly_init` (résolu le 2026-12-24).** Depuis graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)), les deux côtés routent l’arête et n’affichent rien, et le xdot est égal à l’octet ; la différence de `sin` est toujours là et ne change aucune sortie. Le reste de ce paragraphe est historique. **Concerné :** sfdp `2168_3` (stderr uniquement : le portage émet un avertissement `Pshortestpath` supplémentaire ; le parcours de la piste xdot passe, car les deux côtés retombent sur des lignes droites). **Ce qui diffère :** `shapes.c:2329` calcule `temp = GAP / sin(gamma)` (portage `src/common/poly-sizing.ts:379`) ; pour gamma = 1.0092081171617377, la libm de macOS renvoie 0.8464104077694533, V8 la valeur correctement arrondie 0.8464104077694532 (1 ULP). L’écart atteint le routeur multispline (`neatosplines.c:428,444` → `multispline.c:598`) comme point de routeur 10/18, y 28.391789367446776 contre …78 ; le trapèze cocirculaire (points 9, 10, 15, 16) est alors triangulé avec une autre diagonale de Delaunay, de sorte que le polygone de couloir de l’arête 1 diffère et que `Pshortestpath` échoue sur le polygone du portage. **Pourquoi accepté :** une expérience contrôlée n’injectant que cette valeur de `sin` rend stderr, triangles, polygones et xdot identiques au natif (`atan2` seul ne suffit pas) ; les positions sfdp sont identiques au bit près, et le prédicat incircle, pathplan, le hypot de `makeObstacle` et l’ordre arithmétique de l’anneau de contour ont été écartés. Y correspondre exige un modèle exact au bit du `sin` d’Apple, dont le source n’est pas public ; aucun code portable ne peut le reproduire (même frontière que le précédent `arm-pow.ts`). **Preuve :** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), ligne 2026-10-20 T13.

---

### A10. Limite de taille de `Map` de V8 dans l’empaquetage de polyominos (`2784`, cinq moteurs à empaquetage) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**État avec graphviz 16.1.3 : actif, mais hors des balayages et sans entrées depuis le
2026-12-25** (dernier paragraphe de cette section). 16.1.3 sature la taille de page
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), et le portage aussi ; `2783` et `2784` sont donc
conformant dans le relevé `dot`. La limite elle-même est inchangée. Le portage lève
`Map maximum size exceeded` sur les deux identifiants, sur les cinq moteurs, en xdot,
`json` et imagemap (30 exécutions sur 30, 2026-12-14). L’oracle patché 16.1.3 termine : sur
`2783` avec `circo`, il affiche le pas 2147483647 et 2 011 656 764 cellules, les mêmes
nombres que ceux que le portage atteint, à 68.4 Go résidents (2026-12-15).

Le reste de cette section décrit graphviz 16.1.2.

**Concernés :** `2784` et `2783` sur `circo`, `twopi`, `neato`, `fdp` et `sfdp`.
Le portage lève une erreur sur les balayages xdot, `json` et imagemap des cinq
moteurs. Sur les balayages `plain`, l’oracle natif lui-même ne termine pas dans
le budget de 300 s du balayage ; ces lignes sont donc des erreurs de l’oracle
(`2783` sur `sfdp` `plain-ext` fait exception : le natif termine et le portage
lève une erreur). Le natif met de 180 à 410 s sur ces entrées, de sorte qu’une
ligne `json` ou imagemap peut aussi apparaître comme une erreur de l’oracle quand
la machine est chargée. Sur `dot`, `osage` et `patchwork`, les deux réussissent.

`2783` a la même forme que `2784` et est entré dans les balayages avec graphviz 16.1.2. Avec 16.1.2, ses
15 lignes d’erreur du portage n’avaient pas d’entrée de registre ; les tableaux de bord les
affichaient donc comme des erreurs de portage non acceptées, tout comme les lignes `json` de
`2784` sur `twopi`, `neato`, `fdp` et `sfdp`. De `1ac8efd5` jusqu’aux entrées 16.1.3
ci-dessus, aucune des 30 lignes n’en avait.

**Ce qui se passe.** `lib/pack/pack.c` consigne les cellules qu’occupe une
composante dans un `PointSet`. Pour `2784` (un unique nœud de 3e16 pt de haut,
`splines="ortho"`), l’arithmétique entière fidèle de `step`/placement exige
2 011 656 764 cellules ; la version native 16.1.0 se termine en 482 s avec
67.3 Go résidents (101 Go au pic). Le `PointSet` du portage est un `Map`
JavaScript, que V8 plafonne à 2^24 entrées ; il lève donc
`Map maximum size exceeded`.

**Pourquoi c’est accepté.** Une limite d’exécution située sous le code, et non
une lacune logique ; la cause est l’arithmétique fidèle de `97fcccd8` (avant
elle, le portage calculait une petite disposition erronée et n’atteignait jamais
la limite). Le résultat accepté est une erreur levée plutôt qu’un verdict
`diverged` ; jusqu’au 2026-12-26, les entrées de `accepted-divergences-engines.json`,
`accepted-divergences-json.json` et `accepted-divergences-map.json` déclaraient donc
`verdict: "port-error"` avec `errIncludes: "Map maximum size exceeded"`. Preuves :
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Exclus des balayages depuis le 2026-12-25.** Les deux identifiants figurent dans
`test/corpus/engine-exclusions.json` pour ces cinq moteurs : le natif a besoin de plusieurs
minutes et d’environ 65 Go à chaque fois pour confirmer cette limite. Leurs entrées de
registre sont retirées. Un autre échec sur ces identifiants n’apparaîtrait plus dans les
balayages.

### A11. Ordre des faces de Delaunay dans GTS sur entrée dégénérée — CLOS {#a11-gts-delaunay-face-order-on-degenerate-input}

Clos par [U13](#u13) : l’oracle triangule sans GTS, et donne ses faces dans un ordre fixe
unique que le portage suit ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS
numérotait les faces dans l’ordre d’une table indexée par pointeur, si bien que l’ordre du
natif lui-même changeait d’une exécution à l’autre : 60 exécutions sur une même entrée
dégénérée ont donné 22 sorties. `test/triangulation/oracle.test.ts` compare les faces avec
celles de C, dans l’ordre.

### A12. Pas de préfixe `<stdin>: ` sur les erreurs du lexer {#a12-no-stdin-prefix-on-lexer-errors}

**Concerné :** Erreurs de syntaxe DOT signalées par le lexer (`aagerror`) sur stderr.

**Ce qui diffère.** La CLI native `dot` lisant l’entrée standard affiche `<stdin>: syntax error in line N …` ; le port affiche le même message sans le préfixe `<stdin>: `.

**Pourquoi c’est accepté.** `aagerror` (`lib/cgraph/scan.l:157`) n’ajoute `InputFile: ` que lorsque `InputFile` est défini. La CLI le fixe à `<stdin>` en lisant l’entrée standard ; le point d’entrée de bibliothèque `agmemread`, que le port reproduit, le laisse non défini et n’affiche aucun préfixe. Le port n’a pas de CLI, il n’y a donc pas d’`InputFile` à signaler. La sonde stderr normalise le préfixe lors de la comparaison.

### A13. Couleur de remplissage libérée dans la relecture de `_background` (svg) — CLOS {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 libère les couleurs d’arrêt d’un `bgcolor` en dégradé après que `emit_xdot`
a rejoué les opérations de dessin du graphe, et non avant (issue amont
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Une opération sans couleur de
remplissage propre affiche désormais le premier arrêt du dégradé dans la sortie native
aussi, comme le portage l’a toujours fait. `src/gvc/emit-xdot.test.ts` et `draw-replay-a13`
comparent les deux exactement.

### A14. Une arête auxiliaire par paire de clusters frères (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Concerné :** `2475_1` avec `dot`, un graphe de 5 711 clusters frères. Avec le tas par défaut de V8 (4 192 Mo sur la machine de référence), le rendu du portage se termine par `JavaScript heap out of memory` ; le relevé dot donne donc à ce seul id un tas plus grand (`PORT_HEAP_MB` dans `test/corpus/survey.ts`).

**Ce qui se passe.** `separate_subclust` (`lib/dotgen/position.c:454`) ajoute au graphe de contraintes de la coordonnée x une arête auxiliaire pour chaque paire de clusters frères dont les intervalles de `rank` se chevauchent, et toutes restent allouées jusqu’à `remove_aux_edges`. Dans `2475_1`, toutes les paires se chevauchent : 16 304 905 arêtes. La version native 16.1.0 dépense environ 423 o pour chacune et culmine à 8.41 Go résidents. Le portage construit les mêmes arêtes dans le même ordre (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Pourquoi c’est accepté.** La croissance est celle de l’algorithme C lui-même, quadratique en nombre de clusters frères, et le pic de la version native vaut à lui seul le double du tas par défaut de V8. La part propre au portage a disparu : une arête auxiliaire coûtait 995 o, car chacune portait en plus deux objets `Port` et un `Map` d’attributs vide ; elle coûte désormais 458 o. Dans le tableau, `cN` désigne les N premiers clusters de `2475_1`, et chaque cellule donne le pic de mémoire résidente et le temps d’exécution.

| Entrée | Paires de clusters | Natif 16.1.0 | Portage avant le correctif | Portage |
|---|---:|---|---|---|
| c400 | 79 800 | 89 Mo, 0.8 s | 539 Mo, 6.0 s | 374 Mo, 5.4 s |
| c800 | 319 600 | 257 Mo, 4.8 s | 812 Mo, 27 s | 665 Mo, 26 s |
| c1600 | 1 279 200 | 844 Mo, 35 s | 2 424 Mo, 131 s | 1 621 Mo, 131 s |
| `2475_1` | 16 304 905 | 8.41 Go, 1 412 s | `JavaScript heap out of memory` | 10.15 Go, 4 197 s, `conformant` |

Preuve : [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Chaînes de couleur échappées dans `fill=` et `stroke=` de svg {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Concerné :** Sortie svg pour une liste de couleurs dont le premier élément est un nom de couleur connu et dont les éléments suivants contiennent `"`, `&`, `<` ou `>`, sur le remplissage d’un nœud point ou d’une pointe de flèche, par exemple `fillcolor="red:\" onclick=\"x"`.

**Ce qui diffère.** Pour svg, un nom de couleur connu conserve toute la chaîne de la liste, et le natif l’écrit brute dans l’attribut (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`) ; le `"` termine donc l’attribut et `onclick="x"` devient un attribut à part entière : `<ellipse fill="red:" onclick="x" …>`. Le port échappe la chaîne en XML : `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Le remplissage du texte (`svg_textspan`) est échappé de la même façon. Une chaîne de couleur sans ces quatre caractères est écrite octet pour octet comme le natif l’écrit.

**Pourquoi c’est accepté.** C’est un correctif de sécurité, décidé par arbitrage du mainteneur (#319, 2026-12-11) à la place de la règle de ADR-0003 selon laquelle seul un correctif upstream porté peut modifier le comportement du port : la sortie du natif permet à un DOT non fiable d’ajouter des attributs, tels que des gestionnaires d’événements, au SVG. Issue upstream : https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fige la sortie échappée pour la sonde `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

### A16. Un caractère partiel à la fin d’une chaîne xdot est abandonné {#a16-partial-character-in-an-xdot-string}

**Concerné :** du texte xdot écrit à la main ou par un autre outil, quand le nombre d’octets d’une chaîne se termine à l’intérieur d’un caractère multi-octets. Ce texte vient de trois endroits : `_background`, un attribut de dessin stocké que `-Tjson` relit (par exemple `_tldraw_`), et un attribut que `getDrawOps` lit parce que le moteur de rendu ne l’a pas remplacé (par exemple `_draw_` sur un nœud invisible). Graphviz n’écrit jamais un tel nombre. Aucune entrée du corpus connue n’en contient un.

**Ce qui diffère.** La chaîne s’arrête à son dernier caractère entier. Le natif (`lib/xdot/xdot.c:parseString`) garde aussi les premiers octets du suivant, qui ne sont pas de l’UTF-8 valide : `T 1 2 0 5 1 -ÿ` a le texte `""` dans le portage et l’unique octet `C3` en natif. Un message qui nomme la chaîne change avec elle : pour `S 5 -bold中`, le natif avertit que le style `bold` + `E4` n’est pas pris en charge, et le portage lit le style pris en charge `bold` et n’affiche rien. Le nombre d’opérations et l’indicateur d’erreur d’analyse sont les mêmes : les deux s’arrêtent au nombre et abandonnent les opérations qui suivent, sans avertissement.

**Pourquoi c’est accepté.** Décision du mainteneur sur [#330](https://github.com/knowvah/dot-engine/issues/330) : le flux d’opérations suit C, et le caractère partiel est abandonné. `src/xdot/parse-string-bytes.test.ts` le fige par comparaison avec la sortie de libxdot.

### A17. Fisheye topologique : positions finies là où C divise par zéro {#a17-topological-fisheye}

**Concerné :** `@knowvah/dot-engine/topfish` uniquement, pour un graphe d’un seul nœud, un
graphe dont tous les nœuds sont au même endroit ou sur une même ligne, ou un graphe ayant
tant de nœuds au même endroit qu’un voisinage entier (jusqu’à 41 éléments) n’a aucune
étendue.

**Ce qui diffère.** Le `rescale_layout_polar` de Smyrna (`lib/topfish/rescale_layout.c`)
divise par la hauteur de la disposition et par la longueur d’arête moyenne autour de chaque
élément, et donne NaN ou l’infini quand l’une vaut 0. Le portage donne toujours des
positions finies à l’intérieur de la zone. Il montre aussi le foyer comme un élément à part
quand plus de `fineNodes` nœuds se trouvent dessus, là où C peut le fusionner. Quatre choses
n’ont aucun effet sur le fait que les images soient justes, mais font différer celles du
portage d’une exécution donnée de Smyrna : l’ordre des voisins (celui de C suit les adresses
mémoire), le choix entre les deux diagonales de points sur un cercle, les nombres aléatoires
(fixés ici), et la zone, qui n’est pas ramenée à des nombres entiers.

**Pourquoi c’est accepté.** Un visualiseur ne peut pas dessiner un nœud à NaN.
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
énumère chaque différence avec sa raison. `test/topfish/oracle.test.ts` compare chaque étape
avec celle de C et épingle les graphes pour lesquels C ne donne pas de position finie ;
`src/topfish/topfish.test.ts` vérifie celles du portage sur les mêmes graphes.

### A18. Suppression des chevauchements : les arêtes de Delaunay de points sur un même cercle — CLOS {#a18-delaunay-edges}

Clos par [U13](#u13) : l’oracle suit désormais les mêmes règles que le portage
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)),
et les 14 lignes xdot acceptées réussissent toutes, comme leurs lignes `json`, imagemap et
`plain`. Il ne reste aucune entrée. Du 2026-12-23
([#430](https://github.com/knowvah/dot-engine/issues/430)) jusque-là, le portage prenait la
diagonale partant du point de plus petit numéro parmi quatre points sur un cercle, là où le
natif prenait celle que GTS atteignait en premier par hasard, et le portage gardait des
arêtes de l’enveloppe convexe que GTS omettait. La
[page de comparaison](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)
conserve la trace.

---

## Correctifs amont embarqués (série U) {#u-series}

L’oracle de conformité est graphviz 16.1.3 plus les correctifs de
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Le correctif de U1 a été fusionné en amont après le tag 16.1.3, sous `e0c59b69a`
(graphviz 17.0.0). Le correctif embarqué est désormais ce commit fusionné, reporté par
cherry-pick sur le tag 16.1.3.
Une ligne n’entre dans la série U qu’une fois sa merge request amont déposée
(ADR-0003, D2) ; le correctif est embarqué à partir de là, et le portage suit le correctif
C. Un correctif qui n’existe que comme branche ou issue d’un fork reste là où il est (par
exemple sous A15 ou la partie 10). Une entrée de la série U n’est pas un écart accepté : le
portage et l’oracle patché concordent, et le correctif est retiré quand le correctif amont
atteint une version que nous épinglons.

U2 à U4 ont été embarqués le 2026-12-12, avant le portage
([#374](https://github.com/knowvah/dot-engine/issues/374)). Le portage suit U2 depuis
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 depuis
[#377](https://github.com/knowvah/dot-engine/issues/377) et U4 depuis
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Correctif | Amont (MR/issue) | Patch | État | Retirer quand |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` dans `-Tplain` et `-Tplain-ext` ne lit plus de mémoire libérée quand il affiche une étiquette qui n’a pas besoin de guillemets ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (amont `e0c59b69a`) | fusionné en amont (17.0.0), embarqué sur 16.1.3 | au passage de l’épinglage à une version qui contient `e0c59b69a` |
| U2 {#u2} | Un nœud qui est à la fois dans un cluster et dans un ensemble de rang quitte le cluster, quel que soit celui des deux qui vient en premier dans l’entrée ; les clusters et les ensembles de rang ne sont donc plus joints : `rank.c:collapse_sets` traite les ensembles de rang avant les clusters. Change 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 et 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (amont `7bc51aef8`) | fusionné en amont, embarqué sur 16.1.3 ; le portage le suit depuis [#376](https://github.com/knowvah/dot-engine/issues/376) | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U3 {#u3} | Un ensemble contraint à la fois au premier et au dernier rang reste au premier, avec un avertissement, au lieu de créer un cycle (`trouble in init_rank`) : `rank.c:minmax_edges`. Un ensemble est au premier rang avec `min` ou `source`, et au dernier avec `max` ou `sink`. Change 1328 et 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (amont `4807dd738`) | fusionné en amont, embarqué sur 16.1.3 ; le portage le suit depuis [#377](https://github.com/knowvah/dot-engine/issues/377) | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U4 {#u4} | `concentrate=true` : les têtes des arêtes fusionnées sont découpées à leur propre nœud, les arêtes répétées vers et depuis les clusters sont dessinées une seule fois, et les arêtes vers des ports différents d’un nœud ne sont plus abandonnées. Change 2764, 2764_1, 2765, 2765_1 et graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (amont `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | fusionné en amont, embarqué sur 16.1.3 ; le portage le suit depuis [#378](https://github.com/knowvah/dot-engine/issues/378) | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U5 {#u5} | neato ne libère plus un polygone deux fois, ni ne laisse de fuite, quand le routage d’une seule arête échoue : `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (amont `6ff8b0fc9` sans son incrément de révision de plugin, `842a7cf1f`, `54fcdfaab`) | fusionné en amont, embarqué sur 16.1.3 ; mémoire seulement, rien à porter | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U6 {#u6} | `mode=hier` avec plus de dimensions que de nœuds n’écrit plus au-delà des vecteurs de direction : `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (amont `7ca2a9cbe`) | fusionné en amont, embarqué sur 16.1.3 ; le portage le suit | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U7 {#u7} | `mode=KK` avec `model=circuit` ou `model=mds` indexe ses matrices par identifiant de nœud, et non par numéro de séquence. `model=circuit` donne désormais une disposition circuit sur un graphe connexe ; avant, il avertissait toujours et utilisait les plus courts chemins : `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (amont `4e1ec91f8`) | fusionné en amont, embarqué sur 16.1.3 ; le portage le suit | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U8 {#u8} | fdp efface les pointeurs vers les nœuds dérivés quand il libère le graphe dérivé, et le libère quand la disposition d’un cluster échoue : `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (amont `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | fusionné en amont, embarqué sur 16.1.3 ; le portage les efface aussi, sans changement de sortie | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U9 {#u9} | `gvpack` garde ses clones de clusters hors des enregistrements d’entrée, et ne s’arrête que sur les erreurs, pas sur les avertissements | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (amont `9f697e4cc`, `b257aea96`, `ff376b9dd`) | fusionné en amont, embarqué sur 16.1.3 ; `gvpack` n’est pas porté | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U10 {#u10} | `TB_balance` additionne les poids d’arêtes sur 64 bits : `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (amont `fc6e494c4`) | fusionné en amont, embarqué sur 16.1.3 ; rien à porter : le portage additionne les poids en doubles, qui ne bouclent pas | au passage de l’épinglage à une version qui contient le correctif fusionné |
| U11 {#u11} | La suppression de chevauchements Prism ne considère que deux nœuds se chevauchent que s’ils le font. Depuis Graphviz 12.0.0, deux nœuds à une hauteur similaire comptaient, si éloignés qu’ils soient, si bien que prism les tenait écartés et ne pouvait pas réduire une disposition qui avait de la place. Une position NaN ne fait plus planter le balayage : `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | déposé | une version qui le contient est épinglée |
| U12 {#u12} | Une extrémité d’arête qu’une erreur d’arrondi place juste à l’extérieur du polygone de routage (de moins de 1e-6) ne fait plus échouer `Pshortestpath` : le triangle le plus proche la prend. Avant, dot perdait l’arête, et les autres moteurs la dessinaient, ainsi que les arêtes parallèles, sur un même chemin de repli : `shortest.c:Pshortestpath`, `findtri` ; `triang.c:ccw` devient `area2`. Change graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record et tree-graphs-directed-structs sur dot, et certains de 2168_1 à 2168_4, 241_0, 241_1, 42 et tree-graphs-undirected-ngk10_4 sur circo, twopi, neato, fdp et sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | déposé ; le portage le suit depuis [#450](https://github.com/knowvah/dot-engine/issues/450) | une version qui le contient est épinglée |
| U13 {#u13} | La triangulation de Delaunay n’utilise plus GTS. Elle est exacte, prend la diagonale partant du point de plus petit numéro parmi des points sur un même cercle, et donne le même résultat à chaque exécution. Elle sert à la suppression de chevauchements prism, au `smoothing` de sfdp et au routage des arêtes autour des obstacles, où d’autres triangles peuvent donner un autre tracé : `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface` ; nouveaux `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Met fin à A11 et A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` à `0036` | déposé (les trois dernières comme brouillons) ; le portage le suit depuis [#433](https://github.com/knowvah/dot-engine/issues/433) | une version qui le contient est épinglée |

**Historique de U1.** Jusqu’au correctif 0001, l’étiquette libérée était un bogue accepté de
l’oracle (classe A4, « canon() use-after-free »). `canon` (`lib/common/output.c`) libérait
la référence issue d’`agstrdup` avant de renvoyer la chaîne ; le natif affichait donc une
étiquette vide ou illisible pour un texte comme `\N` suivi d’un autre texte. Le portage
affichait le texte correct. L’oracle patché affiche ce texte aussi. Des 64 entrées `plain`
acceptées qui reposaient sur ce bogue, 57 sont retirées : chaque identifiant sur chaque
moteur, sauf `graphs-b56`. Les 7 entrées `graphs-b56` sont restées, avec une nouvelle
raison : le natif écrit l’octet Latin-1 brut de cette étiquette sous `charset=latin1`, et le
portage affichait de l’UTF-8. #207 a retiré ces 7 aussi : avec une entrée en octets, le
portage écrit le même octet brut ([A5](#a5-invalid-input-bytes-encoding-representation)).
L’amont a corrigé le défaut à sa source : le `e0c59b69a` fusionné fait qu’`agstrcanon`
(`lib/cgraph/write.c`) renvoie toujours le tampon de l’appelant, et avec 16.1.3 ce commit a
remplacé le correctif `output.c` d’origine.

## Portages 16.1.1 en attente {#pending-16-1-1-ports}

L’oracle est passé de graphviz 16.1.0 à 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Chaque changement amont ci-dessous éloigne certains identifiants du portage, qui suit encore 16.1.0 à cet endroit, tant que le changement n’est pas porté. Les comptes proviennent de la classification de la remise à niveau de référence (`plans/graphviz-16-1-1-rebaseline/classification/`), qui a ramené à une cause chaque changement de verdict entre les deux oracles. Ce ne sont pas des écarts acceptés : chacun est un travail ouvert sur son ticket.

| ticket | changement amont | identifiants déplacés en 16.1.1 | moteurs |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` saute un rang dont les arêtes plates entrantes sont contraintes | 34 identifiants du balayage conformant → diverged (23) ou structural-match (11), dont `2368` et `2592`; `2854_1` et `2855` ne se bloquent plus en natif et sont maintenant conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` et 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; les 34 identifiants quittent aussi chaque parcours de moteur, qui prend les identifiants conformant du balayage |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutation des segments ortho issue du `rand()` de la libc | 6: circo `1658` (désormais une erreur de l’oracle), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` écrit les arêtes après les nœuds d’un corps, dans l’ordre de création | 2: `1514`, `1581` | `-Tdot`, `-Txdot` sortie |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | faire échouer la disposition quand une arête auxiliaire est trop longue | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` compte les arêtes `other` étiquetées non adjacentes pour le rang abomination | 1: `2723` (le natif plantait en 16.1.0 ; il se termine désormais avec le code 1 et un SVG, que le portage ne produit pas encore) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | rejeter un chemin dont toutes les boîtes sont dégénérées | 1: `2778` (même motif que `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | l’attribut non documenté `compact` est supprimé | aucun identifiant du corpus; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | le reste des changements de comportement de 16.1.1 | aucun dans le corpus ni dans les goldens | — |

Les entrées qui atteignent chaque changement sont suivies dans [#148](https://github.com/knowvah/dot-engine/issues/148).

**État avec graphviz 16.1.2 :** chaque ticket de ce tableau est clos et son
changement est porté. Le tableau est conservé comme historique. Les 34
identifiants de #158, les 4 de #160, `2783` (#164) et 14 entrées ajoutées par 16.1.1
sont de nouveau conformant sur `dot` et de retour dans chaque balayage.

## Portages 16.1.2 {#pending-16-1-2-ports}

L’oracle est passé de graphviz 16.1.1 à 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
La classification de la remise à niveau de référence
(`plans/graphviz-16-1-2-rebaseline/classification/`) a ramené à une cause chaque
résultat qui a changé. Seuls deux changements amont déplacent un résultat du
corpus : le saut de rendu, décrit dans la section suivante, et le changement de
`mapc`. Aucun des deux n’est un écart accepté. Le changement de `mapc` est porté
([#303](https://github.com/knowvah/dot-engine/issues/303)) : `mapc` cherche désormais le
nom de l’extrémité d’une arête dans la table des clusters et garde le cluster quand
`is_a_cluster` est vrai, si bien qu’une extrémité qui nomme un cluster `cluster=true` ou un
cluster à la casse différente devient une arête de cluster, comme en natif. Son seul
identifiant du corpus, `2717` pour fdp (le natif plantait en 16.1.1 et rend en 16.1.2),
avait un nœud `domestic_cats` en trop ; il est désormais égal à la disposition majoritaire
du natif en svg, xdot, `-Tdot`, `plain` et `json`, et l’imagemap était déjà conformant.
Le `2717` natif est non déterministe : sur 20 tirages par format, il donne l’une de deux
dispositions, la majoritaire dans 13 (`plain`) à 18 (`json`) d’entre eux
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Le saut de rendu n’est pas porté
([#299](https://github.com/knowvah/dot-engine/issues/299)) : le portage garde le
comportement de libgvc et rend après une erreur de disposition. Ses 26 identifiants du
relevé `dot` et 5 identifiants de moteur sont des erreurs de l’oracle, et ses 3 goldens
gardent leur référence 16.1.1 ; voir [saut de rendu 16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 ajoute sept entrées. [#298](https://github.com/knowvah/dot-engine/issues/298)
en a admis six dans le corpus : `2745`, `2762`, `2762_1`, `2764`, `2764_1`
et `2870_3`. `2762`, `2762_1`, `2764` et `2764_1` sont conformant en svg, xdot,
`-Tdot`, `plain`, `json` et imagemap ; `2745` était un saut de rendu jusqu’à ce que
l’oracle patché prenne graphviz!5211 ([U3](#u3)). `2764` et
`2764_1` sont les entrées amont pour le repli de `conc_slope` quand un nœud n’a pas
d’arêtes entrantes ou sortantes, que [#301](https://github.com/knowvah/dot-engine/issues/301)
a porté : sur ces deux entrées, le portage contraignait alors la pente d’extrémité d’une
arête comme le fait 16.1.2, et le dessin était le même, parce que le morceau du tracé que
cette pente façonne se trouve à l’intérieur du nœud de tête. Aucune sortie n’a alors bougé
sur les 21 entrées `concentrate=true` du corpus (126 lignes d’identifiant et de format sur
`dot`), les leurs comprises. Depuis graphviz!5212 ([U4](#u4)), l’arête répétée qui
atteignait le repli n’est pas routée, si bien qu’aucune des deux entrées ne l’atteint plus.
`2870_3` levait une exception dans le portage jusqu’à ce que
[#300](https://github.com/knowvah/dot-engine/issues/300) porte le changement qui le
corrigeait en natif (`flat_edges` saute les boucles dans le parcours `other`, si bien
qu’une boucle étiquetée de rang 0 n’ajoute plus de rang vide) ; il est désormais conformant
sur les mêmes six formats. La septième, `2760`, était en quarantaine comme `oracle-crash` :
le natif 16.1.2 y meurt d’une erreur de segmentation, et l’amont marque son test comme un
échec attendu. L’oracle patché 16.1.3 le rend ([U2](#u2)), et le portage lui est égal sur
les mêmes six formats depuis
[#376](https://github.com/knowvah/dot-engine/issues/376), si bien que
[#357](https://github.com/knowvah/dot-engine/issues/357) l’a admis.
Le 16.1.3 d’origine meurt toujours d’une erreur de segmentation dessus.

[#298](https://github.com/knowvah/dot-engine/issues/298) a aussi admis six entrées qui
étaient en quarantaine comme `oracle-crash` mais ne font pas planter l’oracle :
`2746`, `2761`, `2761_1`, et trois fichiers hors de `tests/`,
`tree-doc-infosrc-record`, `tree-doc-dotguide-structs` et
`tree-graphs-directed-structs`. Le natif 16.1.2 sort avec le code 1 sur chacune avec une
erreur de disposition, si bien que les six étaient des sauts de rendu ; `2761` et `2761_1`
se rendent depuis que l’oracle embarque [U2](#u2), et les trois identifiants `tree-*`
depuis qu’il embarque [U12](#u12).

**État avec graphviz 16.1.3 :** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
et [#314](https://github.com/knowvah/dot-engine/issues/314) sont clos et portés, et
[#299](https://github.com/knowvah/dot-engine/issues/299) est clos comme non porté (le saut
de rendu, section suivante).

## Portages 16.1.3 {#pending-16-1-3-ports}

L’oracle est passé de graphviz 16.1.2 à 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
La classification de la remise à niveau de référence
(`plans/graphviz-16-1-3-rebaseline/classification/`) a ramené à une cause chaque résultat
qui a changé : un changement de 16.1.3, un commit du portage sur main, un registre périmé
ou une variance native. Deux changements amont déplacent un résultat du corpus. Aucun n’est
un écart accepté : chacun est un travail ouvert sur son ticket, suivi depuis
[#363](https://github.com/knowvah/dot-engine/issues/363), sauf si sa ligne dit qu’il est
porté.

| ticket | changement amont | identifiants déplacés en 16.1.3 | moteurs |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` et `init_job_pagination` saturent (`f9c0849b3`, `9602a6669`) | 2 : `2783` et `2784`, conformant → structural-match dans le relevé `dot`. Les deux ont quitté tous les balayages (56 lignes). Porté : les deux sont de nouveau égaux au natif sur `dot`, et les tableaux changent au prochain relevé | `dot` ; chaque balayage de moteur les perd |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` et `genPorts` de fdp ordonnent les nœuds par `ND_id` (`eb0eda57c`, amont 2879) | 10 lignes sur 7 identifiants, tous non déterministes côté oracle en 16.1.2 et déterministes désormais. `1652`, `2108`, `2371` et `2475_2` réussissent ; `2475_1` diverge par dérive du solveur ; en `json`, `share-b124` est conformant et `tree-doc-infosrc-plugins` accepté. Le portage ordonne déjà par création, comme 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturation des poids dans `basic_merge` (#359 : porté, avec le reste de `basic_merge` et `merge_oneway`. Un graphe dont les poids fusionnés dépassaient INT_MAX levait une exception et se dessine désormais. Les autres sommes de poids bouclent comme celles du natif depuis [#403](https://github.com/knowvah/dot-engine/issues/403) : `merge_chain`, le facteur `group` et le `merge` de newrank. Une somme qui boucle vers un poids négatif lève l’erreur de limite de 32 bits, là où le natif plante ou sort avec le code 1 ; voir [#397](https://github.com/knowvah/dot-engine/issues/397)) ; opérations de texte `_background` ; `parseString` avec barres obliques inverses échappées (#361 : l’analyse est portée, avec [#330](https://github.com/knowvah/dot-engine/issues/330) ; les opérations de texte qu’elle alimente dans `_background` ne sont pas dessinées avant #360) ; `pack` lit `sortv` comme non signé (#365 : porté. Un `sortv` négatif boucle désormais et classe sa composante en dernier, comme le natif ; le portage le lisait auparavant comme 0 et le classait en premier. La lecture suit la libc de macOS, qui lit au plus 512 caractères du nombre, ce que glibc ne fait pas, si bien qu’un oracle construit sous Linux lit différemment un `sortv` plus long. Les composantes de dot n’obtiennent un `sortv` que d’un sous-graphe utilisateur `_cc_<n>`, que le portage ne réutilise pas encore, [#349](https://github.com/knowvah/dot-engine/issues/349)) | aucun dans les balayages du corpus ni dans les goldens | `dot` ; xdot ; xdot ; `pack` |

### Entrées 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 ajoute sept entrées : `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` et `xdot_slash_span`. Elles étaient en quarantaine comme `pending-input`
jusqu’à ce que [#357](https://github.com/knowvah/dot-engine/issues/357) les admette,
avec `2760` (section précédente).

- **Conformant sur `dot` :** six d’entre elles et `2760` sont égales au natif patché 16.1.3
  en svg, xdot, `-Tdot`, `plain`, `json` et imagemap.
  - `2753` et `2754` sont deux fois la même entrée : `flat_edges` avec `nslimit1=0`.
  - `2880` utilise `splines=ortho`.
  - `xdot_span` et `xdot_slash_span` ne dessinent d’opération `T` d’aucun côté.
    La seconde étape amont pour `xdot_slash_span` (`neato -n1`) attend
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` sur `dot` :** le natif sort avec le code 1 sans sortie. La sortie du programme
  vient de la bibliothèque, et non du saut de rendu de la commande `dot` (section
  suivante) : `lib/common/ns.c:x_cutval` signale `Error: overflow when computing edge
  weight sum` et quitte. Le portage affiche la même ligne et lève une `RenderError`
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Sa ligne de relevé indique donc
  `oracle-error`.
- **Autres moteurs :** sur les sept autres moteurs, les huit identifiants sont égaux au
  natif sur les mêmes six formats, sauf ceux-ci :

| identifiants | moteur | différence | cause | ticket |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | le triangle est dessiné dans une autre orientation | [A1](#a1-floating-point-determinism-force-directed-engines) : `pow(dist, 2)` dans `spring_electrical_embedding` arrondit une quasi-égalité différemment dans la libm de macOS et dans le `pow` du portage ; `pcp_rotate` transforme la dérive en rotation | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | les positions dérivent d’au plus 0.037 pt | A1, la même quasi-égalité de `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Les huit identifiants n’ont pas encore de lignes dans le relevé ni dans les balayages. Ils
entreront dans le relevé et les balayages à la prochaine exécution complète du mainteneur.
La classification est `plans/issue-357-corpus-1613-inputs/classification.md`.

## Saut de rendu 16.1.2 (non porté, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 conserve le saut ; les nombres de cette section sont ceux de 16.1.3.

Depuis graphviz 16.1.2, la commande `dot` ne rend rien lorsque la disposition a
signalé une erreur (commit amont `19b33b581`, `cmd/dot/dot.c:main`) : elle sort
avec le code 1 et n’écrit rien. Graphviz 16.1.1 sortait aussi avec le code 1, mais
écrivait le document à moitié disposé. Le portage rend toujours ces entrées, comme le
faisait 16.1.1.

Le mainteneur a tranché sur [#299](https://github.com/knowvah/dot-engine/issues/299) :
non porté. Sur une erreur de disposition (`agerr` au niveau erreur), le `dot` natif 16.1.2
n’écrit rien et sort avec le code 1. Le portage rend le dessin et signale l’erreur par
`console.error`, ou à un gestionnaire défini avec `agseterrf`, comme le font `gvLayout`
suivi de `gvRender` dans libgvc. Un dessin rendu après une erreur signalée vient d’une
disposition qui a échoué en cours de route ; il peut donc être incomplet.

Un programme qui veut le saut de `dot` peut le construire à partir du signalement d’erreur :
installez un gestionnaire avec `agseterrf`, rendez, restaurez le gestionnaire précédent
(l’appel le renvoie) et abandonnez le dessin quand le gestionnaire a reçu le morceau
`"Error"`. Chaque message atteint le gestionnaire en morceaux : le niveau (`"Error"`
ou `"Warning"`), puis `": "`, puis le texte. Le gestionnaire vaut pour tout le processus,
et non par rendu, et remplace la console : sans gestionnaire, les erreurs vont à
`console.error` et les avertissements à `console.warn`.

- Le changement amont est dans la commande, pas dans la bibliothèque. Dans
  `cmd/dot/dot.c:main` (lignes 70-77 en 16.1.2), la boucle sur les graphes d’entrée
  appelle `agreseterrors()` après `gvLayoutJobs` et n’appelle `gvRenderJobs` que
  lorsqu’il renvoie 0. La branche `-P` (`gvPluginsGraph`, lignes 61-63) calcule toujours
  la disposition et rend sans cette vérification.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) renvoie le plus haut niveau d’erreur
  qu’`agerr` a vu depuis la dernière réinitialisation et l’efface ; un avertissement ne
  saute donc pas le rendu, une erreur si.
- Aucune fonction de bibliothèque n’appelle `agreseterrors`. En 16.1.2, ses appelants sont
  `dot` (`cmd/dot/dot.c:71` et `:75`) et l’interface Qt `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), deux programmes.
- Un programme qui se lie à libgvc et appelle `gvLayout` puis `gvRender` obtient donc
  toujours le dessin après une erreur de disposition. Le portage est une bibliothèque et
  fait ce que fait libgvc.

La sonde est `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`) :

| build | code de sortie | sortie | signalement d’erreur |
|---|---|---|---|
| `dot` natif 16.1.2 patché, `-Tsvg` | 1 | 0 octet | stderr `Error: ordering 'bogus' not recognized.` |
| `dot` natif 16.1.1 patché, `-Tsvg` | 1 | 1306 octets | la même ligne |
| portage, `renderSvg(src, 'dot')` | n/a | 1294 octets, 2 nœuds | `console.error` : `Error: ordering 'bogus' not recognized.` |
| portage, avec un gestionnaire défini par `agseterrf` | n/a | le dessin | le gestionnaire reçoit `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Sans document natif, il n’y a rien à comparer : chaque ligne ci-dessous est donc
une erreur de l’oracle, et non une divergence ni un écart accepté. Toute ligne
`oracle-error` n’est pas un saut de rendu : la sortie native de `2750` vient de la
bibliothèque ([entrées 16.1.3](#inputs-16-1-3)) ; il n’est donc pas dans ce tableau.

**Relevé `dot`, 26 identifiants**, selon la première erreur signalée par la disposition. 25
étaient dans le relevé en 16.1.1 (tous conformant sauf `2781` et `2781_1`, qui étaient des
structural-match). L’autre a été admis par
[#298](https://github.com/knowvah/dot-engine/issues/298) : `2746`. La relance du relevé en
16.1.3 l’enregistre comme une erreur de l’oracle.

| première erreur | identifiants |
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

Quatre autres identifiants, `1581`, `2761`, `2761_1` et `2825`, étaient dans le tableau
(`install_in_rank`, et `rebuild_vlists: lead is null for rank 1`) jusqu’à ce que l’oracle
patché prenne graphviz!5195 ([U2](#u2)). Le natif rend désormais les quatre, et le portage
lui est égal depuis [#376](https://github.com/knowvah/dot-engine/issues/376). Leurs lignes
de relevé restent des erreurs de l’oracle jusqu’au prochain relevé complet. Sur `2761` et
`2761_1`, le portage levait une exception, parce que la disposition d’une composante
empaquetée ignore une étape de minimisation des croisements qui échoue
([#235](https://github.com/knowvah/dot-engine/issues/235)). Cette lacune est toujours
ouverte dans le code, mais aucune entrée connue ne l’atteint plus.

Deux autres identifiants, `1328` et `2745`, étaient dans la ligne `trouble in init_rank`
jusqu’à ce que l’oracle patché prenne graphviz!5211 ([U3](#u3)). Le natif rend désormais
les deux, avec un avertissement, et le portage lui est égal depuis
[#377](https://github.com/knowvah/dot-engine/issues/377). Leurs lignes de relevé restent
des erreurs de l’oracle jusqu’au prochain relevé complet.

Quatre autres identifiants, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` et `tree-graphs-directed-structs`, étaient dans la ligne
`Pshortestpath failed` jusqu’à ce que l’oracle patché prenne graphviz!5265
([U12](#u12)). Le natif route désormais leur arête de port de record, et le portage lui est
égal depuis [#450](https://github.com/knowvah/dot-engine/issues/450). Leurs lignes de
relevé restent des erreurs de l’oracle jusqu’au prochain relevé complet. `1332` et `2470`
échouent toujours, des deux côtés : `triangulation failed` vient d’abord, et les triangles
formés jusque-là sont à 9.8 et 450 pt de l’extrémité.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Depuis [#302](https://github.com/knowvah/dot-engine/issues/302), le portage signale
`in routesplines, Proutespline failed` et `lost 00 1 edge` de `2746` comme le fait le
natif, et écrit toujours un document là où le natif n’en écrit aucun (le saut de rendu, non
porté, [#299](https://github.com/knowvah/dot-engine/issues/299)) ; le test est
`src/layout/dot/proutespline-fail-2746.test.ts`.

Cinq autres identifiants, `1879`, `2619`, `2821_0`, `2821_1` et `2821_2`, figuraient dans
la ligne des images jusqu’à
[#314](https://github.com/knowvah/dot-engine/issues/314) : le banc lançait le natif depuis
la racine du dépôt, où les images que nomment leurs entrées sont introuvables. Le natif
s’exécute désormais depuis la racine du corpus, comme le fait la suite de tests amont, et
les workers du portage dimensionnent les images comme le natif
(`test/corpus/corpus-image-sizer.ts`). La relance du relevé en 16.1.3 les a trouvés tous
les cinq conformant, et ils ont rejoint tous les balayages.

**Tous les autres balayages.** Les balayages `-Tdot`, xdot, `json`, imagemap et `plain` et
les sept balayages de moteur prennent leurs identifiants dans l’ensemble conformant du
relevé. Des 29 identifiants relevés qui ont cessé de se rendre en 16.1.2 (les 25
ci-dessus, et `1328`, `1581`, `2825` et `graphs-structs`, qui se rendent de nouveau), 16
étaient dans cet ensemble ; ces 16 ne sont donc plus balayés sur aucun moteur ni format :
`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`,
`2516`, `2619_1`, `2619_2`, `2796`, `2825` et `graphs-structs`. Leurs entrées acceptées
dans les registres par moteur sont retirées. La plupart d’entre eux se rendent encore en
natif sur les autres moteurs (89 des 112 paires identifiant-moteur), de sorte que les
moteurs perdent une couverture qu’ils pourraient conserver.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` et `2619` étaient aussi hors des balayages jusqu’à #314, et les ont rejoints à la
relance en 16.1.3 ; `1328`, `1581`, `2825` et `graphs-structs` les rejoindront au prochain
relevé complet.

**Sur le moteur lui-même, 5 identifiants** (lignes xdot, `json`, imagemap et `plain`, toutes
réussies en 16.1.1) :

| moteur | identifiants | erreur |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (le portage n’affiche pas encore celle-ci, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Les registres d’erreurs de l’oracle étiquettent ces cinq `native-crash`, parce que le
classifieur n’a pas d’autre classe pour « toutes les tentatives ont échoué » ; le natif
sort avec le code 1 sans rien écrire et ne plante pas.

**Goldens, 3 :** `pt-issue-31-inline`, `pt-issue-31-rubebe` et
`pt-issue-31-zuduxu` gardent leur référence graphviz 16.1.1, car 16.1.2 et 16.1.3 n’en
écrivent aucune (`test/golden/inputs/PROVENANCE.md`).

## Longue traîne suivie (attributs de `dot` et cas limites) {#tracked-long-tail-dot-attribute-edge-case}

Avec les **valeurs par défaut**, le moteur `dot` concorde avec le binaire C à une
tolérance déterministe stricte sur le corpus golden (le verdict `conformant` ;
voir la note en tête de page). Les différences restantes forment la **longue
traîne d’attributs et de cas limites** — la partie historiquement difficile de
tout portage de Graphviz. Contrairement aux écarts acceptés ci-dessus, ceux-ci
*seront* comblés ; ils sont suivis en direct, avec compteurs, dans
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md) :

| Catégorie | Ce qui diffère |
|---|---|
| **path-structure** | Routage des splines d’arêtes dans des configurations précises (par exemple certains cas d’arêtes à plat et de couloirs denses). |
| **element-count** | Une fonctionnalité qui émet plus ou moins d’éléments SVG que C dans certains graphes. |
| **color-stroke** | Différences d’émission du contour/remplissage pour certains attributs de style. |
| **parser-gap** | Un petit nombre d’entrées DOT que l’analyseur n’accepte pas encore complètement. |

Si votre graphe n’utilise que des attributs courants et le moteur `dot`, vous
êtes presque certainement sur la voie de concordance à tolérance déterministe.
Si une disposition semble erronée, consultez `PARITY-dot.md` pour cette classe
d’entrée — il s’agit vraisemblablement d’un élément suivi avec une mission de
correctif épinglée sur l’oracle, et non d’une inconnue.

> **Note sur les cas pilotés par les étiquettes.** La classe de mesure du texte
> (A2) est close — plus aucun graphe `dot` n’y est accepté. Un graphe qui se
> trouve aujourd’hui à structural-match est un écart suivi, et non un écart de
> métriques de police.

### Pointes de flèche des arêtes opposées avec `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Lorsque `concentrate=true` fusionne une paire anti-parallèle (`A->B; B->A`) en
une seule arête survivante, cette arête doit dessiner une pointe de flèche aux
**deux** extrémités. C’est désormais porté (la branche `conc_opp_flag` de
`arrow_flags` ; voir `src/common/splines-clip.ts:arrowFlags`), si bien que
`graphs-b135`, `167` et `2087` concordent (la divergence `element-count` de
pointe de flèche manquante et son effet de bord sur le `@d` de spline non
découpée ont tous deux disparu).

Certains graphes avec concentrate **conservent un résidu distinct, préexistant**,
que le correctif de pointe de flèche ne traite **pas** — c’est un écart de
position en **abscisse** de nœud (simplexe réseau en x / ports de boussole), et
non un défaut de pointe de flèche :

- **`graphs-b15`, `graphs-b69`** — les grands graphes « ascenseur » de
  records/clusters. Concentrate s’active et fusionne correctement ; le résidu est
  un écart d’abscisse de nœud d’environ 1pt qui s’amplifie en une différence
  d’`element-count`/de `@d` de spline. L’émission de pointe de flèche
  elle-même est désormais correcte (b69 récupère ses polygones de pointes de
  flèche manquants). Voir la note d’agent `b69-concentrate-undermerge` pour la
  cause racine sur les abscisses.
- **`1453`** — diverge encore pour une cause `element-count` de haut niveau sans
  rapport avec la pointe de flèche de conc_opp_flag.
- **`2825`** — au moment de ce correctif de pointe de flèche, divergeait pour une
  cause `element-count` de haut niveau sans rapport avec conc_opp_flag (aucune
  fusion de paire opposée n’y est déclenchée) ; depuis clos par la mission
  fix-2825-rebuild-vlists, voir A4 ci-dessus. Il se dispose sans erreur depuis #376.

Ce sont des éléments suivis relatifs aux abscisses / à la structure, **et non**
des bogues de pointes de flèche.

### Écarts de fidélité de disposition issus de la mission de fidélité 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

La mission de fidélité 2.0 a fait échouer bruyamment les valeurs d’attributs non
portées (voir le tableau `UNSUPPORTED_FEATURE` dans
[Erreurs et exceptions](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Elle a laissé ce qui suit, consigné dans `plans/v2-fidelity/decision-journal.md`.

**Bruyant.** Seuls `label_scheme=1` et `3` de sfdp avec `overlap=prism` ou `false`, sur
lesquels le natif plante ([ci-dessous](#native-crashes-port-gaps)).

**Écarts connus, encore silencieux.** Le portage rend ces cas sans erreur et
diffère de Graphviz natif. Trouvés par la mission `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`) ; ce ne sont pas des écarts
acceptés.

- **L’avertissement « Unrecognized overlap value » de `getAdjustMode` n’est pas
  émis.**
- **Les sommets de polygones pivotés peuvent différer du natif aux derniers bits
  (irréductible : bibliothèque mathématique de l’hôte).** `poly_init` oriente
  chaque sommet avec `atan2`, `hypot`, `sin` et `cos`. Avec des entrées
  identiques au bit près, la libm de macOS et V8 renvoient des derniers bits
  différents (par exemple `atan2(0x3fd6a09e667f3bce, 0xbfd6a09e667f3bca)` : libm
  `…21d1`, V8 `…21d2` ; `hypot` au sommet suivant : libm `…fffd`, V8 `…fffe`),
  si bien qu’une boîte avec `orientation=20` obtient un y de sommet de `-18`
  dans le portage et de `-17.999999999999996` en natif. Graphviz natif lui-même
  varie avec la libm de la plateforme, et un navigateur ne peut pas l’appeler.
  L’arithmétique propre du portage concorde avec C (ordre de `RADIANS` fixé ; 776
  des 1664 coordonnées de sommets échantillonnées sont identiques au bit près, les
  autres diffèrent uniquement à cause de libm). Effet : les verdicts de
  `polyOverlap` en contact exact peuvent basculer ; avec les sommets natifs,
  chaque verdict concorde.
- **sfdp peut différer du natif sous macOS (irréductible : `pow` de la libm de
  l’hôte).** Diagnostiqué avec un sfdp natif instrumenté : les positions restent
  identiques au bit près jusqu’à ce qu’un terme de force répulsive,
  `pow(dist, 1 - p)` (`spring_electrical.c`, `p = -1` donc `pow(x, 2)`), renvoie
  1 ulp de moins que `x*x` avec la libm de macOS (`pow(1.4116727416983157, 2)` :
  libm `1.9928199296540394`, arrondi correct `…396` ; sous macOS `pow(v, 2) !=
  v*v` pour 20 des 16201 `v` échantillonnés). Cela change le `Fnorm` de
  l’itération au dernier bit ; le refroidissement adaptatif de sfdp l’amplifie
  en une disposition différente (souvent en miroir). Le `armPow` du portage est
  le `pow` des optimized-routines d’ARM (glibc ≥ 2.28), c’est-à-dire ce que
  calcule Graphviz sous Linux ; l’oracle macOS est l’exception. Écartés :
  l’initialisation aléatoire (les valeurs explicites de `start=` concordent),
  `pcp_rotate` (la même entrée donne la même sortie), les positions et le terme
  attractif (identiques au bit près). Exemple : un triangle isolé
  `a--b; a--c; b--c` avec la graine par défaut.
- **fdp peut différer du natif à cause du `cos`/`sin` de la libm de l’hôte.**
  fdp suit Graphviz après 15.0.0 (répulsion par distance hypot, `Mlimit`), avec
  le `hypot` de la libm hôte reproduit bit à bit (`src/common/libm-hypot.ts`, 0
  écart sur 400k échantillons). `atan2` aux sites de ports de cluster
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) est calculé avec un
  arrondi correct (`src/common/libm-atan2.ts`, 0 écart sur 100k échantillons),
  ce qui correspond à la libm de macOS sauf sur les rares entrées où macOS
  n'arrondit pas correctement (environ 0,4 % des entrées aléatoires ;
  `windows-KW91` et `share-b106` en rencontrent une). Le `conc_slope` de dot
  (`splines.c`, avec `concentrate=true` ; dans le port, `concSlope`) appelle le
  même modèle pour ses quatre appels à `atan2` depuis
  [#370](https://github.com/knowvah/dot-engine/issues/370) ; tous les autres
  appels à `atan2` utilisent `Math.atan2`. `cos`/`sin` au placement
  des ports (`T_Wd * cos(alpha)`) ne sont pas modélisés (décision sur #209), et
  un écart de 1 ulp entre la libm de macOS et `Math.cos`/`Math.sin` de V8 y
  déplace encore la disposition : sous macOS, `cos(-2.3840764867756761)` est à 1
  ulp de la valeur de V8, et la boucle de forces de fdp l'amplifie jusqu'à
  environ 3 pouces. L'entrée golden `parallel-cluster-ldbxtried` et les lignes
  du corpus `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` et `tree-doc-dotguide-compound` (un `bb` de cluster
  décalé de 1.6e-14) diffèrent pour cette seule raison : avec les valeurs de
  macOS injectées, elles égalent le natif (graphviz 16.1.3).
- **L'ordre des égalités de VPSC suit l'ordre de création, pas l'adresse de tas.** Le `IncVPSC::splitBlocks` natif parcourt un `std::set<Block*>` ordonné par adresse de tas tout en y insérant, et `CmpNodePos` départage les positions égales par l'adresse ; la sortie native pour `overlap=vpsc|ipsep` et `mode=ipsep` contraint varie donc d'une exécution à l'autre en cas d'égalité de positions (un cas a donné 21 résultats distincts en 300 exécutions). Le port ordonne les égalités par ordre de création et visite toujours les nouveaux blocs, de sorte que sa sortie est déterministe. Les égalités des événements de balayage suivent libc++ : le port contient un port de son `std::sort`, de sorte que l'ordre des égalités correspond au natif. Elle égale une exécution native échantillonnée sur les cas d'égalité vérifiés. Le cas de 40 nœuds (`dir1 n40`), qui ne correspondait auparavant à aucun des 29 résultats natifs échantillonnés, est expliqué : sur 332 exécutions natives, la `libvpsc.a` de l'oracle a donné 17 sorties distinctes, alors qu'une copie native ordonnant seulement `Blocks` par indice de création en a donné 1 sur 332, et le port lui est égal au bit près. L'ordre des adresses de blocs est toute la différence pour ce cas ; l'affirmation n'est mesurée que sur `dir1 n40` (suivi 110).

### `dim`, `dimen` et `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato et sfdp calculent la disposition en `dim` dimensions dans tous les modes, bornées à `MAXDIM` (10) de C. `dim=3` seul dispose en 3-D mais écrit 2 coordonnées ; `dimen=3` seul fixe `dim` à 3 et écrit 3 ; `dim=11 dimen=11` écrit 10. La coordonnée z n'est disponible que par les attributs `pos` et `z` ; `getLayout` est inchangé. fdp, circo, twopi, osage et patchwork restent en 2-D, comme C l'impose. `mode=hier` au-delà de la 2-D part d'une disposition de (`dim`-1) dimensions via `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), qui est portée ; un graphe `mode=hier` sans arête orientée ou sans hiérarchie est désormais rendu au lieu de lever une erreur. `mode=major start=self` lève toujours une erreur. La branche de rendu `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) n'est pas portée : elle exige un périphérique qui dessine z, et aucun ici ne le fait.

### Plantages natifs et variation selon les adresses du tas (partie 10) {#native-crashes-and-heap-address-variation-part-10}

Chaque élément dit ce que fait le natif et ce que fait le portage.

- **`mode=hier dim=3` avec `len=0.001`.** Le natif meurt par signal : 3 exécutions sur 8 à 19 nœuds (SIGBUS) et 8 sur 8 à 27 nœuds (SIGBUS, SIGSEGV, SIGTRAP). La pile est `mfm_alloc` sous `stress_majorization_kD_mkernel`, ce qui montre une corruption du tas ; le site exact n'est pas prouvé. Le portage produit un rendu, et là où le natif survit (19 nœuds, 5 exécutions sur 8) il est identique à l'octet près.
- **Les deuxièmes dispositions de fdp sur un même graphe varient avec les adresses du tas en natif.** `deriveGraph` et `genPorts` comparent des pointeurs de nœuds (`lib/fdpgen/layout.c:466,501,637`). Sur 12 exécutions natives chacun, le rendu 2 de `graphs-fdp` en `plain` tombe dans 2 classes (1 et 11 exécutions) et `1581` en `dot` dans 2 classes (8 et 4 exécutions) ; le portage est identique à l'octet près à la classe à 1 exécution de `plain` et à moins de 5e-13 de la classe à 4 exécutions de `dot`. Un natif reconstruit avec ces trois comparaisons sur `ND_id` se répète 8 fois sur 8 et est identique à l'octet près au portage sur `plain`. Un choix propre au portage : `attach_attrs` natif se termine par `undoClusterEdges` (`lib/common/output.c:403-404`). Les écrivains `json` et `json0` du portage annulent les proxys avant d’écrire, comme le fait C ; ses écrivains `dot` et `xdot` lisent les proxys `__0:`, donc pour eux l’annulation s’exécute au prochain layout, non au rendu.
  Issue du fork : https://gitlab.com/knowvah/graphviz/-/work_items/4 (branche `fix/fdp-pointer-compare`).
- **neato sur un sous-graphe.** Le natif est sorti avec 139 en disposant l'un et l'autre des sous-graphes du seul graphe testé, un sous-graphe simple et un cluster. Le portage renvoie une sortie.
- **`sep` ou `esep` sans nombre.** Pour une valeur vide, des espaces ou un `+` seul,
  `sscanf` renvoie EOF, que `parseFactor` (`lib/neatogen/adjust.c:1019`) prend pour un
  succès : le natif continue avec deux nombres non initialisés. Le portage ne lit aucune
  marge dans l’attribut ; la marge par défaut s’applique donc.

### Plantages et blocages natifs dans les portages de 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` ou `3` avec `overlap=prism` ou `false` (sfdp).** Le natif plante à
  chaque exécution : `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) laisse `x00` nul
  pour ces schémas, et `StressMajorizationSmoother_smooth` le lit. Le portage lève
  `UNSUPPORTED_FEATURE`. Les schémas `2` et `4` se rendent, mais le natif lui-même variait
  d’une exécution à l’autre sur certains graphes lors de la dernière mesure, avec GTS
  ([U13](#u13)).
- **`splines=compound` avec une arête qui part de l’intérieur d’un autre nœud (fdp).**
  Le natif ne se termine jamais : `Pobspath` (`lib/pathplan/cvt.c`) revient en arrière
  depuis un nœud qui n’a pas de prédécesseur et lit `dad[-1]`. Le portage arrête ce
  parcours et dessine l’arête.
- **Poids d’arêtes dont les valeurs de coupe dépassent 2147483647 (dot).** Le natif
  additionne les valeurs de coupe dans un `int` (`treeupdate`, `lib/common/ns.c`). Quand
  une telle somme boucle, le natif tourne souvent en boucle indéfiniment ou plante. Le
  portage garde la somme exacte et dessine le graphe. Là où le natif en dessine un aussi,
  les deux étaient égaux ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` avec des étiquettes d’arêtes sous `neato -n2` ou `-n3`.** Le natif lit un texte
  d’étiquette qu’il a déjà libéré, et plante. Le portage garde les étiquettes.

### Résultats de la partie 11

- **Longues chaînes dans la sortie `xdot` et `dot` (clos).** Le natif coupe une valeur entre guillemets par une barre oblique inverse finale après 128 colonnes, ou après le `linelength` du graphe racine lorsqu’il vaut 0 ou au moins 60 (`lib/cgraph/write.c:160-195,670-677`). Le portage coupe désormais de même les chaînes de la famille `_draw_`, à l’identique octet pour octet du natif.
- **fdp `json` et `json0` avec des arêtes vers des clusters (clos).** Le natif annule les proxys d’arêtes de cluster avant d’écrire le json (`lib/common/output.c:403`) ; le portage imprimait les proxys `__0:` et les annule maintenant d’abord. Le fdp natif 16.1.1 sortait avec le code 139 sur `2717` dans tous les formats ; 16.1.2 le rend, et depuis [#303](https://github.com/knowvah/dot-engine/issues/303) le `json` du portage est égal à la disposition majoritaire du natif (le `2717` natif variait entre deux dispositions en 16.1.2 ; 16.1.3 ne donne que celle-là).
- **`mode=sgd` en 2-D (accepté, A1).** Le portage modélise le `hypot` de la libm de macOS à `lib/neatogen/sgd.c:223` avec `src/common/libm-hypot.ts`. Le layout diffère encore du natif au dernier bit de `exp` (`sgd.c:216`), d’au plus 0,01 point sur le graphe testé. Aucun modèle de `exp` de macOS n’est prévu (#133, PR 119). Lorsque les deux nœuds d’un terme coïncident, la disposition est NaN, comme celle du natif ([#208](https://github.com/knowvah/dot-engine/issues/208) ; voir [A6b](#a6b-degenerate-nan-layout)).
- **Un sous-graphe rendu avant sa racine, sur fdp et osage (clos).** Le natif imprime les valeurs d’attributs stockées (un rendu ultérieur conserve les `_draw_`, `_ldraw_` et `xdotversion` d’un rendu antérieur), imprime `inf` et `nan` comme le printf de C, et teste la boîte de spline de chaque arête contre le découpage de page (`edge_in_box`, `lib/common/emit.c:2692`). Le portage fait désormais les trois et égale le natif, sauf une valeur de boîte englobante de cluster à la dérive propre de fdp (1.6e-11 contre -3.3e-11). Le fdp natif varie lui-même avec les adresses du tas (`lib/fdpgen/layout.c:466,501,637`), y compris au premier rendu de `graphs-fdp` ; la comparaison utilise donc le natif sans ces comparaisons. En effet de bord, `1581` en svg gagne deux groupes `<g id="edgeN">` vides pour les boucles étiquetées, comme le natif.

---

## Non-objectifs (volontairement non portés) {#intentionally-not-ported-non-goals}

Ce sont des limites de périmètre délibérées, et non des bogues. La bibliothèque
cible le **SVG** (ainsi que les formats texte intermédiaires `json` / `xdot` /
`dot` / `plain` / imagemap).

- **Autres formats de sortie.** Les formats matriciels (PNG/JPG/GIF/WebP/BMP),
  PostScript/PDF/EPS et les backends graphiques/interactifs sont hors périmètre.
  Utilisez la sortie SVG et convertissez en aval si vous avez besoin d’une image
  matricielle.
- **Pagination `page=` pour le SVG.** `dot` natif ne pagine pas non plus le SVG
  (le périphérique SVG ne positionne aucun drapeau de pagination), si bien que
  `page=` est sans effet sur ce chemin dans les deux implémentations — documenté
  ici uniquement parce que c’est un point de confusion fréquent.
- **`gvpr`** (le langage de script de traitement de graphes) — hors périmètre.
- **Enveloppes de commodité C++** (`cgraph++`, `gvc++`) — l’API C est portée en
  premier ; une couche de commodité en TypeScript idiomatique, si elle est
  souhaitée, serait un paquet distinct.
- **`fontnames=svg|ps` dans la mesure du texte du navigateur.** Dans un
  navigateur, le mesureur canvas construit sa police à partir de la liste de
  familles `fontnames=native` de l’alias PostScript (`Times-Roman` → `Times,
  serif`), la même police que l’émetteur SVG rend par défaut. `TextMeasurer` ne
  porte aucun contexte de graphe, si bien que les graphes qui définissent
  `fontnames=svg` ou `fontnames=ps` sont mesurés d’après la liste native tandis
  que le SVG nomme la famille svg/ps. Les graisses d’alias que CSS ne définit pas
  (`book`, `demi`, `light`, `medium`, `roman`) sont émises telles quelles, comme
  dans C ; les navigateurs les ignorent et rendent la graisse normale, et le
  mesureur mesure la graisse normale pour concorder. La sortie sous Node n’est
  pas touchée (elle n’utilise jamais le mesureur canvas).
- **Entrée à plusieurs graphes et `NULL` de l’entrée vide.** `parse` et `renderSvg`
  lisent une chaîne DOT comme le fait `agmemread` de cgraph. Après l’accolade fermante
  du premier graphe, `endgraph` (`lib/cgraph/grammar.y`) appelle `aglexeof`
  (`lib/cgraph/scan.l`), qui repousse un jeton de fin de fichier, si bien que rien après
  cette accolade n’est analysé lexicalement ; le texte final, les chaînes ou
  commentaires non terminés et les graphes suivants sont ignorés sans erreur ni
  avertissement. La CLI `dot` rappelle au contraire `agread` et rend chaque graphe d’un
  fichier, de sorte qu’un fichier à deux graphes donne là-bas deux documents SVG et ici
  un seul (le rendu du portage correspond au premier document de la CLI sur les fichiers
  du corpus à plusieurs graphes `1845`, `2835` et `graphs-multi`, qui restent en
  quarantaine). Pour rendre plusieurs graphes, découpez la source et appelez `renderSvg`
  une fois par graphe. Pour une entrée vide ou ne contenant que des commentaires,
  `agmemread` renvoie `NULL` et la CLI n’affiche rien ; `parse` renvoie à la place un
  graphe non orienté vide et `renderSvg` le rend, parce que l’API renvoie un `Graph` et
  un SVG par appel.
- **Sauter le rendu après une erreur de disposition.** Depuis graphviz 16.1.2, la commande
  `dot` n’écrit rien et sort avec le code 1 quand la disposition signale une erreur. Aucune
  fonction de bibliothèque ne le fait ; le portage rend donc comme le font `gvLayout` et
  `gvRender` de libgvc et signale l’erreur par `console.error` ou `agseterrf`
  ([saut de rendu 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Mécanismes propres au natif** remplacés par des équivalents sûrs pour le
  navigateur : le chargement dynamique de greffons (`dlopen`) est remplacé par
  l’enregistrement statique des moteurs/moteurs de rendu ; les lectures du
  système de fichiers (polices, images, configuration) sont remplacées par des
  fonctions de rappel fournies par l’appelant (par exemple `setImageSizer`). Le
  comportement est préservé ; le mécanisme diffère.

- **Type d'image et avertissements `imagepath`.** Une image connue uniquement via `setImageSizer` (sans octets du resolver) n'a pas de type et n'affiche donc pas l'avertissement `No loadimage plugin` ; le natif lit toujours le fichier et connaît donc toujours le type. `GV_FILE_PATH` et `SERVER_NAME` ne sont pas pris en compte, et l'hôte n'est jamais interrogé sur le nom `<dir>/<name>` d'`imagepath`.

---

## Signaler une divergence {#reporting-a-divergence}

Si vous trouvez une sortie qui diffère de C et qui n’est **ni** un écart accepté
ci-dessus, ni dans `PARITY-dot.md`, ni un non-objectif, c’est un bogue qui mérite
d’être signalé — le code source C fait office de spécification, et les
divergences non répertoriées sont traitées comme des défauts, et non comme un
comportement accepté.
