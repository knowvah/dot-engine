---
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
description: Haltu hnútum í þeirri röð sem þú skrifaðir þá
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Röð innan þreps

dot leitar að þeirri röð þar sem fæstir leggir skerast. Ef þær eru fleiri en ein skiptir máli
í hvaða röð þú skrifaðir hnútana. Nefndu þá því fyrst, í þeirri röð sem þú vilt:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Þú hefur kannski lesið að ósýnilegir leggir milli hnúta á sama þrepi raði þeim. Þeir snúa ekki
við röð sem dot hefur þegar fundið. Þannig er það líka í Graphviz frá útgáfu 16.1.1; áður
virkaði það.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Með `out` eiga leggirnir sem fara frá hnúti að liggja frá vinstri til hægri í þeirri röð sem þú
skrifaðir þá. Með `in` gildir það um leggina sem koma inn.

Oft virkar þetta ekki: það getur ekki snúið við röð sem dot hefur þegar fundið, líka í Graphviz
frá útgáfu 16.1.1. Nefndu heldur hnútana í þeirri röð sem þú vilt, eins og hér að ofan.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Á grafinu gildir það fyrir alla hnúta. Á hnúti gildir það fyrir þann eina. Það getur valdið því
að fleiri leggir skerist.

## group {#group}

<KeywordFacts ids="attribute:group" />

Leggjum milli hnúta í sama hópi er haldið beinum, og öðru haldið úr vegi þeirra. Gildið er
hvaða orð sem þú vilt.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Til að gera legg beinni án hóps skaltu nota [`weight`](./edge-length#weight).

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/ordering/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
