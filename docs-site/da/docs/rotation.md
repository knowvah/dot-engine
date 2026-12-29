---
description: Drej hele tegningen
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotation

Drejer den færdige tegning, med dens tekst, 90 grader mod uret. Det er til papir: en bred
tegning kan så være på en side.

For at få en graf til at løbe fra venstre mod højre, med tekst, du kan læse, skal du i stedet
bruge [`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Kun `90` gør noget. Ethvert andet tal ignoreres.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Det samme som `rotate=90`. Det er `orientation=landscape` på grafen også. En af dem er nok.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
