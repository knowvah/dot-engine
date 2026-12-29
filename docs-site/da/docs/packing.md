---
description: Arranger delene af en graf, der ikke er sammenhængende
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Placere adskilte dele

En graf kan have dele, som ingen kant forbinder. dot sætter dem side om side. De andre motorer
beregner layoutet for hver del for sig og skubber dem derefter sammen.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Med `true` pakker dot også delene sammen. Et tal er pladsen omkring hver del, i punkter, og
slår også sammenpakningen til.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hvordan delene sættes sammen. I dot slår den også sammenpakningen til.

- **`node`** passer delenes former ind i hinanden.
- **`clust`** holder desuden clustere hele.
- **`graph`** behandler hver del som et rektangel.
- **`array`** sætter delene i en tabel.

Skriv `"node"` og `"graph"` i anførselstegn, fordi disse to er nøgleord.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Efter `array_` kan du skrive bogstaver og derefter et tal:

| Tegn | Betydning |
|---|---|
| et tal | Så mange kolonner, eller rækker med `c` |
| `c` | Fyld tabellen kolonne for kolonne |
| `t`, `b` | Flugt øverst eller nederst i en række |
| `l`, `r` | Flugt til venstre eller højre i en kolonne |
| `u` | Brug rækkefølgen fra `sortv` |
| `i` | Behold rækkefølgen fra inputtet |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Pladsen i tabellen, for `packmode=array_u`. Mindre tal kommer først. I osage skriver du den på
knuderne og clusterne.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/packMode/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
