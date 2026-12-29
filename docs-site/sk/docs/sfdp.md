---
description: Kreslite tisíce uzlov
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: veľké grafy

sfdp pracuje ako fdp, ale najprv nakreslí jednoduchší graf a potom doplní zvyšok. Vďaka
tomu je rýchly. Rámčeky klastrov vynecháva.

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

Pre veľké grafy používajte malé uzly, ako je [`point`](./shapes#point), a žiadne popisky.
Malé rozdiely v číslach môžu kresbu otočiť alebo zrkadlovo prevrátiť, takže môže vyzerať
inak ako kresba z Graphvizu.

[`K`](./fdp#k), dĺžka hrán, funguje aj tu.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Ako silno sa navzájom odtláčajú uzly, ktoré sú ďaleko od seba. Väčšie číslo robí kresbu
menej širokou.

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

Na konci ešte raz posunie uzly, aby boli rozložené rovnomernejšie. Hodnoty sú rôzne
spôsoby, ako to urobiť; vyskúšajte, ktorý vyzerá najlepšie.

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

Uzly, ktoré visia na jednom strede, rozloží okolo neho do rovnomerného kruhu.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Otočí hotovú kresbu, v stupňoch proti smeru hodinových ručičiek. Text zostáva vzpriamený.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Ako presne sčítava sily medzi uzlami, ktoré sú ďaleko od seba. `fast` je rýchlejšie a
menej presné, `none` ráta každú dvojicu a je pomalé.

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

Koľko jednoduchších grafov najviac nakreslí najprv. Ak je ich málo, je to pomalšie.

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

Pre popisky hrán, ktoré kreslíte ako uzly. Uzol sa považuje za popisok, ak jeho názov
začína na `|edgelabel|`. S `3` alebo `4` ide do stredu medzi dvoma uzlami, medzi ktorými
stojí. `1` a `2` ho tam len priťahujú a často neurobia nič.

Nepoužívajte `1` ani `3` spolu s `overlap=prism`: dot-engine sa vtedy zastaví
s chybou a Graphviz spadne.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Viac informácií

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
