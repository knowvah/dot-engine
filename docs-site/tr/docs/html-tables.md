---
description: Bir düğümü tablo olarak yerleştirin
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML benzeri etiketler: tablolar

Tırnak yerine `<` ile `>` arasında yazılan bir etiket, HTML'ye benzeyen küçük bir dil
olarak okunur. İçinde bir tablo olduğunda düğümün satırları, sütunları ve farklı
boyutlarda hücreleri olabilir.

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

Başlamadan önce bilmeniz gereken üç şey:

- `shape=plain` ayarlayın. Böylece tablo, düğümün tamamı olur. Diğer şekillerde tablo
  şeklin içinde durur.
- Bu HTML değildir. Yalnızca bu sayfalardaki öğeler ve öznitelikler vardır ve her öğe
  kapatılmalıdır: `<HR/>` yazın, `<HR>` değil.
- Adlar büyük harfle de yazılabilir, küçük harfle de. Bu sayfalar büyük harf kullanır.

Tüm boyutlar punto cinsindendir: bir inç 72 puntodur.

## Tablolar, satırlar ve hücreler {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Bir `TABLE` satırları, bir `TR` hücreleri, bir `TD` ise metni, bir görüntüyü veya başka bir
tabloyu içerir. Bir hücre bunlardan birini içerir, karışımını değil.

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

`TR` için başka bir addır. HTML'deki gibi bir başlık hücresi **değildir**. Başlık için
kalın metinli bir `TD` kullanın.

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

## Birden çok satır veya sütun kaplayan hücreler {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Bir hücrenin kapladığı sütun veya satır sayısıdır. Bir satır yalnızca kendisinde başlayan
hücreleri listeler; bu yüzden buradaki ikinci satırda üç değil, iki hücre vardır.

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

## Hücreler arasındaki çizgiler

### HR ve VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

İki satır arasında veya bir satırın iki hücresi arasında bir çizgi. En iyi, hücrelerin
kenarlıkları olmadan görünürler.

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

### ROWS ve COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Aynı çizgiler, tüm satırların veya tüm sütunların arasında. Tek değer `*` işaretidir.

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

## Boyut

### Tablonun boyutu {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` ve `HEIGHT`, tablonun kapladığı en küçük boyuttur. İçeriği daha fazlasını
gerektirdiğinde yine büyür. Daha azını gerektirdiğinde hücreler boyutlarını korur ve sol
üstte kalır. Hücreleri büyütmek için boyutu hücrelerde ayarlayın.

`FIXEDSIZE="TRUE"` ile tablo büyümez. Bunun için hem `WIDTH` hem `HEIGHT` gerekir. Sığmayan
içerik bir uyarıyla birlikte dışarı taşar.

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

### Hücrenin boyutu {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Aynısı tek bir hücre için. Sütununun kalanı da o genişliğe, satırının kalanı da o
yüksekliğe gelir. `FIXEDSIZE="TRUE"` olan bir hücre içeriğinin ne kadar büyük olduğunu
dikkate almaz, ama yine sütununu ve satırını doldurur.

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

## Hizalama

### Hücrede {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Kendisinden daha büyük bir hücrede içeriğin nereye gideceğini belirler.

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

Bir metnin satırları tek bir blok olarak birlikte hareket eder. `ALIGN="TEXT"` ile her
satır, kendi `BR` öğesinin söylediği gibi, hücrenin tüm genişliği boyunca ayrı ayrı
yerleştirilir.

### Metin satırları {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Satırların metin bloğu içinde nereye gideceğini belirler. Kendi `ALIGN` özniteliğini
taşıyan bir `BR` ile bitenler dışında hücredeki her satır için geçerlidir.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Hücredeki tablo {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Bir tablonun çevresindeki hücrede nereye gideceğini belirler. Bu yalnızca
`FIXEDSIZE="TRUE"` olan bir tabloda çalışır; diğer tablolar hücreyi dolduracak kadar büyür.
Hücre içinde olmayan bir tabloda ikisi de hiçbir şey yapmaz.

`ALIGN` özniteliğinin iki değeri tuhaftır. `RIGHT` ile tablo fazla geniş, hücrenin
kenarlığını aşacak biçimde çizilir; Graphviz'de de böyledir. `LEFT` ile burada kendi
genişliğini korur, ancak Graphviz onu yüksekliği kadar geniş çizer.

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

## Boşluk

### Hücrelerin içinde {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Hücrenin kenarlığı ile içeriği arasındaki boşluktur. Tüm hücreler için tabloda, ya da tek
bir hücrede ayarlayın.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Hücrelerin arasında {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

İki hücre arasındaki ve hücreler ile tablonun kenarlığı arasındaki boşluktur.
`CELLSPACING="0"` ile hücrelerin kenarlıkları birbirine değer.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### Hücrede CELLSPACING {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Bir hücre `CELLSPACING` kabul eder, ama bu hiçbir şeyi değiştirmez; Graphviz'de de
böyledir. Onu tabloda ayarlayın.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html#html)
uyarlanmıştır.*
