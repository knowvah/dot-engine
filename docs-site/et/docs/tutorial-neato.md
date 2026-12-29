---
description: Joonistage võrke ning seadke pikkused ja kattuvused korda, samm-sammult
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Õpetus: võrkude joonistamine

Arvutitel võrgus või inimestel, kes üksteist tunnevad, pole üla- ega alaosa. Selliste graafide
jaoks on neato. See õpetus näitab, kuidas seda kasutada ja kuidas teda aidata, kui joonis pole
veel hea. Kui DOT on teile uus, alustage lehelt [esimesed joonised](./tutorial-dot).

## Graaf ilma noolteta

Kirjutage `digraph` asemel `graph` ja `->` asemel `--`. `layout=neato` valib mootori.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Sildid, kujud, värvid ja fondid toimivad nagu dot-is. Tasandeid ei ole, seega `rankdir` ja
`rank` ei tee midagi.

Võite ka `layout` ära jätta ja valida mootori seal, kus graafi joonistate, nagu teevad allpool
olevad näited. Kuidas, ütleb leht [Paigutusmootori valimine](./engines).

## Vedrud

neato kujutab ette vedru iga kahe sõlme vahel. Mida rohkem servi on vaja, et ühest teise
jõuda, seda pikem on vedru. Seejärel liigutab ta sõlmi, kuni vedrud on nii lõdvad kui
võimalik. Nii on graafis lähedased sõlmed lähedal ka joonisel ja servad on umbes ühepikkused.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Pikemad ja lühemad servad

`len` on pikkus, mis serval peaks olema, tollides. Ilma selleta on see `1`. Siin on üks serv
teistest kaks korda pikem:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato jõuab nii lähedale, kui suudab, kuid ka teised vedrud tõmbavad.

Serva, millel on `style=invis`, ei joonistata, kuid selle vedru on olemas. Kasutage sellist,
et hoida kahte sõlme koos või lahus. Serva `weight` ei tee siin midagi, välja arvatud siis,
kui määrate ka `mode=KK`. Vaadake lehte [Serva pikkus ja kaal](./edge-length).

## Teine algus

neato alustab kohtadest, mis näivad juhuslikud, kuid on iga kord samad. Seega annab sama
tekst sama joonise. Kui ristuvad servad, mis ei peaks, proovige teist algust: arvu või
`self`, mis teeb kõigepealt kiire paigutuse. Kui võtate siit `start=self` välja, siis kaks
serva ristuvad:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

On tavaline proovida mõnda arvu ja jätta alles parim joonis.
[Lähemalt atribuudist `start`](./positions#start).

## Kindlad kohad

`pos` ütleb, kus sõlm on, tollides, kõigepealt paremale ja siis üles. Kui lõpus on `!`,
jääb sõlm sinna. neato leiab kohad teistele.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Kasutage seda kaardi jaoks või et hoida olulised sõlmed seal, kus lugejad neid ootavad.
Rohkem on lehel [Oma asukohad](./positions).

## Üksteise peal olevad sõlmed

neato vaatab iga sõlme keskpunkti, mitte suurust. Suured sildid võivad siis üksteist katta.
`overlap=false` lükkab sõlmed pärast lahku ja `sep` ütleb, kui palju ruumi nende ümber jätta.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

Muud viisid on loetletud lehel [Kattuvuste eemaldamine](./overlap).

## Servad sõlmede ümber

Servad on sirged jooned, ka seal, kus sõlm on tee peal ees. Kui on `splines=true`, lähevad
need sõlmest mööda. Selleks ei tohi sõlmed kattuda: kui nad kattuvad, määrake ka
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

Leht [Servade trasseerimine](./routing) näitab teisi joonte liike.

## Kõik koos

See joonis näitab, mida kool oma andmebaasis hoiab: ristkülikud on asjad, ellipsid on see,
mida nende kohta teatakse, ja rombid ütlevad, kuidas need kokku kuuluvad.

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

## Kuhu edasi

- **Rohkem kui mõnisada sõlme?** [sfdp](./sfdp) on tehtud suurte graafide jaoks.
- **Rõngas või rõngad keskpunkti ümber?** Vaadake lehte
  [circo ja twopi](./circo-twopi).
- **Peenem juhtimine:** lehel [neato](./neato) on seaded selle kohta, kuidas ta otsib ja
  millal peatub.
- **Teie enda saidil:** [Plugina valimine](./plugins).

Meetodit kirjeldab artikkel
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*See õpetus põhineb Stephen C. Northi juhendil
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf), mis on Graphvizi
dokumentatsiooni osa ja on avaldatud litsentsi
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
