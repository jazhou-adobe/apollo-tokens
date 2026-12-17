import type { CSSProperties, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { LandmarkScope } from './landmark-scope';

/*
 * Server-safe building blocks shared by the preview sections, the music and progress widgets, the blueprints, /specimen
 * and /tile. Two kinds live here:
 * - Preview layout (Section, SubSection, Frame, Illustrative): preview chrome, styled by mn-preview-* classes in
 *   preview/music-notes-preview.css. Never part of a product screen.
 * - Core components (Button … Skeleton): thin React wrappers over the mn-* classes of the five core docs
 *   (components/containers-and-primitives.md, inputs.md, navigation-and-chrome.md, overlays.md, data-display.md).
 *   State is set on ARIA or data-* attributes, never on a class.
 */

// ---------- preview layout ----------

export function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mn-preview-section" aria-labelledby={`${id}-title`}>
      <header className="mn-preview-section__head">
        <RegisterMark />
        <div className="mn-preview-stack" data-gap="tight">
          <h2 id={`${id}-title`} className="mn-preview-heading-lg">
            {title}
          </h2>
          {lead ? <p className="mn-preview-body-lg mn-preview-measure">{lead}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}

export function SubSection({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mn-preview-subsection" aria-labelledby={`${id}-title`}>
      <div className="mn-preview-subsection__head">
        <h3 id={`${id}-title`} className="mn-preview-heading-md">
          {title}
        </h3>
        {note ? <p className="mn-preview-caption mn-preview-measure">{note}</p> : null}
      </div>
      <LandmarkScope name={title}>{children}</LandmarkScope>
    </section>
  );
}

/** A blueprint frame: one page of the product in miniature, with its name. `device="phone"` holds it to a phone width. */
export function Frame({
  id,
  title,
  note,
  children,
  flush,
  device = 'desk',
}: {
  id: string;
  title: string;
  note?: ReactNode;
  children: ReactNode;
  flush?: boolean;
  device?: 'desk' | 'phone';
}) {
  return (
    <article id={id} className="mn-preview-frame" data-device={device} aria-labelledby={`${id}-title`}>
      <div className="mn-preview-frame__caption">
        <h3 id={`${id}-title`} className="mn-preview-label">
          {title}
        </h3>
        {note ? <span className="mn-preview-caption">{note}</span> : null}
      </div>
      <div className="mn-preview-frame__body" data-flush={flush ? 'true' : undefined}>
        <LandmarkScope name={title}>{children}</LandmarkScope>
      </div>
    </article>
  );
}

/** Marks fixture data so nobody reads it as a real learner, class or result. */
export function Illustrative({ children = 'Illustrative data' }: { children?: ReactNode }) {
  return (
    <span className="mn-badge" data-tone="outline">
      <Icon name="info" /> {children}
    </span>
  );
}

/** A caption naming the state shown below it ("Hover", "Disabled: reason linked"). */
export function StateLabel({ children }: { children: ReactNode }) {
  return <span className="mn-preview-state-label">{children}</span>;
}

// ---------- ornament ----------

/** Four L-shaped corner rules just outside the container. First child of a card or panel; carries no meaning. */
export function CropMarks() {
  return <span className="mn-crop-marks" aria-hidden="true" />;
}

/** A circle with a cross-hair at a section opening. */
export function RegisterMark() {
  return (
    <svg className="mn-register-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="6" />
      <path d="M12 1.5v21M1.5 12h21" />
    </svg>
  );
}

// ---------- containers ----------

export function Card({
  title,
  meta,
  badge,
  actions,
  children,
  cropped,
  current,
  headingLevel = 3,
  className,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  cropped?: boolean;
  current?: boolean;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  return (
    <div className={className ? `mn-card ${className}` : 'mn-card'} aria-current={current ? 'true' : undefined}>
      {cropped ? <CropMarks /> : null}
      {title || meta || badge ? (
        <div className="mn-card__head">
          {title ? <Heading className="mn-preview-heading-md">{title}</Heading> : null}
          {meta ? <p className="mn-preview-caption">{meta}</p> : null}
          {badge}
          {current ? <Icon name="check" /> : null}
        </div>
      ) : null}
      {children ? <div className="mn-card__body">{children}</div> : null}
      {actions ? <div className="mn-card__actions">{actions}</div> : null}
    </div>
  );
}

export function Panel({ title, description, toolbar, foot, children, cropped }: { title: ReactNode; description?: ReactNode; toolbar?: ReactNode; foot?: ReactNode; children: ReactNode; cropped?: boolean }) {
  return (
    <section className="mn-panel">
      {cropped ? <CropMarks /> : null}
      <div className="mn-panel__head">
        <div className="mn-preview-stack" data-gap="tight">
          <h3 className="mn-preview-heading-md">{title}</h3>
          {description ? <p className="mn-preview-caption">{description}</p> : null}
        </div>
        {toolbar}
      </div>
      <div className="mn-panel__body">{children}</div>
      {foot ? <div className="mn-panel__foot">{foot}</div> : null}
    </section>
  );
}

export function Shelf({ title, tools, children, busy }: { title: ReactNode; tools?: ReactNode; children: ReactNode; busy?: boolean }) {
  return (
    <section className="mn-shelf" aria-busy={busy ? 'true' : undefined}>
      <div className="mn-shelf__head">
        <RegisterMark />
        <h3 className="mn-preview-heading-md">{title}</h3>
        {tools}
      </div>
      {children}
    </section>
  );
}

export function Tray({ label, actions, sticky }: { label: ReactNode; actions?: ReactNode; sticky?: boolean }) {
  return (
    <div className="mn-tray" data-sticky={sticky ? 'true' : undefined}>
      <span className="mn-tray__label">{label}</span>
      {actions ? <div className="mn-tray__actions">{actions}</div> : null}
    </div>
  );
}

// ---------- actions ----------

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'mn-button',
  secondary: 'mn-button mn-button--secondary',
  ghost: 'mn-button mn-button--ghost',
  destructive: 'mn-button mn-button--destructive',
};

export function buttonClass(variant: ButtonVariant = 'primary') {
  return VARIANT_CLASS[variant];
}

export function Button({
  variant = 'primary',
  size,
  icon,
  kbd,
  children,
  disabledReason,
  disabledReasonId,
  busy,
  pressed,
  type = 'button',
  href,
}: {
  variant?: ButtonVariant;
  size?: 'sm' | 'lg';
  icon?: IconName;
  kbd?: string;
  children: ReactNode;
  /** Renders aria-disabled with this reason linked by aria-describedby (needs disabledReasonId). */
  disabledReason?: string;
  disabledReasonId?: string;
  busy?: boolean;
  pressed?: boolean;
  type?: 'button' | 'submit';
  href?: string;
}) {
  const content = (
    <>
      {icon ? <Icon name={pressed ? 'check' : icon} className="mn-button__icon" /> : pressed !== undefined && pressed ? <Icon name="check" className="mn-button__icon" /> : null}
      <span>{children}</span>
      {kbd ? <kbd className="mn-kbd">{kbd}</kbd> : null}
    </>
  );
  if (href) {
    return (
      <a className={VARIANT_CLASS[variant]} data-size={size} href={href}>
        {content}
      </a>
    );
  }
  return (
    <>
      <button
        type={type}
        className={VARIANT_CLASS[variant]}
        data-size={size}
        aria-disabled={disabledReason ? 'true' : undefined}
        aria-describedby={disabledReason ? disabledReasonId : undefined}
        aria-busy={busy ? 'true' : undefined}
        aria-pressed={pressed}
      >
        {content}
      </button>
      {disabledReason && disabledReasonId ? (
        <span id={disabledReasonId} className="mn-preview-caption">
          {disabledReason}
        </span>
      ) : null}
    </>
  );
}

export function IconButton({ icon, label, size }: { icon: IconName; label: string; size?: 'sm' | 'lg' }) {
  return (
    <button type="button" className="mn-icon-button" aria-label={label} title={label} data-size={size}>
      <Icon name={icon} />
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="mn-kbd">{children}</kbd>;
}

// ---------- feedback ----------

export type AlertTone = 'info' | 'success' | 'warning' | 'destructive';
const ALERT_ICON: Record<AlertTone, IconName> = { info: 'info', success: 'check', warning: 'warning', destructive: 'close' };

export function Alert({ tone = 'info', title, children, action, role = 'status' }: { tone?: AlertTone; title: string; children?: ReactNode; action?: ReactNode; role?: 'status' | 'alert' }) {
  return (
    <div className="mn-alert" data-tone={tone === 'info' ? undefined : tone} role={role}>
      <span className="mn-alert__mark">
        <Icon name={ALERT_ICON[tone]} />
      </span>
      <div className="mn-alert__body">
        <strong className="mn-preview-label">{title}</strong>
        {children ? <p>{children}</p> : null}
        {action}
      </div>
    </div>
  );
}

export function Spinner({ children }: { children: ReactNode }) {
  return (
    <span className="mn-preview-row" data-align="center" role="status">
      <svg className="mn-spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
        <path d="M12 3a9 9 0 1 1-9 9" />
      </svg>
      <span>{children}</span>
    </span>
  );
}

// ---------- chrome ----------

export type FooterLink = { label: string; href: string; external?: boolean };

const FOOTER_LINKS: FooterLink[] = [
  { label: 'Help', href: '#help' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Accessibility statement', href: '#accessibility' },
  { label: 'Licences', href: '#licences' },
];

/** The page footer on learner, teacher and system pages; never on Try screens. */
export function Footer({ links = FOOTER_LINKS }: { links?: FooterLink[] }) {
  return (
    <footer className="mn-footer">
      <ul className="mn-footer__links">
        {links.map((link) => (
          <li key={link.label}>
            <a className="mn-link" href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined}>
              {link.label}
              {link.external ? (
                <>
                  <Icon name="external" />
                  <span className="mn-visually-hidden"> (opens in a new tab)</span>
                </>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
      <p className="mn-footer__note">
        Music is engraved in Bravura by Steinberg, used under the SIL Open Font License 1.1. What the microphone hears stays on this device: nothing is recorded or uploaded.
      </p>
    </footer>
  );
}

/** What is printed, whose it is and when: hidden on screen, printed above a report (foundations/print.md). */
export function PrintHeader({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <div className="mn-print-header">
      <p className="mn-print-header__title">{title}</p>
      <p className="mn-print-header__meta">{meta}</p>
    </div>
  );
}

export function Divider() {
  return <hr className="mn-divider" />;
}

export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="mn-visually-hidden">{children}</span>;
}

// ---------- inputs ----------

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mn-field">
      <label htmlFor={id} className="mn-field__label">
        {label}
        {optional ? <span className="mn-preview-caption"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mn-field__hint">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mn-field__error">
          <Icon name="close" /> {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria-describedby for a control inside Field: its hint and, when present, its error. */
export function describedBy(id: string, { hint, error }: { hint?: boolean; error?: boolean }) {
  return [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
}

/** A static (server-rendered) chip; interactive chip groups live in demos.tsx. */
export function Chip({ children, selected, glyph }: { children: ReactNode; selected?: boolean; glyph?: string }) {
  return (
    <button type="button" className="mn-chip" aria-pressed={selected ? 'true' : 'false'}>
      {selected ? <Icon name="check" /> : null}
      {glyph ? (
        <span className="font-music" aria-hidden="true">
          {glyph}
        </span>
      ) : null}
      <span>{children}</span>
    </button>
  );
}

// ---------- data display ----------

export type BadgeTone = 'outline' | 'info' | 'success' | 'warning' | 'listening' | 'milestone';

export function Badge({ tone, icon, children }: { tone?: BadgeTone; icon: IconName; children: ReactNode }) {
  return (
    <span className="mn-badge" data-tone={tone}>
      <Icon name={icon} /> {children}
    </span>
  );
}

export function Numeral({ value, size = 'md', unit }: { value: ReactNode; size?: 'xl' | 'lg' | 'md'; unit?: ReactNode }) {
  return (
    <span className="mn-numeral" data-size={size}>
      {value}
      {unit ? <span className="mn-preview-caption"> {unit}</span> : null}
    </span>
  );
}

export function Stat({ label, value, unit, size = 'lg' }: { label: string; value: ReactNode; unit?: ReactNode; size?: 'xl' | 'lg' | 'md' }) {
  return (
    <div className="mn-stat">
      <span className="mn-stat__label">{label}</span>
      <span className="mn-stat__value">
        <Numeral value={value} size={size} unit={unit} />
      </span>
    </div>
  );
}

export function Progress({ label, value, max, valueText }: { label: string; value: number; max: number; valueText: string }) {
  return (
    <div className="mn-preview-stack" data-gap="tight">
      <div className="mn-preview-row" data-justify="between">
        <span className="mn-preview-label">{label}</span>
        <span className="mn-preview-caption">{valueText}</span>
      </div>
      <div
        className="mn-progress"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        style={{ '--mn-progress-value': `${(value / max) * 100}%` } as CSSProperties}
      />
    </div>
  );
}

export function Avatar({ initials, hue = 1, size = 'md' }: { initials: string; hue?: 1 | 2 | 3 | 4 | 5; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className="mn-avatar" data-size={size} data-hue={hue} aria-hidden="true">
      {initials}
    </span>
  );
}

export function ListRow({ lead, title, meta, trail, href }: { lead?: ReactNode; title: ReactNode; meta?: ReactNode; trail?: ReactNode; href?: string }) {
  const text = (
    <span className="mn-list-row__text">
      <span>{title}</span>
      {meta ? <span className="mn-list-row__meta">{meta}</span> : null}
    </span>
  );
  return (
    <li className="mn-list-row">
      {lead ? <span className="mn-list-row__lead">{lead}</span> : null}
      {href ? (
        <a href={href}>
          {text}
        </a>
      ) : (
        text
      )}
      {trail ? <span className="mn-list-row__trail">{trail}</span> : null}
    </li>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: IconName; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mn-empty-state">
      {icon ? (
        <span className="mn-empty-state__mark" aria-hidden="true">
          <Icon name={icon} />
        </span>
      ) : null}
      <h3 className="mn-empty-state__title">{title}</h3>
      <p className="mn-empty-state__body">{children}</p>
      {action ? <div className="mn-empty-state__action">{action}</div> : null}
    </div>
  );
}

/** Loading placeholder in the final layout's shape. `shape`: text rows, a chart box, or a staff box four staff-spaces tall. */
export function Skeleton({ label, rows = 3, shape = 'rows' }: { label: string; rows?: number; shape?: 'rows' | 'chart' | 'staff' }) {
  return (
    <div className="mn-preview-stack" aria-busy="true">
      <span className="mn-preview-caption" role="status">
        {label}
      </span>
      {shape === 'rows' ? Array.from({ length: rows }, (_, index) => <span key={index} className="mn-skeleton" data-shape="row" />) : <span className="mn-skeleton" data-shape={shape} />}
    </div>
  );
}

export function Disclosure({ summary, children, open }: { summary: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details className="mn-disclosure" open={open}>
      <summary>
        <Icon name="chevron-right" />
        {summary}
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function Legend({ items }: { items: { label: string; series: 1 | 2 | 3 | 4 | 5; marker: 'circle' | 'square' | 'triangle' | 'diamond' | 'cross'; dash?: boolean }[] }) {
  return (
    <ul className="mn-legend">
      {items.map((item) => (
        <li key={item.label} className="mn-legend__key" data-series={item.series} data-marker={item.marker} data-dash={item.dash ? 'true' : undefined}>
          <svg viewBox="0 0 32 12" aria-hidden="true" focusable="false">
            <path d="M1 6h30" strokeDasharray={item.dash ? '4 3' : undefined} />
            <LegendMarker marker={item.marker} />
          </svg>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

function LegendMarker({ marker }: { marker: 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' }) {
  switch (marker) {
    case 'circle':
      return <circle cx="16" cy="6" r="3.5" />;
    case 'square':
      return <rect x="12.5" y="2.5" width="7" height="7" />;
    case 'triangle':
      return <path d="M16 2l4 7.5h-8Z" />;
    case 'diamond':
      return <path d="M16 1.5l4.5 4.5-4.5 4.5-4.5-4.5Z" />;
    default:
      return <path d="M12.5 2.5l7 7M19.5 2.5l-7 7" />;
  }
}
