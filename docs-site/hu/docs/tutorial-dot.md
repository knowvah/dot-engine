---
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
description: Két csúcstól a klaszterekig és rekordokig, lépésről lépésre
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Útmutató: az első rajzai

Ez az útmutató két csúccsal kezdődik, és klaszterekkel, táblázatokkal és egy nagy rajzzal ér
véget. Semmit sem kell tudnia a DOT nyelvről. Közben módosítsa a példákat: a rajz követi a
változást, a **Visszaállítás** pedig visszahozza az eredeti példát.

## Az első gráf

A lépéseket, hívásokat vagy függőségeket ábrázoló rajznak iránya van, ezért a `digraph` szóval
kezdődik, ami „directed graph”, azaz irányított gráf. A nyíl egy élt hoz létre az egyik csúcstól
a másikig.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Nem mondta meg, mi hova kerüljön. Ezt az elrendezésmotor, a dot intézte: az él kezdetét a vége
fölé helyezi. Egy csúcs attól fogva létezik, hogy megnevezi.

Az éllánccal kevesebbet kell gépelni, a kapcsos zárójelekkel pedig egyszerre több csúcshoz
vezethet élt:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Az utolsó sor visszavezet a kezdethez. A dot a szintek keresésekor megfordítja az ilyen élt, a
nyilat pedig a helyes irányba rajzolja. További információ arról, mit tartalmazhat egy fájl:
[Gráfok, csúcsok és élek](./graphs).

## Nevek és címkék

A név egyetlen szó vagy egy idézőjelek közé tett szöveg. A rajz a nevet mutatja, hacsak nem ad
meg egy `label` attribútumot. Ekkor a név lehet rövid, és két csúcs ugyanazt a szöveget is
mutathatja.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

A `label` és a hozzá hasonló attribútumok szögletes zárójelbe kerülnek, egy csúcs vagy egy él
után. A címkében a `\n` új sort kezd. A többit lásd: [Címkék](./labels).

## Alakzatok és színek

A `shape` a körvonalat, a `style` a rajzolás módját, a `color` pedig a színt változtatja meg.
Ugyanabba a zárójelbe többet is beírhat.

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

Ha valamit minden csúcsra akar beállítani, írja azt, hogy `node [...]`, minden élre pedig azt,
hogy `edge [...]`. Ez arra vonatkozik, ami **utána** következik: itt a `vázlat` túl korán jött
ahhoz, hogy téglalap legyen.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Használjon kevés színt, és egyszerre csak egy dolgot változtasson. Sötét kitöltésen a
`fontcolor=white` olvashatóbb. A teljes választék: [Csúcsok alakzatai](./shapes),
[Vonalak és sarkok](./line-styles), [Nyílhegyek](./arrows) és [Színek](./colors).

## Balról jobbra

A külön sorban álló attribútum az egész gráfra vonatkozik. A `rankdir=LR` hatására a rajz jobbra
halad, ami hosszú címkékhez gyakran jól illik.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Csúcsok egy szinten

A dot a csúcsokat szintekre teszi, ezeket rangnak hívják. Ha csúcsokat egymás mellé akar tenni,
írja őket kapcsos zárójelbe a `rank=same` beállítással. Az idővonal így működik: az évek láncot
alkotnak, és minden esemény a saját évével azonos rangon van.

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

Erről bővebben: [Rangok](./ranks).

## Klaszterek

Ha keretet akar rajzolni néhány csúcs köré, tegye őket egy olyan `subgraph` részbe, amelynek a
neve `cluster` kezdetű. Bármilyen más névvel nincs keret. A `labeljust=l` a címeket balra teszi,
hogy ne legyenek az él útjában.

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

Az él a keretnél is végződhet. Állítsa be a `compound=true` értéket, vezesse az élt egy belső
csúcshoz, és nevezze meg a klasztert az `lhead` attribútumban:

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

További információ: [Klaszterek](./clusters) és [Élek klaszterekhez](./cluster-edges).

## Csúcsok mezőkkel

A `shape=record` beállítású csúcsot a címkéjében szereplő minden `|` jel kettéosztja. Adjon
nevet egy mezőnek `<…>` között, és egy él végződhet rajta: írja le a csúcsot, egy kettőspontot
és a mezőt.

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

A `height=.1` olyan alacsonnyá teszi a csúcsokat, amennyire a szövegük engedi. Ha az egyes
cellákat színezni szeretné, vagy több soron átnyúló cellákra van szüksége, inkább
[táblázatként](./html-tables) írja meg a címkét. Lásd még: [Rekordok](./records) és
[Hol érintik az élek a csúcsot](./ports).

## Amikor a rajz megnő

Ez egy nagyobb gráf, klaszterekkel, egységes megjelenéssel és a részek közötti élekkel:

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

Ezek segítenek, ha a rajz zsúfolttá válik:

- **Hely.** A `nodesep` a csúcsok, a `ranksep` a rangok közötti hely. Lásd:
  [Távolságok](./spacing).
- **Egyenes fővonalak.** A nagy `weight` értékű él rövid és egyenes marad. Lásd:
  [Élek hossza és súlya](./edge-length#weight).
- **Kevesebb vonal.** A `concentrate=true` egyesíti az egymás mellett futó éleket. Lásd:
  [Párhuzamos és közös élek](./parallel-edges#concentrate).
- **Legnagyobb méret.** A `size="6,4"` beállítással a nagyobb rajz addig kicsinyedik, amíg el
  nem fér 6 × 4 hüvelyken, a szöveggel együtt. Lásd: [A rajz mérete](./drawing-size#size).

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

Keveset változtasson egyszerre, és minden alkalommal nézze meg a rajzot. A dot kevés szabállyal
működik a legjobban, és egyetlen további él mindent elmozdíthat. Négy lépésben dolgozik, ami
segít átlátni, mire képes egy attribútum:

1. Minden csúcsnak rangot ad. Itt a `rank`, a `minlen` és a `constraint` számít.
2. Úgy rendezi sorba az egyes rangok csúcsait, hogy kevés él keresztezze egymást.
3. Meghatározza a helyeket, és rövidre veszi az éleket. Itt a `weight` és a `nodesep` számít.
4. Megrajzolja az éleket a csúcsok körül. A `splines` mondja meg, hogyan.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
részletesen elmagyarázza ezeket a lépéseket.

## Hogyan tovább

- Hálózatokhoz, vagy bármihez, aminek nincs iránya, folytassa a
  [neato-útmutatóval](./tutorial-neato).
- Kulcsszó kereséséhez lásd: [Kulcsszavak A-tól Z-ig](./a-z).
- Ha a saját webhelyén akar rajzokat megjeleníteni, lásd: [Bővítmény választása](./plugins). Ha
  a saját kódjában akarja elkészíteni őket, lásd: [Első lépések](/hu/guide/getting-started).

*Ez az útmutató a
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) alapján készült, amelynek
szerzői Emden R. Gansner, Eleftherios Koutsofios és Stephen North; a Graphviz dokumentációjának
része, licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
