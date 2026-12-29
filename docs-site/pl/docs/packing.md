---
description: Ułóż części grafu, który jest niespójny
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rozmieszczanie osobnych części

Graf może mieć części, których nie łączy żadna krawędź. dot układa je obok siebie. Pozostałe
silniki obliczają układ każdej części osobno, a potem zsuwają je razem.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Z `true` dot także upakowuje części. Liczba to miejsce wokół każdej części, w punktach, i również
włącza upakowywanie.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Sposób składania części razem. W dot także włącza upakowywanie.

- **`node`** dopasowuje do siebie kształty części.
- **`clust`** dodatkowo zachowuje klastry w całości.
- **`graph`** traktuje każdą część jako prostokąt.
- **`array`** umieszcza części w tabeli.

Pisz `"node"` i `"graph"` w cudzysłowie, ponieważ te dwa to słowa kluczowe.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Po `array_` możesz napisać litery, a potem liczbę:

| Znak | Znaczenie |
|---|---|
| liczba | Tyle kolumn albo wierszy z `c` |
| `c` | Wypełniaj tabelę kolumna po kolumnie |
| `t`, `b` | Wyrównaj do góry albo do dołu wiersza |
| `l`, `r` | Wyrównaj do lewej albo do prawej strony kolumny |
| `u` | Użyj kolejności z `sortv` |
| `i` | Zachowaj kolejność z danych wejściowych |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Miejsce w tabeli, dla `packmode=array_u`. Mniejsze liczby są pierwsze. W osage zapisz je na
węzłach i klastrach.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attr-types/packMode/), udostępnianej na
licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
