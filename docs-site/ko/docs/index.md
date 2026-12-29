---
description: Graphviz의 모든 키워드를, 고쳐 볼 수 있는 예제와 함께
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz 문서

Graphviz는 텍스트로 그래프를 그립니다. 무엇이 무엇에 연결되는지를
DOT라는 언어로 쓰면, 레이아웃 엔진이 모든 것의 자리를 찾아 줍니다.
이 문서는 dot-engine이 브라우저에서 실행하는 그대로의 동작을 모두
설명합니다.

왼쪽의 텍스트를 바꾸면 그림이 따라서 바뀝니다:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

키워드 하나를 찾고 있나요? [A–Z 키워드](./a-z)를 참조하세요. 직접
작성한 코드에서 dot-engine을 호출하려면
[시작하기](/ko/guide/getting-started)를 읽어 보세요.

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## 이 문서에 관하여 {#about}

dot-engine과 이 문서는 Graphviz 프로젝트와 독립적입니다. 키워드와 그
동작은 Graphviz 소스 코드에서 읽어 내고, Graphviz가 직접 만든 그림과
비교합니다. 둘이 다른 곳은 해당 페이지에 적혀 있습니다.

일부 글은 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/)를 바탕으로 합니다. 그런 페이지에는
끝에 그렇게 적혀 있습니다.
