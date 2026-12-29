---
description: Drei hele tegningen
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotasjon

Dreier den ferdige tegningen, med teksten, 90 grader mot klokken. Dette er for papir: en bred
tegning får da plass på en side.

For å få en graf til å gå fra venstre mot høyre, med tekst du kan lese, bruk
[`rankdir`](./direction) i stedet.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Bare `90` gjør noe. Alle andre tall ignoreres.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Det samme som `rotate=90`. Det er også `orientation=landscape` på grafen. En av dem er nok.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
