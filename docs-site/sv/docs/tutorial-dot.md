---
description: Från två noder till kluster och records, steg för steg
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Handledning: dina första ritningar

Den här handledningen börjar med två noder och slutar med kluster, tabeller och en stor
ritning. Du behöver inte veta något om DOT. Ändra i exemplen allt eftersom: ritningen följer
med, och **Reset** tar tillbaka exemplet.

## En första graf

En ritning av steg, anrop eller beroenden har en riktning, så den börjar med `digraph`, för
”directed graph” (riktad graf). En pil gör en kant från en nod till en annan.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Du sade inte var något ska stå. Det gjorde layoutmotorn, dot: den placerar en kants början
ovanför dess slut. En nod finns så fort du namnger den.

En kedja sparar skrivande, och klammerparenteser leder till flera noder på en gång:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Den sista raden leder tillbaka till början. dot vänder på en sådan kant medan den söker
nivåerna, och ritar pilen åt rätt håll. Mer om vad en fil kan innehålla:
[Grafer, noder och kanter](./graphs).

## Namn och etiketter

Ett namn är ett ord eller en text inom citattecken. Ritningen visar namnet, om du inte anger
en `label`. Då kan namnet vara kort, och två noder kan visa samma text.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attribut som `label` skrivs inom hakparenteser, efter en nod eller en kant. `\n` i en etikett
börjar en ny rad. Se [Etiketter](./labels) för resten.

## Former och färger

`shape` ändrar konturen, `style` hur den ritas, och `color` färgen. Sätt flera inom samma
parenteser.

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

Om du vill ange något för alla noder skriver du `node [...]`, och för alla kanter
`edge [...]`. Det gäller det som kommer **efter**: här kom `utkast` för tidigt för att bli en
rektangel.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Använd få färger, och ändra en sak i taget. På en mörk fyllning är `fontcolor=white` lättare
att läsa. Allt som finns att välja på: [Nodformer](./shapes),
[Linjer och hörn](./line-styles), [Pilspetsar](./arrows) och [Färger](./colors).

## Från vänster till höger

Ett attribut på en egen rad gäller hela grafen. `rankdir=LR` får ritningen att löpa åt höger,
vilket ofta passar långa etiketter.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Noder på samma nivå

dot placerar noder på nivåer, som kallas ranger. Om du vill ha noder bredvid varandra sätter
du dem inom klammerparenteser med `rank=same`. En tidslinje fungerar så här: årtalen bildar
en kedja, och varje händelse delar rang med sitt år.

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

Mer om detta finns i [Ranger](./ranks).

## Kluster

Om du vill rita en ram runt några noder lägger du dem i en `subgraph` vars namn börjar med
`cluster`. Med något annat namn blir det ingen ram. `labeljust=l` sätter titlarna till
vänster, ur vägen för kanten.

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

En kant kan också sluta vid ramen. Ange `compound=true`, dra kanten till en nod innanför, och
namnge klustret i `lhead`:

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

Mer: [Kluster](./clusters) och [Kanter till kluster](./cluster-edges).

## Noder med fält

En nod med `shape=record` delas vid varje `|` i sin etikett. Ge ett fält ett namn i `<…>`,
så kan en kant sluta vid det: skriv noden, ett kolon och fältet.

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

`height=.1` gör noderna så låga som texten tillåter. Om du vill ha färger i enskilda celler,
eller celler som sträcker sig över rader, skriver du i stället etiketten som
[en tabell](./html-tables). Se även [Records](./records) och
[Var kanter möter en nod](./ports).

## När ritningen växer

Det här är en större graf, med kluster, ett gemensamt utseende och kanter mellan delarna:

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

Det här hjälper när en ritning blir trång:

- **Avstånd.** `nodesep` är platsen mellan noder, `ranksep` platsen mellan ranger. Se
  [Avstånd](./spacing).
- **Raka huvudlinjer.** En kant med hög `weight` hålls kort och rak. Se
  [Kanters längd och vikt](./edge-length#weight).
- **Färre linjer.** `concentrate=true` förenar kanter som löper sida vid sida. Se
  [Parallella och delade kanter](./parallel-edges#concentrate).
- **En största storlek.** Med `size="6,4"` görs en större ritning mindre tills den får plats
  på 6 gånger 4 tum, texten inräknad. Se [Ritningens storlek](./drawing-size#size).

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

Ändra lite i taget, och titta på ritningen varje gång. dot fungerar bäst med få regler, och
en enda kant till kan flytta allt. Den arbetar i fyra steg, och det hjälper att känna till
dem för att förstå vad ett attribut kan göra:

1. Den ger varje nod en rang. `rank`, `minlen` och `constraint` har betydelse här.
2. Den ordnar noderna i varje rang så att få kanter korsar varandra.
3. Den bestämmer platserna och håller kanterna korta. `weight` och `nodesep` har betydelse
   här.
4. Den ritar kanterna runt noderna. `splines` säger hur.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
förklarar stegen i sin helhet.

## Nästa steg

- För nätverk, eller något utan riktning, fortsätt med
  [neato-handledningen](./tutorial-neato).
- Om du söker ett nyckelord, se [Nyckelord från A till Ö](./a-z).
- Om du vill ha ritningar på din egen webbplats, se
  [Välja en insticksmodul](./plugins). Om du vill skapa dem i din egen kod, se
  [Kom igång](/sv/guide/getting-started).

*Den här handledningen bygger på
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) av Emden R. Gansner,
Eleftherios Koutsofios och Stephen North, en del av Graphviz-dokumentationen, licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
