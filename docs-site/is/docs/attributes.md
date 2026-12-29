---
description: Stilltu eigind á einum hlut, eða á öllu sem á eftir kemur
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Að stilla eigindi

Allt sem snýr að útliti grafs er eigind: nafn og gildi. Þú getur stillt hana á stökum hnút
eða legg, á öllum sem á eftir koma, eða á grafinu öllu.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Eigind sem Graphviz þekkir ekki er hunsuð, án viðvörunar. Ef ekkert gerist skaltu athuga
stafsetninguna. Nöfn eiginda gera greinarmun á há- og lágstöfum: `color` virkar, `Color`
ekki.

## Á einum hnút eða legg {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Settu eigindirnar í hornklofa á eftir hnútnum eða leggnum. Á milli þeirra fer komma,
semíkomma eða bara bil.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Þegar þú stillir sömu eigindina tvisvar gildir sú síðari.

## Nokkrir listar {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Einn listi á eftir öðrum gerir það sama og einn langur listi. Forritum sem skrifa DOT
þykir það auðveldara.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Á öllu sem á eftir kemur {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` stillir eigindir fyrir alla hnúta, `edge [ … ]` fyrir alla leggi og
`graph [ … ]` fyrir grafið og klasa þess.

Þær gilda **frá þeirri línu og áfram**. Hnútar og leggir sem þegar eru til breytast ekki.
Hér verður `a` til á undan línunni og helst eins og hann var.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Það sem þú stillir á einum hnút eða legg gengur fyrir því sem þú stillir fyrir alla.

## Á grafinu sjálfu {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Án hornklofa tilheyrir eigind grafinu, eða klasanum sem þú skrifar hana í.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Klasi tekur við þeim eigindum sem grafið hefur þegar klasinn byrjar. Því litar `color=red`
efst líka jaðra klasanna fyrir neðan.

## Aðeins í einum hluta {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Það sem þú stillir fyrir alla inni í `subgraph` nær ekki út fyrir lokaslaufusvigann.
Notaðu slíkt til að stílsetja suma hnútana. Það teiknar ekkert sjálft, nema það sé
[klasi](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Orðið `subgraph` og nafn eru valkvæð: `{ node [shape=box]; a; b }` gerir það sama. Hnútur
sem þegar er til heldur útliti sínu þegar þú nefnir hann aftur í hlutneti.

## Já eða nei {#type-bool}

<KeywordFacts ids="type:bool" />

Eigindir sem eru af eða á taka við `true` og `false`. `yes`, `no` og heilar tölur virka
líka, þar sem `0` er af. Allt annað, svo sem `on`, telst `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/lang.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
