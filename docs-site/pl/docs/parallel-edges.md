---
description: Narysuj kilka krawędzi między dwoma węzłami albo je połącz
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Krawędzie równoległe i wspólne

Napisz krawędź dwa razy, a będą dwie krawędzie. Aby mieć tylko jedną, użyj
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Nazwa krawędzi. Jeśli napiszesz krawędź ponownie z tym samym `key`, jest to ta sama krawędź i ją
zmieniasz. Bez `key` byłaby to druga.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Musi być na samej krawędzi; w `edge [key=x]` nic nie robi. W grafie `strict` nie może utworzyć
drugiej krawędzi.

## Kilka linii dla jednej krawędzi {#parallel}

<KeywordFacts ids="color:parallel" />

Lista kolorów, z `:` między nimi, rysuje po jednej linii dla każdego, obok siebie. Strzałka ma
pierwszy kolor.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` zostawia przerwę, co daje podwójną linię.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Łączy krawędzie, które przez pewien czas biegną w tę samą stronę. W dot dzielą ten fragment.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

We wszystkich silnikach dwie krawędzie między tymi samymi węzłami stają się jedną, która
zachowuje kolor pierwszej. W dot `a -> b` i `b -> a` stają się jedną linią z dwiema strzałkami.
Tam krawędzie z różnymi etykietami pozostają osobne.

## samehead i sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Krawędzie z tym samym `samehead` spotykają się w jednym punkcie tam, gdzie się kończą, a te
z tym samym `sametail` zaczynają się w jednym punkcie. Wartością jest dowolne słowo.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Zastępuje to [port](./ports) na tym końcu.
