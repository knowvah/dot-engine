---
description: De delen van een niet-samenhangende graaf rangschikken
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Losse delen plaatsen

Een graaf kan delen hebben die door geen kant verbonden zijn. dot zet ze naast elkaar. De
andere lay-out-engines berekenen de lay-out van elk deel afzonderlijk en schuiven ze daarna
tegen elkaar.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Met `true` voegt dot de delen ook samen. Een getal is de ruimte om elk deel, in punten, en
zet het samenvoegen eveneens aan.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hoe de delen worden samengevoegd. In dot zet het ook het samenvoegen aan.

- **`node`** past de vormen van de delen in elkaar.
- **`clust`** houdt ook clusters heel.
- **`graph`** behandelt elk deel als een rechthoek.
- **`array`** zet de delen in een tabel.

Schrijf `"node"` en `"graph"` tussen aanhalingstekens, omdat deze twee trefwoorden zijn.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Na `array_` kunt u letters en dan een getal schrijven:

| Teken | Betekenis |
|---|---|
| een getal | Zoveel kolommen, of rijen met `c` |
| `c` | Vul de tabel kolom voor kolom |
| `t`, `b` | Uitlijnen aan de boven- of onderkant van een rij |
| `l`, `r` | Uitlijnen aan de linker- of rechterkant van een kolom |
| `u` | Gebruik de volgorde van `sortv` |
| `i` | Behoud de volgorde van de invoer |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

De plaats in de tabel, voor `packmode=array_u`. Kleinere getallen komen eerst. Schrijf het
in osage op de knopen en clusters.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/packMode/), gepubliceerd onder
de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
