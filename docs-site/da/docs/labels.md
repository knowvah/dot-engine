---
description: Skriv teksten til en knude, en kant eller en graf
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter

En etiket er den tekst, du ser. En knude viser sit navn, indtil du giver den en. Kanter,
clustere og grafen har ingen af sig selv.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Så knuder kan have korte navne, som er nemme at skrive, og lange etiketter.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Teksten findes i en af to former. I anførselstegn er det almindelig tekst med de koder, der
beskrives nedenfor. Mellem `<` og `>` er den [HTML-lignende](./html-text), og dele af den
kan være fede eller have en anden farve.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lader knuden være tom. I en [record](./records) deler etiketten også knuden i
felter.

## Nye linjer {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Der er tre koder for en ny linje. De siger også, hvor den linje, der **slutter** dér,
placeres: `\n` i midten, `\l` til venstre og `\r` til højre.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Skal al tekst stå til venstre, så slut også den sidste linje med `\l`. Uden det står den
sidste linje i midten.

Tekst bliver aldrig brudt i linjer for dig. En lang etiket giver en bred knude.

## Navne i teksten {#type-escstring}

<KeywordFacts ids="type:escString" />

Nogle koder står for et navn. Angiv sådan en etiket én gang, for alle knuder eller kanter,
så viser hver sit eget. De virker i etiketter og links, som de er; i et værktøjstip skal
du skrive to omvendte skråstreger. Peg på en knude for at se dens værktøjstip.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Vil du skrive en omvendt skråstreg, så brug to: `"C:\\temp"`.

## \N, \G og \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` er knudens navn. Den virker kun på knuder.
- `\G` er navnet på den graf, eller den cluster, som en etiket hører til.
- `\L` er selve etiketten. Den er til links og værktøjstips, ikke til etiketter.

I et [værktøjstip](./links#tooltip) kræver disse koder og `\E`, `\T` og `\H` to omvendte
skråstreger: `\\N`. Med én får du kun bogstavet. Sådan er det også i Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T og \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Til kanter: `\T` er navnet på knuden ved halen, `\H` den ved hovedet, og `\E` er begge, med
operatoren mellem dem.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Specialtegn {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Du kan skrive ethvert tegn, som det er. Eller skriv det, som HTML gør det, med navn eller
nummer: `&eacute;`, `&#945;`, `&#x3b1;`. Et navn, der ikke findes, bliver stående, som du
skrev det.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Siger, hvad `\l` og `\r` måler ud fra. Som standard er det knudens omrids. Med `true` er det
tekstens bredeste linje, så linjerne holdes samlet.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz-dokumentationen anfører den også for kanter, clustere og grafen. Den gør ingenting
dér.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/escString/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
