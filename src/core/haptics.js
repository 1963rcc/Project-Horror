// One place for haptic feedback. Swap the body of `haptic` for
// Capacitor Haptics later (e.g. Haptics.impact({ style })) and every
// button in the game follows.
//
// style: 'light' (normal tap), 'soft' (locked / disabled), 'heavy' (scares)
import { load } from './storage.js?v=20261130081133';

const DURATION = { light: 12, soft: 6, heavy: 30 };

let iosSwitch = null;

export function haptic(style = 'light') {
  if (!load('vibration', true)) return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(DURATION[style] || 12);
      return;
    }
  } catch {
    /* fall through */
  }
  try {
    iosTick();
  } catch {
    /* no haptics available: fail silently */
  }
}

// iOS 18+ Safari gives a light haptic when a native <input switch> toggles.
// Clicking its label from inside a touch handler triggers it.
function iosTick() {
  if (!iosSwitch) {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;left:-100px;top:0;width:1px;height:1px;opacity:0;overflow:hidden;';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    iosSwitch = label;
  }
  iosSwitch.click();
}
