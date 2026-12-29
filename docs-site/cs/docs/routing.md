---
description: Kreslete hrany zakřivené, rovné nebo s pravými úhly
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vedení hran

Jeden atribut grafu rozhoduje o tom, jak vedou všechny hrany.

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
| `true`, `spline` | Křivky, které obcházejí uzly |
| `polyline` | Rovné úseky, které obcházejí uzly |
| `ortho` | Úseky, které vedou jen nahoru, dolů, doleva a doprava |
| `line`, `false` | Jedna rovná čára, i skrz uzly |
| `curved` | Jedna křivka, i skrz uzly |
| `none`, `""` | Žádné hrany se nekreslí |

dot začíná s `true`, ostatní moduly s `line`. Toto získá kresba z neato díky `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Dobré vědět:

- **`ortho`** ignoruje [porty](./ports) a nedělá místo pro popisky: místo `label` použijte
  [`xlabel`](./label-position#xlabel).
- Kromě dot potřebují křivky kolem uzlů uzly, které se nepřekrývají.
- **`compound`** je pro fdp: hrany, které obcházejí i clustery.
- V twopi mohou být hrany cyklu křivky tam, kde Graphviz kreslí rovné čáry.
- U hodnoty, kterou nezná, se objeví varování a nic se nezmění.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Zaoblí rohy hrany, v bodech. Funguje jen se `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) na hraně udělá totéž, s poloměrem 12, ale navíc zapíše
varování.
