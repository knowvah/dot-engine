---
description: Bir şeyin burada çalışıp çalışmadığını ve yerine ne kullanılacağını görün
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Desteklenmeyenler

dot-engine DOT metni alır ve size metin döndürür. Graphviz'in dosyalarla, yazı tipleriyle
ve ekranlarla yaptıkları bilerek dışarıda bırakılmıştır. Aşağıdaki her bölüm, varsa bir
alternatif gösterir. Daha küçük farklar [Bilinen farklılıklar](/tr/divergences)
sayfasındadır.

Bir graf bu sayfadaki bir özniteliği kullanıyorsa yine de çizilir. Özniteliğin hiçbir
etkisi olmaz.

## Çıktı biçimleri

Bunlardan birini istemek bir hatadır. Çalışan biçimler [SVG](./svg),
[Veri biçimleri](./formats) ve [Görüntü haritaları](./image-maps) sayfalarındadır.

### Piksellerden oluşan resimler {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Bir SVG çizin ve dönüştürün. Tarayıcıda onu bir `<canvas>` üzerine çizin; başka yerlerde
`resvg` gibi bir araç kullanın.

```dot sample
digraph {
  a -> b
}
```

### Baskı ve çizim programları için {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

SVG'yi bir tarayıcıdan PDF olarak yazdırın veya bir çizim programıyla dönüştürün.

```dot sample
digraph {
  a -> b
}
```

### Pencereler ve terminaller {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Bunlar bir dosya yazmak yerine çizimi ekranda gösterir.

```dot sample
digraph {
  a -> b
}
```

### Metin biçimlerinin diğer adları {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Her birinin aynı veya neredeyse aynı işi gören başka bir biçimi vardır:

| Bunun yerine | Kullanın |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | [`xdotversion`](./formats#xdotversion) ile `xdot` |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` veya `imap` |
| `svgz` | gzip ile sıkıştırılmış `svg` |
| `svg_inline` | `<svg` öncesindeki kısım olmadan `svg` |

```dot sample
digraph {
  a -> b
}
```

## Öznitelikler

### Sayfalar {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Tek bir çizimi birkaç kâğıda yazdırmak içindir.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Bir çizimi bir sayfaya sığdırmak için [`size`](./drawing-size#size) kullanın.

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript metninin kodlaması yoktur. UTF-8 olmayan bir dosya okuyorsanız önce onun
kodunu çözün, örneğin `TextDecoder` ile.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine hiçbir yazı tipi dosyası okumaz. Yazı tiplerinizin boyutunu ona nasıl
vereceğinizi [Metin ölçümü](/tr/guide/text-measurement) sayfası anlatır.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Başka çıktılar ve hata bulma ayarları {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor`, piksellerden oluşan resimler içindir. Diğer ikisi, Graphviz geliştiricilerine
içeride neler olup bittiğini gösterir.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz'de de artık yoktur ve bir uyarı yazar. [`ratio`](./drawing-size#ratio) kullanın.

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programlar ve kitaplıklar

| Graphviz'de | Burada |
|---|---|
| `dot` komutunun seçenekleri | [Komut satırından geçiş](/tr/guide/migrate-from-c-cli) |
| Graf görüntüleme ve düzenleme pencereleri: `gvedit`, `dotty`, `smyrna` | [Deneme Alanı](/tr/playground), siz yazarken çizer |
| Yerleşim, çıktı ve resim eklentileri | Yoktur. [Görseller](/tr/guide/images) ve metin boyutları, sizin ayarladığınız işlevlerden gelir |
| C kitaplıkları ile Python, Perl, Tcl ve diğerleri için olanlar | [JavaScript API](/tr/guide/api) |
| Çizimleri birleştirmek için `gvpack` | Tek bir grafta [`pack`](./packing#pack) |
| Bir DOT dosyasını düzene sokmak için `nop` | Konumları ekleyen [`dot`](./formats#dot) çıktı biçimi |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` ve grafı değiştiren diğer programlar | Metni dot-engine'e geçirmeden önce bunları çalıştırın veya grafı [kodda](/tr/guide/build-a-graph) değiştirin |
