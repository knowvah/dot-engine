---
description: Tablo hücrelerine stil ve bağlantı verin, onlara kenar bağlayın
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML benzeri etiketler: kenarlıklar, renkler, bağlantılar

Bir [tabloya](./html-tables) istediğiniz görünümü nasıl vereceğiniz ve kenarlar ile
bağlantıların hücrelerini nasıl kullandığı.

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

O ilk ayar satırını akılda tutmaya değer: tek çizgili bir tablo verir.

## Kenarlıklar

### BORDER ve CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Punto cinsinden çizgi kalınlığıdır; `0` çizgi yok demektir. Bir tablonun `BORDER`
özniteliği çevresindeki çizgidir ve hücreler için de geçerlidir. Hücrelere tablonunkinden
farklı bir çizgi vermek için tümünde `CELLBORDER`, tek birinde `BORDER` kullanın.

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

Hangi yanlara çizgi çizileceğini belirler: sol, üst, sağ ve alt için `L`, `T`, `R` ve `B`
harflerinden herhangileri.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Boş bir değer dört yanın tümünü verir. Hiçbiri için `BORDER="0"` kullanın.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` köşeleri yuvarlatır. `DASHED` ve `DOTTED` çizgiyi değiştirir, `INVIS` ise onu
gizler. `RADIAL` [gradyanlar](#table-gradientangle) içindir. Birden fazlası için
`"ROUNDED,DASHED"` örneğindeki gibi virgül kullanın.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz belgeleri yalnızca `ROUNDED` ve `RADIAL` değerlerinin adını verir. Diğerleri
orada da çalışır.

## Renkler

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Çizgilerin rengidir. Kendi rengi olmayan bir hücre tablosunun rengini, tablo ise
düğümünün rengini alır. Metin için [`FONT`](./html-text#font) kullanın.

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

Tablonun veya hücrenin arkasındaki renktir.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Gradyanlar {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

`BGCOLOR` içinde iki renk olduğunda biri, soldan sağa doğru diğerine geçer.
`GRADIENTANGLE` bunu derece cinsinden, saat yönünün tersine döndürür. `STYLE="RADIAL"` ile
ilk renk merkezdedir.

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

## Resimler {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Bir hücre metin yerine resim içerebilir. `SRC` resmin adresidir;
[düğümlerde görüntüler](./images) sayfasında onun hakkında söylenenler burada da
geçerlidir. Metin kendi hücresine yazılır: ikisini birden içeren bir hücre hatadır.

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

`SCALE="TRUE"` resmi hücrenin izin verdiği kadar büyütür. Diğer değerler, aynı sakıncayla
birlikte [`imagescale`](./images#imagescale) değerleridir. `SCALE` yoksa düğümün
`imagescale` değeri geçerlidir.

## Bir hücreye giden kenarlar {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` bir tabloya veya hücreye ad verir. Kenar ona `node:name` biçiminde gider. Tarafı da
seçmek için bir yön ekleyin: `node:name:e` onun sağ tarafıdır.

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

## Bağlantılar

### HREF ve TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Tabloyu veya hücreyi bağlantı yapar. `TARGET="_blank"` onu yeni bir sekmede açar. `HREF`
olmadan `TARGET` hiçbir şey yapmaz.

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

### TITLE ve TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Tek bir şeyin iki adıdır: tablonun veya hücrenin üzerine geldiğinizde beliren metin.
`HREF` gerektirmez.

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

Yalnızca birini kullanın. İkisi birden verildiğinde dot-engine `TITLE` değerini, Graphviz
ise sonuncusunu gösterir.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

SVG'deki bağlantının, bir betik veya stil sayfası için kimliğidir. Yalnızca bir `HREF`,
`TITLE` veya `TOOLTIP` varsa yazılır.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html#html)
uyarlanmıştır.*
