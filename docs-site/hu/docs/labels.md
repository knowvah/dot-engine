---
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
description: Írja meg egy csúcs, él vagy gráf szövegét
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Címkék

A címke a látható szöveg. A csúcs a nevét mutatja, amíg nem ad neki címkét. Az éleknek, a
klasztereknek és a gráfnak nincs saját címkéjük.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Így a csúcsoknak rövid, könnyen leírható nevük és hosszú címkéjük lehet.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

A szöveg kétféle alakban adható meg. Idézőjelek között egyszerű szöveg, az alább leírt kódokkal.
`<` és `>` között [HTML-szerű](./html-text), és a részei lehetnek vastagok vagy más színűek.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

A `label=""` üresen hagyja a csúcsot. Egy [rekordban](./records) a címke a csúcsot mezőkre is
osztja.

## Új sorok {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Az új sorhoz három kód van. Azt is megmondják, hova kerül az a sor, amely ott **véget ér**: `\n`
esetén középre, `\l` esetén balra, `\r` esetén jobbra.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Ha a teljes szöveget balra akarja igazítani, az utolsó sort is zárja `\l` kóddal. Enélkül az
utolsó sor középen van.

A szöveget semmi sem tördeli sorokra Ön helyett. A hosszú címke széles csúcsot eredményez.

## Nevek a szövegben {#type-escstring}

<KeywordFacts ids="type:escString" />

Néhány kód egy nevet helyettesít. Egyszer állítson be egy ilyen címkét minden csúcsra vagy élre,
és mindegyik a sajátját mutatja. Címkékben és hivatkozásokban változtatás nélkül működnek;
buboréksúgóban írjon két fordított perjelet. Vigye az egérmutatót egy csúcs fölé, hogy lássa a
buboréksúgóját.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Fordított perjel leírásához írjon kettőt: `"C:\\temp"`.

## \N, \G és \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- A `\N` a csúcs neve. Csak csúcsokon működik.
- A `\G` annak a gráfnak vagy klaszternek a neve, amelyhez a címke tartozik.
- A `\L` maga a címke. Hivatkozásokhoz és buboréksúgókhoz való, nem címkékhez.

[Buboréksúgóban](./links#tooltip) ezeknek a kódoknak és `\E`, `\T` és `\H` két
fordított perjel kell: `\\N`. Eggyel csak a betűt kapja. Ez a Graphvizben is így van.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T és \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Élekhez: a `\T` a farokban lévő csúcs neve, a `\H` a fejnél lévőé, a `\E` pedig mindkettő,
közöttük a műveleti jellel.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Különleges karakterek {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Bármely karaktert beírhat változtatás nélkül. Vagy írhatja úgy, ahogy a HTML, névvel vagy
számmal: `&eacute;`, `&#945;`, `&#x3b1;`. A nem létező név úgy marad, ahogyan leírta.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Megadja, mihez képest érvényesül a `\l` és a `\r`. Alapértelmezés szerint ez a csúcs széle.
`true` értékkel a szöveg legszélesebb sora, így a sorok együtt maradnak.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

A Graphviz dokumentációja az élekhez, a klaszterekhez és a gráfhoz is felsorolja. Ott
hatástalan.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/escString/) alapulnak, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
