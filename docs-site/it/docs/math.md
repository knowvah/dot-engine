---
description: Scrivi una formula in un'etichetta
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
