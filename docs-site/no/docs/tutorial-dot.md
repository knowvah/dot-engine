---
description: Fra to noder til klynger og records, steg for steg
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Veiledning: dine første tegninger

Denne veiledningen begynner med to noder og slutter med klynger, tabeller og en stor
tegning. Du trenger ikke å vite noe om DOT. Endre eksemplene underveis: tegningen følger
med, og **Tilbakestill** henter tilbake eksemplet.

## En første graf

En tegning av steg, kall eller avhengigheter har en retning, så den begynner med
`digraph`, for «directed graph» (rettet graf). En pil lager en kant fra en node til en
annen.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Du sa ikke hvor noe skulle stå. Det gjorde layoutmotoren, dot: den plasserer starten på en
kant over slutten. En node finnes så snart du nevner den.

En kjede sparer skriving, og krøllparenteser leder til flere noder på en gang:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Den siste linjen leder tilbake til starten. dot snur en slik kant mens den leter etter
nivåene, og tegner pilen riktig vei. Mer om hva en fil kan inneholde:
[Grafer, noder og kanter](./graphs).

## Navn og etiketter

Et navn er ett ord, eller en tekst i anførselstegn. Tegningen viser navnet, med mindre du
setter en `label`. Da kan navnet være kort, og to noder kan vise den samme teksten.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attributter som `label` skrives i hakeparenteser, etter en node eller en kant. `\n` i en
etikett begynner en ny linje. Se [Etiketter](./labels) for resten.

## Former og farger

`shape` endrer omrisset, `style` hvordan det tegnes, og `color` fargen. Sett flere i de
samme parentesene.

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

For å sette noe for alle noder skriver du `node [...]`, og for alle kanter `edge [...]`.
Det gjelder det som kommer **etter** setningen: her kom `utkast` for tidlig til å bli et
rektangel.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Bruk få farger, og endre én ting om gangen. På et mørkt fyll er `fontcolor=white` lettere
å lese. Alt du kan velge mellom: [Nodeformer](./shapes),
[Linjer og hjørner](./line-styles), [Pilspisser](./arrows) og [Farger](./colors).

## Fra venstre til høyre

En attributt på en egen linje gjelder hele grafen. `rankdir=LR` får tegningen til å gå
mot høyre, noe som ofte passer for lange etiketter.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Noder på ett nivå

dot plasserer noder på nivåer, kalt ranger. For å få noder side om side setter du dem i
krøllparenteser med `rank=same`. En tidslinje virker slik: årene danner en kjede, og hver
hendelse deler rang med året sitt.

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

Mer om dette i [Ranger](./ranks).

## Klynger

For å tegne en ramme rundt noen noder setter du dem i en `subgraph` med et navn som
begynner med `cluster`. Med andre navn blir det ingen ramme. `labeljust=l` setter titlene
til venstre, unna kanten.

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

En kant kan også ende ved rammen. Sett `compound=true`, før kanten til en node inni, og
oppgi klyngen i `lhead`:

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

Mer: [Klynger](./clusters) og [Kanter til klynger](./cluster-edges).

## Noder med felt

En node med `shape=record` deles ved hver `|` i etiketten. Gi et felt et navn i `<…>`, så
kan en kant ende der: skriv noden, et kolon og feltet.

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

`height=.1` gjør nodene så lave som teksten tillater. For farger i enkelte celler, eller
celler som går over flere rader, skriver du heller etiketten som
[en tabell](./html-tables). Se også [Records](./records) og
[Hvor kanter treffer en node](./ports).

## Når tegningen vokser

Dette er en større graf, med klynger, et felles utseende og kanter mellom delene:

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

Disse hjelper når en tegning blir trang:

- **Plass.** `nodesep` er plassen mellom noder, `ranksep` plassen mellom ranger. Se
  [Avstander](./spacing).
- **Rette hovedlinjer.** En kant med høy `weight` holdes kort og rett. Se
  [Lengde og vekt for kanter](./edge-length#weight).
- **Færre linjer.** `concentrate=true` slår sammen kanter som går side om side. Se
  [Parallelle og delte kanter](./parallel-edges#concentrate).
- **En største størrelse.** Med `size="6,4"` gjøres en større tegning mindre til den får
  plass på 6 ganger 4 tommer, teksten medregnet. Se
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

Endre lite, og se på tegningen hver gang. dot virker best med få regler, og én kant til kan
flytte alt. Den arbeider i fire steg, og det hjelper å vite om dem for å se hva en
attributt kan gjøre:

1. Den gir hver node en rang. `rank`, `minlen` og `constraint` har betydning her.
2. Den ordner nodene i hver rang slik at få kanter krysser hverandre.
3. Den finner plassene, og holder kantene korte. `weight` og `nodesep` har betydning her.
4. Den tegner kantene rundt nodene. `splines` sier hvordan.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
forklarer dem fullt ut.

## Veien videre

- For nettverk, eller alt som ikke har en retning, fortsetter du med
  [veiledningen for neato](./tutorial-neato).
- For å finne et nøkkelord, se [Nøkkelord fra A til Å](./a-z).
- For å sette tegninger på ditt eget nettsted, se
  [Velge et programtillegg](./plugins). For å lage dem i din egen kode, se
  [Komme i gang](/no/guide/getting-started).

*Denne veiledningen er tilpasset fra
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) av Emden R. Gansner,
Eleftherios Koutsofios og Stephen North, en del av Graphviz-dokumentasjonen, lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
