---
description: Сделайте картинку кликабельной
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Карты изображений

Карта изображения говорит, какие части картинки являются ссылками. Она нужна, если вы
показываете рисунок как `<img>`, например PNG, сделанный из SVG. Задайте
[`URL`](./links#url) тому, что должно быть кликабельным.

## cmapx и cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, который можно вставить в свою страницу.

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

Сошлитесь на неё из картинки, указав имя своего графа:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` следует форме узла. В `cmapx_np` есть только прямоугольники, а всё остальное,
например линии рёбер, опущено. В dot-engine его имя пишется через дефис: `cmapx-np`.

Числа — это пиксели картинки при 96 на дюйм. Если ваша больше, задайте
[`dpi`](./drawing-size#dpi) соответственно.

## imap и imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

То же самое для веб-сервера, который сам находит ссылку. Это старый способ; по возможности
используйте `cmapx`. В dot-engine имя второго формата — `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
