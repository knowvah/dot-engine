---
description: Ordna delarna i en graf som inte är sammanhängande
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Placera separata delar

En graf kan ha delar som ingen kant förbinder. dot ställer dem bredvid varandra. De andra
motorerna beräknar layouten för varje del för sig och skjuter sedan ihop dem.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Med `true` packar även dot ihop delarna. Ett tal är platsen runt varje del, i punkter, och
slår också på packningen.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hur delarna sätts ihop. I dot slår det också på packningen.

- **`node`** passar in delarnas former i varandra.
- **`clust`** håller dessutom kluster hela.
- **`graph`** behandlar varje del som en rektangel.
- **`array`** placerar delarna i en tabell.

Skriv `"node"` och `"graph"` inom citattecken, eftersom de två är nyckelord.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Efter `array_` kan du skriva bokstäver och sedan ett tal:

| Tecken | Betydelse |
|---|---|
| ett tal | Så många kolumner, eller rader med `c` |
| `c` | Fyll tabellen kolumn för kolumn |
| `t`, `b` | Rikta upp överst eller nederst i en rad |
| `l`, `r` | Rikta upp till vänster eller till höger i en kolumn |
| `u` | Använd ordningen från `sortv` |
| `i` | Behåll indatans ordning |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Platsen i tabellen, för `packmode=array_u`. Mindre tal kommer först. I osage skriver du det på
noderna och klustren.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/packMode/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
