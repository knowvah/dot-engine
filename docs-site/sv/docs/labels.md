---
description: Skriv texten för en nod, en kant eller en graf
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter

En etikett är den text du ser. En nod visar sitt namn tills du ger den en etikett. Kanter,
kluster och grafen har ingen egen.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Noder kan alltså ha korta namn, som är lätta att skriva, och långa etiketter.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Texten kommer i en av två former. Inom citattecken är den vanlig text, med de koder som
beskrivs nedan. Mellan `<` och `>` är den [HTML-liknande](./html-text), och delar av den kan
vara feta eller ha en annan färg.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lämnar noden tom. I en [record](./records) delar etiketten också upp noden i fält.

## Nya rader {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Det finns tre koder för en ny rad. De säger också vart den rad som **slutar** där hamnar:
`\n` i mitten, `\l` till vänster och `\r` till höger.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

För text som helt står till vänster, avsluta även sista raden med `\l`. Utan det hamnar sista
raden i mitten.

Text bryts aldrig i rader åt dig. En lång etikett ger en bred nod.

## Namn i texten {#type-escstring}

<KeywordFacts ids="type:escString" />

Vissa koder står för ett namn. Ange en sådan etikett en gång, för alla noder eller kanter, så
visar var och en sitt eget. De fungerar i etiketter och länkar som de är; i ett verktygstips
skriver du två omvända snedstreck. Peka på en nod för att se dess verktygstips.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Om du vill skriva ett omvänt snedstreck använder du två: `"C:\\temp"`.

## \N, \G och \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` är nodens namn. Det fungerar bara för noder.
- `\G` är namnet på grafen, eller klustret, som en etikett tillhör.
- `\L` är själva etiketten. Den är till för länkar och verktygstips, inte för etiketter.

I ett [verktygstips](./links#tooltip) behöver de här koderna och `\E`, `\T` och `\H` två omvända
snedstreck: `\\N`. Med ett får du bara bokstaven. Så är det även i Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T och \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

För kanter: `\T` är namnet på noden vid svansen, `\H` den vid huvudet, och `\E` är båda, med
operatorn mellan dem.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Specialtecken {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Du kan skriva vilket tecken som helst som det är. Eller skriva det på HTML-sätt, med namn
eller nummer: `&eacute;`, `&#945;`, `&#x3b1;`. Ett namn som inte finns förblir som du skrev
det.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Säger vad `\l` och `\r` mäter från. Som standard är det nodens kontur. Med `true` är det
textens bredaste rad, så att raderna hålls ihop.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz-dokumentationen listar det för kanter, kluster och grafen också. Det gör ingenting
där.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/escString/),
licensierad under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
