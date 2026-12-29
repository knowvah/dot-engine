---
description: Kreslete tisíce uzlů
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: velké grafy

sfdp funguje jako fdp, ale nejprve nakreslí jednodušší graf a potom doplní zbytek. Díky tomu je
rychlý. Rámečky clusterů vynechává.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

U velkých grafů používejte malé uzly, například [`point`](./shapes#point), a žádné popisky.
Malé rozdíly v číslech mohou kresbu otočit nebo zrcadlově převrátit, takže může vypadat jinak
než z Graphvizu.

[`K`](./fdp#k), délka hran, funguje i zde.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Jak silně se odpuzují uzly, které jsou daleko od sebe. S větším číslem je kresba méně široká.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Na konci uzly ještě jednou posune, aby byly rozloženy rovnoměrněji. Hodnoty jsou různé způsoby,
jak to udělat; vyzkoušejte, který vypadá nejlépe.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Umístí uzly, které visí na jednom středu, do rovnoměrného kruhu kolem něj.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Otočí hotovou kresbu o zadaný počet stupňů proti směru hodinových ručiček. Text zůstává
vzpřímený.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Jak přesně sčítá síly mezi uzly, které jsou daleko od sebe. `fast` je rychlejší a méně přesné,
`none` počítá každou dvojici a je pomalé.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Kolik jednodušších grafů nejvýše nakreslí napřed. S malým počtem je pomalejší.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Pro popisky hran, které kreslíte jako uzly. Uzel platí za popisek, pokud jeho název začíná na
`|edgelabel|`. S `3` nebo `4` jde doprostřed mezi dva uzly, mezi kterými stojí. `1` a `2` ho
tam jen přitahují a často nedělají nic.

Nepoužívejte `1` ani `3` spolu s `overlap=prism`: dot-engine pak skončí
chybou a Graphviz spadne.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Více informací

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
