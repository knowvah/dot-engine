---
description: Spuneți unde merg nodurile și doar desenați
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Poziții proprii

Puteți fixa unele noduri și lăsa motorul să le plaseze pe celelalte. Sau puteți da toate
pozițiile, iar dot-engine doar desenează.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Unde se află centrul unui nod: `x,y`, cu `y` în sus. Unitatea depinde de motor.

- În **neato** și **fdp**, sunt inchi. Nodul pornește de acolo, dar se mută. Cu un `!` la
  sfârșit, rămâne.
- În **nop**, sunt puncte, iar nodul nu se mută niciodată.

Celelalte motoare îl ignoră. Desenul este mutat astfel încât să înceapă în stânga jos, așa
că numai distanțele contează.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Pe o muchie, `pos` conține punctele liniei ei. Numai `nop2` citește asta.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

La fel ca `!`, dar pentru multe noduri deodată.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Câte dintre unitățile dumneavoastră fac un inch. Cu `72` puteți scrie puncte.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop și nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Două nume pentru un singur motor. Păstrează toate nodurile unde sunt și găsește doar liniile
pentru muchii. Folosiți-l pentru un graf care are deja o aranjare, ca în ieșirea lui
[`dot`](./formats#dot). Dacă un nod nu are `pos`, aceasta este o eroare.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Același lucru în Graphviz este `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Păstrează și liniile muchiilor și locurile etichetelor, dacă graful le are. La fel ca
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lasă numerele cum sunt, în loc să mute desenul în stânga jos. În dot-engine funcționează numai
cu `nop`. În Graphviz funcționează și cu neato. Se vede în formatele text, unde sunt
pozițiile.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Unde sunt nodurile înainte să înceapă motorul. Altă pornire poate da alt desen. Dacă al
dumneavoastră pare încâlcit, încercați câteva numere.

- **Un număr** împrăștie nodurile. Același număr dă același desen.
- **`regular`** le pune pe un cerc.
- **`self`** face ca neato să găsească singur o pornire.
- **`random`**: în Graphviz, alt desen de fiecare dată. În dot-engine, este întotdeauna
  același.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Rotește desenul astfel încât prima muchie să fie orizontală, cu primul nod în stânga. Un
număr este unghiul pe care îl primește muchia în loc de aceasta.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim și dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Câte dimensiuni are aranjarea. Cu `3`, motorul are mai mult loc să descurce graful, iar
rezultatul îl vedeți de sus. `dimen` este câte dintre ele sunt păstrate pentru ieșire. Dacă
setați numai `dimen`, contează pentru amândouă.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

A treia coordonată, pentru `dim=3`. Este scrisă în ieșire, dar un desen nu o arată.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/pos/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
