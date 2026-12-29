---
description: Valige sõlmele kuju
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sõlmede kujud

Sõlm on ellips, kuni te ütlete teisiti. Määrake `shape` ühele sõlmele või kõigile lausega
`node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Veel kujusid on omaette lehtedel:
[failid, andmebaasid ja komponendid](./symbol-shapes),
[sünteetiline bioloogia](./biology-shapes), [hulknurgad](./polygons),
[kirjed](./records) ja [tabelid](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Sõlm kasvab, kuni selle tekst mahub kontuuri sisse. Seetõttu lähevad kaldus külgedega
kujud, näiteks kolmnurk või täht, palju suuremaks kui sama tekstiga ristkülik.
[Sõlmede suurus](./node-size) näitab, kuidas seda muuta.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Kirjutage nimed täpselt nii, nagu need siin on: `Box` ei ole `box`. Olematu nime korral
saate ristküliku ja hoiatuse.

## Ristkülikud {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` ja `rectangle` on ühe kuju kolm nime. Kujul `square` on võrdse pikkusega
küljed, seega läheb see sama kõrgeks, kui lai on selle tekst.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Ümarad kujud {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` on kuju `ellipse` teine nimi. Kuju `egg` on alt laiem.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Kolmnurgad ja rombid {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` nimes tähendab tagurpidi. Rombi kasutatakse sageli otsuse tähistamiseks.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Neli kaldus külge {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Vooskeemides kasutatakse rööpkülikut sageli sisendi ja väljundi jaoks.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Viis kuni kaheksa külge {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Kui vajate rohkem külgi või kaldus hulknurka, vaadake lehte [oma hulknurgad](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Majad ja tähed {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Kontuurita {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` ja `none` on sama asi: ainult tekst koos ruumiga selle ümber, mis oleks
ristkülikul. Kujul `plain` ei ole selle ümber ruumi üldse, seega tulevad servad kuni
tekstini. Kasutage seda [tabelite](./html-tables) jaoks. `underline` joonistab ühe joone
alla.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Ühel juhul tuleb kontuur tagasi: määranguga [`style=filled`](./fills#filled) on taustaks
täidetud ristkülik.

## point {#point}

<KeywordFacts ids="shape:point" />

Väike täpp kohta, kus servad kohtuvad või graaf algab. See ei näita oma silti. Suurendamiseks
määrake `width`. Kui määrate ka `height`, loeb neist kahest väiksem.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Mitu kontuuri {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Olekumasinate diagrammid kasutavad lõpu jaoks topeltringi. Et anda teisele kujule teine
kontuur, kasutage atribuuti [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Lisajoontega kontuurid {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Need algavad suure tähega `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
