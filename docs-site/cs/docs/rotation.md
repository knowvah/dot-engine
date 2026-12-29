---
description: Otočte celou kresbu
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Otočení

Otočí hotovou kresbu i s textem o 90 stupňů proti směru hodinových ručiček. Je to pro papír:
široká kresba se pak vejde na stránku.

Chcete-li, aby graf běžel zleva doprava s textem, který se dá číst, použijte místo toho
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Něco udělá jen `90`. Jakékoli jiné číslo se ignoruje.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Totéž co `rotate=90`. Stejně tak `orientation=landscape` na grafu. Stačí jeden z nich.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
