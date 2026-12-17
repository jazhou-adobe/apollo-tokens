import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  CLASS_INDEX_DOC,
  CORE_STYLESHEET,
  DOMAIN_STYLESHEETS,
  MOTION_STYLESHEET,
  PREVIEW_STYLESHEET,
  REQUIRED_ARTIFACTS,
  REQUIRED_PREVIEW_SECTIONS,
  SPEC_FAMILIES,
  loadPackage,
  validateDesignSystem,
} from './validate-design-system.mjs';

const [MUSIC_STYLESHEET, PROGRESS_STYLESHEET] = DOMAIN_STYLESHEETS;

const root = fileURLToPath(new URL('..', import.meta.url));
const shipped = loadPackage(root);

const fontVariables = (css) => [...new Set([...css.matchAll(/var\(\s*(--font-[\w-]+)/g)].map(([, name]) => name))];

// The shipped token layer (tokens/, archived world previews, and any world in tokens/worlds/) with a minimal fixture app,
// preview, and docs around it, so the tests never depend on docs or app files other work has not written yet. The fixture
// registers every shipped world and loads every face the tokens and worlds use.
function freshPackage() {
  const keep = (path) => path.startsWith('tokens/') || path.startsWith('archive/');
  const sources = new Map([...shipped.sources].filter(([path]) => keep(path)));
  const codeFiles = new Map([...shipped.codeFiles].filter(([path]) => keep(path)));
  const worlds = shipped.worlds.map((world) => ({ ...world, json: structuredClone(world.json) }));
  const tokens = structuredClone(shipped.tokens);

  const faces = fontVariables([shipped.themesCss, ...worlds.map((world) => world.css ?? '')].join('\n')).filter((name) => name !== '--font-bravura');
  sources.set(
    'app/fonts.ts',
    [
      "import { Face } from 'next/font/google';",
      "import localFont from 'next/font/local';",
      "const bravura = localFont({ src: './fonts/Bravura.woff2', display: 'swap', variable: '--font-bravura' });",
      ...faces.map((name, index) => `const face${index} = Face({ subsets: ['latin'], display: 'swap', variable: '${name}' });`),
      `export const fontVariables = [bravura, ${faces.map((_, index) => `face${index}`).join(', ')}].map((font) => font.variable).join(' ');`,
      '',
    ].join('\n'),
  );
  sources.set(
    'app/globals.css',
    [
      "@import '../tokens/themes.css';",
      "@import '../tokens/tailwind-theme.css';",
      ...[CORE_STYLESHEET, ...DOMAIN_STYLESHEETS, PREVIEW_STYLESHEET].map((path) => `@import '../${path}' layer(components);`),
      ...worlds.map((world) => `@import '../tokens/worlds/${world.slug}.css';`),
      '',
    ].join('\n'),
  );
  sources.set(
    'preview/themes.ts',
    [
      ...worlds.map((world, index) => `import world${index} from '../tokens/worlds/${world.slug}.json';`),
      'const WORLD_FILES: [string, unknown][] = [',
      ...worlds.map((world, index) => `  ['${world.slug}', world${index}],`),
      '];',
      'export const WORLDS = WORLD_FILES;',
      '',
    ].join('\n'),
  );
  sources.set('preview/fixtures.ts', `export const SECTIONS = [\n${REQUIRED_PREVIEW_SECTIONS.map((label) => `  { label: '${label}' },`).join('\n')}\n];\n`);
  const consumed = [
    ...Object.keys(tokens.component).map((key) => `--mn-${key}`),
    ...Object.keys(tokens.density).map((key) => `--mn-density-${key}`),
    ...Object.keys(tokens.layer).map((key) => `--mn-layer-${key}`),
    ...Object.keys(tokens.elevation).map((key) => `--mn-elevation-${key}`),
  ];
  sources.set('preview/token-consumers.ts', `export const CONSUMED = [\n${consumed.map((name) => `  'var(${name})',`).join('\n')}\n];\n`);
  sources.set(CORE_STYLESHEET, '.mn-card { padding: var(--mn-density-inset); box-shadow: var(--mn-elevation-raised); }\n');
  sources.set(MUSIC_STYLESHEET, '.mn-keypad__key { min-block-size: var(--mn-keypad-key-size); }\n');
  sources.set(PROGRESS_STYLESHEET, '.mn-try-progress { block-size: var(--mn-progress-track-height); }\n');
  // Preview chrome: outside class coverage, so .mn-preview-shell needs no doc.
  sources.set(PREVIEW_STYLESHEET, '.mn-preview-shell { padding: var(--mn-space-4); }\n');
  sources.set('components/containers-and-primitives.md', 'The card is `mn-card`.\n');
  sources.set('components/progress-widgets.md', 'Try progress is `mn-try-progress`.\n');
  sources.set(CLASS_INDEX_DOC, '# Screen generation rules\n\n## Class index\n\n- `.mn-keypad__key`: one answer key.\n\n## Recipes\n\nCompose screens from the index.\n');

  const artifacts = new Set([...REQUIRED_ARTIFACTS, ...[...shipped.artifacts].filter(keep), 'app/fonts/Bravura.woff2']);
  return { tokens, themesCss: shipped.themesCss, sources, codeFiles, artifacts, worlds, loadErrors: [...shipped.loadErrors] };
}

const DEFAULT_PALETTES = [{ id: 'alt-a' }, { id: 'alt-b' }, { id: 'original' }];

// A fixture world built from the core Light palette, so world tests never depend on a shipped world's design. It is
// registered in preview/themes.ts WORLD_FILES and app/globals.css unless `register` is false.
// Each palette starts from the same colours; `color` replaces roles and `extra` adds raw declarations to its block.
function withFixtureWorld(pkg, { color = {}, overrides = {}, css = '', palettes = DEFAULT_PALETTES, register = true } = {}) {
  const theme = 'music-notes-fixture';
  const light = pkg.tokens.themes['music-notes-light'].color;
  const colourSet = (changes) => {
    const set = structuredClone(light);
    for (const [role, value] of Object.entries(changes)) set[role] = { $type: 'color', $value: value };
    return set;
  };
  const roleLines = (set) => Object.entries(set).map(([role, token]) => `  --mn-${role}: ${token.$value};`);
  const roles = colourSet(color);
  const declarations = [...roleLines(roles), ...Object.entries(overrides).map(([key, token]) => `  --mn-${key}: ${token.$value};`)];
  const paletteJson = palettes.map(({ id, color: changes = {} }) => ({ id, label: id, colorScheme: 'light', color: colourSet(changes) }));
  const paletteCss = palettes.map(
    ({ id, extra = [] }, index) => `html[data-theme="${theme}"][data-palette="${id}"] {\n  color-scheme: light;\n${[...roleLines(paletteJson[index].color), ...extra].join('\n')}\n}\n`,
  );
  pkg.worlds.push({
    slug: 'fixture',
    theme,
    json: { label: 'Fixture', order: 999, $description: 'Test world.', signature: 'None.', colorScheme: 'light', color: roles, overrides, palette: { label: 'Default' }, palettes: paletteJson },
    css: `html[data-theme="${theme}"] {\n  color-scheme: light;\n${declarations.join('\n')}\n}\n${paletteCss.join('')}${css}`,
  });
  if (register) {
    pkg.sources.set('preview/themes.ts', pkg.sources.get('preview/themes.ts').replace(/WORLD_FILES([^=]*)=\s*\[/, "WORLD_FILES$1= [\n  ['fixture', fixture],"));
    pkg.sources.set('app/globals.css', `${pkg.sources.get('app/globals.css')}@import '../tokens/worlds/fixture.css';\n`);
  }
  return pkg;
}

function blockEdit(css, opening, edit) {
  const start = css.indexOf(opening);
  assert.notEqual(start, -1, `fixture needs a block opening with ${opening}`);
  const end = css.indexOf('}', start);
  return css.slice(0, start) + edit(css.slice(start, end)) + css.slice(end);
}

const themeBlockEdit = (css, theme, edit) => blockEdit(css, `html[data-theme="${theme}"] {`, edit);
const knobBlockEdit = (css, knob, edit) => blockEdit(css, `:root[data-knob="${knob}"]`, edit);
const setVar = (name, value) => (block) => block.replace(new RegExp(`--mn-${name}: [^;]+;`), `--mn-${name}: ${value};`);

function setThemeColour(pkg, theme, role, value) {
  pkg.tokens.themes[theme].color[role].$value = value;
  pkg.themesCss = themeBlockEdit(pkg.themesCss, theme, setVar(role, value));
}

function setKnob(pkg, knob, key, value) {
  pkg.tokens.knobs[knob].overrides[key].$value = value;
  pkg.themesCss = knobBlockEdit(pkg.themesCss, knob, setVar(key, value));
}

function failuresMatching(pkg, pattern) {
  return validateDesignSystem(pkg).filter((failure) => pattern.test(failure));
}

const all = (pkg) => validateDesignSystem(pkg).join('\n');

test('the shipped token layer passes validation inside the fixture package', () => {
  assert.deepEqual(validateDesignSystem(freshPackage()), []);
});

test('the package passes with a well-formed fixture world, so worlds can be dropped in later', () => {
  assert.deepEqual(validateDesignSystem(withFixtureWorld(freshPackage())), []);
});

test('a world file dropped into tokens/worlds/ is loaded as music-notes-<slug>; .gitkeep alone loads nothing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'music-notes-worlds-'));
  try {
    mkdirSync(join(dir, 'tokens', 'worlds'), { recursive: true });
    writeFileSync(join(dir, 'tokens', 'tokens.json'), readFileSync(join(root, 'tokens', 'tokens.json')));
    writeFileSync(join(dir, 'tokens', 'themes.css'), readFileSync(join(root, 'tokens', 'themes.css')));
    writeFileSync(join(dir, 'tokens', 'worlds', '.gitkeep'), '');
    const empty = loadPackage(dir);
    assert.deepEqual(empty.worlds, []);
    assert.deepEqual(empty.loadErrors, []);
    writeFileSync(join(dir, 'tokens', 'worlds', 'pop-up-score.json'), '{"label":"Pop-up Score"}');
    writeFileSync(join(dir, 'tokens', 'worlds', 'pop-up-score.css'), '');
    writeFileSync(join(dir, 'tokens', 'worlds', 'orphan.css'), '');
    const pkg = loadPackage(dir);
    assert.deepEqual(pkg.worlds.map((world) => world.theme), ['music-notes-pop-up-score']);
    assert.ok(pkg.loadErrors.some((error) => /orphan\.css has no matching \.json/.test(error)), pkg.loadErrors.join('\n'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a missing required artifact fails', () => {
  const pkg = freshPackage();
  pkg.artifacts.delete('components/notation-widgets.md');
  assert.equal(failuresMatching(pkg, /Missing required artifact: components\/notation-widgets\.md/).length, 1, all(pkg));
});

// ---------- roles and contrast ----------

test('a text pair below 4.5:1 fails in the theme that ships it', () => {
  const pkg = freshPackage();
  setThemeColour(pkg, 'music-notes-light', 'cursor', '#3cbfe8');
  const failures = failuresMatching(pkg, /music-notes-light: text cursor-foreground on cursor/);
  assert.equal(failures.length, 1, all(pkg));
  assert.match(failures[0], /needs 4\.5:1/);
});

test('notation below 7:1 fails even when it clears the 4.5:1 text gate', () => {
  const pkg = freshPackage();
  // Mid grey highlighter: about 5.4:1 under the notation ink, enough for text but not for notation.
  setThemeColour(pkg, 'music-notes-light', 'highlight', '#8a8a8a');
  const failures = failuresMatching(pkg, /music-notes-light: notation score-foreground on highlight/);
  assert.equal(failures.length, 1, all(pkg));
  assert.match(failures[0], /is 5\.\d\d:1; needs 7:1/);
  assert.equal(failuresMatching(pkg, /music-notes-light: text highlight-foreground on highlight/).length, 0, all(pkg));
});

test('tokens.json must list every contrast pair the brief names at the brief minimums', () => {
  const pkg = freshPackage();
  pkg.tokens.contrast.notation.pairs = pkg.tokens.contrast.notation.pairs.filter(([, plane]) => plane !== 'highlight');
  pkg.tokens.contrast.notation.minimum = 4.5;
  assert.ok(failuresMatching(pkg, /contrast\.notation must list score-foreground against highlight/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /contrast\.notation\.minimum is 4\.5; the brief requires 7/).length > 0, all(pkg));
});

test('a border below 3:1 against a surface fails', () => {
  const pkg = freshPackage();
  setThemeColour(pkg, 'music-notes-light', 'border', '#d0ccc4');
  assert.ok(failuresMatching(pkg, /music-notes-light: non-text border against surface-card.*3:1/).length > 0, all(pkg));
});

test('a focus ring below 3:1 against the reading plate fails', () => {
  const pkg = freshPackage();
  setThemeColour(pkg, 'music-notes-dark', 'ring', '#2a2d33');
  assert.ok(failuresMatching(pkg, /music-notes-dark: non-text ring against score/).length > 0, all(pkg));
});

test('a state ink that cannot hold 3:1 as a boundary on the reading plate fails', () => {
  const pkg = freshPackage();
  setThemeColour(pkg, 'music-notes-light', 'listening', '#f0a8dc');
  setThemeColour(pkg, 'music-notes-light', 'listening-foreground', '#16161a');
  assert.ok(failuresMatching(pkg, /music-notes-light: non-text listening against score/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /music-notes-light: non-text listening against surface-card/).length > 0, all(pkg));
});

test('a chart series below 3:1 against the card fails', () => {
  const pkg = freshPackage();
  setThemeColour(pkg, 'music-notes-light', 'chart-3', '#e8e2d8');
  assert.ok(failuresMatching(pkg, /music-notes-light: non-text chart-3 against surface-card/).length > 0, all(pkg));
});

test('the semantic roles are exactly the brief\'s 55', () => {
  const pkg = freshPackage();
  delete pkg.tokens.semantic.color.milestone;
  pkg.tokens.semantic.color.sparkle = { $type: 'color', $value: '#ffffff', $description: 'Not a role.' };
  assert.ok(failuresMatching(pkg, /semantic\.color is missing the brief's role milestone/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /semantic\.color\.sparkle is not one of the brief's 55 roles/).length > 0, all(pkg));
});

test('a role missing from one theme block fails even when another block defines it', () => {
  const pkg = freshPackage();
  pkg.themesCss = themeBlockEdit(pkg.themesCss, 'music-notes-dark', (block) => block.replace(/\n\s*--mn-incorrect: [^;]+;/, ''));
  assert.ok(failuresMatching(pkg, /music-notes-dark: themes\.css block is missing --mn-incorrect$/).length > 0, all(pkg));
});

test('theme CSS that drifts from tokens.json fails', () => {
  const pkg = freshPackage();
  pkg.tokens.themes['music-notes-dark'].color.muted.$value = '#000000';
  assert.ok(failuresMatching(pkg, /music-notes-dark: themes\.css --mn-muted .* tokens\.json/).length > 0, all(pkg));
});

test('base tokens that drift from tokens.json fail', () => {
  const pkg = freshPackage();
  pkg.tokens.component['tap-pad-size'].$value = '9rem';
  assert.ok(failuresMatching(pkg, /:root --mn-tap-pad-size .* tokens\.json component\.tap-pad-size/).length > 0, all(pkg));
});

test('core themes are palettes only: a size override fails', () => {
  const pkg = freshPackage();
  pkg.tokens.themes['music-notes-dark'].overrides = { 'staff-space': { $type: 'dimension', $value: '1rem', $description: 'Bigger staff.' } };
  assert.ok(failuresMatching(pkg, /music-notes-dark: overrides --mn-staff-space; core themes are palettes only/).length > 0, all(pkg));
});

// ---------- knobs, density, targets, motion ----------

test('a knob that does not override a token on the brief\'s list fails', () => {
  const pkg = freshPackage();
  delete pkg.tokens.knobs.junior.overrides['piano-key-width'];
  assert.ok(failuresMatching(pkg, /knob junior: tokens\.json must override --mn-piano-key-width/).length > 0, all(pkg));
  const stand = freshPackage();
  delete stand.tokens.knobs.stand.overrides['type-numeral-lg-size'];
  assert.ok(failuresMatching(stand, /knob stand: tokens\.json must override --mn-type-numeral-lg-size/).length > 0, all(stand));
});

test('a knob value that is not larger than the base fails', () => {
  const pkg = freshPackage();
  setKnob(pkg, 'stand', 'type-label-size', '0.875rem');
  assert.ok(failuresMatching(pkg, /knob stand: --mn-type-label-size \(0\.875rem\) must be larger than the base/).length > 0, all(pkg));
});

test('knob targets below 56 CSS px fail even when larger than the base', () => {
  const pkg = freshPackage();
  setKnob(pkg, 'junior', 'button-min-target', '3.25rem');
  assert.ok(failuresMatching(pkg, /knob junior: --mn-button-min-target \(3\.25rem\) is below the junior floor of 56 CSS px/).length > 0, all(pkg));
});

test('a Stand staff-space below twice the base fails even when larger than the base', () => {
  const pkg = freshPackage();
  setKnob(pkg, 'stand', 'staff-space', '1.25rem');
  assert.ok(failuresMatching(pkg, /knob stand: --mn-staff-space \(1\.25rem\) must be at least 2 × the base/).length > 0, all(pkg));
  assert.equal(failuresMatching(pkg, /knob stand: --mn-staff-space .*must be larger/).length, 0, all(pkg));
});

test('knob CSS must match tokens.json both ways, in a :root[data-knob] block', () => {
  const drifted = freshPackage();
  drifted.themesCss = knobBlockEdit(drifted.themesCss, 'junior', (block) => `${setVar('tap-pad-size', '9rem')(block)}  --mn-meter-height: 1rem;\n`);
  assert.ok(failuresMatching(drifted, /knob junior: themes\.css --mn-tap-pad-size is 9rem but tokens\.json has 10rem/).length > 0, all(drifted));
  assert.ok(failuresMatching(drifted, /knob junior: themes\.css sets --mn-meter-height but tokens\.json does not override it/).length > 0, all(drifted));
  const unrooted = freshPackage();
  unrooted.themesCss = unrooted.themesCss.replace(':root[data-knob="stand"],', '');
  assert.ok(failuresMatching(unrooted, /themes\.css is missing the knob stand block \(:root\[data-knob="stand"\]\)/).length > 0, all(unrooted));
  const absent = freshPackage();
  delete absent.tokens.knobs.junior;
  assert.ok(failuresMatching(absent, /tokens\.json knobs must include "junior"/).length > 0, all(absent));
});

test('compact density that drops a target below 24 CSS px fails', () => {
  const pkg = freshPackage();
  pkg.tokens.densityModes.compact.overrides['button-min-target'].$value = '1.25rem';
  pkg.themesCss = pkg.themesCss.replace(/(\[data-density="compact"\] \{[^}]*--mn-button-min-target: )[^;]+;/, '$11.25rem;');
  assert.ok(failuresMatching(pkg, /\[data-density="compact"\]: --mn-button-min-target 1\.25rem is below the 24px target floor/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /component\.control-size-sm is 15px at the smallest target/).length > 0, all(pkg));
});

test('reduced motion must collapse every duration', () => {
  const pkg = freshPackage();
  pkg.themesCss = pkg.themesCss.replace(/\n\s*--mn-motion-flash: 1ms;/, '');
  assert.ok(failuresMatching(pkg, /Reduced-motion block does not collapse --mn-motion-flash/).length > 0, all(pkg));
});

test('tokens must be typed and described, knob overrides included', () => {
  const pkg = freshPackage();
  delete pkg.tokens.semantic.color.listening.$description;
  delete pkg.tokens.component['tap-pad-size'].$type;
  delete pkg.tokens.knobs.stand.overrides['staff-space'].$description;
  assert.ok(failuresMatching(pkg, /semantic\.color\.listening is missing \$description/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /component\.tap-pad-size is missing \$type/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /knobs\.stand\.overrides\.staff-space is missing \$description/).length > 0, all(pkg));
});

test('a component token that the preview never consumes fails', () => {
  const pkg = freshPackage();
  for (const [path, text] of pkg.sources) if (!path.startsWith('tokens/')) pkg.sources.set(path, text.replaceAll('--mn-tap-pad-size', '--mn-unused'));
  assert.ok(failuresMatching(pkg, /--mn-tap-pad-size is exported but not consumed/).length > 0, all(pkg));
});

// ---------- raw values, style bans, glyphs, copy ----------

test('raw visual values fail in preview code but are allowed in the token layer', () => {
  const pkg = freshPackage();
  const raw = '.x { box-shadow: 0 10px 30px rgba(0, 0, 0, .1); padding: 1.25rem; color: #c4241a; font-weight: 700; transition: opacity 200ms ease-out; }\n';
  pkg.sources.set('preview/raw.css', raw);
  pkg.sources.set('tokens/raw.css', raw);
  const failures = validateDesignSystem(pkg);
  for (const label of ['raw shadow', 'raw colour value', 'raw length/duration', 'unitless visual value', 'raw easing']) {
    assert.ok(failures.some((failure) => failure.startsWith('preview/raw.css') && failure.includes(label)), `${label}\n${failures.join('\n')}`);
  }
  assert.ok(!failures.some((failure) => failure.includes('tokens/raw.css')), failures.join('\n'));
});

test('hex colours in docs outside tokens/ fail', () => {
  const pkg = freshPackage();
  pkg.sources.set('components/notation-widgets.md', 'The cursor is #00799a.\n');
  assert.ok(failuresMatching(pkg, /components\/notation-widgets\.md: raw colour value/).length > 0, all(pkg));
});

test('Tailwind arbitrary values, palette utilities, and z utilities fail in preview TSX', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/raw.tsx', 'export const X = () => <div className="p-[13px] bg-red-500 z-50" />;\n');
  const failures = failuresMatching(pkg, /preview\/raw\.tsx/);
  for (const label of [/arbitrary/, /palette/, /z-index/]) assert.ok(failures.some((failure) => label.test(failure)), failures.join('\n'));
});

test('media queries outside the token layer must use breakpoint tokens', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/raw.css', '@media (min-width: 700px) { .x { display: block; } }\n');
  assert.ok(failuresMatching(pkg, /preview\/raw\.css: media query uses 700px/).length > 0, all(pkg));
});

test('gradient text and decorative glass are banned in every stylesheet', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/raw.css', '.x { background-clip: text; } .y { backdrop-filter: blur(var(--mn-space-2)); }\n');
  assert.ok(failuresMatching(pkg, /preview\/raw\.css: gradient text/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /preview\/raw\.css: decorative glass/).length > 0, all(pkg));
});

test('a unicode glyph used as an icon fails; SMuFL notation, accidentals, and docs do not', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/components/Mark.tsx', 'export const Right = () => <span>✓ Right</span>;\n');
  pkg.sources.set('preview/components/Tune.tsx', 'export const Tune = () => <span>♪ Practise</span>;\n');
  pkg.sources.set('preview/escaped.css', ".mn-mark::before { content: '\\2717'; }\n");
  pkg.sources.set('preview/components/Note.tsx', "export const Note = () => <span className=\"mn-staff__glyph\">{'\uE1D5'}</span>;\nexport const Answer = () => <span>F♯ or G♭, B♮</span>;\n");
  pkg.sources.set('components/glyph.md', 'Right answers carry a ✓ mark from the icon set.\n');
  const failures = failuresMatching(pkg, /uses the glyph/);
  assert.deepEqual(failures.map((failure) => failure.split(':')[0]).sort(), ['preview/components/Mark.tsx', 'preview/components/Tune.tsx', 'preview/escaped.css'], failures.join('\n'));
});

test('preview copy never uses gamified loss-aversion words', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/copy.tsx', 'export const X = () => <p>+20 XP. Top of the leaderboard. 2 lives left. Earn hearts.</p>;\n');
  for (const word of ['"XP"', '"leaderboard"', '"lives left"', '"hearts"']) {
    assert.ok(failuresMatching(pkg, new RegExp(`preview/copy\\.tsx: says ${word}`)).length > 0, `${word}\n${all(pkg)}`);
  }
  const fine = freshPackage();
  fine.sources.set('preview/copy.tsx', 'export const X = () => <p>Learn the key signatures by heart: 12 minutes practised.</p>;\n');
  assert.equal(failuresMatching(fine, /preview\/copy\.tsx/).length, 0, all(fine));
});

test('live code that names another Apollo brand fails; docs may cite the reference systems', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/copy.tsx', 'export const X = () => <p>Built on the Splitbook kit.</p>;\n');
  pkg.codeFiles.set('tokens/legacy.json', '{ "from": "hermes-dark" }\n');
  pkg.sources.set('app/brand.ts', "export const NAME = 'MathGo';\n");
  pkg.sources.set('foundations/sources.md', 'Structure follows the Splitbook and Hermes reference systems.\n');
  const failures = failuresMatching(pkg, /names another Apollo brand/);
  assert.deepEqual(failures.map((failure) => failure.split(':')[0]).sort(), ['app/brand.ts', 'preview/copy.tsx', 'tokens/legacy.json'], failures.join('\n'));
});

test('every /design section the docs require must be in SECTIONS', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/fixtures.ts', pkg.sources.get('preview/fixtures.ts').replace("'Music widgets'", "'Domain widgets'"));
  assert.ok(failuresMatching(pkg, /\/design preview is missing section: Music widgets \(preview\/fixtures\.ts SECTIONS\)/).length > 0, all(pkg));
  const noFixtures = freshPackage();
  noFixtures.sources.delete('preview/fixtures.ts');
  noFixtures.sources.set('app/design/page.tsx', `export const TITLES = ${JSON.stringify(REQUIRED_PREVIEW_SECTIONS.filter((title) => title !== 'Agent recipe'))};\n`);
  assert.ok(failuresMatching(noFixtures, /\/design preview is missing section: Agent recipe$/).length > 0, all(noFixtures));
});

// ---------- class coverage ----------

test('a class styled in a component stylesheet must be named in a doc or the Class index', () => {
  const pkg = freshPackage();
  pkg.sources.set(MUSIC_STYLESHEET, `${pkg.sources.get(MUSIC_STYLESHEET)}.mn-piano__key--black { inline-size: var(--mn-piano-key-width); }\n`);
  assert.equal(failuresMatching(pkg, /preview\/domain\/music\.css: \.mn-piano__key--black is styled but not named/).length, 1, all(pkg));
  pkg.sources.set('patterns/learner-blueprints.md', 'The Try screen uses `mn-piano__key--black` for sharps and flats.\n');
  assert.equal(failuresMatching(pkg, /mn-piano__key--black/).length, 0, all(pkg));
  // Any extra preview/domain/*.css file joins coverage; the preview chrome stylesheet never does.
  pkg.sources.set('preview/domain/extra.css', '.mn-skill-map { gap: var(--mn-density-gap); }\n');
  pkg.sources.set('app/globals.css', `${pkg.sources.get('app/globals.css')}@import '../preview/domain/extra.css' layer(components);\n`);
  pkg.sources.set(PREVIEW_STYLESHEET, `${pkg.sources.get(PREVIEW_STYLESHEET)}.mn-preview-rail { gap: var(--mn-density-gap); }\n`);
  const failures = failuresMatching(pkg, /is styled but not named/);
  assert.deepEqual(failures, ['preview/domain/extra.css: .mn-skill-map is styled but not named in components/, patterns/, or the Class index of agent-contract/screen-generation-rules.md'], failures.join('\n'));
});

test('app/globals.css must import every component, domain, and preview stylesheet into layer(components)', () => {
  const pkg = freshPackage();
  pkg.sources.set('app/globals.css', pkg.sources.get('app/globals.css').replace(`@import '../${PROGRESS_STYLESHEET}' layer(components);`, `@import '../${PROGRESS_STYLESHEET}';`));
  assert.deepEqual(failuresMatching(pkg, /must import/), ['app/globals.css must import ../preview/domain/progress.css with layer(components)'], all(pkg));
});

test('every class in the Class index must be styled, and the index must exist', () => {
  const pkg = freshPackage();
  pkg.sources.set(CLASS_INDEX_DOC, pkg.sources.get(CLASS_INDEX_DOC).replace('- `.mn-keypad__key`', '- `.mn-keypad__key`\n- `.mn-metronome`'));
  assert.equal(failuresMatching(pkg, /Class index names \.mn-metronome but no component stylesheet/).length, 1, all(pkg));
  const missing = freshPackage();
  missing.sources.set(CLASS_INDEX_DOC, '# Screen generation rules\n\nNo index here.\n');
  assert.ok(failuresMatching(missing, /needs a "## Class index" section/).length > 0, all(missing));
  assert.ok(failuresMatching(missing, /\.mn-keypad__key is styled but not named/).length > 0, all(missing));
});

// ---------- seeded worlds ----------

test('a seeded world faces the same contrast gates as the core themes, notation included', () => {
  const pkg = withFixtureWorld(freshPackage(), { color: { accent: '#3b3f42', 'accent-foreground': '#4a4f52', score: '#8a8a8a' } });
  assert.equal(failuresMatching(pkg, /music-notes-fixture: text accent-foreground on accent/).length, 1, all(pkg));
  assert.equal(failuresMatching(pkg, /music-notes-fixture: notation score-foreground on score .*needs 7:1/).length, 1, all(pkg));
});

test('every world colour option faces the same contrast gates', () => {
  const pkg = withFixtureWorld(freshPackage(), { palettes: [{ id: 'alt-a', color: { border: '#e0e0e0' } }, { id: 'alt-b' }, { id: 'original' }] });
  assert.ok(failuresMatching(pkg, /music-notes-fixture palette "alt-a": non-text border against/).length > 0, all(pkg));
});

test('a world needs exactly four colour options, ending with original', () => {
  const short = withFixtureWorld(freshPackage(), { palettes: [{ id: 'alt-a' }, { id: 'original' }] });
  assert.ok(failuresMatching(short, /music-notes-fixture: .*needs exactly 4 colour options.*found 2/).length > 0, all(short));
  const misordered = withFixtureWorld(freshPackage(), { palettes: [{ id: 'original' }, { id: 'alt-a' }, { id: 'alt-b' }] });
  assert.ok(failuresMatching(misordered, /music-notes-fixture: .*must list "original" as its last colour option/).length > 0, all(misordered));
});

test('a palette block may only recolour, never restyle', () => {
  const pkg = withFixtureWorld(freshPackage(), { palettes: [{ id: 'alt-a', extra: ['  --mn-radius-md: 0;'] }, { id: 'alt-b' }, { id: 'original' }] });
  assert.ok(failuresMatching(pkg, /palette block "alt-a" may only set color-scheme, colour roles/).length > 0, all(pkg));
});

test('a world rule that escapes its theme scope fails, so one world cannot restyle another', () => {
  const scope = 'html[data-theme="music-notes-fixture"]';
  const css = `.mn-card { border-radius: 0; }\n${scope} :is(.mn-panel, .mn-shelf) { border-radius: 0; }\n`;
  const failures = failuresMatching(withFixtureWorld(freshPackage(), { css }), /music-notes-fixture: selector/);
  assert.equal(failures.length, 1, failures.join('\n'));
  assert.match(failures[0], /selector "\.mn-card" must start with html\[data-theme="music-notes-fixture"\]/);
});

test('a world may override type, shape, and depth only: never motion, density, component sizes, or the staff', () => {
  const overrides = {
    'motion-flash': { $type: 'duration', $value: '900ms', $description: 'Slow flash' },
    'density-gap': { $type: 'dimension', $value: '0.25rem', $description: 'Tight' },
    'tap-pad-size': { $type: 'dimension', $value: '6rem', $description: 'Small pad' },
    'staff-space': { $type: 'dimension', $value: '0.5rem', $description: 'Small staff' },
    'radius-md': { $type: 'dimension', $value: '0', $description: 'Square' },
  };
  const failures = failuresMatching(withFixtureWorld(freshPackage(), { overrides }), /music-notes-fixture: override/);
  for (const key of ['motion-flash', 'density-gap', 'tap-pad-size', 'staff-space']) assert.ok(failures.some((failure) => failure.includes(`--mn-${key} is not allowed`)), failures.join('\n'));
  assert.ok(!failures.some((failure) => failure.includes('--mn-radius-md')), failures.join('\n'));
});

test('a world that overrides font-music fails: notation stays Bravura', () => {
  const overrides = { 'font-music': { $type: 'fontFamily', $value: 'var(--font-bravura), serif', $description: 'Swapped notation face' } };
  const pkg = withFixtureWorld(freshPackage(), { overrides });
  assert.equal(failuresMatching(pkg, /music-notes-fixture: override --mn-font-music is not allowed in a world: notation stays Bravura/).length, 1, all(pkg));
  const css = 'html[data-theme="music-notes-fixture"] .mn-staff { --mn-font-music: serif; }\n';
  assert.ok(failuresMatching(withFixtureWorld(freshPackage(), { css }), /music-notes-fixture: --mn-font-music may only be set in the/).length > 0);
});

test('world animations must collapse under reduced motion and stay bounded', () => {
  const scope = 'html[data-theme="music-notes-fixture"]';
  const css = [
    `${scope} .mn-bar { animation: fixture-fold 400ms var(--mn-easing-enter) 1; }`,
    `${scope} .mn-listening { animation: fixture-breathe var(--mn-motion-pulse) var(--mn-easing-linear) infinite; }`,
    `@media (prefers-reduced-motion: no-preference) { ${scope} .mn-keypad__key { transition: transform 90ms var(--mn-easing-standard); } }`,
    '@keyframes fixture-fold { from { opacity: 0; } }',
    '@keyframes fixture-breathe { to { opacity: 0.5; } }',
  ].join('\n');
  const failures = failuresMatching(withFixtureWorld(freshPackage(), { css }), /music-notes-fixture/);
  assert.ok(failures.some((failure) => /animation: fixture-fold 400ms.*raw duration/.test(failure)), failures.join('\n'));
  assert.ok(failures.some((failure) => /fixture-breathe.*loops forever/.test(failure)), failures.join('\n'));
  assert.ok(!failures.some((failure) => /transition: transform 90ms/.test(failure)), failures.join('\n'));
});

test('world keyframes and properties must carry the world prefix', () => {
  const css = '@keyframes fold { from { opacity: 0; } }\n@property --hinge { syntax: "<number>"; inherits: false; initial-value: 0; }\n';
  const pkg = withFixtureWorld(freshPackage(), { css });
  assert.ok(failuresMatching(pkg, /music-notes-fixture: @keyframes fold must be prefixed "fixture-"/).length > 0, all(pkg));
  assert.ok(failuresMatching(pkg, /music-notes-fixture: @property --hinge must be prefixed "--fixture-"/).length > 0, all(pkg));
});

test('a world may not load faces, import, or open a cascade layer itself', () => {
  const css = "@font-face { font-family: X; src: url(x.woff2); }\n@import 'other.css';\n@layer skins { }\n";
  const failures = failuresMatching(withFixtureWorld(freshPackage(), { css }), /music-notes-fixture: tokens\/worlds\/fixture\.css must not use/);
  assert.equal(failures.length, 3, failures.join('\n'));
});

test('a world stylesheet with gradient text fails', () => {
  const css = 'html[data-theme="music-notes-fixture"] .mn-display { background-clip: text; }\n';
  assert.ok(failuresMatching(withFixtureWorld(freshPackage(), { css }), /music-notes-fixture: tokens\/worlds\/fixture\.css: gradient text/).length > 0);
});

// ---------- fonts and world registry ----------

const addFace = (pkg, name, variable) => pkg.sources.set('app/fonts.ts', `${pkg.sources.get('app/fonts.ts')}const ${name} = Face({ subsets: ['latin'], display: 'swap', preload: false, variable: '${variable}' });\n`);

test('a next/font call whose variable no theme or registered world uses fails, naming the call', () => {
  const pkg = freshPackage();
  addFace(pkg, 'unusedFace', '--font-unused-face');
  assert.equal(failuresMatching(pkg, /^app\/fonts\.ts: next\/font call unusedFace \(--font-unused-face\) is not used by tokens\/themes\.css or any registered world$/).length, 1, all(pkg));
});

test('a world face is unused once its world is no longer registered', () => {
  const css = 'html[data-theme="music-notes-fixture"] .mn-display { font-family: var(--font-fixture-face), sans-serif; }\n';
  const registered = withFixtureWorld(freshPackage(), { css });
  addFace(registered, 'fixtureFace', '--font-fixture-face');
  assert.equal(failuresMatching(registered, /fixtureFace/).length, 0, all(registered));
  const unregistered = withFixtureWorld(freshPackage(), { css, register: false });
  addFace(unregistered, 'fixtureFace', '--font-fixture-face');
  assert.equal(failuresMatching(unregistered, /^app\/fonts\.ts: next\/font call fixtureFace \(--font-fixture-face\) is not used/).length, 1, all(unregistered));
});

test('a core face that no next/font call loads fails', () => {
  const pkg = freshPackage();
  pkg.sources.set('app/fonts.ts', pkg.sources.get('app/fonts.ts').replace("variable: '--font-bravura'", "variable: '--font-other'"));
  assert.equal(failuresMatching(pkg, /^tokens\/themes\.css uses var\(--font-bravura\) but app\/fonts\.ts has no next\/font call with that variable$/).length, 1, all(pkg));
});

test('every self-hosted font file is loaded by a src, and every src exists', () => {
  const orphan = freshPackage();
  orphan.artifacts.add('app/fonts/Orphan-latin.woff2');
  assert.equal(failuresMatching(orphan, /^app\/fonts\/Orphan-latin\.woff2 is not referenced by a src in app\/fonts\.ts$/).length, 1, all(orphan));
  const missing = freshPackage();
  missing.sources.set('app/fonts.ts', missing.sources.get('app/fonts.ts').replace('./fonts/Bravura.woff2', './fonts/Missing.woff2'));
  assert.equal(failuresMatching(missing, /^app\/fonts\.ts: src \.\/fonts\/Missing\.woff2 does not exist$/).length, 1, all(missing));
  assert.equal(failuresMatching(missing, /^app\/fonts\/Bravura\.woff2 is not referenced/).length, 1, all(missing));
});

test('a world must be registered in WORLD_FILES and imported in globals.css, and neither may name a missing world', () => {
  const unregistered = withFixtureWorld(freshPackage(), { register: false });
  assert.equal(failuresMatching(unregistered, /^music-notes-fixture: tokens\/worlds\/fixture\.json exists but is not registered in preview\/themes\.ts WORLD_FILES$/).length, 1, all(unregistered));
  assert.equal(failuresMatching(unregistered, /^music-notes-fixture: tokens\/worlds\/fixture\.css is not imported in app\/globals\.css$/).length, 1, all(unregistered));
  const ghost = freshPackage();
  ghost.sources.set('preview/themes.ts', ghost.sources.get('preview/themes.ts').replace(/WORLD_FILES([^=]*)=\s*\[/, "WORLD_FILES$1= [\n  ['ghost', ghost],"));
  ghost.sources.set('app/globals.css', `${ghost.sources.get('app/globals.css')}@import '../tokens/worlds/ghost.css';\n`);
  assert.equal(failuresMatching(ghost, /^preview\/themes\.ts registers "ghost" but tokens\/worlds\/ghost\.json does not exist$/).length, 1, all(ghost));
  assert.equal(failuresMatching(ghost, /^app\/globals\.css imports tokens\/worlds\/ghost\.css but tokens\/worlds\/ghost\.json does not exist$/).length, 1, all(ghost));
  const unstyled = withFixtureWorld(freshPackage());
  unstyled.worlds.at(-1).css = null;
  assert.equal(failuresMatching(unstyled, /^music-notes-fixture: tokens\/worlds\/fixture\.css is missing$/).length, 1, all(unstyled));
});

test('an empty WORLD_FILES array is a valid registry', () => {
  const pkg = freshPackage();
  pkg.sources.set('preview/themes.ts', 'const WORLD_FILES: [string, unknown][] = [];\nexport const WORLDS = WORLD_FILES;\n');
  assert.equal(failuresMatching(pkg, /must declare the WORLD_FILES array/).length, 0, all(pkg));
  pkg.sources.set('preview/themes.ts', 'export const WORLDS = [];\n');
  assert.equal(failuresMatching(pkg, /must declare the WORLD_FILES array/).length, 1, all(pkg));
});

test('a world face that no next/font call loads fails', () => {
  const css = 'html[data-theme="music-notes-fixture"] .mn-display { font-family: var(--font-nowhere), sans-serif; }\n';
  const pkg = withFixtureWorld(freshPackage(), { css });
  assert.equal(failuresMatching(pkg, /^music-notes-fixture: tokens\/worlds\/fixture\.css uses var\(--font-nowhere\) but app\/fonts\.ts has no next\/font call with that variable$/).length, 1, all(pkg));
});

test('live code that wires up an archived world fails; music words, prose, and docs do not', () => {
  const pkg = freshPackage();
  pkg.artifacts.add('archive/worlds/retired-fixture/retired-fixture.html');
  pkg.sources.set('preview/legacy.ts', "export const LEGACY = 'music-notes-retired-fixture';\n");
  pkg.codeFiles.set('tokens/legacy.json', '{ "stylesheet": "../tokens/worlds/retired-fixture.css" }\n');
  pkg.sources.set('preview/helper.css', '.mn-card { inline-size: var(--retired-fixture-width); }\n');
  pkg.sources.set('app/keypad.tsx', 'export const Key = () => <button className="mn-keypad--retired-fixture">The retired-fixture idea lives on.</button>;\n');
  pkg.sources.set('foundations/prose.md', 'The `music-notes-retired-fixture` world is archived.\n');
  const failures = failuresMatching(pkg, /names archived world "retired-fixture"/);
  assert.deepEqual(failures.map((failure) => failure.split(':')[0]).sort(), ['preview/helper.css', 'preview/legacy.ts', 'tokens/legacy.json'], failures.join('\n'));
});

// ---------- component specs, controllers, motion, page structures ----------

// A small, self-consistent reference set (two specs, one controller, two motion patterns, one page archetype) over
// fixture CSS and docs, so these tests never depend on the shipped references other work is still writing. All ten
// spec families exist (eight empty), so cross-file component references are checked.
function withReferences(pkg) {
  pkg.sources.set(CORE_STYLESHEET, `${pkg.sources.get(CORE_STYLESHEET)}.mn-card__body { padding: var(--mn-density-inset); }\n`);
  pkg.sources.set(MUSIC_STYLESHEET, `${pkg.sources.get(MUSIC_STYLESHEET)}.mn-keypad { gap: var(--mn-density-gap); }\n.mn-question { display: grid; }\n.mn-question__feedback { display: grid; }\n`);
  pkg.sources.set('components/containers-and-primitives.md', '# Containers\n\n## Card — `.mn-card`\n\nThe body is `.mn-card__body`.\n');
  pkg.sources.set('components/answer-widgets.md', '# Answer widgets\n\n## Answer keypad — `.mn-keypad`\n\nOne key is `.mn-keypad__key`.\n');
  pkg.sources.set('patterns/learner-blueprints.md', '# Learner blueprints\n\n## Question layout — `.mn-question`\n\nFeedback sits in `.mn-question__feedback`.\n\n## Try: Question screen\n');
  pkg.sources.set(MOTION_STYLESHEET, [
    '.mn-motion-press:active { transform: scale(var(--mn-press-scale)); transition: transform var(--mn-motion-fast) var(--mn-easing-standard); }',
    '.mn-motion-enter { animation: mn-motion-rise var(--mn-motion-standard) var(--mn-easing-enter) both; }',
    '@keyframes mn-motion-rise { from { opacity: 0; transform: translateY(var(--mn-enter-offset)); } }',
    '',
  ].join('\n'));
  pkg.sources.set('app/globals.css', `${pkg.sources.get('app/globals.css')}@import '../${MOTION_STYLESHEET}' layer(components);\n`);
  pkg.artifacts.add('preview/controllers/useAnswer.ts');

  const card = {
    id: 'card', name: 'Card', category: 'container', summary: 'A surface.', element: 'section', className: 'mn-card', doc: 'components/containers-and-primitives.md',
    anatomy: [{ part: 'root', selector: '.mn-card', required: true, description: 'The card.' }, { part: 'body', selector: '.mn-card > .mn-card__body', required: false, description: 'Content.' }],
    attributes: [{ name: 'tone', type: 'enum', values: ['plain', 'raised'], default: 'plain', required: false, dom: 'class', description: 'Depth.' }],
    design: [{ part: 'root', property: 'background', token: 'surface-card' }, { part: 'body', property: 'padding', token: 'density-inset' }],
    states: [{ id: 'default', trigger: 'Always.', visual: 'Flat.' }],
    knobs: { junior: 'No change', stand: 'No change' },
    a11y: ['Labelled by its heading.'], usage: { do: ['Group one task.'], dont: ['Nest cards.'] }, controllers: [],
  };
  const keypad = {
    id: 'keypad', name: 'Answer keypad', category: 'answer', summary: 'Answer keys.', element: 'div', className: 'mn-keypad', doc: 'components/answer-widgets.md',
    anatomy: [{ part: 'root', selector: '.mn-keypad', required: true, description: 'The group.' }, { part: 'key', selector: '.mn-keypad__key', required: true, description: 'One key.' }],
    attributes: [{ name: 'disabled', type: 'boolean', default: false, required: false, dom: 'aria-disabled', description: 'Locked after answering.' }],
    design: [{ part: 'key', property: 'min-block-size', token: 'keypad-key-size' }],
    states: [{ id: 'answered', trigger: 'After an answer.', visual: 'Marked.' }],
    knobs: { junior: 'Larger keys', stand: 'Larger keys' }, inputs: ['buttons', 'keyboard'],
    a11y: ['role="group"'], usage: { do: ['One per Question.'], dont: ['Reorder keys.'] }, controllers: ['answer'],
  };
  const family = (name, components) => ({ $description: `${name} specs.`, family: name, components });
  pkg.references = {
    specs: new Map(SPEC_FAMILIES.map((name) => [name, family(name, name === 'containers-and-primitives' ? [card] : name === 'answer-widgets' ? [keypad] : [])])),
    controllers: {
      $description: 'Behaviour.', principles: ['One answer per Question.'],
      controllers: [{
        id: 'answer', name: 'Answer', appliesTo: ['keypad'], summary: 'Takes an answer.', initial: 'waiting',
        states: [{ id: 'waiting', description: 'Ready.', ui: 'Keys live.' }, { id: 'answered', description: 'Done.', ui: 'Keys marked.' }],
        events: [{ id: 'press', trigger: 'Key release.', description: 'An answer.' }, { id: 'next', trigger: 'Next.', description: 'Next Question.' }],
        transitions: [{ from: 'waiting', event: 'press', to: 'answered', effects: ['Mark the key.'] }, { from: '*', event: 'next', to: 'waiting', effects: ['Clear marks.'] }],
        inputs: ['buttons'], invariants: ['Keys never move.'], implementation: 'preview/controllers/useAnswer.ts',
      }],
    },
    motion: {
      $description: 'Motion.', principles: ['Calm.'],
      budget: ['constant', 'frequent', 'occasional', 'rare'].map((id) => ({ id, label: id, frequency: id, rule: 'Rule.', examples: 'Examples.' })),
      purposes: ['feedback', 'state', 'delight'].map((id) => ({ id, label: id, description: 'Why.' })),
      groups: [{ id: 'answer', label: 'Answer', summary: 'Answering.' }],
      patterns: [
        { id: 'key-press', group: 'answer', frequency: 'constant', purpose: 'feedback', duration: 'fast', easing: 'standard', properties: ['transform'], appliesTo: ['keypad'], controller: 'answer', className: 'mn-motion-press' },
        { id: 'feedback-enter', group: 'answer', frequency: 'frequent', purpose: 'state', duration: 'standard', easing: 'enter', properties: ['opacity', 'transform'], appliesTo: ['card'], className: 'mn-motion-enter' },
      ].map((pattern) => ({ name: pattern.id, summary: 'Moves.', trigger: 'Trigger.', enter: 'In.', exit: 'Out.', interrupt: 'Snaps.', reducedMotion: 'Appears.', accessibility: 'Not the only cue.', ...pattern })),
      never: [{ what: 'Loops.', why: 'Distracting.' }],
    },
    pages: {
      $description: 'Pages.', commonality: ['One plate.'],
      anatomy: [
        { id: 'body', name: 'Body', required: true, className: 'mn-question', purpose: 'The work.', contains: [], rules: [] },
        { id: 'feedback', name: 'Feedback', required: false, className: 'mn-question__feedback', purpose: 'The result.', contains: [], rules: [] },
      ],
      layouts: [{ id: 'single-column', name: 'Single column', description: 'One column.', useWhen: 'Always.' }],
      archetypes: [{
        id: 'question', name: 'Question', purpose: 'Answer one Question.', actors: ['learner'], layout: 'single-column', density: 'learner',
        regions: [{ region: 'body', contents: 'Plate and keys.', components: ['keypad'] }, { region: 'feedback', contents: 'Result.', components: ['card'] }],
        primaryAction: 'Answer', states: ['ready'], controllers: ['answer'], blueprints: ['Try: Question screen', 'Question layout'],
        variants: [{ id: 'stand', name: 'Stand', useWhen: 'On a music stand.', changes: ['Bigger.'], knob: 'stand', omitRegions: ['feedback'] }],
      }],
      conventions: [{ id: 'one-plate', concern: 'Focus.', rule: 'One plate per page.', source: 'brief' }],
    },
  };
  return pkg;
}

const specOf = (pkg, id) => [...pkg.references.specs.values()].flatMap((json) => json.components).find((component) => component.id === id);
const expectFailure = (pkg, pattern) => assert.ok(failuresMatching(pkg, pattern).length > 0, `${pattern}\n${all(pkg)}`);

test('a well-formed reference set passes', () => {
  assert.deepEqual(validateDesignSystem(withReferences(freshPackage())), []);
});

test('the ten spec families, controllers, motion, page structures, spec types, and the motion recipes are required artifacts', () => {
  const pkg = freshPackage();
  const required = [...SPEC_FAMILIES.map((family) => `components/specs/${family}.json`), 'components/controllers.json', 'components/controller-logic.md', 'components/motion.json', 'patterns/page-structures.json', 'patterns/page-structures.md', 'preview/spec-types.ts', MOTION_STYLESHEET];
  for (const path of required) pkg.artifacts.delete(path);
  const failures = failuresMatching(pkg, /^Missing required artifact/);
  assert.deepEqual(failures.sort(), required.map((path) => `Missing required artifact: ${path}`).sort(), all(pkg));
});

test('absent or half-written references are reported, never thrown', () => {
  const partial = withReferences(freshPackage());
  partial.references.specs.delete('inputs');
  partial.references.controllers = null;
  partial.references.motion = null;
  specOf(partial, 'keypad').controllers = ['not-written-yet'];
  partial.references.pages.archetypes[0].regions[0].components = ['in-a-missing-family'];
  // Cross-file references wait for their files, so a sibling mid-write does not cascade into false failures.
  assert.deepEqual(validateDesignSystem(partial), []);
  const dir = mkdtempSync(join(tmpdir(), 'music-notes-references-'));
  try {
    mkdirSync(join(dir, 'tokens'), { recursive: true });
    mkdirSync(join(dir, 'components', 'specs'), { recursive: true });
    writeFileSync(join(dir, 'tokens', 'tokens.json'), readFileSync(join(root, 'tokens', 'tokens.json')));
    writeFileSync(join(dir, 'tokens', 'themes.css'), readFileSync(join(root, 'tokens', 'themes.css')));
    writeFileSync(join(dir, 'components', 'specs', 'inputs.json'), '{ "components": [');
    writeFileSync(join(dir, 'components', 'specs', 'widgets.json'), '{}');
    writeFileSync(join(dir, 'components', 'controllers.json'), '[]');
    const pkg = loadPackage(dir);
    assert.ok(pkg.loadErrors.some((error) => /components\/specs\/inputs\.json is not valid JSON/.test(error)), pkg.loadErrors.join('\n'));
    assert.ok(pkg.loadErrors.some((error) => /components\/specs\/widgets\.json is not one of the ten component families/.test(error)), pkg.loadErrors.join('\n'));
    assert.ok(pkg.loadErrors.some((error) => /components\/controllers\.json must be a JSON object/.test(error)), pkg.loadErrors.join('\n'));
    assert.equal(pkg.references.specs.size, 0);
    assert.equal(pkg.references.controllers, null);
    assert.doesNotThrow(() => validateDesignSystem(pkg));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('app/globals.css must import the motion recipes into layer(components)', () => {
  const pkg = withReferences(freshPackage());
  pkg.sources.set('app/globals.css', pkg.sources.get('app/globals.css').replace(`@import '../${MOTION_STYLESHEET}' layer(components);`, ''));
  assert.deepEqual(failuresMatching(pkg, /must import/), [`app/globals.css must import ../${MOTION_STYLESHEET} with layer(components)`], all(pkg));
});

// ----- component specs -----

test('component spec ids are unique across every family file', () => {
  const pkg = withReferences(freshPackage());
  pkg.references.specs.get('inputs').components.push(structuredClone(specOf(pkg, 'card')));
  expectFailure(pkg, /^components\/specs\/inputs\.json: component "card" is defined twice \(also in components\/specs\/containers-and-primitives\.json\)/);
});

test('a component id must be its root class without mn-', () => {
  const pkg = withReferences(freshPackage());
  specOf(pkg, 'card').id = 'panel';
  expectFailure(pkg, /component "panel" className "mn-card" must be "mn-panel"/);
});

test('a component className must be styled in the component stylesheets', () => {
  const pkg = withReferences(freshPackage());
  pkg.sources.set(CORE_STYLESHEET, pkg.sources.get(CORE_STYLESHEET).replace('.mn-card {', '.mn-tile {'));
  pkg.sources.set('components/containers-and-primitives.md', `${pkg.sources.get('components/containers-and-primitives.md')}\nTiles use \`mn-tile\`.\n`);
  expectFailure(pkg, /component "card" className \.mn-card is not styled in the component stylesheets/);
});

test('every class in an anatomy selector must be styled', () => {
  const pkg = withReferences(freshPackage());
  specOf(pkg, 'card').anatomy[1].selector = '.mn-card > .mn-card__footer';
  expectFailure(pkg, /component "card" anatomy part "body" selector uses \.mn-card__footer, which no component stylesheet styles/);
});

test('a design binding must name an anatomy part and a token in tokens.json', () => {
  const pkg = withReferences(freshPackage());
  const { design } = specOf(pkg, 'card');
  design.push({ part: 'footer', property: 'border-color', token: 'border' });
  design.push({ part: 'root', property: 'color', token: 'card-ink' });
  design.push({ part: 'root', property: 'border-radius', token: '--mn-radius-md' });
  expectFailure(pkg, /component "card" binds a token to unknown part "footer"/);
  expectFailure(pkg, /component "card" binds color to "card-ink", which is not a token in tokens\.json/);
  expectFailure(pkg, /component "card" binds border-radius to "--mn-radius-md", which is not a token/);
});

test('an enum default must be one of its values', () => {
  const pkg = withReferences(freshPackage());
  specOf(pkg, 'card').attributes[0].default = 'floating';
  expectFailure(pkg, /component "card" attribute "tone" default "floating" is not one of its values/);
});

test('a spec doc must exist and name the class', () => {
  const missing = withReferences(freshPackage());
  specOf(missing, 'card').doc = 'components/cards.md';
  expectFailure(missing, /component "card" doc components\/cards\.md does not exist/);
  const silent = withReferences(freshPackage());
  specOf(silent, 'card').doc = 'components/answer-widgets.md';
  expectFailure(silent, /component "card" doc components\/answer-widgets\.md does not name \.mn-card/);
});

test('every root class a family doc defines needs a spec, once that family has a spec file', () => {
  const pkg = withReferences(freshPackage());
  pkg.sources.set('components/answer-widgets.md', `${pkg.sources.get('components/answer-widgets.md')}\n## On-screen piano — \`.mn-piano\`\n`);
  pkg.sources.set(MUSIC_STYLESHEET, `${pkg.sources.get(MUSIC_STYLESHEET)}.mn-piano { display: flex; }\n`);
  assert.deepEqual(failuresMatching(pkg, /defines \.mn-/), ['components/specs/answer-widgets.json: components/answer-widgets.md defines .mn-piano but no component spec has className "mn-piano"'], all(pkg));
  pkg.references.specs.delete('answer-widgets');
  assert.equal(failuresMatching(pkg, /defines \.mn-piano/).length, 0, all(pkg));
});

test('an answer component must declare its input routes', () => {
  const pkg = withReferences(freshPackage());
  delete specOf(pkg, 'keypad').inputs;
  specOf(pkg, 'card').inputs = ['telepathy'];
  expectFailure(pkg, /component "keypad" takes an answer, so it must declare its inputs/);
  expectFailure(pkg, /component "card" input "telepathy" is not one of buttons, keyboard, piano, midi, mic, tap/);
});

test('a component spec that names a controller missing from controllers.json fails', () => {
  const pkg = withReferences(freshPackage());
  specOf(pkg, 'keypad').controllers = ['answer', 'no-such-controller'];
  expectFailure(pkg, /component "keypad" names controller "no-such-controller", which controllers\.json does not define/);
});

// ----- controllers -----

const answerController = (pkg) => pkg.references.controllers.controllers[0];

test('controller ids are unique and appliesTo names real components', () => {
  const pkg = withReferences(freshPackage());
  pkg.references.controllers.controllers.push({ ...structuredClone(answerController(pkg)), appliesTo: ['metronome'] });
  expectFailure(pkg, /^components\/controllers\.json: controller "answer" is defined twice/);
  expectFailure(pkg, /controller "answer" applies to "metronome", which no components\/specs\/\*\.json defines/);
});

test('a controller initial state must be declared', () => {
  const pkg = withReferences(freshPackage());
  answerController(pkg).initial = 'booting';
  expectFailure(pkg, /controller "answer" initial state "booting" is not declared/);
});

test('every transition goes from and to declared states on a declared event', () => {
  const pkg = withReferences(freshPackage());
  answerController(pkg).transitions.push({ from: 'paused', event: 'skip', to: 'gone', effects: ['None.'] });
  expectFailure(pkg, /controller "answer" transition paused --skip--> gone starts from an undeclared state/);
  expectFailure(pkg, /controller "answer" transition paused --skip--> gone goes to an undeclared state/);
  expectFailure(pkg, /controller "answer" transition paused --skip--> gone uses an undeclared event/);
});

test('every controller state must be reachable from the initial state', () => {
  const pkg = withReferences(freshPackage());
  answerController(pkg).states.push({ id: 'orphan', description: 'Never entered.', ui: 'Nothing.' });
  assert.deepEqual(failuresMatching(pkg, /unreachable/), ['components/controllers.json: controller "answer" state "orphan" is unreachable from initial state "waiting"'], all(pkg));
});

test('a controller implementation file must exist', () => {
  const pkg = withReferences(freshPackage());
  answerController(pkg).implementation = 'preview/controllers/useMissing.ts';
  expectFailure(pkg, /controller "answer" implementation preview\/controllers\/useMissing\.ts does not exist/);
});

// ----- motion -----

const motionPattern = (pkg, id) => pkg.references.motion.patterns.find((pattern) => pattern.id === id);

test('a motion pattern must name real components and controllers', () => {
  const pkg = withReferences(freshPackage());
  Object.assign(motionPattern(pkg, 'feedback-enter'), { appliesTo: ['confetti'], controller: 'party' });
  expectFailure(pkg, /pattern "feedback-enter" applies to "confetti", which no components\/specs\/\*\.json defines/);
  expectFailure(pkg, /pattern "feedback-enter" names controller "party", which controllers\.json does not define/);
});

test('a motion pattern must name primitive.motion and primitive.easing keys or "none"', () => {
  const pkg = withReferences(freshPackage());
  Object.assign(motionPattern(pkg, 'feedback-enter'), { duration: 'slow', easing: 'bounce' });
  expectFailure(pkg, /pattern "feedback-enter" duration "slow" is not a primitive\.motion key/);
  expectFailure(pkg, /pattern "feedback-enter" easing "bounce" is not a primitive\.easing key/);
  const none = withReferences(freshPackage());
  Object.assign(motionPattern(none, 'feedback-enter'), { duration: 'none', easing: 'none' });
  assert.equal(failuresMatching(none, /feedback-enter/).length, 0, all(none));
});

test('a motion className must be styled in the motion recipes', () => {
  const pkg = withReferences(freshPackage());
  motionPattern(pkg, 'feedback-enter').className = 'mn-motion-slide';
  expectFailure(pkg, /pattern "feedback-enter" className \.mn-motion-slide is not styled in preview\/music-notes-motion\.css/);
});

test('delight is kept for the rare tier', () => {
  const pkg = withReferences(freshPackage());
  motionPattern(pkg, 'feedback-enter').purpose = 'delight';
  expectFailure(pkg, /pattern "feedback-enter" is delight, so its frequency must be "rare"/);
  motionPattern(pkg, 'feedback-enter').frequency = 'rare';
  assert.equal(failuresMatching(pkg, /is delight/).length, 0, all(pkg));
});

test('the constant tier is a press response at most: motion-fast or none, and no travel', () => {
  const pkg = withReferences(freshPackage());
  Object.assign(motionPattern(pkg, 'key-press'), { duration: 'standard', properties: ['transform', 'clip-path'] });
  expectFailure(pkg, /pattern "key-press" is constant, so its duration must be "fast" or "none"/);
  expectFailure(pkg, /pattern "key-press" is constant, so it may animate only transform, opacity, background-color, border-color \(found clip-path\)/);
});

test('motion recipes never loop forever', () => {
  const pkg = withReferences(freshPackage());
  pkg.sources.set(MOTION_STYLESHEET, pkg.sources.get(MOTION_STYLESHEET).replace(' both;', ' infinite;'));
  expectFailure(pkg, /^preview\/music-notes-motion\.css: uses "infinite"/);
});

test('motion animates transform, opacity, and listed properties only, never layout', () => {
  const listed = withReferences(freshPackage());
  motionPattern(listed, 'feedback-enter').properties = ['opacity', 'height'];
  expectFailure(listed, /pattern "feedback-enter" animates layout property "height"; layout never moves/);
  const pkg = withReferences(freshPackage());
  pkg.sources.set(MOTION_STYLESHEET, [
    pkg.sources.get(MOTION_STYLESHEET),
    '.mn-motion-grow { transition: width var(--mn-motion-fast) var(--mn-easing-standard), opacity var(--mn-motion-fast) var(--mn-easing-standard); }',
    '.mn-motion-tint { transition-property: background-color; }',
    '@keyframes mn-motion-drop { from { top: 0; } }',
  ].join('\n'));
  const failures = failuresMatching(pkg, /^preview\/music-notes-motion\.css: .* animates/);
  assert.ok(failures.some((failure) => /\.mn-motion-grow transition animates layout property "width"/.test(failure)), failures.join('\n'));
  assert.ok(failures.some((failure) => /@keyframes mn-motion-drop animates layout property "top"/.test(failure)), failures.join('\n'));
  assert.ok(failures.some((failure) => /\.mn-motion-tint transition-property animates "background-color", which no components\/motion\.json pattern lists/.test(failure)), failures.join('\n'));
  assert.equal(failures.length, 3, failures.join('\n'));
  motionPattern(pkg, 'feedback-enter').properties.push('background-color');
  assert.equal(failuresMatching(pkg, /background-color/).length, 0, all(pkg));
});

// ----- page structures -----

const questionArchetype = (pkg) => pkg.references.pages.archetypes[0];

test('every archetype and resolved variant includes every required region', () => {
  const pkg = withReferences(freshPackage());
  questionArchetype(pkg).regions = questionArchetype(pkg).regions.filter((region) => region.region !== 'body');
  expectFailure(pkg, /^patterns\/page-structures\.json: archetype "question" skips the required "body" region/);
  expectFailure(pkg, /archetype "question" variant "stand" skips the required "body" region/);
});

test('a region className must be styled', () => {
  const pkg = withReferences(freshPackage());
  pkg.references.pages.anatomy[1].className = 'mn-question__aside';
  expectFailure(pkg, /anatomy region "feedback" className \.mn-question__aside is not styled/);
});

test('page structures must name real components, controllers, and layouts', () => {
  const pkg = withReferences(freshPackage());
  const archetype = questionArchetype(pkg);
  archetype.regions[0].components.push('metronome');
  archetype.controllers.push('autoplay');
  archetype.variants[0].layout = 'two-column';
  expectFailure(pkg, /archetype "question" region "body" uses component "metronome", which no components\/specs\/\*\.json defines/);
  expectFailure(pkg, /archetype "question" names controller "autoplay", which controllers\.json does not define/);
  expectFailure(pkg, /archetype "question" variant "stand" layout "two-column" is not a declared layout/);
});

test('a variant may omit optional regions only', () => {
  const pkg = withReferences(freshPackage());
  questionArchetype(pkg).variants[0].omitRegions = ['body', 'sidebar'];
  expectFailure(pkg, /variant "stand" omits the required "body" region; only optional regions may be omitted/);
  expectFailure(pkg, /variant "stand" omits unknown anatomy region "sidebar"/);
});

test('a blueprint an archetype names must be a heading in patterns/*-blueprints.md', () => {
  const pkg = withReferences(freshPackage());
  questionArchetype(pkg).blueprints.push('Try: summary');
  assert.deepEqual(failuresMatching(pkg, /blueprint/), ['patterns/page-structures.json: archetype "question" names blueprint "Try: summary", which is not a heading in patterns/*-blueprints.md', 'patterns/page-structures.json: archetype "question" variant "stand" names blueprint "Try: summary", which is not a heading in patterns/*-blueprints.md'], all(pkg));
});
