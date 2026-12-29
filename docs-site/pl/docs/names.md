---
description: Zapisuj nazwy ze spacjami, długie łańcuchy znaków i komentarze
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nazwy, łańcuchy znaków i komentarze

Nazwy węzłów i wartości atrybutów podlegają tym samym regułom. Zwykłe słowo może stać tak,
jak jest. Wszystko inne trafia w cudzysłów.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Cudzysłów nigdy nie jest błędem. Jeśli nie masz pewności albo nazwy pisze program, ujmij w
cudzysłów wszystkie.

## Zwykłe słowa {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Litery, cyfry i `_`, ale bez cyfry na początku. Litery innych języków liczą się jako litery.

```dot sample
digraph {
  first_step -> café
}
```

Łącznik do nich nie należy: `a-b` to błąd, a `"a-b"` to nazwa.

## Liczby {#syntax-number}

<KeywordFacts ids="syntax:number" />

Liczba nie wymaga cudzysłowu. Może mieć znak minus i kropkę dziesiętną.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Nazwy są porównywane jako tekst, więc `1` i `1.0` to dwa węzły. Litera tuż po liczbie
rozdziela ją: `1a` daje ostrzeżenie i dwa węzły, `1` i `a`.

## W cudzysłowie {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Między cudzysłowami dozwolone jest wszystko. Cudzysłów wewnątrz nich zapisz jako `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` i `"a"` to ten sam węzeł: cudzysłowy nie są częścią nazwy. W
[etykiecie](./labels#type-escstring) znaczenie mają też inne połączenia z `\`.

## W stylu HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Wartość między `<` a `>` jest odczytywana jako tekst w stylu HTML. Jest przeznaczona dla
etykiet. Zobacz [tekst](./html-text) i [tabele](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Nawiasy są częścią tego, czym to jest: `<a>` i `"a"` to dwa węzły.

## Długie łańcuchy znaków {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Łańcuch znaków można rozłożyć na kilka wierszy na dwa sposoby. Połącz łańcuchy w
cudzysłowie za pomocą `+` albo zakończ wiersz znakiem `\` wewnątrz cudzysłowu. Żaden z tych
sposobów nie dodaje do tekstu podziału wiersza.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Spacje na początku następnego wiersza stają się częścią łańcucha, więc przy `+` łatwiej
utrzymać porządek.

## Komentarze dla czytelnika {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Takie same jak w C i w skryptach powłoki. `//` i `#` sięgają do końca wiersza, a `/* … */`
może mieć dowolną długość.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Wewnątrz cudzysłowu są zwykłym tekstem, więc adres internetowy w łańcuchu jest bezpieczny.

## Komentarze w wyniku {#comment}

<KeywordFacts ids="attribute:comment" />

Tekst trafia do SVG jako komentarz XML, obok węzła lub krawędzi. Na rysunku go nie widać.
Pomaga znaleźć miejsce w pliku.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/lang.html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
