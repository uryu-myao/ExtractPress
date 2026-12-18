import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Button from '../components/base/Button';
import DashedRule from '../components/base/DashedRule';
import Glyph from '../components/base/Glyph';
import HardShadow from '../components/base/HardShadow';
import IconButton from '../components/base/IconButton';
import Text from '../components/base/Text';
import TextLink from '../components/base/TextLink';
import { trimToLineHeight } from '../components/HomeStats';
import TipToast from '../components/TipToast';
import { TIP_ART } from '../constants/tipArt';
import { TIPS } from '../constants/tips';
import { useTips } from '../data/tips';
import { color, component, dashed, layout, motion, shadow, shape, state, textStyle } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * 6c's Buy me a coffee, pushed over the tabs and the bar (ShellStack 'tips'),
 * from Profile → Support & feedback. Phase-2 coffee-tips-classic (Design,
 * 2026-12-17; design/visual/delivery/phase-2/coffee-tips-classic: notes.md,
 * tips.html), replacing 28e / 28g's mug tile and glyph rows.
 *
 *   header      compact, Back and the title in titleCaps, as every pushed
 *               page. Back returns to Profile, from the tips and the card.
 *   offer       b2-offer (224; 184 on the compact board), still: nothing
 *               moves before a tip. "Coffee keeps me going." (tipTitle), then
 *               the lead, both the board's words.
 *   tips        A drip coffee and A pour-over; Support more shows A bag of
 *               beans where it stands, fading in over 200 (no height change),
 *               and Show less hides it at once. The screen remembers neither.
 *               Each row is one control: its drawing (48, own inks), the
 *               name, StoreKit's price after a gold rule, the price column as
 *               wide as the widest price, so the rules line up. A tap opens
 *               Apple's payment sheet at once, no confirm of ours; while it
 *               is up no row presses. Until a price is known the row shows
 *               none and doesn't press; a store that can't sell shows every
 *               row off (no fill, no shadow, quiet frame).
 *   status      one line under the tips, below a dashed soft divider, no
 *               error colour: Waiting for approval (Ask to Buy), Failed, or
 *               the store can't be reached. A cancel on Apple's sheet shows
 *               nothing and nothing plays.
 *   small print at the foot: ONE-TIME TIP · NO SUBSCRIPTION between two
 *               rules, then what a tip gets (nothing; Guideline 3.1.1) and
 *               who handles the card.
 *   thank-you   once a tip is paid and Apple's sheet has gone (the app is
 *               active again), the tips give way to the card, for good on
 *               this visit: two gold rules, the toast (TipToast, played once
 *               per tip, the still under Reduce Motion), "Thank you!", the
 *               lead, the receipt (a tick, TIP RECEIVED, the tip's drawing
 *               and name, and what was paid when that is known for sure:
 *               useTips's amount; otherwise no price), then Back to profile.
 *               It stays until left; coming back shows the two tips again.
 *               The first paid outcome is the one thanked: a second callback
 *               or a re-render never replays it. VoiceOver hears "Thank you.
 *               That's ‹a pour-over› on you."; the pictures are not read.
 *
 * The amounts on the boards are mock-ups; prices are only ever StoreKit's.
 */
const tip = component.tip;
const thanksTokens = component.tipThanks;
const revealEasing = Easing.bezier(...motion.expand.controlPoints);

const STATUS = {
  failed: "That didn't go through. Nothing was charged.",
  waiting: "Waiting for approval. It goes through once it's approved.",
  // The store couldn't be reached, or this build has no store (a development
  // build from before expo-iap): every row then shows no price, off.
  unavailable: "The App Store can't be reached right now. Try again later.",
};

/** A serif text style's box trimmed to the board's line box (§3.2). */
const trim = (variant) => trimToLineHeight(textStyle[variant]);

/** A Bag of beans, shown by Support more: 0.48 to 1 where it stands. */
function Reveal({ children }) {
  const opacity = useSharedValue(tip.reveal.from);
  useEffect(() => {
    opacity.value = withTiming(1, { duration: tip.reveal.duration, easing: revealEasing });
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Reanimated.View style={style}>{children}</Reanimated.View>;
}

function TipRow({ item, price, off, inert, priceWidth, narrow, compact, onPress }) {
  const priceVariant = narrow ? 'tipPriceCompact' : 'tipPrice';
  const canPress = !off && !inert && Boolean(price);
  return (
    <HardShadow shadow={off ? null : tip.row.shadow} style={styles.rowWrap}>
      <Pressable
        onPress={onPress}
        disabled={!canPress}
        accessibilityRole="button"
        accessibilityLabel={[item.name, off ? null : price].filter(Boolean).join(', ')}
        accessibilityState={{ disabled: off || !price, busy: inert }}
        style={({ pressed }) => [
          styles.row,
          compact && styles.rowCompact,
          narrow && styles.rowNarrow,
          off && styles.rowOff,
          pressed && canPress && styles.rowPressed,
        ]}>
        <Image source={TIP_ART[item.art]} style={styles.art} accessible={false} />
        <Text variant={narrow ? 'tipNameCompact' : 'tipName'} color={off ? 'muted' : 'primary'} style={styles.name}>
          {item.name}
        </Text>
        {price && !off ? (
          <View style={[styles.price, { minWidth: priceWidth }]}>
            <Text variant={priceVariant} color="primary" style={{ marginVertical: trim(priceVariant) }}>
              {price}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </HardShadow>
  );
}

function Offer({ prices, loading, available, busy, outcome, buy, narrow, compact }) {
  const [more, setMore] = useState(false);
  // Each price's own width, measured off screen, so the column fits the
  // widest of all three before Support more shows the third.
  const [widths, setWidths] = useState({});
  const measured = (id) => (e) => {
    const w = Math.ceil(e.nativeEvent.layout.width);
    setWidths((all) => (all[id] === w ? all : { ...all, [id]: w }));
  };
  const priceWidth = Math.max(
    narrow ? tip.price.minWidthNarrow : tip.price.minWidth,
    ...TIPS.map((t) => (widths[t.id] ?? 0) + tip.price.left + shape.borderWidth.divider)
  );

  const unavailable = !loading && (!available || TIPS.every((t) => !prices[t.id]));
  const status = unavailable ? STATUS.unavailable : outcome && outcome.kind !== 'paid' ? STATUS[outcome.kind] : null;
  const titleVariant = narrow ? 'tipTitleCompact' : 'tipTitle';
  const priceVariant = narrow ? 'tipPriceCompact' : 'tipPrice';
  const heroSize = compact ? tip.hero.sizeCompact : tip.hero.size;

  const row = (item) => (
    <TipRow
      key={item.id}
      item={item}
      price={prices[item.id]}
      off={unavailable || (!loading && !prices[item.id])}
      inert={busy != null}
      priceWidth={priceWidth}
      narrow={narrow}
      compact={compact}
      onPress={() => buy(item.id)}
    />
  );

  return (
    <>
      <View style={[styles.intro, { paddingTop: compact ? tip.hero.topCompact : tip.hero.top }]}>
        <Image source={TIP_ART.offer} style={{ width: heroSize, height: heroSize }} accessible={false} />
        <Text
          variant={titleVariant}
          color="primary"
          accessibilityRole="header"
          style={[styles.center, { marginTop: tip.title.top + trim(titleVariant), marginBottom: trim(titleVariant) }]}>
          Coffee keeps me going.
        </Text>
        <Text variant={narrow ? 'leadCompact' : 'lead'} color="secondary" style={[styles.center, styles.lead]}>
          {'Your tip helps me keep Extract Press free,\nwith no ads or accounts.'}
        </Text>
      </View>

      <View style={[styles.list, compact && styles.listCompact]}>
        {TIPS.filter((t) => !t.more).map(row)}
        {more ? <Reveal>{TIPS.filter((t) => t.more).map(row)}</Reveal> : null}
      </View>
      <View style={compact ? styles.moreCompact : styles.more}>
        <TextLink centered label={more ? 'Show less' : 'Support more'} glyph={more ? 'chevronUp' : 'chevronDown'} onPress={() => setMore((m) => !m)} />
      </View>

      {status ? (
        <View style={styles.status}>
          <DashedRule token={dashed.dividerSoft} />
          <Text variant="tipStatus" color="secondary" style={styles.center} accessibilityLiveRegion="polite">
            {status}
          </Text>
        </View>
      ) : null}

      <View style={[styles.legal, compact && styles.legalCompact]}>
        <View style={styles.legalHead}>
          <View style={styles.legalRule} />
          <Text variant="tipCaps" color="muted">
            One-time tip · No subscription
          </Text>
          <View style={styles.legalRule} />
        </View>
        <Text variant="finePrint" color="muted" style={styles.center}>
          {'No features are unlocked. Apple handles payment.\nExtract Press never sees your card details.'}
        </Text>
      </View>

      <View style={styles.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {TIPS.map((t) =>
          prices[t.id] ? (
            <Text key={t.id} variant={priceVariant} color="primary" onLayout={measured(t.id)}>
              {prices[t.id]}
            </Text>
          ) : null
        )}
      </View>
    </>
  );
}

function Thanks({ paid, narrow, compact, width, onBack }) {
  const item = TIPS.find((t) => t.id === paid.id);
  const titleVariant = narrow ? 'thanksTitleCompact' : 'thanksTitle';
  const cardH = narrow ? thanksTokens.card.hNarrow : thanksTokens.card.h;
  const toastSize = Math.min(compact ? thanksTokens.toast.sizeCompact : thanksTokens.toast.size, width - 2 * layout.gutter - 2 * (cardH + thanksTokens.card.width));
  return (
    <View style={compact ? styles.messageCompact : styles.message}>
      <View style={[styles.card, { paddingHorizontal: cardH, paddingTop: compact ? thanksTokens.card.topCompact : thanksTokens.card.top }]}>
        <View style={styles.cardInner} pointerEvents="none" />
        <View style={styles.toast}>
          <TipToast size={toastSize} />
        </View>
        <Text
          variant={titleVariant}
          color="primary"
          accessibilityRole="header"
          style={[styles.center, { marginTop: thanksTokens.title.top + trim(titleVariant), marginBottom: trim(titleVariant) }]}>
          Thank you!
        </Text>
        <Text variant={narrow ? 'leadCompact' : 'lead'} color="secondary" style={[styles.center, styles.thanksLead]}>
          {'I’m glad Extract Press is part of your day.\nYour tip helps me build what’s next.'}
        </Text>
        <View style={styles.receipt} accessible accessibilityLabel={['Tip received', item.name, paid.amount].filter(Boolean).join(', ')}>
          <Image source={TIP_ART[item.art]} style={styles.art} accessible={false} />
          <View style={styles.name}>
            <View style={styles.receiptCaps}>
              <Glyph name="tick" token={thanksTokens.receipt.tick} color={color.text.primary} />
              <Text variant="tipCaps" color="primary">
                Tip received
              </Text>
            </View>
            <Text variant="tipNameCompact" color="primary">
              {item.name}
            </Text>
          </View>
          {paid.amount ? (
            <Text variant="receiptPrice" color="primary" style={{ marginVertical: trim('receiptPrice') }}>
              {paid.amount}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.done}>
        <Button label="Back to profile" onPress={onBack} />
      </View>
    </View>
  );
}

export default function TipScreen({ onBack }) {
  const { available, prices, loading, busy, outcome, buy } = useTips();
  const { width, height } = useWindowDimensions();
  const narrow = width < tip.narrowBelow;
  const compact = height < tip.compactBelow;

  // The paid outcome the card thanks: the first one, kept for this visit.
  // It is taken once the app is active again, so Apple's sheet has gone and
  // the toast plays in full in front of the user.
  const [thanked, setThanked] = useState(null);
  useEffect(() => {
    if (thanked || outcome?.kind !== 'paid' || !TIPS.some((t) => t.id === outcome.id)) return undefined;
    const take = () => setThanked((current) => current ?? outcome);
    if (AppState.currentState === 'active') {
      take();
      return undefined;
    }
    const sub = AppState.addEventListener('change', (next) => next === 'active' && take());
    return () => sub.remove();
  }, [outcome, thanked]);

  useEffect(() => {
    const item = thanked && TIPS.find((t) => t.id === thanked.id);
    if (item) AccessibilityInfo.announceForAccessibility(`Thank you. That's ${item.onYou} on you.`);
  }, [thanked]);

  return (
    <ScreenFrame scroll compact title="Buy me a coffee" leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}>
      <View style={[styles.body, { paddingBottom: compact ? tip.bottomCompact : tip.bottom }]}>
        {thanked ? (
          <Thanks paid={thanked} narrow={narrow} compact={compact} width={width} onBack={onBack} />
        ) : (
          <Offer prices={prices} loading={loading} available={available} busy={busy} outcome={outcome} buy={buy} narrow={narrow} compact={compact} />
        )}
      </View>
    </ScreenFrame>
  );
}

const thanksCard = thanksTokens.card;
const receipt = thanksTokens.receipt;

const styles = StyleSheet.create({
  body: {
    flexGrow: 1,
  },
  center: {
    textAlign: 'center',
  },
  intro: {
    alignItems: 'center',
  },
  lead: {
    marginTop: tip.lead.top,
  },
  list: {
    marginTop: tip.list.top,
    gap: tip.list.gap,
  },
  listCompact: {
    marginTop: tip.list.topCompact,
    gap: tip.list.gapCompact,
  },
  // The shadow's 2 sits inside the column: the row is 2 narrower.
  rowWrap: {
    marginRight: tip.row.shadow.offsetX,
  },
  row: {
    minHeight: tip.row.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tip.row.gap,
    paddingVertical: tip.row.v,
    paddingLeft: tip.row.left,
    paddingRight: tip.row.right,
    borderWidth: tip.row.border,
    borderColor: color.border.strong,
    backgroundColor: color.surface.raised,
  },
  rowCompact: {
    minHeight: tip.row.minHeightCompact,
    paddingVertical: tip.row.vCompact,
  },
  rowNarrow: {
    gap: tip.row.gapNarrow,
    paddingLeft: tip.row.leftNarrow,
    paddingRight: tip.row.rightNarrow,
  },
  rowOff: {
    borderColor: tip.off.border,
    backgroundColor: 'transparent',
  },
  rowPressed: {
    backgroundColor: state.pressed.surface,
  },
  art: {
    width: tip.art,
    height: tip.art,
  },
  name: {
    flex: 1,
  },
  price: {
    minHeight: tip.price.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingLeft: tip.price.left,
    borderLeftWidth: shape.borderWidth.divider,
    borderLeftColor: tip.price.rule,
  },
  more: {
    marginTop: tip.more.top,
  },
  moreCompact: {
    marginTop: tip.more.topCompact,
  },
  status: {
    gap: tip.status.top,
  },
  legal: {
    marginTop: 'auto',
    paddingTop: tip.legal.top,
  },
  legalCompact: {
    paddingTop: tip.legal.topCompact,
  },
  legalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tip.legal.headGap,
    marginBottom: tip.legal.headBottom,
  },
  legalRule: {
    flex: 1,
    height: shape.borderWidth.divider,
    backgroundColor: tip.legal.rule,
  },
  // Off screen and unseen: only there to be measured.
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    opacity: 0,
  },
  message: {
    marginVertical: 'auto',
    paddingTop: thanksTokens.block.top,
    paddingBottom: thanksTokens.block.bottom,
  },
  messageCompact: {
    marginVertical: 'auto',
    paddingVertical: thanksTokens.block.compact,
  },
  card: {
    borderWidth: thanksCard.width,
    borderColor: thanksCard.outer,
    backgroundColor: color.surface.raised,
    overflow: 'hidden',
  },
  // The inner rule, inset from the card's outer edge (inside its own 1).
  cardInner: {
    position: 'absolute',
    top: thanksCard.inset - thanksCard.width,
    right: thanksCard.inset - thanksCard.width,
    bottom: thanksCard.inset - thanksCard.width,
    left: thanksCard.inset - thanksCard.width,
    borderWidth: thanksCard.width,
    borderColor: thanksCard.inner,
  },
  toast: {
    alignItems: 'center',
  },
  thanksLead: {
    marginTop: thanksTokens.lead.top,
    marginBottom: thanksTokens.lead.bottom,
  },
  receipt: {
    minHeight: receipt.height,
    flexDirection: 'row',
    alignItems: 'center',
    gap: receipt.gap,
    paddingBottom: receipt.bottom,
    borderTopWidth: shape.borderWidth.divider,
    borderTopColor: receipt.rule,
  },
  receiptCaps: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: receipt.tickGap,
    marginBottom: receipt.capsBottom,
  },
  // Back to profile's shadow ends in line with the card.
  done: {
    marginTop: thanksTokens.done.top,
    marginRight: shadow.primary.offsetX,
  },
});
