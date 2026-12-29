---
description: Sæt knuder på samme niveau
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Range

dot sætter hver knude på et niveau, der kaldes en rang. En kant fører fra sin rang til en
lavere. Med disse attributter kan du ændre, hvor en knude havner.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Skriv den i en [undergraf](./attributes#syntax-subgraph) med de knuder, den gælder for;
`{ … }` er nok. På en knude gør den ingenting.

- **`same`**: disse knuder er på samme rang.
- **`min`**, **`max`**: på den første rang eller på den sidste.
- **`source`**, **`sink`**: det samme, men på en rang, som ingen anden knude er på.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Hvis to af knuderne er i forskellige clustere, så sæt også [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Med `false` tegnes kanten, men den er ikke med til at bestemme rangene. Uden det ville `c`
stå under `b` her:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Som standard finder dot rangene i hvert cluster for sig. En `rank=same` med knuder fra to
clustere trækker så en knude ud af dens cluster. Med `newrank=true` finder det rangene for
hele grafen på én gang, og knuderne bliver inde.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Hvor en knude, der har et valg, skal sættes. Med `min` havner en knude, som ingen kant fører
til, på den første rang. Med `max` havner en knude, som ingen kant starter fra, på den sidste.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/rankType/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
