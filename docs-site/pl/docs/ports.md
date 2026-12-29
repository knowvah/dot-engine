---
description: Zacznij lub zakończ krawędź na boku albo polu
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gdzie krawędzie dotykają węzła

Krawędź wskazuje na środek węzła i kończy się na jego obramowaniu. Możesz zamiast tego
poprowadzić ją do jednego boku albo do pola [rekordu](./records) czy komórki
[tabeli](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port i node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Napisz miejsce po nazwie węzła, z dwukropkiem:

- **`a:e`**, bok: `n`, `e`, `s` i `w` to góra, prawa strona, dół i lewa strona, a `ne`, `se`,
  `sw` i `nw` to rogi.
- **`a:x`**, pole albo komórka, według nazwy, którą tam ma.
- **`a:x:e`**, bok pola albo komórki.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Jeszcze dwa znaki mogą zastąpić bok. `c` to środek. Z `_`, który jest wartością domyślną,
krawędź idzie do najbliższego wolnego boku pola albo do środka węzła.

Bok zachowuje swoje miejsce, gdy obracasz rysunek przez [`rankdir`](./direction): `n` to zawsze
góra. Jeśli nie ma takiego portu, pojawia się ostrzeżenie, a krawędź idzie do węzła.

Z [`splines=ortho`](./routing#splines) krawędzie nie idą do portów ani boków.

## headport i tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

To samo w postaci atrybutów: `headport` to miejsce, gdzie krawędź się kończy, a `tailport`, gdzie
się zaczyna. Użyj ich, aby ustawić bok dla wielu krawędzi naraz.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Bez węzła pole i bok zapisuje się jako `headport="x:e"`. Jeśli krawędź ma oba, `headport` ma
pierwszeństwo przed bokiem po nazwie.

## headclip i tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Z `false` krawędź nie jest przycinana na obramowaniu, lecz biegnie dalej do środka węzła.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Nic nie robi na końcu, dla którego wybrano bok.
