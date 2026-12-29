---
description: Rotiți întregul desen
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotire

Rotește desenul terminat, cu tot cu text, cu 90 de grade în sens invers acelor de ceasornic.
Aceasta este pentru hârtie: un desen lat încape atunci pe o pagină.

Ca să aveți un graf care merge de la stânga la dreapta, cu text pe care îl puteți citi,
folosiți în schimb [`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Numai `90` face ceva. Orice alt număr este ignorat.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

La fel ca `rotate=90`. La fel este și `orientation=landscape` pe graf. Unul dintre ele este
suficient.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
