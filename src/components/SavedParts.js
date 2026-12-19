import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, component, layout, shape } from '../theme/tokens';
import Button from './base/Button';
import Glyph from './base/Glyph';
import Text from './base/Text';

/**
 * What both Saved pages share (the first cup's, phase-2 saved-ab, and the
 * everyday one, saved-daily; 2026-12-18):
 *   SavedDateline  "CUP 16 · LOGGED 19:28" (brandCaps, accent; the cup's
 *                  own number, two digits at least, and its logged time)
 *                  between two short gold rules
 *   RatingStars    the cup's rating, filled stars in icon.rating and the
 *                  rest as outlines; `small` for a short phone (saved-daily)
 *   SavedFooter    pinned under the page on the raised surface, a box rule
 *                  above it: Back to home (primary) · See this record
 */
const F = component.savedFirst;
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export const loggedTime = (cup) => timeFormat.format(new Date(cup.logged_at));

export function SavedDateline({ n, cup }) {
  const logged = loggedTime(cup);
  return (
    <View style={styles.dateline} accessible accessibilityLabel={`Cup ${n}, logged ${logged}`}>
      <View style={styles.rule} />
      <Text variant="brandCaps" color="accent">
        {`Cup ${String(n).padStart(2, '0')} · Logged ${logged}`}
      </Text>
      <View style={styles.rule} />
    </View>
  );
}

export function RatingStars({ rating, small = false }) {
  const S = small ? component.savedDaily.cup.starsCompact : F.card.stars;
  return (
    <View style={[styles.stars, { gap: S.gap }]} accessible accessibilityLabel={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        n <= rating ? (
          <Glyph key={n} name="star" token={{ size: S.size, color: color.icon.rating }} filled />
        ) : (
          <Glyph key={n} name="star" token={S.starEmpty} color={F.card.stars.emptyColor} />
        )
      )}
    </View>
  );
}

export function SavedFooter({ compact, onHome, onSeeRecord }) {
  const insets = useSafeAreaInsets();
  return (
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
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingHorizontal: layout.gutter,
    backgroundColor: color.surface.raised,
    borderTopWidth: shape.borderWidth.box,
    borderTopColor: color.border.container,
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
  stars: {
    flexDirection: 'row',
  },
});
