import type { Feel } from './feel';

/** The sound files, made by tools/sounds/make.mjs. Where there's more than one, they take turns, so they don't sound like a machine. */
export const SOUNDS: Record<Feel, unknown[]> = {
  tap: [require('../../assets/sounds/tap.wav')], pick: [require('../../assets/sounds/pick.wav')], tick: [require('../../assets/sounds/tick.wav')], good: [require('../../assets/sounds/good.wav')], bad: [require('../../assets/sounds/bad.wav')], turn: [require('../../assets/sounds/turn.wav')], win: [require('../../assets/sounds/win.wav')],
  deal: [require('../../assets/sounds/deal1.wav'), require('../../assets/sounds/deal2.wav'), require('../../assets/sounds/deal3.wav'), require('../../assets/sounds/deal4.wav')], flip: [require('../../assets/sounds/flip1.wav'), require('../../assets/sounds/flip2.wav'), require('../../assets/sounds/flip3.wav')],
  hit: [require('../../assets/sounds/hit1.wav'), require('../../assets/sounds/hit2.wav'), require('../../assets/sounds/hit3.wav'), require('../../assets/sounds/hit4.wav')], cup: [require('../../assets/sounds/cup1.wav'), require('../../assets/sounds/cup2.wav'), require('../../assets/sounds/cup3.wav')],
  pins: [require('../../assets/sounds/pins.wav')], bounce: [require('../../assets/sounds/bounce.wav')], putt: [require('../../assets/sounds/putt.wav')], splash: [require('../../assets/sounds/splash.wav')],
  hop: [require('../../assets/sounds/hop.wav')], star: [require('../../assets/sounds/star.wav')], break: [require('../../assets/sounds/break.wav')],
  bell: [require('../../assets/sounds/bell.wav')], whoosh: [require('../../assets/sounds/whoosh.wav')], net: [require('../../assets/sounds/net.wav')], roll: [require('../../assets/sounds/roll.wav')],
};
/** About a third: people are on a call. */
export const LEVEL = .34;
