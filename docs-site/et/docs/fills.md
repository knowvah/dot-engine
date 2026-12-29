---
description: Täitke sõlm, klaster või taust
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Täited ja värviüleminekud

Kuju täidetakse ainult siis, kui küsite seda atribuudiga `style=filled`. See on tavaline
põhjus, miks `fillcolor` pole näha.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Värv](./colors) kuju sees või värvide loend [värviülemineku](#gradient),
[triipude](#striped) või [sektorite](#wedged) jaoks. Serval on see noole värv.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled ja unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` värvib sisu värviga `fillcolor`. Kui seda pole, võtab ta `color` väärtuse, ja kui
ka `color` puudub, siis helehalli.

`unfilled` on vaikeväärtus. See ei saa samas loendis olevat `filled` tagasi võtta.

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

Kogu joonise või klastri taust. See ei vaja atribuuti `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Klastri puhul, millel on `style=filled`, loeb selle asemel `fillcolor`.

## Värviüleminekud {#gradient}

<KeywordFacts ids="color:gradient" />

Kaks värvi, mille vahel on `:`. Üks läheb üle teiseks, vasakult paremale. Kolmandat värvi
eiratakse, hoiatusega.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Pöörab värviüleminekut, kraadides vastupäeva. Väärtusega `90` läheb see alt üles,
väärtusega `270` ülalt alla.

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

Värviüleminek keskpunktist väljapoole. See täidab kuju ise, seega pole `filled` vaja.
Graafil on see `bgcolor` jaoks.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Eri suurusega osad {#weighted}

<KeywordFacts ids="color:weighted" />

Arv värvi järel, `;` abil, ütleb, kui suur on selle osa, 0-st 1-ni. Ülejäänu jagavad värvid,
millel pole arvu.

Värviüleminekus annab see kaks terava piiriga osa. Serval lõikab see joone tükkideks, üks
teise järel:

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

Üks triip iga värvi jaoks. Ainult klastritele ja ristkülikukujulistele sõlmedele. Teisi
kujusid ei täideta ja on hoiatus.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Sektordiagramm. Ainult ringi- või ellipsikujulistele sõlmedele.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/colorList/), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
