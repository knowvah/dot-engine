---
description: Desenați rețele și reglați lungimile și suprapunerile, pas cu pas
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: desenarea rețelelor

Calculatoarele dintr-o rețea sau oamenii care se cunosc între ei nu au un sus și un jos.
Pentru astfel de grafuri există neato. Acest tutorial arată cum îl folosiți și cum îl ajutați
când un desen nu este încă reușit. Dacă DOT este nou pentru dumneavoastră, începeți cu
[primele desene](./tutorial-dot).

## Un graf fără săgeți

Scrieți `graph` în loc de `digraph` și `--` în loc de `->`. `layout=neato` alege motorul.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etichetele, formele, culorile și fonturile funcționează ca în dot. Nu există niveluri, așa că
`rankdir` și `rank` nu fac nimic.

Puteți și să omiteți `layout` și să alegeți motorul acolo unde desenați graful, cum fac
exemplele de mai jos. [Alegerea unui motor de aranjare](./engines) spune cum.

## Arcuri

neato își imaginează un arc între fiecare două noduri. Cu cât sunt necesare mai multe muchii
ca să ajungeți de la unul la celălalt, cu atât arcul este mai lung. Apoi mută nodurile până
când arcurile sunt cât se poate de destinse. Astfel, nodurile apropiate în graf sunt
apropiate în desen, iar muchiile au cam aceeași lungime.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Muchii mai lungi și mai scurte

`len` este lungimea pe care ar trebui să o aibă o muchie, în inchi. Fără el, aceasta este `1`.
Aici, o muchie este de două ori mai lungă decât celelalte:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato se apropie cât poate, dar și celelalte arcuri trag.

O muchie cu `style=invis` nu este desenată, dar arcul ei există. Folosiți una ca să țineți două
noduri împreună sau depărtate. Atributul `weight` al unei muchii nu face nimic aici, decât
dacă setați și `mode=KK`. Vedeți [Lungimea și ponderea muchiilor](./edge-length).

## Altă pornire

neato pornește din locuri care par aleatorii, dar sunt aceleași de fiecare dată. Astfel,
același text dă același desen. Dacă se intersectează muchii care nu trebuie, încercați altă
pornire: un număr sau `self`, care calculează mai întâi o aranjare rapidă. Scoateți aici
`start=self` și două muchii se intersectează:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Este normal să încercați câteva numere și să păstrați cel mai bun desen.
[Mai multe despre `start`](./positions#start).

## Locuri fixe

`pos` spune unde se află un nod, în inchi, întâi spre dreapta și apoi în sus. Cu un `!` la
sfârșit, nodul rămâne acolo. neato găsește locuri pentru celelalte.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Folosiți-l pentru o hartă sau ca să țineți nodurile importante acolo unde le așteaptă
cititorii. [Poziții proprii](./positions) spune mai multe.

## Noduri unele peste altele

neato se uită la mijlocul fiecărui nod, nu la dimensiunea lui. Etichetele mari se pot atunci
acoperi între ele. `overlap=false` depărtează nodurile după aceea, iar `sep` spune cât loc să
rămână în jurul lor.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Eliminarea suprapunerilor](./overlap) enumeră celelalte modalități.

## Muchii în jurul nodurilor

Muchiile sunt linii drepte, și acolo unde un nod stă în cale. Cu `splines=true`, ele îl
ocolesc. Pentru aceasta trebuie ca nodurile să nu se suprapună: dacă se suprapun, setați și
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Rutarea muchiilor](./routing) arată celelalte feluri de linii.

## Toate la un loc

Acest desen arată ce păstrează o școală în baza ei de date: dreptunghiurile sunt lucruri,
elipsele sunt ceea ce se știe despre ele, iar romburile spun cum sunt legate între ele.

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

## Ce urmează

- **Mai mult de câteva sute de noduri?** [sfdp](./sfdp) este făcut pentru grafuri mari.
- **Un inel sau inele în jurul unui centru?** Vedeți [circo și twopi](./circo-twopi).
- **Control mai fin:** [neato](./neato) are setările pentru felul în care caută și pentru
  momentul în care se oprește.
- **Pe propriul site:** [Alegerea unui plugin](./plugins).

Metoda este descrisă în
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Acest tutorial este adaptat după
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) de Stephen C. North,
parte a documentației Graphviz, sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
