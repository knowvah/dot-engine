---
description: Få tegningen til å passe på en plass
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tegningens størrelse

Tegningen er så stor som layouten trenger. På en nettside er det ofte enklest å la det være slik
og sette størrelsen på SVG-en i CSS: en SVG kan skaleres.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Den største bredden og høyden, i tommer. En tegning som er større, gjøres mindre som en helhet,
med teksten sin. Ett tall gjelder for begge.

En mindre tegning blir som den er, med mindre det står `!` på slutten. Da vokser den til en av
de to er nådd:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Høyden delt på bredden. Et tall flytter nodene fra hverandre til tegningen har den formen.
Nodene selv vokser ikke.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Det finnes også noen ord, som trenger en [`size`](#size):

- **`fill`** flytter nodene fra hverandre til tegningen har formen til `size`.
- **`expand`** gjør dette bare hvis tegningen er mindre enn `size`, og fyller den. I dot gjør
  dot-engine det ikke ennå; Graphviz gjør det.
- **`compress`** og **`auto`** er for tegninger større enn `size`, og endrer sjelden noe.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Viser bare en del av tegningen. Verdien er `"width,height,zoom,centre"`. Bredde og høyde er de
til resultatet, i punkter. Sentrum er navnet på en node i enkle anførselstegn, eller to tall.
Uten de to siste er det ingen zoom, og sentrum er tegningens.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi og resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

To navn på én ting: hvor mange piksler en tomme har. Med `144` er SVG-en dobbelt så stor. Hvis
du setter begge, gjelder `dpi`.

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

Runder bredden og høyden til hver node opp til et multiplum av dette tallet, i tommer. Noder med
etiketter av omtrent samme lengde får da samme størrelse.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/ratio/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
