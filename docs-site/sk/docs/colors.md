---
description: Pomenujte farbu
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farby

Každú farbu možno zapísať rovnakými spôsobmi: názvom, ako červenú, zelenú a modrú, alebo
ako odtieň, sýtosť a jas.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Na zafarbenie | Použite |
|---|---|
| Čiar a šípok | [`color`](#color) |
| Vnútra uzla alebo klastra | [`fillcolor`](./fills#fillcolor) |
| Pozadia | [`bgcolor`](./fills#bgcolor) |
| Textu | [`fontcolor`](./fonts#fontcolor) |

Pre farbu, ktorú nepozná, dot-engine použije čiernu a vypíše varovanie.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Farba čiar: obrys uzla alebo klastra a čiara a šípka hrany. Ak nie je zadaný `fillcolor`,
prevezme ju aj vyplnený tvar.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Hrana môže mať [viac farieb](./parallel-edges#parallel). Pri uzle alebo klastri sa ráta
len prvá zo zoznamu.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Obrys klastra, ak má mať inú farbu ako `color`. Existuje preto, že `color` pri
`style=filled` klaster aj vypĺňa.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Červená, zelená, modrá {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Ako v CSS: `#` a po dve číslice pre červenú, zelenú a modrú, od `00` po `ff`. Funguje aj
krátka forma `#f80`. Ďalšie dve číslice sú krytie: `80` je polopriehľadná. Na pozadí
celého grafu sa krytie stratí.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Použite úvodzovky, pretože `#` nie je v názve bez nich dovolený.

## Odtieň, sýtosť, jas {#hsv}

<KeywordFacts ids="color:hsv" />

Tri čísla od 0 do 1, s medzerami alebo čiarkami medzi nimi. Hodí sa to, keď farby vyberá
program: zmeňte len prvé číslo a prejdete dúhou.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Vôbec žiadna farba: vidíte to, čo je za ňou. `none` znamená to isté.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graf má biele pozadie. Ak ho chcete dať na stránku inej farby, použite
`bgcolor=transparent`.

## Názvy {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Existujú dva zoznamy názvov. Ak nepožiadate o iný, dostanete názvy z **X11**; obsahuje
odtiene s číslami, ako `gray50` a `blue3`. **SVG** má názvy z CSS. Malé a veľké písmená sú
rovnocenné, ale medzery nie sú dovolené.

Ak chcete zoznam vybrať, napíšte pred názov `/svg/` alebo `/x11/`. Päť názvov je v oboch,
ale s inou farbou: `gray`, `grey`, `green`, `maroon` a `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Bez uvedenia zoznamu sa týchto päť zapíše do SVG názvom, takže prehliadač ukáže farbu
z CSS. Aj v Graphvize je to tak.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/color/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
