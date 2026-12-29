---
description: Fra to knuder til clustere og records, trin for trin
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vejledning: dine første tegninger

Denne vejledning begynder med to knuder og slutter med clustere, tabeller og en stor
tegning. Du behøver ikke vide noget om DOT. Ret i eksemplerne undervejs: tegningen
følger med, og **Nulstil** henter eksemplet tilbage.

## En første graf

En tegning af trin, kald eller afhængigheder har en retning, så den begynder med
`digraph`, for „directed graph“ (orienteret graf). En pil laver en kant fra en knude til en
anden.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Du har ikke sagt, hvor noget skal være. Det gjorde layoutmotoren, dot: den sætter en
kants start over dens slutning. En knude findes, så snart du nævner den.

En kæde sparer tastearbejde, og krøllede parenteser fører til flere knuder på én gang:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Den sidste linje fører tilbage til starten. dot vender sådan en kant om, mens den finder
niveauerne, og tegner pilen den rigtige vej. Mere om, hvad en fil kan indeholde:
[Grafer, knuder og kanter](./graphs).

## Navne og etiketter

Et navn er ét ord eller en tekst i anførselstegn. Tegningen viser navnet, medmindre du
angiver en `label`. Så kan navnet være kort, og to knuder kan vise den samme tekst.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attributter som `label` står i firkantede parenteser efter en knude eller en kant. `\n` i
en etiket begynder en ny linje. Se [Etiketter](./labels) for resten.

## Former og farver

`shape` ændrer omridset, `style` hvordan det tegnes, og `color` farven. Sæt flere i de
samme parenteser.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Vil du angive noget for alle knuder, så skriv `node [...]`, og for alle kanter `edge [...]`.
Det gælder det, der kommer **efter**: her kom `kladde` for tidligt til at blive et
rektangel.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Brug få farver, og ændr én ting ad gangen. På en mørk udfyldning er `fontcolor=white`
lettere at læse. Alt, hvad der er at vælge imellem: [Knudeformer](./shapes),
[Linjer og hjørner](./line-styles), [Pilespidser](./arrows) og [Farver](./colors).

## Fra venstre mod højre

En attribut på sin egen linje gælder hele grafen. `rankdir=LR` får tegningen til at løbe
mod højre, hvilket ofte passer til lange etiketter.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Knuder på ét niveau

dot sætter knuder på niveauer, kaldet range. Vil du have knuder ved siden af hinanden, så
sæt dem i krøllede parenteser med `rank=same`. En tidslinje virker sådan: årene danner en
kæde, og hver begivenhed deler rang med sit år.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Mere om det i [Range](./ranks).

## Clustere

Vil du tegne en ramme om nogle knuder, så sæt dem i en `subgraph`, hvis navn begynder med
`cluster`. Med et hvilket som helst andet navn kommer der ingen ramme. `labeljust=l`
sætter titlerne til venstre, af vejen for kanten.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

En kant kan også slutte ved rammen. Angiv `compound=true`, før kanten til en knude
indeni, og nævn clusteren i `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Mere: [Clustere](./clusters) og [Kanter til clustere](./cluster-edges).

## Knuder med felter

En knude med `shape=record` deles ved hvert `|` i sin etiket. Giv et felt et navn i
`<…>`, så kan en kant slutte ved det: skriv knuden, et kolon og feltet.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` gør knuderne så lave, som deres tekst tillader. Til farver i enkelte celler,
eller celler, der spænder over flere rækker, skal du i stedet skrive etiketten som
[en tabel](./html-tables). Se også [Records](./records) og
[Hvor kanter rører en knude](./ports).

## Når tegningen vokser

Dette er en større graf med clustere, et fælles udseende og kanter mellem delene:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Disse hjælper, når en tegning bliver tæt:

- **Plads.** `nodesep` er pladsen mellem knuder, `ranksep` pladsen mellem range.
  Se [Afstande](./spacing).
- **Lige hovedlinjer.** En kant med høj `weight` holdes kort og lige. Se
  [Kanters længde og vægt](./edge-length#weight).
- **Færre linjer.** `concentrate=true` samler kanter, der løber side om side. Se
  [Parallelle og fælles kanter](./parallel-edges#concentrate).
- **En største størrelse.** Med `size="6,4"` gøres en større tegning mindre, indtil den kan
  være på 6 gange 4 tommer, tekst iberegnet. Se
  [Tegningens størrelse](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Ændr lidt, og se på tegningen hver gang. dot virker bedst med få regler, og en kant mere
kan flytte det hele. Den arbejder i fire trin, og det hjælper til at se, hvad en attribut
kan gøre:

1. Den giver hver knude en rang. `rank`, `minlen` og `constraint` har betydning her.
2. Den ordner knuderne i hver rang, så få kanter krydser.
3. Den finder placeringerne og holder kanterne korte. `weight` og `nodesep` har betydning her.
4. Den tegner kanterne uden om knuderne. `splines` siger hvordan.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
forklarer dem fuldt ud.

## Næste skridt

- Til netværk, eller alt uden en retning, så fortsæt med
  [vejledningen i neato](./tutorial-neato).
- Vil du finde et nøgleord, så se [Nøgleord fra A til Z](./a-z).
- Vil du sætte tegninger på dit eget websted, så se [Vælge et plugin](./plugins). Vil du
  lave dem i din egen kode, så se [Kom godt i gang](/da/guide/getting-started).

*Denne vejledning er bearbejdet efter
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) af Emden R. Gansner,
Eleftherios Koutsofios og Stephen North, en del af Graphviz-dokumentationen, udgivet
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
