---
description: Dai uno stile alle celle di una tabella, rendile link e collegaci degli archi
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Etichette in stile HTML: bordi, colori, link

Come dare a una [tabella](./html-tables) l'aspetto che vuoi, e come gli archi e i link usano
le sue celle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Quella prima riga di impostazioni merita di essere ricordata: dà una tabella con linee
singole.

## Bordi

### BORDER e CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Lo spessore delle linee, in punti; `0` significa nessuna linea. `BORDER` di una tabella è la
linea che la circonda, e vale anche per le celle. Per dare alle celle una linea diversa da quella
della tabella, usa `CELLBORDER` per tutte, o `BORDER` su una.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Quali lati hanno una linea: uno qualsiasi tra `L`, `T`, `R` e `B`, per sinistra, alto, destra
e basso.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Un valore vuoto dà tutti e quattro i lati. Per non averne nessuno, usa `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` arrotonda gli angoli. `DASHED` e `DOTTED` cambiano la linea, e `INVIS` la nasconde.
`RADIAL` serve per le [sfumature](#table-gradientangle). Usa le virgole per più di un valore,
come in `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

La documentazione di Graphviz nomina solo `ROUNDED` e `RADIAL`. Gli altri lì funzionano
ugualmente.

## Colori

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Il colore delle linee. Una cella che non ne ha uno prende quello della sua tabella, e una
tabella quello del suo nodo. Per il testo, usa [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

Il colore dietro la tabella o la cella.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Sfumature {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Con due colori in `BGCOLOR`, uno sfuma nell'altro, da sinistra a destra. `GRADIENTANGLE`
ruota la sfumatura, in gradi, in senso antiorario. Con `STYLE="RADIAL"`, il primo colore è al
centro.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Immagini {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Una cella può contenere un'immagine invece del testo. `SRC` è il suo indirizzo; ciò che ne
dice la pagina sulle [immagini nei nodi](./images) vale anche qui. Il testo va in una cella a
sé: una cella con entrambi è un errore.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` rende l'immagine grande quanto la cella consente. Gli altri valori sono quelli
di [`imagescale`](./images#imagescale), con lo stesso inconveniente. Senza `SCALE`, conta
l'`imagescale` del nodo.

## Archi verso una cella {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` dà un nome a una tabella o a una cella. Un arco vi arriva come `node:name`. Per
scegliere anche il lato, aggiungi una direzione: `node:name:e` è il suo lato destro.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Link

### HREF e TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Rende la tabella o la cella un link. `TARGET="_blank"` lo apre in una nuova scheda. `TARGET`
non ha effetto senza un `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE e TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Due nomi per la stessa cosa: il testo che compare quando punti la tabella o la cella. Non
richiede un `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Usane uno solo. Con entrambi, dot-engine mostra `TITLE`, e Graphviz l'ultimo.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

L'id del link nell'SVG, per uno script o un foglio di stile. Viene scritto solo se c'è un
`HREF`, un `TITLE` o un `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html#html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
