---
description: Tegn nettverk, og rett opp lengder og overlapp, steg for steg
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Veiledning: tegne nettverk

Datamaskiner i et nettverk, eller folk som kjenner hverandre, har ingen topp og ingen bunn.
For slike grafer finnes neato. Denne veiledningen viser hvordan du bruker den, og hvordan du
hjelper den når en tegning ikke er god ennå. Hvis DOT er nytt for deg, begynn med
[dine første tegninger](./tutorial-dot).

## En graf uten piler

Skriv `graph` i stedet for `digraph`, og `--` i stedet for `->`. `layout=neato` velger
motoren.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etiketter, former, farger og skrifttyper virker som i dot. Det finnes ingen nivåer, så
`rankdir` og `rank` gjør ingenting.

Du kan også utelate `layout` og velge motoren der du tegner grafen, slik eksemplene nedenfor
gjør. [Velge en layoutmotor](./engines) forteller hvordan.

## Fjærer

neato forestiller seg en fjær mellom hver av to noder. Jo flere kanter det trengs for å komme
fra den ene til den andre, desto lengre er fjæren. Deretter flytter den nodene til fjærene er
så avslappet som de kan bli. Så noder som ligger nær hverandre i grafen, ligger nær hverandre
i tegningen, og kantene har omtrent samme lengde.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Lengre og kortere kanter

`len` er lengden en kant bør ha, i tommer. Uten den er det `1`. Her er én kant dobbelt så
lang som de andre:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato kommer så nær den kan, men de andre fjærene trekker også.

En kant med `style=invis` tegnes ikke, men fjæren er der. Bruk en slik til å holde to noder
sammen, eller fra hverandre. `weight` på en kant gjør ingenting her, med mindre du også setter
`mode=KK`. Se [Lengde og vekt for kanter](./edge-length).

## En annen start

neato starter fra steder som ser tilfeldige ut, men som er de samme hver gang. Så samme tekst
gir samme tegning. Hvis kanter krysser hverandre uten at de behøver det, prøv en annen start:
et tall, eller `self`, som lager en rask layout først. Fjern `start=self` her, så krysser to
kanter hverandre:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Det er vanlig å prøve noen tall og beholde den beste tegningen.
[Mer om `start`](./positions#start).

## Faste plasser

`pos` sier hvor en node er, i tommer, først mot høyre og så oppover. Med `!` på slutten blir
noden der. neato finner plasser til de andre.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Bruk det til et kart, eller for å holde de viktige nodene der leserne venter å finne dem.
[Dine egne posisjoner](./positions) har mer.

## Noder oppå hverandre

neato ser på midten av hver node, ikke på størrelsen. Store etiketter kan da dekke hverandre.
`overlap=false` flytter nodene fra hverandre etterpå, og `sep` sier hvor mye plass det skal
være rundt dem.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Fjerne overlapp](./overlap) lister opp de andre måtene.

## Kanter rundt noder

Kantene er rette linjer, også der en node er i veien. Med `splines=true` går de rundt den. Det
krever noder som ikke overlapper: hvis de gjør det, sett `overlap=false` også.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kantruting](./routing) viser de andre typene linjer.

## Alt sammen

Denne tegningen viser hva en skole har i databasen sin: rektangler er ting, ellipser er det
som er kjent om dem, og romber sier hvordan de hører sammen.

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

## Veien videre

- **Mer enn noen hundre noder?** [sfdp](./sfdp) er laget for store grafer.
- **En ring, eller ringer rundt et sentrum?** Se [circo og twopi](./circo-twopi).
- **Finere kontroll:** [neato](./neato) har innstillingene for hvordan den søker, og når den
  stopper.
- **På ditt eget nettsted:** [Velge et programtillegg](./plugins).

Metoden er beskrevet i
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Denne veiledningen er tilpasset fra
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) av Stephen C. North,
en del av Graphviz-dokumentasjonen, lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
