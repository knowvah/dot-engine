---
description: Hindre at noder dekker hverandre
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fjerne overlapp

neato, circo og twopi bryr seg ikke om at noder dekker hverandre. Store etiketter er den
vanlige årsaken. `overlap=false` flytter nodene fra hverandre.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** lar nodene bli der de er.
- **`false`** eller **`prism`** flytter dem fra hverandre og beholder formen på tegningen. Det
  beste valget for de fleste grafer.
- **`scale`** gjør alle avstander større til ingenting overlapper. **`scalexy`** gjør det for
  bredde og høyde hver for seg.
- **`compress`** gjør tegningen så liten den kan bli uten overlapp.
- **`vpsc`** og **`ortho`** flytter noder så lite som nødvendig, sidelengs eller opp og ned.
- **`voronoi`** gir hver node et eget område. Rask, men den mister formen.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot har ikke bruk for den og ignorerer den. Et ukjent ord gir en advarsel og regnes som
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Hvor mye plass det skal være rundt hver node når overlappene fjernes. Skriv en `+` og et
antall punkter. To tall, som i `"+20,5"`, er for sidene og for over og under.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Uten `+` sier tallet hvor mye nodene gjøres større: `0.5` legger til halve størrelsen deres.
Med `overlap=false` gjør et tall uten `+` ingenting.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Plassen mellom en node og kantene som går rundt den, skrevet som `sep`. Hold den mindre enn
`sep`, ellers finner kantene ingen vei gjennom. Den krever [`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Ganger opp avstandene, før overlapp fjernes. Nodene beholder størrelsen sin. To tall, som i
`"2,1"`, er for bredde og høyde.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

For `prism`, som først skalerer tegningen og så fjerner overlappene. Et tall over null er
selve skaleringen. Et tall under null ganges med den gjennomsnittlige størrelsen på en node.
Med `0` skaleres ingenting, noe som gir et tettere resultat.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Etter `prism` gjøres tegningen så liten den kan bli. `false` utelater det.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

For `voronoi`: hvor mye området rundt tegningen vokser i hvert steg. `0.05` er fem prosent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/overlap/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
