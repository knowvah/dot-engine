---
description: Od dwóch węzłów do klastrów i rekordów, krok po kroku
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Samouczek: pierwsze rysunki

Ten samouczek zaczyna się od dwóch węzłów, a kończy klastrami, tabelami i dużym rysunkiem.
Nie musisz nic wiedzieć o DOT. Po drodze zmieniaj przykłady: rysunek nadąża za zmianami, a
**Resetuj** przywraca przykład.

## Pierwszy graf

Rysunek kroków, wywołań albo zależności ma kierunek, więc zaczyna się od `digraph`, od
„directed graph”, czyli grafu skierowanego. Strzałka tworzy krawędź z jednego węzła do
drugiego.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Nie podałeś, gdzie cokolwiek ma trafić. Zrobił to silnik układu, dot: umieszcza początek
krawędzi nad jej końcem. Węzeł istnieje, gdy tylko go nazwiesz.

Łańcuch oszczędza pisania, a nawiasy klamrowe prowadzą do kilku węzłów naraz:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Ostatni wiersz prowadzi z powrotem na początek. dot odwraca taką krawędź, gdy wyznacza
poziomy, a strzałkę rysuje we właściwą stronę. Więcej o tym, co może zawierać plik:
[Grafy, węzły i krawędzie](./graphs).

## Nazwy i etykiety

Nazwa to jedno słowo albo tekst w cudzysłowie. Rysunek pokazuje nazwę, chyba że ustawisz
`label`. Wtedy nazwa może być krótka, a dwa węzły mogą pokazywać ten sam tekst.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atrybuty takie jak `label` wpisuje się w nawiasach kwadratowych, po węźle albo krawędzi.
`\n` w etykiecie zaczyna nowy wiersz. Resztę opisują [Etykiety](./labels).

## Kształty i kolory

`shape` zmienia obrys, `style` sposób jego rysowania, a `color` kolor. Kilka atrybutów
umieść w tych samych nawiasach.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Aby ustawić coś dla wszystkich węzłów, napisz `node [...]`, a dla wszystkich krawędzi
`edge [...]`. Dotyczy to tego, co pojawia się **później**: tutaj `szkic` pojawił się za
wcześnie, żeby być prostokątem.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Używaj niewielu kolorów i zmieniaj jedną rzecz naraz. Na ciemnym wypełnieniu łatwiej czytać
przy `fontcolor=white`. Wszystko, co jest do wyboru: [Kształty węzłów](./shapes),
[Linie i rogi](./line-styles), [Groty strzałek](./arrows) i [Kolory](./colors).

## Od lewej do prawej

Atrybut w osobnym wierszu dotyczy całego grafu. `rankdir=LR` sprawia, że rysunek biegnie w
prawo, co często pasuje do długich etykiet.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Węzły na jednym poziomie

dot umieszcza węzły na poziomach, zwanych rangami. Aby węzły stały obok siebie, ujmij je w
nawiasy klamrowe z `rank=same`. Tak działa oś czasu: lata tworzą łańcuch, a każde
wydarzenie ma tę samą rangę co jego rok.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Więcej o tym: [Rangi](./ranks).

## Klastry

Aby narysować ramkę wokół wybranych węzłów, umieść je w `subgraph`, którego nazwa zaczyna
się od `cluster`. Przy każdej innej nazwie ramki nie ma. `labeljust=l` umieszcza tytuły po
lewej, z dala od krawędzi.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Krawędź może też kończyć się na ramce. Ustaw `compound=true`, poprowadź krawędź do węzła w
środku i podaj nazwę klastra w `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Więcej: [Klastry](./clusters) i [Krawędzie do klastrów](./cluster-edges).

## Węzły z polami

Węzeł z `shape=record` jest dzielony przy każdym `|` swojej etykiety. Nadaj polu nazwę w
`<…>`, a krawędź będzie mogła się na nim kończyć: napisz węzeł, dwukropek i pole.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` sprawia, że węzły są tak niskie, jak pozwala na to ich tekst. Aby nadać kolory
pojedynczym komórkom albo mieć komórki obejmujące kilka wierszy, zapisz etykietę jako
[tabelę](./html-tables). Zobacz też [Rekordy](./records) i
[Gdzie krawędzie dotykają węzła](./ports).

## Gdy rysunek rośnie

To większy graf, z klastrami, wspólnym wyglądem i krawędziami między częściami:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Gdy na rysunku robi się ciasno, pomagają:

- **Miejsce.** `nodesep` to odstęp między węzłami, `ranksep` to odstęp między rangami.
  Zobacz [Odstępy](./spacing).
- **Proste linie główne.** Krawędź z dużym `weight` pozostaje krótka i prosta. Zobacz
  [Długość i waga krawędzi](./edge-length#weight).
- **Mniej linii.** `concentrate=true` łączy krawędzie biegnące obok siebie. Zobacz
  [Krawędzie równoległe i wspólne](./parallel-edges#concentrate).
- **Największy rozmiar.** Z `size="6,4"` większy rysunek jest pomniejszany, aż zmieści się
  w 6 na 4 cale, razem z tekstem. Zobacz [Rozmiar rysunku](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Zmieniaj niewiele i za każdym razem patrz na rysunek. dot działa najlepiej przy niewielu
regułach, a jedna krawędź więcej może przesunąć wszystko. Pracuje w czterech krokach, co
pomaga zrozumieć, co może zrobić dany atrybut:

1. Nadaje każdemu węzłowi rangę. Liczą się tu `rank`, `minlen` i `constraint`.
2. Porządkuje węzły każdej rangi tak, żeby przecinało się mało krawędzi.
3. Wyznacza miejsca i utrzymuje krawędzie krótkie. Liczą się tu `weight` i `nodesep`.
4. Rysuje krawędzie wokół węzłów. O tym, jak, decyduje `splines`.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
wyjaśnia je w całości.

## Co dalej

- W przypadku sieci albo czegokolwiek bez kierunku przejdź do
  [samouczka neato](./tutorial-neato).
- Aby znaleźć słowo kluczowe, zobacz [Słowa kluczowe od A do Z](./a-z).
- Aby umieścić rysunki na własnej witrynie, zobacz [Wybór wtyczki](./plugins). Aby tworzyć
  je we własnym kodzie, zobacz [Pierwsze kroki](/pl/guide/getting-started).

*Ten samouczek jest oparty na
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf), którego autorami są
Emden R. Gansner, Eleftherios Koutsofios i Stephen North, część dokumentacji Graphviz,
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
