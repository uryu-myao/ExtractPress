import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BAG_ART } from '../constants/bagArt';
import { resolveTextStyle } from '../theme/fonts';
import { color, component, icon, shape, spacing, state, textStyle } from '../theme/tokens';
import { useSetupSize } from './SetupFrame';
import Badge from './base/Badge';
import Button from './base/Button';
import DotGround from './base/DotGround';
import Glyph from './base/Glyph';
import Text from './base/Text';
import TextLink from './base/TextLink';

const B = component.setupBag;

/**
 * First setup's bag step, its parts (phase-2 first-run-shelf, 2026-12-18;
 * AddBagScreen with `setup`). The screen keeps the state (the photo and its
 * lift, the label's candidates, the fields, the status); these draw it.
 */

/**
 * The photo, side by side (the board's photo row): a box on the dots at the
 * left, the ways in or what was done at the right.
 *   box     no photo: the drawn bag (B6, BAG_ART.large). A photo: the photo
 *           itself while Vision lifts it (and if it can't), then the cutout,
 *           standing a little out of the box (setupBag.photo.cutout)
 *   column  no photo: Take a photo and Choose from Photos (Button "way",
 *           with their glyphs) and "Reads the label, so you can tap instead
 *           of type." Never "Scan label". Off while a photo is prepared.
 *           A photo with candidates still to use: "FROM THE LABEL" and the
 *           candidates as chips (up to CHIPS), then Change photo · Remove;
 *           a chip fills Bean name if it's empty, else Roaster if that is
 *           (`onFill`): typed text is never replaced. Otherwise "✓ PHOTO
 *           ADDED", Change photo (the Bag photo sheet: retake, choose,
 *           remove) and Remove photo
 */
const CHIPS = 3;

export function BagPhotoRow({ photo, lift, busy, candidates, onTake, onChoose, onChange, onRemove, onFill }) {
  const { compact } = useSetupSize();
  const P = B.photo;
  const box = compact ? { width: P.wCompact, height: P.hCompact } : { width: P.w, height: P.h };
  const art = compact ? P.artCompact : P.art;
  const cutoutH = compact ? P.cutoutCompact : P.cutout;
  const cutout = lift?.uri ?? null;
  const shown = photo ? cutout ?? photo.uri : null;
  const chips = candidates.slice(0, CHIPS);
  const hint = compact ? 'finePrint' : 'smallLine';
  return (
    <View style={[styles.photoRow, { gap: compact ? P.gapCompact : P.gap, minHeight: box.height }]}>
      <View style={[styles.box, box]}>
        <DotGround half />
        {shown ? (
          <Image
            source={{ uri: shown }}
            style={cutout ? [styles.cutout, { height: cutoutH, width: box.width * 1.3, top: (box.height - cutoutH) / 2, left: -box.width * 0.15 }] : { width: box.width, height: art }}
            resizeMode="contain"
            accessibilityLabel="The bag's photo"
          />
        ) : (
          <Image source={BAG_ART.large} style={{ height: art, width: art * BAG_ART.aspect }} resizeMode="contain" accessible={false} />
        )}
      </View>
      <View style={[styles.column, { gap: compact ? P.wayGapCompact : P.wayGap }]}>
        {!photo ? (
          <>
            <Button variant="secondary" size="way" leadingIcon="photo" label="Take a photo" onPress={onTake} disabled={busy} />
            <Button variant="secondary" size="way" leadingIcon="photos" label="Choose from Photos" onPress={onChoose} disabled={busy} />
            <Text variant={hint} color="secondary" style={styles.hint}>
              Reads the label, so you can tap instead of type.
            </Text>
          </>
        ) : chips.length > 0 ? (
          <>
            <Text variant="labelEyebrow" color="muted">
              From the label
            </Text>
            <View style={styles.chips}>
              {chips.map((text) => (
                <Pressable
                  key={text}
                  onPress={() => onFill(text)}
                  accessibilityRole="button"
                  accessibilityHint="Fills the first empty field: Bean name, then Roaster"
                  style={({ pressed }) => [styles.chip, { minHeight: compact ? P.chip.minHeightCompact : P.chip.minHeight }, pressed && styles.chipPressed]}>
                  <Text variant="labelChip" color="primary" numberOfLines={1}>
                    {text}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.tools}>
              <TextLink label="Change photo" onPress={onChange} />
              <TextLink label="Remove" onPress={onRemove} accessibilityLabel="Remove photo" />
            </View>
          </>
        ) : (
          <>
            <View style={styles.added}>
              <Glyph name="tick" token={P.added.icon} color={color.icon.default} />
              <Text variant="labelEyebrow" color="primary">
                Photo added
              </Text>
            </View>
            <Button variant="secondary" size="way" leadingIcon="photo" label="Change photo" onPress={onChange} />
            <TextLink centered label="Remove photo" onPress={onRemove} />
          </>
        )}
      </View>
    </View>
  );
}

// Show what is needed before a save attempt. Reserve the tag's height so
// filling the name or picking a status never shifts the controls below it.
function SetupLabel({ label, optional, filled, missing }) {
  return (
    <View style={styles.labelRow}>
      <Text variant="labelEyebrow" color={missing ? state.error.text : 'muted'}>
        {label}
      </Text>
      <View style={filled ? styles.gone : null} importantForAccessibility={filled ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={filled}>
        <Badge label={optional ? 'Optional' : 'Required'} tone={optional ? 'optional' : 'accent'} placement="tag" />
      </View>
    </View>
  );
}

/**
 * A setup field: its label and Required or Optional tag, text in the accent (entered
 * is brown, §1) over a 1 border.medium line, ink while focused, the error
 * colour when required and missing. `name`: Bean name in the serif
 * (setupName), wrapping, a return ends it; otherwise setupField.
 */
export function SetupField({ label, optional, name, value, onChangeText, placeholder, missing, accessoryID, accessibilityLabel }) {
  const { compact } = useSetupSize();
  const [focused, setFocused] = useState(false);
  const variant = name ? (compact ? 'setupNameCompact' : 'setupName') : compact ? 'setupFieldCompact' : 'setupField';
  const pad = name ? (compact ? B.name.padCompact : B.name.pad) : compact ? B.field.padCompact : B.field.pad;
  return (
    <View style={[styles.field, focused && styles.fieldFocused, missing && styles.fieldMissing]}>
      <SetupLabel label={label} optional={optional} filled={Boolean(value.trim())} missing={missing} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={color.text.placeholder}
        selectionColor={color.caret}
        autoCorrect={false}
        multiline={name}
        submitBehavior={name ? 'blurAndSubmit' : undefined}
        returnKeyType="done"
        inputAccessoryViewID={accessoryID}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={optional ? accessibilityLabel : `${accessibilityLabel}, required`}
        style={[resolveTextStyle(textStyle[variant]), styles.input, { paddingTop: pad.top, paddingBottom: pad.bottom }]}
      />
    </View>
  );
}

/**
 * More details (the board's): closed by default, a raised box in a weak
 * frame with "More details" (boxTitle) over what is filled ("Medium roast ·
 * Ethiopia · Washed …"), or "Roast, origin, region, process and date"
 * while nothing is, and the chevron. Open: the chevron turns up and the
 * rows (Roast level, Origin, Region, Process, Date on the bag: the bag
 * form's own pickers) follow in the same frame.
 */
export function MoreDetails({ open, onToggle, summary, children }) {
  const { compact } = useSetupSize();
  const M = B.more;
  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`More details. ${summary ?? 'Roast, origin, region, process and date'}`}
        style={({ pressed }) => [
          styles.more,
          { minHeight: compact ? M.minHeightCompact : M.minHeight, paddingVertical: compact ? M.vCompact : M.v, paddingHorizontal: compact ? M.hCompact : M.h },
          pressed && styles.morePressed,
        ]}>
        <View style={styles.moreText}>
          <Text variant="boxTitle" color="primary">
            More details
          </Text>
          <Text variant={compact ? 'finePrint' : 'smallLine'} color="secondary" style={{ marginTop: M.lineTop }}>
            {summary ?? 'Roast, origin, region, process and date'}
          </Text>
        </View>
        <Glyph name={open ? 'chevronUp' : 'chevronDown'} token={component.chevron.icon} color={component.chevron.color} />
      </Pressable>
      {open ? <View style={styles.moreRows}>{children}</View> : null}
    </View>
  );
}

const STATUS = [
  { value: 'open', label: 'Open now' },
  { value: 'sealed', label: 'Keep sealed' },
];
const STATUS_NOTE = {
  none: 'Open now sets today as the opening date.',
  open: 'Opens today. We’ll pre-fill it for your next brew.',
  sealed: 'Stays on your shelf until you open it.',
};

/**
 * Bag status (save option A, bag-actions.png; decided 2026-12-18): two
 * options, one to choose, none at first (no default: opening is a choice).
 * Open now opens the bag today and makes it the next brew's bag; Keep
 * sealed puts it on the shelf unopened. Chosen: ink fill, paper text, a
 * tick. The Required tag disappears on selection. A blocked save points
 * to the two choices in the same space as the opening-date hint.
 */
export function BagStatus({ value, onChange, missing }) {
  const { compact } = useSetupSize();
  const S = B.status;
  return (
    <View>
      <SetupLabel label="Bag status" filled={value != null} missing={missing} />
      <View
        style={[styles.options, { marginTop: compact ? S.topCompact : S.top, marginBottom: compact ? S.bottomCompact : S.bottom }]}
        accessibilityRole="radiogroup"
        accessibilityLabel="Bag status, required">
        {STATUS.map((opt) => {
          const on = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={({ pressed }) => [styles.option, on ? styles.optionOn : pressed && styles.optionPressed]}>
              {on ? <Glyph name="tick" token={icon.sm} color={color.text.onInverse} /> : null}
              <Text variant="buttonWay" color={on ? 'onInverse' : 'primary'}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text variant={compact ? 'finePrint' : 'smallLine'} color={missing ? state.error.text : 'secondary'}>
        {missing ? 'Choose Open now or Keep sealed.' : STATUS_NOTE[value ?? 'none']}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cutout: {
    position: 'absolute',
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  hint: {
    maxWidth: B.photo.hintMax,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: B.photo.chipGap,
  },
  chip: {
    maxWidth: '100%',
    justifyContent: 'center',
    paddingVertical: B.photo.chip.v,
    paddingHorizontal: B.photo.chip.h,
    borderWidth: shape.borderWidth.divider,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  chipPressed: {
    backgroundColor: state.pressed.surface,
  },
  tools: {
    flexDirection: 'row',
    gap: B.photo.toolsGap,
  },
  added: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: B.photo.added.gap,
  },
  field: {
    borderBottomWidth: shape.borderWidth.divider,
    borderBottomColor: color.border.medium,
  },
  fieldFocused: {
    borderBottomColor: color.border.strong,
  },
  fieldMissing: {
    borderBottomColor: state.error.border,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.row,
  },
  gone: {
    opacity: 0,
  },
  input: {
    color: color.text.accent,
    paddingHorizontal: 0,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: B.more.gap,
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  morePressed: {
    backgroundColor: state.pressed.surface,
  },
  moreText: {
    flex: 1,
  },
  moreRows: {
    borderWidth: shape.borderWidth.weak,
    borderTopWidth: 0,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  options: {
    flexDirection: 'row',
    gap: B.status.optionGap,
  },
  option: {
    flex: 1,
    height: component.setupBag.status.height,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: B.status.tickGap,
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  optionOn: {
    backgroundColor: color.surface.inverse,
    borderColor: color.surface.inverse,
  },
  optionPressed: {
    backgroundColor: state.pressed.surface,
  },
});
