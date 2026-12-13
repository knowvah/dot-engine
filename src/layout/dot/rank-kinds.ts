// SPDX-License-Identifier: EPL-2.0
/**
 * The kinds of a rank set, as `rank_set_class` returns them and `ND_ranktype`
 * holds them. A file without imports, so that `rank.ts` and `rank-minmax.ts`
 * can both read it without importing each other.
 * @see lib/common/const.h:SAMERANK
 * @see lib/common/const.h:CLUSTER
 */
export const SAMERANK   = 1;
export const MINRANK    = 2;
export const SOURCERANK = 3;
export const MAXRANK    = 4;
export const SINKRANK   = 5;
export const LEAFSET    = 6;
export const CLUSTER    = 7;
