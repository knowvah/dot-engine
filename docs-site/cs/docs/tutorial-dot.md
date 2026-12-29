---
description: Od dvou uzlů ke clusterům a záznamům, krok za krokem
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Návod: první kresby

Tento návod začíná dvěma uzly a končí clustery, tabulkami a velkou kresbou. O jazyce DOT
nemusíte vědět nic. Ukázky průběžně upravujte: kresba se mění s nimi a tlačítko **Obnovit**
ukázku vrátí.

## První graf

Kresba kroků, volání nebo závislostí má směr, proto začíná slovem `digraph`, tedy
„orientovaný graf“. Šipka vytvoří hranu z jednoho uzlu do druhého.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Neřekli jste, kde co má být. To udělal modul rozvržení dot: začátek hrany umístí nad její
konec. Uzel existuje, jakmile ho pojmenujete.

Řetěz ušetří psaní a složené závorky vedou k několika uzlům najednou:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Poslední řádek vede zpět na začátek. dot takovou hranu při hledání úrovní otočí a šipku
nakreslí správným směrem. Více o tom, co může soubor obsahovat:
[Grafy, uzly a hrany](./graphs).

## Názvy a popisky

Název je jedno slovo nebo text v uvozovkách. Kresba ukazuje název, pokud nenastavíte
`label`. Pak může být název krátký a dva uzly mohou ukazovat stejný text.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atributy jako `label` se píší do hranatých závorek za uzel nebo hranu. `\n` v popisku začne
nový řádek. Zbytek najdete v části [Popisky](./labels).

## Tvary a barvy

`shape` mění obrys, `style` způsob jeho kreslení a `color` barvu. Do stejných závorek jich
můžete dát několik.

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

Chcete-li něco nastavit všem uzlům, napište `node [...]`, pro všechny hrany `edge [...]`.
Platí to pro to, co následuje **až potom**: zde `návrh` přišel příliš brzy na to, aby byl
obdélníkem.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Používejte málo barev a měňte vždy jen jednu věc. Na tmavé výplni se lépe čte
`fontcolor=white`. Všechny možnosti: [Tvary uzlů](./shapes), [Čáry a rohy](./line-styles),
[Hroty šipek](./arrows) a [Barvy](./colors).

## Zleva doprava

Atribut na samostatném řádku platí pro celý graf. `rankdir=LR` způsobí, že kresba směřuje
doprava, což se často hodí pro dlouhé popisky.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Uzly na jedné úrovni

dot umisťuje uzly na úrovně, kterým se říká ranky. Chcete-li mít uzly vedle sebe, dejte je
do složených závorek s `rank=same`. Takto funguje časová osa: roky tvoří řetěz a každá
událost sdílí rank se svým rokem.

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

Více o tom v části [Ranky](./ranks).

## Clustery

Chcete-li kolem některých uzlů nakreslit rámeček, dejte je do `subgraph`, jehož název
začíná na `cluster`. S jiným názvem žádný rámeček nebude. `labeljust=l` umístí titulky
doleva, mimo cestu hrany.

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

Hrana může také končit u rámečku. Nastavte `compound=true`, veďte hranu k uzlu uvnitř a
uveďte cluster v `lhead`:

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

Více: [Clustery](./clusters) a [Hrany ke clusterům](./cluster-edges).

## Uzly s poli

Uzel s `shape=record` je rozdělen v každém `|` svého popisku. Dejte poli název v `<…>` a
hrana v něm může končit: napište uzel, dvojtečku a pole.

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

`height=.1` udělá uzly tak nízké, jak jejich text dovolí. Chcete-li barvy v jednotlivých
buňkách nebo buňky přes více řádků, napište popisek raději jako [tabulku](./html-tables).
Viz také [Záznamy (record)](./records) a [Kde se hrany dotýkají uzlu](./ports).

## Když kresba roste

Toto je větší graf s clustery, společným vzhledem a hranami mezi částmi:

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

Když se kresba zaplňuje, pomůže toto:

- **Místo.** `nodesep` je místo mezi uzly, `ranksep` místo mezi ranky. Viz
  [Rozestupy](./spacing).
- **Rovné hlavní linie.** Hrana s vysokou hodnotou `weight` zůstane krátká a rovná. Viz
  [Délka a váha hran](./edge-length#weight).
- **Méně čar.** `concentrate=true` spojí hrany, které vedou vedle sebe. Viz
  [Rovnoběžné a společné hrany](./parallel-edges#concentrate).
- **Největší velikost.** S `size="6,4"` se větší kresba zmenšuje, dokud se
  nevejde do 6 krát 4 palců, i s textem. Viz [Velikost kresby](./drawing-size#size).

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

Měňte po málu a pokaždé se na kresbu podívejte. dot funguje nejlépe s málo pravidly a
jediná hrana navíc může pohnout vším. Pracuje ve čtyřech krocích, což pomáhá pochopit, co
atribut dokáže:

1. Každému uzlu přidělí rank. Zde záleží na `rank`, `minlen` a `constraint`.
2. Seřadí uzly každého ranku tak, aby se křížilo málo hran.
3. Najde místa a udržuje hrany krátké. Zde záleží na `weight` a `nodesep`.
4. Nakreslí hrany kolem uzlů. Jak, určuje `splines`.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
je vysvětluje podrobně.

## Kam dál

- Pro sítě nebo cokoli bez směru pokračujte [návodem pro neato](./tutorial-neato).
- Klíčové slovo najdete v části [Klíčová slova od A do Z](./a-z).
- Chcete-li kresby umístit na vlastní web, viz [Výběr pluginu](./plugins). Chcete-li je
  vytvářet ve vlastním kódu, viz [Začínáme](/cs/guide/getting-started).

*Tento návod vychází z
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) od Emdena R. Gansnera,
Eleftheriose Koutsofiose a Stephena Northa, součásti dokumentace Graphvizu, dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
