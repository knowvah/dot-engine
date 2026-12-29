---
description: Forgassa el az egész rajzot
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Forgatás

A kész rajzot a szövegével együtt 90 fokkal az óramutató járásával ellentétesen forgatja el.
Ez papírhoz való: a széles rajz így elfér egy lapon.

Ha azt szeretné, hogy egy gráf balról jobbra haladjon, olvasható szöveggel, használja helyette
a [`rankdir`](./direction) attribútumot.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Csak a `90` csinál valamit. Minden más szám figyelmen kívül marad.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Ugyanaz, mint a `rotate=90`. Ugyanaz a gráf `orientation=landscape` beállítása is. Egy is
elég közülük.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
