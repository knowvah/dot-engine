---
description: Rita nätverk och rätta längder och överlappningar, steg för steg
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Handledning: rita nätverk

Datorer i ett nätverk, eller människor som känner varandra, har varken topp eller botten.
För sådana grafer finns neato. Den här handledningen visar hur du använder den, och hur du
hjälper den när en ritning inte är bra än. Om DOT är nytt för dig, börja med
[dina första ritningar](./tutorial-dot).

## En graf utan pilar

Skriv `graph` i stället för `digraph`, och `--` i stället för `->`. `layout=neato` väljer
motorn.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etiketter, former, färger och typsnitt fungerar som i dot. Det finns inga nivåer, så
`rankdir` och `rank` gör ingenting.

Du kan också utelämna `layout` och välja motorn där du ritar grafen, som exemplen nedan gör.
[Välja en layoutmotor](./engines) säger hur.

## Fjädrar

neato tänker sig en fjäder mellan varje par av noder. Ju fler kanter det krävs för att ta sig
från den ena till den andra, desto längre är fjädern. Sedan flyttar den noderna tills
fjädrarna är så avslappnade som de kan vara. Så noder som är nära varandra i grafen är nära
varandra i ritningen, och kanterna har ungefär samma längd.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Längre och kortare kanter

`len` är den längd som en kant ska ha, i tum. Utan det är den `1`. Här är en kant dubbelt så
lång som de andra:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato kommer så nära den kan, men de andra fjädrarna drar också.

En kant med `style=invis` ritas inte, men dess fjäder finns. Använd en sådan för att hålla
ihop två noder, eller hålla isär dem. En kants `weight` gör ingenting här, om du inte också
anger `mode=KK`. Se [Kanters längd och vikt](./edge-length).

## En annan start

neato startar från platser som ser slumpmässiga ut, men är desamma varje gång. Så samma text
ger samma ritning. Om kanter korsar varandra utan att behöva det, prova en annan start: ett
tal, eller `self`, som först gör en snabb layout. Ta bort `start=self` här, så korsar två
kanter varandra:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Det är normalt att prova några tal och behålla den bästa ritningen.
[Mer om `start`](./positions#start).

## Fasta platser

`pos` säger var en nod är, i tum, först åt höger och sedan uppåt. Med ett `!` på slutet
stannar noden där. neato hittar platser åt de andra.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Använd det för en karta, eller för att hålla de viktiga noderna där läsarna väntar sig dem.
[Dina egna positioner](./positions) har mer.

## Noder ovanpå varandra

neato ser till varje nods mittpunkt, inte till dess storlek. Stora etiketter kan då täcka
varandra. `overlap=false` flyttar isär noderna efteråt, och `sep` säger hur mycket plats som
ska lämnas runt dem.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Ta bort överlappningar](./overlap) räknar upp de andra sätten.

## Kanter runt noder

Kanter är raka linjer, också där en nod är i vägen. Med `splines=true` går de runt den. Det
kräver noder som inte överlappar: om de gör det, ange även `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kantdragning](./routing) visar de andra sorternas linjer.

## Allt tillsammans

Den här ritningen visar vad en skola har i sin databas: rektanglar är saker, ellipser är det
man vet om dem, och romber säger hur de hör ihop.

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

## Nästa steg

- **Fler än några hundra noder?** [sfdp](./sfdp) är gjord för stora grafer.
- **En ring, eller ringar runt ett centrum?** Se [circo och twopi](./circo-twopi).
- **Finare styrning:** [neato](./neato) har inställningarna för hur den söker, och när den
  slutar.
- **På din egen webbplats:** [Välja en insticksmodul](./plugins).

Metoden beskrivs i
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Den här handledningen bygger på
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) av Stephen C. North, en
del av Graphviz-dokumentationen, licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
