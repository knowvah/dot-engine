---
description: Gør knuder større, mindre eller lige store
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Knudernes størrelse

En knude er så stor, som dens tekst kræver, men ikke mindre end `width` og `height`. Vil du
give alle knuder den samme størrelse, så sæt disse så store, at hver tekst kan være der.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Størrelser er i **tommer**, og en tomme er 72 punkter. Det gælder knuderne; nogle
indstillinger for clustere bruger punkter.

## width og height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Det mindste, knuden fylder. Den vokser stadig, når dens tekst kræver mere. Vil du have en
lille knude, så gør også teksten lille, eller udelad den med `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

En cirkel, et kvadrat og andre regulære former bruger den største af de to til begge.

På en cluster har de kun betydning for en uden noget i, i fdp. Dér er de i punkter.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Med `true` har knuden nøjagtigt den størrelse, du angiver, også selv om teksten ikke kan
være der. Så stikker den ud, med en advarsel.

Med `fixedsize=shape` har omridset også nøjagtigt den størrelse, men layoutet afsætter
plads til teksten. Brug den til
små symboler med lange navne. Der er ingen advarsel.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Pladsen mellem teksten og omridset. Ét tal gælder alle sider. Med to, som i `"0.5,0.1"`,
er det første for venstre og højre side, og det andet for top og bund.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

En mindre margen ses kun, hvis `width` og `height` tillader det, og derfor angiver `c`
`width=0`.

Den betyder noget andet, i andre enheder, andre steder:

- **På en cluster:** pladsen mellem dens knuder og dens ramme, i punkter. Kun dot og fdp
  bruger den, og kun det første tal gælder.
- **På grafen:** tom plads omkring tegningen, i tommer.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/fixedsize/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
