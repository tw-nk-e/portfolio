/**
 * Tells the site's animations when nobody is watching, so that they can stop.
 *
 * The visitor turns idle after IDLE_MS without any input, and active again on
 * the next one: a mouse move, a tap, the wheel, a key, a scroll, or coming back
 * to the tab. While idle, <html> carries a `data-idle` attribute, on which
 * app/globals.css pauses every CSS animation; scripted animations subscribe
 * through onIdleChange().
 *
 * What it covers is a tab left in front with no one at the screen: there, the
 * star field alone keeps the GPU redrawing the whole window, frame after frame.
 * A tab in the background needs none of this, the browser already stops
 * requestAnimationFrame and painting in it.
 *
 * Five minutes, so that a visitor reading a long page is never caught out: any
 * scroll starts the count again.
 *
 * One set of listeners for the whole site, however many animations subscribe,
 * and only while at least one does.
 */

const IDLE_MS = 5 * 60 * 1000;

const INPUTS = [
  'pointermove',
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
  'scroll',
];
// Capture, because `scroll` does not bubble: this way the scroll of any element
// is heard too, not only the page's (the sidebar scrolls on its own).
const LISTENER = { capture: true, passive: true };

const subscribers = new Set();
let idle = false;
let lastInput = 0;
let timer = 0;

function setIdle(value) {
  if (value === idle) return;
  idle = value;
  document.documentElement.toggleAttribute('data-idle', idle);
  for (const callback of subscribers) callback(idle);
}

// One timer per period rather than one per event: an input only moves
// `lastInput`, and the timer, when it fires, waits out whatever is left.
function check() {
  const left = IDLE_MS - (performance.now() - lastInput);
  if (left > 0) timer = setTimeout(check, left);
  else setIdle(true);
}

function onInput() {
  lastInput = performance.now();
  if (!idle) return;
  setIdle(false);
  timer = setTimeout(check, IDLE_MS);
}

function onVisibilityChange() {
  if (document.visibilityState === 'visible') onInput();
}

/** Whether the visitor is idle right now. */
export function isIdle() {
  return idle;
}

/**
 * Calls `callback(idle)` on every change, until the function it returns is
 * called.
 */
export function onIdleChange(callback) {
  if (!subscribers.size) {
    for (const type of INPUTS) {
      window.addEventListener(type, onInput, LISTENER);
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    lastInput = performance.now();
    timer = setTimeout(check, IDLE_MS);
  }
  subscribers.add(callback);

  return () => {
    subscribers.delete(callback);
    if (subscribers.size) return;
    for (const type of INPUTS) {
      window.removeEventListener(type, onInput, LISTENER);
    }
    document.removeEventListener('visibilitychange', onVisibilityChange);
    clearTimeout(timer);
    setIdle(false);
  };
}
