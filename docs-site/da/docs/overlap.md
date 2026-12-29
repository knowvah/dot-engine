---
description: Forhindr knuder i at dække hinanden
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fjerne overlap

neato, circo og twopi har ikke noget imod, at knuder dækker hinanden. Store etiketter er den
sædvanlige årsag. `overlap=false` flytter knuderne fra hinanden.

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

- **`true`** lader knuderne blive, hvor de er.
- **`false`** eller **`prism`** flytter dem fra hinanden og bevarer tegningens form. Det
  bedste valg til de fleste grafer.
- **`scale`** gør alle afstande større, indtil intet overlapper. **`scalexy`** gør det for
  bredde og højde hver for sig.
- **`compress`** gør tegningen så lille, som den kan være uden overlap.
- **`vpsc`** og **`ortho`** flytter knuderne så lidt som nødvendigt, sidelæns eller op og ned.
- **`voronoi`** giver hver knude sit eget område. Hurtig, men den mister formen.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot har ikke brug for den og ignorerer den. Et ukendt ord giver en advarsel og tæller som
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Hvor meget plads der skal være omkring hver knude, når overlap fjernes. Skriv et `+` og et
antal punkter. To tal, som i `"+20,5"`, gælder for siderne og for over og under.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Uden `+` siger tallet, hvor meget knuderne gøres større: `0.5` lægger halvdelen af deres
størrelse til. Med `overlap=false` gør et tal uden `+` ingenting.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Pladsen mellem en knude og de kanter, der går uden om den, skrevet ligesom `sep`. Hold den
mindre end `sep`, ellers finder kanterne ingen vej igennem. Den kræver
[`splines`](./routing#splines).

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

Ganger afstandene, før overlap fjernes. Knuderne beholder deres størrelse. To tal, som i
`"2,1"`, gælder for bredde og højde.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Til `prism`, som først skalerer tegningen og derefter fjerner overlappene. Et tal over nul
er selve skaleringen. Et tal under nul ganges med den gennemsnitlige størrelse af en knude.
Med `0` skaleres intet, hvilket giver et tættere resultat.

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

Efter `prism` gøres tegningen så lille, som den kan være. `false` udelader det.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

For `voronoi`: hvor meget området omkring tegningen vokser i hvert skridt. `0.05` er fem
procent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/overlap/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
