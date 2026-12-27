// System notifications for break reminders and Posture Guard nudges.
// Phones only show notifications through the service worker: Chrome on Android
// throws on `new Notification()`, so the service worker path comes first.
const ICON = './icon-192.png';
const BADGE = './badge-96.png';

const isIOS = () => typeof navigator !== 'undefined'
  && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const isStandalone = () => (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

// 'granted' | 'denied' | 'default' | 'ios-home-screen' (iPhone outside a Home Screen app) | 'unsupported'
export function notifyState() {
  if (typeof window === 'undefined') return 'unsupported';
  if (!('Notification' in window)) return isIOS() && !isStandalone() ? 'ios-home-screen' : 'unsupported';
  return Notification.permission;
}

export async function askToNotify() {
  try { return await Notification.requestPermission(); } catch (e) { return 'denied'; }
}

// Shows a notification. `url` is the screen to open when it is tapped, e.g. './#/move'.
export async function notify(title, { body = '', tag = 'ctrlmove', url = './#/home', vibrate, silent = false } = {}) {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return false;
  const options = { body, tag, renotify: true, icon: ICON, badge: BADGE, silent, data: { url } };
  if (vibrate && !silent) options.vibrate = vibrate;
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) { await reg.showNotification(title, options); return true; }
  } catch (e) { /* fall back to a page notification below */ }
  try {
    const n = new Notification(title, options);
    n.onclick = () => { window.focus(); location.hash = url.split('#')[1] || '/home'; n.close(); };
    return true;
  } catch (e) {
    return false;
  }
}
