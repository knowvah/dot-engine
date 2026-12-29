---
description: Kreslite hrany zakrivené, rovné alebo s pravými uhlami
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vedenie hrán

Jeden atribút grafu rozhoduje o tom, ako vedú všetky hrany.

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

| Hodnota | Hrany |
|---|---|
| `true`, `spline` | Krivky, ktoré obchádzajú uzly |
| `polyline` | Rovné úseky, ktoré obchádzajú uzly |
| `ortho` | Úseky, ktoré idú len hore, dole, doľava a doprava |
| `line`, `false` | Jedna rovná čiara, aj cez uzly |
| `curved` | Jedna krivka, aj cez uzly |
| `none`, `""` | Hrany sa nekreslia |

dot začína s `true`, ostatné moduly s `line`. Toto získa kresba z neato s
`true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Dobré vedieť:

- **`ortho`** ignoruje [porty](./ports) a nerobí miesto pre popisky: namiesto `label`
  použite [`xlabel`](./label-position#xlabel).
- Okrem dot potrebujú krivky okolo uzlov uzly, ktoré sa neprekrývajú.
- **`compound`** je pre fdp: hrany, ktoré obchádzajú aj klastre. V twopi môže byť cyklus
  nakreslený krivkami tam, kde Graphviz kreslí rovné čiary.
- Pri hodnote, ktorú nepozná, sa zobrazí varovanie a nič sa nezmení.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Zaobli rohy hrany, v bodoch. Funguje len so `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) na hrane robí to isté, s polomerom 12, ale navyše
vypíše varovanie.
