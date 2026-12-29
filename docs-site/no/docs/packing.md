---
description: Ordne delene av en graf som ikke er sammenhengende
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Plassere atskilte deler

En graf kan ha deler som ingen kant forbinder. dot setter dem side om side. De andre motorene
beregner layouten for hver del for seg og skyver dem så sammen.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Med `true` pakker dot delene sammen også. Et tall er plassen rundt hver del, i punkter, og slår
også på sammenpakking.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hvordan delene settes sammen. I dot slår den også på sammenpakking.

- **`node`** passer formene til delene inn i hverandre.
- **`clust`** holder også klynger hele.
- **`graph`** behandler hver del som et rektangel.
- **`array`** setter delene i en tabell.

Skriv `"node"` og `"graph"` i anførselstegn, fordi disse to er nøkkelord.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Etter `array_` kan du skrive bokstaver og deretter et tall:

| Tegn | Betydning |
|---|---|
| et tall | Så mange kolonner, eller rader med `c` |
| `c` | Fyll tabellen kolonne for kolonne |
| `t`, `b` | Still opp øverst eller nederst i en rad |
| `l`, `r` | Still opp til venstre eller høyre i en kolonne |
| `u` | Bruk rekkefølgen fra `sortv` |
| `i` | Behold rekkefølgen i inndataene |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Plassen i tabellen, for `packmode=array_u`. Mindre tall kommer først. I osage skriver du den på
noder og klynger.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/packMode/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
