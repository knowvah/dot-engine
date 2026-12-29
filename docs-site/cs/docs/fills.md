---
description: Vyplňte uzel, cluster nebo pozadí
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výplně a přechody

Tvar je vyplněný jen tehdy, když o to požádáte pomocí `style=filled`. To je obvyklý důvod, proč
se `fillcolor` neukáže.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Barva](./colors) uvnitř tvaru, nebo seznam barev pro [přechod](#gradient), [pruhy](#striped)
nebo [výseče](#wedged). Na hraně je to barva šipky.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled a unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` vybarví vnitřek barvou `fillcolor`. Pokud žádná není, vezme `color`, a pokud není ani
`color`, světle šedou.

`unfilled` je výchozí hodnota. Nedokáže vzít zpět `filled` v témže seznamu.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Pozadí celé kresby, nebo clusteru. Nepotřebuje žádný `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

U clusteru se `style=filled` platí místo toho `fillcolor`.

## Přechody {#gradient}

<KeywordFacts ids="color:gradient" />

Dvě barvy s `:` mezi nimi. Jedna přechází v druhou zleva doprava. Třetí barva se ignoruje
s varováním.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Otáčí přechod, ve stupních proti směru hodinových ručiček. S `90` jde zdola nahoru, s `270`
shora dolů.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Přechod od středu ven. Tvar vyplní sám, takže `filled` nepotřebujete. Na grafu je pro
`bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Různě velké části {#weighted}

<KeywordFacts ids="color:weighted" />

Číslo za barvou, se `;`, říká, jak velká je její část, od 0 do 1. O zbytek se dělí barvy bez
čísla.

V přechodu to dá dvě části s ostrou hranicí. Na hraně to rozřeže čáru na kusy jdoucí za sebou:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Jeden pruh pro každou barvu. Jen pro clustery a pro uzly, které jsou obdélníky. Jiné tvary se
nevyplní a objeví se varování.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Koláčový graf. Jen pro uzly, které jsou kruhy nebo elipsy.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/colorList/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
