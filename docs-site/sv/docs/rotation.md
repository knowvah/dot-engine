---
description: Vrid hela ritningen
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotation

Vrider den färdiga ritningen, med dess text, 90 grader moturs. Det här är för papper: en bred
ritning får då plats på en sida.

För att få en graf att löpa från vänster till höger, med text som du kan läsa, använd
[`rankdir`](./direction) i stället.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Bara `90` gör något. Alla andra tal ignoreras.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Detsamma som `rotate=90`. Det är även `orientation=landscape` på grafen. Det räcker med ett av
dem.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
