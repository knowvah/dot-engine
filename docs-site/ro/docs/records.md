---
description: Împărțiți un nod în câmpuri
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Înregistrări (record)

O înregistrare este un dreptunghi împărțit în câmpuri, toate scrise într-o singură etichetă. Se
scrie scurt, ceea ce o face potrivită pentru tabele simple și structuri de date.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Pentru culori, borduri sau stiluri de text în câmpuri individuale, folosiți în schimb un
[tabel](./html-tables). El poate face tot ce poate o înregistrare și mai mult.

## record și Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Cele două diferă doar prin colțuri, care sunt rotunde la un `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

O înregistrare este întotdeauna acest dreptunghi. `sides`, `peripheries` și celelalte
[setări de poligon](./polygons) nu fac nimic.

## Câmpuri {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` separă două câmpuri.
- `{ … }` schimbă direcția. Câmpurile alăturate ajung să stea unul peste altul și invers.
  Puteți pune acolade în interiorul acoladelor.
- `<name>` la începutul unui câmp îi dă un nume. Muchiile pot apoi merge la el, ca
  `node:name`. Numele nu apare.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Cu [`rankdir=LR`](./direction), totul este întors: câmpurile pornesc unul peste altul.

Pentru a scrie ca text unul dintre caracterele `| { } < >`, puneți un `\` în fața lui. Mai multe
spații contează ca unul, dacă nu are fiecare un `\` în față. Dacă lipsește o acoladă, apare o
eroare, iar nodul își arată numele. Comanda `dot` din Graphviz nu desenează atunci nimic.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html#record), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
