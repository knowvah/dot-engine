---
description: Puneți o imagine într-un nod
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Imagini în noduri

Un nod poate arăta o imagine, cu sau fără un text peste ea.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Valoarea este adresa imaginii, scrisă în SVG așa cum este. Două lucruri de știut când folosiți
dot-engine pe propria pagină:

- dot-engine nu deschide imaginea, așa că programul dumneavoastră trebuie să spună cât de mare
  este. Altfel apare un avertisment și nicio imagine.
- Cine deschide SVG-ul trebuie să poată ajunge la acea adresă.

Ghidul arată cum se fac ambele: [Imagini](/ro/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Nodul crește ca să cuprindă imaginea și își păstrează forma. Eticheta este desenată peste
imagine; `label=""` o lasă deoparte. Într-un nod rotund, colțurile imaginii ies în afară.
Înregistrările și punctele nu arată nicio imagine.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Pentru a pune textul lângă imagine, folosiți un tabel cu un
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Ce se întâmplă cu imaginea într-un nod care este mai mare. În mod implicit își păstrează
dimensiunea. Cu `true` crește cât de mult poate fără a-și schimba proporțiile.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Cu `width`, `height` sau `both` ca valoare, crește doar spațiul pentru imagine: în lățime, în
înălțime sau în amândouă. Un SVG nu întinde o imagine, așa că ea poate ajunge sus sau în stânga
acelui spațiu. La fel este și în Graphviz. Folosiți `true`.

Într-un nod cu [`fixedsize=true`](./node-size#fixedsize) care este prea mic, imaginea se
micșorează întotdeauna. Cu `imagescale=true` este și centrată.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Unde ajunge imaginea într-un nod care este mai mare: `t`, `m` sau `b` pentru sus, mijloc sau
jos, apoi `l`, `c` sau `r` pentru stânga, centru sau dreapta.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Împreună cu [`labelloc`](./label-position#labelloc), pune textul sub imagine:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

O listă de directoare în care Graphviz caută o imagine dacă `image` este doar numele unui
fișier, fără `/`. dot-engine nu deschide fișiere, deci aici acesta nu face nimic: scrieți
întreaga adresă în `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile și custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Metoda mai veche. `shapefile` face din imagine forma nodului: un dreptunghi la fel de mare ca
imaginea, orice ar spune `shape`. Are prioritate și față de `image`.

Face aceasta stabilind `shape=custom`. Singură, acea formă este un dreptunghi gol și apare un
avertisment.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

O formă pentru imagini în PostScript. Un SVG nu le poate arăta, așa că nu se desenează nimic
acolo unde este nodul. Muchiile merg la centrul lui. În Graphviz se termină la bordura lui.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
