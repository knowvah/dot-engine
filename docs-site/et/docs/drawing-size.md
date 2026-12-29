---
description: Mahutage joonis etteantud ruumi
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Joonise suurus

Joonis on nii suur, kui paigutus vajab. Veebilehel on sageli kõige lihtsam jätta see nii ja
määrata SVG suurus CSS-is: SVG-d saab skaleerida.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Suurim laius ja kõrgus, tollides. Suurem joonis tehakse tervikuna, koos tekstiga, väiksemaks.
Üks arv kehtib mõlema kohta.

Väiksem joonis jääb selliseks, nagu see on, välja arvatud siis, kui lõpus on `!`. Siis see
kasvab, kuni üks neist kahest on saavutatud:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Kõrgus jagatud laiusega. Arv lükkab sõlmi lahku, kuni joonisel on see kuju. Sõlmed ise ei
kasva.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

On ka mõned sõnad, mis vajavad atribuuti [`size`](#size):

- **`fill`** lükkab sõlmi lahku, kuni joonisel on `size` kuju.
- **`expand`** teeb seda ainult siis, kui joonis on väiksem kui `size`, ja täidab selle.
  dot-is dot-engine seda veel ei tee; Graphviz teeb.
- **`compress`** ja **`auto`** on atribuudist `size` suuremate jooniste jaoks ja muudavad
  harva midagi.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Näitab ainult osa joonisest. Väärtus on `"width,height,zoom,centre"`. Laius ja kõrgus on
tulemuse omad, punktides. Keskpunkt on sõlme nimi ülakomades või kaks arvu. Ilma kahe
viimaseta suurendust ei ole ja keskpunkt on joonise oma.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi ja resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Kaks nime ühele asjale: mitu pikslit on tollis. Väärtusega `144` on SVG kaks korda suurem.
Kui määrate mõlemad, loeb `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Ümardab iga sõlme laiuse ja kõrguse üles selle arvu kordseks, tollides. Umbes sama pikkade
siltidega sõlmed on siis sama suured.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/ratio/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
