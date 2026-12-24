// SPDX-License-Identifier: EPL-2.0
/**
 * The overlap modes. This file imports nothing: other files read the modes while they load,
 * and those files import each other in cycles.
 *
 * @see lib/neatogen/adjust.h
 */

/** Adjust modes, in C's enum order (modes above AM_SCALE take the early switch).
 * @see lib/neatogen/adjust.h:adjust_mode */
export const AM_NONE = 0;
export const AM_VOR = 1;
export const AM_SCALE = 2;
export const AM_NSCALE = 3;
export const AM_SCALEXY = 4;
export const AM_ORTHO = 5;
export const AM_ORTHO_YX = 6;
export const AM_ORTHOXY = 7;
export const AM_ORTHOYX = 8;
export const AM_PORTHO = 9;
export const AM_PORTHO_YX = 10;
export const AM_PORTHOXY = 11;
export const AM_PORTHOYX = 12;
export const AM_COMPRESS = 13;
export const AM_VPSC = 14;
export const AM_IPSEP = 15;
export const AM_PRISM = 16;

/** @see lib/neatogen/adjust.h:adjust_data (mode, print, value) */
export interface AdjustData {
  mode: number;
  print: string;
  value: number;
}
