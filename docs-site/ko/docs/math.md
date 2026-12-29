---
description: 레이블에 수식을 씁니다
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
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

## 여러 줄 수식 {#lines}

줄들을 `aligned` 같은 환경에 넣으세요. 각 `&`는 줄을 맞추는 자리이고,
`\\`는 다음 줄을 시작합니다.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

LaTeX 문서에서는 수식 하나를 둘러싼 `\begin{…}`과 `\end{…}`까지 함께
복사하세요. 이것이 없으면 `&`는 오류가 됩니다. `\documentclass`,
`\usepackage`, `\begin{document}`는 빼세요. 레이블에는 문서가 아니라 수식이
들어갑니다.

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
