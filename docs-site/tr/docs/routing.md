---
description: Kenarları eğri, düz ya da dik açılı çizin
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kenar yönlendirme

Grafın tek bir özniteliği bütün kenarların nasıl gideceğini belirler.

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

| Değer | Kenarlar |
|---|---|
| `true`, `spline` | Düğümlerin çevresinden dolaşan eğriler |
| `polyline` | Düğümlerin çevresinden dolaşan düz parçalar |
| `ortho` | Yalnızca yukarı, aşağı, sola ve sağa giden parçalar |
| `line`, `false` | Düğümlerin içinden de geçen tek bir düz çizgi |
| `curved` | Düğümlerin içinden de geçen tek bir eğri |
| `none`, `""` | Hiç kenar çizilmez |

dot `true` ile, öteki motorlar `line` ile başlar. Bir neato çiziminin `true` ile kazandığı
şudur:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Bilmekte yarar var:

- **`ortho`** [portları](./ports) yok sayar ve etiketlere yer açmaz: `label` yerine
  [`xlabel`](./label-position#xlabel) kullanın.
- dot dışında, düğümlerin çevresinden dolaşan eğriler için düğümlerin çakışmaması gerekir.
- **`compound`** fdp içindir: kümelerin çevresinden de dolaşan kenarlar.
- twopi'de bir döngünün kenarları, Graphviz'in düz çizgi çizdiği yerde eğri olabilir.
- Bilmediği bir değer için bir uyarı verilir ve hiçbir şey değişmez.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Bir kenarın köşelerini yuvarlar, punto cinsinden. Yalnızca `splines=ortho` ile çalışır.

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

Bir kenarda [`style=rounded`](./line-styles#rounded) aynısını 12 yarıçapla yapar, ama bir
uyarı da yazar.
