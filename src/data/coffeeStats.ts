/**
 * Coffee stats' arithmetic (design/visual/delivery/phase-2/coffee-stats-
 * periods; Uryu, 2026-12-16; todo.md T-24). Pure: CoffeeStatsScreen reads
 * the cups (repository.ts listCups) and draws what this returns.
 *
 * The rules (the brief of 2026-12-16):
 *   - Every cup counts by when it was drunk (logged_at), in local calendar
 *     days; back-dated cups count on their day. Counts of records: Taste
 *     DNA's reset_at doesn't apply.
 *   - A period is a calendar month, a calendar year, or all time.
 *   - Cups: every cup in the period, rated or not. Days logged: the calendar
 *     days with at least one cup. Rated 4★ & up: cups rated 4 or 5.
 *   - Coffee mix: cups by category (I made it, Barista, Packaged), each
 *     with its share of the period's cups.
 *   - My ratings: rated cups only, 5 down to 1, and their average.
 *   - Most logged: the bean, the brewer, the café and the packaged coffee
 *     logged most in the period; a tie goes to the one logged most recently.
 *     "Tried": how many different ones of that kind (All time shows it).
 *       bean      I made it cups with a bean: the coffee (its copied name
 *                 and roaster, any case), so the same coffee bought twice
 *                 is one entry, as Try next's "a bean to buy again". Its
 *                 picture is the bag of its latest cup.
 *                 TODO(Design): the board's eyebrow says "Bean bag"; per
 *                 physical bag (bag_id) would split a coffee bought again.
 *       brewer    I made it cups with a brewer: by the gear row (brewer_id),
 *                 else by the name as written (gear removed since)
 *       cafe      Barista cups with a café: by the place, else its name
 *       packaged  Packaged cups with a name: the name, any case
 *     Cups with nothing to name in a kind don't count in it.
 */

export type StatsMode = 'made_it' | 'barista' | 'packaged';
export const STATS_MODES: readonly StatsMode[] = ['made_it', 'barista', 'packaged'];

/** The fields of a listCups row these rules read. */
export type StatsCup = {
  id: number;
  logged_at: number;
  rating: number | null;
  mode: StatsMode;
  bag_id: number | null;
  bean_name: string | null;
  bean_roaster: string | null;
  brewer_id: number | null;
  brew_method: string | null;
  place_id: number | null;
  place_name: string | null;
  product_name: string | null;
};

export type Scope = 'month' | 'year' | 'all';

/** A local calendar date's parts; month 0–11. */
export function dayParts(ms: number): { y: number; m: number; d: number } {
  const date = new Date(ms);
  return { y: date.getFullYear(), m: date.getMonth(), d: date.getDate() };
}

/** The cups in a period: a month (y, m), a year (y) or all of them. */
export function cupsIn<T extends StatsCup>(cups: readonly T[], scope: Scope, y: number, m: number): T[] {
  if (scope === 'all') return [...cups];
  return cups.filter((c) => {
    const p = dayParts(c.logged_at);
    return p.y === y && (scope === 'year' || p.m === m);
  });
}

export type Summary = { cups: number; days: number; rated4: number };

export function summarise(cups: readonly StatsCup[]): Summary {
  const days = new Set(cups.map((c) => {
    const p = dayParts(c.logged_at);
    return `${p.y}-${p.m}-${p.d}`;
  }));
  return { cups: cups.length, days: days.size, rated4: cups.filter((c) => c.rating != null && c.rating >= 4).length };
}

export type Mix = Record<StatsMode, number>;

export function mixOf(cups: readonly StatsCup[]): Mix {
  const mix: Mix = { made_it: 0, barista: 0, packaged: 0 };
  for (const c of cups) if (c.mode in mix) mix[c.mode] += 1;
  return mix;
}

/** A share as the board writes it: one decimal at most ("66.7%", "100%", "0%"). */
export function sharePercent(n: number, total: number): string {
  if (!total) return '0%';
  return `${Number(((100 * n) / total).toFixed(1))}%`;
}

export type Ratings = {
  /** Cups at each star, 5 first: counts[0] is 5★. */
  counts: number[];
  /** Rated cups. */
  rated: number;
  /** Their average, or null with none rated. */
  average: number | null;
};

export function ratingsOf(cups: readonly StatsCup[]): Ratings {
  const counts = [0, 0, 0, 0, 0];
  let sum = 0;
  let rated = 0;
  for (const c of cups) {
    if (c.rating == null || c.rating < 1 || c.rating > 5) continue;
    counts[5 - c.rating] += 1;
    sum += c.rating;
    rated += 1;
  }
  return { counts, rated, average: rated ? sum / rated : null };
}

/** The average as shown: one decimal ("3.2", "4.0"). */
export const formatAverage = (avg: number) => avg.toFixed(1);

export type MostKind = 'bean' | 'brewer' | 'cafe' | 'packaged';
export const MOST_KINDS: readonly MostKind[] = ['bean', 'brewer', 'cafe', 'packaged'];

export type MostEntry = {
  kind: MostKind;
  /** What groups the cups (see the rules above). */
  key: string;
  /** The name as the latest of its cups spells it. */
  name: string;
  /** Its cups in the period, newest first. */
  cups: number[];
  /** Different ones of this kind in the period. */
  tried: number;
  /** The latest cup's bag (bean) or brewer (brewer) row, for its picture. */
  ref: number | null;
};

const lower = (s: string) => s.trim().toLowerCase();

/** The kind's key and name for a cup, or null when the cup names nothing of this kind. */
function keyOf(kind: MostKind, c: StatsCup): { key: string; name: string; ref: number | null } | null {
  switch (kind) {
    case 'bean':
      if (c.mode !== 'made_it' || !c.bean_name?.trim()) return null;
      return { key: `${lower(c.bean_name)}|${lower(c.bean_roaster ?? '')}`, name: c.bean_name.trim(), ref: c.bag_id };
    case 'brewer':
      if (c.mode !== 'made_it' || !c.brew_method?.trim()) return null;
      return { key: c.brewer_id != null ? `id:${c.brewer_id}` : `name:${lower(c.brew_method)}`, name: c.brew_method.trim(), ref: c.brewer_id };
    case 'cafe':
      if (c.mode !== 'barista' || !c.place_name?.trim()) return null;
      return { key: c.place_id != null ? `id:${c.place_id}` : `name:${lower(c.place_name)}`, name: c.place_name.trim(), ref: null };
    case 'packaged':
      if (c.mode !== 'packaged' || !c.product_name?.trim()) return null;
      return { key: lower(c.product_name), name: c.product_name.trim(), ref: null };
  }
}

/** Newest first: by when drunk, then by insertion (listCups' order). */
const newestFirst = (a: StatsCup, b: StatsCup) => b.logged_at - a.logged_at || b.id - a.id;

/** The most logged of each kind, in MOST_KINDS order; a kind with no cups is left out. */
export function mostLogged(cups: readonly StatsCup[]): MostEntry[] {
  const sorted = [...cups].sort(newestFirst);
  const out: MostEntry[] = [];
  for (const kind of MOST_KINDS) {
    // Insertion order is newest first, so the first group to reach the top
    // count is the one logged most recently: the tie-break.
    const groups = new Map<string, MostEntry>();
    for (const c of sorted) {
      const k = keyOf(kind, c);
      if (!k) continue;
      const g = groups.get(k.key);
      if (g) g.cups.push(c.id);
      else groups.set(k.key, { kind, key: k.key, name: k.name, cups: [c.id], tried: 0, ref: k.ref });
    }
    let best: MostEntry | null = null;
    for (const g of groups.values()) if (!best || g.cups.length > best.cups.length) best = g;
    if (best) out.push({ ...best, tried: groups.size });
  }
  return out;
}

/** The cups of one Most logged entry (its key), newest first. */
export function cupsOfEntry<T extends StatsCup>(cups: readonly T[], kind: MostKind, key: string): T[] {
  return cups.filter((c) => keyOf(kind, c)?.key === key).sort(newestFirst);
}

/** Cups per day of a month: index 1–31 (0 unused). */
export function cupsByDay(cups: readonly StatsCup[], y: number, m: number): number[] {
  const out = new Array(daysInMonth(y, m) + 1).fill(0);
  for (const c of cups) {
    const p = dayParts(c.logged_at);
    if (p.y === y && p.m === m) out[p.d] += 1;
  }
  return out;
}

export const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

/** Monday-first column of a month's 1st: 0 = Monday … 6 = Sunday. */
export const mondayOffset = (y: number, m: number) => (new Date(y, m, 1).getDay() + 6) % 7;

/** The heat step of a day's cups: 0 none, 1, 2, 3 for three or more. */
export const heatStep = (n: number) => Math.min(n, 3);

export type YearRow = { year: number; total: number; mix: Mix };

/** Every year from the first cup's to `nowYear`, newest first, each with its cups by category (years with none included). */
export function byYear(cups: readonly StatsCup[], nowYear: number): YearRow[] {
  const first = firstCup(cups);
  if (!first) return [];
  const from = Math.min(dayParts(first.logged_at).y, nowYear);
  const to = Math.max(nowYear, ...cups.map((c) => dayParts(c.logged_at).y));
  const rows: YearRow[] = [];
  for (let year = to; year >= from; year -= 1) {
    const inYear = cupsIn(cups, 'year', year, 0);
    rows.push({ year, total: inYear.length, mix: mixOf(inYear) });
  }
  return rows;
}

/** The first cup logged (by when drunk, then by insertion), or null. */
export function firstCup<T extends StatsCup>(cups: readonly T[]): T | null {
  let first: T | null = null;
  for (const c of cups) if (!first || c.logged_at < first.logged_at || (c.logged_at === first.logged_at && c.id < first.id)) first = c;
  return first;
}
