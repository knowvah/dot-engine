---
description: Schrijf de tekst van een knoop, kant of graaf
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Labels

Een label is de tekst die u ziet. Een knoop toont zijn naam totdat u hem er een geeft.
Kanten, clusters en de graaf hebben er zelf geen.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Knopen kunnen dus korte namen hebben, die gemakkelijk te schrijven zijn, en lange labels.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

De tekst komt in een van twee vormen. Tussen aanhalingstekens is het gewone tekst, met de
hieronder beschreven codes. Tussen `<` en `>` is het [HTML-achtig](./html-text), en kunnen
delen ervan vet zijn of een andere kleur hebben.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` laat de knoop leeg. In een [record](./records) verdeelt het label de knoop ook in
velden.

## Nieuwe regels {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Er zijn drie codes voor een nieuwe regel. Ze zeggen ook waar de regel die daar **eindigt**
komt: `\n` in het midden, `\l` links, en `\r` rechts.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Voor tekst die helemaal links staat, eindigt u ook de laatste regel met `\l`. Zonder dat
staat de laatste regel in het midden.

Tekst wordt nooit voor u in regels gebroken. Een lang label geeft een brede knoop.

## Namen in de tekst {#type-escstring}

<KeywordFacts ids="type:escString" />

Sommige codes staan voor een naam. Stel zo'n label één keer in, voor alle knopen of kanten,
en elk toont zijn eigen naam. In labels en links werken ze zoals ze zijn; in een tooltip
schrijft u twee backslashes. Wijs een knoop aan om zijn tooltip te zien.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Om een backslash te schrijven, gebruikt u er twee: `"C:\\temp"`.

## \N, \G en \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` is de naam van de knoop. Het werkt alleen op knopen.
- `\G` is de naam van de graaf, of van het cluster, waar een label bij hoort.
- `\L` is het label zelf. Het is voor links en tooltips, niet voor labels.

In een [tooltip](./links#tooltip) hebben deze codes en `\E`, `\T` en `\H` twee
backslashes nodig: `\\N`. Met één krijgt u alleen de letter. Dat is ook in Graphviz zo.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T en \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Voor kanten: `\T` is de naam van de knoop aan de staart, `\H` die aan de kop, en `\E` is
beide, met de operator ertussen.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Speciale tekens {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

U kunt elk teken typen zoals het is. Of schrijf het zoals HTML dat doet, met naam of nummer:
`&eacute;`, `&#945;`, `&#x3b1;`. Een naam die niet bestaat, blijft staan zoals u hem schreef.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Zegt vanwaar `\l` en `\r` meten. Standaard is dat de rand van de knoop. Met `true` is het de
breedste regel van de tekst, zodat de regels bij elkaar blijven.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

De Graphviz-documentatie noemt het ook voor kanten, clusters en de graaf. Daar doet het
niets.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/escString/), gepubliceerd onder
de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
