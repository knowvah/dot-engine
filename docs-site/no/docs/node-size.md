---
description: Gjør noder større, mindre eller like store
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Størrelsen på noder

En node er så stor som teksten krever, men ikke mindre enn `width` og `height`. For å gi
alle noder den samme størrelsen setter du disse så store at hver tekst får plass.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Størrelser oppgis i **tommer**, og en tomme er 72 punkt. Det gjelder for nodene; noen
innstillinger for klynger bruker punkt.

## width og height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Det minste noden tar. Den vokser likevel når teksten krever mer. For å få en liten node,
gjør teksten liten også, eller utelat den med `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

En sirkel, et kvadrat og andre regulære former bruker den største av de to for begge.

På en klynge betyr de bare noe for en som ikke har noe i seg, i fdp. Der oppgis de i punkt.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Med `true` har noden nøyaktig den størrelsen du setter, selv om teksten ikke får plass. Da
stikker den utenfor, med en advarsel.

Med `fixedsize=shape` har omrisset også nøyaktig den størrelsen, men layouten setter av
plass til teksten. Bruk den for
små symboler med lange navn. Det kommer ingen advarsel.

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

Plassen mellom teksten og omrisset. Ett tall gjelder for alle sider. Med to, som i
`"0.5,0.1"`, gjelder det første for venstre og høyre, og det andre for oppe og nede.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

En mindre marg vises bare hvis `width` og `height` tillater det, og derfor setter `c`
`width=0`.

Den betyr noe annet, i andre enheter, andre steder:

- **På en klynge:** plassen mellom nodene og kantlinjen, i punkt. Bare dot og fdp bruker
  den, og bare det første tallet teller.
- **På grafen:** tom plass rundt tegningen, i tommer.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/fixedsize/), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
