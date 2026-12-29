---
description: Ağları adım adım çizin, uzunlukları ve çakışmaları düzeltin
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Öğretici: ağ çizme

Bir ağdaki bilgisayarların ya da birbirini tanıyan insanların üstü ve altı yoktur. Bu tür
graflar için neato vardır. Bu öğretici onun nasıl kullanılacağını ve bir çizim henüz iyi
değilken ona nasıl yardım edileceğini gösterir. DOT sizin için yeniyse
[ilk çizimleriniz](./tutorial-dot) ile başlayın.

## Oksuz bir graf

`digraph` yerine `graph`, `->` yerine de `--` yazın. Motoru `layout=neato` seçer.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etiketler, şekiller, renkler ve yazı tipleri dot'ta olduğu gibi çalışır. Düzey yoktur, bu
yüzden `rankdir` ve `rank` bir şey yapmaz.

Aşağıdaki örneklerin yaptığı gibi, `layout` özniteliğini yazmayıp motoru grafı çizdiğiniz
yerde de seçebilirsiniz. Nasıl yapılacağını [Yerleşim motoru seçme](./engines) anlatır.

## Yaylar

neato her iki düğüm arasında bir yay varsayar. Birinden ötekine gitmek için ne kadar çok
kenar gerekirse yay o kadar uzun olur. Ardından yaylar olabildiğince gevşeyene kadar
düğümleri hareket ettirir. Böylece grafta birbirine yakın olan düğümler çizimde de yakın
olur ve kenarların uzunlukları aşağı yukarı aynı çıkar.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Daha uzun ve daha kısa kenarlar

`len`, bir kenarın sahip olması gereken uzunluktur, inç cinsinden. Verilmezse `1`'dir.
Burada bir kenar ötekilerin iki katı uzunluktadır:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato buna olabildiğince yaklaşır, ama öteki yaylar da çeker.

`style=invis` olan bir kenar çizilmez, ama yayı oradadır. İki düğümü bir arada ya da ayrı
tutmak için böyle bir kenar kullanın. Bir kenarın `weight` özniteliği, ayrıca `mode=KK`
ayarlamadığınız sürece burada bir şey yapmaz. Bkz.
[Kenar uzunluğu ve ağırlığı](./edge-length).

## Başka bir başlangıç

neato, rastgele görünen ama her seferinde aynı olan yerlerden başlar. Bu yüzden aynı metin
aynı çizimi verir. Kesişmesi gerekmeyen kenarlar kesişiyorsa başka bir başlangıç deneyin:
bir sayı ya da önce hızlı bir yerleşim yapan `self`. Burada `start=self` kısmını çıkarın, iki
kenar kesişir:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Birkaç sayı deneyip en iyi çizimi saklamak olağandır.
[`start` hakkında daha fazlası](./positions#start).

## Sabit yerler

`pos`, bir düğümün nerede olduğunu söyler: inç cinsinden, önce sağa, sonra yukarı. Sonunda
`!` varsa düğüm orada kalır. neato ötekiler için yer bulur.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Bunu bir harita için ya da önemli düğümleri okurların beklediği yerde tutmak için kullanın.
Daha fazlası [Kendi konumlarınız](./positions) sayfasında.

## Üst üste binen düğümler

neato her düğümün boyutuna değil, ortasına bakar. Bu yüzden büyük etiketler birbirini
örtebilir. `overlap=false` düğümleri sonradan birbirinden ayırır, `sep` ise çevrelerinde ne
kadar yer bırakılacağını söyler.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

Öteki yolları [Çakışmaları giderme](./overlap) sayfası sıralar.

## Düğümlerin çevresinden geçen kenarlar

Arada bir düğüm olsa bile kenarlar düz çizgidir. `splines=true` ile onun çevresinden
dolaşırlar. Bunun için düğümlerin çakışmaması gerekir: çakışıyorlarsa `overlap=false`
özniteliğini de ayarlayın.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

Öteki çizgi türlerini [Kenar yönlendirme](./routing) sayfası gösterir.

## Hepsi bir arada

Bu çizim bir okulun veritabanında ne tuttuğunu gösterir: dikdörtgenler nesnelerdir,
elipsler onlar hakkında bilinenlerdir, eşkenar dörtgenler de birbirlerine nasıl bağlı
olduklarını söyler.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Sonraki adımlar

- **Birkaç yüzden fazla düğüm mü var?** [sfdp](./sfdp) büyük graflar için yapılmıştır.
- **Bir halka ya da bir merkezin çevresinde halkalar mı?** Bkz.
  [circo ve twopi](./circo-twopi).
- **Daha ince denetim:** [neato](./neato) sayfasında nasıl arayacağının ve ne zaman
  duracağının ayarları vardır.
- **Kendi sitenizde:** [Eklenti seçme](./plugins).

Yöntem
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
belgesinde anlatılır.

*Bu öğretici, Graphviz belgelerinin bir parçası olan, Stephen C. North tarafından yazılan ve
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla sunulan
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) belgesinden
uyarlanmıştır.*
