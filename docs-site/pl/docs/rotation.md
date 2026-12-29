---
description: Obróć cały rysunek
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Obrót

Obraca gotowy rysunek, razem z tekstem, o 90 stopni przeciwnie do ruchu wskazówek zegara. To
ustawienie służy do wydruków na papierze: szeroki rysunek mieści się wtedy na stronie.

Aby graf biegł od lewej do prawej, z tekstem, który da się czytać, użyj zamiast tego
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Tylko `90` coś robi. Każda inna liczba jest ignorowana.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

To samo co `rotate=90`. Tak samo działa `orientation=landscape` na grafie. Wystarczy jeden
z nich.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
