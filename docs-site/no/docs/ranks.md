---
description: Sett noder på samme nivå
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranger

dot setter hver node på et nivå, kalt en rang. En kant går fra sin rang til en lavere. Med
disse attributtene kan du endre hvor en node havner.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Skriv det i en [delgraf](./attributes#syntax-subgraph) med nodene det gjelder for; `{ … }` er
nok. På en node gjør det ingenting.

- **`same`**: disse nodene er på én rang.
- **`min`**, **`max`**: på den første rangen, eller på den siste.
- **`source`**, **`sink`**: det samme, men på en rang som ingen annen node er på.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Hvis to av nodene er i forskjellige klynger, sett [`newrank`](#newrank) også.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Med `false` tegnes kanten, men den er ikke med på å bestemme rangene. Uten det ville `c` ligge
under `b` her:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Som standard finner dot rangene i hver klynge for seg. En `rank=same` med noder fra to klynger
trekker da en node ut av klyngen sin. Med `newrank=true` finner den rangene for hele grafen på
en gang, og nodene blir inne.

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

Hvor en node som har et valg, skal settes. Med `min` går en node som ingen kant fører til, til
den første rangen. Med `max` går en node som ingen kant starter fra, til den siste.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/rankType/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
