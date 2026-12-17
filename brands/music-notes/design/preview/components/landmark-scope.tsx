'use client';

import { createContext, useContext, type HTMLAttributes, type ReactNode } from 'react';

/*
 * Catalogue-only landmark naming. /design shows the same page chrome and widgets many times (a nav "Main" in every
 * blueprint frame, a "Feedback" region in every feedback state), so screen-reader landmark lists would repeat identical
 * names. Frame and SubSection open a scope named after the example and device; landmarks inside it append that scope
 * ("Main (Home · phone)"). Outside a scope, on a product page, names stay exactly as the component docs specify.
 */

const Scope = createContext<string | undefined>(undefined);

export function LandmarkScope({ name, children }: { name: string; children: ReactNode }) {
  return <Scope.Provider value={name}>{children}</Scope.Provider>;
}

/** The landmark's name, with the catalogue example appended inside a scope. */
export function useLandmarkName(name: string): string {
  const scope = useContext(Scope);
  return scope ? `${name} (${scope})` : name;
}

/** For a landmark named by its own heading: `aria-labelledby` on a product page, a scoped `aria-label` in the catalogue. */
export function useLandmarkLabel(headingId: string, headingText: string): { 'aria-labelledby'?: string; 'aria-label'?: string } {
  const scope = useContext(Scope);
  return scope ? { 'aria-label': `${headingText} (${scope})` } : { 'aria-labelledby': headingId };
}

type LandmarkProps = HTMLAttributes<HTMLElement> & {
  as: 'nav' | 'section' | 'aside' | 'div';
  /** The landmark's product name ("Main", "Breadcrumb"). With `headingId`, the visible heading's text. */
  name: string;
  /** The heading that names the landmark on a product page. */
  headingId?: string;
};

/** A landmark element for server-rendered markup: names itself from the nearest catalogue scope. */
export function Landmark({ as: Tag, name, headingId, ...rest }: LandmarkProps) {
  const scope = useContext(Scope);
  const label = headingId && !scope ? { 'aria-labelledby': headingId } : { 'aria-label': scope ? `${name} (${scope})` : name };
  return <Tag {...rest} {...label} />;
}
