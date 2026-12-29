---
description: Rysuj krawędzie zakrzywione, proste albo pod kątem prostym
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Prowadzenie krawędzi

Jeden atrybut grafu decyduje o tym, jak biegną wszystkie krawędzie.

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

| Wartość | Krawędzie |
|---|---|
| `true`, `spline` | Krzywe, które omijają węzły |
| `polyline` | Odcinki proste, które omijają węzły |
| `ortho` | Odcinki biegnące tylko w górę, w dół, w lewo i w prawo |
| `line`, `false` | Jedna linia prosta, także przez węzły |
| `curved` | Jedna krzywa, także przez węzły |
| `none`, `""` | Krawędzie nie są rysowane |

dot zaczyna z `true`, pozostałe silniki z `line`. Oto, co rysunek neato zyskuje dzięki `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Warto wiedzieć:

- **`ortho`** ignoruje [porty](./ports) i nie robi miejsca na etykiety: użyj
  [`xlabel`](./label-position#xlabel) zamiast `label`.
- Poza dot krzywe omijające węzły wymagają węzłów, które się nie nakładają.
- **`compound`** jest dla fdp: krawędzie, które omijają także klastry. W twopi cykl może być
  narysowany krzywymi tam, gdzie Graphviz rysuje linie proste.
- Dla wartości, której nie zna, pojawia się ostrzeżenie i nic się nie zmienia.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Zaokrągla rogi krawędzi, w punktach. Działa tylko z `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) na krawędzi robi to samo, z promieniem 12, ale
dodatkowo wypisuje ostrzeżenie.
