---
description: 그림을 클릭할 수 있게 만듭니다
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 이미지 맵

이미지 맵은 그림의 어느 부분이 링크인지 알려 줍니다. SVG에서 만든 PNG
처럼 그림을 `<img>`로 보여 준다면 필요합니다. 클릭할 수 있어야 하는
것에 [`URL`](./links#url)을 지정하세요.

## cmapx와 cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

페이지에 넣을 수 있는 HTML입니다.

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

그래프의 이름을 써서 그림에서 이 맵을 가리키세요:

```html
<img src="graph.png" usemap="#G">
```

`cmapx`는 노드의 모양을 따릅니다. `cmapx_np`에는 사각형만 있고, 에지의
선 같은 그 밖의 것은 모두 뺍니다. dot-engine에서는 이 이름을 하이픈으로
`cmapx-np`라고 씁니다.

수는 1인치당 96픽셀인 그림의 픽셀 값입니다. 그림이 더 크다면
[`dpi`](./drawing-size#dpi)를 맞춰 지정하세요.

## imap과 imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

링크를 직접 찾는 웹 서버를 위한 같은 것입니다. 오래된 방식이므로,
가능하면 `cmapx`를 사용하세요. dot-engine에서는 두 번째 것의 이름이
`imap-np`입니다.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
