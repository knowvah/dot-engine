---
description: Rób węzły większe, mniejsze albo wszystkie jednakowe
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rozmiar węzłów

Węzeł jest tak duży, jak wymaga jego tekst, ale nie mniejszy niż `width` i `height`. Aby
wszystkie węzły miały ten sam rozmiar, ustaw te wartości tak duże, żeby zmieścił się każdy
tekst.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Rozmiary podaje się w **calach**, a cal to 72 punkty. Dotyczy to węzłów; niektóre
ustawienia klastrów używają punktów.

## width i height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Minimum, jakie zajmuje węzeł. Nadal rośnie, gdy tekst potrzebuje więcej. Aby uzyskać mały
węzeł, zmniejsz też tekst albo pomiń go za pomocą `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Okrąg, kwadrat i inne kształty foremne biorą dla obu wymiarów większą z tych dwóch wartości.

Na klastrze mają znaczenie tylko dla takiego, w którym nic nie ma, w fdp. Tam są podawane w
punktach.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Przy `true` węzeł ma dokładnie ustawiony rozmiar, nawet jeśli tekst się nie mieści. Tekst
wtedy wystaje i pojawia się ostrzeżenie.

Przy `fixedsize=shape` także obrys ma dokładnie ten rozmiar, ale układ zostawia miejsce na
tekst. Użyj tej wartości dla
małych symboli o długich nazwach. Nie ma ostrzeżenia.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Miejsce między tekstem a obrysem. Jedna liczba dotyczy wszystkich stron. Przy dwóch, jak w
`"0.5,0.1"`, pierwsza dotyczy lewej i prawej strony, a druga góry i dołu.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Mniejszy margines widać tylko wtedy, gdy pozwalają na to `width` i `height`, dlatego `c`
ustawia `width=0`.

Gdzie indziej znaczy co innego i ma inne jednostki:

- **Na klastrze:** miejsce między jego węzłami a obramowaniem, w punktach. Korzystają z
  niego tylko dot i fdp, i liczy się tylko pierwsza liczba.
- **Na grafie:** pusta przestrzeń wokół rysunku, w calach.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/docs/attrs/fixedsize/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
