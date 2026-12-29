---
description: Konumları ve çizim adımlarını metin olarak alın
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Veri biçimleri

dot-engine, SVG'nin yanı sıra başka programlar için biçimler de yazar. Kodda bunlardan
birinin nasıl seçileceği [Diğer biçimlere işleme](/tr/guide/render-formats) sayfasındadır.
JavaScript'te bunlara nadiren ihtiyaç duyarsınız: [`getLayout`](/tr/guide/geometry) size
konumları bir nesne olarak verir.

Bu sayfadaki örnekler şu grafın çıktısıdır:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Konumlar ve boyutlar eklenmiş olarak grafın kendisidir. Onu [`nop`](./positions#nop)
motoruyla yeniden çizebilirsiniz. Eklenen özniteliklerin ne anlama geldiği
[Yerleşimin yazdıkları](./results) sayfasındadır.

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

`dot` ile aynıdır; ayrıca kendisi çizim yapan programlar için her öğeyi çizme adımlarını
içerir. Bunların nasıl okunacağını [xdot çizim işlemleriyle özel
işleme](/tr/guide/xdot-drawops), harflerin ne anlama geldiğini ise
[Arka plana çizme](./background#type-xdot) gösterir.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

`xdot` okuyan daha eski bir program içindir. Örneğin `1.2` ile gradyanlar düz renk olarak
yazılır.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json ve json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Aynı içerik, JSON olarak. `json`, `xdot` biçiminin çizim adımlarını içerir; `json0` bunları
dışarıda bırakır. İçindeki adlar Graphviz'dekinden farklı bir sırada olabilir.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain ve plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Her öğe için bir satır; küçük bir betikle okuması kolaydır. Sayılar inç cinsindendir.
`plain-ext` kenarların [portlarını](./ports) da verir.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Satırlar şunlardır:

- `graph` ölçek genişlik yükseklik
- `node` ad x y genişlik yükseklik etiket stil şekil renk dolgurengi
- `edge` kuyruk baş n x₁ y₁ … xₙ yₙ [etiket x y] stil renk
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

`dot` ve `xdot` çıktısının uzun metinleri nereden böleceği, karakter cinsinden. `0`, hiçbir
zaman bölmeyeceği anlamına gelir. 60'ın altındaki diğer sayılar yok sayılır.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/outputs/plain/) uyarlanmıştır.*
