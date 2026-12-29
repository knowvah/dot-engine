---
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
description: Settu hnúta á sama stig
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Þrep

dot setur alla hnúta á stig sem kallast þrep. Leggur liggur frá sínu þrepi til neðra þreps. Með
þessum eigindum getur þú breytt því hvar hnútur lendir.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Skrifaðu eigindina í [hlutnet](./attributes#syntax-subgraph) með hnútunum sem hún á við;
`{ … }` nægir. Á hnút gerir hún ekkert.

- **`same`**: þessir hnútar eru á einu þrepi.
- **`min`**, **`max`**: á fyrsta þrepinu, eða á því síðasta.
- **`source`**, **`sink`**: það sama, en á þrepi sem enginn annar hnútur er á.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Ef tveir hnútanna eru í ólíkum klösum skaltu líka stilla [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Með `false` er leggurinn teiknaður en ræður engu um þrepin. Án þess væri `c` fyrir neðan `b`
hér:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Sjálfgefið finnur dot þrep hvers klasa út af fyrir sig. `rank=same` með hnútum úr tveimur
klösum togar þá hnút út úr klasanum sínum. Með `newrank=true` finnur það þrepin fyrir allt grafið
í einu, og hnútarnir haldast inni.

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

Hvar á að setja hnút sem um fleiri en einn stað er að velja fyrir. Með `min` fer hnútur, sem
enginn leggur liggur til, á fyrsta þrepið. Með `max` fer hnútur, sem enginn leggur byrjar í, á
það síðasta.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/rankType/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
