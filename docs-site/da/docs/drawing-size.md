---
description: Få tegningen til at passe på en plads
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tegningens størrelse

Tegningen er så stor, som layoutet har brug for. På en webside er det ofte nemmest at lade den
være sådan og indstille størrelsen på SVG’en i CSS: en SVG kan skaleres.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Den største bredde og højde, i tommer. En tegning, der er større, gøres mindre som helhed,
med dens tekst. Ét tal gælder for begge.

En mindre tegning forbliver, som den er, medmindre der er et `!` til sidst. Så vokser den,
indtil en af de to er nået:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Højden divideret med bredden. Et tal flytter knuderne fra hinanden, indtil tegningen har den
form. Knuderne selv vokser ikke.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Der er også nogle ord, som kræver en [`size`](#size):

- **`fill`** flytter knuderne fra hinanden, indtil tegningen har samme form som `size`.
- **`expand`** gør kun dette, hvis tegningen er mindre end `size`, og udfylder den. I dot gør
  dot-engine det ikke endnu; det gør Graphviz.
- **`compress`** og **`auto`** er til tegninger, der er større end `size`, og ændrer sjældent
  noget.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Viser kun en del af tegningen. Værdien er `"width,height,zoom,centre"`. Bredde og højde er
resultatets, i punkter. Centrum er navnet på en knude i enkelte anførselstegn, eller to tal.
Uden de sidste to er der ingen zoom, og centrum er tegningens.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi og resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

To navne for én ting: hvor mange pixel der går på en tomme. Med `144` er SVG’en dobbelt så
stor. Hvis du sætter begge, gælder `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Runder hver knudes bredde og højde op til et multiplum af dette tal, i tommer. Knuder med
etiketter af omtrent samme længde får så samme størrelse.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/ratio/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
