// SPDX-License-Identifier: EPL-2.0
import { defineAsyncComponent, h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
// Brand: the Warm Studio palette as VitePress variables, the brand mono
// face self-hosted at the two weights the corporate site loads, and this
// site's own rules for where that face applies. Same stack as plantuml-ts.
import '@knowvah/theme/vitepress';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './custom.css';
import Playground from './Playground.vue';
import GoldenGallery from './GoldenGallery.vue';
import StaleBanner from './StaleBanner.vue';
import KeywordFacts from './KeywordFacts.vue';
import KeywordIndex from './KeywordIndex.vue';
import { leavePendingPages } from './pending';
import { DotDiagram } from '@knowvah/vitepress-plugin-dot/client';
import '@knowvah/vitepress-plugin-dot/style.css';

export default {
  extends: DefaultTheme,
  // Localized "English source changed" notice above translated pages.
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(StaleBanner) }),
  enhanceApp({ app, router, siteData }) {
    leavePendingPages(router, siteData.value.themeConfig.pendingByPrefix ?? {});
    app.component('Playground', Playground);
    // ```dot sample fences. In a chunk of its own, loaded by pages that have one.
    app.component('DotSample', defineAsyncComponent(() => import('./DotSample.vue')));
    app.component('GoldenGallery', GoldenGallery);
    app.component('KeywordFacts', KeywordFacts);
    app.component('KeywordIndex', KeywordIndex);
    // client-mode ```graphviz fences render via this component (live src engine
    // through the config.ts vite alias).
    app.component('DotDiagram', DotDiagram);
  },
} satisfies Theme;
