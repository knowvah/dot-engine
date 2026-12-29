---
description: Joonistage jooned kriipsjoonena, paksult või üldse mitte
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Jooned ja nurgad

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Kuidas jooned ja sisu välja näevad. Rohkem kui ühe stiili jaoks kirjutage komadega loend
jutumärkides.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Uus loend asendab vana. Pärast `node [style=filled]` on `a [style=bold]` paks, kuid mitte
  täidetud.
- Graafil kehtib stiil selle klastrite, mitte sõlmede ja servade kohta.
- Sõna puhul, mida ta ei tunne, on hoiatus.

Sõnad, mis kujundi täidavad, on lehel
[Täited ja värviüleminekud](./fills#filled).

## solid, dashed ja dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` on vaikeväärtus. Seda on vaja ainult teise stiili tühistamiseks.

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

Sama mis `penwidth=2`. See ei muuda teksti; selleks vaadake atribuuti
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Joonte paksus punktides. Väärtusega `0` brauser joont ei joonista. See on ülimuslik `bold`
ja `setlinewidth` suhtes.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis ja invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Ei joonistata, kuid selle koht jääb tühjaks. Nähtamatu serv loeb endiselt
[astmete](./ranks) puhul, nii et saate seda kasutada, et panna üks sõlm teisest allapoole.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Serval kirjutage `invis`: väärtusega `invisible` jääb nooleots alles, ka Graphvizis.
Klastril kaob ainult raam; selle sõlmed jäävad.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Ümarad nurgad, nurkadega sõlmede ja klastrite jaoks.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Nurkadega servade jaoks kasutage atribuuti [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Lühike joon üle iga nurga. Ainult sõlmede jaoks.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Serv, mis muutub algusest lõpuni peenemaks. `penwidth` on laius alguses.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Koos `dir=back` on jäme ots pea juures. Koos `dir=both` või `none` on see keskelt jäme.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Vana viis kirjutada [`penwidth`](#penwidth), stiili osana. See vajab jutumärke.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
