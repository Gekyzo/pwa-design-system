import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCatalog, rulesOf } from '../catalog.js';

const css = readFileSync(new URL('../design-system.css', import.meta.url), 'utf8');
const catalog = parseCatalog({ css, sprite: '' });
const rules = rulesOf(css);

// The checks below say "holds", not "holds exactly": a later shared addition does not fail them.
const CORE = [
  'app-header', 'badge', 'banner', 'button', 'chip', 'empty-state', 'fab', 'field', 'group-head', 'icon', 'input',
  'item-list', 'item-row', 'list-group', 'nav-bar', 'pill', 'ring', 'section-head', 'segmented', 'select', 'sheet',
  'swipe-action', 'switch', 'toast',
];

// The 73 shared tokens: 70 custom properties of :root and the colour scheme of :root and of each theme.
const TOKENS = [
  '--bg', '--surface', '--surface-2', '--text', '--muted', '--line', '--control', '--primary', '--on-primary', '--done', '--on-done',
  '--done-soft', '--ink', '--on-ink', '--secondary', '--accent', '--accent-text', '--accent-soft', '--danger',
  '--warning', '--toast-bg', '--toast-text', '--knob', '--scrim', '--font', '--font-mono', '--text-xs', '--text-s',
  '--text-label', '--text-m', '--text-h', '--text-l', '--text-xl', '--weight-normal', '--weight-medium', '--weight-strong', '--space-half', '--space-1', '--space-2',
  '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--radius-s', '--radius-control', '--radius-m', '--radius-l', '--radius-xl',
  '--radius-pill', '--radius-round', '--tap', '--tap-l', '--dock-height', '--icon', '--icon-s', '--arrow', '--nav-height',
  '--rail-width', '--side-sheet', '--content-max', '--pane-list', '--art-width', '--logo', '--shadow-s', '--shadow-l', '--motion-fast',
  '--motion', '--motion-slow', '--ease',
];
const SCHEMES = [':root color-scheme', ':root[data-theme="light"] color-scheme', ':root[data-theme="dark"] color-scheme'];

const of = (layer) => catalog.components.filter((part) => part.layer === layer).map((part) => part.name);

test('the catalogue of the shared stylesheet has no error', () => {
  assert.deepEqual(catalog.errors, []);
});

test('the components layer holds the 24 core components', () => {
  for (const name of CORE) assert.ok(of('components').includes(name), name);
});

test('the base layer holds main and the layouts layer the four layouts', () => {
  assert.ok(of('base').includes('main'));
  for (const name of ['cluster', 'input-row', 'pane', 'split']) assert.ok(of('layouts').includes(name), name);
});

test('the layer statement comes first', () => {
  assert.ok(css.startsWith('@layer tokens, base, components, layouts, screens;\n'));
});

test('the tokens layer holds the 73 shared tokens', () => {
  assert.equal(TOKENS.length + SCHEMES.length, 73);
  const pairs = new Set(rules.filter((rule) => rule.layer === 'tokens').flatMap((rule) => rule.declarations.map((d) => `${rule.selector} ${d.property}`)));
  for (const name of TOKENS) assert.ok(pairs.has(`:root ${name}`), name);
  for (const pair of SCHEMES) assert.ok(pairs.has(pair), pair);
});

test('the layout tokens are a size scale', () => {
  const scales = new Map(catalog.tokens.map((token) => [token.name, token.scale]));
  for (const name of ['--rail-width', '--content-max', '--pane-list', '--side-sheet']) assert.equal(scales.get(name), 'size', name);
});

test('no rule is in screens, and each rule is in a layer', () => {
  assert.equal(rules.filter((rule) => rule.layer === 'screens').length, 0);
  assert.ok(rules.every((rule) => rule.layer));
});

const valueIn = (layer, selector, property) =>
  rules.find((rule) => rule.layer === layer && rule.selector === selector && rule.declarations.some((d) => d.property === property))
    ?.declarations.find((d) => d.property === property).value;

test('the tokens take the values of the revision', () => {
  const expected = {
    '--tap': '48px', '--nav-height': '64px', '--dock-height': '56px', '--radius-m': '8px', '--radius-l': '8px',
    '--radius-xl': '14px', '--surface': 'light-dark(#ffffff, #191918)', '--surface-2': 'light-dark(#eeedea, #232321)',
    '--weight-medium': '600', '--text-l': '1.5rem', '--text-m': '0.9375rem', '--text-h': '1.25rem', '--text-s': '0.8125rem', '--space-7': '32px', '--shadow-l': '0 8px 24px rgb(0 0 0 / 0.14)',
    '--ease': 'cubic-bezier(0.2, 0.8, 0.2, 1)', '--motion': '250ms',
  };
  for (const [name, value] of Object.entries(expected)) assert.equal(valueIn('tokens', ':root', name), value, name);
});

test('the font token starts with Geist and the title is strong', () => {
  assert.match(valueIn('tokens', ':root', '--font'), /^"Geist", system-ui/);
  assert.equal(valueIn('components', '.app-header-title', 'font-weight'), 'var(--weight-strong)');
});

test('role tokens hold the Ledger values', () => {
  const expected = {
    '--bg': 'light-dark(#f4f3f1, #0f0f0e)',
    '--surface': 'light-dark(#ffffff, #191918)',
    '--surface-2': 'light-dark(#eeedea, #232321)',
    '--line': 'light-dark(#e6e5e2, #232321)',
    '--control': 'light-dark(#8a8985, #6b6b67)',
    '--text': 'light-dark(#0a0a0a, #ffffff)',
    '--muted': 'light-dark(#5f5f5f, #b4b4b4)',
    '--primary': 'light-dark(#141414, #ffffff)',
    '--on-primary': 'light-dark(#ffffff, #0a0a0a)',
    '--done': 'light-dark(#1f7a4d, #5fc491)',
    '--on-done': 'light-dark(#ffffff, #0c1a12)',
    '--done-soft': 'light-dark(#e2f2ea, #1d3327)',
    '--ink': 'light-dark(#141414, #ffffff)',
    '--on-ink': 'light-dark(#ffffff, #0a0a0a)',
    '--secondary': 'light-dark(#e5e3de, #2a2a28)',
    '--danger': 'light-dark(#b3261e, #f08a9b)',
  };
  for (const [name, value] of Object.entries(expected)) assert.equal(valueIn('tokens', ':root', name), value, name);
});

test('a banner is neutral, and its done variant is documented', () => {
  const banner = catalog.components.find((part) => part.name === 'banner');
  assert.ok(banner.variants.some((variant) => variant.name === 'done'));
});

test('the toast is a raised surface, not an ink box', () => {
  assert.equal(valueIn('tokens', ':root', '--toast-bg'), 'light-dark(var(--surface), var(--surface-2))');
  assert.equal(valueIn('tokens', ':root', '--toast-text'), 'var(--text)');
  assert.equal(valueIn('components', '.toast', 'border'), '1px solid var(--line)');
  assert.equal(valueIn('components', '.toast', 'box-shadow'), 'var(--shadow-l)');
});

test('the accent tokens are aliases of the roles for one release', () => {
  assert.equal(valueIn('tokens', ':root', '--accent'), 'var(--primary)');
  assert.equal(valueIn('tokens', ':root', '--accent-text'), 'var(--on-primary)');
  assert.equal(valueIn('tokens', ':root', '--accent-soft'), 'var(--done-soft)');
});

test('no shared component reads --accent', () => {
  const readers = rules
    .filter((rule) => rule.layer !== 'tokens' && rule.declarations.some((d) => d.value.includes('var(--accent')))
    .map((rule) => rule.selector);
  assert.deepEqual(readers, []);
});

test('the reduced-motion block still sets --motion to 0ms', () => {
  const reduced = rules.filter((rule) => rule.layer === 'tokens' && rule.selector === ':root' && rule.declarations.some((d) => d.property === '--motion' && d.value === '0ms'));
  assert.equal(reduced.length, 1);
});

test('a base button is as tall as --tap', () => {
  assert.equal(valueIn('base', 'button', 'min-height'), 'var(--tap)');
});

test('an idle toggle is muted and a pressed one is an --ink shape behind its icon', () => {
  assert.equal(valueIn('components', '.button.toggle', 'color'), 'var(--muted)');
  const pressed = '.button.toggle[aria-pressed="true"]';
  assert.equal(valueIn('components', pressed, 'color'), 'var(--on-ink)');
  assert.equal(valueIn('components', pressed, 'background'), 'var(--ink)');
});

test('a tonal button is the secondary fill', () => {
  assert.equal(valueIn('components', '.button.tonal', 'background'), 'var(--secondary)');
  assert.equal(valueIn('components', '.button.tonal', 'color'), 'var(--text)');
  assert.equal(valueIn('components', '.button.tonal', 'border'), '0');
});

test('an input has one focus indicator: the border, with no outline', () => {
  assert.equal(valueIn('components', '.input:focus-visible', 'outline'), 'none');
  assert.equal(valueIn('components', '.input:focus-visible', 'border-color'), 'var(--text)');
  assert.equal(valueIn('components', '.input.strong', 'border'), '1px solid var(--text)');
  assert.equal(valueIn('components', '.input.strong:focus-visible', 'border-width'), '2px');
});

test('an input takes --surface everywhere', () => {
  const on = ':where(.sheet, .list-group:not(.plain), .input-row.pinned)';
  assert.equal(valueIn('components', '.input', 'background'), 'var(--surface)');
  assert.equal(valueIn('components', `${on} .input`, 'background'), undefined);
});

test('a sheet title is a 14px medium head in --text, as a field label', () => {
  assert.equal(declaration('.sheet-title', 'color'), 'var(--text)');
  assert.equal(declaration('.sheet-title', 'font-size'), 'var(--text-label)');
  assert.equal(declaration('.sheet-title', 'font-weight'), 'var(--weight-medium)');
});

test('a switch in the body of a sheet has no inset of its own', () => {
  assert.equal(declaration('.switch', 'padding'), '0 var(--space-4)');
  assert.equal(declaration('.sheet-body > .switch', 'padding-inline'), '0');
});

test('a field label stands above its box, as a 14px medium head in --text', () => {
  // The label follows the input in the markup, so the field reverses its column.
  assert.equal(declaration('.field', 'display'), 'flex');
  assert.equal(declaration('.field', 'flex-direction'), 'column-reverse');
  assert.equal(valueIn('components', '.field-label', 'position'), undefined);
  assert.equal(declaration('.field-label', 'margin-bottom'), 'var(--space-2)');
  assert.equal(declaration('.field-label', 'color'), 'var(--text)');
  assert.equal(declaration('.field-label', 'font-size'), 'var(--text-label)');
  assert.equal(declaration('.field-label', 'font-weight'), 'var(--weight-medium)');
  assert.equal(valueIn('components', '.field-input:not(:placeholder-shown) + .field-label', 'top'), undefined);
});

test('the native search cancel button of an input is removed', () => {
  assert.equal(valueIn('components', '.input::-webkit-search-cancel-button', 'appearance'), 'none');
});

test('the actions of a closed swipe row are hidden', () => {
  assert.equal(valueIn('components', '.item-row-swipe:not(.open) .item-row-actions', 'visibility'), 'hidden');
});

test('a scrolling cluster fades its end', () => {
  assert.match(valueIn('layouts', '.cluster.scroll', 'mask-image'), /^linear-gradient\(to right, black calc\(100% - var\(--space-7\)\), transparent\)$/);
  assert.equal(valueIn('layouts', '.cluster.scroll', 'padding-inline-end'), 'var(--space-6)');
});

const declaration = (selector, property) => valueIn('components', selector, property);

test('the sheet has a head, a body, a foot and a saved note', () => {
  const sheet = catalog.components.find((part) => part.name === 'sheet');
  for (const name of ['sheet-head', 'sheet-body', 'sheet-foot', 'sheet-saved']) assert.ok(sheet.parts.some((part) => part.name === name), name);
  assert.ok(sheet.variants.some((variant) => variant.name === 'main'));
  assert.ok(sheet.states.some((state) => state.name === 'on'));
});

test('an invalid input keeps the danger border on focus, also strong and in a field', () => {
  for (const selector of [
    '.input[aria-invalid="true"]:focus-visible',
    '.input.strong[aria-invalid="true"]',
    '.input.strong[aria-invalid="true"]:focus-visible',
    '.field-input[aria-invalid="true"]:focus',
  ]) assert.equal(declaration(selector, 'border-color'), 'var(--danger)', selector);
});

test('a sheet with a head is a column that scrolls in its body', () => {
  const selector = '.sheet:has(.sheet-head)';
  assert.equal(declaration(selector, 'padding'), '0');
  assert.equal(declaration(selector, 'display'), 'flex');
  assert.equal(declaration(selector, 'flex-direction'), 'column');
  assert.equal(declaration(selector, 'overflow'), 'hidden');
  assert.equal(declaration('.sheet-body', 'overflow-y'), 'auto');
  assert.equal(declaration('.sheet-body', 'flex'), '1');
  assert.equal(declaration('.sheet-foot', 'border-top'), '1px solid var(--line)');
});

test('a sheet without a head keeps the padding and the scroll of 0.2.1', () => {
  const selector = '.sheet:not(:has(.sheet-head))';
  assert.equal(declaration(selector, 'padding'), 'var(--space-3) var(--space-4) calc(var(--space-4) + env(safe-area-inset-bottom))');
  assert.equal(declaration(selector, 'overflow-y'), 'auto');
});

test('the handle and the head take the vertical pan, and the handle is a tap tall', () => {
  assert.equal(declaration('.sheet-grab', 'touch-action'), 'none');
  assert.equal(declaration('.sheet-head', 'touch-action'), 'none');
  assert.equal(declaration('.sheet:has(.sheet-head) .sheet-grab', 'height'), 'var(--tap)');
  assert.equal(declaration('.sheet:has(.sheet-head) .sheet-grab::before', 'background'), 'var(--muted)');
});

test('a sheet without a head keeps the handle of 0.2.1', () => {
  const expected = { width: '40px', height: '4px', margin: '0 auto var(--space-3)', 'border-radius': 'var(--radius-s)', background: 'var(--line)' };
  for (const [property, value] of Object.entries(expected)) assert.equal(declaration('.sheet-grab', property), value, property);
});

test('the head and the foot reverse for the left hand', () => {
  const selector = '[data-hand="left"] .sheet-head, [data-hand="left"] .sheet-foot';
  assert.equal(declaration(selector, 'flex-direction'), 'row-reverse');
});

test('the saved note shows with the state on, and the sheet moves with --ease', () => {
  assert.equal(declaration('.sheet-saved', 'opacity'), '0');
  assert.equal(declaration('.sheet-saved.on', 'opacity'), '1');
  assert.equal(declaration('.sheet', 'transition'), 'transform var(--motion) var(--ease)');
});

const inLayouts = (selector, property) => valueIn('layouts', selector, property);

test('the input row reverses for the left hand and pins to the bottom of a sheet', () => {
  assert.equal(inLayouts('[data-hand="left"] .input-row', 'flex-direction'), 'row-reverse');
  assert.equal(inLayouts('.input-row.pinned', 'position'), 'sticky');
  assert.equal(inLayouts('.input-row.pinned', 'bottom'), '0');
  assert.equal(inLayouts('.input-row.pinned', 'background'), 'var(--surface)');
  const row = catalog.components.find((part) => part.name === 'input-row');
  assert.ok(row.variants.some((variant) => variant.name === 'pinned'));
});

test('a disabled submit button of the input row has no fill', () => {
  const selector = '.input-row > .button:disabled';
  assert.equal(inLayouts(selector, 'background'), 'var(--surface-2)');
  assert.equal(inLayouts(selector, 'color'), 'var(--muted)');
  assert.equal(inLayouts(selector, 'opacity'), '1');
});

test('an invalid input has a danger border, and input-help shows the error in danger', () => {
  assert.equal(declaration('.input[aria-invalid="true"]', 'border-color'), 'var(--danger)');
  assert.equal(declaration('.input-help.danger', 'color'), 'var(--danger)');
  const input = catalog.components.find((part) => part.name === 'input');
  assert.ok(input.parts.some((part) => part.name === 'input-help'));
  assert.ok(input.states.some((state) => state.name === 'invalid'));
  assert.ok(input.variants.some((variant) => variant.name === 'danger'));
});

test('the action bar sticks to the bottom and its buttons keep the large tap size', () => {
  assert.equal(declaration('.action-bar', 'position'), 'sticky');
  assert.equal(declaration('.action-bar', 'bottom'), '0');
  assert.equal(declaration('.action-bar', 'background'), 'linear-gradient(transparent, var(--bg) var(--space-4))');
  assert.equal(declaration('.action-bar', 'padding'), 'var(--space-2) var(--space-4)');
  assert.equal(declaration('.action-bar .button', 'min-height'), 'var(--tap-l)');
  assert.equal(declaration('.action-bar .button', 'white-space'), 'nowrap');
  assert.ok(catalog.components.some((part) => part.name === 'action-bar' && part.examples.length));
});

test('a settings row is a tall row, danger is red, and the group head is a title in --text', () => {
  assert.equal(declaration('.settings-row', 'min-height'), 'var(--tap-l)');
  assert.equal(declaration('.settings-row.danger', 'color'), 'var(--danger)');
  assert.equal(declaration('.list-group-head', 'color'), 'var(--text)');
  assert.equal(declaration('.list-group-head', 'font-weight'), 'var(--weight-medium)');
  assert.equal(declaration('.list-group-head', 'text-transform'), undefined);
  assert.equal(declaration('.settings-row .chevron', 'color'), 'var(--muted)');
  const group = catalog.components.find((part) => part.name === 'list-group');
  for (const name of ['list-group-head', 'settings-row', 'settings-row-label', 'settings-row-value']) assert.ok(group.parts.some((part) => part.name === name), name);
  assert.ok(group.variants.some((variant) => variant.name === 'danger'));
  assert.ok(group.variants.some((variant) => variant.name === 'card'));
});

test('a low empty state sits at the bottom of its area with a large button', () => {
  const selector = '.empty-state.low';
  assert.equal(declaration(selector, 'display'), 'flex');
  assert.equal(declaration(selector, 'flex-direction'), 'column');
  assert.equal(declaration(selector, 'justify-content'), 'flex-end');
  assert.equal(declaration(selector, 'min-height'), '50%');
  assert.equal(declaration('.empty-state.low .button', 'min-height'), 'var(--tap-l)');
  const empty = catalog.components.find((part) => part.name === 'empty-state');
  assert.ok(empty.variants.some((variant) => variant.name === 'low'));
  assert.ok(empty.parts.some((part) => part.name === 'empty-state-title'));
});

test('an outline button of an empty state is opaque, with the text colour', () => {
  assert.equal(declaration('.empty-state .button.outline', 'background'), 'var(--surface)');
  assert.equal(declaration('.empty-state .button.outline', 'color'), 'var(--text)');
});

test('a row of a list group draws its focus ring inside itself, and an end row of a card takes the corners of the group', () => {
  const inner = 'calc(var(--radius-l) - 1px)';
  assert.equal(declaration('.list-group > :focus-visible', 'outline-offset'), '-2px');
  assert.equal(declaration('.list-group.card:not(.plain, .pair) > :is(.list-row, .settings-row):first-child', 'border-start-start-radius'), inner);
  assert.equal(declaration('.list-group.card:not(.plain, .pair) > :is(.list-row, .settings-row):last-child', 'border-end-end-radius'), inner);
  assert.equal(declaration('.list-group.card.pair > :is(.list-row, .settings-row):first-child', 'border-end-start-radius'), inner);
  assert.equal(declaration('.list-group.card.pair > :is(.list-row, .settings-row):last-child', 'border-start-end-radius'), inner);
  assert.equal(declaration('.list-group:not(.plain, .pair) > :is(.list-row, .settings-row):first-child', 'border-start-start-radius'), undefined);
});

test('group heads are sentence case and sticky', () => {
  const expected = {
    position: 'sticky', top: '0', 'z-index': '1', background: 'var(--bg)', color: 'var(--text)',
    'font-weight': 'var(--weight-medium)', 'text-transform': 'none', 'letter-spacing': 'normal',
  };
  for (const [property, value] of Object.entries(expected)) assert.equal(valueIn('components', '.group-head', property), value, property);
});

test('section head is a sentence-case head in --text', () => {
  assert.equal(valueIn('components', '.section-head-button', 'text-transform'), 'none');
  assert.equal(valueIn('components', '.section-head-button', 'letter-spacing'), 'normal');
  assert.equal(valueIn('components', '.section-head-button', 'color'), 'var(--text)');
  assert.equal(valueIn('components', '.section-head-button', 'font-weight'), 'var(--weight-medium)');
  assert.equal(valueIn('components', '.section-head-button .chevron', 'color'), 'var(--muted)');
});

test('a list group is full width', () => {
  assert.equal(valueIn('components', '.list-group', 'margin'), '0');
  assert.equal(valueIn('components', '.list-group', 'border-inline'), '0');
  assert.equal(valueIn('components', '.list-group', 'border-radius'), '0');
});

test('a card list group keeps its inset box', () => {
  assert.equal(valueIn('components', '.list-group.card', 'margin'), '0 var(--space-3)');
  assert.equal(valueIn('components', '.list-group.card', 'border-radius'), 'var(--radius-l)');
  assert.equal(valueIn('components', '.list-group.card', 'box-shadow'), 'none');
});

test('a sheet layer stands above a sticky group head', () => {
  assert.ok(Number(valueIn('components', '.sheet-layer', 'z-index')) > Number(valueIn('components', '.group-head', 'z-index')));
});

test('a segmented is a --surface-2 track whose --surface knob slides to the chosen segment', () => {
  assert.equal(declaration('.segmented', 'background'), 'var(--surface-2)');
  assert.equal(declaration('.segmented::before', 'background'), 'var(--surface)');
  assert.equal(declaration('.segmented::before', 'transform'), 'translateX(calc(var(--segment-index) * 100%))');
  assert.equal(declaration('.segmented:has(> .segment:nth-child(3))', '--segment-count'), '3');
  assert.equal(declaration('.segmented:has(> .segment:nth-child(2)[aria-pressed="true"])', '--segment-index'), '1');
  assert.equal(declaration('.segmented:has(> .segment:nth-child(3)[aria-pressed="true"])', '--segment-index'), '2');
  assert.equal(declaration('.segmented .segment[aria-pressed="true"]', 'color'), 'var(--text)');
});

test('a swipe action stacks its icon and label in a column 72px wide', () => {
  assert.equal(declaration('.swipe-action', 'flex-direction'), 'column');
  assert.equal(declaration('.swipe-action', 'width'), 'calc(var(--tap) + var(--space-6))');
  assert.equal(declaration('.swipe-action', 'font-size'), 'var(--text-xs)');
  assert.equal(declaration('.swipe-action.neutral', 'background'), 'var(--surface-2)');
  assert.equal(declaration('.swipe-action.neutral', 'color'), 'var(--text)');
  const action = catalog.components.find((part) => part.name === 'swipe-action');
  assert.ok(action.variants.some((variant) => variant.name === 'neutral'));
  assert.ok(action.parts.some((part) => part.name === 'swipe-action-label'));
});

test('the row trailing slot is fixed, and mirrors as a whole for the left hand', () => {
  assert.equal(declaration('.item-row-end', 'flex'), 'none');
  assert.equal(declaration('.item-row-end', 'width'), 'calc(var(--tap) * 2)');
  assert.equal(declaration('[data-hand="left"] .item-row-end', 'flex-direction'), 'row-reverse');
  const row = catalog.components.find((part) => part.name === 'item-row');
  assert.ok(row.parts.some((part) => part.name === 'item-row-end'));
  assert.ok(row.parts.some((part) => part.name === 'item-row-label'));
});

test('the left hand moves only the check and the trailing slot, not the text', () => {
  assert.notEqual(declaration('[data-hand="left"] .item-row-body', 'flex-direction'), 'row-reverse');
  assert.equal(declaration('[data-hand="left"] .item-row-check', 'order'), '1');
  assert.equal(declaration('[data-hand="left"] .item-row-end', 'order'), '-1');
});

test('the divider of a row with a check starts at the text and runs to the end', () => {
  // The text starts after the body padding, the check with its margins, the gap and the name padding.
  const start = 'calc(var(--space-2) * 3 + var(--space-1) * 2 + var(--icon))';
  assert.equal(declaration('.item-row', 'border-bottom'), '1px solid var(--line)');
  assert.equal(declaration('.item-row:has(.item-row-check)', 'border-image'),
    `linear-gradient(to right, transparent ${start}, var(--line) 0) 0 0 1 0 / 0 0 1px 0`);
  assert.equal(valueIn('components', '.item-row:not(:has(.item-row-check))', 'border-image'), undefined);
});

test('the divider of a left-hand row with a check starts at the text, at --space-4', () => {
  assert.equal(declaration('[data-hand="left"] .item-row:has(.item-row-check)', 'border-image'),
    'linear-gradient(to right, transparent var(--space-4), var(--line) 0) 0 0 1 0 / 0 0 1px 0');
});

test('the divider of a left-hand row with a check and a trailing slot starts after the slot, at the text', () => {
  // The text starts after the body padding, the slot of two buttons, the gap and the name padding.
  const start = 'calc(var(--space-4) + var(--space-2) + var(--tap) * 2)';
  assert.equal(declaration('[data-hand="left"] .item-row:has(.item-row-check):has(.item-row-end)', 'border-image'),
    `linear-gradient(to right, transparent ${start}, var(--line) 0) 0 0 1 0 / 0 0 1px 0`);
});

test('a row label holds two lines, and a tick row is the tick target', () => {
  assert.equal(declaration('.item-row-label', '-webkit-line-clamp'), '2');
  assert.equal(declaration('.item-row-label', 'display'), '-webkit-box');
  assert.equal(declaration('.item-row-body.tick .item-row-check', 'pointer-events'), 'none');
  assert.equal(declaration('.item-row-body.tick', 'cursor'), 'pointer');
  const row = catalog.components.find((part) => part.name === 'item-row');
  assert.ok(row.states.some((state) => state.name === 'tick'));
});

const allValues = (selector, property) =>
  rules.filter((rule) => rule.selector === selector).flatMap((rule) => rule.declarations.filter((d) => d.property === property).map((d) => d.value));

test('the dock is fixed above the bottom bar and is hidden from 600px', () => {
  assert.equal(declaration('.dock', 'position'), 'fixed');
  assert.equal(declaration('.dock', 'bottom'), 'calc(var(--nav-height) + env(safe-area-inset-bottom))');
  assert.equal(declaration('.dock', 'height'), 'var(--dock-height)');
  assert.equal(declaration('.dock', 'background'), 'var(--bg)');
  assert.ok(allValues('.dock', 'display').includes('none'));
  const padding = declaration('.dock', 'padding-inline');
  assert.match(padding, /safe-area-inset-left/);
  assert.match(padding, /safe-area-inset-right/);
});

test('the dock mirrors for the left hand and has a field and a clear part', () => {
  assert.equal(declaration('[data-hand="left"] .dock', 'flex-direction'), 'row-reverse');
  assert.equal(declaration('.dock-clear', 'color'), 'var(--muted)');
  assert.equal(declaration('.dock-clear', 'width'), 'var(--tap)');
  const dock = catalog.components.find((part) => part.name === 'dock');
  for (const name of ['dock-field', 'dock-clear']) assert.ok(dock.parts.some((part) => part.name === name), name);
});

test('a dock lifts the add button and the main padding below 600px', () => {
  assert.match(allValues('body:has(.dock:not([hidden])) .fab', 'bottom').join(), /var\(--dock-height\)/);
  assert.match(allValues('body:has(.dock:not([hidden])) main', 'padding-bottom')[0], /var\(--dock-height\)/);
});

const MAIN_BESIDE_DOCK_ADD = 'body:has(.dock:not([hidden]) > .dock-add:not([hidden])) main';

test('below 600px main pads only for the dock while a dock-add replaces the fab', () => {
  const outside = rules.filter((rule) => rule.selector === MAIN_BESIDE_DOCK_ADD && mediaOf(rule) === null);
  assert.equal(outside.length, 1);
  assert.equal(outside[0].layer, 'base');
  const padding = outside[0].declarations.find((d) => d.property === 'padding-bottom')?.value;
  assert.equal(padding, 'calc(var(--dock-height) + var(--space-4))');
});

test('from 600px main beside a dock-add pads for the fab again', () => {
  const inside = rules.filter((rule) => rule.selector === MAIN_BESIDE_DOCK_ADD && mediaOf(rule) === '@media (min-width: 600px)');
  assert.equal(inside.length, 1);
  const padding = inside[0].declarations.find((d) => d.property === 'padding-bottom')?.value;
  assert.equal(padding, valueIn('base', 'main', 'padding-bottom'));
  assert.equal(rules.filter((rule) => rule.selector === MAIN_BESIDE_DOCK_ADD).at(-1), inside[0]);
});

// The @media prelude around a rule, or null. Comments are blanked so their braces do not count.
const mediaBlocks = (() => {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
  const blocks = [];
  const stack = [];
  let line = 1;
  let start = 0;
  for (let i = 0; i < code.length; i += 1) {
    const char = code[i];
    if (char === '\n') line += 1;
    else if (char === ';' || char === '}') {
      if (char === '}') {
        const open = stack.pop();
        if (open?.prelude.startsWith('@media')) blocks.push({ ...open, end: line });
      }
      start = i + 1;
    } else if (char === '{') {
      stack.push({ prelude: code.slice(start, i).trim().replace(/\s+/g, ' '), start: line });
      start = i + 1;
    }
  }
  return blocks;
})();
const mediaOf = (rule) => mediaBlocks.find((block) => block.start < rule.line && rule.line <= block.end)?.prelude ?? null;

test('progress fills --done to --pct', () => {
  assert.equal(declaration('.progress', 'background'), 'linear-gradient(to right, var(--done) var(--pct), var(--line) 0)');
  assert.equal(declaration('.progress', '--pct'), '0%');
  assert.equal(declaration('.progress', 'height'), '4px');
  assert.equal(declaration('.progress', 'width'), '100%');
  assert.equal(declaration('.progress', 'border-radius'), 'var(--radius-pill)');
  const progress = catalog.components.find((part) => part.name === 'progress');
  assert.equal(progress?.layer, 'components');
  assert.ok(progress.examples.some((example) => /class="progress" style="--pct: 20%" role="progressbar"/.test(example)));
});

test('a dock-add is a square of the tap size at the end', () => {
  assert.equal(declaration('.dock-add', 'width'), 'var(--tap)');
  assert.equal(declaration('.dock-add', 'height'), 'var(--tap)');
  assert.equal(declaration('.dock-add', 'border-radius'), 'var(--radius-m)');
  assert.equal(declaration('.dock-add', 'margin-inline-start'), 'auto');
  const dock = catalog.components.find((part) => part.name === 'dock');
  assert.ok(dock.parts.some((part) => part.name === 'dock-add'));
});

test('a dock-add sits at the start of the reversed dock for the left hand', () => {
  // The row is reversed, so the auto margin moves to the end side to push the button to the far left.
  assert.equal(declaration('[data-hand="left"] .dock-add', 'margin-inline-start'), '0');
  assert.equal(declaration('[data-hand="left"] .dock-add', 'margin-inline-end'), 'auto');
});

const FAB_BESIDE_DOCK_ADD = 'body:has(.dock:not([hidden]) > .dock-add:not([hidden])) .fab';

test('fab hides below 600px beside a dock-add', () => {
  const outside = rules.filter((rule) => rule.selector === FAB_BESIDE_DOCK_ADD && mediaOf(rule) === null);
  assert.equal(outside.length, 1);
  assert.deepEqual(outside[0].declarations.map((d) => [d.property, d.value]), [['display', 'none']]);
});

test('fab shows from 600px', () => {
  const inside = rules.filter((rule) => rule.selector === FAB_BESIDE_DOCK_ADD && mediaOf(rule) === '@media (min-width: 600px)');
  assert.equal(inside.length, 1);
  const display = inside[0].declarations.find((d) => d.property === 'display')?.value;
  assert.ok(display && display !== 'none', display);
  const order = rules.filter((rule) => rule.selector === FAB_BESIDE_DOCK_ADD);
  assert.equal(order.at(-1), inside[0]);
});

test('fab hides only beside a dock-add or a header-add', () => {
  const hiding = rules.filter((rule) => /\.fab$/.test(rule.selector)
    && rule.declarations.some((d) => d.property === 'display' && d.value === 'none'));
  const header = ['body:has(.app-header > .header-add) .fab', `body:has(.app-header > .header-add):has(${FAB_BESIDE_DOCK_ADD.slice('body:has('.length)}`];
  assert.deepEqual(hiding.map((rule) => rule.selector), [FAB_BESIDE_DOCK_ADD, header.join(', ')]);
  assert.equal(mediaOf(hiding[1]), '@media (min-width: 600px)');
  // The dock-add rule from 600px shows the fab; the header-add rule comes after it and is as specific.
  const show = rules.filter((rule) => rule.selector === FAB_BESIDE_DOCK_ADD && mediaOf(rule) === '@media (min-width: 600px)').at(-1);
  assert.ok(show.line < hiding[1].line);
});

test('the current nav item is a --secondary pill behind its icon with a plain label', () => {
  const current = '.nav-item[aria-current="page"]';
  assert.equal(declaration(`${current} .icon`, 'background'), 'var(--secondary)');
  assert.equal(declaration(`${current} .icon`, 'border-radius'), 'var(--radius-pill)');
  assert.equal(declaration(`${current} .icon`, 'color'), 'var(--text)');
  assert.match(declaration(`${current} .icon`, 'padding'), /var\(--space-1\) var\(--space-5\)/);
  assert.equal(declaration(current, 'color'), 'var(--text)');
  assert.equal(declaration(current, 'font-weight'), 'var(--weight-medium)');
});

test('the rail stands at the start side with either hand, and clears the frame at the end', () => {
  assert.equal(declaration('.nav-bar', 'inset-inline-start'), '0');
  assert.ok(!rules.some((rule) => rule.selector.includes('[data-hand="right"] .nav-bar')));
  assert.match(allValues('.toast', 'right').at(-1), /var\(--frame-side\) \+ env\(safe-area-inset-right\)/);
  assert.match(allValues('.fab', 'right').at(-1), /var\(--frame-side\) \+ env\(safe-area-inset-right\)/);
});

test('from 1024px the rail is a sidebar at the start of a centred frame', () => {
  const sidebar = rules.find((rule) => rule.selector === '.nav-bar' && mediaOf(rule) === '@media (min-width: 1024px)');
  assert.ok(sidebar);
  assert.deepEqual(['inset-inline-start', 'width'].map((name) => sidebar.declarations.find((d) => d.property === name)?.value), ['var(--frame-side)', 'var(--sidebar-width)']);
  assert.equal(valueIn('tokens', ':root', '--frame-max'), '1280px');
  assert.equal(valueIn('tokens', ':root', '--sidebar-width'), '232px');
  const nav = catalog.components.find((part) => part.name === 'nav-bar');
  assert.deepEqual(nav.parts.map((part) => part.name).sort(), ['nav-action', 'nav-brand', 'nav-brand-note', 'nav-brand-text', 'nav-count', 'nav-foot', 'nav-foot-text', 'nav-foot-value', 'nav-item']);
});

test('the optional parts of the sidebar show from 1024px only, and nav-foot boxed is a card there (LAY-2)', () => {
  const hidden = rules.find((rule) => rule.selector.includes('.nav-action') && !mediaOf(rule));
  assert.ok(hidden);
  for (const part of ['.nav-brand', '.nav-action', '.nav-foot-value']) assert.ok(hidden.selector.includes(part), part);
  assert.equal(hidden.declarations.find((d) => d.property === 'display').value, 'none');
  const wide = (selector) => rules.find((rule) => rule.selector === selector && mediaOf(rule) === '@media (min-width: 1024px)');
  assert.equal(wide('.nav-bar > .nav-action:not([hidden])')?.declarations.find((d) => d.property === 'display').value, 'flex');
  assert.equal(wide('.nav-bar > .nav-foot.boxed:not([hidden])')?.declarations.find((d) => d.property === 'background').value, 'var(--surface-2)');
  assert.equal(wide('.nav-brand-note::before')?.declarations.find((d) => d.property === 'background').value, 'var(--done)');
});

test('from 600px the header and main share one side padding from --gutter and --page-max', () => {
  const pad = 'max(var(--gutter), (100% - var(--page-max)) / 2)';
  for (const selector of ['main', '.app-header']) {
    const rule = rules.find((r) => r.selector === selector && mediaOf(r) === '@media (min-width: 600px)' && r.declarations.some((d) => d.property === 'padding-inline'));
    assert.equal(rule?.declarations.find((d) => d.property === 'padding-inline').value, pad, selector);
  }
  assert.equal(valueIn('tokens', ':root', '--page-max'), 'var(--content-max)');
});

test('the dock field has a --control border that takes --text on focus', () => {
  assert.equal(declaration('.dock-field', 'border'), '2px solid var(--control)');
  assert.equal(declaration('.dock-field:focus-within', 'border-color'), 'var(--text)');
});

test('the add button collapses to a square tap target', () => {
  assert.equal(declaration('.fab.collapsed', 'width'), 'var(--tap)');
  assert.equal(declaration('.fab.collapsed', 'height'), 'var(--tap)');
  assert.match(declaration('.fab', 'transition'), /width var\(--motion-fast\) var\(--ease\)/);
  const fab = catalog.components.find((part) => part.name === 'fab');
  assert.ok(fab.states.some((state) => state.name === 'collapsed'));
});

test('the header title is one line with an ellipsis, and the ring text has equal digits', () => {
  assert.equal(declaration('.app-header-title', 'white-space'), 'nowrap');
  assert.equal(declaration('.app-header-title', 'text-overflow'), 'ellipsis');
  assert.equal(declaration('.ring-text', 'font-variant-numeric'), 'tabular-nums');
});

test('the compact density sets three tokens in the tokens layer and leaves --tap alone', () => {
  const rule = rules.find((r) => r.layer === 'tokens' && r.selector === ':root[data-density="compact"]');
  assert.ok(rule);
  assert.deepEqual(rule.declarations.map((d) => [d.property, d.value]), [['--tap-l', '48px'], ['--nav-height', '56px'], ['--dock-height', '48px']]);
  assert.equal(valueIn('tokens', ':root', '--side-sheet'), '400px');
});

test('from 840px a sheet with a head is a card at the end of the frame, below the header', () => {
  const layer = '.sheet-layer:has(.sheet-head)';
  const sheet = '.sheet-layer:has(.sheet-head) .sheet';
  assert.equal(declaration(layer, 'align-items'), 'flex-end');
  assert.match(declaration(layer, 'padding'), /^calc\(var\(--header-height\) \+ var\(--space-4\)\) calc\(var\(--frame-side\) \+ var\(--gutter\)/);
  assert.equal(declaration(sheet, 'height'), 'auto');
  assert.equal(declaration(sheet, 'width'), 'var(--side-sheet)');
  assert.equal(declaration(sheet, 'border-radius'), 'var(--radius-l)');
  assert.equal(declaration(`${layer}[hidden] .sheet`, 'opacity'), '0');
  assert.equal(declaration('.sheet:has(.sheet-head) .sheet-grab', 'display'), 'none');
});

test('no rule moves a sheet with the hand', () => {
  assert.ok(!rules.some((rule) => rule.selector.includes('[data-hand="right"] .sheet')));
});

test('from 840px the pane fills the content area and its detail is a card', () => {
  assert.equal(valueIn('layouts', 'body:has(main > .pane:not([hidden]))', '--page-max'), '100%');
  assert.equal(valueIn('layouts', '.pane', 'column-gap'), 'var(--gutter)');
  assert.equal(valueIn('layouts', '.pane > .pane-detail', 'background'), 'var(--surface)');
  assert.equal(valueIn('layouts', '.pane > .pane-detail', 'position'), 'sticky');
  assert.ok(!rules.some((rule) => rule.selector === '.pane > .pane-detail' && rule.declarations.some((d) => d.property === 'border-inline-start')));
});

test('the dock input shows one focus indicator and no native clear', () => {
  assert.equal(declaration('.dock-input:focus-visible', 'outline'), 'none');
  assert.equal(declaration('.dock-input::-webkit-search-cancel-button', 'appearance'), 'none');
});

test('a visible dock lifts the toast above itself below 600px and not from 600px', () => {
  const selector = 'body:has(.dock:not([hidden])) .toast';
  const values = allValues(selector, 'bottom');
  assert.equal(values.length, 2);
  assert.match(values[0], /var\(--dock-height\)/);
  assert.doesNotMatch(values[1], /var\(--dock-height\)/);
  assert.equal(values[1], allValues('.toast', 'bottom')[1]);
});

test('a headed sheet clears the bottom safe area', () => {
  const inset = (name) => new RegExp(`calc\\(var\\(--space-\\d\\) \\+ env\\(safe-area-inset-${name}\\)\\)`);
  assert.match(declaration('.sheet:has(.sheet-head):not(:has(.sheet-foot)) .sheet-body', 'padding-bottom'), inset('bottom'));
  assert.match(inLayouts('.input-row.pinned:last-child', 'padding-bottom'), inset('bottom'));
});

test('the dock field fits the compact dock and its input fills the field', () => {
  assert.equal(declaration('.dock-field', 'height'), 'calc(var(--dock-height) - var(--space-2))');
  assert.equal(declaration('.dock-field', 'min-height'), '0');
  assert.equal(declaration('.dock-input', 'min-height'), '0');
  assert.equal(declaration('.dock-input', 'align-self'), 'stretch');
});

test('the add button collapsed has a catalogue example', () => {
  const fab = catalog.components.find((part) => part.name === 'fab');
  assert.ok(fab.examples.some((example) => /class="fab collapsed"/.test(example)));
});

test('a strong input keeps its text still when the border grows on focus', () => {
  assert.equal(declaration('.input.strong:focus-visible', 'padding-inline'), 'calc(var(--space-3) - 1px)');
});

test('an open sheet moves the toast to the top after every rule that sets its bottom', () => {
  const order = rules.filter((rule) => rule.layer === 'components' && /\.toast$/.test(rule.selector));
  const sheetOpen = order.findIndex((rule) => rule.selector === 'body:has(.sheet-layer:not([hidden])) .toast');
  assert.equal(sheetOpen, order.length - 1);
});

test('an idle switch track is --muted for a 3:1 contrast and a checked one is --done', () => {
  assert.equal(declaration('.switch-input', 'background'), 'var(--muted)');
  assert.equal(declaration('.switch-input:checked', 'background'), 'var(--done)');
});

test('each shared component reads the colour role of its meaning', () => {
  const expected = [
    [':focus-visible', 'outline', '2px solid var(--text)', 'base'],
    ['.button.primary', 'background', 'var(--primary)'],
    ['.button.primary', 'color', 'var(--on-primary)'],
    ['.button.accent', 'color', 'var(--primary)'],
    ['.button.outline', 'border-color', 'var(--control)'],
    ['.chip[aria-pressed="true"]', 'background', 'var(--ink)'],
    ['.chip[aria-pressed="true"]', 'color', 'var(--on-ink)'],
    ['.pill', 'background', 'var(--done-soft)'],
    ['.pill', 'color', 'var(--done)'],
    ['.input', 'border', '1px solid var(--control)'],
    ['.field-input', 'border', '2px solid var(--control)'],
    ['.field-input:focus', 'border-color', 'var(--text)'],
    ['.app-header .button.icon[aria-expanded="true"]', 'color', 'var(--text)'],
    ['.ring', 'background', 'conic-gradient(var(--done) var(--pct), var(--line) 0)'],
    ['.badge', 'background', 'var(--primary)'],
    ['.badge', 'color', 'var(--on-primary)'],
    ['.banner', 'background', 'var(--surface-2)'],
    ['.banner', 'color', 'var(--text)'],
    ['.banner.done', 'background', 'var(--done-soft)'],
    ['.banner .button.tonal', 'background', 'var(--surface)'],
    ['from', 'background', 'var(--done-soft)'],
    ['.item-row-backdrop', 'background', 'var(--done-soft)'],
    ['.item-row-backdrop', 'color', 'var(--done)'],
    ['.item-row-swipe.armed .item-row-backdrop', 'background', 'var(--done)'],
    ['.item-row-swipe.armed .item-row-backdrop', 'color', 'var(--on-done)'],
    ['.item-row-check:checked', 'background', 'var(--done)'],
    ['.item-row-check:checked', 'border-color', 'var(--done)'],
    ['.item-row-check:checked::after', 'border', 'solid var(--on-done)'],
    ['.swipe-action', 'background', 'var(--done-soft)'],
    ['.swipe-action', 'color', 'var(--done)'],
    ['.group-head', 'color', 'var(--text)'],
    ['.list-row.accent', 'color', 'var(--primary)'],
    ['.fab', 'background', 'var(--primary)'],
    ['.fab', 'color', 'var(--on-primary)'],
  ];
  for (const [selector, property, value, layer = 'components'] of expected) {
    assert.equal(valueIn(layer, selector, property), value, `${selector} ${property}`);
  }
});

test('the title of a sheet head and of an empty state is 20px at the medium weight', () => {
  for (const selector of ['.sheet-title.main', '.empty-state-title']) {
    assert.equal(valueIn('components', selector, 'font-size'), 'var(--text-h)', selector);
    assert.equal(valueIn('components', selector, 'font-weight'), 'var(--weight-medium)', selector);
  }
});

test('a button label is at the medium weight, as in Ledger', () => {
  for (const selector of ['.button.primary', '.button.accent', '.button.strong']) {
    assert.equal(valueIn('components', selector, 'font-weight'), 'var(--weight-medium)', selector);
  }
});

test('the check of a row is a square box', () => {
  assert.equal(valueIn('components', '.item-row-check', 'border-radius'), 'var(--radius-s)');
});

test('a chip and an input are outlined boxes with the corners of a control', () => {
  assert.equal(valueIn('tokens', ':root', '--radius-control'), '6px');
  assert.equal(valueIn('components', '.chip', 'border'), '1px solid var(--control)');
  assert.equal(valueIn('components', '.chip', 'border-radius'), 'var(--radius-control)');
  assert.equal(valueIn('components', '.chip', 'background'), 'var(--surface)');
  assert.equal(valueIn('components', '.input', 'border-radius'), 'var(--radius-control)');
  assert.equal(valueIn('components', '.input', 'background'), 'var(--surface)');
});

test('the bottom bar stands on the ground, as the dock does', () => {
  assert.equal(valueIn('components', '.nav-bar', 'background'), 'var(--bg)');
});

test('group and section heads, chips and segments are 14px', () => {
  assert.equal(valueIn('tokens', ':root', '--text-label'), '0.875rem');
  for (const selector of ['.chip', '.segmented .segment', '.section-head-button', '.group-head', '.list-group-head']) {
    assert.equal(valueIn('components', selector, 'font-size'), 'var(--text-label)', selector);
  }
});
