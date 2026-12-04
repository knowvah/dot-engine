// SPDX-License-Identifier: EPL-2.0
//
// Issue #301 harness (copied from issue #300's): a JSON value with every
// object's keys sorted, so two json documents can be compared by value. Used
// by survey-table.mjs.

/**
 * @param {unknown} v
 * @returns {unknown}
 */
export function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v === null || typeof v !== 'object') return v;
  return Object.fromEntries(
    Object.keys(v)
      .sort()
      .map((k) => [k, sortKeys(v[k])]),
  );
}
