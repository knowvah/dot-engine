---
description: Umístěte uzly na stejnou úroveň
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranky

dot umisťuje každý uzel na úroveň zvanou rank. Hrana vede ze svého ranku do nižšího. Těmito
atributy můžete změnit, kam uzel přijde.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Napište ho do [podgrafu](./attributes#syntax-subgraph) s uzly, pro které platí; stačí
`{ … }`. Na uzlu nedělá nic.

- **`same`**: tyto uzly jsou na jednom ranku.
- **`min`**, **`max`**: na prvním ranku, nebo na posledním.
- **`source`**, **`sink`**: totéž, ale na ranku, na kterém není žádný jiný uzel.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Pokud jsou dva z uzlů v různých clusterech, nastavte také [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

S `false` se hrana nakreslí, ale o rancích nerozhoduje. Bez něj by zde `c` bylo pod `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Ve výchozím stavu dot hledá ranky každého clusteru zvlášť. `rank=same` s uzly ze dvou clusterů
pak vytáhne uzel z jeho clusteru. S `newrank=true` hledá ranky pro celý graf najednou a uzly
zůstanou uvnitř.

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

Kam umístit uzel, který má na výběr. S `min` jde uzel, do kterého nevede žádná hrana, na první
rank. S `max` jde uzel, ze kterého žádná hrana nevychází, na poslední.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/rankType/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
