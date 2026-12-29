---
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
description: Teiknaðu línur strikaðar, þykkar eða alls ekki
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Línur og horn

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Hvernig línurnar og innra svæðið líta út. Fyrir fleiri en einn stíl skaltu skrifa lista með
kommum og gæsalöppum.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Nýr listi kemur í stað þess gamla. Eftir `node [style=filled]` er `a [style=bold]` feitt, en
  ekki fyllt.
- Á grafinu gildir stíll fyrir klasa þess, ekki fyrir hnúta og leggi.
- Fyrir orð sem það þekkir ekki kemur viðvörun.

Orðin sem fylla lögun eru á síðunni [Fyllingar og litstiglar](./fills#filled).

## solid, dashed og dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` er sjálfgildið. Þú þarft það aðeins til að afturkalla annan stíl.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Það sama og `penwidth=2`. Það breytir ekki textanum; um það, sjá
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Þykkt línanna, í punktum. Með `0` teiknar vafri enga línu. Það hefur forgang fram yfir `bold`
og `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis og invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Ekki teiknað, en plássið helst autt. Ósýnilegur leggur telur enn með fyrir [þrepin](./ranks),
svo þú getur notað slíkan til að setja hnút fyrir neðan annan.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Á legg skaltu skrifa `invis`: með `invisible` helst örvaroddurinn, líka í Graphviz. Á klasa
hverfur aðeins ramminn; hnútar hans verða eftir.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Rúnnuð horn, fyrir hnúta með horn og fyrir klasa.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Fyrir leggi með horn skaltu nota [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Stutt strik þvert yfir hvert horn. Aðeins fyrir hnúta.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Leggur sem mjókkar frá byrjun til enda. `penwidth` er breiddin í byrjuninni.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Með `dir=back` er þykki endinn við hausinn. Með `dir=both` eða `none` er hann þykkur í miðjunni.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Gamla leiðin til að skrifa [`penwidth`](#penwidth), sem hluta af stílnum. Það þarf gæsalappir.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
