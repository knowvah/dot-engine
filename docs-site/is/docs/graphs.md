---
description: Skrifaðu graf og lærðu hvað er í DOT-skrá
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gröf, hnútar og leggir

DOT-skrá lýsir einu grafi. Þú nefnir hnútana og segir hverjir eru tengdir. Uppsetningarvélin
ákveður hvar allt lendir.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Þú þarft ekki að kynna hnút áður en þú notar hann: hann er til um leið og þú nefnir hann.
Línuskil og bil hafa enga merkingu og það hefur semíkomma í lok yrðingar ekki heldur.

## Stefnt eða óstefnt {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Hver skrá byrjar á öðru af tveimur orðum. Í `digraph` hafa leggir stefnu, eru skrifaðir
`->` og fá örvarodd. Í `graph` hafa þeir enga og eru skrifaðir `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Þetta tvennt blandast ekki: `->` í `graph` er villa og það er `--` í `digraph` líka.

Þú getur gefið grafinu nafn, eins og í `digraph family { … }`. Nafnið sést ekki í
teikningunni. Þessi orð mega vera með hástöfum eða ekki. Nöfn hnúta mega það ekki: `a` og
`A` eru tveir hnútar.

## Hnútar {#syntax-node}

<KeywordFacts ids="syntax:node" />

Stakt nafn er hnútur. Nafnið er líka texti hans, nema þú gefir honum
[merki](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Þó að hnútur sé nefndur aftur verður ekki til annar. Þetta er sami hnúturinn og þú getur
bætt við hann.

`node`, `edge`, `graph`, `digraph`, `subgraph` og `strict` hafa sína eigin merkingu. Til að
nota eitt þeirra sem nafn skaltu [setja það í gæsalappir](./names#syntax-quoted-string).

## Nokkrir hnútar í einu {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Með kommum á milli þeirra fara eigindirnar sem á eftir koma á alla hnútana. Skjölun
Graphviz nefnir þetta ekki.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Leggir {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Leggur tengir tvo hnúta. Sé hann skrifaður tvisvar er hann teiknaður tvisvar; `strict`
kemur í veg fyrir það. Leggur getur líka byrjað og endað á sama hnút.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Keðjur {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Röð hnúta með virkja á milli hverra tveggja býr til alla leggina í einni yrðingu. Eigindir
í lokin fara á alla leggi í keðjunni.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Hópar {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Slaufusvigar standa fyrir alla hnúta sem í þeim eru. Leggur frá hópi til hóps tengir hvern
hnút í öðrum við hvern hnút í hinum.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Leyfir einn legg milli tveggja hnúta, í hvora átt. Þegar þú skrifar legginn aftur fara
eigindir hans á legginn sem fyrir er. Það hjálpar þegar forrit skrifar skrána og getur
endurtekið sig.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Tómt graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graf með engu í er leyfilegt. Teikningin er líka tóm. Skrifaðu nafn á milli slaufusviganna
til að byrja.

```dot sample
graph {
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/lang.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
