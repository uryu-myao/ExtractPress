import { motion } from '../theme/tokens';

/**
 * A Footer tab switch as a cross-dissolve (motion.tabSwitch; Planner,
 * 2026-11-28). One state for the pages (AppShell) and the bar's active mark
 * (FooterNav), so the two never drift apart:
 *   fade      shared { from, to, start }: the page left, the page shown, and
 *             how visible `from` was when the switch began (a switch that
 *             interrupts another starts from there, so nothing jumps)
 *   progress  shared 0 → 1 over motion.tabSwitch
 * Page i is shown at shownOf(i): `to` at progress, `from` at start ×
 * (1 − progress), every other page 0 (they are off screen anyway). No
 * queue: a new tap takes over from wherever the last one is; a page still
 * fading out from before is dropped at once.
 */
export const TAB_SWITCH = motion.tabSwitch;

export function shownOf(i, fade, progress) {
  'worklet';
  const { from, to, start } = fade.value;
  if (i === to) return progress.value;
  if (i === from) return start * (1 - progress.value);
  return 0;
}
