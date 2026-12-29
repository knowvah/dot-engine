---
description: Skriv teksten til en node, en kant eller en graf
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter

En etikett er teksten du ser. En node viser navnet sitt til du gir den en. Kanter, klynger
og grafen har ingen av seg selv.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Noder kan altså ha korte navn, som er lette å skrive, og lange etiketter.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Teksten har én av to former. I anførselstegn er den vanlig tekst, med kodene som er
beskrevet nedenfor. Mellom `<` og `>` er den [HTML-lignende](./html-text), og deler av den
kan være fete eller ha en annen farge.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lar noden være tom. I en [record](./records) deler etiketten også noden i felt.

## Nye linjer {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Det finnes tre koder for en ny linje. De sier også hvor linjen som **slutter** der, skal
stå: `\n` i midten, `\l` til venstre og `\r` til høyre.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

For tekst som skal stå helt til venstre, avslutt den siste linjen med `\l` også. Uten den
står den siste linjen i midten.

Teksten brytes aldri i linjer for deg. En lang etikett gir en bred node.

## Navn i teksten {#type-escstring}

<KeywordFacts ids="type:escString" />

Noen koder står for et navn. Sett en slik etikett én gang, for alle noder eller kanter, så
viser hver av dem sitt eget. De virker i etiketter og lenker slik de er; i et verktøytips skriver du to
omvendte skråstreker. Pek på en node for å se verktøytipset.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

For å skrive en omvendt skråstrek bruker du to: `"C:\\temp"`.

## \N, \G og \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` er navnet på noden. Den virker bare på noder.
- `\G` er navnet på grafen, eller klyngen, som en etikett hører til.
- `\L` er selve etiketten. Den er for lenker og verktøytips, ikke for etiketter.

I et [verktøytips](./links#tooltip) trenger disse kodene og `\E`, `\T` og `\H` to omvendte
skråstreker: `\\N`. Med én får du bare bokstaven. Slik er det også i Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T og \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

For kanter: `\T` er navnet på noden ved halen, `\H` den ved hodet, og `\E` er begge, med
operatoren mellom dem.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Spesialtegn {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Du kan skrive et hvilket som helst tegn som det er. Eller skriv det slik HTML gjør, med navn
eller nummer: `&eacute;`, `&#945;`, `&#x3b1;`. Et navn som ikke finnes, blir stående slik du
skrev det.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Sier hva `\l` og `\r` måler fra. Som standard er det nodens kantlinje. Med `true` er det
den bredeste linjen i teksten, så linjene holder sammen.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz-dokumentasjonen fører den opp for kanter, klynger og grafen også. Der gjør den
ingenting.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/escString/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
