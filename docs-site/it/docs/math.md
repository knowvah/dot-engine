---
description: Scrivi una formula in un'etichetta
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formule in LaTeX

Le etichette possono contenere formule in LaTeX. È un'aggiunta di dot-engine: Graphviz
disegna il testo della formula, oppure segnala un errore.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Nella tua pagina ti serve anche il pacchetto `@knowvah/dot-engine-mathjax`. La guida dice
[come aggiungerlo](/it/guide/api#setmathrenderer). Senza, l'etichetta è «Install a math
renderer».

Una formula con uno sbaglio compare come «Invalid LaTeX». L'errore dice che cosa non va.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Con `latex`, l'intera etichetta è una sola formula. Funziona per le etichette di nodi, archi,
cluster e del grafo, e per quelle alle estremità di un arco.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Le parole vengono disegnate come variabili. Metti il testo in `\text{…}`.
- Dimensione e colore vengono da [`fontsize`](./fonts#fontsize) e
  [`fontcolor`](./fonts#fontcolor). Il font è sempre quello delle formule.
- `\N` è ancora il [nome del nodo](./labels#syntax-escape-n), e `\n` inizia una nuova riga, ma
  solo se non segue una lettera: `\nu` è una lettera greca.
- Non ha effetto sui record e sulle etichette in stile HTML, e dà un avviso.

## Formule su più righe {#lines}

Metti le righe in un ambiente come `aligned`. Ogni `&` è un punto in cui le righe vengono
allineate, e `\\` inizia la riga successiva.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Da un documento LaTeX, copia una formula, con il `\begin{…}` e l'`\end{…}` che la
racchiudono: senza, `&` è un errore. Lascia fuori `\documentclass`, `\usepackage` e
`\begin{document}`. Un'etichetta contiene una formula, non un documento.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Una formula dentro un'[etichetta in stile HTML](./html-text), accanto a del testo o in una
cella di una tabella.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Dimensione e colore vengono dal [`FONT`](./html-text#font) che la circonda. Scrivi `&lt;` per
`<` e `&amp;` per `&`. I segni grandi come `\sum` qui sono più piccoli, in modo che stiano in
una riga di testo.
