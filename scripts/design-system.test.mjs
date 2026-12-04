import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// The shared Studio design system (src/ds/tokens.css + src/ds/components.css) is the single
// source of colour for Light and Dark; src/index.css maps the OSI token names onto it.
const tokens = await readFile(new URL('../src/ds/tokens.css', import.meta.url), 'utf8');
const components = await readFile(new URL('../src/ds/components.css', import.meta.url), 'utf8');
const ds = tokens + components;
const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');

function block(source, selectorStart) {
  const start = source.indexOf(selectorStart);
  assert.ok(start >= 0, `Missing block ${selectorStart}`);
  const open = source.indexOf('{', start);
  const close = source.indexOf('\n}', open);
  return source.slice(open + 1, close);
}

function parse(body) {
  return Object.fromEntries(
    [...body.matchAll(/(--ds-[\w-]+):\s*(#[\da-fA-F]{6})\s*;/g)].map(([, name, value]) => [name, value.slice(1)])
  );
}

const night = parse(block(tokens, ":root,\n:root[data-theme='dark']"));
const day = { ...night, ...parse(block(tokens, ":root[data-theme='light']")) };

function luminance(hex) {
  const linear = hex
    .match(/.{2}/g)
    .map((part) => parseInt(part, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return linear.reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(tokens, foreground, background) {
  assert.ok(tokens[foreground], `Missing token ${foreground}`);
  assert.ok(tokens[background], `Missing token ${background}`);
  const [high, low] = [luminance(tokens[foreground]), luminance(tokens[background])].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}

const surfaces = ['--ds-canvas', '--ds-surface', '--ds-surface-subtle'];
const textTokens = [
  '--ds-ink',
  '--ds-ink-2',
  '--ds-ink-muted',
  '--ds-accent',
  '--ds-success',
  '--ds-warning',
  '--ds-danger',
  '--ds-info'
];

for (const [name, tokens] of [
  ['Night', night],
  ['Day', day]
]) {
  test(`${name}: text and feedback colours meet WCAG AA on every surface`, () => {
    for (const foreground of textTokens) {
      for (const background of surfaces) {
        const ratio = contrast(tokens, foreground, background);
        assert.ok(ratio >= 4.5, `${name} ${foreground} on ${background} is ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
      }
    }
  });

  test(`${name}: primary fills, raised surfaces and control borders are AA`, () => {
    for (const fill of ['--ds-primary', '--ds-primary-hover']) {
      assert.ok(contrast(tokens, '--ds-on-primary', fill) >= 4.5, `${name} white text on ${fill}`);
    }
    assert.ok(contrast(tokens, '--ds-ink', '--ds-surface-raised') >= 4.5, `${name} ink on raised`);
    assert.ok(contrast(tokens, '--ds-ink-2', '--ds-surface-raised') >= 4.5, `${name} ink-2 on raised`);
    assert.ok(contrast(tokens, '--ds-ink-muted', '--ds-surface-raised') >= 4.5, `${name} muted on raised`);
    assert.ok(contrast(tokens, '--ds-accent', '--ds-surface-raised') >= 4.5, `${name} accent on raised`);
    // Non-text UI boundaries need 3:1 (WCAG 1.4.11).
    for (const background of surfaces) {
      assert.ok(contrast(tokens, '--ds-stroke-strong', background) >= 3, `${name} control border on ${background}`);
    }
  });
}

test('Day: feedback ink is AA on its own tinted fill', () => {
  for (const kind of ['info', 'success', 'warning', 'danger', 'violet']) {
    const ratio = contrast(day, `--ds-${kind}`, `--ds-${kind}-soft`);
    assert.ok(ratio >= 4.5, `Day --ds-${kind} on its soft fill is ${ratio.toFixed(2)}:1`);
  }
});

test('OSI tokens alias the shared design system', () => {
  const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(theme, 'src/index.css must declare the Tailwind design tokens');
  for (const [name, alias] of [
    ['--color-canvas', '--ds-canvas'],
    ['--color-surface', '--ds-surface'],
    ['--color-ink-primary', '--ds-ink'],
    ['--color-accent-strong', '--ds-accent'],
    ['--color-danger', '--ds-danger'],
    ['--font-sans', '--ds-font-sans']
  ]) {
    assert.match(theme, new RegExp(`${name}:\\s*var\\(${alias}\\)`), `${name} must alias ${alias}`);
  }
});

test('low-contrast Tailwind text utilities resolve to AA-safe semantic tokens', () => {
  const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  for (const name of [
    '--color-slate-400',
    '--color-slate-500',
    '--color-indigo-500',
    '--color-emerald-500',
    '--color-emerald-600',
    '--color-amber-500',
    '--color-amber-600',
    '--color-red-500'
  ]) {
    assert.match(theme, new RegExp(`${name}:\\s*var\\(--color-`), `${name} must alias a semantic token`);
  }
});

test('global layout and interaction styles consume the shared design tokens', () => {
  assert.match(ds, /background-color:\s*var\(--ds-canvas\)/);
  assert.match(ds, /outline:\s*2px solid var\(--ds-focus\)/);
  assert.match(css, /data-theme='dark'/);
  for (const name of ['--ds-font-sans', '--ds-font-mono', '--ds-radius-card', '--ds-shadow-card']) {
    assert.ok(ds.includes(name), `Missing typography, shape or elevation token ${name}`);
  }
});
