---
description: İki düğümden kümelere ve kayıtlara, adım adım
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Öğretici: ilk çizimleriniz

Bu öğretici iki düğümle başlar; kümeler, tablolar ve büyük bir çizimle biter. DOT hakkında
hiçbir şey bilmeniz gerekmez. İlerledikçe örnekleri değiştirin: çizim buna uyar,
**Sıfırla** ise örneği geri getirir.

## İlk graf

Adımların, çağrıların veya bağımlılıkların çiziminde bir yön vardır; bu yüzden çizim,
“yönlü graf” anlamına gelen `digraph` ile başlar. Bir ok, bir düğümden diğerine bir kenar
oluşturur.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Hiçbir şeyin nereye gideceğini söylemediniz. Bunu yerleşim motoru olan dot yaptı: bir
kenarın başlangıcını sonunun üstüne koyar. Bir düğüm, adını yazdığınız anda var olur.

Zincir yazmaktan kazandırır, süslü ayraçlar da aynı anda birkaç düğüme götürür:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Son satır başa geri döner. dot, düzeyleri ararken böyle bir kenarı ters çevirir ve oku
doğru yönde çizer. Bir dosyanın neler içerebileceği hakkında daha fazlası:
[Graflar, düğümler ve kenarlar](./graphs).

## Adlar ve etiketler

Ad, tek bir sözcük veya tırnak içinde bir metindir. Bir `label` ayarlamadığınız sürece
çizim adı gösterir. Ayarlarsanız ad kısa olabilir ve iki düğüm aynı metni gösterebilir.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

`label` gibi öznitelikler, bir düğümün veya kenarın ardından köşeli ayraç içine yazılır.
Etiketteki `\n` yeni bir satır başlatır. Gerisi için [Etiketler](./labels) sayfasına bakın.

## Şekiller ve renkler

`shape` dış çizgiyi, `style` onun nasıl çizildiğini, `color` ise rengi değiştirir. Birkaçını
aynı ayracın içine yazın.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Tüm düğümler için bir şey ayarlamak üzere `node [...]`, tüm kenarlar için `edge [...]`
yazın. Bu, ondan **sonra** gelenler içindir: burada `taslak`, dikdörtgen olmak için fazla
erken geldi.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Az renk kullanın ve her seferinde tek bir şeyi değiştirin. Koyu bir dolgunun üzerinde
`fontcolor=white` daha kolay okunur. Seçebileceğiniz her şey:
[Düğüm şekilleri](./shapes), [Çizgiler ve köşeler](./line-styles), [Ok uçları](./arrows)
ve [Renkler](./colors).

## Soldan sağa

Kendi satırında duran bir öznitelik tüm graf içindir. `rankdir=LR`, çizimin sağa doğru
ilerlemesini sağlar; bu çoğu zaman uzun etiketlere uyar.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Aynı düzeydeki düğümler

dot, düğümleri sıra (rank) denen düzeylere yerleştirir. Düğümlerin yan yana durması için
onları `rank=same` ile birlikte süslü ayraç içine alın. Bir zaman çizelgesi böyle çalışır:
yıllar bir zincir oluşturur ve her olay, yılıyla aynı sırayı paylaşır.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Bu konuda daha fazlası [Sıralar](./ranks) sayfasındadır.

## Kümeler

Bazı düğümlerin çevresine çerçeve çizmek için onları, adı `cluster` ile başlayan bir
`subgraph` içine koyun. Başka bir adla çerçeve çizilmez. `labeljust=l`, başlıkları kenarın
yolundan uzağa, sola koyar.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Bir kenar çerçevede de bitebilir. `compound=true` ayarlayın, kenarı içerideki bir düğüme
götürün ve kümenin adını `lhead` içinde yazın:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Daha fazlası: [Kümeler](./clusters) ve [Kümelere giden kenarlar](./cluster-edges).

## Alanlı düğümler

`shape=record` olan bir düğüm, etiketindeki her `|` işaretinde bölünür. Bir alana `<…>`
içinde ad verin; bir kenar o alanda bitebilir: düğümü, iki noktayı ve alanı yazın.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1`, düğümleri metinlerinin izin verdiği kadar alçak yapar. Tek tek hücrelerde
renk veya satırlara yayılan hücreler için etiketi bunun yerine [bir tablo](./html-tables)
olarak yazın. Ayrıca bkz. [Kayıtlar](./records) ve
[Kenarların düğüme değdiği yer](./ports).

## Çizim büyüdüğünde

Bu; kümeleri, ortak bir görünümü ve parçalar arasında kenarları olan daha büyük bir graftır:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Bir çizim kalabalıklaştığında şunlar yardımcı olur:

- **Yer.** `nodesep` düğümler arasındaki, `ranksep` sıralar arasındaki yerdir. Bkz.
  [Aralıklar](./spacing).
- **Düz ana çizgiler.** `weight` değeri yüksek olan bir kenar kısa ve düz tutulur. Bkz.
  [Kenar uzunluğu ve ağırlığı](./edge-length#weight).
- **Daha az çizgi.** `concentrate=true`, yan yana giden kenarları birleştirir. Bkz.
  [Paralel ve ortak kenarlar](./parallel-edges#concentrate).
- **En büyük boyut.** `size="6,4"` ile daha büyük bir çizim, metni de içinde olmak üzere,
  6'ya 4 inçe sığana kadar küçültülür. Bkz. [Çizimin boyutu](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Az değiştirin ve her seferinde çizime bakın. dot en iyi az kuralla çalışır ve tek bir kenar
daha her şeyi yerinden oynatabilir. Dört adımda çalışır; bunu bilmek, bir özniteliğin neler
yapabileceğini görmeye yardımcı olur:

1. Her düğüme bir sıra verir. Burada `rank`, `minlen` ve `constraint` önemlidir.
2. Her sıradaki düğümleri, az sayıda kenar kesişecek biçimde dizer.
3. Konumları bulur ve kenarları kısa tutar. Burada `weight` ve `nodesep` önemlidir.
4. Kenarları düğümlerin çevresinden çizer. Nasıl çizileceğini `splines` söyler.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
bunları ayrıntısıyla açıklar.

## Sonraki adımlar

- Ağlar veya yönü olmayan herhangi bir şey için
  [neato öğreticisiyle](./tutorial-neato) devam edin.
- Bir anahtar sözcük bulmak için bkz. [A'dan Z'ye anahtar sözcükler](./a-z).
- Çizimleri kendi sitenize koymak için bkz. [Eklenti seçme](./plugins). Onları kendi
  kodunuzda üretmek için bkz. [Başlarken](/tr/guide/getting-started).

*Bu öğretici, Emden R. Gansner, Eleftherios Koutsofios ve Stephen North'un
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) çalışmasından
uyarlanmıştır; bu çalışma Graphviz belgelerinin bir parçasıdır ve
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla sunulur.*
