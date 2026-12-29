---
description: Puneți o etichetă unei muchii sau numai capetelor ei
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichete pe muchii

Eticheta [`label`](./labels#label) a unei muchii este lângă mijlocul ei. Poate exista și câte una la
fiecare capăt.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot face loc pentru `label`. Nu face loc pentru etichetele de la capete și nici pentru un
[`xlabel`](./label-position#xlabel), așa că acestea pot acoperi alte lucruri.

## headlabel și taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Textul de unde se termină muchia și de unde începe. Păstrați-l scurt.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance și labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Mută etichetele de la capete. `labeldistance` este cât de departe sunt de nod: `2` este de
două ori mai departe decât de obicei. `labelangle` le rotește în jurul capătului muchiei, în
grade, în sens invers acelor de ceasornic; `0` este pe linie.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Dacă numai unele muchii ale unui desen dot le setează, o etichetă a altei muchii poate fi
tăiată la marginea desenului. Setați-le pentru toate muchiile ca să evitați asta. În Graphviz
acest lucru nu se întâmplă.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Fontul etichetelor de la capete. Eticheta `label` din mijloc îl păstrează pe cel din
[`fontname`](./fonts#fontname), `fontsize` și `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Permite etichetei să stea peste alte muchii și noduri. Desenul poate fi atunci mai îngust.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Subliniază eticheta și o leagă de muchia ei cu o linie, ca să fie clar de care muchie ține.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Scrie eticheta de-a lungul muchiei. Funcționează numai pentru `label`, și nu pentru
etichetele în stil HTML. Documentația Graphviz nu îl menționează.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
