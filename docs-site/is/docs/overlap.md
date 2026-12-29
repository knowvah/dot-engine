---
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
description: Komdu í veg fyrir að hnútar hylji hver annan
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Að fjarlægja skörun

neato, circo og twopi setja það ekki fyrir sig þótt hnútar hylji hver annan. Stór merki eru
venjulega orsökin. `overlap=false` færir hnútana í sundur.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** skilur hnútana eftir þar sem þeir eru.
- **`false`** eða **`prism`** færir þá í sundur og heldur lögun teikningarinnar. Besti
  kosturinn fyrir flest gröf.
- **`scale`** stækkar allar fjarlægðir þar til ekkert skarast. **`scalexy`** gerir það fyrir
  breidd og hæð hvora í sínu lagi.
- **`compress`** gerir teikninguna eins litla og hún getur orðið án skarana.
- **`vpsc`** og **`ortho`** færa hnúta eins lítið og þarf, til hliðar eða upp og niður.
- **`voronoi`** gefur hverjum hnúti sitt eigið svæði. Hratt, en lögunin glatast.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot þarf ekki á þessu að halda og hunsar það. Óþekkt orð gefur viðvörun og telst vera `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Hve mikið pláss á að hafa í kringum hvern hnút þegar skaranirnar eru fjarlægðar. Skrifaðu `+`
og fjölda punkta. Tvær tölur, eins og í `"+20,5"`, eru fyrir hliðarnar og fyrir ofan og neðan.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Án `+` segir talan hve mikið hnútarnir eru stækkaðir: `0.5` bætir við helmingi af stærð þeirra.
Með `overlap=false` gerir tala án `+` ekkert.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Plássið milli hnúts og leggjanna sem fara í kringum hann, skrifað eins og `sep`. Hafðu það
minna en `sep`, annars finna leggirnir enga leið í gegn. Það þarf
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Margfaldar fjarlægðirnar, áður en skaranir eru fjarlægðar. Hnútarnir halda stærð sinni. Tvær
tölur, eins og í `"2,1"`, eru fyrir breidd og hæð.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Fyrir `prism`, sem fyrst skalar teikninguna og fjarlægir svo skörunina. Tala yfir núlli er
skalinn sjálfur. Tala undir núlli er margfölduð með meðalstærð hnúts. Með `0` er ekkert
skalað, sem gefur þéttari niðurstöðu.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Eftir `prism` er teikningin gerð eins lítil og hún getur orðið. `false` sleppir því.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Fyrir `voronoi`: hve mikið svæðið umhverfis teikninguna vex í hverju skrefi. `0.05` er fimm
prósent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/overlap/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
