---
description: Joonistage servad kõveralt, sirgelt või täisnurkadega
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Servade trasseerimine

Üks graafi atribuut otsustab, kuidas kõik servad kulgevad.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Väärtus | Servad |
|---|---|
| `true`, `spline` | Kõverad, mis lähevad sõlmedest mööda |
| `polyline` | Sirged lõigud, mis lähevad sõlmedest mööda |
| `ortho` | Lõigud, mis lähevad ainult üles, alla, vasakule ja paremale |
| `line`, `false` | Üks sirgjoon, ka läbi sõlmede |
| `curved` | Üks kõver, ka läbi sõlmede |
| `none`, `""` | Servi ei joonistata |

dot alustab väärtusega `true`, teised mootorid väärtusega `line`. Seda võidab neato joonis
väärtusega `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Hea teada:

- **`ortho`** eirab [porte](./ports) ega tee siltidele ruumi: kasutage atribuudi `label`
  asemel atribuuti [`xlabel`](./label-position#xlabel).
- Välja arvatud dot-is, vajavad sõlmedest mööduvad kõverad sõlmi, mis ei kattu.
- **`compound`** on fdp jaoks: servad, mis lähevad mööda ka klastritest. twopi-s võidakse
  tsükkel joonistada kõveratega seal, kus Graphviz joonistab sirgjooned.
- Väärtuse puhul, mida ta ei tunne, on hoiatus ja miski ei muutu.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Ümardab serva nurgad, punktides. See toimib ainult koos `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) serval teeb sama, raadiusega 12, kuid kirjutab ka
hoiatuse.
