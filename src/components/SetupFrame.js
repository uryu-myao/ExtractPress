import { useContext } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenBackdropContext } from '../screens/ScreenFrame';
import { color, component, layout, shape, space, textStyle } from '../theme/tokens';
import { trimToLineHeight } from './HomeStats';
import GrainTexture from './base/GrainTexture';
import IconButton from './base/IconButton';
import Text from './base/Text';

const frame = component.setupFrame;

/**
 * The boards' two sizes (phase-2 first-run-shelf, 2026-12-18): compact up
 * to welcome.compactHeight tall (375 × 812 and the SE), narrow below
 * welcome.narrowBelow wide. Welcome and both setup steps read them.
 */
export function useSetupSize() {
  const { width, height } = useWindowDimensions();
  return { compact: height <= component.welcome.compactHeight, narrow: width < component.welcome.narrowBelow };
}

/**
 * First setup's frame (phase-2 first-run-shelf, 2026-12-18): the two steps'
 * page, Gear ("Setup · 1 of 2") and Bag ("Setup · 2 of 2"), in place of
 * ScreenFrame. Nothing in it collapses: the board pins the head and the
 * foot, and only the content between them scrolls (the gear list, the bag
 * form), so Gear's tabs stay in view.
 *
 *   nav     ‹ (IconButton), then "SETUP · N OF 2" (stepCaps, accent) and its
 *           mark: two short bars, the steps done and this one in the
 *           accent, the rest border.soft. `trailing` at the right end (Gear's
 *           search). At the safe top
 *   copy    the title (setupTitle, one line, shrinking to fit) and its line
 *           (lead), both fixed
 *   body    children, filling the room left (the caller's ScrollView)
 *   footer  optional: a raised panel at the foot with a weak top rule
 *           (border.container), the gutter at its sides; the caller sets
 *           its own top room and `footerBottom` its foot (Gear keeps the
 *           home indicator's 34; Bag sits lower, as the board draws it)
 *
 * The page's ground: the grain, unless the host draws it
 * (ScreenBackdropContext, as ScreenFrame).
 */
export default function SetupFrame({ step, steps = 2, onBack, trailing, title, line, footer, footerBottom, children }) {
  const insets = useSafeAreaInsets();
  const { compact } = useSetupSize();
  const ownBackdrop = useContext(ScreenBackdropContext);
  const titleVariant = compact ? 'setupTitleCompact' : 'setupTitle';
  const trim = trimToLineHeight(textStyle[titleVariant]);
  return (
    <View style={[styles.screen, ownBackdrop && styles.ground]}>
      {ownBackdrop ? <GrainTexture /> : null}
      <View style={[styles.nav, { marginTop: Math.max(insets.top, space[20]), height: compact ? frame.nav.heightCompact : frame.nav.height }]}>
        <IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />
        <StepMark step={step} steps={steps} />
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      <View style={[styles.copy, compact ? styles.copyCompact : null]}>
        <Text variant={titleVariant} color="primary" numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header" style={{ marginVertical: trim }}>
          {title}
        </Text>
        <Text variant={compact ? 'leadCompact' : 'lead'} color="secondary" style={{ marginTop: compact ? frame.copy.lineTopCompact : frame.copy.lineTop }}>
          {line}
        </Text>
      </View>
      <View style={styles.body}>{children}</View>
      {footer ? <View style={[styles.footer, { paddingBottom: footerBottom ?? Math.max(insets.bottom, layout.screen.bottom) }]}>{footer}</View> : null}
    </View>
  );
}

/** "SETUP · 1 OF 2" and its two bars: the steps reached in the accent. */
function StepMark({ step, steps }) {
  return (
    <View style={styles.step} accessible accessibilityLabel={`Setup, step ${step} of ${steps}`}>
      <Text variant="stepCaps" color="accent">{`Setup · ${step} of ${steps}`}</Text>
      <View style={styles.bars}>
        {Array.from({ length: steps }, (_, i) => (
          <View key={i} style={[styles.bar, i > 0 && styles.barNext, i < step && styles.barOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  ground: {
    backgroundColor: color.surface.ground,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: frame.nav.gap,
    paddingHorizontal: layout.gutter,
  },
  trailing: {
    marginLeft: 'auto',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: frame.mark.gap,
  },
  bars: {
    flexDirection: 'row',
  },
  bar: {
    width: frame.mark.w,
    height: frame.mark.h,
    backgroundColor: color.border.soft,
  },
  barNext: {
    marginLeft: -frame.mark.overlap,
  },
  barOn: {
    backgroundColor: color.text.accent,
  },
  copy: {
    paddingHorizontal: layout.gutter,
    paddingTop: frame.copy.top,
    paddingBottom: frame.copy.bottom,
  },
  copyCompact: {
    paddingTop: frame.copy.topCompact,
    paddingBottom: frame.copy.bottomCompact,
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    paddingHorizontal: layout.gutter,
    backgroundColor: color.surface.raised,
    borderTopWidth: shape.borderWidth.weak,
    borderTopColor: color.border.container,
  },
});
