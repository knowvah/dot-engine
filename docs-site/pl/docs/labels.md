---
description: Napisz tekst węzła, krawędzi lub grafu
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etykiety

Etykieta to tekst, który widzisz. Węzeł pokazuje swoją nazwę, dopóki nie nadasz mu etykiety.
Krawędzie, klastry i graf nie mają własnej.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Dzięki temu węzły mogą mieć krótkie nazwy, które łatwo pisać, i długie etykiety.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Tekst ma jedną z dwóch postaci. W cudzysłowie to zwykły tekst, z kodami opisanymi niżej.
Między `<` a `>` jest [w stylu HTML](./html-text) i jego części mogą być pogrubione albo
mieć inny kolor.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` zostawia węzeł pusty. W [rekordzie](./records) etykieta dzieli też węzeł na
pola.

## Nowe wiersze {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Są trzy kody nowego wiersza. Mówią też, gdzie trafia wiersz, który się w tym miejscu
**kończy**: `\n` na środek, `\l` do lewej, a `\r` do prawej.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Jeśli cały tekst ma być po lewej, zakończ `\l` także ostatni wiersz. Bez tego ostatni
wiersz jest na środku.

Tekst nigdy nie jest łamany na wiersze za ciebie. Długa etykieta daje szeroki węzeł.

## Nazwy w tekście {#type-escstring}

<KeywordFacts ids="type:escString" />

Niektóre kody zastępują nazwę. Ustaw taką etykietę raz, dla wszystkich węzłów lub
krawędzi, a każdy pokaże własną. Działają w etykietach i linkach bez
zmian; w dymku napisz dwa ukośniki odwrotne. Wskaż węzeł, aby
zobaczyć jego dymek.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Aby zapisać ukośnik odwrotny, użyj dwóch: `"C:\\temp"`.

## \N, \G i \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` to nazwa węzła. Działa tylko na węzłach.
- `\G` to nazwa grafu albo klastra, do którego należy etykieta.
- `\L` to sama etykieta. Służy do linków i dymków, nie do etykiet.

W [dymku](./links#tooltip) te kody oraz `\E`, `\T` i `\H` wymagają dwóch
ukośników odwrotnych: `\\N`. Z jednym dostajesz tylko literę. W Graphvizie też tak jest.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T i \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Dla krawędzi: `\T` to nazwa węzła w ogonie, `\H` węzła w głowie, a `\E` to obie, z
operatorem między nimi.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Znaki specjalne {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Każdy znak możesz wpisać tak, jak jest. Możesz też zapisać go tak, jak w HTML, za pomocą
nazwy lub numeru: `&eacute;`, `&#945;`, `&#x3b1;`. Nazwa, która nie istnieje, zostaje tak,
jak ją napisano.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Określa, od czego mierzą `\l` i `\r`. Domyślnie od krawędzi węzła. Przy `true` od
najszerszego wiersza tekstu, więc wiersze trzymają się razem.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Dokumentacja Graphviz wymienia ten atrybut także dla krawędzi, klastrów i grafu. Tam nic
nie robi.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/docs/attr-types/escString/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
