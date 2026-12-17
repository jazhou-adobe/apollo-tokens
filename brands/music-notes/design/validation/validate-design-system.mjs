#!/usr/bin/env node
// Music Notes design-system validator: the 55-role token contract, per-theme CSS parity, WCAG contrast (text 4.5:1,
// notation 7:1, non-text 3:1), the Junior and Stand size knobs, compact density and target floors, reduced motion,
// seeded-world rules, font and world-registry consistency, class coverage, style bans, glyph and copy guards, and
// raw-value guardrails.
// Usage: npm run validate (from design/), or node validation/validate-design-system.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PREFIX = 'mn';
export const BRAND = 'music-notes';
export const CORE_THEMES = [`${BRAND}-light`, `${BRAND}-dark`];

// Component stylesheets: the core families plus every preview/domain/*.css file (domain widgets and blueprint layout).
// The preview chrome stylesheet is not part of the component vocabulary, so class coverage skips it.
export const CORE_STYLESHEET = 'preview/music-notes-components.css';
export const DOMAIN_STYLESHEETS = ['preview/domain/music.css', 'preview/domain/progress.css'];
export const PREVIEW_STYLESHEET = 'preview/music-notes-preview.css';
const DOMAIN_STYLESHEET = /^preview\/domain\/[^/]+\.css$/;
const isComponentStylesheet = (path) => path === CORE_STYLESHEET || DOMAIN_STYLESHEET.test(path);
export const CLASS_INDEX_DOC = 'agent-contract/screen-generation-rules.md';

// The ten component families: components/<family>.md (the doc) and components/specs/<family>.json (its machine spec).
export const SPEC_FAMILIES = [
  'containers-and-primitives',
  'inputs',
  'navigation-and-chrome',
  'overlays',
  'data-display',
  'notation-widgets',
  'answer-widgets',
  'audio-input-widgets',
  'progress-widgets',
  'teacher-widgets',
];
export const SPEC_DIR = 'components/specs';
export const specPath = (family) => `${SPEC_DIR}/${family}.json`;
export const familyDoc = (family) => `components/${family}.md`;
// The machine-readable references beside the tokens (shapes in preview/spec-types.ts).
export const REFERENCE_FILES = {
  controllers: 'components/controllers.json',
  motion: 'components/motion.json',
  pages: 'patterns/page-structures.json',
};
export const SPEC_TYPES = 'preview/spec-types.ts';
// Shippable motion recipes: every motion.json className lives here.
export const MOTION_STYLESHEET = 'preview/music-notes-motion.css';
// Every preview/music-notes-*.css stylesheet (components, preview chrome, motion, specs) is imported into the components layer.
const BRAND_STYLESHEET = /^preview\/music-notes-[\w-]+\.css$/;

export const REQUIRED_ARTIFACTS = [
  'README.md',
  'AGENTS.md',
  'brief.md',
  'governance.md',
  'foundations/design-language.md',
  'foundations/typography.md',
  'foundations/accessibility.md',
  'foundations/imagery.md',
  'foundations/motion.md',
  'tokens/token-taxonomy.md',
  'tokens/tokens.json',
  'tokens/themes.css',
  'tokens/tailwind-theme.css',
  'components/containers-and-primitives.md',
  'components/inputs.md',
  'components/navigation-and-chrome.md',
  'components/overlays.md',
  'components/data-display.md',
  'components/notation-widgets.md',
  'components/answer-widgets.md',
  'components/audio-input-widgets.md',
  'components/progress-widgets.md',
  'components/teacher-widgets.md',
  ...SPEC_FAMILIES.map(specPath),
  REFERENCE_FILES.controllers,
  'components/controller-logic.md',
  REFERENCE_FILES.motion,
  'patterns/learner-blueprints.md',
  'patterns/teacher-blueprints.md',
  'patterns/system-blueprints.md',
  REFERENCE_FILES.pages,
  'patterns/page-structures.md',
  CLASS_INDEX_DOC,
  'app/fonts.ts',
  'app/globals.css',
  'preview/themes.ts',
  CORE_STYLESHEET,
  ...DOMAIN_STYLESHEETS,
  PREVIEW_STYLESHEET,
  SPEC_TYPES,
  MOTION_STYLESHEET,
];

// Section titles the /design page must render: labels in SECTIONS (preview/fixtures.ts), as the docs require.
export const REQUIRED_PREVIEW_SECTIONS = ['Foundations', 'Core components', 'Music widgets', 'Progress and teacher widgets', 'Blueprints', 'Motion', 'Agent recipe'];
const PREVIEW_FIXTURES = 'preview/fixtures.ts';

// The brief's 55 colour roles: every theme, world, and world colour option defines all of them.
const SURFACES = ['surface-card', 'surface-panel', 'surface-shelf', 'surface-tray'];
const withForeground = (names) => names.flatMap((name) => [name, `${name}-foreground`]);
export const ROLES = [
  'background', 'foreground', ...withForeground(SURFACES), ...withForeground(['primary', 'secondary', 'muted', 'accent', 'destructive']), 'border', 'input', 'ring',
  ...withForeground(['success', 'warning', 'info']),
  ...withForeground(['score']), 'staff-line', ...withForeground(['cursor', 'highlight', 'correct', 'incorrect', 'listening', 'milestone', 'key-white', 'key-black']),
  'shadow', 'scrim', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
];

// The brief's contrast gates. Every <role>/<role>-foreground pair is measured automatically at the text minimum; these
// pairs must also be listed in tokens.json contrast.<group>.pairs so the token layer documents what is measured.
const BRIEF_PAIRS = {
  text: [['foreground', 'input'], ...['background', ...SURFACES, 'muted'].map((plane) => ['muted-foreground', plane])],
  notation: ['score', 'surface-card', 'background', 'highlight'].map((plane) => ['score-foreground', plane]),
  nonText: [
    ...['border', 'ring'].flatMap((line) => ['background', ...SURFACES, 'score', 'input'].map((plane) => [line, plane])),
    ['staff-line', 'score'], ['staff-line', 'surface-card'],
    ...['cursor', 'correct', 'incorrect', 'listening'].flatMap((ink) => [[ink, 'surface-card'], [ink, 'score']]),
    ['key-black', 'key-white'],
    ...[1, 2, 3, 4, 5].flatMap((n) => [[`chart-${n}`, 'surface-card'], [`chart-${n}`, 'surface-panel']]),
  ],
};
const DEFAULT_MINIMUMS = { text: 4.5, notation: 7, nonText: 3 };

// The two size knobs (palette-independent, :root[data-knob="<knob>"]). Each must override exactly these tokens from the
// brief (others may be added), every one larger than the base.
export const KNOBS = {
  junior: ['button-min-target', 'keypad-key-size', 'piano-key-width', 'tap-pad-size', 'staff-space', 'density-inset', 'density-gap', 'type-body-size', 'type-heading-lg-size'],
  stand: ['button-min-target', 'keypad-key-size', 'tap-pad-size', 'staff-space', 'type-body-size', 'type-numeral-xl-size', 'type-numeral-lg-size', 'type-label-size'],
};
// Both knobs: targets of at least 56 CSS px. Stand: a staff at least twice the base, read at 60–90 cm.
const KNOB_FLOORS = { junior: { 'button-min-target': 56 }, stand: { 'button-min-target': 56 } };
const KNOB_MULTIPLES = { stand: { 'staff-space': 2 } };
// The only density mode: teacher pages.
const DENSITY_MODES = ['compact'];
const TARGET_FLOOR_PX = 24;
const ROOT_FONT_PX = 16;

const SOURCE_EXTENSIONS = new Set(['.css', '.ts', '.tsx', '.md']);
// archive/ holds retired world previews; it is not part of the live system.
const SKIPPED_DIRS = new Set(['node_modules', '.next', 'out', 'research', 'validation', 'archive']);
const SKIPPED_FILES = new Set(['brief.md']);
// Live code that must never name a retired world (archive/worlds/<slug>/) or another Apollo brand. sources holds the
// .ts/.tsx/.css files; loadPackage also reads .json and .mjs files under these directories into codeFiles.
const LIVE_DIRS = new Set(['app', 'preview', 'tokens', 'components', 'patterns', 'foundations', 'agent-contract']);
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.css', '.mjs', '.json']);

// Seeded worlds: tokens/worlds/<slug>.json (theme definition) + <slug>.css (runtime block, palettes, skins). They join
// validation as themes named music-notes-<slug>. A file that fails to parse is reported, not thrown, so one broken
// world never hides the state of the others. With no worlds (only .gitkeep) the loader returns an empty list.
function loadWorlds(root) {
  const dir = join(root, 'tokens', 'worlds');
  const worlds = [];
  const loadErrors = [];
  if (!existsSync(dir)) return { worlds, loadErrors };
  const files = readdirSync(dir);
  for (const file of files.filter((name) => name.endsWith('.css'))) {
    if (!files.includes(file.replace(/\.css$/, '.json'))) loadErrors.push(`tokens/worlds/${file} has no matching .json theme definition`);
  }
  for (const file of files.filter((name) => name.endsWith('.json')).sort()) {
    const slug = file.replace(/\.json$/, '');
    let json = null;
    try {
      json = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    } catch (error) {
      loadErrors.push(`tokens/worlds/${file} is not valid JSON: ${error.message}`);
    }
    const cssPath = join(dir, `${slug}.css`);
    worlds.push({ slug, theme: `${BRAND}-${slug}`, json, css: existsSync(cssPath) ? readFileSync(cssPath, 'utf8') : null });
  }
  return { worlds, loadErrors };
}

export function loadPackage(root) {
  const artifacts = new Set();
  const sources = new Map();
  const codeFiles = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const rel = relative(root, full).split(sep).join('/');
      if (statSync(full).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next' || entry === 'out') continue;
        walk(full);
        continue;
      }
      artifacts.add(rel);
      const topDir = rel.split('/')[0];
      if (SOURCE_EXTENSIONS.has(extname(entry)) && !SKIPPED_DIRS.has(topDir) && !SKIPPED_FILES.has(rel)) sources.set(rel, readFileSync(full, 'utf8'));
      else if (CODE_EXTENSIONS.has(extname(entry)) && LIVE_DIRS.has(topDir)) codeFiles.set(rel, readFileSync(full, 'utf8'));
    }
  };
  walk(root);
  const worlds = loadWorlds(root);
  const references = loadReferences(root);
  return {
    tokens: JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8')),
    themesCss: readFileSync(join(root, 'tokens', 'themes.css'), 'utf8'),
    sources,
    codeFiles,
    artifacts,
    worlds: worlds.worlds,
    references: references.references,
    loadErrors: [...worlds.loadErrors, ...references.loadErrors],
  };
}

// Component specs (one file per family), controllers, motion, and page structures. A file that does not exist yet is
// left out (REQUIRED_ARTIFACTS reports it); a file that fails to parse is reported here rather than thrown, so a sibling
// mid-write never hides the state of the others. A spec file outside the ten families is reported too.
function loadReferences(root) {
  const loadErrors = [];
  const parse = (path) => {
    const full = join(root, ...path.split('/'));
    if (!existsSync(full)) return null;
    let json;
    try {
      json = JSON.parse(readFileSync(full, 'utf8'));
    } catch (error) {
      loadErrors.push(`${path} is not valid JSON: ${error.message}`);
      return null;
    }
    if (json && typeof json === 'object' && !Array.isArray(json)) return json;
    loadErrors.push(`${path} must be a JSON object`);
    return null;
  };
  const specs = new Map();
  const specDir = join(root, ...SPEC_DIR.split('/'));
  if (existsSync(specDir)) {
    for (const file of readdirSync(specDir).filter((name) => name.endsWith('.json')).sort()) {
      const family = file.replace(/\.json$/, '');
      if (!SPEC_FAMILIES.includes(family)) {
        loadErrors.push(`${SPEC_DIR}/${file} is not one of the ten component families (${SPEC_FAMILIES.join(', ')})`);
        continue;
      }
      const json = parse(specPath(family));
      if (json) specs.set(family, json);
    }
  }
  const references = { specs };
  for (const [key, path] of Object.entries(REFERENCE_FILES)) references[key] = parse(path);
  return { references, loadErrors };
}

// ---------- CSS parsing ----------

// Split a selector list on top-level commas only, so `:is(.a, .b)` and `[title="a, b"]` stay one selector.
function splitSelectorList(prelude) {
  const selectors = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let index = 0; index < prelude.length; index += 1) {
    const char = prelude[index];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '[') depth += 1;
    else if (char === ')' || char === ']') depth -= 1;
    else if (char === ',' && depth === 0) {
      selectors.push(prelude.slice(start, index).trim());
      start = index + 1;
    }
  }
  selectors.push(prelude.slice(start).trim());
  return selectors;
}

export function parseCssBlocks(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];
  const stack = [];
  let buffer = '';
  for (const char of text) {
    if (char === '{') {
      stack.push({ prelude: buffer.trim(), body: '' });
      buffer = '';
    } else if (char === '}') {
      const frame = stack.pop();
      if (!frame) continue;
      const media = stack.filter((parent) => parent.prelude.startsWith('@media')).map((parent) => parent.prelude).join(' and ') || null;
      const parents = stack.map((parent) => parent.prelude);
      if (!frame.prelude.startsWith('@')) {
        const decls = new Map();
        for (const declaration of (frame.body + buffer).split(';')) {
          const colon = declaration.indexOf(':');
          if (colon === -1) continue;
          decls.set(declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim().replace(/\s+/g, ' '));
        }
        blocks.push({ selectors: splitSelectorList(frame.prelude), media, decls, parents });
      }
      buffer = '';
    } else if (char === ';') {
      if (stack.length) stack[stack.length - 1].body += `${buffer};`;
      buffer = '';
    } else {
      buffer += char;
    }
  }
  return blocks;
}

const findBlock = (blocks, predicate) => blocks.find(predicate);
const themeSelector = (theme) => `html[data-theme="${theme}"]`;
const paletteSelector = (theme, palette) => `${themeSelector(theme)}[data-palette="${palette}"]`;
const knobSelector = (knob) => `[data-knob="${knob}"]`;

// ---------- token helpers ----------

const cssValue = (value) => String(value).replace(/\s+/g, ' ').trim();
const entriesOf = (group) => Object.entries(group ?? {}).filter(([key]) => !key.startsWith('$'));

function aliasToCss(value) {
  return String(value)
    .replace(/\{primitive\.font\.([\w-]+)\}/g, `var(--${PREFIX}-font-$1)`)
    .replace(/\{primitive\.fontWeight\.([\w-]+)\}/g, `var(--${PREFIX}-font-weight-$1)`)
    .replace(/\{semantic\.color\.([\w-]+)\}/g, `var(--${PREFIX}-$1)`);
}

// Easing tokens are DTCG cubicBezier arrays; CSS needs the function form.
const cssTokenValue = (token) => (token?.$type === 'cubicBezier' && Array.isArray(token.$value) ? `cubic-bezier(${token.$value.join(', ')})` : token?.$value);

// Every theme-independent token exported to :root, as [cssVar, expectedValue, tokenPath].
function exportedBaseTokens(tokens) {
  const out = [];
  const primitiveNames = { space: 'space', radius: 'radius', borderWidth: 'border-width', font: 'font', fontWeight: 'font-weight', motion: 'motion', easing: 'easing', opacity: 'opacity' };
  for (const [group, prefix] of Object.entries(primitiveNames)) {
    for (const [key, token] of entriesOf(tokens.primitive?.[group])) out.push([`--${PREFIX}-${prefix}-${key}`, cssTokenValue(token), `primitive.${group}.${key}`]);
  }
  for (const [key, token] of entriesOf(tokens.typography)) {
    const value = token.$value ?? {};
    out.push([`--${PREFIX}-type-${key}-family`, aliasToCss(value.fontFamily), `typography.${key}`]);
    out.push([`--${PREFIX}-type-${key}-size`, value.fontSize, `typography.${key}`]);
    out.push([`--${PREFIX}-type-${key}-line-height`, value.lineHeight, `typography.${key}`]);
    out.push([`--${PREFIX}-type-${key}-weight`, aliasToCss(value.fontWeight), `typography.${key}`]);
  }
  for (const [key, token] of entriesOf(tokens.density)) out.push([`--${PREFIX}-density-${key}`, token.$value, `density.${key}`]);
  for (const [key, token] of entriesOf(tokens.elevation)) {
    const shadow = token.$value ?? {};
    out.push([`--${PREFIX}-elevation-${key}`, `${shadow.offsetX} ${shadow.offsetY} ${shadow.blur} ${shadow.spread} ${aliasToCss(shadow.color)}`, `elevation.${key}`]);
  }
  for (const [key, token] of entriesOf(tokens.layout)) out.push([`--${PREFIX}-layout-${key}`, token.$value, `layout.${key}`]);
  for (const [key, token] of entriesOf(tokens.layer)) out.push([`--${PREFIX}-layer-${key}`, token.$value, `layer.${key}`]);
  for (const [key, token] of entriesOf(tokens.component)) out.push([`--${PREFIX}-${key}`, token.$value, `component.${key}`]);
  return out;
}

function typedTokenGroups(tokens) {
  const groups = [];
  for (const [group, entries] of entriesOf(tokens.primitive)) groups.push([`primitive.${group}`, entries]);
  for (const name of ['typography', 'density', 'elevation', 'layout', 'layer', 'breakpoint', 'component']) groups.push([name, tokens[name] ?? {}]);
  groups.push(['semantic.color', tokens.semantic?.color ?? {}]);
  for (const [theme, definition] of entriesOf(tokens.themes)) groups.push([`themes.${theme}.overrides`, definition.overrides ?? {}]);
  for (const [knob, definition] of entriesOf(tokens.knobs)) groups.push([`knobs.${knob}.overrides`, definition.overrides ?? {}]);
  for (const [mode, definition] of entriesOf(tokens.densityModes)) groups.push([`densityModes.${mode}.overrides`, definition.overrides ?? {}]);
  return groups;
}

function toPx(value) {
  const match = /^(-?\d*\.?\d+)(rem|px)$/.exec(String(value).trim());
  if (!match) return Number.NaN;
  return Number(match[1]) * (match[2] === 'rem' ? ROOT_FONT_PX : 1);
}

// ---------- WCAG contrast ----------

function relativeLuminance(hex) {
  let digits = String(hex).replace('#', '');
  if (digits.length === 3) digits = [...digits].map((digit) => digit + digit).join('');
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(digits)) return Number.NaN;
  const [r, g, b] = [0, 2, 4].map((index) => {
    const channel = parseInt(digits.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [high, low] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

// WCAG thresholds must not be rounded up, so the displayed ratio is truncated.
const formatRatio = (ratio) => (Math.floor(ratio * 100) / 100).toFixed(2);

// The measured groups for every theme, world, and colour option: text (every role/foreground pair plus the listed
// pairs), notation (score-foreground at 7:1), and non-text.
function contrastPairs(tokens) {
  const roles = Object.keys(tokens.semantic?.color ?? {});
  const text = roles
    .filter((role) => role.endsWith('foreground'))
    .map((role) => [role, role === 'foreground' ? 'background' : role.replace(/-foreground$/, '')]);
  for (const pair of tokens.contrast?.text?.pairs ?? []) text.push(pair);
  return [
    { kind: 'text', minimum: tokens.contrast?.text?.minimum ?? DEFAULT_MINIMUMS.text, pairs: text },
    { kind: 'notation', minimum: tokens.contrast?.notation?.minimum ?? DEFAULT_MINIMUMS.notation, pairs: tokens.contrast?.notation?.pairs ?? [] },
    { kind: 'non-text', minimum: tokens.contrast?.nonText?.minimum ?? DEFAULT_MINIMUMS.nonText, pairs: tokens.contrast?.nonText?.pairs ?? [] },
  ];
}

// tokens.json contrast groups must carry the brief's minimums and list every pair the brief names.
function contrastContractFailures(tokens) {
  const failures = [];
  for (const [group, pairs] of Object.entries(BRIEF_PAIRS)) {
    const definition = tokens.contrast?.[group];
    if (!definition) {
      failures.push(`tokens.json contrast.${group} is missing`);
      continue;
    }
    if (definition.minimum !== DEFAULT_MINIMUMS[group]) failures.push(`tokens.json contrast.${group}.minimum is ${definition.minimum}; the brief requires ${DEFAULT_MINIMUMS[group]}`);
    const listed = new Set((definition.pairs ?? []).map(([a, b]) => `${a}|${b}`));
    for (const [a, b] of pairs) if (!listed.has(`${a}|${b}`)) failures.push(`tokens.json contrast.${group} must list ${a} against ${b}`);
  }
  return failures;
}

// Colour parity with the JSON definition, then every documented contrast pair, for one theme or palette block.
function colourFailures(label, definition, block, roles, pairGroups, sources) {
  const failures = [];
  const fail = (message) => failures.push(`${label}: ${message}`);
  if (block.decls.get('color-scheme') !== definition.colorScheme) fail(`color-scheme should be ${definition.colorScheme}`);
  const colors = new Map();
  for (const role of roles) {
    const cssVar = `--${PREFIX}-${role}`;
    const expected = definition.color?.[role]?.$value;
    const actual = block.decls.get(cssVar);
    if (expected === undefined) fail(`${sources.json} is missing color.${role}`);
    if (actual === undefined) {
      fail(`${sources.css} block is missing ${cssVar}`);
      continue;
    }
    if (expected !== undefined && actual.toLowerCase() !== String(expected).toLowerCase()) fail(`${sources.css} ${cssVar} is ${actual} but ${sources.json} has ${expected}`);
    colors.set(role, actual);
  }
  for (const { kind, minimum, pairs } of pairGroups) {
    for (const [foregroundRole, backgroundRole] of pairs) {
      const foreground = colors.get(foregroundRole);
      const background = colors.get(backgroundRole);
      if (!foreground || !background) continue;
      const ratio = contrastRatio(foreground, background);
      if (Number.isNaN(ratio)) fail(`cannot measure ${foregroundRole} (${foreground}) against ${backgroundRole} (${background})`);
      else if (ratio < minimum) fail(`${kind} ${foregroundRole} ${kind === 'non-text' ? 'against' : 'on'} ${backgroundRole} is ${formatRatio(ratio)}:1; needs ${minimum}:1`);
    }
  }
  return failures;
}

// ---------- raw-value guardrails ----------

const HEX = /(?<![\w&])#[0-9a-fA-F]{3,8}\b/g;
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g;
const LENGTH_OR_TIME = /(?<![\w.-])\d*\.?\d+(?:px|rem|em|ms|pt|ch)\b/g;
// Opacity 0 and 1 are the off and on states of a fade or reveal, not visual tuning, so they stay allowed.
const UNITLESS_VISUAL = /\b(?:font-weight|line-height|letter-spacing|z-index)\s*:\s*-?\.?\d|\bopacity\s*:\s*(?![01](?![\d.]))-?\.?\d/g;
const RAW_SHADOW = /\bbox-shadow\s*:(?!\s*(?:var\(|none|inherit|initial|unset))[^;}]+/g;
// Timing functions come from --mn-easing-*; keywords and literal curves are raw values (gradients are not easings).
const RAW_EASING = /\b(?:cubic-bezier|steps)\(|(?<![\w-])(?:ease|ease-in|ease-out|ease-in-out|linear)(?![\w(-])/g;
const TAILWIND_ARBITRARY = /(?<![\w-])[a-z][\w:-]*-\[[^\]\s]+\]/g;
const TAILWIND_PALETTE = /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|outline|fill|stroke|from|via|to|shadow|decoration|divide|accent|caret)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?\b/g;
const TAILWIND_Z = /(?<![\w-])(?:[a-z-]+:)*-?z-\d+\b/g;

function rawValueFailures(path, text, breakpoints) {
  const failures = [];
  const ext = extname(path);
  const report = (label, matches) => {
    if (matches.length) failures.push(`${path}: ${label} outside the token layer: ${[...new Set(matches)].slice(0, 5).join(', ')}`);
  };
  report('raw colour value', text.match(HEX) ?? []);
  if (ext === '.md') return failures;

  let code = ext === '.css' ? text.replace(/\/\*[\s\S]*?\*\//g, '') : text;
  if (ext === '.css') {
    code = code.replace(/@media([^{]*)\{/g, (_, prelude) => {
      const lengths = prelude.match(LENGTH_OR_TIME) ?? [];
      const offTokens = lengths.filter((length) => !breakpoints.has(length));
      if (offTokens.length) failures.push(`${path}: media query uses ${offTokens.join(', ')}; use a breakpoint token (${[...breakpoints].join(', ')})`);
      return '@media {';
    });
    report('raw shadow', code.match(RAW_SHADOW) ?? []);
    report('unitless visual value (use a type, opacity, or layer token)', code.match(UNITLESS_VISUAL) ?? []);
    report(`raw easing (use a --${PREFIX}-easing-* token)`, code.match(RAW_EASING) ?? []);
  }
  report('raw colour function', code.match(COLOR_FUNCTION) ?? []);
  report('raw length/duration', code.match(LENGTH_OR_TIME) ?? []);
  if (ext === '.tsx' || ext === '.ts') {
    report('Tailwind arbitrary value', code.match(TAILWIND_ARBITRARY) ?? []);
    report('raw Tailwind palette utility', code.match(TAILWIND_PALETTE) ?? []);
    report(`raw Tailwind z-index utility (use a --${PREFIX}-layer-* token)`, code.match(TAILWIND_Z) ?? []);
  }
  return failures;
}

// ---------- style bans (brief: no gradient text, no decorative glass; worlds also ban infinite loops below) ----------

const STYLE_BANS = [
  [/background-clip\s*:\s*text/, 'gradient text (background-clip: text)'],
  [/backdrop-filter\s*:(?!\s*none)/, 'decorative glass (backdrop-filter)'],
];

function styleBanFailures(path, css) {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return STYLE_BANS.filter(([pattern]) => pattern.test(code)).map(([, label]) => `${path}: ${label} is banned`);
}

// ---------- glyphs as icons ----------

// Unicode glyphs never stand in for an icon: triangles, check and cross marks, warning signs, decorative note glyphs
// (♩ ♪ ♫ ♬) and emoji come from the SVG icon set beside words. Notation is not an icon: Bravura's SMuFL code points
// (private use, U+E000–U+F8FF) and the accidentals ♭ ♮ ♯ in notation and answer text stay allowed, as do arrows (key
// names). Docs may name a glyph; code and styles may not use one, literally or as a CSS or JS escape.
const GLYPH_ICON = /[\u25B2-\u25C5\u2713-\u2718\u26A0\u2669-\u266C\u{1F300}-\u{1FAFF}]/u;
const GLYPH_ESCAPE = /\\(?:u\{?)?0*(?:25B[2-9A-F]|25C[0-5]|271[3-8]|26A0|266[9A-C]|1F[3-9A][0-9A-F]{2})(?![0-9A-F])/i;

export function glyphIconFailures(sources) {
  const failures = [];
  for (const [path, text] of sources) {
    if (extname(path) === '.md') continue;
    const match = GLYPH_ICON.exec(text) ?? GLYPH_ESCAPE.exec(text);
    if (match) failures.push(`${path}: uses the glyph "${match[0]}" as an icon; use an SVG icon beside words (SMuFL notation and ♭ ♮ ♯ stay allowed)`);
  }
  return failures;
}

// ---------- copy guards ----------

// Learner-facing copy (app/ and preview/): light encouragement, never gamified loss aversion.
const COPY_BANS = [
  [/\bXP\b/, 'says "XP"; Music Notes counts practice time and milestones, never experience points'],
  [/leaderboard/i, 'says "leaderboard"; Music Notes never ranks learners'],
  [/\bleagues?\b/i, 'says "league"; Music Notes never ranks learners'],
  [/\bhearts\b/i, 'says "hearts"; Music Notes has no lives or hearts'],
  [/\blives left\b/i, 'says "lives left"; a wrong answer is information, never punishment'],
];
// Live code never names another Apollo brand: the product is Music Notes.
const OTHER_BRANDS = /\b(splitbook|hermes|mathgo)\b/i;

function copyFailures(path, text) {
  return COPY_BANS.filter(([pattern]) => pattern.test(text)).map(([, label]) => `${path}: ${label}`);
}

function brandFailures(files) {
  const failures = [];
  for (const [path, text] of files) {
    if (!LIVE_DIRS.has(path.split('/')[0]) || !CODE_EXTENSIONS.has(extname(path))) continue;
    const match = OTHER_BRANDS.exec(text);
    if (match) failures.push(`${path}: names another Apollo brand ("${match[1]}"); the product is Music Notes and no other brand appears`);
  }
  return failures;
}

// ---------- seeded worlds ----------

// Worlds may restyle type, shape, and depth. Motion, density, spacing, layout, and component sizes stay system-wide so
// reduced motion, the Junior and Stand knobs, compact density, the staff scale, and target floors cannot be bypassed.
// font-music is never overridden: notation stays Bravura in every world.
const WORLD_OVERRIDE = /^(?:font-(?:sans|display|mono)|font-weight-[\w-]+|type-[\w-]+-(?:family|size|line-height|weight)|radius-[\w-]+|border-width-[\w-]+|elevation-[\w-]+)$/;
const WORLD_MOTION_PROPERTIES = new Set(['animation', 'animation-duration', 'animation-delay', 'transition', 'transition-duration', 'transition-delay']);
const RAW_TIME = /(?<![\w.-])\d*\.?\d+m?s\b/;
const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
// Every world ships exactly four colour options: the recommended default (theme block), two alternatives, then original.
const WORLD_PALETTE_COUNT = 3;
const ORIGINAL_PALETTE = 'original';

function worldFailures(world, roles) {
  const failures = [];
  const fail = (message) => failures.push(`${world.theme}: ${message}`);
  const { json, css, slug } = world;
  const scope = themeSelector(world.theme);

  for (const field of ['label', '$description', 'signature']) {
    if (typeof json[field] !== 'string' || !json[field].trim()) fail(`tokens/worlds/${slug}.json needs a non-empty "${field}"`);
  }
  if (!Number.isInteger(json.order)) fail(`tokens/worlds/${slug}.json needs an integer "order"`);
  if (!['light', 'dark'].includes(json.colorScheme)) fail(`tokens/worlds/${slug}.json colorScheme must be "light" or "dark"`);
  const overrideKeys = Object.keys(json.overrides ?? {});
  for (const key of overrideKeys) {
    if (key === 'font-music') fail(`override --${PREFIX}-font-music is not allowed in a world: notation stays Bravura`);
    else if (!WORLD_OVERRIDE.test(key)) fail(`override --${PREFIX}-${key} is not allowed in a world (only font, type, radius, border-width, and elevation tokens)`);
  }

  // "palette" names the default colours in the theme block; each entry in "palettes" is a full colour set applied by
  // html[data-theme="music-notes-<slug>"][data-palette="<id>"].
  const palettes = Array.isArray(json.palettes) ? json.palettes : [];
  if (!Array.isArray(json.palettes)) fail(`tokens/worlds/${slug}.json needs "palettes": an array of ${WORLD_PALETTE_COUNT} alternative colour options`);
  else if (palettes.length !== WORLD_PALETTE_COUNT) {
    fail(`tokens/worlds/${slug}.json needs exactly 4 colour options: the default plus ${WORLD_PALETTE_COUNT} palettes (found ${palettes.length})`);
  }
  if (palettes.length && palettes[palettes.length - 1]?.id !== ORIGINAL_PALETTE) fail(`tokens/worlds/${slug}.json must list "${ORIGINAL_PALETTE}" as its last colour option`);
  if (typeof json.palette?.label !== 'string' || !json.palette.label.trim()) fail(`tokens/worlds/${slug}.json needs "palette": { "label" } naming its default colours`);
  const paletteIds = new Set();
  for (const palette of palettes) {
    const at = `palette "${palette?.id}"`;
    if (!KEBAB.test(palette?.id ?? '')) fail(`${at} needs a kebab-case id`);
    else if (paletteIds.has(palette.id)) fail(`${at} is defined twice`);
    paletteIds.add(palette?.id);
    if (typeof palette?.label !== 'string' || !palette.label.trim()) fail(`${at} needs a label`);
    if (!['light', 'dark'].includes(palette?.colorScheme)) fail(`${at} colorScheme must be "light" or "dark"`);
  }

  for (const [pattern, label] of [[/@import\b/, '@import'], [/@font-face\b/, '@font-face (load faces in app/fonts.ts)'], [/@layer\b/, '@layer']]) {
    if (pattern.test(css)) fail(`tokens/worlds/${slug}.css must not use ${label}`);
  }
  for (const failure of styleBanFailures(`tokens/worlds/${slug}.css`, css)) fail(failure);
  for (const [, name] of css.matchAll(/@keyframes\s+([\w-]+)/g)) {
    if (!name.startsWith(`${slug}-`)) fail(`@keyframes ${name} must be prefixed "${slug}-" so worlds never collide`);
  }
  for (const [, name] of css.matchAll(/@property\s+(--[\w-]+)/g)) {
    if (!name.startsWith(`--${slug}-`)) fail(`@property ${name} must be prefixed "--${slug}-"`);
  }

  const allowedTokens = new Set([...roles, ...overrideKeys].map((key) => `--${PREFIX}-${key}`));
  const roleTokens = new Set(roles.map((role) => `--${PREFIX}-${role}`));
  const paletteBlockPattern = new RegExp(`^${scope.replace(/[[\]"().]/g, '\\$&')}\\[data-palette="([^"]+)"\\]$`);
  const paletteBlocks = new Map();
  let themeBlocks = 0;
  for (const block of parseCssBlocks(css)) {
    if (block.parents.some((parent) => parent.startsWith('@keyframes'))) continue;
    const isThemeBlock = !block.media && block.selectors.length === 1 && block.selectors[0] === scope;
    if (isThemeBlock) themeBlocks += 1;
    const paletteId = !block.media && block.selectors.length === 1 ? paletteBlockPattern.exec(block.selectors[0])?.[1] : undefined;
    if (paletteId !== undefined) {
      paletteBlocks.set(paletteId, (paletteBlocks.get(paletteId) ?? 0) + 1);
      if (!paletteIds.has(paletteId)) fail(`palette block "${paletteId}" has no matching palette in tokens/worlds/${slug}.json`);
      for (const property of block.decls.keys()) {
        if (property === 'color-scheme' || property.startsWith(`--${slug}-`)) continue;
        if (!roleTokens.has(property)) fail(`palette block "${paletteId}" may only set color-scheme, colour roles, and --${slug}-* helpers (found ${property})`);
      }
      continue;
    }
    for (const selector of block.selectors) {
      if (!selector.startsWith(scope)) fail(`selector "${selector}" must start with ${scope}`);
    }
    for (const [property, value] of block.decls) {
      if (property.startsWith(`--${PREFIX}-`)) {
        if (!isThemeBlock) fail(`${property} may only be set in the ${scope} block, where tokens/worlds/${slug}.json documents it`);
        else if (!allowedTokens.has(property)) fail(`${property} is not a colour role or a documented override in tokens/worlds/${slug}.json`);
      }
      if (!WORLD_MOTION_PROPERTIES.has(property) && property !== 'animation-iteration-count') continue;
      if (/\binfinite\b/.test(value)) fail(`"${property}: ${value}" loops forever; animations must be bounded`);
      if (WORLD_MOTION_PROPERTIES.has(property) && RAW_TIME.test(value) && !(block.media ?? '').includes('prefers-reduced-motion: no-preference')) {
        fail(`"${property}: ${value}" uses a raw duration; use var(--${PREFIX}-motion-*) or wrap it in @media (prefers-reduced-motion: no-preference)`);
      }
    }
  }
  if (themeBlocks !== 1) fail(`tokens/worlds/${slug}.css needs exactly one ${scope} block (found ${themeBlocks})`);
  for (const id of paletteIds) if ((paletteBlocks.get(id) ?? 0) !== 1) fail(`palette "${id}" needs exactly one ${paletteSelector(world.theme, id)} block (found ${paletteBlocks.get(id) ?? 0})`);
  return failures;
}

// ---------- fonts and world registry ----------

const FONTS_MODULE = 'app/fonts.ts';
const WORLD_REGISTRY = 'preview/themes.ts';
const WORLD_STYLESHEETS = 'app/globals.css';
const FONT_FILE = /\.(?:woff2?|ttf|otf)$/;

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fontVariablesUsed = (css) => new Set([...css.matchAll(/var\(\s*(--font-[\w-]+)/g)].map(([, name]) => name));

// next/font calls in app/fonts.ts: one `const name = Loader({ ... });` per face, Loader imported from next/font/*.
function fontCalls(text) {
  const loaders = new Set();
  for (const [, named, single] of text.matchAll(/import\s+(?:\{([^}]*)\}|(\w+))\s+from\s+['"]next\/font\/[\w-]+['"]/g)) {
    if (single) loaders.add(single);
    for (const name of (named ?? '').split(',')) if (name.trim()) loaders.add(name.trim().split(/\s+as\s+/).pop());
  }
  return [...text.matchAll(/const\s+(\w+)\s*=\s*(\w+)\(\s*\{([\s\S]*?)\}\s*\)\s*;/g)]
    .filter(([, , loader]) => loaders.has(loader))
    .map(([, name, , options]) => ({ name, variable: /variable:\s*['"](--font-[\w-]+)['"]/.exec(options)?.[1] }));
}

// Registered worlds: the slugs in preview/themes.ts WORLD_FILES, or null when the array cannot be found. An empty
// array (`= [];`) is a valid registry with no worlds.
function registeredWorldSlugs(sources) {
  const registry = sources.get(WORLD_REGISTRY);
  const match = registry === undefined ? null : /const\s+WORLD_FILES\b[^=]*=\s*\[((?:[^[\]]|\[[^[\]]*\])*)\]/.exec(stripComments(registry));
  return match ? [...match[1].matchAll(/\[\s*['"]([\w-]+)['"]\s*,/g)].map(([, slug]) => slug) : null;
}

// A world is registered twice: its JSON in preview/themes.ts WORLD_FILES and its stylesheet in app/globals.css. Every
// world on disk must appear in both, and neither may name a world that is not on disk.
function registryFailures(worlds, sources) {
  const failures = [];
  const registered = registeredWorldSlugs(sources);
  if (sources.has(WORLD_REGISTRY) && !registered) failures.push(`${WORLD_REGISTRY} must declare the WORLD_FILES array`);
  const globals = sources.get(WORLD_STYLESHEETS);
  const imported = globals === undefined ? null : [...stripComments(globals).matchAll(/@import\s+['"]\.\.\/tokens\/worlds\/([\w-]+)\.css['"]/g)].map(([, slug]) => slug);
  const onDisk = new Set(worlds.map((world) => world.slug));
  for (const slug of onDisk) {
    if (registered && !registered.includes(slug)) failures.push(`${BRAND}-${slug}: tokens/worlds/${slug}.json exists but is not registered in ${WORLD_REGISTRY} WORLD_FILES`);
    if (imported && !imported.includes(slug)) failures.push(`${BRAND}-${slug}: tokens/worlds/${slug}.css is not imported in ${WORLD_STYLESHEETS}`);
  }
  for (const slug of registered ?? []) if (!onDisk.has(slug)) failures.push(`${WORLD_REGISTRY} registers "${slug}" but tokens/worlds/${slug}.json does not exist`);
  for (const slug of imported ?? []) if (!onDisk.has(slug)) failures.push(`${WORLD_STYLESHEETS} imports tokens/worlds/${slug}.css but tokens/worlds/${slug}.json does not exist`);
  return failures;
}

// Every next/font call feeds a face the tokens use, every self-hosted file (Bravura) is loaded, and every face a world
// names is loaded. Core faces are used from tokens/themes.css; world faces from a registered world's stylesheet.
function fontFailures(sources, artifacts, coreCss, worlds) {
  const failures = [];
  const fontsTs = sources.get(FONTS_MODULE);
  if (fontsTs === undefined) return failures;
  const text = stripComments(fontsTs);
  const calls = fontCalls(text);
  const variables = new Set(calls.map((call) => call.variable).filter(Boolean));
  const registered = new Set(registeredWorldSlugs(sources) ?? []);
  const used = fontVariablesUsed([coreCss, ...worlds.filter((world) => registered.has(world.slug)).map((world) => world.css)].join('\n'));
  for (const call of calls) {
    if (!call.variable) failures.push(`${FONTS_MODULE}: next/font call ${call.name} sets no --font-* variable`);
    else if (!used.has(call.variable)) failures.push(`${FONTS_MODULE}: next/font call ${call.name} (${call.variable}) is not used by tokens/themes.css or any registered world`);
  }
  for (const name of fontVariablesUsed(coreCss)) if (!variables.has(name)) failures.push(`tokens/themes.css uses var(${name}) but ${FONTS_MODULE} has no next/font call with that variable`);
  const referenced = new Set([...text.matchAll(/['"]\.\/fonts\/([^'"]+)['"]/g)].map(([, file]) => file));
  for (const file of referenced) if (!artifacts.has(`app/fonts/${file}`)) failures.push(`${FONTS_MODULE}: src ./fonts/${file} does not exist`);
  for (const artifact of artifacts) {
    if (artifact.startsWith('app/fonts/') && FONT_FILE.test(artifact) && !referenced.has(artifact.slice('app/fonts/'.length))) failures.push(`${artifact} is not referenced by a src in ${FONTS_MODULE}`);
  }
  for (const world of worlds) {
    for (const name of fontVariablesUsed(world.css)) if (!variables.has(name)) failures.push(`${world.theme}: tokens/worlds/${world.slug}.css uses var(${name}) but ${FONTS_MODULE} has no next/font call with that variable`);
  }
  return failures;
}

// A retired world (archive/worlds/<slug>/) must not be named by live code. Only code files are scanned, and only the
// forms that wire a world up count: its theme value (music-notes-<slug>), a worlds/<slug> path, or a --<slug>-* helper.
// Archived slugs are music words (enharmonic, piano-roll), so a bare word such as mn-keypad--enharmonic stays allowed.
function archivedWorldFailures(artifacts, files) {
  const failures = [];
  const slugs = new Set([...artifacts].map((path) => /^archive\/worlds\/([\w-]+)\//.exec(path)?.[1]).filter(Boolean));
  for (const slug of slugs) {
    const name = escapeRegExp(slug);
    const reference = new RegExp(`(?<![\\w-])${escapeRegExp(BRAND)}-${name}(?![\\w-])|worlds/${name}(?![\\w-])|(?<![\\w-])--${name}-`);
    for (const [path, text] of files) {
      if (!LIVE_DIRS.has(path.split('/')[0]) || !CODE_EXTENSIONS.has(extname(path))) continue;
      if (reference.test(text)) failures.push(`${path}: names archived world "${slug}" (archive/worlds/${slug}/); retired worlds stay out of live code`);
    }
  }
  return failures;
}

// ---------- class coverage ----------

const CLASS_NAME = `${PREFIX}-[a-z0-9]+(?:[_-]+[a-z0-9]+)*`;
const nameIn = (name, text) => new RegExp(`(?<![\\w-])${escapeRegExp(name)}(?![\\w-])`).test(text);

function styledClasses(css) {
  const preludes = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)].map(([, prelude]) => prelude);
  return new Set(preludes.flatMap((prelude) => [...prelude.matchAll(new RegExp(`\\.(${CLASS_NAME})`, 'g'))].map(([, name]) => name)));
}

// The `## Class index` section of the screen-generation rules, or null when the section is absent.
function classIndex(text) {
  const match = /^## Class index[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text);
  return match ? match[1] : null;
}

// Every .mn-* class the component stylesheets (core + preview/domain/*.css) style is named in a component doc, a
// blueprint, or the Class index; and every class the Class index names is styled, so the docs and the CSS share one
// vocabulary. The reverse check runs once the core and required domain stylesheets all exist.
export function classCoverageFailures(sources) {
  const failures = [];
  const sheets = [...sources.keys()].filter(isComponentStylesheet).sort();
  const rules = sources.get(CLASS_INDEX_DOC);
  const index = rules === undefined ? null : classIndex(rules);
  if (rules !== undefined && index === null) failures.push(`${CLASS_INDEX_DOC} needs a "## Class index" section naming the component classes`);
  const docs = [...sources].filter(([path]) => /^(?:components|patterns)\/.+\.md$/.test(path)).map(([, text]) => text).join('\n');
  const named = `${docs}\n${index ?? ''}`;
  const styled = new Set();
  for (const sheet of sheets) {
    for (const name of styledClasses(sources.get(sheet))) {
      styled.add(name);
      if (!nameIn(name, named)) failures.push(`${sheet}: .${name} is styled but not named in components/, patterns/, or the Class index of ${CLASS_INDEX_DOC}`);
    }
  }
  if (index !== null && [CORE_STYLESHEET, ...DOMAIN_STYLESHEETS].every((path) => sources.has(path))) {
    const indexed = new Set([...index.matchAll(new RegExp(`(?<![\\w-])\\.?(${CLASS_NAME})(?![\\w-])`, 'g'))].map(([, name]) => name));
    for (const name of indexed) if (!styled.has(name)) failures.push(`${CLASS_INDEX_DOC}: the Class index names .${name} but no component stylesheet (${CORE_STYLESHEET}, preview/domain/*.css) styles it`);
  }
  return failures;
}

// app/globals.css imports every component, domain, and preview-chrome stylesheet into the components cascade layer, so
// unlayered world skins win over them without raising specificity.
export function stylesheetImportFailures(sources) {
  const globals = sources.get(WORLD_STYLESHEETS);
  if (globals === undefined) return [];
  const imports = stripComments(globals);
  return [...sources.keys()]
    .filter((path) => isComponentStylesheet(path) || BRAND_STYLESHEET.test(path))
    .sort()
    .filter((path) => !new RegExp(`@import\\s+['"]\\.\\./${escapeRegExp(path)}['"]\\s+layer\\(components\\)\\s*;`).test(imports))
    .map((path) => `${WORLD_STYLESHEETS} must import ../${path} with layer(components)`);
}

// ---------- preview sections ----------

function previewSectionFailures(sources) {
  const fixtures = sources.get(PREVIEW_FIXTURES);
  if (fixtures !== undefined) {
    const start = fixtures.search(/\bSECTIONS\b/);
    if (start === -1) return [`${PREVIEW_FIXTURES} must export SECTIONS (the /design sections)`];
    const sections = fixtures.slice(start);
    return REQUIRED_PREVIEW_SECTIONS.filter((title) => !new RegExp(`['"\`]${escapeRegExp(title)}['"\`]`).test(sections)).map(
      (title) => `/design preview is missing section: ${title} (${PREVIEW_FIXTURES} SECTIONS)`,
    );
  }
  const previewText = [...sources].filter(([path]) => path.startsWith('preview/') || path.startsWith('app/')).map(([, text]) => text);
  if (!previewText.length) return [];
  const joined = previewText.join('\n');
  return REQUIRED_PREVIEW_SECTIONS.filter((title) => !joined.includes(title)).map((title) => `/design preview is missing section: ${title}`);
}

// ---------- component specs, controllers, motion, page structures ----------

const COMPONENT_CATEGORIES = ['container', 'layout', 'action', 'input', 'overlay', 'feedback', 'navigation', 'content', 'data', 'notation', 'answer', 'audio', 'progress', 'teacher'];
const ANSWER_INPUTS = ['buttons', 'keyboard', 'piano', 'midi', 'mic', 'tap'];
const ATTRIBUTE_TYPES = ['enum', 'boolean', 'string', 'number', 'idref', 'node', 'list'];
const PAGE_DENSITIES = ['learner', 'compact', 'either'];
const PAGE_KNOBS = ['junior', 'stand'];
const MOTION_FREQUENCIES = ['constant', 'frequent', 'occasional', 'rare'];
const MOTION_PURPOSES = ['feedback', 'spatial', 'state', 'continuity', 'explanation', 'delight'];
const MOTION_TEXT_FIELDS = ['name', 'summary', 'trigger', 'enter', 'exit', 'interrupt', 'reducedMotion', 'accessibility', 'className'];
// Motion animates compositor-friendly or paint-only properties; layout never moves.
const MOTION_PROPERTIES = [
  'transform', 'translate', 'scale', 'rotate', 'opacity', 'clip-path', 'grid-template-rows',
  'box-shadow', 'background-color', 'border-color', 'outline-offset', 'stroke-dashoffset',
];
// Recipe CSS may always animate these; anything else must be listed by a motion.json pattern.
const ALWAYS_ANIMATABLE = ['transform', 'opacity'];
const LAYOUT_PROPERTY = /^(?:(?:min-|max-)?(?:width|height|inline-size|block-size)|top|left|right|bottom|inset(?:-[\w-]+)?|margin(?:-[\w-]+)?|padding(?:-[\w-]+)?|gap|row-gap|column-gap|grid-template-columns|flex(?:-[\w-]+)?|font-size|line-height|border-width)$/;
// The constant tier (every key or note) gets a press response on motion-fast at most, and never travels.
const CONSTANT_DURATIONS = ['fast', 'none'];
const CONSTANT_PROPERTIES = ['transform', 'opacity', 'background-color', 'border-color'];

const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const listOf = (value) => (Array.isArray(value) ? value : []);
const classesIn = (selector) => [...String(selector).matchAll(new RegExp(`\\.(${CLASS_NAME})`, 'g'))].map(([, name]) => name);

// Root classes a family doc defines: the `.mn-*` blocks named in its `## ` headings ("## Answer keypad — `.mn-keypad`").
export function docRootClasses(text) {
  const headings = text.split('\n').filter((line) => line.startsWith('## '));
  return [...new Set(headings.flatMap((line) => [...line.matchAll(/`\.(mn-[a-z0-9]+(?:-[a-z0-9]+)*)`/g)].map(([, name]) => name)))];
}

// Blueprint names: every heading in patterns/*-blueprints.md, in full and without its " — `.mn-*`" suffix.
function blueprintNames(sources) {
  const names = new Set();
  for (const [path, text] of sources) {
    if (!/^patterns\/[\w-]+-blueprints\.md$/.test(path)) continue;
    for (const [, heading] of text.matchAll(/^#{2,4} +(.+?)\s*$/gm)) {
      names.add(heading);
      names.add(heading.replace(/\s+—\s+.*$/, ''));
    }
  }
  return names;
}

// Every property a recipe stylesheet animates: transition / transition-property / will-change items and the
// declarations inside its @keyframes. Custom properties are helpers, not animated surfaces.
function animatedProperties(css) {
  const found = [];
  for (const block of parseCssBlocks(css)) {
    const keyframes = block.parents.find((parent) => parent.startsWith('@keyframes'));
    if (keyframes) {
      for (const property of block.decls.keys()) found.push([property, keyframes]);
      continue;
    }
    for (const [property, value] of block.decls) {
      if (!['transition', 'transition-property', 'will-change'].includes(property)) continue;
      for (const item of splitSelectorList(value)) {
        const name = item.trim().split(/\s+/)[0];
        if (!name || ['none', 'auto', 'initial', 'inherit', 'unset'].includes(name) || name.startsWith('var(') || /^\d/.test(name)) continue;
        found.push([name, `${block.selectors.join(', ')} ${property}`]);
      }
    }
  }
  return found.filter(([property]) => !property.startsWith('--'));
}

// Agents generate screens from these files, so every reference must resolve: tokens to real variables, classes to real
// CSS, controllers to real machines, components to real specs, transitions to declared states. Each file is checked
// once it exists; cross-file references to components wait until all ten spec families exist, and references to
// controllers until controllers.json exists, so siblings still writing are reported as missing artifacts only.
export function referenceFailures({ specs = new Map(), controllers = null, motion = null, pages = null } = {}, { tokens, sources, artifacts }) {
  const failures = [];
  const fail = (file, message) => failures.push(`${file}: ${message}`);
  const unique = (file, items, label) => {
    const seen = new Set();
    for (const item of items) {
      if (!KEBAB.test(item?.id ?? '')) fail(file, `${label} "${item?.id}" needs a kebab-case id`);
      else if (seen.has(item.id)) fail(file, `${label} "${item.id}" is defined twice`);
      seen.add(item?.id);
    }
    return seen;
  };

  const roles = Object.keys(tokens.semantic?.color ?? {});
  const tokenNames = new Set([...roles, ...exportedBaseTokens(tokens).map(([cssVar]) => cssVar.slice(PREFIX.length + 3))]);
  const styled = new Set([...sources].filter(([path]) => isComponentStylesheet(path)).flatMap(([, css]) => [...styledClasses(css)]));
  const allSpecs = SPEC_FAMILIES.every((family) => specs.has(family));
  const components = [...specs].flatMap(([family, json]) =>
    listOf(json?.components)
      .filter((component) => component && typeof component === 'object')
      .map((component) => ({ family, component })),
  );
  const componentIds = new Set(components.map(({ component }) => component.id));
  const controllerList = listOf(controllers?.controllers);
  const controllerIds = new Set(controllerList.map((controller) => controller.id));
  const knownComponent = (id) => !allSpecs || componentIds.has(id);
  const knownController = (id) => !controllers || controllerIds.has(id);

  // ----- component specs -----
  const seenIds = new Map();
  for (const [family, json] of specs) {
    const file = specPath(family);
    if (!isText(json.$description)) fail(file, 'needs a $description');
    if (!isText(json.family)) fail(file, 'needs a "family" name');
    if (!Array.isArray(json.components)) fail(file, 'needs a components array');
  }
  for (const { family, component } of components) {
    const file = specPath(family);
    const at = `component "${component.id}"`;
    if (!KEBAB.test(component.id ?? '')) fail(file, `${at} needs a kebab-case id`);
    else if (seenIds.has(component.id)) fail(file, `${at} is defined twice (also in ${seenIds.get(component.id)})`);
    else seenIds.set(component.id, file);
    for (const field of ['name', 'summary', 'element', 'className', 'doc']) if (!isText(component[field])) fail(file, `${at} needs "${field}"`);
    if (!COMPONENT_CATEGORIES.includes(component.category)) fail(file, `${at} category must be one of ${COMPONENT_CATEGORIES.join(', ')}`);
    if (isText(component.className)) {
      if (component.className !== `${PREFIX}-${component.id}`) fail(file, `${at} className "${component.className}" must be "${PREFIX}-${component.id}" (id = root class without "${PREFIX}-")`);
      if (!styled.has(component.className)) fail(file, `${at} className .${component.className} is not styled in the component stylesheets (${CORE_STYLESHEET}, preview/domain/*.css)`);
    }
    if (isText(component.doc)) {
      const docText = sources.get(component.doc);
      if (!artifacts.has(component.doc) || docText === undefined) fail(file, `${at} doc ${component.doc} does not exist`);
      else if (isText(component.className) && !nameIn(component.className, docText)) fail(file, `${at} doc ${component.doc} does not name .${component.className}`);
    }

    const parts = new Set();
    if (!listOf(component.anatomy).length) fail(file, `${at} needs an anatomy`);
    for (const part of listOf(component.anatomy)) {
      if (!isText(part.part) || !isText(part.selector) || !isText(part.description) || typeof part.required !== 'boolean') {
        fail(file, `${at} anatomy part "${part.part}" needs part, selector, required, and description`);
      }
      if (parts.has(part.part)) fail(file, `${at} anatomy part "${part.part}" is defined twice`);
      parts.add(part.part);
      for (const name of classesIn(part.selector)) {
        if (!styled.has(name)) fail(file, `${at} anatomy part "${part.part}" selector uses .${name}, which no component stylesheet styles`);
      }
    }

    if (!Array.isArray(component.attributes)) fail(file, `${at} needs an attributes array`);
    const names = new Set();
    for (const attribute of listOf(component.attributes)) {
      const where = `${at} attribute "${attribute.name}"`;
      if (!isText(attribute.name) || names.has(attribute.name)) fail(file, `${where} needs a unique name`);
      names.add(attribute.name);
      if (!ATTRIBUTE_TYPES.includes(attribute.type)) fail(file, `${where} type must be one of ${ATTRIBUTE_TYPES.join(', ')}`);
      if (typeof attribute.required !== 'boolean') fail(file, `${where} needs required: true or false`);
      if (!isText(attribute.dom) || !isText(attribute.description)) fail(file, `${where} needs dom and description`);
      if (attribute.type === 'enum' && !listOf(attribute.values).length) fail(file, `${where} is an enum without values`);
      if (attribute.type === 'enum' && attribute.default != null && !listOf(attribute.values).includes(attribute.default)) {
        fail(file, `${where} default "${attribute.default}" is not one of its values`);
      }
      if (attribute.type === 'boolean' && attribute.default != null && typeof attribute.default !== 'boolean') fail(file, `${where} default must be true or false`);
    }

    if (!listOf(component.design).length) fail(file, `${at} needs design bindings`);
    for (const binding of listOf(component.design)) {
      if (!parts.has(binding.part)) fail(file, `${at} binds a token to unknown part "${binding.part}"`);
      if (!isText(binding.property)) fail(file, `${at} has a design binding without a property`);
      if (!tokenNames.has(binding.token)) fail(file, `${at} binds ${binding.property} to "${binding.token}", which is not a token in tokens.json (name it without --${PREFIX}-)`);
    }

    const states = new Set();
    for (const state of listOf(component.states)) {
      if (!isText(state.id) || states.has(state.id) || !isText(state.trigger) || !isText(state.visual)) fail(file, `${at} state "${state.id}" needs a unique id, a trigger, and a visual`);
      states.add(state.id);
    }
    if (!Array.isArray(component.states)) fail(file, `${at} needs a states array`);
    if (!isText(component.knobs?.junior) || !isText(component.knobs?.stand)) fail(file, `${at} needs knobs.junior and knobs.stand ("No change" when they don't)`);
    if (!listOf(component.a11y).length) fail(file, `${at} needs a11y requirements`);
    if (!Array.isArray(component.usage?.do) || !Array.isArray(component.usage?.dont)) fail(file, `${at} needs usage.do and usage.dont`);
    if (component.category === 'answer' && !listOf(component.inputs).length) fail(file, `${at} takes an answer, so it must declare its inputs (${ANSWER_INPUTS.join(', ')})`);
    for (const input of listOf(component.inputs)) if (!ANSWER_INPUTS.includes(input)) fail(file, `${at} input "${input}" is not one of ${ANSWER_INPUTS.join(', ')}`);
    if (!Array.isArray(component.controllers)) fail(file, `${at} needs a controllers array`);
    for (const id of listOf(component.controllers)) if (!knownController(id)) fail(file, `${at} names controller "${id}", which controllers.json does not define`);
  }
  // Coverage: every root class a family doc defines has a spec, checked per family once its spec file exists.
  const specClasses = new Set(components.map(({ component }) => component.className));
  for (const family of specs.keys()) {
    const docText = sources.get(familyDoc(family));
    if (docText === undefined) continue;
    for (const name of docRootClasses(docText)) {
      if (!specClasses.has(name)) fail(specPath(family), `${familyDoc(family)} defines .${name} but no component spec has className "${name}"`);
    }
  }

  // ----- controllers -----
  if (controllers) {
    const file = REFERENCE_FILES.controllers;
    if (!isText(controllers.$description)) fail(file, 'needs a $description');
    if (!listOf(controllers.principles).length) fail(file, 'needs principles');
    if (!controllerList.length) fail(file, 'needs at least one controller');
    unique(file, controllerList, 'controller');
    for (const controller of controllerList) {
      const at = `controller "${controller.id}"`;
      for (const field of ['name', 'summary']) if (!isText(controller[field])) fail(file, `${at} needs "${field}"`);
      if (!listOf(controller.appliesTo).length) fail(file, `${at} needs appliesTo`);
      for (const id of listOf(controller.appliesTo)) if (!knownComponent(id)) fail(file, `${at} applies to "${id}", which no components/specs/*.json defines`);
      const states = unique(file, listOf(controller.states), `${at} state`);
      if (!states.size) fail(file, `${at} needs states`);
      for (const state of listOf(controller.states)) if (!isText(state.description) || !isText(state.ui)) fail(file, `${at} state "${state.id}" needs description and ui`);
      if (!states.has(controller.initial)) fail(file, `${at} initial state "${controller.initial}" is not declared`);
      const events = unique(file, listOf(controller.events), `${at} event`);
      for (const event of listOf(controller.events)) if (!isText(event.trigger) || !isText(event.description)) fail(file, `${at} event "${event.id}" needs trigger and description`);
      if (!listOf(controller.transitions).length) fail(file, `${at} needs transitions`);
      for (const transition of listOf(controller.transitions)) {
        const where = `${at} transition ${transition.from} --${transition.event}--> ${transition.to}`;
        if (transition.from !== '*' && !states.has(transition.from)) fail(file, `${where} starts from an undeclared state`);
        if (!states.has(transition.to)) fail(file, `${where} goes to an undeclared state`);
        if (!events.has(transition.event)) fail(file, `${where} uses an undeclared event`);
        if (!listOf(transition.effects).length) fail(file, `${where} needs effects`);
      }
      // Every state is reachable from the initial state ("*" transitions fire from any reached state).
      if (states.has(controller.initial)) {
        const reached = new Set([controller.initial]);
        let grew = true;
        while (grew) {
          grew = false;
          for (const transition of listOf(controller.transitions)) {
            if ((transition.from === '*' || reached.has(transition.from)) && states.has(transition.to) && !reached.has(transition.to)) {
              reached.add(transition.to);
              grew = true;
            }
          }
        }
        for (const state of states) if (!reached.has(state)) fail(file, `${at} state "${state}" is unreachable from initial state "${controller.initial}"`);
      }
      for (const rule of listOf(controller.validation)) {
        if (!isText(rule.id) || !isText(rule.appliesTo) || !isText(rule.check) || !isText(rule.message)) fail(file, `${at} validation rule "${rule.id}" needs id, appliesTo, check, and message`);
      }
      for (const binding of listOf(controller.keyboard)) if (!isText(binding.key) || !isText(binding.action)) fail(file, `${at} keyboard binding needs key and action`);
      for (const input of listOf(controller.inputs)) if (!ANSWER_INPUTS.includes(input)) fail(file, `${at} input "${input}" is not one of ${ANSWER_INPUTS.join(', ')}`);
      if (!listOf(controller.invariants).length) fail(file, `${at} needs invariants`);
      if (controller.implementation !== undefined && !artifacts.has(controller.implementation)) fail(file, `${at} implementation ${controller.implementation} does not exist`);
    }
  }

  // ----- motion -----
  const motionCss = sources.get(MOTION_STYLESHEET);
  if (motionCss !== undefined && /\binfinite\b/.test(motionCss.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(MOTION_STYLESHEET, 'uses "infinite"; every motion runs once or a bounded number of times');
  if (motion) {
    const file = REFERENCE_FILES.motion;
    const durations = new Set(Object.keys(tokens.primitive?.motion ?? {}).filter((key) => !key.startsWith('$')));
    const easings = new Set(Object.keys(tokens.primitive?.easing ?? {}).filter((key) => !key.startsWith('$')));
    if (!isText(motion.$description)) fail(file, 'needs a $description');
    if (!listOf(motion.principles).length || !listOf(motion.principles).every(isText)) fail(file, 'needs principles as non-empty strings');
    const budget = unique(file, listOf(motion.budget), 'budget tier');
    for (const id of budget) if (!MOTION_FREQUENCIES.includes(id)) fail(file, `budget tier "${id}" is not one of ${MOTION_FREQUENCIES.join(', ')}`);
    const purposes = unique(file, listOf(motion.purposes), 'purpose');
    for (const id of purposes) if (!MOTION_PURPOSES.includes(id)) fail(file, `purpose "${id}" is not one of ${MOTION_PURPOSES.join(', ')}`);
    const groups = unique(file, listOf(motion.groups), 'group');
    if (!listOf(motion.patterns).length) fail(file, 'needs at least one pattern');
    unique(file, listOf(motion.patterns), 'pattern');
    const recipeClasses = motionCss === undefined ? null : styledClasses(motionCss);
    for (const pattern of listOf(motion.patterns)) {
      const at = `pattern "${pattern.id}"`;
      for (const field of MOTION_TEXT_FIELDS) if (!isText(pattern[field])) fail(file, `${at} needs "${field}"`);
      if (!groups.has(pattern.group)) fail(file, `${at} group "${pattern.group}" is not one of its groups`);
      if (!budget.has(pattern.frequency)) fail(file, `${at} frequency "${pattern.frequency}" is not a budget tier`);
      if (!purposes.has(pattern.purpose)) fail(file, `${at} purpose "${pattern.purpose}" is not one of its purposes`);
      if (!listOf(pattern.appliesTo).length) fail(file, `${at} needs appliesTo`);
      for (const id of listOf(pattern.appliesTo)) if (!knownComponent(id)) fail(file, `${at} applies to "${id}", which no components/specs/*.json defines`);
      if (pattern.controller !== undefined && !knownController(pattern.controller)) fail(file, `${at} names controller "${pattern.controller}", which controllers.json does not define`);
      if (pattern.duration !== 'none' && !durations.has(pattern.duration)) fail(file, `${at} duration "${pattern.duration}" is not a primitive.motion key (--${PREFIX}-motion-*) or "none"`);
      if (pattern.easing !== 'none' && !easings.has(pattern.easing)) fail(file, `${at} easing "${pattern.easing}" is not a primitive.easing key (--${PREFIX}-easing-*) or "none"`);
      if (!listOf(pattern.properties).length) fail(file, `${at} needs properties`);
      for (const property of listOf(pattern.properties)) {
        if (LAYOUT_PROPERTY.test(property)) fail(file, `${at} animates layout property "${property}"; layout never moves`);
        else if (!MOTION_PROPERTIES.includes(property)) fail(file, `${at} animates "${property}"; animate only ${MOTION_PROPERTIES.join(', ')}`);
      }
      // Frequency sets the budget: the constant tier is a press response at most, and delight is kept for rare moments.
      if (pattern.frequency === 'constant') {
        if (!CONSTANT_DURATIONS.includes(pattern.duration)) fail(file, `${at} is constant, so its duration must be ${CONSTANT_DURATIONS.map((value) => `"${value}"`).join(' or ')}`);
        for (const property of listOf(pattern.properties)) {
          if (!CONSTANT_PROPERTIES.includes(property)) fail(file, `${at} is constant, so it may animate only ${CONSTANT_PROPERTIES.join(', ')} (found ${property})`);
        }
      }
      if (pattern.purpose === 'delight' && pattern.frequency !== 'rare') fail(file, `${at} is delight, so its frequency must be "rare"`);
      if (recipeClasses && isText(pattern.className) && !recipeClasses.has(pattern.className)) fail(file, `${at} className .${pattern.className} is not styled in ${MOTION_STYLESHEET}`);
    }
    for (const rule of listOf(motion.never)) if (!isText(rule.what) || !isText(rule.why)) fail(file, 'every "never" rule needs what and why');
    // The recipes animate transform and opacity, plus only what a pattern lists; never layout, never `all`.
    if (motionCss !== undefined) {
      const allowed = new Set([...ALWAYS_ANIMATABLE, ...listOf(motion.patterns).flatMap((pattern) => listOf(pattern.properties)).filter((property) => MOTION_PROPERTIES.includes(property))]);
      const reported = new Set();
      for (const [property, where] of animatedProperties(motionCss)) {
        const key = `${property}|${where}`;
        if (allowed.has(property) || reported.has(key)) continue;
        reported.add(key);
        if (LAYOUT_PROPERTY.test(property)) fail(MOTION_STYLESHEET, `${where} animates layout property "${property}"; animate transform or opacity instead`);
        else fail(MOTION_STYLESHEET, `${where} animates "${property}", which no ${REFERENCE_FILES.motion} pattern lists (allowed: ${[...allowed].join(', ')})`);
      }
    }
  }

  // ----- page structures -----
  if (pages) {
    const file = REFERENCE_FILES.pages;
    if (!isText(pages.$description)) fail(file, 'needs a $description');
    if (!listOf(pages.commonality).length) fail(file, 'needs the commonality every page shares');
    const regions = unique(file, listOf(pages.anatomy), 'anatomy region');
    const required = listOf(pages.anatomy).filter((region) => region.required === true).map((region) => region.id);
    for (const region of listOf(pages.anatomy)) {
      const at = `anatomy region "${region.id}"`;
      for (const field of ['name', 'className', 'purpose']) if (!isText(region[field])) fail(file, `${at} needs "${field}"`);
      if (typeof region.required !== 'boolean') fail(file, `${at} needs required: true or false`);
      if (isText(region.className) && !styled.has(region.className)) fail(file, `${at} className .${region.className} is not styled in the component stylesheets (${CORE_STYLESHEET}, preview/domain/*.css)`);
    }
    const layouts = unique(file, listOf(pages.layouts), 'layout');
    for (const layout of listOf(pages.layouts)) for (const field of ['name', 'description', 'useWhen']) if (!isText(layout[field])) fail(file, `layout "${layout.id}" needs "${field}"`);
    if (!listOf(pages.archetypes).length) fail(file, 'needs archetypes');
    unique(file, listOf(pages.archetypes), 'archetype');
    const blueprints = blueprintNames(sources);
    const checkStructure = (at, structure) => {
      if (!layouts.has(structure.layout)) fail(file, `${at} layout "${structure.layout}" is not a declared layout`);
      if (!PAGE_DENSITIES.includes(structure.density)) fail(file, `${at} density must be one of ${PAGE_DENSITIES.join(', ')}`);
      if (structure.knob !== undefined && !PAGE_KNOBS.includes(structure.knob)) fail(file, `${at} knob must be one of ${PAGE_KNOBS.join(', ')}`);
      const used = new Set(listOf(structure.regions).map((region) => region.region));
      for (const region of listOf(structure.regions)) {
        if (!regions.has(region.region)) fail(file, `${at} uses unknown anatomy region "${region.region}"`);
        for (const id of listOf(region.components)) if (!knownComponent(id)) fail(file, `${at} region "${region.region}" uses component "${id}", which no components/specs/*.json defines`);
      }
      for (const id of required) if (!used.has(id)) fail(file, `${at} skips the required "${id}" region every page shares`);
      for (const id of listOf(structure.controllers)) if (!knownController(id)) fail(file, `${at} names controller "${id}", which controllers.json does not define`);
      if (blueprints.size) for (const name of listOf(structure.blueprints)) if (!blueprints.has(name)) fail(file, `${at} names blueprint "${name}", which is not a heading in patterns/*-blueprints.md`);
    };
    for (const archetype of listOf(pages.archetypes)) {
      const at = `archetype "${archetype.id}"`;
      for (const field of ['name', 'purpose', 'primaryAction']) if (!isText(archetype[field])) fail(file, `${at} needs "${field}"`);
      if (!listOf(archetype.actors).length) fail(file, `${at} needs actors`);
      checkStructure(at, archetype);
      unique(file, listOf(archetype.variants), `${at} variant`);
      for (const variant of listOf(archetype.variants)) {
        const vat = `${at} variant "${variant.id}"`;
        for (const field of ['name', 'useWhen']) if (!isText(variant[field])) fail(file, `${vat} needs "${field}"`);
        if (!listOf(variant.changes).length) fail(file, `${vat} needs the changes it makes to the archetype`);
        for (const id of listOf(variant.omitRegions)) {
          if (!regions.has(id)) fail(file, `${vat} omits unknown anatomy region "${id}"`);
          else if (required.includes(id)) fail(file, `${vat} omits the required "${id}" region; only optional regions may be omitted`);
        }
        const overrides = new Map(listOf(variant.regions).map((region) => [region.region, region]));
        const omitted = new Set(listOf(variant.omitRegions));
        const resolved = { ...archetype, ...variant };
        resolved.regions = [
          ...listOf(archetype.regions).filter((region) => !omitted.has(region.region)).map((region) => overrides.get(region.region) ?? region),
          ...listOf(variant.regions).filter((region) => !listOf(archetype.regions).some((base) => base.region === region.region)),
        ];
        checkStructure(vat, resolved);
      }
    }
    unique(file, listOf(pages.conventions), 'convention');
    for (const convention of listOf(pages.conventions)) {
      for (const field of ['concern', 'rule', 'source']) if (!isText(convention[field])) fail(file, `convention "${convention.id}" needs "${field}"`);
    }
  }
  return failures;
}

// ---------- validation ----------

export function validateDesignSystem({ tokens: coreTokens, themesCss: coreCss, sources, codeFiles = new Map(), artifacts, worlds = [], references = {}, loadErrors = [] }) {
  const failures = [...loadErrors];
  const fail = (message) => failures.push(message);

  for (const artifact of REQUIRED_ARTIFACTS) if (!artifacts.has(artifact)) fail(`Missing required artifact: ${artifact}`);

  // Worlds join the theme set, so every theme gate (roles, parity, contrast, overrides) applies to them unchanged.
  const readyWorlds = worlds.filter((world) => world.json);
  for (const world of readyWorlds) if (world.css === null) fail(`${world.theme}: tokens/worlds/${world.slug}.css is missing`);
  const loadedWorlds = readyWorlds.filter((world) => world.css !== null);
  const liveFiles = [...sources, ...codeFiles];
  failures.push(...registryFailures(worlds, sources));
  failures.push(...fontFailures(sources, artifacts, coreCss, loadedWorlds));
  failures.push(...archivedWorldFailures(artifacts, liveFiles));
  failures.push(...classCoverageFailures(sources));
  failures.push(...stylesheetImportFailures(sources));
  failures.push(...glyphIconFailures(sources));
  failures.push(...brandFailures(liveFiles));
  failures.push(...contrastContractFailures(coreTokens));
  failures.push(...referenceFailures(references, { tokens: coreTokens, sources, artifacts }));
  const coreThemes = coreTokens.meta?.themes ?? [];
  for (const theme of CORE_THEMES) if (!coreThemes.includes(theme)) fail(`tokens.json meta.themes must include ${theme}`);
  for (const theme of coreThemes) if (!CORE_THEMES.includes(theme)) fail(`tokens.json meta.themes lists ${theme}; the brief defines only ${CORE_THEMES.join(' and ')}`);
  // Themes are palettes only: every size change lives in a knob or the compact density mode.
  for (const theme of coreThemes) {
    for (const key of Object.keys(coreTokens.themes?.[theme]?.overrides ?? {})) fail(`${theme}: overrides --${PREFIX}-${key}; core themes are palettes only (sizes live in the knobs)`);
  }
  const tokens = {
    ...coreTokens,
    meta: { ...coreTokens.meta, themes: [...coreThemes, ...loadedWorlds.map((world) => world.theme)] },
    themes: { ...coreTokens.themes, ...Object.fromEntries(loadedWorlds.map((world) => [world.theme, world.json])) },
  };
  const themesCss = [coreCss, ...loadedWorlds.map((world) => world.css)].join('\n');

  // Typed and described tokens.
  for (const [group, entries] of typedTokenGroups(tokens)) {
    for (const [key, token] of entriesOf(entries)) {
      if (!token?.$type) fail(`${group}.${key} is missing $type`);
      if (!token?.$description) fail(`${group}.${key} is missing $description`);
      if (token?.$value === undefined) fail(`${group}.${key} is missing $value`);
    }
  }

  // The brief's 55 roles, no more and no fewer.
  const roles = Object.keys(tokens.semantic?.color ?? {});
  for (const role of ROLES) if (!roles.includes(role)) fail(`semantic.color is missing the brief's role ${role}`);
  for (const role of roles) if (!ROLES.includes(role)) fail(`semantic.color.${role} is not one of the brief's ${ROLES.length} roles`);
  for (const role of roles) {
    if (role.endsWith('-foreground') && !roles.includes(role.replace(/-foreground$/, ''))) fail(`semantic.color.${role} has no matching surface role`);
  }
  for (const surface of roles.filter((role) => role.startsWith('surface-') && !role.endsWith('-foreground'))) {
    if (!roles.includes(`${surface}-foreground`)) fail(`semantic.color.${surface} is missing its foreground pair`);
  }

  for (const world of loadedWorlds) {
    if (coreThemes.includes(world.theme)) fail(`${world.theme}: a world cannot reuse a core theme name`);
    failures.push(...worldFailures(world, roles));
  }
  for (const field of ['order', 'label']) {
    const seen = new Map();
    for (const world of loadedWorlds) {
      const value = world.json[field];
      if (seen.has(value)) fail(`${world.theme}: ${field} ${JSON.stringify(value)} is already used by ${seen.get(value)}`);
      else seen.set(value, world.theme);
    }
  }

  const blocks = parseCssBlocks(themesCss);
  const baseBlock = findBlock(blocks, (block) => !block.media && block.selectors.length === 1 && block.selectors[0] === ':root');
  if (!baseBlock) fail('themes.css is missing the theme-independent :root block');
  const baseDecls = baseBlock?.decls ?? new Map();

  for (const [cssVar, expected, path] of exportedBaseTokens(tokens)) {
    const actual = baseDecls.get(cssVar);
    if (actual === undefined) fail(`:root is missing ${cssVar} (${path})`);
    else if (cssValue(actual) !== cssValue(expected)) fail(`:root ${cssVar} is "${actual}" but tokens.json ${path} is "${expected}"`);
  }

  const pairGroups = contrastPairs(tokens);
  const themes = tokens.meta?.themes ?? [];
  for (const theme of themes) {
    const definition = tokens.themes?.[theme];
    if (!definition) {
      fail(`tokens.json is missing theme ${theme}`);
      continue;
    }
    const block = findBlock(blocks, (candidate) => !candidate.media && candidate.selectors.includes(themeSelector(theme)));
    if (!block) {
      fail(`themes.css is missing a block for ${themeSelector(theme)}`);
      continue;
    }
    if (theme === CORE_THEMES[0] && !block.selectors.includes(':root')) fail(`${theme}: the default theme block must also match :root`);
    const world = loadedWorlds.find((candidate) => candidate.theme === theme);
    const sources = world ? { json: `tokens/worlds/${world.slug}.json`, css: `tokens/worlds/${world.slug}.css` } : { json: 'tokens.json', css: 'themes.css' };
    failures.push(...colourFailures(theme, definition, block, roles, pairGroups, sources));

    for (const [key, token] of Object.entries(definition.overrides ?? {})) {
      const cssVar = `--${PREFIX}-${key}`;
      if (!baseDecls.has(cssVar)) fail(`${theme}: override ${cssVar} does not exist in :root`);
      const actual = block.decls.get(cssVar);
      if (actual === undefined) fail(`${theme}: themes.css block is missing override ${cssVar}`);
      else if (cssValue(actual) !== cssValue(token.$value)) fail(`${theme}: themes.css ${cssVar} is ${actual} but tokens.json has ${token.$value}`);
    }
  }

  // Each world palette is a complete colour set: same parity and contrast gates as the theme it recolours.
  for (const world of loadedWorlds) {
    for (const palette of Array.isArray(world.json.palettes) ? world.json.palettes : []) {
      const selector = paletteSelector(world.theme, palette.id);
      const block = findBlock(blocks, (candidate) => !candidate.media && candidate.selectors.length === 1 && candidate.selectors[0] === selector);
      if (!block) {
        fail(`${world.theme} palette "${palette.id}": tokens/worlds/${world.slug}.css has no ${selector} block`);
        continue;
      }
      const sources = { json: `tokens/worlds/${world.slug}.json palettes`, css: `tokens/worlds/${world.slug}.css` };
      failures.push(...colourFailures(`${world.theme} palette "${palette.id}"`, palette, block, roles, pairGroups, sources));
    }
  }

  // An overrides map (knob or density mode) and its themes.css block agree both ways, and every key exists in :root.
  const overrideParity = (label, overrides, block) => {
    for (const [key, token] of entriesOf(overrides)) {
      const cssVar = `--${PREFIX}-${key}`;
      if (!baseDecls.has(cssVar)) fail(`${label}: override ${cssVar} does not exist in :root`);
      const actual = block.decls.get(cssVar);
      if (actual === undefined) fail(`${label}: themes.css is missing ${cssVar}`);
      else if (cssValue(actual) !== cssValue(token.$value)) fail(`${label}: themes.css ${cssVar} is ${actual} but tokens.json has ${token.$value}`);
    }
    for (const property of block.decls.keys()) {
      if (property.startsWith(`--${PREFIX}-`) && !(property.slice(PREFIX.length + 3) in (overrides ?? {}))) fail(`${label}: themes.css sets ${property} but tokens.json does not override it`);
    }
  };

  // The Junior and Stand size knobs: each overrides the brief's list, larger than the base, at the floors, in a
  // :root[data-knob] block (which outranks a world's theme block) that matches tokens.json.
  for (const [knob] of entriesOf(tokens.knobs)) {
    if (!(knob in KNOBS)) fail(`tokens.json knobs.${knob} is not a knob the brief defines (${Object.keys(KNOBS).join(', ')})`);
  }
  for (const [knob, required] of Object.entries(KNOBS)) {
    const label = `knob ${knob}`;
    const definition = tokens.knobs?.[knob];
    if (!definition) {
      fail(`tokens.json knobs must include "${knob}"`);
      continue;
    }
    const selector = knobSelector(knob);
    const rootSelector = `:root${selector}`;
    if (definition.selector !== selector) fail(`${label}: tokens.json selector must be ${selector}`);
    if (definition.rootSelector !== rootSelector) fail(`${label}: tokens.json rootSelector must be ${rootSelector}`);
    const overrides = definition.overrides ?? {};
    const block = findBlock(blocks, (candidate) => !candidate.media && candidate.selectors.includes(rootSelector));
    if (!block) fail(`themes.css is missing the ${label} block (${rootSelector}), which outranks a world's theme block`);
    else {
      if (!block.selectors.includes(selector)) fail(`${label}: themes.css block must also match ${selector}`);
      overrideParity(label, overrides, block);
    }
    for (const key of required) {
      const value = overrides[key]?.$value;
      if (value === undefined) {
        fail(`${label}: tokens.json must override --${PREFIX}-${key}`);
        continue;
      }
      const base = baseDecls.get(`--${PREFIX}-${key}`);
      if (base !== undefined && !(toPx(value) > toPx(base))) fail(`${label}: --${PREFIX}-${key} (${value}) must be larger than the base (${base})`);
    }
    for (const [key, floor] of Object.entries(KNOB_FLOORS[knob] ?? {})) {
      const value = overrides[key]?.$value;
      if (value !== undefined && !(toPx(value) >= floor)) fail(`${label}: --${PREFIX}-${key} (${value}) is below the ${knob} floor of ${floor} CSS px`);
    }
    for (const [key, factor] of Object.entries(KNOB_MULTIPLES[knob] ?? {})) {
      const value = overrides[key]?.$value;
      const base = baseDecls.get(`--${PREFIX}-${key}`);
      if (value !== undefined && base !== undefined && !(toPx(value) >= factor * toPx(base))) fail(`${label}: --${PREFIX}-${key} (${value}) must be at least ${factor} × the base (${base})`);
    }
  }

  // Density modes: compact only (teacher pages).
  for (const mode of DENSITY_MODES) if (!tokens.densityModes?.[mode]) fail(`tokens.json densityModes must include "${mode}"`);
  for (const [mode, definition] of entriesOf(tokens.densityModes)) {
    if (!DENSITY_MODES.includes(mode)) fail(`tokens.json densityModes.${mode} is not a density the brief defines (${DENSITY_MODES.join(', ')})`);
    const block = findBlock(blocks, (candidate) => !candidate.media && candidate.selectors.includes(definition.selector));
    if (!block) {
      fail(`themes.css is missing density mode ${mode} (${definition.selector})`);
      continue;
    }
    overrideParity(`density ${mode}`, definition.overrides, block);
  }

  // Target-size floor in every scope that sets it (base, knobs, compact, and any world block).
  const targetVar = `--${PREFIX}-button-min-target`;
  const targets = [[':root', baseDecls.get(targetVar)]];
  for (const block of blocks) if (block !== baseBlock && block.decls.has(targetVar)) targets.push([block.selectors.join(', '), block.decls.get(targetVar)]);
  for (const [scope, value] of targets) {
    if (value !== undefined && !(toPx(value) >= TARGET_FLOOR_PX)) fail(`${scope}: ${targetVar} ${value} is below the ${TARGET_FLOOR_PX}px target floor`);
  }

  // Control sizes scale the target, so the smallest target in any scope (compact) sets their floor.
  const smallestTarget = Math.min(...targets.map(([, value]) => toPx(value)).filter((px) => !Number.isNaN(px)));
  const controlSizes = new Map(entriesOf(tokens.component).filter(([key]) => key.startsWith('control-size-')).map(([key, token]) => [key, token.$value]));
  for (const [scope, group] of [['density', tokens.densityModes], ['knob', tokens.knobs]]) {
    for (const [name, definition] of entriesOf(group)) {
      for (const [key, token] of entriesOf(definition.overrides)) if (key.startsWith('control-size-')) controlSizes.set(`${key} (${scope} ${name})`, token.$value);
    }
  }
  for (const [key, value] of controlSizes) {
    const factor = new RegExp(`^calc\\(var\\(${targetVar}\\)\\s*\\*\\s*(\\d*\\.?\\d+)\\)$`).exec(String(value).trim())?.[1];
    const px = factor !== undefined ? Number(factor) * smallestTarget : toPx(value);
    if (Number.isNaN(px)) fail(`component.${key} must be a length or calc(var(${targetVar}) * <factor>)`);
    else if (px < TARGET_FLOOR_PX) fail(`component.${key} is ${Math.round(px * 10) / 10}px at the smallest target (${smallestTarget}px); it must stay at or above the ${TARGET_FLOOR_PX}px target floor`);
  }

  // Reduced motion collapses every motion duration.
  const reducedMotion = findBlock(blocks, (block) => block.media?.includes('prefers-reduced-motion: reduce') && block.selectors.includes(':root'));
  for (const [key] of entriesOf(tokens.primitive?.motion)) {
    const value = reducedMotion?.decls.get(`--${PREFIX}-motion-${key}`);
    if (value === undefined) fail(`Reduced-motion block does not collapse --${PREFIX}-motion-${key}`);
    else if (!/^(?:0|0?\.\d+|1)m?s$/.test(value)) fail(`Reduced-motion block sets --${PREFIX}-motion-${key} to ${value}; collapse it to 1ms or less`);
  }

  // Component, density, layer, and elevation tokens must be consumed by the preview, not re-hard-coded. Checked once
  // the preview exists (its absence is reported as missing artifacts).
  const consumers = [...sources].filter(([path]) => !path.startsWith('tokens/') && !path.endsWith('.md'));
  if (consumers.length) {
    const consumerText = consumers.map(([, text]) => text).join('\n');
    const consumed = [
      ...entriesOf(tokens.component).map(([key]) => `--${PREFIX}-${key}`),
      ...entriesOf(tokens.density).map(([key]) => `--${PREFIX}-density-${key}`),
      ...entriesOf(tokens.layer).map(([key]) => `--${PREFIX}-layer-${key}`),
    ];
    for (const cssVar of consumed) {
      if (!new RegExp(`${cssVar}(?![\\w-])`).test(consumerText)) fail(`${cssVar} is exported but not consumed by the preview`);
    }
    for (const [key] of entriesOf(tokens.elevation)) {
      if (!new RegExp(`(--${PREFIX}-elevation-${key}|shadow-${key})(?![\\w-])`).test(consumerText)) fail(`--${PREFIX}-elevation-${key} is exported but not consumed by the preview`);
    }
  }

  // Raw visual values: allowed only in tokens/. Style bans apply to every stylesheet; copy guards to the preview.
  const breakpoints = new Set(entriesOf(tokens.breakpoint).map(([, token]) => token.$value));
  for (const [path, text] of sources) {
    if (path.endsWith('.css')) failures.push(...styleBanFailures(path, text));
    if (path.startsWith('app/') || path.startsWith('preview/')) failures.push(...copyFailures(path, text));
    if (path.startsWith('tokens/')) continue;
    failures.push(...rawValueFailures(path, text, breakpoints));
  }

  failures.push(...previewSectionFailures(sources));

  return failures;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pkg = loadPackage(root);
  const failures = validateDesignSystem(pkg);
  if (failures.length) {
    console.error('Music Notes design-system validation failed:');
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }
  const pairCount = contrastPairs(pkg.tokens).reduce((sum, group) => sum + group.pairs.length, 0);
  const paletteCount = pkg.worlds.reduce((sum, world) => sum + (Array.isArray(world.json?.palettes) ? world.json.palettes.length : 0), 0);
  const { specs, controllers, motion, pages } = pkg.references;
  const specCount = [...specs.values()].reduce((sum, json) => sum + (Array.isArray(json.components) ? json.components.length : 0), 0);
  console.log('Music Notes design-system validation passed.');
  console.log(
    `Checked ${REQUIRED_ARTIFACTS.length} artifacts, ${pkg.tokens.meta.themes.length} core themes + ${pkg.worlds.length} seeded worlds with ${paletteCount} extra colour options, ` +
      `${Object.keys(pkg.tokens.semantic.color).length} semantic roles, ${pairCount} contrast pairs per colour set, ${Object.keys(KNOBS).length} size knobs, and ${pkg.sources.size} source files for raw values.`,
  );
  console.log(
    `References: ${specCount} component specs in ${specs.size} families, ${controllers?.controllers?.length ?? 0} controllers, ` +
      `${motion?.patterns?.length ?? 0} motion patterns, ${pages?.archetypes?.length ?? 0} page archetypes.`,
  );
}
