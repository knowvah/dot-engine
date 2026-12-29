---
description: Todas las palabras clave de Graphviz, con ejemplos que puedes editar
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Documentación de Graphviz

Graphviz dibuja grafos a partir de texto. Escribes qué está conectado con qué, en un
lenguaje llamado DOT, y un motor de diseño busca un sitio para cada cosa. Estas páginas
lo describen todo tal como lo ejecuta dot-engine, en el navegador.

Cambia el texto de la izquierda, y el dibujo se actualiza:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

¿Buscas una palabra clave? Consulta [Palabras clave de la A a la Z](./a-z). Para llamar a
dot-engine desde tu propio código, lee [Primeros pasos](/es/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Sobre estas páginas {#about}

dot-engine y esta documentación son independientes del proyecto Graphviz. Las palabras
clave y su comportamiento se toman del código fuente de Graphviz y se comparan con
dibujos del propio Graphviz. Donde los dos difieren, la página lo dice.

Parte del texto está adaptado de la
[documentación de Graphviz](https://graphviz.org/docs/), con licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Esas páginas lo dicen al final.
