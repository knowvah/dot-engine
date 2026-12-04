// SPDX-License-Identifier: EPL-2.0

/**
 * mapbool(p) is mapBool(p, false): an unset or empty value is false; "false"
 * and "no" are false and "true" and "yes" true, in any case; a value whose
 * first character is a digit is `atoi(p) != 0`; anything else (e.g. "none",
 * "-1", " 1") is the default, false.
 * @see lib/common/utils.c:mapBool (305-319), mapbool (321)
 */
export function mapbool(s: string | undefined): boolean {
  if (!s) return false; // !p || *p == '\0': `!s` is true for undefined and ''
  const l = s.toLowerCase();
  if (l === 'false' || l === 'no') return false;
  if (l === 'true' || l === 'yes') return true;
  if (s[0] >= '0' && s[0] <= '9') return parseInt(s, 10) !== 0;
  return false;
}
