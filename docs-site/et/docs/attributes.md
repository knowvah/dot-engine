---
description: Määrake atribuut ühele asjale või kõigele järgnevale
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Atribuutide määramine

Kõik, mis puudutab graafi välimust, on atribuut: nimi ja väärtus. Selle saab määrata
üksikule sõlmele või servale, kõigile järgnevatele või kogu graafile.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Atribuuti, mida Graphviz ei tunne, eiratakse ilma hoiatuseta. Kui midagi ei juhtu,
kontrollige kirjapilti. Atribuutide nimed on tõstutundlikud: `color` töötab, `Color` mitte.

## Ühele sõlmele või servale {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Pange atribuudid nurksulgudesse sõlme või serva järele. Nende vahele käib koma, semikoolon
või lihtsalt tühik.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Kui määrate sama atribuudi kaks korda, loeb viimane.

## Mitu loendit {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Mitu loendit üksteise järel teevad sama mis üks pikk loend. DOT-i kirjutavatele
programmidele on see lihtsam.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Kõigele järgnevale {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` määrab atribuudid kõigile sõlmedele, `edge [ … ]` kõigile servadele ning
`graph [ … ]` graafile ja selle klastritele.

Need kehtivad **sellest reast alates**. Juba olemasolevad sõlmed ja servad ei muutu. Siin
tehakse `a` enne seda rida ja see jääb selliseks, nagu oli.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

See, mille määrate ühele sõlmele või servale, on ülimuslik selle suhtes, mille määrate
kõigile.

## Graafile endale {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Ilma sulgudeta kuulub atribuut graafile või klastrile, mille sisse te selle kirjutate.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Klaster võtab üle atribuudid, mis graafil on klastri alguse hetkel. Seega värvib `color=red`
faili alguses ka sellest allpool olevate klastrite äärised.

## Ainult ühes osas {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

See, mille määrate kõigile ploki `subgraph` sees, lõpeb selle sulgeva looksuluga. Kasutage
plokki mõne sõlme kujundamiseks. Ise see midagi ei joonista, välja arvatud juhul, kui see on
[klaster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Sõna `subgraph` ja nimi on valikulised: `{ node [shape=box]; a; b }` teeb sama. Juba
olemasolev sõlm säilitab oma välimuse, kui nimetate selle alamgraafis uuesti.

## Jah või ei {#type-bool}

<KeywordFacts ids="type:bool" />

Sisse või välja lülitatavad atribuudid võtavad väärtusi `true` ja `false`. Töötavad ka
`yes`, `no` ja täisarvud, kus `0` tähendab väljas. Kõik muu, näiteks `on`, loetakse
väärtuseks `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/lang.html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
