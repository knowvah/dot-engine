---
description: Alustage või lõpetage serv küljel või väljal
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kus servad sõlme puudutavad

Serv on suunatud sõlme keskpunkti ja peatub selle äärise juures. Võite selle juhtida hoopis
ühele küljele või [kirje](./records) väljale või [tabeli](./html-table-looks#table-port)
lahtrisse.

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port ja node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Kirjutage koht sõlme nime järele, kooloniga:

- **`a:e`**, külg: `n`, `e`, `s` ja `w` üles, paremale, alla ja vasakule ning `ne`, `se`,
  `sw` ja `nw` nurkade jaoks.
- **`a:x`**, väli või lahter, nime järgi, mis sellel seal on.
- **`a:x:e`**, välja või lahtri külg.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Veel kaks märki asendavad külge. `c` on keskpunkt. Märgiga `_`, mis on vaikeväärtus, läheb
serv välja lähima vaba külje juurde või sõlme keskpunkti.

Külg säilitab oma koha, kui pöörate joonist atribuudiga [`rankdir`](./direction): `n` on
alati üleval. Kui sellist porti ei ole, on hoiatus ja serv läheb sõlme juurde.

Koos [`splines=ortho`](./routing#splines) ei lähe servad portidesse ega külgedele.

## headport ja tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Sama atribuutidena: `headport` on see, kus serv lõpeb, `tailport` see, kus see algab.
Kasutage neid, et määrata külg korraga paljudele servadele.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Ilma sõlmeta on väli ja külg `headport="x:e"`. Kui serval on mõlemad, on `headport` ülimuslik
nime järel oleva külje suhtes.

## headclip ja tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Väärtusega `false` ei lõigata serva äärise juures ära, vaid see läheb edasi sõlme
keskpunkti.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

See ei tee midagi otsas, kus valisite külje.
