---
description: Disponi un nodo come una tabella
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichette in stile HTML: tabelle

Un'etichetta tra `<` e `>` anziché tra virgolette viene letta come un piccolo linguaggio che
assomiglia a HTML. Con una tabella al suo interno, un nodo può avere righe, colonne e celle
di dimensioni diverse.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Tre cose da sapere prima di iniziare:

- Imposta `shape=plain`. Allora la tabella è l'intero nodo. Con altre forme, la tabella sta
  dentro la forma.
- Non è HTML. Esistono solo gli elementi e gli attributi di queste pagine, e ogni elemento va
  chiuso: `<HR/>`, non `<HR>`.
- I nomi possono essere scritti in maiuscolo oppure no. Queste pagine usano il maiuscolo.

Tutte le dimensioni sono in punti: 72 per pollice.

## Tabelle, righe e celle {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Una `TABLE` contiene righe, un `TR` contiene celle e un `TD` contiene testo, un'immagine o
un'altra tabella. Una cella contiene una di queste cose, non un misto.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Un altro nome di `TR`. **Non** è una cella di intestazione, come lo è in HTML. Per
un'intestazione, usa un `TD` con testo in grassetto.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Celle che occupano più spazi {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Il numero di colonne o di righe che una cella copre. Una riga elenca solo le celle che
iniziano in essa, perciò la seconda riga qui ha due celle e non tre.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Linee tra le celle

### HR e VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Una linea tra due righe, o tra due celle di una riga. Si vedono meglio senza i bordi delle
celle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS e COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Le stesse linee tra tutte le righe, o tutte le colonne. L'unico valore è `*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Dimensioni

### Dimensioni di una tabella {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` e `HEIGHT` sono il minimo che la tabella occupa. Cresce comunque quando il suo
contenuto ha bisogno di più spazio. Quando ne ha bisogno di meno, le celle mantengono la loro
dimensione e restano in alto a sinistra. Per ingrandire le celle, imposta la dimensione su di
esse.

Con `FIXEDSIZE="TRUE"` non cresce. Servono sia un `WIDTH` sia un `HEIGHT`. Il contenuto che
non ci sta sporge, con un avviso.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Dimensioni di una cella {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Lo stesso per una sola cella. Il resto della sua colonna diventa altrettanto largo, e il
resto della sua riga altrettanto alto. Una cella con `FIXEDSIZE="TRUE"` ignora quanto è
grande il suo contenuto, ma riempie comunque la sua colonna e la sua riga.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Allineamento

### In una cella {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Dove va il contenuto in una cella più grande di esso.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

Le righe di un testo si spostano insieme, come un unico blocco. Con `ALIGN="TEXT"`, ogni riga
viene collocata per conto suo sull'intera larghezza della cella, come dice il suo `BR`.

### Righe di testo {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Dove vanno le righe all'interno del blocco di testo. Vale per ogni riga della cella, tranne
quelle che terminano con un `BR` con un proprio `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Una tabella in una cella {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Dove va una tabella nella cella che la circonda. Funziona solo per una tabella con
`FIXEDSIZE="TRUE"`; qualsiasi altra tabella cresce fino a riempire la cella. Su una tabella
che non è in una cella, nessuno dei due ha effetto.

Due valori di `ALIGN` sono strani. Con `RIGHT` la tabella viene disegnata troppo larga, oltre
il limite della cella, anche in Graphviz. Con `LEFT` qui mantiene la propria larghezza, ma
Graphviz la disegna larga quanto è alta.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Spazio

### Dentro le celle {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Lo spazio tra il bordo di una cella e il suo contenuto. Impostalo sulla tabella per tutte le
celle, oppure su una sola cella.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Tra le celle {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Lo spazio tra due celle, e tra le celle e il bordo della tabella. Con `CELLSPACING="0"`, i
bordi delle celle si toccano.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING su una cella {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Una cella accetta `CELLSPACING`, ma non cambia nulla, neppure in Graphviz. Impostalo sulla
tabella.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html#html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
