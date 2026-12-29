---
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
description: Teiknaðu leggi sveigða, beina eða með réttum hornum
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Leggjaleiðing

Ein eigind grafsins ákveður hvernig allir leggirnir liggja.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Gildi | Leggir |
|---|---|
| `true`, `spline` | Sveigðir ferlar sem fara í kringum hnútana |
| `polyline` | Beinir bútar sem fara í kringum hnútana |
| `ortho` | Bútar sem fara aðeins upp, niður, til vinstri og hægri |
| `line`, `false` | Ein bein lína, líka í gegnum hnúta |
| `curved` | Einn sveigður ferill, líka í gegnum hnúta |
| `none`, `""` | Engir leggir eru teiknaðir |

dot byrjar með `true`, hinar vélarnar með `line`. Þetta er það sem teikning frá neato græðir á
`true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Gott að vita:

- **`ortho`** hunsar [tengi](./ports), og gerir ekkert pláss fyrir merki: notaðu
  [`xlabel`](./label-position#xlabel) í stað `label`.
- Nema í dot þurfa ferlar í kringum hnúta að hnútarnir skarist ekki.
- **`compound`** er fyrir fdp: leggir sem fara líka í kringum klasa. Í twopi getur rás verið
  teiknuð með sveigðum ferlum þar sem Graphviz teiknar beinar línur.
- Fyrir gildi sem það þekkir ekki kemur viðvörun, og ekkert breytist.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rúnnar horn leggs, í punktum. Það virkar aðeins með `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) á legg gerir það sama, með radíusinn 12, en skrifar
líka viðvörun.
