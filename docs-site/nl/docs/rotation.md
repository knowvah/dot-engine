---
description: De hele tekening draaien
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotatie

Draait de voltooide tekening, met haar tekst, 90 graden tegen de klok in. Dit is voor
papier: een brede tekening past dan op een pagina.

Gebruik in plaats daarvan [`rankdir`](./direction) om een graaf van links naar rechts te
laten lopen, met tekst die u kunt lezen.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Alleen `90` doet iets. Elk ander getal wordt genegeerd.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Hetzelfde als `rotate=90`. Dat geldt ook voor `orientation=landscape` op de graaf. Eén ervan
is genoeg.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
