// Performance profile: phones & tablets (touch screens) and low-power devices get a lighter
// render path — same look, far less GPU/CPU work — so every animation stays smooth.
const mm = (q) => typeof window !== 'undefined' && window.matchMedia?.(q).matches
const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4
const memory = typeof navigator !== 'undefined' ? navigator.deviceMemory || 4 : 4

export const TOUCH = !!mm('(pointer: coarse)')
export const LITE = TOUCH || cores <= 4 || memory <= 4
/** Canvas pixel ratio: sharp but not wasteful (a 3x phone screen doesn't need 3x canvases). */
export const DPR = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, LITE ? 1.5 : 2)
/** Multiply particle counts by this on light devices. */
export const FX = LITE ? 0.55 : 1

if (typeof document !== 'undefined' && LITE) document.documentElement.classList.add('lite')
