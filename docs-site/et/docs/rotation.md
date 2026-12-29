---
description: Pöörake kogu joonist
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pööramine

Pöörab valmis joonist koos tekstiga 90 kraadi vastupäeva. See on paberi jaoks: lai joonis
mahub siis lehele.

Et graaf jookseks vasakult paremale ja teksti saaks lugeda, kasutage selle asemel atribuuti
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Ainult `90` teeb midagi. Iga muud arvu eiratakse.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Sama mis `rotate=90`. Samuti on graafil `orientation=landscape`. Ühest neist piisab.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
