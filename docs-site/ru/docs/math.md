---
description: Напишите формулу в метке
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Формулы в LaTeX

Метки могут содержать формулы в LaTeX. Это дополнение dot-engine: Graphviz рисует текст
формулы или сообщает об ошибке.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

На своей странице вам понадобится ещё и пакет `@knowvah/dot-engine-mathjax`. В руководстве
сказано, [как его добавить](/ru/guide/api#setmathrenderer). Без него метка будет
«Install a math renderer».

Формула с ошибкой отображается как «Invalid LaTeX». В сообщении об ошибке сказано, что не
так.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

С `latex` вся метка — это одна формула. Работает для меток узлов, рёбер, кластеров и графа,
а также для меток на концах ребра.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Слова рисуются как переменные. Обычный текст помещайте в `\text{…}`.
- Размер и цвет берутся из [`fontsize`](./fonts#fontsize) и
  [`fontcolor`](./fonts#fontcolor). Шрифт всегда тот, что у формул.
- `\N` по-прежнему означает [имя узла](./labels#syntax-escape-n), а `\n` начинает новую
  строку, но только если за ним не идёт буква: `\nu` — греческая буква.
- Для записей и HTML-подобных меток не делает ничего и выдаёт предупреждение.

## Формулы в несколько строк {#lines}

Поместите строки в окружение, такое как `aligned`. Каждый `&` — это место, по которому строки
выравниваются, а `\\` начинает следующую строку.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Из документа LaTeX скопируйте одну формулу вместе с окружающими её `\begin{…}` и `\end{…}`:
без них `&` — ошибка. Не берите `\documentclass`, `\usepackage` и
`\begin{document}`. Метка содержит формулу, а не документ.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Формула внутри [HTML-подобной метки](./html-text), рядом с текстом или в ячейке таблицы.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Размер и цвет берутся из окружающего [`FONT`](./html-text#font). Пишите `&lt;` вместо `<` и
`&amp;` вместо `&`. Крупные знаки, такие как `\sum`, здесь меньше, чтобы помещаться в строку
текста.
