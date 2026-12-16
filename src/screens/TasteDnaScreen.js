import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import IconButton from '../components/base/IconButton';
import InlineAction from '../components/base/InlineAction';
import MenuRow from '../components/base/MenuRow';
import SectionLabel from '../components/base/SectionLabel';
import Text from '../components/base/Text';
import { DnaAxes, DnaStamp, dnaNoneLine } from '../components/TasteDnaCard';
import { formatDay, daysSince } from '../constants/dates';
import { axisById, STEP_WORDS, stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { useDatabase } from '../data/DatabaseProvider';
import { loadDnaPage, onCupsChanged } from '../data/repository';
import { requestDnaInfo, requestPush, requestResetDna } from '../navigation';
import { color, layout, shape, space, spacing } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * 8f — My taste DNA, pushed over the tabs and the bar (ShellStack 'dna').
 * Reached from Profile (6a's card; until 6a, the placeholder's row) and 2c's
 * "Feeds my taste DNA" (D-48).
 *
 *   header   compact, Back, "My taste DNA" in titleCaps (13 / 700 caps, as
 *            21d draws it; 2026-11-10), the state's stamp (DnaStamp: its ⓘ
 *            opens 15b's sheet, Design Round 8). 8f draws the stamp small
 *            (9px on surface.inverse); the shared stamp is kept: there is no
 *            9px style.
 *   summary  the profile in two band names, "Bright, light-bodied" (dnaSummary;
 *            Design Round 10, D12): display.lg, ink, as 8f's. None when no
 *            axis is left.
 *   meta     "From N cups · shifted N days ago" (meta, accent). The shift part
 *            only when there was one. With nothing noted, one line over it,
 *            first under the title (as 27a puts it on the card):
 *            "Rate a cup and note one taste to start." (Design Round 11, B);
 *            after a reset, "Starting again from Nov 10. …" (dnaNoneLine,
 *            Design Round 25, A1).
 *   axes     the Taste DNA card's axes in a 2px frame on raised, each with its
 *            step word in a 48 column at the right (DnaAxes bands, 31d; 41b
 *            sets it in serif italic, 6 after the ruler).
 *   Flavours I pick most  (Design Round 11, B) the top 4 flavour tags with
 *            their counts, "Peach 12", from the cups the profile counts.
 *            Heading label.caps (Design's word); tags as 8f's word tags (1.5
 *            border.muted on raised, the count in accent). Not pressable.
 *            Hidden until a tag has been picked. Alone on the page: no
 *            sub-heading (Round 11's pair assumed "What you keep saying";
 *            asked again in Design Round 18).
 *   Last shift  one line per axis that moved: "Sweetness moved from Lightly
 *            sweet to Medium sweet on Oct 17." Band names, not the mock's "low
 *            to medium" (written before the bands were). The mock's cause
 *            ("after three naturals in August") is not built: there is no rule
 *            for it, and the app doesn't guess (Uryu, 2026-10-21; Design
 *            Round 11, B). A plain section, no frame (Round 11, C).
 *   How it is built  the page's last item (InlineAction), opening 8g. No
 *            footer bar in V1 (Design Round 17, B3, 21d): a link to an
 *            explainer needn't stay in reach, and alone in a bar it looks
 *            unfinished. The bar comes back with Try next (V2), this link at
 *            its left.
 *   Reset my taste DNA  under How it is built, the page's end (moved from
 *            Profile's Taste DNA block with profile A; brief of 2026-12-16):
 *            the same row as there, red label and glyph (Design Round 24),
 *            Round 12's line, no chevron (it asks first: ResetDnaSheet), in
 *            a framed block of its own. Not drawn on an 8f board.
 *            TODO(Design): its place and frame on 8f.
 *
 * Not built:
 *   - "What you keep saying": My words' counts. Never (2026-10-31, Uryu):
 *     My words are free memos with no repeated words; Flavours I pick most
 *     carries what repeats.
 *   - the footer's "Try next" (8d): V2.
 *
 * The shift is read from the stored changes (taste-dna.md item 5), so its
 * "to" band can differ from today's: the profile is computed on read.
 */
export const cupsLabel = (n) => (n === 1 ? '1 cup' : `${n} cups`);

/** "shifted 4 days ago" (8f); 6a puts "last " before it. */
export function shiftedLabel(at) {
  const days = daysSince(at);
  return days <= 0 ? 'shifted today' : days === 1 ? 'shifted 1 day ago' : `shifted ${days} days ago`;
}

/**
 * The profile in words. TODO(Turn 30, 31d): 31d's line is adjectives per
 * axis ("Bright and sweet, light on bitterness": the two strongest and the
 * weakest noted axes), which needs a word per axis and step that no board
 * gives yet. Interim, mechanical and with no midpoint: the two strongest
 * noted axes, then the weakest when a third is noted, each as "‹step word›
 * ‹axis›" ("Bold acidity, medium body, light bitterness"). Ties keep the
 * registry's order. Null when nothing is noted.
 * merge (Profile's card, profile A, 2026-12-16): picks at the same step are
 * written once, "Bold bitterness, medium body and sweetness". 8f keeps the
 * plain form. An axis with no value is never written (no invented Medium).
 */
export function dnaSummary(dna, { merge = false } = {}) {
  const noted = TASTE_AXES.map((a) => ({ a, value: dna.axes[a.id].value }))
    .filter(({ value }) => value != null)
    .sort((x, y) => y.value - x.value);
  if (!noted.length) return null;
  const picked = noted.length > 2 ? [...noted.slice(0, 2), noted[noted.length - 1]] : noted;
  let words;
  if (merge) {
    // Profile A (2026-12-16): axes at the same step share it, "medium body and
    // sweetness". The picks and their order are the rule above; the sort puts
    // equal steps side by side, so only neighbours merge.
    const groups = [];
    for (const { a, value } of picked) {
      const step = stepWordOf(value).toLowerCase();
      const last = groups[groups.length - 1];
      if (last && last.step === step) last.axes.push(a.label.toLowerCase());
      else groups.push({ step, axes: [a.label.toLowerCase()] });
    }
    words = groups.map(({ step, axes }) => `${step} ${axes.length > 1 ? `${axes.slice(0, -1).join(', ')} and ${axes[axes.length - 1]}` : axes[0]}`);
  } else {
    words = picked.map(({ a, value }) => `${stepWordOf(value).toLowerCase()} ${a.label.toLowerCase()}`);
  }
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return words.join(', ');
}

function shiftLines(shift) {
  const day = formatDay(shift.at);
  return shift.axes.map(({ axis, from, to }) => {
    const a = axisById(axis);
    return `${a.label} moved from ${STEP_WORDS[from]} to ${STEP_WORDS[to]} on ${day}.`;
  });
}

export default function TasteDnaScreen({ onBack }) {
  const db = useDatabase();
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = () =>
      loadDnaPage(db).then(setData, (error) => {
        console.error('[dna] could not read', error);
        Alert.alert("Couldn't read your taste DNA", String(error?.message ?? error));
      });
    load();
    return onCupsChanged(load);
  }, [db]);

  const dna = data?.dna;
  const summary = dna ? dnaSummary(dna) : null;
  const meta = dna ? [`From ${cupsLabel(dna.cups)}`, data.shift ? shiftedLabel(data.shift.at) : null].filter(Boolean).join(' · ') : null;

  return (
    <ScreenFrame
      scroll
      compact
      title="My taste DNA"
      leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}
      trailing={dna ? <DnaStamp state={dna.state} onPress={() => requestDnaInfo(dna)} /> : undefined}>
      {dna ? (
        <View style={styles.body}>
          <View style={styles.head}>
            {dna.state === 'none' ? (
              <Text variant="body" color="secondary">
                {dnaNoneLine(dna)}
              </Text>
            ) : null}
            {summary ? (
              <Text variant="displayLg" color="primary">
                {summary}
              </Text>
            ) : null}
            <Text variant="meta" color="accent">
              {meta}
            </Text>
          </View>
          <View style={styles.card}>
            <DnaAxes dna={dna} bands />
          </View>
          {data.flavours.length ? (
            <View style={styles.section}>
              <Text variant="labelCaps" color="muted" accessibilityRole="header">
                Flavours I pick most
              </Text>
              <View style={styles.tags}>
                {data.flavours.map(({ name, count }) => (
                  <View key={name} style={styles.tag} accessible accessibilityLabel={`${name}, ${count}`}>
                    <Text variant="meta" color="secondary">
                      {name}
                    </Text>
                    <Text variant="meta" color="accent">
                      {String(count)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
          {data.shift ? (
            <View style={styles.section}>
              <SectionLabel variant="plain" label="Last shift" />
              {shiftLines(data.shift).map((line) => (
                <Text key={line} variant="body" color="secondary">
                  {line}
                </Text>
              ))}
            </View>
          ) : null}
          <View style={styles.howBuilt}>
            <InlineAction label="How it is built" onPress={() => requestPush({ name: 'dnaBuilt' })} />
          </View>
          <View style={styles.frame}>
            <MenuRow icon="reset" destructive chevron={false} label="Reset my taste DNA" sub="Counts from today. Older cups stay in Records." onPress={requestResetDna} />
          </View>
        </View>
      ) : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.gap.axis,
    paddingBottom: layout.screen.bottom,
  },
  howBuilt: {
    flexDirection: 'row',
  },
  // Profile's block frame: 2 border.container on raised; the row's padding is its own.
  frame: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
  },
  head: {
    gap: spacing.gap.row,
  },
  section: {
    gap: spacing.gap.row,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap.row,
  },
  // 8f's word tag: 1.5 border.muted on raised, the count beside the word.
  tag: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space[6],
    paddingVertical: space[8],
    paddingHorizontal: space[12],
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.muted,
    backgroundColor: color.surface.raised,
  },
});
