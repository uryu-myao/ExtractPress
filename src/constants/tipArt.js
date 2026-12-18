/**
 * Buy me a coffee's drawings (phase-2 coffee-tips-classic, 2026-12-17;
 * design/visual/delivery/phase-2/coffee-tips-classic/art). Transparent PNGs
 * at @2x / @3x, in their own inks (no tint), each on its own canvas with the
 * canvas's clear margin kept.
 *   offer        the cup on its saucer over the tips, 224 (184 compact)
 *   drip / pourover / beans   a tip's drawing, 48, in its row and receipt
 *   cheers       the thank-you's still: the last frame, for Reduce Motion
 *   toast        the thank-you's layers, every one on the same 300 canvas,
 *                bottom to top: sun (the fixed gold ring), each side's cup,
 *                mask (the cup's opening, its alpha clips the coffee) and
 *                coffee, then rays. The composites with the coffee already
 *                in the cup (b2-cheers-left / -right) are not used: turning
 *                them would tip the coffee with the cup.
 */
export const TIP_ART = {
  offer: require('../../assets/tips/b2-offer.png'),
  drip: require('../../assets/tips/b2-drip.png'),
  pourover: require('../../assets/tips/b2-pourover.png'),
  beans: require('../../assets/tips/b2-beans.png'),
  cheers: require('../../assets/tips/b2-cheers.png'),
};

export const TOAST_ART = {
  sun: require('../../assets/tips/b2-cheers-sun.png'),
  rays: require('../../assets/tips/b2-cheers-rays.png'),
  left: {
    cup: require('../../assets/tips/b2-cheers-left-cup.png'),
    mask: require('../../assets/tips/b2-cheers-left-mask.png'),
    coffee: require('../../assets/tips/b2-cheers-left-coffee.png'),
  },
  right: {
    cup: require('../../assets/tips/b2-cheers-right-cup.png'),
    mask: require('../../assets/tips/b2-cheers-right-mask.png'),
    coffee: require('../../assets/tips/b2-cheers-right-coffee.png'),
  },
};
