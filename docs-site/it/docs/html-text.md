---
description: Mescola grassetto, colori e dimensioni in una sola etichetta
sourceHash: c9d266c7c21df3d43ba274b5d64214f7c6d23d7c1768138a9632a71296418ffe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichette in stile HTML: testo

Un'etichetta tra `<` e `>` anziché tra virgolette può cambiare aspetto da una parola
all'altra.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

A che cosa fare attenzione:

- Assomiglia soltanto a HTML. Gli elementi di questa pagina e quelli per le
  [tabelle](./html-tables) sono tutti quelli che esistono.
- Chiudi ogni elemento: `<BR/>`, non `<BR>`.
- Scrivi `&`, `<` e `>` nel testo come `&amp;`, `&lt;` e `&gt;`.
- `\n` e gli altri codici con una barra rovesciata non funzionano. Usa `<BR/>`.

Dopo uno sbaglio, il nodo viene disegnato senza la sua etichetta, e c'è un errore. Il comando
`dot` di Graphviz non disegna proprio nulla.

## Grassetto, corsivo e linee {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Grassetto, corsivo, una linea sotto, sopra o attraverso il testo. Puoi metterne uno dentro
l'altro.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Testo in basso e in alto {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Sposta il testo in basso o in alto. Il testo non diventa più piccolo. Per questo, mettigli
attorno un `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nuove righe {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` dice dove va la riga che lì **finisce**. Perciò mettine uno anche alla fine
dell'ultima riga.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Un'interruzione di riga nel file DOT in sé non si vede, ma gli spazi all'inizio della riga
successiva sì. Quindi non far rientrare il testo.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Cambia il colore, il font o la dimensione di ciò che contiene. Ciò che ometti resta com'è
attorno.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Commenti {#comment}

<KeywordFacts ids="html:comment" />

Il testo tra `<!--` e `-->` viene omesso.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html#html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
