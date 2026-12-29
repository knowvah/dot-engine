---
description: Пишите имена с пробелами, длинные строки и комментарии
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Имена, строки и комментарии

Имена узлов и значения атрибутов подчиняются одним и тем же правилам. Простое слово можно
писать как есть. Всё остальное берётся в кавычки.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Кавычки никогда не будут ошибкой. Если вы не уверены или имена пишет программа, берите в
кавычки все.

## Простые слова {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Буквы, цифры и `_`, но без цифры в начале. Буквы других языков считаются буквами.

```dot sample
digraph {
  first_step -> café
}
```

Дефис к ним не относится: `a-b` — ошибка, а `"a-b"` — имя.

## Числа {#syntax-number}

<KeywordFacts ids="syntax:number" />

Числу кавычки не нужны. В нём могут быть знак «минус» и десятичная точка.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Имена сравниваются как текст, поэтому `1` и `1.0` — это два узла. Буква сразу после числа
разделяет его: `1a` даёт предупреждение и два узла, `1` и `a`.

## В кавычках {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Между двойными кавычками разрешено всё. Кавычку внутри них пишут как `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` и `"a"` — это один и тот же узел: кавычки не входят в имя. В
[метке](./labels#type-escstring) свой смысл есть и у других сочетаний с `\`.

## HTML-подобные {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Значение между `<` и `>` читается как HTML-подобный текст. Оно предназначено для меток.
См. [текст](./html-text) и [таблицы](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Скобки входят в то, чем это является: `<a>` и `"a"` — два узла.

## Длинные строки {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Растянуть строку на несколько строк файла можно двумя способами. Соедините строки в
кавычках знаком `+` или закончите строку файла символом `\` внутри кавычек. Ни то ни другое
не добавляет в текст перенос строки.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Пробелы в начале следующей строки становятся частью строки, поэтому с `+` проще сохранить
аккуратный вид.

## Комментарии для читателя {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Так же, как в C и в сценариях оболочки. `//` и `#` действуют до конца строки, а
`/* … */` может быть любой длины.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Внутри кавычек это обычный текст, поэтому веб-адрес в строке в безопасности.

## Комментарии в выводе {#comment}

<KeywordFacts ids="attribute:comment" />

Текст попадает в SVG как XML-комментарий рядом с узлом или ребром. На рисунке его не
видно. Он помогает найти нужное место в файле.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/lang.html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
