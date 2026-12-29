---
description: Otočte celú kresbu
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Otočenie

Otočí hotovú kresbu aj s textom o 90 stupňov proti smeru hodinových ručičiek. Je to pre
papier: široká kresba sa potom zmestí na stranu.

Ak chcete, aby graf išiel zľava doprava a text sa dal čítať, použite namiesto toho
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Niečo robí len `90`. Akékoľvek iné číslo sa ignoruje.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

To isté ako `rotate=90`. Rovnako aj `orientation=landscape` na grafe. Stačí jeden
z nich.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
