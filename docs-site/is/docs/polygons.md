---
description: Teiknaðu marghyrning sem hefur ekkert nafn
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Þínir eigin marghyrningar

Ef ekkert [formanna sem hafa nafn](./shapes) dugar skaltu stilla `shape=polygon` og segja hve
margar hliðar þú vilt. Þú getur líka látið formið hallast, mjókka annan endann eða snúið
því.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Þrjár þessara stillinga, `sides`, `skew` og `distortion`, virka **aðeins** með
`shape=polygon`. Hinar virka með flestum formum.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Fjöldi hliða. Með `0`, `1` eða `2` færðu sporbaug.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Lætur marghyrninginn hallast: til hægri með jákvæðri tölu, til vinstri með neikvæðri.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Gerir annan endann breiðari en hinn: efri endann með jákvæðri tölu, neðri endann með
neikvæðri.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Snýr hnút, í gráðum, rangsælis. Textinn helst láréttur. Það gerir ekkert fyrir `star`,
`cylinder`, `plaintext` og færslur (record), né fyrir hring eða sporbaug.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Á **grafinu** gerir sama nafnið annað: `orientation=landscape` snýr allri teikningunni um
90 gráður. Hvaða gildi sem byrjar á `l` gerir það.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Gerir allar hliðar jafnlangar. Hnúturinn verður jafnhár og hann er breiður.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Með `regular=true` er rétthyrningur ferningur og sporbaugur hringur.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Fjöldi útlína. `0` tekur útlínuna burt.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Klasi getur haft eina útlínu eða enga; hærri tala teiknar samt eina. Færslur (record) hafa
alltaf eina.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
