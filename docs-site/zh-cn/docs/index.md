---
description: Graphviz 的每一个关键字，附可编辑的示例
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz 文档

Graphviz 根据文本绘制图。您用一种叫作 DOT 的语言写出什么与什么相连，
布局引擎为每样东西找到位置。这些页面按照 dot-engine
在浏览器中运行的实际行为，对这一切做了说明。

修改左侧的文本，图形会随之更新：

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

在查找某个关键字？请参阅[关键字 A–Z](./a-z)。要在您自己的代码中调用
dot-engine，请阅读[快速开始](/zh-cn/guide/getting-started)。

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## 关于这些页面 {#about}

dot-engine 和本文档独立于 Graphviz 项目。关键字及其行为是从
Graphviz 源代码中读出的，并与 Graphviz 本身生成的图形做过比较。
两者不一致的地方，页面会说明。

部分文字改编自 [Graphviz 文档](https://graphviz.org/docs/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。
相应页面会在末尾注明。
