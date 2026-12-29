---
description: Skift skrifttypen, dens størrelse og dens farve
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Skrifttyper

Tekst er sort, 14 punkter høj og i Times, medmindre du siger andet.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Grafen, knuder og kanter indstilles hver for sig. Vil du bruge én skrifttype overalt, så
angiv den tre gange:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Vil du kun ændre en del af en etiket, så se [HTML-lignende tekst](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Navnet på en skrifttype. Den er ikke en del af tegningen: den, der ser på den, skal have
skrifttypen, ellers ser de en anden. Til en liste sætter du kommaer mellem navnene, som i
CSS. Den første, der findes, bruges.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` og `Oblique` efter en bindestreg virker for de skrifttyper, som enhver
PostScript-printer har: blandt andre Times, Helvetica og Courier. Til andre skrifttyper
skal du bruge en [HTML-lignende etiket](./html-text) med `<B>` eller `<I>`.

Knuder får størrelse efter tekstens bredde i den skrifttype. Hvordan dot-engine måler den,
står i [Tekstmåling](/da/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Størrelsen i punkter. Knuder vokser med den. Brug 1 eller mere: Graphviz regner et mindre
tal som 1, og det gør dot-engine ikke endnu.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Kun tekstens farve. Brug et navn, som `blue`, eller en kode, som `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

To værdier virker anderledes her. `none` giver sort tekst, hvor Graphviz slet ikke tegner
nogen tekst. En liste af farver giver også sort tekst, med en advarsel.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hvordan navnene på tre gamle skrifttyper skrives ind i SVG'en: Times, Helvetica og Courier.
Med `svg` bliver Helvetica til `sans-Serif` og Courier til `monospace`. Uden den, eller med
`ps` eller `gd`, beholdes navnet, og der tilføjes et generelt: `Helvetica,sans-Serif`.
Andre skrifttyper ændres ikke.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Du får sjældent brug for den.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/fontname/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
