---
description: Kahest sõlmest klastrite ja kirjeteni, samm-sammult
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Õpetus: esimesed joonised

See õpetus algab kahe sõlmega ning lõpeb klastrite, tabelite ja suure joonisega. DOT-ist ei
pea te midagi teadma. Muutke näiteid lugemise ajal: joonis tuleb kaasa ja **Lähtesta** toob
näite tagasi.

## Esimene graaf

Sammude, väljakutsete või sõltuvuste joonisel on suund, seepärast algab see sõnaga
`digraph`, mis tähendab „directed graph“ ehk suunatud graaf. Nool teeb serva ühest sõlmest
teise.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Te ei öelnud, kuhu miski läheb. Seda tegi paigutusmootor dot: see paneb serva alguse selle
lõpust kõrgemale. Sõlm on olemas kohe, kui te seda nimetate.

Ahel säästab tippimist ja looksulud viivad korraga mitme sõlmeni:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Viimane rida viib tagasi algusse. dot pöörab sellise serva tasandeid otsides ümber ja
joonistab noole õiget pidi. Lähemalt sellest, mida fail võib sisaldada:
[Graafid, sõlmed ja servad](./graphs).

## Nimed ja sildid

Nimi on üks sõna või jutumärkides tekst. Joonisel näidatakse nime, kui te ei määra atribuuti
`label`. Siis võib nimi olla lühike ja kaks sõlme võivad näidata sama teksti.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atribuudid, näiteks `label`, kirjutatakse nurksulgudesse sõlme või serva järele. `\n` sildis
alustab uut rida. Ülejäänu kohta vaadake lehte [Sildid](./labels).

## Kujud ja värvid

`shape` muudab kontuuri, `style` seda, kuidas see joonistatakse, ja `color` värvi. Pange
mitu atribuuti samadesse sulgudesse.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Kui soovite midagi määrata kõigile sõlmedele, kirjutage `node [...]`, ja kõigile servadele
`edge [...]`. See kehtib selle kohta, mis tuleb **pärast** seda: siin tuli `mustand` liiga
vara, et olla ristkülik.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Kasutage vähe värve ja muutke korraga üht asja. Tumedal täitel on `fontcolor=white` kergemini
loetav. Kõik, mille hulgast valida: [Sõlmede kujud](./shapes),
[Jooned ja nurgad](./line-styles), [Nooleotsad](./arrows) ja [Värvid](./colors).

## Vasakult paremale

Omaette real olev atribuut kehtib kogu graafile. `rankdir=LR` paneb joonise kulgema
paremale, mis sobib sageli pikkade siltidega.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Sõlmed ühel tasandil

dot paneb sõlmed tasanditele, mida nimetatakse astmeteks. Et sõlmed oleksid kõrvuti, pange
need looksulgudesse koos määranguga `rank=same`. Ajatelg töötab nii: aastad moodustavad
ahela ja iga sündmus on oma aastaga samal astmel.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Sellest lähemalt lehel [Astmed](./ranks).

## Klastrid

Et joonistada mõne sõlme ümber raam, pange need plokki `subgraph`, mille nimi algab sõnaga
`cluster`. Muu nimega raami ei teki. `labeljust=l` paneb pealkirjad vasakule, serva
teelt ära.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Serv võib ka lõppeda raami juures. Määrake `compound=true`, viige serv mõne seesoleva sõlmeni
ja nimetage klaster atribuudis `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Loe lisaks: [Klastrid](./clusters) ja [Servad klastriteni](./cluster-edges).

## Väljadega sõlmed

Sõlm, millel on `shape=record`, jagatakse osadeks iga märgi `|` kohalt selle sildis. Andke
väljale nimi kujul `<…>`, ja serv võib sellel lõppeda: kirjutage sõlm, koolon ja väli.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` teeb sõlmed nii madalaks, kui nende tekst lubab. Kui soovite värvida üksikuid
lahtreid või vajate mitut rida hõlmavaid lahtreid, kirjutage silt selle asemel
[tabelina](./html-tables). Vaadake ka lehti [Kirjed](./records) ja
[Kus servad sõlme puudutavad](./ports).

## Kui joonis kasvab

See on suurem graaf klastrite, ühtse välimuse ja osadevaheliste servadega:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Need aitavad, kui joonisel läheb kitsaks:

- **Ruum.** `nodesep` on vahe sõlmede vahel, `ranksep` vahe astmete vahel. Vaadake lehte
  [Vahed](./spacing).
- **Sirged peajooned.** Suure väärtusega `weight` serv hoitakse lühike ja sirge. Vaadake
  lehte [Serva pikkus ja kaal](./edge-length#weight).
- **Vähem jooni.** `concentrate=true` ühendab kõrvuti kulgevad servad. Vaadake lehte
  [Paralleelsed ja ühised servad](./parallel-edges#concentrate).
- **Suurim suurus.** Määranguga `size="6,4"` tehakse suurem joonis väiksemaks, kuni see
  mahub 6 × 4 tolli sisse, koos tekstiga. Vaadake lehte
  [Joonise suurus](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Muutke vähehaaval ja vaadake iga kord joonist. dot töötab kõige paremini väheste
reeglitega ja üksainus lisaserv võib kõik paigast nihutada. See töötab neljas sammus, mida
teades on lihtsam näha, mida atribuut teha saab:

1. Annab igale sõlmele astme. Siin loevad `rank`, `minlen` ja `constraint`.
2. Järjestab iga astme sõlmed nii, et servi ristuks vähe.
3. Leiab kohad ja hoiab servad lühikesed. Siin loevad `weight` ja `nodesep`.
4. Joonistab servad ümber sõlmede. `splines` ütleb, kuidas.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
selgitab neid samme põhjalikult.

## Kuhu edasi

- Võrkude või muu suunata asja jaoks jätkake
  [neato õpetusega](./tutorial-neato).
- Märksõna leidmiseks vaadake lehte [Märksõnad A–Z](./a-z).
- Jooniste lisamiseks oma saidile vaadake lehte [Plugina valimine](./plugins). Nende
  tegemiseks oma koodis vaadake lehte [Alustamine](/et/guide/getting-started).

*See õpetus põhineb Emden R. Gansneri, Eleftherios Koutsofiose ja Stephen Northi teosel
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf), mis on osa Graphvizi
dokumentatsioonist ja on avaldatud litsentsi
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
