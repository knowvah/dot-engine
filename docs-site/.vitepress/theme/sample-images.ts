// SPDX-License-Identifier: EPL-2.0
/**
 * Pictures for the live samples. dot-engine reads no files, so it has to be told
 * how large a picture is. Import this in a page whose samples show one.
 */
import { setImageSizer } from '@knowvah/dot-engine';
import { SAMPLE_IMAGES } from '../sample-images';

setImageSizer((src) => SAMPLE_IMAGES[src] ?? null);
