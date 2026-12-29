---
description: Powiedz, gdzie mają być węzły, i tylko rysuj
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Własne pozycje

Możesz ustalić niektóre węzły i pozwolić silnikowi rozmieścić pozostałe. Możesz też podać
wszystkie pozycje, a dot-engine tylko rysuje.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Gdzie jest środek węzła: `x,y`, z `y` skierowanym w górę. Jednostka zależy od silnika.

- W **neato** i **fdp** są to cale. Węzeł tam zaczyna, ale się przesuwa. Z `!` na końcu zostaje.
- W **nop** są to punkty, a węzeł nigdy się nie przesuwa.

Pozostałe silniki to ignorują. Rysunek jest przesuwany tak, aby zaczynał się w lewym dolnym
rogu, więc liczą się tylko odległości.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Na krawędzi `pos` przechowuje punkty jej linii. Czyta to tylko `nop2`.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

To samo co `!`, ale dla wielu węzłów naraz.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Ile twoich jednostek składa się na cal. Z `72` możesz pisać punkty.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop i nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Dwie nazwy jednego silnika. Zostawia wszystkie węzły tam, gdzie są, i tylko znajduje linie dla
krawędzi. Używaj go dla grafu, który ma już układ, jak w wyjściu [`dot`](./formats#dot). Jeśli
węzeł nie ma `pos`, jest to błąd.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

To samo w Graphvizie to `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Zachowuje też linie krawędzi i miejsca etykiet, jeśli graf je ma. To samo co `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Zostawia liczby bez zmian zamiast przesuwać rysunek do lewego dolnego rogu. W dot-engine robi to
tylko `nop`; neato to ignoruje, choć w Graphvizie nie. Widać to w formatach tekstowych, w których
są pozycje.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Gdzie są węzły, zanim silnik zacznie. Inny start może dać inny rysunek. Jeśli twój wygląda na
splątany, spróbuj kilku liczb.

- **Liczba** rozrzuca węzły. Ta sama liczba daje ten sam rysunek.
- **`regular`** umieszcza je na okręgu.
- **`self`** sprawia, że neato sam znajduje start.
- **`random`**: w Graphvizie za każdym razem inny rysunek. W dot-engine jest to zawsze ten sam.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Obraca rysunek tak, aby pierwsza krawędź leżała poziomo, z pierwszym węzłem po lewej. Liczba to
kąt, który zamiast tego dostaje ta krawędź.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim i dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Ile wymiarów ma układ. Z `3` silnik ma więcej miejsca na rozplątanie grafu, a ty widzisz wynik
z góry. `dimen` to liczba wymiarów zachowywanych na wyjściu. Jeśli ustawisz tylko `dimen`, liczy
się dla obu.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

Trzecia współrzędna, dla `dim=3`. Jest zapisywana na wyjściu, ale rysunek jej nie pokazuje.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/pos/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
