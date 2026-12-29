---
description: Bir çizimin parçalarını gösterin ya da düğümleri kenarların üstüne çizin
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Katmanlar ve çizim sırası

Katmanlarla tek bir graf, üst üste oturan birkaç çizim verir. Her biri yalnızca bir parçayı
gösterir ve her şey yerini korur.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Öteki katmanı görmek için bu örnekte `layerselect` değerini `machines` olarak değiştirin.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Katmanların adları, alttan üste. Grafta bu liste olmadan `layer` bir şey yapmaz.

SVG'de her katman için `layer` sınıflı bir grup vardır, böylece bir betik onları gösterip
gizleyebilir. Tarayıcı hepsini birbirinin üstünde gösterir. Her birinin kendi arka planı
vardır, bu yüzden sonuncusundan fazlasını görmek için `bgcolor=transparent` ayarlayın.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Bir düğümün, kenarın ya da kümenin bulunduğu katman. Değer şunlar olabilir:

- bir ad ya da listedeki numarası, 1'den başlayarak
- `one:three` örneğindeki gibi bir aralık
- `"one,three"` örneğindeki gibi bir liste
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Onu her düğümde ayarlayın: `node [layer=one]` gibi bir varsayılan değer dot-engine'de henüz
çalışmaz. Graphviz'de çalışır.

`layer` değeri olmayan her şey hepsinin üzerindedir. Bir istisna vardır: bütün kenarları başka
katmanlardaysa düğüm çizilmez. Bir kümenin düğümleri onun katmanını devralmaz.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Hangi katmanların çizileceği, `layer` ile aynı biçimde yazılır. Ötekiler SVG'de hiç yer almaz.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep ve layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Adların kendisi boşluk, iki nokta üst üste ya da virgül içeriyorsa adlar arasında kullanılacak
başka işaretler. `layersep` `layers` ve aralıklar içindir, `layerlistsep` listeler için.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Önce neyin çizileceği. Sonra gelen onu örter.

- **`breadthfirst`** grafta ilerlerken bir düğümü, ardından kenarlarını çizer.
- **`nodesfirst`** kenarları bütün düğümlerin üstüne çizer.
- **`edgesfirst`** düğümleri bütün kenarların üstüne çizer. Kalabalık bir çizimdeki dolu
  düğümler için iyidir.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/layerRange/)
uyarlanmıştır.*
