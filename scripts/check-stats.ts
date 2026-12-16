// Coffee stats' rules (src/data/coffeeStats.ts; phase-2 coffee-stats-periods,
// 2026-12-16): periods by local calendar day, unrated cups counted but not
// rated, the mix and its shares, Most logged's grouping and tie-break, the
// month grid's shape and By year's years.
// Run: npm run check:stats
import {
  byYear,
  cupsByDay,
  cupsIn,
  cupsOfEntry,
  firstCup,
  heatStep,
  mixOf,
  mondayOffset,
  mostLogged,
  ratingsOf,
  sharePercent,
  summarise,
  type StatsCup,
} from '../src/data/coffeeStats.ts';

const problems: string[] = [];
const fail = (msg: string) => problems.push(msg);
const eq = (what: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};

let id = 0;
const at = (y: number, m: number, d: number, h = 9, min = 0) => new Date(y, m, d, h, min).getTime();
const cup = (when: number, over: Partial<StatsCup> = {}): StatsCup => ({
  id: ++id,
  logged_at: when,
  rating: 3,
  mode: 'made_it',
  bag_id: null,
  bean_name: null,
  bean_roaster: null,
  brewer_id: null,
  brew_method: null,
  place_id: null,
  place_name: null,
  product_name: null,
  ...over,
});

// Periods: local calendar days; 23:59 on Oct 31 is October, 00:00 Nov 1 is November.
const lateOct = cup(at(2026, 9, 31, 23, 59));
const earlyNov = cup(at(2026, 10, 1, 0, 0));
const lastYear = cup(at(2025, 11, 31, 22));
const cups = [lateOct, earlyNov, lastYear];
eq('October', cupsIn(cups, 'month', 2026, 9).map((c) => c.id), [lateOct.id]);
eq('November', cupsIn(cups, 'month', 2026, 10).map((c) => c.id), [earlyNov.id]);
eq('2026', cupsIn(cups, 'year', 2026, 0).length, 2);
eq('all', cupsIn(cups, 'all', 0, 0).length, 3);

// Summary: unrated cups count; days are distinct calendar days; 4★ & up.
const day = [
  cup(at(2026, 9, 2, 8), { rating: 5 }),
  cup(at(2026, 9, 2, 14), { rating: null }),
  cup(at(2026, 9, 3, 8), { rating: 4 }),
  cup(at(2026, 9, 4, 8), { rating: 2 }),
];
eq('summary', summarise(day), { cups: 4, days: 3, rated4: 2 });

// Ratings: unrated cups left out of the counts and the average.
const r = ratingsOf(day);
eq('rating counts', r.counts, [1, 1, 0, 1, 0]);
eq('rated', r.rated, 3);
if (r.average == null || Math.abs(r.average - 11 / 3) > 1e-9) fail(`average: ${r.average}`);
eq('no ratings', ratingsOf([cup(at(2026, 0, 1), { rating: null })]).average, null);

// Mix and shares.
const mixed = [cup(1), cup(2), cup(3, { mode: 'barista' })];
eq('mix', mixOf(mixed), { made_it: 2, barista: 1, packaged: 0 });
eq('share 2/3', sharePercent(2, 3), '66.7%');
eq('share 1/1', sharePercent(1, 1), '100%');
eq('share 0/3', sharePercent(0, 3), '0%');
eq('share 0/0', sharePercent(0, 0), '0%');

// Most logged: the bean by name + roaster in any case (two bags of one
// coffee are one); the brewer by its gear row; a tie to the latest.
const t = (d: number) => at(2026, 9, d);
const most = [
  cup(t(1), { bean_name: 'Kaldi', bean_roaster: 'A', bag_id: 1, brewer_id: 7, brew_method: 'V60' }),
  cup(t(2), { bean_name: 'kaldi ', bean_roaster: 'a', bag_id: 2, brewer_id: 7, brew_method: 'V60' }),
  cup(t(3), { bean_name: 'Guji', bean_roaster: 'B', bag_id: 3, brewer_id: 8, brew_method: 'V60' }),
  cup(t(4), { mode: 'barista', place_id: 1, place_name: 'Fuglen' }),
  cup(t(5), { mode: 'barista', place_id: 2, place_name: 'Ogawa' }),
  cup(t(6), { mode: 'packaged', product_name: 'Boss Black' }),
  cup(t(7), { mode: 'packaged', product_name: 'BOSS BLACK' }),
  cup(t(8), { mode: 'packaged', product_name: null }),
];
const entries = mostLogged(most);
eq('kinds', entries.map((e) => e.kind), ['bean', 'brewer', 'cafe', 'packaged']);
const [bean, brewer, cafe, packaged] = entries;
eq('bean', [bean.name, bean.cups.length, bean.tried, bean.ref], ['kaldi', 2, 2, 2]);
eq('brewer', [brewer.cups.length, brewer.tried, brewer.ref], [2, 2, 7]);
eq('café tie goes to the latest', [cafe.name, cafe.tried], ['Ogawa', 2]);
eq('packaged', [packaged.name, packaged.cups.length, packaged.tried], ['BOSS BLACK', 2, 1]);
eq('entry cups newest first', cupsOfEntry(most, 'bean', bean.key).map((c) => c.logged_at), [t(2), t(1)]);
eq('nothing named, no entry', mostLogged([cup(1, { mode: 'barista' })]), []);

// The month grid: Oct 2026 starts on a Thursday (Monday-first column 3);
// Feb 2021 starts on a Monday and fills four rows; Aug 2026 needs six.
eq('Oct 2026 offset', mondayOffset(2026, 9), 3);
eq('Feb 2021 offset', mondayOffset(2021, 1), 0);
eq('Aug 2026 rows', Math.ceil((mondayOffset(2026, 7) + 31) / 7), 6);
eq('by day', cupsByDay(day, 2026, 9).slice(0, 5), [0, 0, 2, 1, 1]);
eq('heat', [0, 1, 2, 3, 7].map(heatStep), [0, 1, 2, 3, 3]);

// By year: from the first cup's year to now, newest first, empty years kept.
const years = byYear([cup(at(2023, 2, 12)), cup(at(2025, 5, 1), { mode: 'packaged' })], 2026);
eq('years', years.map((y) => [y.year, y.total]), [[2026, 0], [2025, 1], [2024, 0], [2023, 1]]);
eq('year mix', years[1].mix, { made_it: 0, barista: 0, packaged: 1 });
eq('one year', byYear([cup(at(2026, 6, 1))], 2026).length, 1);
eq('no cups', byYear([], 2026), []);

// First cup: the earliest drunk, a back-dated one included; ties by insertion.
const later = cup(at(2026, 0, 2));
const backDated = cup(at(2025, 0, 2));
eq('first', firstCup([later, backDated])?.id, backDated.id);
const same = [cup(at(2024, 0, 1)), cup(at(2024, 0, 1))];
eq('first tie', firstCup([same[1], same[0]])?.id, same[0].id);

if (problems.length) {
  console.error(`check:stats — ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('check:stats — coffee stats follow their rules.');
