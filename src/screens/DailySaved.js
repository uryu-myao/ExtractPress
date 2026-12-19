import { useContext, useEffect } from 'react';
import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signed } from '../components/DnaChange';
import FirstReading, { isFirstReading, SavedLesson } from '../components/FirstReading';
import { trimToLineHeight } from '../components/HomeStats';
import { RatingStars, SavedDateline, SavedFooter } from '../components/SavedParts';
import { DnaStamp } from '../components/TasteDnaCard';
import AxisReadout, { AxisKey, AxisReadouts } from '../components/base/AxisReadout';
import DashedRule from '../components/base/DashedRule';
import Glyph from '../components/base/Glyph';
import GrainTexture from '../components/base/GrainTexture';
import ModeThumb from '../components/base/ModeThumb';
import Text from '../components/base/Text';
import { archiveLines, tidyNote } from '../constants/cups';
import { stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { changeDeltas } from '../data/tasteDna';
import { axisColor } from '../theme/axisColor';
import { color, component, dashed, layout, motion, shape, textStyle } from '../theme/tokens';
import { RATING_COPY } from './RecordCoffeeScreen';
import { ScreenBackdropContext } from './ScreenFrame';

/**
 * 5c for every cup after the first (phase-2 saved-daily, 2026-12-18;
 * daily-430.png the reference, daily-375 / 440, readings.png,
 * extended.png, the eight state boards, notes.md). SavedScreen shows it;
 * the first cup ever is FirstCupSaved.
 *
 * Top to bottom, spread evenly over the room above the pinned footer (it
 * scrolls when it doesn't fit), on the ground with its grain:
 *   dateline   SavedDateline: "CUP 16 · LOGGED 19:28", the cup's own
 *   picture    the coffee cup on its journal (assets/saved/coffee-journal,
 *              the revised drawing), 144 wide; smaller with more on the page
 *   title      "Cup saved." (savedTitle, centred)
 *   card       above the dashed split, this cup only:
 *                the mode's thumb (ModeThumb: its category icon on its
 *                tint, no photo), the name and line as Records names it
 *                (archiveLines: bag-less, Barista and Packaged fall back
 *                there), the stars and their words (RATING_COPY)
 *                tags: each axis the cup noted, "Sweetness · Medium" with
 *                its colour key (the cup's own step, not the profile's),
 *                then its flavour words. None: no row
 *                the note, the pen and My words, two lines at most (all of
 *                it is in See this record). None: no row
 *              under the split, the lasting profile: MY TASTE DNA and its
 *              stamp (15a's sheet on press), then one of
 *                no reading    the profile has no reading after this cup:
 *                              "What earned those stars?" and a line; no
 *                              stamp, no empty rulers (board 04)
 *                first reading isFirstReading (also the first after a
 *                              Reset): FirstReading, daily (board 05)
 *                the profile   every axis in the registry's order, its pin
 *                              and its step word (axisStepLarge); never
 *                              noted is the empty track. Above them, from
 *                              changeDeltas on the stored dna_change:
 *                                one change   "Sweetness +0.3" or "First
 *                                             body reading", with its key
 *                                several      "3 changes"; each changed
 *                                             row ends in its "+0.2" /
 *                                             "−0.3" / "New" in place of
 *                                             the word, the rest end empty
 *                                none (or under 0.05)  nothing: no "+0.0",
 *                                             no "nothing moved" line
 *                              and "Previous" (the ghost's key) when an
 *                              axis moved. The ghost only on moved axes.
 *   lesson     no reading: "Try it on your next cup"; first reading: "How
 *              your profile grows". The other states have none
 *   footer     SavedFooter, pinned
 *
 * The profile is the one stored with the cup (dna_change.after), or, for
 * a cup saved without one, Taste DNA as it stands; nothing is recomputed.
 *
 * Played once as it first shows (notes.md 动效): the page's fade is
 * SavedScreen's (motion.expand); the picture rises 3 at the same time;
 * then each changed pin slides from its ghost, and a new reading turns
 * from grey to its colour, all together over motion.expand (AxisReadout
 * `animate`). Pins that didn't change don't move. `still` (Reduce
 * Motion): no rise and no slide (the colour still turns, as AxisReadout
 * keeps it). The stamp's sheet and re-renders don't replay it.
 */
const ART = require('../../assets/saved/coffee-journal.png');
const F = component.savedFirst;
const D = component.savedDaily;
const expandEasing = Easing.bezier(...motion.expand.controlPoints);

function JournalArt({ width, still }) {
  const rise = useSharedValue(still ? 0 : D.hero.rise);
  useEffect(() => {
    if (!still) rise.value = withTiming(0, { duration: motion.expand.duration, easing: expandEasing });
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: rise.value }] }));
  return (
    <Reanimated.View style={[styles.hero, style]}>
      <Image source={ART} style={{ width, height: (width * D.hero.canvas.h) / D.hero.canvas.w }} resizeMode="contain" accessible={false} />
    </Reanimated.View>
  );
}

function Tag({ axis, label, tight }) {
  const T = D.tags;
  const pad = tight ? T.padTight : T.pad;
  return (
    <View style={[styles.tag, { paddingVertical: pad.v, paddingHorizontal: pad.h, gap: tight ? T.keyGapTight : T.keyGap }]}>
      {axis ? <View style={[styles.tagKey, { backgroundColor: axisColor(axis) }]} /> : null}
      <Text variant={tight ? 'meta' : 'labelChip'} color="secondary">
        {label}
      </Text>
    </View>
  );
}

export default function DailySaved({ cup, n, dna, change, still, onHome, onSeeRecord, onStamp }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const compact = height <= F.compactHeight;
  const ownBackdrop = useContext(ScreenBackdropContext);

  // The profile after this cup, as stored with it.
  const valueOf = (id) => (change ? change.after?.[id]?.value : dna.axes[id]?.value) ?? null;
  const reading = TASTE_AXES.some((a) => valueOf(a.id) != null);
  const state = !reading ? 'none' : isFirstReading(change) ? 'first' : 'profile';
  const deltas = state === 'profile' ? changeDeltas(change).filter((d) => d.kind !== 'still') : [];
  const deltaOf = (id) => deltas.find((d) => d.axis === id);
  const many = deltas.length > 1;
  const anyMoved = deltas.some((d) => d.kind === 'moved');

  const { title, source } = archiveLines(cup, null);
  const note = tidyNote(cup.note).replace(/\s+/g, ' ');
  // A first reading shows the cup's axes as the reading itself.
  const tasteTags = state === 'first' ? [] : TASTE_AXES.filter((a) => cup.axes?.[a.id] != null);
  const flavours = cup.flavours ?? [];
  const tags = tasteTags.length + flavours.length > 0;

  // The board's cases: `tight` (several changes) gives the picture and gaps
  // away first; a note tightens the gaps; `plain` (nothing under the name) opens the DNA block out.
  const tight = many;
  const close = many || Boolean(note);
  const plain = !tags && !note && !tight && state !== 'first';
  const brief = state !== 'profile';

  const heroWidth = tight ? (compact ? D.hero.widthTightCompact : D.hero.widthTight) : compact ? (state === 'first' ? D.hero.widthFirstCompact : D.hero.widthCompact) : D.hero.width;
  const headGap = tight ? (compact ? D.head.gapTightCompact : D.head.gapTight) : compact ? D.head.gapCompact : D.head.gap;
  const pageGap = brief ? (compact ? D.brief.gapCompact : D.brief.gap) : compact ? D.content.gapCompact : close ? D.content.gapTight : D.content.gap;
  const rowGap = compact
    ? plain
      ? D.rows.gapPlainCompact
      : close
      ? D.rows.gapTightCompact
      : D.rows.gapCompact
    : plain
    ? D.rows.gapPlain
    : close
    ? D.rows.gapTight
    : D.rows.gap;
  const key = tight ? 'Tight' : plain ? 'Plain' : '';
  const dnaTop = D.dna[`top${key}${compact ? 'Compact' : ''}`];
  const dnaPad = D.dna[`pad${key}${compact ? 'Compact' : ''}`];
  const bannerBottom = tight ? D.dna.bannerBottomTight : compact ? D.dna.bannerBottomCompact : D.dna.bannerBottom;
  const changesBottom = tight ? D.changes.bottomTight : compact ? D.changes.bottomCompact : D.changes.bottom;
  const titleVariant = compact ? 'savedTitleCompact' : 'savedTitle';
  const headVariant = compact ? 'savedDailyHeadlineCompact' : 'savedDailyHeadline';
  const column = { w: compact ? D.end.wCompact : D.end.w, gap: D.end.gap };

  const one = deltas.length === 1 ? deltas[0] : null;
  const oneLabel = one ? TASTE_AXES.find((a) => a.id === one.axis).label : null;

  return (
    <View style={styles.fill}>
      {ownBackdrop ? <GrainTexture /> : null}
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[
          styles.page,
          brief && styles.brief,
          {
            paddingTop: insets.top + (compact ? D.content.topCompact : D.content.top),
            paddingBottom: compact ? D.content.bottomCompact : D.content.bottom,
            gap: pageGap,
          },
        ]}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}>
        <View style={{ gap: headGap }}>
          <SavedDateline n={n} cup={cup} />
          <JournalArt width={heroWidth} still={still} />
          <Text variant={titleVariant} color="primary" accessibilityRole="header" style={[styles.centred, { marginVertical: trimToLineHeight(textStyle[titleVariant]) }]}>
            Cup saved.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            compact
              ? { paddingTop: D.card.topCompact, paddingBottom: D.card.bottomCompact, paddingHorizontal: D.card.hCompact }
              : { paddingTop: D.card.top, paddingBottom: D.card.bottom, paddingHorizontal: D.card.h },
          ]}>
          <View style={[styles.cupRow, { gap: compact ? D.cup.gapCompact : D.cup.gap }]}>
            <ModeThumb mode={cup.mode} size={compact ? D.cup.thumbCompact : D.cup.thumb} />
            <View style={styles.flex}>
              <Text variant={compact ? 'savedNameCompact' : 'savedName'} color="primary" numberOfLines={3}>
                {title}
              </Text>
              {source ? (
                <Text variant={compact ? 'smallLine' : 'body'} color="muted" numberOfLines={1} style={{ marginTop: D.cup.subTop }}>
                  {source}
                </Text>
              ) : null}
            </View>
            <View style={styles.rating}>
              <RatingStars rating={cup.rating} small={compact} />
              <Text variant={compact ? 'finePrint' : 'smallLine'} color="secondary" style={styles.right}>
                {RATING_COPY[cup.rating]}
              </Text>
            </View>
          </View>

          {tags ? (
            <View
              style={[
                styles.tags,
                { marginTop: compact ? D.tags.topCompact : D.tags.top },
                tight ? { rowGap: D.tags.gapTight.row, columnGap: D.tags.gapTight.col } : { rowGap: D.tags.gap.row, columnGap: D.tags.gap.col },
              ]}>
              {tasteTags.map((a) => (
                <Tag key={a.id} axis={a.id} label={`${a.label} · ${stepWordOf(cup.axes[a.id])}`} tight={tight} />
              ))}
              {flavours.map((w) => (
                <Tag key={w} label={w} tight={tight} />
              ))}
            </View>
          ) : null}

          {note ? (
            <View style={[styles.note, { marginTop: D.note.top, gap: D.note.gap }]}>
              <Glyph name="penLine" token={D.note.glyph} color={color.icon.accent} />
              <Text variant="note" color="secondary" numberOfLines={2} style={styles.flex}>
                {note}
              </Text>
            </View>
          ) : null}

          <View style={{ marginTop: dnaTop, marginBottom: dnaPad }}>
            <DashedRule token={dashed.dividerSoft} />
          </View>

          {state === 'first' ? (
            <FirstReading change={change} dnaState={dna.state} onStamp={onStamp} compact={compact} daily animate={!still} pinDelay={motion.expand.duration} />
          ) : (
            <View>
              <View style={[styles.banner, { marginBottom: state === 'none' ? 0 : bannerBottom }]}>
                <Text variant="brandCaps" color="accent">
                  My taste DNA
                </Text>
                {state === 'none' ? null : <DnaStamp state={dna.state} onPress={onStamp} />}
              </View>
              {state === 'none' ? (
                <>
                  <Text
                    variant={headVariant}
                    color="primary"
                    style={{ marginTop: bannerBottom + trimToLineHeight(textStyle[headVariant]), marginBottom: trimToLineHeight(textStyle[headVariant]) }}>
                    What earned those stars?
                  </Text>
                  <Text variant={compact ? 'leadCompact' : 'lead'} color="secondary" style={{ marginTop: D.dna.headBottom }}>
                    Taste DNA helps you spot what the coffees you love have in common.
                  </Text>
                </>
              ) : (
                <>
                  {deltas.length ? (
                    <View style={[styles.changes, { marginBottom: changesBottom, rowGap: D.changes.gap.row, columnGap: D.changes.gap.col }]}>
                      {many ? (
                        <Text variant="noticeName" color="primary">
                          {`${deltas.length} changes`}
                        </Text>
                      ) : (
                        <View style={[styles.delta, { gap: D.changes.keyGap }]}>
                          <AxisKey axis={one.axis} />
                          <Text variant="savedDelta" color="primary">
                            {one.kind === 'first' ? `First ${oneLabel.toLowerCase()} reading` : `${oneLabel} ${signed(one.delta)}`}
                          </Text>
                        </View>
                      )}
                      {anyMoved ? (
                        <View style={[styles.previous, { gap: D.changes.keyGap }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                          <View style={styles.previousMark} />
                          <Text variant="finePrint" color="muted">
                            Previous
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                  <AxisReadouts step column={column} gap={rowGap}>
                    {TASTE_AXES.map((axis) => {
                      const value = valueOf(axis.id);
                      const d = deltaOf(axis.id);
                      const moved = d?.kind === 'moved';
                      const said = d ? (moved ? signed(d.delta) : 'New') : null;
                      const word = stepWordOf(value);
                      return (
                        <AxisReadout
                          key={axis.id}
                          axis={axis.id}
                          value={value}
                          previous={moved ? change.before[axis.id].value : null}
                          step
                          column={column}
                          stepVariant={compact ? 'axisStepLargeCompact' : 'axisStepLarge'}
                          end={
                            many ? (
                              said ? (
                                <Text variant="savedDelta" color="primary" numberOfLines={1}>
                                  {said}
                                </Text>
                              ) : (
                                ''
                              )
                            ) : undefined
                          }
                          animate={Boolean(d) && !still}
                          animateDelay={motion.expand.duration}
                          accessibilityLabel={`${axis.label}, ${word ? word.toLowerCase() : 'not noted yet'}${said ? `, ${moved ? said.replace('−', 'minus ') : 'new reading'}` : ''}`}
                        />
                      );
                    })}
                  </AxisReadouts>
                </>
              )}
            </View>
          )}
        </View>

        {state === 'none' ? (
          <SavedLesson glyph="sliders" title="Try it on your next cup" compact={compact}>
            Use one slider to note a taste like sweetness.
          </SavedLesson>
        ) : state === 'first' ? (
          <SavedLesson glyph="growth" title="How your profile grows" compact={compact}>
            Higher ratings give a cup more weight.
          </SavedLesson>
        ) : null}
      </ScrollView>
      <SavedFooter compact={compact} onHome={onHome} onSeeRecord={onSeeRecord} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  page: {
    flexGrow: 1,
    justifyContent: 'space-evenly',
    paddingHorizontal: layout.gutter,
  },
  brief: {
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
  },
  centred: {
    textAlign: 'center',
  },
  card: {
    backgroundColor: color.surface.raised,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
  },
  cupRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    alignItems: 'flex-end',
    alignSelf: 'flex-start',
  },
  right: {
    textAlign: 'right',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: D.tags.bg,
  },
  tagKey: {
    width: D.tags.key.w,
    height: D.tags.key.h,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  banner: {
    minHeight: D.dna.bannerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previous: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  // The ghost pin's colour, as its key (4 × 14).
  previousMark: {
    width: D.changes.previous.w,
    height: D.changes.previous.h,
    backgroundColor: color.border.muted,
  },
});
