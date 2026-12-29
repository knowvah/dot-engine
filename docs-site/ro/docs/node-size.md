---
description: Faceți nodurile mai mari, mai mici sau toate la fel
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dimensiunea nodurilor

Un nod este atât de mare cât are nevoie textul său, dar nu mai mic decât `width` și `height`.
Pentru a da tuturor nodurilor aceeași dimensiune, stabiliți aceste valori atât de mari încât
orice text să încapă.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Dimensiunile sunt în **inch**, iar un inch are 72 de puncte. Aceasta este valabil pentru noduri;
unele setări pentru clustere folosesc puncte.

## width și height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Cel mai puțin cât ocupă nodul. Tot crește când textul său are nevoie de mai mult. Pentru un nod
mic, faceți și textul mic sau lăsați-l deoparte cu `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Un cerc, un pătrat și alte forme regulate folosesc pentru ambele cea mai mare dintre cele două
valori.

La un cluster, ele contează doar pentru unul fără nimic în el, în fdp. Acolo sunt în puncte.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Cu `true`, nodul are exact dimensiunea pe care o stabiliți, chiar dacă textul nu încape. Atunci
textul iese în afară, cu un avertisment.

Cu `fixedsize=shape`, și conturul are exact acea dimensiune, dar aranjarea lasă loc pentru
text. Folosiți-l pentru simboluri mici cu nume lungi. Nu există avertisment.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Locul dintre text și contur. Un singur număr contează pentru toate laturile. Cu două, ca în
`"0.5,0.1"`, primul este pentru stânga și dreapta, iar al doilea pentru sus și jos.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

O margine mai mică se vede doar dacă `width` și `height` o permit, de aceea `c` stabilește
`width=0`.

În alte locuri înseamnă altceva, în alte unități:

- **La un cluster:** locul dintre nodurile sale și bordura sa, în puncte. Doar dot și fdp îl
  folosesc și contează numai primul număr.
- **La graf:** spațiu gol în jurul desenului, în inch.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/docs/attrs/fixedsize/), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
