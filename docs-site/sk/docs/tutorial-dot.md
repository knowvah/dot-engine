---
description: Od dvoch uzlov po klastre a záznamy, krok za krokom
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Návod: prvé kresby

Tento návod sa začína dvoma uzlami a končí sa klastrami, tabuľkami a veľkou kresbou. O jazyku
DOT nemusíte vedieť nič. Ukážky priebežne meňte: kresba sa im prispôsobuje a **Obnoviť** vráti
pôvodnú ukážku.

## Prvý graf

Kresba krokov, volaní alebo závislostí má smer, preto sa začína slovom `digraph`, čo znamená
„orientovaný graf“. Šípka vytvorí hranu z jedného uzla do druhého.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Nepovedali ste, kam čo patrí. To urobil modul rozloženia dot: začiatok hrany umiestni nad jej
koniec. Uzol existuje, len čo ho pomenujete.

Reťaz ušetrí písanie a zložené zátvorky vedú k viacerým uzlom naraz:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Posledný riadok vedie späť na začiatok. dot takúto hranu pri hľadaní úrovní otočí a šípku
nakreslí správnym smerom. Viac o tom, čo môže súbor obsahovať:
[Grafy, uzly a hrany](./graphs).

## Názvy a popisky

Názov je jedno slovo alebo text v úvodzovkách. Kresba zobrazuje názov, pokiaľ nenastavíte
`label`. Potom môže byť názov krátky a dva uzly môžu zobrazovať rovnaký text.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atribúty ako `label` sa píšu do hranatých zátvoriek za uzol alebo hranu. `\n` v popisku začne
nový riadok. Zvyšok nájdete na stránke [Popisky](./labels).

## Tvary a farby

`shape` mení obrys, `style` spôsob jeho kreslenia a `color` farbu. Do jedných zátvoriek ich
môžete dať niekoľko.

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

Ak chcete niečo nastaviť všetkým uzlom, napíšte `node [...]`, a všetkým hranám `edge [...]`.
Platí to pre to, čo nasleduje **po** tom: tu prišiel `návrh` priskoro na to, aby bol
obdĺžnikom.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Používajte málo farieb a meňte vždy len jednu vec. Na tmavej výplni sa `fontcolor=white` číta
ľahšie. Všetko, z čoho si môžete vybrať: [Tvary uzlov](./shapes),
[Čiary a rohy](./line-styles), [Hroty šípok](./arrows) a [Farby](./colors).

## Zľava doprava

Atribút na samostatnom riadku platí pre celý graf. `rankdir=LR` spôsobí, že kresba postupuje
doprava, čo sa často hodí pri dlhých popiskoch.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Uzly na jednej úrovni

dot kladie uzly na úrovne, ktoré sa volajú ranky. Ak chcete mať uzly vedľa seba, vložte ich do
zložených zátvoriek s `rank=same`. Takto funguje časová os: roky tvoria reťaz a každá udalosť
má rovnaký rank ako jej rok.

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

Viac o tom na stránke [Ranky](./ranks).

## Klastre

Ak chcete okolo niektorých uzlov nakresliť rámček, vložte ich do `subgraph`, ktorého názov sa
začína na `cluster`. S akýmkoľvek iným názvom žiadny rámček nie je. `labeljust=l` umiestni
titulky vľavo, aby neprekážali hrane.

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

Hrana sa môže končiť aj pri rámčeku. Nastavte `compound=true`, veďte hranu k uzlu vnútri
a klaster uveďte v `lhead`:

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

Viac informácií: [Klastre](./clusters) a [Hrany ku klastrom](./cluster-edges).

## Uzly s poľami

Uzol s `shape=record` sa rozdelí pri každom znaku `|` vo svojom popisku. Dajte poľu názov
v `<…>` a hrana sa môže končiť pri ňom: napíšte uzol, dvojbodku a pole.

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

S `height=.1` sú uzly také nízke, ako to dovolí ich text. Ak chcete farby v jednotlivých
bunkách alebo bunky cez viac riadkov, napíšte popisok radšej ako [tabuľku](./html-tables).
Pozrite si aj [Záznamy (record)](./records) a [Kde sa hrany dotýkajú uzla](./ports).

## Keď kresba rastie

Toto je väčší graf s klastrami, spoločným vzhľadom a hranami medzi časťami:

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

Tieto veci pomôžu, keď sa kresba zaplní:

- **Miesto.** `nodesep` je miesto medzi uzlami, `ranksep` miesto medzi rankmi. Pozrite si
  [Rozostupy](./spacing).
- **Rovné hlavné línie.** Hrana s vysokou hodnotou `weight` sa udržiava krátka a rovná. Pozrite
  si [Dĺžka a váha hrán](./edge-length#weight).
- **Menej čiar.** `concentrate=true` spája hrany, ktoré vedú vedľa seba. Pozrite si
  [Rovnobežné a spoločné hrany](./parallel-edges#concentrate).
- **Najväčšia veľkosť.** So `size="6,4"` sa väčšia kresba zmenšuje, kým sa
  nezmestí do 6 krát 4 palcov, aj s textom. Pozrite si
  [Veľkosť kresby](./drawing-size#size).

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

Meňte po troche a zakaždým sa pozrite na kresbu. dot funguje najlepšie s malým počtom pravidiel
a jedna hrana navyše môže pohnúť všetkým. Pracuje v štyroch krokoch, čo pomáha pochopiť, čo
dokáže atribút ovplyvniť:

1. Každému uzlu pridelí rank. Tu záleží na `rank`, `minlen` a `constraint`.
2. Zoradí uzly v každom ranku tak, aby sa krížilo málo hrán.
3. Nájde miesta a hrany udržiava krátke. Tu záleží na `weight` a `nodesep`.
4. Nakreslí hrany okolo uzlov. Ako, to určuje `splines`.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
ich vysvetľuje v plnom rozsahu.

## Kam ďalej

- Pri sieťach alebo čomkoľvek bez smeru pokračujte
  [návodom pre neato](./tutorial-neato).
- Kľúčové slovo nájdete na stránke [Kľúčové slová od A po Z](./a-z).
- Ako dostať kresby na vlastný web, opisuje [Výber pluginu](./plugins). Ako ich vytvárať vo
  vlastnom kóde, opisuje stránka [Začíname](/sk/guide/getting-started).

*Tento návod vychádza z
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) od autorov Emden R. Gansner,
Eleftherios Koutsofios a Stephen North, ktorý je súčasťou dokumentácie Graphvizu a je dostupný
pod licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
