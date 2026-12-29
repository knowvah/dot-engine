---
description: Takistage sõlmedel üksteist katmast
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kattuvuste eemaldamine

neato-t, circo-t ja twopi-t ei häiri, kui sõlmed üksteist katavad. Tavaline põhjus on suured
sildid. `overlap=false` lükkab sõlmed lahku.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** jätab sõlmed sinna, kus need on.
- **`false`** või **`prism`** lükkab need lahku ja säilitab joonise kuju. Parim valik
  enamiku graafide jaoks.
- **`scale`** suurendab kõiki kaugusi, kuni miski ei kattu. **`scalexy`** teeb seda laiuse ja
  kõrguse jaoks eraldi.
- **`compress`** teeb joonise nii väikeseks, kui see ilma kattuvusteta olla saab.
- **`vpsc`** ja **`ortho`** liigutavad sõlmi nii vähe kui vaja, külgsuunas või üles-alla.
- **`voronoi`** annab igale sõlmele oma ala. Kiire, kuid kuju läheb kaotsi.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot ei vaja seda ja eirab seda. Tundmatu sõna annab hoiatuse ja loeb kui `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Kui palju ruumi iga sõlme ümber jätta, kui kattuvusi eemaldatakse. Kirjutage `+` ja
punktide arv. Kaks arvu, nagu `"+20,5"` puhul, on külgede ning üla- ja alaosa jaoks.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Ilma märgita `+` ütleb arv, kui palju sõlmi suurendatakse: `0.5` lisab poole nende
suurusest. Määranguga `overlap=false` ei tee märgita `+` arv midagi.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Ruum sõlme ja seda ümbritsevate servade vahel, kirjutatud nagu `sep`. Hoidke see väiksem kui
`sep`, muidu ei leia servad läbipääsu. See vajab atribuuti
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Korrutab kaugused, enne kui kattuvused eemaldatakse. Sõlmed säilitavad oma suuruse. Kaks
arvu, nagu `"2,1"` puhul, on laiuse ja kõrguse jaoks.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

`prism` jaoks, mis esmalt skaleerib joonise ja seejärel eemaldab kattuvused. Nullist suurem
arv on mõõtkava ise. Nullist väiksem arv korrutatakse sõlme keskmise suurusega.
Väärtusega `0` ei skaleerita midagi, mis annab tihedama tulemuse.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Pärast `prism` sammu tehakse joonis nii väikeseks kui võimalik. `false` jätab selle ära.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

`voronoi` jaoks: kui palju joonist ümbritsev ala igal sammul kasvab. `0.05` on viis
protsenti.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/overlap/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
