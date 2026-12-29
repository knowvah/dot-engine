// SPDX-License-Identifier: EPL-2.0
/** The language switcher must not lead to a page that a language does not have yet. */
import { describe, expect, it } from 'vitest';
import { leavePendingPages, pendingTarget } from '../../docs-site/.vitepress/theme/pending.js';

const PENDING = { de: ['docs/'] };

describe('pendingTarget', () => {
  it.each([
    ['/de/docs/ports', '/de/'], ['/de/docs/', '/de/'], ['/de/docs', '/de/'],
    ['/de/docs/ports?x=1#lhead', '/de/'],
    ['/docs/ports', null], ['/es/docs/ports', null], ['/de/guide/docs/x', null], ['/de/', null], ['/', null],
  ])('sends %s to %s', (href, target) => {
    expect(pendingTarget(href, PENDING)).toBe(target);
  });
});

describe('leavePendingPages', () => {
  const visit = async (href: string): Promise<{ allowed: unknown; went: string[] }> => {
    const went: string[] = [];
    const router = { go: async (to: string) => { went.push(to); } } as Parameters<typeof leavePendingPages>[0];
    leavePendingPages(router, PENDING);
    return { allowed: await router.onBeforeRouteChange!(href), went };
  };

  it('goes to the start page of the language instead', async () => {
    expect(await visit('/de/docs/ports')).toEqual({ allowed: false, went: ['/de/'] });
  });

  it('leaves other pages alone', async () => {
    expect(await visit('/de/guide/api')).toEqual({ allowed: true, went: [] });
  });
});
