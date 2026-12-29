---
description: Graphviz 的所有關鍵字，附可編輯的範例
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz 文件

Graphviz 根據文字繪製圖。您用一種稱為 DOT 的語言
寫出什麼與什麼相連，版面配置引擎會為每樣東西找到位置。
這些頁面依照 dot-engine 在瀏覽器中實際執行的方式，說明其全部內容。

修改左側的文字，圖形就會跟著變化：

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

在找某個關鍵字嗎？請見[關鍵字 A–Z](./a-z)。要在自己的程式碼中
呼叫 dot-engine，請閱讀[快速入門](/zh-tw/guide/getting-started)。

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## 關於這些頁面 {#about}

dot-engine 和這份文件獨立於 Graphviz 專案。關鍵字及其行為
是從 Graphviz 原始碼讀出的，並與 Graphviz 本身產生的圖形比對過。
兩者有差異之處，頁面上會註明。

部分文字改編自 [Graphviz 文件](https://graphviz.org/docs/)，
以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。
這類頁面會在結尾註明。
