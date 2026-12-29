---
description: Dodaj etykietę do krawędzi albo tylko do jej końców
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etykiety krawędzi

[`label`](./labels#label) krawędzi znajduje się obok jej środka. Może być też po jednej na
każdym końcu.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot robi miejsce na `label`. Nie robi go na etykiety na końcach ani na
[`xlabel`](./label-position#xlabel), więc mogą one zakrywać inne elementy.

## headlabel i taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Tekst w miejscu, gdzie krawędź się kończy, i tam, gdzie się zaczyna. Niech będzie krótki.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance i labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Przesuwają etykiety na końcach. `labeldistance` to ich odległość od węzła: `2` to dwa razy dalej
niż zwykle. `labelangle` obraca je wokół końca krawędzi, w stopniach przeciwnie do ruchu
wskazówek zegara; `0` jest na linii.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Jeśli tylko niektóre krawędzie rysunku dot ustawiają te atrybuty, etykieta innej krawędzi może
zostać obcięta na brzegu rysunku. Ustaw je dla wszystkich krawędzi, aby tego uniknąć.
W Graphvizie tak się nie dzieje.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Czcionka etykiet na końcach. `label` na środku zachowuje czcionkę z
[`fontname`](./fonts#fontname), `fontsize` i `fontcolor`.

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

Pozwala etykiecie leżeć na innych krawędziach i węzłach. Rysunek może wtedy być węższy.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Podkreśla etykietę i łączy ją linią z jej krawędzią, aby było jasne, do której krawędzi należy.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Pisze etykietę wzdłuż krawędzi. Działa tylko dla `label`, a nie dla etykiet w stylu HTML.
Dokumentacja Graphviz o tym nie wspomina.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
