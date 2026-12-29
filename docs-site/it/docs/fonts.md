---
description: Cambia il font, la sua dimensione e il suo colore
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Font

Il testo è nero, alto 14 punti e in Times, se non dici altrimenti.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Il grafo, i nodi e gli archi si impostano separatamente. Per usare un solo font dappertutto,
impostalo tre volte:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Per cambiare solo una parte di un'etichetta, vedi [il testo in stile HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Il nome di un font. Il font non fa parte del disegno: chi lo guarda deve averlo, altrimenti
ne vede un altro. Per un elenco, metti delle virgole tra i nomi, come in CSS. Viene usato il
primo presente.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` e `Oblique` dopo un trattino funzionano per i font che ogni stampante
PostScript possiede: tra questi Times, Helvetica e Courier. Per altri font, usa
un'[etichetta in stile HTML](./html-text) con `<B>` o `<I>`.

I nodi sono dimensionati in base alla larghezza del testo in quel font. Come dot-engine la
misura è spiegato in [Misurazione del testo](/it/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

La dimensione in punti. I nodi crescono con essa. Usa 1 o più: Graphviz tratta un numero più
piccolo come 1, e dot-engine non ancora.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Il colore del solo testo. Usa un nome, come `blue`, o un codice, come `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Due valori qui funzionano diversamente. `none` dà un testo nero, mentre Graphviz non disegna
alcun testo. Anche un elenco di colori dà un testo nero, con un avviso.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Come vengono scritti nell'SVG i nomi di tre vecchi font: Times, Helvetica e Courier. Con
`svg`, Helvetica diventa `sans-Serif` e Courier `monospace`. Senza, oppure con `ps` o `gd`,
il nome viene mantenuto e ne viene aggiunto uno generico: `Helvetica,sans-Serif`. Gli altri
font non cambiano.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Serve di rado.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/fontname/), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
