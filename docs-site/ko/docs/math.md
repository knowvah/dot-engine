---
description: 레이블에 수식을 씁니다
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX 수식

레이블에는 LaTeX로 쓴 수식을 넣을 수 있습니다. 이는 dot-engine이 더한
기능입니다. Graphviz는 수식의 텍스트를 그대로 그리거나 오류를
보고합니다.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

자신의 페이지에서는 `@knowvah/dot-engine-mathjax` 패키지도 필요합니다.
[추가하는 방법](/ko/guide/api#setmathrenderer)은 가이드에 있습니다.
패키지가 없으면 레이블이 “Install a math renderer”가 됩니다.

잘못된 수식은 “Invalid LaTeX”로 나타납니다. 무엇이 잘못되었는지는 오류
메시지가 알려 줍니다.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

`latex`이면 레이블 전체가 수식 하나입니다. 노드, 에지, 클러스터, 그래프의
레이블과 에지 양 끝의 레이블에서 동작합니다.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- 단어는 변수로 그려집니다. 텍스트는 `\text{…}`에 넣으세요.
- 크기와 색은 [`fontsize`](./fonts#fontsize)와
  [`fontcolor`](./fonts#fontcolor)를 따릅니다. 글꼴은 항상 수식의
  글꼴입니다.
- `\N`은 여전히 [노드의 이름](./labels#syntax-escape-n)이고, `\n`은 새
  줄을 시작하지만, 뒤에 글자가 없을 때만 그렇습니다. `\nu`는 그리스
  문자입니다.
- 레코드와 HTML 유사 레이블에서는 아무 일도 하지 않으며, 경고를 냅니다.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

[HTML 유사 레이블](./html-text) 안의 수식으로, 텍스트 옆이나 표의 셀에
넣습니다.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

크기와 색은 둘러싼 [`FONT`](./html-text#font)를 따릅니다. `<`는 `&lt;`로,
`&`는 `&amp;`로 쓰세요. `\sum` 같은 큰 기호는 텍스트 한 줄에 들어가도록
여기서는 더 작게 그려집니다.
