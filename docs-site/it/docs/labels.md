---
description: Scrivi il testo di un nodo, di un arco o di un grafo
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichette

Un'etichetta è il testo che vedi. Un nodo mostra il suo nome finché non gliene dai una. Gli
archi, i cluster e il grafo non ne hanno una propria.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Così i nodi possono avere nomi brevi, facili da scrivere, ed etichette lunghe.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Il testo ha due forme possibili. Tra virgolette, è testo semplice, con i codici descritti qui
sotto. Tra `<` e `>`, è [in stile HTML](./html-text), e alcune sue parti possono essere in
grassetto o avere un altro colore.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lascia il nodo vuoto. In un [record](./records), l'etichetta divide anche il nodo
in campi.

## Nuove righe {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Ci sono tre codici per una nuova riga. Dicono anche dove va la riga che lì **finisce**: `\n`
al centro, `\l` a sinistra e `\r` a destra.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Per un testo tutto a sinistra, termina con `\l` anche l'ultima riga. Senza, l'ultima riga è
al centro.

Il testo non viene mai spezzato in righe al posto tuo. Un'etichetta lunga produce un nodo
largo.

## Nomi nel testo {#type-escstring}

<KeywordFacts ids="type:escString" />

Alcuni codici stanno al posto di un nome. Imposta un'etichetta del genere una sola volta, per
tutti i nodi o gli archi, e ognuno mostra il proprio. Funzionano così come sono in etichette e
link; in un tooltip, scrivi due barre rovesciate. Punta un nodo per vedere il suo tooltip.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Per scrivere una barra rovesciata, usane due: `"C:\\temp"`.

## \N, \G e \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` è il nome del nodo. Funziona solo sui nodi.
- `\G` è il nome del grafo, o del cluster, a cui appartiene un'etichetta.
- `\L` è l'etichetta stessa. Serve per i link e i tooltip, non per le etichette.

In un [tooltip](./links#tooltip), questi codici e `\E`, `\T` e `\H` richiedono due
barre rovesciate: `\\N`. Con una sola, ottieni soltanto la lettera. È così anche in Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T e \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Per gli archi: `\T` è il nome del nodo in coda, `\H` quello del nodo in testa, e `\E` è
entrambi, con l'operatore in mezzo.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Caratteri speciali {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Puoi digitare qualsiasi carattere così com'è. Oppure scriverlo come fa HTML, con il nome o
con il numero: `&eacute;`, `&#945;`, `&#x3b1;`. Un nome che non esiste resta come l'hai
scritto.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Dice da che cosa misurano `\l` e `\r`. Come impostazione predefinita è il bordo del nodo. Con
`true`, è la riga più larga del testo, così le righe restano insieme.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

La documentazione di Graphviz lo elenca anche per archi, cluster e grafo. Lì non ha effetto.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/escString/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
