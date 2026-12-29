---
description: Schimbați fontul, dimensiunea și culoarea lui
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fonturi

Textul este negru, înalt de 14 puncte și în Times, dacă nu spuneți altceva.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graful, nodurile și muchiile se stabilesc separat unele de altele. Pentru a folosi un singur
font peste tot, stabiliți-l de trei ori:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Pentru a schimba doar o parte dintr-o etichetă, vedeți
[text în stil HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Numele unui font. Fontul nu face parte din desen: cine îl privește trebuie să aibă fontul, altfel
vede altul. Pentru o listă, puneți virgule între nume, ca în CSS. Se folosește primul care
există.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` și `Oblique` după o cratimă funcționează pentru fonturile pe care le are
orice imprimantă PostScript: Times, Helvetica și Courier, printre altele. Pentru alte fonturi,
folosiți o [etichetă în stil HTML](./html-text) cu `<B>` sau `<I>`.

Nodurile sunt dimensionate după lățimea textului în acel font. Cum o măsoară dot-engine găsiți
în [Măsurarea textului](/ro/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Dimensiunea în puncte. Nodurile cresc odată cu ea. Folosiți 1 sau mai mult: Graphviz ia un
număr mai mic drept 1, iar dot-engine încă nu.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Doar culoarea textului. Folosiți un nume, cum ar fi `blue`, sau un cod, cum ar fi `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Două valori funcționează diferit aici. `none` dă text negru, unde Graphviz nu desenează deloc
text. O listă de culori dă tot text negru, cu un avertisment.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Cum se scriu în SVG numele a trei fonturi vechi: Times, Helvetica și Courier. Cu `svg`,
Helvetica devine `sans-Serif`, iar Courier `monospace`. Fără el, sau cu `ps` ori `gd`, numele
este păstrat și se adaugă unul general: `Helvetica,sans-Serif`. Celelalte fonturi nu se
schimbă.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Aveți rareori nevoie de el.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/docs/attrs/fontname/), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
