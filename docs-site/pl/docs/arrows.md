---
description: Wybierz zakończenia krawędzi
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Groty strzałek

W `digraph` każda krawędź kończy się strzałką. Możesz wybrać jej kształt i rozmiar, a także
umieścić strzałkę na drugim końcu.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Które końce mają strzałkę. Zmienia tylko rysunek: w `a -> b` `a` nadal jest powyżej `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Graf nieskierowany `graph` nie ma strzałek, dopóki nie ustawisz `dir`.

## arrowhead i arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Kształt na końcu i na początku krawędzi. `arrowtail` widać tylko z `dir=both` albo `dir=back`:
to zwykła przyczyna, dla której wydaje się, że nic nie robi.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Nazwy pisze się małymi literami. Dla nazwy, której nie zna, dot-engine rysuje zwykłą strzałkę.
Graphviz nie rysuje żadnej i wypisuje ostrzeżenie.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Powiększa lub zmniejsza strzałki: `2` to dwa razy większe. Rosną też przy grubej linii.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trójkąty {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Zwykła strzałka i taka sama w odwrotną stronę. `empty` i `invempty` to starsze nazwy `onormal`
i `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Prostokąty, kropki i linie {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Szpice i krzywe {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` to starsza nazwa `vee`. `crow` to znak oznaczający „wiele” na diagramie bazy danych.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Bez strzałki {#none}

<KeywordFacts ids="arrow:none" />

Linia dochodzi aż do węzła. Wewnątrz [sekwencji](#multiple) `none` to krótki odcinek zwykłej
linii.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Kształty puste w środku i połówkowe {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Litery przed nazwą:

- `o` zostawia kształt pusty w środku. Dla `normal`, `inv`, `box`, `diamond` i `dot`.
- `l` rysuje tylko lewą połowę, `r` tylko prawą, patrząc wzdłuż krawędzi. Dla każdego kształtu
  oprócz `dot`.

Możesz użyć obu: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Zawsze pisz po nich kształt. Sama litera oznacza w Graphvizie zwykłą strzałkę, ale dot-engine ją
ignoruje.

## Starsze litery {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` to to samo co `o`, a `half` to samo co `l`. Możesz je zobaczyć w starych plikach, jako
`ediamond` i `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Kilka kształtów {#multiple}

<KeywordFacts ids="arrow:multiple" />

Napisz do czterech nazw jedna po drugiej. Pierwsza to ta przy węźle.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/doc/info/arrows.html), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
