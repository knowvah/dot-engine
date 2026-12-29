---
description: Endre skrifttypen, størrelsen og fargen
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Skrifttyper

Teksten er svart, 14 punkt høy og i Times, med mindre du sier noe annet.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Grafen, noder og kanter settes hver for seg. For å bruke én skrifttype overalt setter du
den tre ganger:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

For å endre bare en del av en etikett, se [HTML-lignende tekst](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Navnet på en skrifttype. Den er ikke en del av tegningen: den som ser på tegningen, må ha
skrifttypen, ellers ser vedkommende en annen. For en liste setter du komma mellom navnene,
som i CSS. Den første som finnes, brukes.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` og `Oblique` etter en bindestrek virker for skrifttypene som hver
PostScript-skriver har: Times, Helvetica og Courier er blant dem. For andre skrifttyper
bruker du en [HTML-lignende etikett](./html-text) med `<B>` eller `<I>`.

Nodene får størrelse etter bredden på teksten i den skrifttypen. Hvordan dot-engine måler
den, står i [Tekstmåling](/no/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Størrelsen i punkt. Nodene vokser med den. Bruk 1 eller mer: Graphviz tar et mindre tall
som 1, og det gjør ikke dot-engine ennå.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Fargen bare på teksten. Bruk et navn, som `blue`, eller en kode, som `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

To verdier virker annerledes her. `none` gir svart tekst, der Graphviz ikke tegner noen
tekst i det hele tatt. En liste med farger gir også svart tekst, med en advarsel.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hvordan navnene på tre gamle skrifttyper skrives inn i SVG-en: Times, Helvetica og Courier.
Med `svg` blir Helvetica til `sans-Serif` og Courier til `monospace`. Uten den, eller med
`ps` eller `gd`, beholdes navnet, og et generelt navn legges til: `Helvetica,sans-Serif`.
Andre skrifttyper endres ikke.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Du trenger den sjelden.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/fontname/), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
