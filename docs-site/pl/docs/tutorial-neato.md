---
description: Rysuj sieci oraz poprawiaj długości i nakładanie się, krok po kroku
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Samouczek: rysowanie sieci

Komputery w sieci albo ludzie, którzy się znają, nie mają ani góry, ani dołu. Do takich grafów
służy neato. Ten samouczek pokazuje, jak go używać i jak mu pomóc, gdy rysunek nie jest jeszcze
dobry. Jeśli DOT to dla ciebie nowość, zacznij od [pierwszych rysunków](./tutorial-dot).

## Graf bez strzałek

Napisz `graph` zamiast `digraph` oraz `--` zamiast `->`. `layout=neato` wybiera silnik.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etykiety, kształty, kolory i czcionki działają tak jak w dot. Nie ma poziomów, więc `rankdir`
i `rank` nic nie robią.

Możesz też pominąć `layout` i wybrać silnik tam, gdzie rysujesz graf, tak jak w poniższych
przykładach. Jak to zrobić, opisuje strona [Wybór silnika układu](./engines).

## Sprężyny

neato wyobraża sobie sprężynę między każdymi dwoma węzłami. Im więcej krawędzi trzeba, aby
dojść od jednego do drugiego, tym dłuższa sprężyna. Potem przesuwa węzły, aż sprężyny będą tak
rozluźnione, jak to możliwe. Dzięki temu węzły bliskie w grafie są bliskie na rysunku,
a krawędzie mają mniej więcej tę samą długość.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Dłuższe i krótsze krawędzie

`len` to długość, jaką krawędź powinna mieć, w calach. Bez niego wynosi ona `1`. Tutaj jedna
krawędź jest dwa razy dłuższa od pozostałych:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato zbliża się do tego, jak tylko może, ale pozostałe sprężyny też ciągną.

Krawędź z `style=invis` nie jest rysowana, ale jej sprężyna istnieje. Użyj takiej, aby trzymać
dwa węzły razem albo osobno. Atrybut `weight` krawędzi nic tutaj nie robi, chyba że ustawisz
też `mode=KK`. Zobacz [Długość i waga krawędzi](./edge-length).

## Inny start

neato zaczyna od miejsc, które wyglądają na losowe, ale za każdym razem są takie same. Dlatego
ten sam tekst daje ten sam rysunek. Jeśli krawędzie przecinają się, choć nie muszą, spróbuj
innego startu: liczby albo `self`, które najpierw tworzy szybki układ. Usuń stąd `start=self`,
a dwie krawędzie się przetną:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

To normalne, że próbuje się kilku liczb i zostawia najlepszy rysunek.
[Więcej o `start`](./positions#start).

## Stałe miejsca

`pos` mówi, gdzie jest węzeł, w calach, najpierw w prawo, a potem w górę. Z `!` na końcu węzeł
zostaje w tym miejscu. neato znajduje miejsca dla pozostałych.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Używaj tego do mapy albo po to, aby ważne węzły były tam, gdzie czytelnicy się ich spodziewają.
Więcej znajdziesz na stronie [Własne pozycje](./positions).

## Węzły jeden na drugim

neato patrzy na środek każdego węzła, a nie na jego rozmiar. Duże etykiety mogą się wtedy
nawzajem zakrywać. `overlap=false` rozsuwa potem węzły, a `sep` mówi, ile miejsca zostawić
wokół nich.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

Inne sposoby wymienia strona [Usuwanie nakładania się](./overlap).

## Krawędzie omijające węzły

Krawędzie są liniami prostymi, także tam, gdzie węzeł stoi na drodze. Z `splines=true` omijają
go. Wymaga to węzłów, które się nie nakładają: jeśli się nakładają, ustaw też `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

Inne rodzaje linii pokazuje strona [Prowadzenie krawędzi](./routing).

## Wszystko razem

Ten rysunek pokazuje, co szkoła przechowuje w swojej bazie danych: prostokąty to rzeczy, elipsy
to to, co o nich wiadomo, a romby mówią, jak są ze sobą powiązane.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Co dalej

- **Więcej niż kilkaset węzłów?** [sfdp](./sfdp) jest stworzony do dużych grafów.
- **Pierścień albo pierścienie wokół środka?** Zobacz [circo i twopi](./circo-twopi).
- **Dokładniejsza kontrola:** strona [neato](./neato) opisuje ustawienia tego, jak szuka
  i kiedy przestaje.
- **Na własnej witrynie:** [Wybór wtyczki](./plugins).

Metodę opisuje praca
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Ten samouczek jest oparty na
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) autorstwa Stephena C.
Northa, części dokumentacji Graphviz, udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
