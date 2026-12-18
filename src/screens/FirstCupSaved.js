import { useContext } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FirstReading, { readingsOf, SavedLesson } from '../components/FirstReading';
import { trimToLineHeight } from '../components/HomeStats';
import SavedCupArt from '../components/SavedCupArt';
import Button from '../components/base/Button';
import DashedRule from '../components/base/DashedRule';
import Glyph from '../components/base/Glyph';
import GrainTexture from '../components/base/GrainTexture';
import Text from '../components/base/Text';
import { cupTitle } from '../constants/cups';
import { color, component, dashed, layout, shape, textStyle } from '../theme/tokens';
import { RATING_COPY } from './RecordCoffeeScreen';
import { ScreenBackdropContext } from './ScreenFrame';

/**
 * 5c for the first cup ever logged (phase-2 saved-ab, "A + B", 2026-12-18:
 * A's picture over B's Taste DNA card; saved-430.png, rating@3x.png,
 * sweetness@3x.png, 375 / 440 boards, notes.md). SavedScreen shows it in
 * place of the everyday 5c when the Record sheet's save found no cup
 * before this one (RecordDraft: countCups before the insert). The board's
 * C (the coffee voucher) waits for share cards: not built.
 *
 * Top to bottom, spread evenly over the room above the pinned footer
 * (space-evenly; it scrolls when it doesn't fit: many readings, a long
 * name, large text), on the ground with its grain:
 *   dateline   "CUP 01 · LOGGED 08:19" (brandCaps, accent; the cup's own
 *              number and logged time) between two gold rules
 *   picture    SavedCupArt: with a reading, the card's foot is a small
 *              ruler with the first reading's pin in its colour; without,
 *              the signature
 *   title      "Your first cup is in." (savedTitle, centred)
 *   card       raised, the container frame, at least minHeight so both
 *              states line up: the cup's name (cupTitle's fallbacks:
 *              "Morning cup" with no bag or gear; nothing says what's
 *              missing) with its rating words (RATING_COPY) and stars;
 *              a dashed split; then
 *                no reading   MY TASTE DNA, "What earned those stars?",
 *                             what Taste DNA is for, and the Stars /
 *                             Sliders lines. Also a cup with only flavours
 *                             or words: no axis, no reading. No empty
 *                             axes, no Early signs, no "nothing moved",
 *                             no ask to fill anything in
 *                with one     FirstReading (its stamp opens 15b's sheet)
 *   lesson     no reading: "Try it on your next cup"; with one: "How your
 *              profile grows"
 *   footer     pinned: Back to home (primary) · See this record
 *
 * Played once as it first shows (component.savedFirst.motion): the page's
 * fade is SavedScreen's; the picture rises and settles, its tick writes,
 * its rays and sparkles come in, and the reading's pins turn to their
 * colour. Words and buttons don't move, and the buttons work from the
 * first frame. `still` (Reduce Motion): the last frame at once. The sheet
 * over it and the app going to the background don't replay it: it plays
 * on mount only.
 */
const F = component.savedFirst;
const C = F.card;

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

function RatingStars({ rating }) {
  return (
    <View style={styles.stars} accessible accessibilityLabel={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        n <= rating ? (
          <Glyph key={n} name="star" token={{ size: C.stars.size, color: color.icon.rating }} filled />
        ) : (
          <Glyph key={n} name="star" token={C.stars.starEmpty} color={C.stars.emptyColor} />
        )
      )}
    </View>
  );
}

function PairLine({ glyph, strong, rest, compact }) {
  return (
    <View style={styles.pairLine}>
      <Glyph name={glyph} token={C.pairGlyph} color={color.icon.accent} />
      <Text variant={compact ? 'smallLine' : 'body'} color="secondary" style={styles.flex}>
        <Text variant={compact ? 'smallLineStrong' : 'noticeName'} color="primary">
          {strong}
        </Text>
        {rest}
      </Text>
    </View>
  );
}

export default function FirstCupSaved({ cup, n, dna, change, onHome, onSeeRecord, onStamp, still }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const compact = height <= F.compactHeight;
  const ownBackdrop = useContext(ScreenBackdropContext);
  const readings = readingsOf(change);
  const reading = readings[0] ?? null;
  const name = cupTitle(cup).title;
  const titleVariant = compact ? 'savedTitleCompact' : 'savedTitle';
  const titleTrim = trimToLineHeight(textStyle[titleVariant]);
  const headVariant = compact ? 'savedHeadlineCompact' : 'savedHeadline';
  const headTrim = trimToLineHeight(textStyle[headVariant]);
  const logged = timeFormat.format(new Date(cup.logged_at));

  return (
    <View style={styles.fill}>
      {ownBackdrop ? <GrainTexture /> : null}
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[
          styles.page,
          { paddingTop: insets.top + (compact ? F.minGapCompact : F.minGap), paddingBottom: compact ? F.minGapCompact : F.minGap, gap: compact ? F.minGapCompact : F.minGap },
        ]}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}>
        <View style={styles.dateline} accessible accessibilityLabel={`Cup ${n}, logged ${logged}`}>
          <View style={styles.rule} />
          <Text variant="brandCaps" color="accent">
            {`Cup ${String(n).padStart(2, '0')} · Logged ${logged}`}
          </Text>
          <View style={styles.rule} />
        </View>

        <View style={styles.hero}>
          <SavedCupArt width={compact ? F.hero.widthCompact : F.hero.width} reading={reading} still={still} />
        </View>

        <Text variant={titleVariant} color="primary" accessibilityRole="header" style={[styles.centred, { marginVertical: titleTrim }]}>
          Your first cup is in.
        </Text>

        <View
          style={[
            styles.card,
            compact
              ? { paddingVertical: C.vCompact, paddingHorizontal: C.hCompact, minHeight: C.minHeightCompact }
              : { paddingTop: C.v, paddingBottom: C.vBottom, paddingHorizontal: C.h, minHeight: C.minHeight },
          ]}>
          <View style={styles.cupRow}>
            <View style={styles.flex}>
              <Text variant="savedName" color="primary" numberOfLines={2}>
                {name}
              </Text>
              <Text variant="body" color="muted" style={styles.sub}>
                {RATING_COPY[cup.rating]}
              </Text>
            </View>
            <RatingStars rating={cup.rating} />
          </View>
          <View style={{ marginTop: compact ? C.splitTopCompact : C.splitTop, marginBottom: compact ? C.splitGapCompact : C.splitGap }}>
            <DashedRule token={dashed.dividerSoft} />
          </View>
          {reading ? (
            <FirstReading change={change} dnaState={dna.state} onStamp={onStamp} compact={compact} animate={!still} pinDelay={F.motion.pin.delay} />
          ) : (
            <View>
              <View style={styles.banner}>
                <Text variant="brandCaps" color="accent">
                  My taste DNA
                </Text>
              </View>
              <Text
                variant={headVariant}
                color="primary"
                style={{ marginTop: (compact ? C.headTopCompact : C.headTop) + headTrim, marginBottom: (compact ? C.headBottomCompact : C.headBottom) + headTrim }}>
                What earned those stars?
              </Text>
              <Text variant={compact ? 'leadCompact' : 'lead'} color="secondary">
                Taste DNA helps you spot what the coffees you love have in common.
              </Text>
              <View style={{ marginTop: compact ? C.pairTopCompact : C.pairTop, gap: compact ? C.pairGapCompact : C.pairGap }}>
                <PairLine glyph="star" strong="Stars" rest=" show how much you liked it." compact={compact} />
                <PairLine glyph="sliders" strong="Sliders" rest=" capture what you tasted." compact={compact} />
              </View>
            </View>
          )}
        </View>

        {reading ? (
          <SavedLesson glyph="growth" title="How your profile grows" compact={compact}>
            Cups with higher ratings carry more weight in your Taste DNA.
          </SavedLesson>
        ) : (
          <SavedLesson glyph="penLine" title="Try it on your next cup" compact={compact}>
            Rate your coffee and try the sweetness slider to start your Taste DNA.
          </SavedLesson>
        )}
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            paddingTop: compact ? F.footer.topCompact : F.footer.top,
            gap: compact ? F.footer.gapCompact : F.footer.gap,
            paddingBottom: Math.max(insets.bottom, layout.screen.bottom),
          },
        ]}>
        <Button label="Back to home" onPress={onHome} />
        <Button variant="secondary" label="See this record" onPress={onSeeRecord} />
      </View>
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
  dateline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: F.dateline.gap,
  },
  rule: {
    width: F.dateline.rule.w,
    height: F.dateline.rule.h,
    backgroundColor: F.dateline.rule.color,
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
    alignItems: 'flex-start',
    gap: F.dateline.gap,
  },
  sub: {
    marginTop: C.subTop,
  },
  stars: {
    flexDirection: 'row',
    gap: C.stars.gap,
  },
  banner: {
    minHeight: C.bannerHeight,
    justifyContent: 'center',
  },
  pairLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: C.pairGlyphGap,
  },
  footer: {
    paddingHorizontal: layout.gutter,
    backgroundColor: color.surface.raised,
    borderTopWidth: shape.borderWidth.box,
    borderTopColor: color.border.container,
  },
});
