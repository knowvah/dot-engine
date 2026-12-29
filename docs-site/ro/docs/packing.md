---
description: Aranjați părțile unui graf neconex
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Plasarea părților separate

Un graf poate avea părți pe care nu le leagă nicio muchie. dot le pune una lângă alta.
Celelalte motoare calculează aranjarea fiecărei părți separat și apoi le împing una spre
alta.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Cu `true`, și dot împachetează părțile. Un număr este locul din jurul fiecărei părți, în
puncte, și activează de asemenea împachetarea.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Cum sunt puse părțile împreună. În dot activează și împachetarea.

- **`node`** potrivește formele părților una în alta.
- **`clust`** păstrează și clusterele întregi.
- **`graph`** tratează fiecare parte ca pe un dreptunghi.
- **`array`** pune părțile într-un tabel.

Scrieți `"node"` și `"graph"` între ghilimele, pentru că acestea două sunt cuvinte-cheie.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

După `array_` puteți scrie litere și apoi un număr:

| Semn | Semnificație |
|---|---|
| un număr | Atâtea coloane, sau rânduri cu `c` |
| `c` | Umple tabelul coloană cu coloană |
| `t`, `b` | Aliniază sus sau jos într-un rând |
| `l`, `r` | Aliniază la stânga sau la dreapta într-o coloană |
| `u` | Folosește ordinea din `sortv` |
| `i` | Păstrează ordinea din intrare |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Locul în tabel, pentru `packmode=array_u`. Numerele mai mici vin primele. În osage, scrieți-l
pe noduri și pe clustere.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attr-types/packMode/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
