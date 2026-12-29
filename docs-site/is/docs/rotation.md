---
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
description: Snúðu allri teikningunni
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Snúningur

Snýr fullgerðri teikningu, með textanum sínum, um 90 gráður rangsælis. Þetta er fyrir pappír:
breið teikning kemst þá fyrir á síðu.

Til að láta graf liggja frá vinstri til hægri, með texta sem þú getur lesið, skaltu heldur nota
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Aðeins `90` gerir eitthvað. Allar aðrar tölur eru hunsaðar.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Það sama og `rotate=90`. Það á líka við um `orientation=landscape` á grafinu. Eitt þeirra nægir.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
