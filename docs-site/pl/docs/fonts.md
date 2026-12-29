---
description: Zmień czcionkę, jej rozmiar i kolor
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Czcionki

Tekst jest czarny, ma 14 punktów wysokości i czcionkę Times, chyba że zdecydujesz inaczej.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graf, węzły i krawędzie ustawia się oddzielnie. Aby użyć wszędzie jednej czcionki, ustaw ją
trzy razy:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Aby zmienić tylko część etykiety, zobacz [tekst w stylu HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Nazwa czcionki. Czcionka nie jest częścią rysunku: kto go ogląda, musi ją mieć, inaczej
widzi inną. Aby podać listę, rozdziel nazwy przecinkami, jak w CSS. Używana jest pierwsza
dostępna.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` i `Oblique` po łączniku działają dla czcionek, które ma każda drukarka
PostScript: między innymi Times, Helvetica i Courier. Dla innych czcionek użyj
[etykiety w stylu HTML](./html-text) z `<B>` lub `<I>`.

Węzły dostają rozmiar na podstawie szerokości tekstu w tej czcionce. Jak dot-engine ją
mierzy, opisuje [Pomiar tekstu](/pl/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Rozmiar w punktach. Węzły rosną razem z nim. Używaj 1 lub więcej: Graphviz traktuje
mniejszą liczbę jak 1, a dot-engine jeszcze nie.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Kolor samego tekstu. Użyj nazwy, takiej jak `blue`, albo kodu, takiego jak `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Dwie wartości działają tu inaczej. `none` daje czarny tekst, podczas gdy Graphviz nie rysuje
wtedy tekstu wcale. Lista kolorów też daje czarny tekst, z ostrzeżeniem.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Jak nazwy trzech starych czcionek są zapisywane w SVG: Times, Helvetica i Courier. Przy
`svg` Helvetica staje się `sans-Serif`, a Courier `monospace`. Bez tej wartości albo przy
`ps` lub `gd` nazwa zostaje, a dodawana jest ogólna: `Helvetica,sans-Serif`. Inne czcionki
się nie zmieniają.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Rzadko jest potrzebny.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/docs/attrs/fontname/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
