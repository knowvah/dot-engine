<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup lang="ts">
/** Every keyword in the catalog from A to Z, linked to its place in the docs. */
import { computed } from 'vue';
import type { KeywordRow } from './docs-strings';
import { useKeywords } from './use-keywords';

const { rows, t, href } = useKeywords();

/** `_background` and `<TD ALIGN>` are found under their first letter. */
const sortKey = ({ label }: KeywordRow): string => label.replace(/^[^A-Za-z]+/, '').toLowerCase();

const letters = computed(() => {
  const groups = new Map<string, KeywordRow[]>();
  const sorted = [...rows.value].sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en'));
  for (const row of sorted) {
    const letter = sortKey(row).charAt(0).toUpperCase();
    groups.set(letter, [...(groups.get(letter) ?? []), row]);
  }
  return [...groups];
});
</script>

<template>
  <div class="keyword-index">
    <nav class="ki-letters" :aria-label="t.keywordIndex">
      <a v-for="[letter] in letters" :key="letter" :href="`#letter-${letter}`">{{ letter }}</a>
    </nav>
    <section v-for="[letter, entries] in letters" :key="letter">
      <h2 :id="`letter-${letter}`" tabindex="-1">{{ letter }}</h2>
      <ul>
        <li v-for="row in entries" :key="row.id">
          <a v-if="row.link" :href="href(row.link)"><code>{{ row.label }}</code></a>
          <code v-else>{{ row.label }}</code>
          <span class="ki-kind">
            {{ t.kinds[row.kind] }}<template v-if="row.status !== 'works'">,
              <em>{{ t.statuses[row.status] }}</em></template>
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.ki-letters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  font-family: var(--vp-font-family-mono);
}
.keyword-index ul {
  columns: 18rem;
  list-style: none;
  padding: 0;
}
.keyword-index li {
  break-inside: avoid;
}
/* No page yet, so no link colour. */
.keyword-index li > code {
  color: var(--vp-c-text-2);
}
.ki-kind {
  margin-left: 0.4rem;
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}
</style>
