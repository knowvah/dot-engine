// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EN, LOCALES, type DocsLocale } from '../../docs-site/.vitepress/i18n.js';
import {
  EN_COMPONENTS,
  pickStrings,
} from '../../docs-site/.vitepress/theme/strings.js';

const themeFile = (name: string) =>
  readFileSync(
    fileURLToPath(
      new URL(`../../docs-site/.vitepress/theme/${name}`, import.meta.url),
    ),
    'utf8',
  );
const templateOf = (vue: string) => vue.slice(vue.indexOf('<template>'));

const PLAYGROUND = themeFile('Playground.vue');
const TEMPLATE = templateOf(PLAYGROUND);
const SAMPLE = themeFile('DotSample.vue');

const DE_FIXTURE: DocsLocale = {
  label: 'Deutsch',
  lang: 'de-DE',
  ui: EN,
  components: { ...EN_COMPONENTS, exportSvg: 'SVG exportieren' },
};

/** The table config.ts publishes as `themeConfig.componentsByLang`. */
const BY_LANG = { [DE_FIXTURE.lang]: DE_FIXTURE.components };

describe('Playground strings', () => {
  it('resolves a registered locale through its lang', () => {
    expect(pickStrings('de-DE', BY_LANG).exportSvg).toBe('SVG exportieren');
  });

  it('uses English for the root and for an unregistered lang', () => {
    expect(pickStrings('en-US', BY_LANG)).toBe(EN_COMPONENTS);
    expect(pickStrings('fr-FR', BY_LANG)).toBe(EN_COMPONENTS);
  });

  it('binds every control label to the resolved strings', () => {
    expect(PLAYGROUND).toContain(
      'pickStrings(lang.value, theme.value.componentsByLang)',
    );
    expect(TEMPLATE).toContain('{{ t.engineLabel }}:');
    expect(TEMPLATE).toContain('{{ t.explore }}');
    expect(TEMPLATE).toContain('{{ t.exportSvg }}');
    expect(TEMPLATE).toContain('{{ t.exportPng }}');
    expect(TEMPLATE).toContain(':aria-label="t.dotSource"');
    expect(TEMPLATE).toContain(':aria-label="t.renderedSvg"');
  });

  it('keeps no English control literal in the template', () => {
    const literals = [
      EN_COMPONENTS.engineLabel,
      EN_COMPONENTS.exportSvg,
      EN_COMPONENTS.exportPng,
      EN_COMPONENTS.dotSource,
      EN_COMPONENTS.renderedSvg,
    ];
    expect(literals.filter((s) => TEMPLATE.includes(s))).toEqual([]);
  });
});

describe('DotSample strings', () => {
  it('binds every label to the resolved strings', () => {
    const template = templateOf(SAMPLE);
    expect(SAMPLE).toContain('pickStrings(lang.value, theme.value.componentsByLang)');
    expect(template).toContain(':aria-label="t.dotSource"');
    expect(template).toContain(':aria-label="t.renderedSvg"');
    expect(template).toContain('{{ t.reset }}');
    expect(template).not.toContain('{{ error }}');
  });

  it.each([['DotSample', SAMPLE], ['Playground', PLAYGROUND]])('%s shows messages in the box', (_name, vue) => {
    const box = /<DrawMessages[^]*?\/>/.exec(templateOf(vue))![0];
    expect(box).toContain(':heading="failed ? t.renderFailed : t.drawnWithWarnings"');
    expect(box).toContain(':messages="messages"');
    expect(box).toContain(':note="failed && svg ? t.oldDrawing : undefined"');
  });

  it('does not load the explorer', () => {
    const imports = [SAMPLE, themeFile('use-dot-editor.ts')]
      .flatMap((code) => [...code.matchAll(/(?:from|import\()\s*'([^']+)'/g)])
      .map((m) => m[1]);
    expect(imports).toContain('@knowvah/dot-engine');
    expect(imports.filter((i) => /explore/i.test(i!))).toEqual([]);
  });
});

describe('component strings of every language', () => {
  it('covers the 23 translations', () => {
    expect(Object.keys(LOCALES)).toHaveLength(23);
  });

  it.each(Object.entries(LOCALES))('%s has every string', (_prefix, locale) => {
    expect(Object.keys(locale.components).sort()).toEqual(Object.keys(EN_COMPONENTS).sort());
    expect(Object.values(locale.components).filter((text) => text.trim() === '')).toEqual([]);
  });
});
