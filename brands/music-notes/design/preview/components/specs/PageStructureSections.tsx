import { withBase } from '../../paths';
import type { ArchetypeRegion, PageArchetype, PageVariant } from '../../spec-types';
import { BLUEPRINT_INDEX } from '../BlueprintSections';
import { Section } from '../primitives';
import { PAGE_STRUCTURES } from './data';
import { CodeList, Facts, plural, SpecDisclosure, SpecList, SpecTable } from './scaffold';

// /design/pages renders patterns/page-structures.json as-is: edit the JSON, not this file, to change a structure.

const { anatomy, layouts, archetypes, conventions, commonality } = PAGE_STRUCTURES;

export const archetypeAnchor = (archetype: PageArchetype) => `archetype-${archetype.id}`;
export const variantAnchor = (archetype: PageArchetype, variant: PageVariant) => `variant-${archetype.id}-${variant.id}`;

/** The sidebar index: the shared anatomy, layouts, then every archetype with its variants, then conventions. */
export const PAGE_SECTIONS = [
  { id: 'commonality', label: 'What every page shares' },
  { id: 'layouts', label: 'Layouts', items: layouts.map((layout) => ({ id: `layout-${layout.id}`, label: layout.name })) },
  { id: 'archetypes', label: 'Archetypes at a glance' },
  ...archetypes.map((archetype) => ({
    id: archetypeAnchor(archetype),
    label: archetype.name,
    items: (archetype.variants ?? []).map((variant) => ({ id: variantAnchor(archetype, variant), label: `Variant: ${variant.name}` })),
  })),
  { id: 'conventions', label: 'Conventions' },
];

const DENSITY: Record<PageArchetype['density'], string> = {
  learner: 'Learner (roomy; the Junior or Stand knob may apply)',
  compact: 'Compact (data-density="compact" on the page)',
  either: 'Either, chosen by the actor (roomy for learners, compact for teacher data regions)',
};

const ANATOMY_ORDER = anatomy.map((region) => region.id);
const regionName = (id: string) => anatomy.find((region) => region.id === id)?.name ?? id;
const layoutName = (id: string) => layouts.find((layout) => layout.id === id)?.name ?? id;

// Blueprint headings link to their frame on /design (BLUEPRINT_INDEX ids); "Teacher: class roster" matches "Class roster",
// "Permission prompts (mic and MIDI)" matches "Permission prompts".
const normalise = (name: string) =>
  name
    .toLowerCase()
    .replace(/^teacher:\s*/, '')
    .replace(/\s*\(.*\)\s*$/, '')
    .trim();
function blueprintHref(name: string) {
  const match = BLUEPRINT_INDEX.find((entry) => normalise(entry.label) === normalise(name));
  return withBase(`/design#${match ? match.id : 'blueprints'}`);
}

/** The fields a structure resolves to, for an archetype or one of its variants. */
type Structure = Omit<PageArchetype, 'id' | 'name' | 'purpose' | 'variants'> & { knob?: PageVariant['knob'] };

/** Apply a variant to its archetype by the rules on PageVariant (preview/spec-types.ts); the validator does the same. */
export function resolveVariant(archetype: PageArchetype, variant: PageVariant): Structure {
  const overrides = new Map((variant.regions ?? []).map((region) => [region.region, region]));
  const omitted = new Set(variant.omitRegions ?? []);
  const regions = [
    ...archetype.regions.filter((region) => !omitted.has(region.region)).map((region) => overrides.get(region.region) ?? region),
    ...(variant.regions ?? []).filter((region) => !archetype.regions.some((base) => base.region === region.region)),
  ].sort((a, b) => ANATOMY_ORDER.indexOf(a.region) - ANATOMY_ORDER.indexOf(b.region));
  return {
    actors: variant.actors ?? archetype.actors,
    layout: variant.layout ?? archetype.layout,
    density: variant.density ?? archetype.density,
    knob: variant.knob,
    regions,
    primaryAction: variant.primaryAction ?? archetype.primaryAction,
    states: variant.states ?? archetype.states,
    controllers: variant.controllers ?? archetype.controllers,
    blueprints: variant.blueprints ?? archetype.blueprints,
  };
}

// ---------- wireframe ----------

/** How each layout arranges the main region in the diagrams: workspace pairs it with a side column, collection tiles it. */
const BODY_SHAPE: Record<string, 'split' | 'grid'> = { workspace: 'split', collection: 'grid' };

function WireBody({ layout, note }: { layout: string; note?: string }) {
  const shape = BODY_SHAPE[layout] ?? 'single';
  return (
    <div className="mn-spec-wire__region" data-region="main" data-shape={shape}>
      <span className="mn-spec-wire__tag">main · {layout}</span>
      {note ? <span className="mn-spec-wire__note">{note}</span> : null}
      {shape === 'split' ? (
        <div className="mn-spec-wire__split">
          <span className="mn-spec-wire__box" />
          <span className="mn-spec-wire__box" data-tone="muted" />
        </div>
      ) : shape === 'grid' ? (
        <div className="mn-spec-wire__grid">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} className="mn-spec-wire__box" />
          ))}
        </div>
      ) : (
        <span className="mn-spec-wire__box" data-size="tall" />
      )}
    </div>
  );
}

/** A page in miniature: each region present, in anatomy order, labelled with what it holds. Purely visual. */
function Wireframe({ layout, regions, caption }: { layout: string; regions: ArchetypeRegion[]; caption: string }) {
  return (
    <figure className="mn-spec-wire-figure">
      <div className="mn-spec-wire" aria-hidden="true">
        {regions.map((region) => {
          const note = region.components.join(' · ');
          if (region.region === 'main') return <WireBody key={region.region} layout={layout} note={note} />;
          return (
            <div key={region.region} className="mn-spec-wire__region" data-region={region.region}>
              <span className="mn-spec-wire__tag">{regionName(region.region).toLowerCase()}</span>
              {note ? <span className="mn-spec-wire__note">{note}</span> : null}
            </div>
          );
        })}
      </div>
      <figcaption className="mn-preview-caption">{caption}</figcaption>
    </figure>
  );
}

// ---------- sections ----------

export function CommonalitySection() {
  return (
    <Section
      id="commonality"
      title="What every page shares"
      lead={`Every Music Notes page is built from the same ${anatomy.length} regions in the same order. Archetypes only decide what goes in each region, which layout the main region uses, and which states the page must build.`}
    >
      <div className="mn-spec-example">
        <SpecList items={commonality} />
        <Wireframe
          layout={layouts[0]?.id ?? 'single'}
          regions={anatomy.map((region) => ({ region: region.id, contents: region.purpose, components: [`.${region.className}`] }))}
          caption={`Anatomy: ${anatomy.map((region) => `${region.name.toLowerCase()} (.${region.className})`).join(', ')}.`}
        />
      </div>
      <SpecTable
        caption={`The ${anatomy.length} regions, in page order`}
        wide
        head={['Region', 'Class', 'Required', 'Purpose', 'Contains', 'Rules']}
        rows={anatomy.map((region) => [
          region.name,
          <code key="class">.{region.className}</code>,
          region.required ? 'Yes' : 'No',
          region.purpose,
          <SpecList key="contains" items={region.contains} />,
          <SpecList key="rules" items={region.rules} />,
        ])}
      />
    </Section>
  );
}

export function LayoutsSection() {
  return (
    <Section
      id="layouts"
      title="Layouts"
      lead="Each page sets one layout on its main region. Every layout collapses to a single column on a phone; the diagrams show the wide arrangement."
    >
      <ul className="mn-spec-cards">
        {layouts.map((layout) => {
          const usedBy = [
            ...archetypes
              .filter((archetype) => archetype.layout === layout.id)
              .map((archetype) => ({ href: `#${archetypeAnchor(archetype)}`, name: archetype.name })),
            ...archetypes.flatMap((archetype) =>
              (archetype.variants ?? [])
                .filter((variant) => variant.layout === layout.id)
                .map((variant) => ({ href: `#${variantAnchor(archetype, variant)}`, name: `${archetype.name}: ${variant.name}` })),
            ),
          ];
          return (
            <li key={layout.id} id={`layout-${layout.id}`} className="mn-card mn-spec-anchor">
              <div className="mn-card__body mn-preview-stack">
                <div className="mn-spec-wire" aria-hidden="true">
                  <WireBody layout={layout.id} />
                </div>
                <h3 className="mn-preview-heading-md">{layout.name}</h3>
                <p>
                  <code>{layout.id}</code>
                </p>
                <p>{layout.description}</p>
                <p>
                  <strong>Use when:</strong> {layout.useWhen}
                </p>
                <p>
                  <strong>Used by:</strong>{' '}
                  {usedBy.length
                    ? usedBy.map((user, index) => (
                        <span key={user.href}>
                          {index > 0 && ', '}
                          <a className="mn-link" href={user.href}>
                            {user.name}
                          </a>
                        </span>
                      ))
                    : '—'}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function StructureFacts({ structure }: { structure: Structure }) {
  return (
    <Facts
      items={[
        { term: 'Actors', value: structure.actors.join(', ') },
        {
          term: 'Layout',
          value: (
            <a className="mn-link" href={`#layout-${structure.layout}`}>
              {layoutName(structure.layout)}
            </a>
          ),
        },
        { term: 'Density', value: DENSITY[structure.density] },
        ...(structure.knob ? [{ term: 'Knob', value: structure.knob === 'junior' ? 'Junior' : 'Stand' }] : []),
        { term: 'Primary action', value: structure.primaryAction },
        { term: 'States', value: <CodeList items={structure.states} /> },
        { term: 'Controllers', value: <CodeList items={structure.controllers} href={(id) => withBase(`/design/behavior#${id}`)} /> },
        {
          term: 'Blueprints',
          value: structure.blueprints.length ? (
            <ul className="mn-spec-inline">
              {structure.blueprints.map((blueprint) => (
                <li key={blueprint}>
                  <a className="mn-link" href={blueprintHref(blueprint)}>
                    {blueprint}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            'None'
          ),
        },
      ]}
    />
  );
}

/** The structure's regions table beside its wireframe. */
function StructureRegions({ structure, name }: { structure: Structure; name: string }) {
  return (
    <div className="mn-spec-example">
      <SpecTable
        caption={`Regions of ${name}`}
        head={['Region', 'Contents', 'Components']}
        rows={structure.regions.map((region) => [
          regionName(region.region),
          region.contents,
          <CodeList key="components" items={region.components} href={(id) => withBase(`/design/specs#${id}`)} />,
        ])}
      />
      <Wireframe
        layout={structure.layout}
        regions={structure.regions}
        caption={`${name}: ${structure.regions.map((region) => regionName(region.region).toLowerCase()).join(', ')}; ${layoutName(structure.layout).toLowerCase()} layout.`}
      />
    </div>
  );
}

function VariantSection({ archetype, variant }: { archetype: PageArchetype; variant: PageVariant }) {
  const id = variantAnchor(archetype, variant);
  const name = `${archetype.name}: ${variant.name}`;
  const structure = resolveVariant(archetype, variant);
  // Variant names repeat across archetypes ("MIDI", "Junior"), so the landmark is named by the archetype and the variant.
  return (
    <section id={id} className="mn-spec-variant" aria-labelledby={`${archetypeAnchor(archetype)}-title ${id}-title`}>
      <h4 id={`${id}-title`} className="mn-preview-heading-md">
        Variant: {variant.name}
      </h4>
      <p className="mn-preview-measure">
        <strong>Use when:</strong> {variant.useWhen}
      </p>
      <div className="mn-preview-stack" data-gap="tight">
        <span className="mn-preview-label">Changes from {archetype.name}</span>
        <SpecList items={variant.changes} />
      </div>
      <SpecDisclosure id={`${id}-resolved`} label="Resolved structure" count={`${layoutName(structure.layout)} layout · ${plural(structure.regions.length, 'region')}`}>
        <StructureFacts structure={structure} />
        <StructureRegions structure={structure} name={name} />
      </SpecDisclosure>
    </section>
  );
}

function ArchetypeArticle({ archetype }: { archetype: PageArchetype }) {
  const id = archetypeAnchor(archetype);
  return (
    <article id={id} className="mn-spec-article" aria-labelledby={`${id}-title`}>
      <header className="mn-preview-stack">
        <h3 id={`${id}-title`} className="mn-preview-heading-lg">
          {archetype.name}
        </h3>
        <p className="mn-preview-measure">{archetype.purpose}</p>
      </header>
      <StructureFacts structure={archetype} />
      <SpecDisclosure id={`${id}-regions`} label="Regions and wireframe" count={plural(archetype.regions.length, 'region')}>
        <StructureRegions structure={archetype} name={archetype.name} />
      </SpecDisclosure>
      {archetype.variants?.map((variant) => (
        <VariantSection key={variant.id} archetype={archetype} variant={variant} />
      ))}
    </article>
  );
}

export function ArchetypesSection() {
  return (
    <Section
      id="archetypes"
      title="Archetypes at a glance"
      lead="The index: one line per archetype. Pick the archetype that matches the page's job, then a variant when one fits: a variant changes the layout, regions, primary action, input route or states and inherits the rest. Each variant below lists its changes and folds its resolved structure."
    >
      <SpecTable
        caption={`${archetypes.length} archetypes`}
        wide
        head={['Archetype', 'Actors', 'Layout', 'Density', 'Primary action', 'Variants', 'Blueprints']}
        rows={archetypes.map((archetype) => [
          <a key="name" className="mn-link" href={`#${archetypeAnchor(archetype)}`}>
            {archetype.name}
          </a>,
          archetype.actors.join(', '),
          layoutName(archetype.layout),
          archetype.density,
          archetype.primaryAction,
          archetype.variants?.length ? (
            <ul key="variants" className="mn-spec-inline">
              {archetype.variants.map((variant) => (
                <li key={variant.id}>
                  <a className="mn-link" href={`#${variantAnchor(archetype, variant)}`}>
                    {variant.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            '—'
          ),
          archetype.blueprints.join(', ') || '—',
        ])}
      />
    </Section>
  );
}

export function ArchetypeArticles() {
  return (
    <>
      {archetypes.map((archetype) => (
        <ArchetypeArticle key={archetype.id} archetype={archetype} />
      ))}
    </>
  );
}

export function ConventionsSection() {
  return (
    <Section
      id="conventions"
      title="Conventions"
      lead="Cross-cutting page rules every new page follows, each traced to the brief, the research or the studio review."
    >
      <SpecTable
        caption={`${conventions.length} page conventions`}
        wide
        head={['Concern', 'Rule', 'Source']}
        rows={conventions.map((convention) => [convention.concern, convention.rule, convention.source])}
      />
    </Section>
  );
}
