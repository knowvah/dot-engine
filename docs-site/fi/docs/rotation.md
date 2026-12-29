---
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
description: Käännä koko piirros
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kierto

Kääntää valmista piirrosta teksteineen 90 astetta vastapäivään. Tämä on paperia varten: leveä
piirros mahtuu silloin sivulle.

Jos haluat graafin kulkevan vasemmalta oikealle niin, että tekstin voi lukea, käytä sen sijaan
attribuuttia [`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Vain `90` tekee jotain. Mikä tahansa muu luku ohitetaan.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Sama kuin `rotate=90`. Samoin on graafin `orientation=landscape`. Yksi niistä riittää.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
