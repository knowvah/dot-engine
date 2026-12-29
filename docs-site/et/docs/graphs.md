---
description: Kirjutage graaf ja saage teada, mis on DOT-failis
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graafid, sõlmed ja servad

DOT-fail kirjeldab üht graafi. Te nimetate sõlmed ja ütlete, millised on ühendatud.
Paigutusmootor otsustab, kuhu kõik läheb.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Sõlme ei pea enne kasutamist välja kuulutama: see on olemas kohe, kui te seda nimetate.
Reavahetused ja tühikud ei tähenda midagi, ka mitte semikoolon lause lõpus.

## Suunatud või suunamata {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Iga fail algab ühega kahest sõnast. Graafis `digraph` on servadel suund, need kirjutatakse
`->` ja saavad nooleotsa. Graafis `graph` neil suunda ei ole ja need kirjutatakse `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Neid kaht ei segata: `->` graafis `graph` on viga, ja samuti `--` graafis `digraph`.

Graafile võib anda nime, nagu lauses `digraph family { … }`. Nime joonisel ei näidata. Neid
sõnu võib kirjutada suurte või väikeste tähtedega. Sõlmede nimesid aga mitte: `a` ja `A`
on kaks sõlme.

## Sõlmed {#syntax-node}

<KeywordFacts ids="syntax:node" />

Üksik nimi on sõlm. Nimi on ühtlasi selle tekst, kui te ei anna sellele
[silti](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Sõlme uuesti nimetamine ei tee uut. See on sama sõlm ja te saate sellele midagi lisada.

Sõnadel `node`, `edge`, `graph`, `digraph`, `subgraph` ja `strict` on oma tähendus. Et
kasutada mõnda neist nimena, [pange see jutumärkidesse](./names#syntax-quoted-string).

## Mitu sõlme korraga {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Kui sõlmede vahel on komad, lähevad järgnevad atribuudid neile kõigile. Graphvizi
dokumentatsioon seda ei maini.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Servad {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Serv ühendab kaht sõlme. Kui kirjutate selle kaks korda, joonistatakse see kaks korda;
`strict` hoiab selle ära. Serv võib ka alata ja lõppeda samas sõlmes.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Ahelad {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Sõlmede rida, kus iga kahe vahel on operaator, teeb kõik servad ühe lausega. Lõpus olevad
atribuudid lähevad ahela igale servale.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Rühmad {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Looksulud tähistavad kõiki neis olevaid sõlmi. Serv rühmast rühma ühendab ühe iga sõlme
teise iga sõlmega.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Lubab kahe sõlme vahel ühe serva kummaski suunas. Kui kirjutate serva uuesti, lähevad selle
atribuudid olemasolevale servale. See aitab, kui faili kirjutab programm, mis võib ennast
korrata.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Tühi graaf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graaf, milles pole midagi, on lubatud. Ka joonis on tühi. Alustamiseks tippige looksulgude
vahele mõni nimi.

```dot sample
graph {
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/lang.html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
