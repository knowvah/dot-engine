---
description: Dividi un nodo in campi
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Record {#records}

Un record è un rettangolo diviso in campi, tutti scritti in un'unica etichetta. Si scrive in
poco, il che lo rende adatto a tabelle semplici e strutture di dati.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Per colori, bordi o stili di testo nei singoli campi, usa invece una
[tabella](./html-tables). Può fare tutto ciò che fa un record, e di più.

## record e Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

I due differiscono solo negli angoli, che in un `Mrecord` sono arrotondati.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Un record è sempre questo rettangolo. `sides`, `peripheries` e le altre
[impostazioni dei poligoni](./polygons) non hanno effetto.

## Campi {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` separa due campi.
- `{ … }` cambia la direzione. I campi affiancati si dispongono uno sopra l'altro, e
  viceversa. Puoi mettere parentesi graffe dentro parentesi graffe.
- `<name>` all'inizio di un campo gli dà un nome. Gli archi possono allora arrivarci, come
  `node:name`. Il nome non si vede.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Con [`rankdir=LR`](./direction), tutto è ruotato: i campi partono uno sopra l'altro.

Per scrivere come testo uno dei caratteri `| { } < >`, metti davanti una `\`. Più spazi
contano come uno solo, a meno che ciascuno non abbia una `\` davanti. Se manca una parentesi
graffa, c'è un errore, e il nodo mostra invece il suo nome. Il comando `dot` di Graphviz in
tal caso non disegna nulla.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html#record), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
