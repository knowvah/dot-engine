---
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
description: Teiknaðu marga leggi milli tveggja hnúta, eða sameinaðu þá
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Samsíða og sameiginlegir leggir

Skrifaðu legg tvisvar og leggirnir eru tveir. Til að hafa aðeins einn skaltu nota
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Nafn leggs. Ef þú skrifar legg aftur með sama `key` er það sami leggurinn, og þú breytir honum.
Án `key` væri hann annar leggur.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Það verður að vera á leggnum sjálfum; í `edge [key=x]` gerir það ekkert. Í `strict` grafi getur
það ekki búið til annan legg.

## Margar línur fyrir einn legg {#parallel}

<KeywordFacts ids="color:parallel" />

Listi af litum, með `:` á milli, teiknar eina línu fyrir hvern, hlið við hlið. Örin fær fyrsta
litinn.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` skilur eftir bil, sem gefur tvöfalda línu.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Sameinar leggi sem liggja sömu leið um stund. Í dot deila þeir þeim hluta.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Í öllum vélum verða tveir leggir milli sömu hnúta að einum, og hann heldur lit þess fyrsta. Í
dot verða `a -> b` og `b -> a` að einni línu með tveimur örvum. Þar haldast leggir með ólík
merki aðskildir.

## samehead og sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Leggir með sama `samehead` mætast í einum punkti þar sem þeir enda, og þeir sem hafa sama
`sametail` byrja í einum punkti. Gildið er hvaða orð sem þú vilt.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Það kemur í stað [tengis](./ports) á þeim enda.
