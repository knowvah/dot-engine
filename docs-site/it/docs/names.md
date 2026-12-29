---
description: Scrivi nomi con spazi, stringhe lunghe e commenti
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nomi, stringhe e commenti

I nomi dei nodi e i valori degli attributi seguono le stesse regole. Una parola semplice può
stare così com'è. Tutto il resto va tra virgolette.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Le virgolette non sono mai sbagliate. Se non hai certezze, o se è un programma a scrivere i
nomi, metti le virgolette attorno a tutti.

## Parole semplici {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Lettere, cifre e `_`, ma nessuna cifra all'inizio. Le lettere di altre lingue contano come
lettere.

```dot sample
digraph {
  first_step -> café
}
```

Il trattino non è tra questi: `a-b` è un errore, e `"a-b"` è un nome.

## Numeri {#syntax-number}

<KeywordFacts ids="syntax:number" />

Un numero non ha bisogno di virgolette. Può avere un segno meno e un punto decimale.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

I nomi vengono confrontati come testo, quindi `1` e `1.0` sono due nodi. Una lettera subito
dopo un numero lo spezza: `1a` dà un avviso e due nodi, `1` e `a`.

## Tra virgolette {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Tra virgolette doppie è consentito tutto. Al loro interno scrivi una virgoletta come `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` e `"a"` sono lo stesso nodo: le virgolette non fanno parte del nome. In
un'[etichetta](./labels#type-escstring), anche altre combinazioni con `\` hanno un
significato.

## In stile HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Un valore tra `<` e `>` viene letto come testo in stile HTML. È pensato per le etichette.
Vedi [il testo](./html-text) e [le tabelle](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Le parentesi angolari fanno parte di ciò che è: `<a>` e `"a"` sono due nodi.

## Stringhe lunghe {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Ci sono due modi per distribuire una stringa su più righe. Unisci stringhe tra virgolette con
`+`, oppure termina una riga con `\` all'interno delle virgolette. Nessuno dei due aggiunge
un'interruzione di riga al testo.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Gli spazi all'inizio della riga successiva diventano parte della stringa, perciò con `+` è
più facile tenere tutto ordinato.

## Commenti per chi legge {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Gli stessi del C e degli script di shell. `//` e `#` arrivano fino alla fine della riga, e
`/* … */` può avere qualsiasi lunghezza.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Tra virgolette sono testo semplice, quindi un indirizzo web in una stringa è al sicuro.

## Commenti nell'output {#comment}

<KeywordFacts ids="attribute:comment" />

Il testo finisce nell'SVG come commento XML, accanto al nodo o all'arco. Nel disegno non lo
vedi. Ti aiuta a trovare un punto nel file.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/lang.html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
