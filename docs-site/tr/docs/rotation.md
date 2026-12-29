---
description: Bütün çizimi döndürün
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Döndürme

Bitmiş çizimi, metniyle birlikte, saat yönünün tersine 90 derece döndürür. Bu kâğıt içindir:
geniş bir çizim o zaman bir sayfaya sığar.

Bir grafın soldan sağa gitmesini ve metnin okunabilir olmasını istiyorsanız bunun yerine
[`rankdir`](./direction) kullanın.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Yalnızca `90` bir şey yapar. Başka her sayı yok sayılır.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

`rotate=90` ile aynıdır. Grafta `orientation=landscape` de öyle. Bunlardan biri yeterlidir.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
