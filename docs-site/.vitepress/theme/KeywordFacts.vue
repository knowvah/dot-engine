<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup lang="ts">
/**
 * The facts about one keyword, or a few that belong together, from the catalog:
 *
 *   ## lhead {#lhead}
 *
 *   <KeywordFacts ids="attribute:lhead" />
 *
 * The heading above it carries the anchor of the first keyword; the rows carry
 * those of the others. A keyword of another page, or an unknown one, fails the
 * build.
 */
import { computed } from 'vue';
import type { KeywordRow } from './docs-strings';
import { useKeywords } from './use-keywords';

const props = defineProps<{
  /** Catalog ids, separated by spaces. */
  ids: string;
}>();

const { rows, t, english, href } = useKeywords();

const shown = computed(() =>
  props.ids.split(/\s+/).map((id): KeywordRow => {
    const row = rows.value.find((candidate) => candidate.id === id);
    if (!row) throw new Error(`KeywordFacts: "${id}" is not a keyword of this page`);
    return row;
  }),
);

/** A column that says nothing in any row is left out. */
const has = computed(() => ({
  values: shown.value.some(({ values }) => values.length > 0),
  default: shown.value.some((row) => row.default !== null),
  minimum: shown.value.some(({ minimum }) => minimum !== null),
}));

/** The note is English; translated pages say it in their text. */
const notes = computed(() =>
  english.value ? shown.value.filter(({ statusNote }) => statusNote !== null) : [],
);
</script>

<template>
  <div class="keyword-facts">
    <table>
      <thead>
        <tr>
          <th scope="col">{{ t.keyword }}</th>
          <th scope="col">{{ t.appliesTo }}</th>
          <th scope="col">{{ t.engines }}</th>
          <th v-if="has.values" scope="col">{{ t.value }}</th>
          <th v-if="has.default" scope="col">{{ t.default }}</th>
          <th v-if="has.minimum" scope="col">{{ t.minimum }}</th>
          <th scope="col">{{ t.status }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in shown" :id="i > 0 ? row.anchor : undefined" :key="row.id">
          <th scope="row"><code>{{ row.label }}</code></th>
          <td>{{ row.appliesTo.map((place) => t.places[place]).join(', ') }}</td>
          <td>{{ row.engines === 'all' ? t.allEngines : row.engines.join(', ') }}</td>
          <td v-if="has.values">
            <a v-if="row.typeLink" :href="href(row.typeLink)">{{ row.values[0] }}</a>
            <template v-else>{{ row.values.join(', ') }}</template>
          </td>
          <td v-if="has.default">{{ row.default }}</td>
          <td v-if="has.minimum">{{ row.minimum }}</td>
          <td :class="['kf-status', row.status]">{{ t.statuses[row.status] }}</td>
        </tr>
      </tbody>
    </table>
    <p v-for="row in notes" :key="row.id" class="kf-note">
      <code>{{ row.label }}</code>: {{ row.statusNote }}
    </p>
  </div>
</template>

<style scoped>
.keyword-facts {
  margin: 1rem 0;
  font-size: 0.85rem;
}
.keyword-facts table {
  margin: 0;
}
.keyword-facts :is(th, td) {
  padding: 0.35rem 0.75rem;
  text-align: left;
  vertical-align: top;
}
.keyword-facts th[scope='row'] {
  white-space: nowrap;
}
.kf-status {
  white-space: nowrap;
  color: var(--vp-c-warning-1);
}
.kf-status.works {
  color: var(--vp-c-success-1);
}
.kf-note {
  margin: 0.5rem 0 0;
}
</style>
