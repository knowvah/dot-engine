---
description: Tegn netværk, og ret længder og overlap, trin for trin
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vejledning: tegne netværk

Computere i et netværk, eller mennesker, der kender hinanden, har ingen top og ingen bund.
Til sådanne grafer findes neato. Denne vejledning viser, hvordan du bruger det, og hvordan du
hjælper det, når en tegning endnu ikke er god. Hvis DOT er nyt for dig, så begynd med
[dine første tegninger](./tutorial-dot).

## En graf uden pile

Skriv `graph` i stedet for `digraph`, og `--` i stedet for `->`. `layout=neato` vælger
motoren.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etiketter, former, farver og skrifttyper virker, som de gør i dot. Der er ingen niveauer, så
`rankdir` og `rank` gør ingenting.

Du kan også udelade `layout` og vælge motoren dér, hvor du tegner grafen, sådan som
eksemplerne nedenfor gør. [Vælge en layoutmotor](./engines) forklarer hvordan.

## Fjedre

neato forestiller sig en fjeder mellem hver to knuder. Jo flere kanter der skal til for at
komme fra den ene til den anden, jo længere er fjederen. Derefter flytter det knuderne, indtil
fjedrene er så afslappede, som de kan blive. Så knuder, der er tæt på hinanden i grafen, er
tæt på hinanden i tegningen, og kanterne har omtrent samme længde.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Længere og kortere kanter

`len` er den længde, en kant bør have, i tommer. Uden den er det `1`. Her er en kant dobbelt
så lang som de andre:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato kommer så tæt på, som det kan, men de andre fjedre trækker også.

En kant med `style=invis` tegnes ikke, men dens fjeder er der. Brug en til at holde to knuder
sammen eller adskilt. En kants `weight` gør ingenting her, medmindre du også sætter
`mode=KK`. Se [Kanters længde og vægt](./edge-length).

## En anden start

neato starter fra steder, der ser tilfældige ud, men er de samme hver gang. Så den samme
tekst giver den samme tegning. Hvis kanter krydser hinanden, uden at de behøver det, så prøv
en anden start: et tal, eller `self`, som først laver et hurtigt layout. Fjern `start=self`
her, og to kanter krydser hinanden:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Det er normalt at prøve nogle få tal og beholde den bedste tegning.
[Mere om `start`](./positions#start).

## Faste steder

`pos` siger, hvor en knude er, i tommer, først mod højre og så opad. Med et `!` til sidst
bliver knuden dér. neato finder steder til de andre.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Brug det til et kort, eller til at holde de vigtige knuder dér, hvor læserne venter dem.
[Dine egne positioner](./positions) har mere.

## Knuder oven på hinanden

neato ser på midten af hver knude, ikke på dens størrelse. Store etiketter kan derfor dække
hinanden. `overlap=false` flytter knuderne fra hinanden bagefter, og `sep` siger, hvor meget
plads der skal være omkring dem.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Fjerne overlap](./overlap) viser de andre måder.

## Kanter uden om knuder

Kanter er rette linjer, også hvor en knude er i vejen. Med `splines=true` går de uden om den.
Det kræver knuder, der ikke overlapper: hvis de gør det, så sæt også `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kantføring](./routing) viser de andre slags linjer.

## Det hele samlet

Denne tegning viser, hvad en skole gemmer i sin database: rektangler er ting, ellipser er det,
man ved om dem, og romber siger, hvordan de hører sammen.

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

## Næste skridt

- **Mere end nogle få hundrede knuder?** [sfdp](./sfdp) er lavet til store grafer.
- **En ring, eller ringe omkring et centrum?** Se [circo og twopi](./circo-twopi).
- **Finere styring:** [neato](./neato) har indstillingerne for, hvordan det søger, og hvornår
  det stopper.
- **På dit eget websted:** [Vælge et plugin](./plugins).

Metoden er beskrevet i
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Denne vejledning er bearbejdet efter
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) af Stephen C. North,
en del af Graphviz-dokumentationen, udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
