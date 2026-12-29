---
description: 编写带空格的名称、长字符串和注释
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 名称、字符串和注释

节点名称和属性值遵循相同的规则。普通单词可以原样书写。
其他任何内容都要放在引号中。

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

加引号永远不会错。如果您不确定，或者名称由程序生成，
就给所有名称都加上引号。

## 普通单词 {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

由字母、数字和 `_` 组成，但开头不能是数字。
其他语言的字母也算作字母。

```dot sample
digraph {
  first_step -> café
}
```

连字符不在其列：`a-b` 是错误，`"a-b"` 才是一个名称。

## 数字 {#syntax-number}

<KeywordFacts ids="syntax:number" />

数字不需要引号。它可以带负号和小数点。

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

名称按文本比较，因此 `1` 和 `1.0` 是两个节点。
紧跟在数字后面的字母会把它拆开：`1a`
会产生一个警告和两个节点 `1` 与 `a`。

## 引号内 {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

双引号之间可以写任何内容。其中的引号要写成 `\"`。

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` 和 `"a"` 是同一个节点：引号不是名称的一部分。
在[标签](./labels#type-escstring)中，`\` 与其他字符的组合也有含义。

## 类 HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

位于 `<` 和 `>` 之间的值按类 HTML 文本读取。它用于标签。
参阅[文本](./html-text)和[表格](./html-tables)。

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

尖括号是其本质的一部分：`<a>` 和 `"a"` 是两个节点。

## 长字符串 {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

有两种方法把一个字符串分成多行书写：用 `+` 连接带引号的字符串，
或者在引号内以 `\` 结束一行。两者都不会在文字中加入换行。

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

下一行开头的空格会成为字符串的一部分，因此用 `+`
更容易保持整洁。

## 给读者的注释 {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

与 C 和 shell 脚本中相同。`//` 和 `#` 的注释延续到行尾，
`/* … */` 可以是任意长度。

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

在引号内它们只是普通文本，因此字符串中的网址是安全的。

## 输出中的注释 {#comment}

<KeywordFacts ids="attribute:comment" />

这段文字会作为 XML 注释写入 SVG，紧挨着相应的节点或边。
您在图形中看不到它。它能帮助您在文件中找到某个位置。

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/lang.html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
