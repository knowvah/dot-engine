---
description: Bir resmi tıklanabilir yapın
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Görüntü haritaları

Görüntü haritası, bir resmin hangi bölümlerinin bağlantı olduğunu söyler. Çizimi, SVG'den
ürettiğiniz bir PNG gibi bir `<img>` olarak gösteriyorsanız buna ihtiyacınız vardır.
Tıklanabilir olması gereken yerlerde [`URL`](./links#url) ayarlayın.

## cmapx ve cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

Sayfanıza koyabileceğiniz HTML.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

Resimden, grafınızın adıyla ona işaret edin:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` bir düğümün şeklini izler. `cmapx_np` yalnızca dikdörtgen içerir ve kenar
çizgileri gibi geri kalan her şeyi dışarıda bırakır. dot-engine'de adı kısa çizgiyle
yazılır: `cmapx-np`.

Sayılar, inç başına 96 piksel olan bir resmin pikselleridir. Sizinki daha büyükse
[`dpi`](./drawing-size#dpi) değerini buna uyacak biçimde ayarlayın.

## imap ve imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Aynısı, bağlantıyı kendisi bulan bir web sunucusu için. Bu eski bir yöntemdir;
yapabiliyorsanız `cmapx` kullanın. dot-engine'de ikincisinin adı `imap-np` biçimindedir.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
