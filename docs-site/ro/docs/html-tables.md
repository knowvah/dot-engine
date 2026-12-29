---
description: Aranjați un nod ca tabel
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichete în stil HTML: tabele

O etichetă între `<` și `>` în loc de ghilimele este citită ca un mic limbaj care arată ca
HTML. Cu un tabel în ea, un nod poate avea rânduri, coloane și celule de dimensiuni diferite.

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

Trei lucruri de știut înainte de a începe:

- Stabiliți `shape=plain`. Atunci tabelul este întregul nod. Cu alte forme, tabelul stă în
  interiorul formei.
- Nu este HTML. Există doar elementele și atributele de pe aceste pagini, iar fiecare element
  trebuie închis: `<HR/>`, nu `<HR>`.
- Numele pot fi scrise cu majuscule sau nu. Aceste pagini folosesc majuscule.

Toate dimensiunile sunt în puncte: 72 la un inch.

## Tabele, rânduri și celule {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Un `TABLE` conține rânduri, un `TR` conține celule, iar un `TD` conține text, o imagine sau un
alt tabel. O celulă conține unul dintre acestea, nu un amestec.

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

Un alt nume pentru `TR`. **Nu** este o celulă de antet, cum este în HTML. Pentru un titlu de
coloană, folosiți un `TD` cu text îngroșat.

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

## Celule care se întind {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Numărul de coloane sau de rânduri pe care le acoperă o celulă. Un rând enumeră doar celulele
care încep în el, așa că al doilea rând de aici are două celule, nu trei.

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

## Linii între celule

### HR și VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

O linie între două rânduri sau între două celule ale unui rând. Se văd cel mai bine fără
bordurile celulelor.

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

### ROWS și COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Aceleași linii între toate rândurile sau între toate coloanele. Singura valoare este `*`.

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

## Dimensiune

### Dimensiunea unui tabel {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` și `HEIGHT` sunt cel mai puțin cât ocupă tabelul. El tot crește când conținutul are
nevoie de mai mult. Când are nevoie de mai puțin, celulele își păstrează dimensiunea și rămân
în stânga sus. Pentru a mări celulele, stabiliți dimensiunea pe ele.

Cu `FIXEDSIZE="TRUE"` nu crește. Pentru aceasta sunt necesare atât un `WIDTH`, cât și un
`HEIGHT`. Conținutul care nu încape iese în afară, cu un avertisment.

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

### Dimensiunea unei celule {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

La fel pentru o singură celulă. Restul coloanei sale devine la fel de lat, iar restul rândului
la fel de înalt. O celulă cu `FIXEDSIZE="TRUE"` ignoră cât de mare este conținutul ei, dar tot
își umple coloana și rândul.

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

## Aliniere

### Într-o celulă {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Unde ajunge conținutul într-o celulă care este mai mare decât el.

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

Rândurile unui text se mută împreună, ca un singur bloc. Cu `ALIGN="TEXT"`, fiecare rând este
plasat separat pe întreaga lățime a celulei, după cum spune `BR`-ul său.

### Rânduri de text {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Unde ajung rândurile în cadrul blocului de text. Contează pentru fiecare rând din celulă, cu
excepția celor care se termină într-un `BR` cu un `ALIGN` propriu.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Un tabel într-o celulă {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Unde ajunge un tabel în celula din jurul lui. Aceasta funcționează doar pentru un tabel cu
`FIXEDSIZE="TRUE"`; orice alt tabel crește ca să umple celula. La un tabel care nu este într-o
celulă, niciunul nu face nimic.

Două valori ale lui `ALIGN` sunt ciudate. Cu `RIGHT` tabelul este desenat prea lat, dincolo de
marginea celulei, și în Graphviz. Cu `LEFT` își păstrează aici propria lățime, dar Graphviz îl
desenează la fel de lat pe cât este de înalt.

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

## Spațiu

### În interiorul celulelor {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Spațiul dintre bordura unei celule și conținutul ei. Stabiliți-l pe tabel pentru toate
celulele sau pe o singură celulă.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Între celule {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Spațiul dintre două celule și dintre celule și bordura tabelului. Cu `CELLSPACING="0"`,
bordurile celulelor se ating.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING pe o celulă {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

O celulă acceptă `CELLSPACING`, dar acesta nu schimbă nimic, nici în Graphviz. Stabiliți-l pe
tabel.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html#html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
