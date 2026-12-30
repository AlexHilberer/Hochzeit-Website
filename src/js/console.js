// Easter egg for guests who open the developer console.
import { api, errorText } from './api.js';

const WEDDING = new Date('2027-08-21T14:00:00+02:00');
const DAY_AFTER_WEDDING = new Date('2027-08-22T00:00:00+02:00');
const GOLD = 'color:#d2b072';
const MUTED = 'color:#9a8a74';
const BANNER = 'background:#3a2618;color:#f3d9a4;font-size:18px;font-weight:bold;line-height:2;padding:0 14px;border:2px solid #d2b072;border-radius:6px';
const ERROR = 'color:#ffb4a6';
const EFFECTS = { feuerwerk: ['./fireworks.js', '🎆'], party: ['./party.js', '🪩'] };
const stopEffects = {};

const DIAMOND = String.raw`
       *  .  *
         /\
        /__\
        \  /
         \/`;
const RINGS = String.raw`
     .-~~~~~~~-.-~~~~~~~-.
   .':::::::::::'.::::::::'.
  /::::.-~~~-.::::\~~~-.::::\
 |::::/    |::\::::|    \::::|
 |::::|    |::|::::|    |::::|
 |::::\    |::::\::|    /::::|
  \::::'-...\::::'-...-'::::/
   '.::::::::'.:::::::::::.'
     '-.......-'-.......-'
`;

function timeLeft() {
  const seconds = Math.floor((WEDDING - Date.now()) / 1000);
  return {
    tage: Math.floor(seconds / 86400),
    stunden: Math.floor((seconds % 86400) / 3600),
    minuten: Math.floor((seconds % 3600) / 60),
    sekunden: seconds % 60,
  };
}

window.hochzeit = () => {
  console.table({
    paar: 'Lena & Alexander',
    datum: WEDDING.toLocaleDateString('de-DE', { dateStyle: 'full' }),
    trauung: 'Losheim am See (Mitlosheim)',
    feier: 'Weiskirchen',
    status: 'deployed with ❤️',
  });
  return '💍';
};

window.countdown = () => {
  if (Date.now() >= DAY_AFTER_WEDDING) return 'Wir haben geheiratet – danke, dass ihr dabei wart! 💍';
  if (Date.now() >= WEDDING) return 'Heute ist der große Tag! 💍';
  const { tage, stunden, minuten, sekunden } = timeLeft();
  console.log(`%c${tage} Tage, ${stunden} Std, ${minuten} Min, ${sekunden} Sek`, `${GOLD};font-size:16px`);
  return '⏳';
};

const hintAtEffects = () => console.log('%c🥂 Was wäre eine Hochzeit ohne feuerwerk() … oder ohne party()?', BANNER);

window.login = (username, password) => {
  if (!username || !password) {
    console.log('%clogin("benutzername", "passwort")', MUTED);
    return '🔑';
  }
  api('login', { method: 'POST', body: { username, password } }).then((result) => {
    if (!result.ok) {
      console.log(`%c✗ ${errorText(result)}`, ERROR);
      return;
    }
    console.log('%c✓ Willkommen!', BANNER);
    hintAtEffects();
  });
  return '🔑';
};

for (const [name, [path, emoji]] of Object.entries(EFFECTS)) {
  window[name] = () => {
    if (stopEffects[name]) {
      stopEffects[name]();
      delete stopEffects[name];
      return '🌙';
    }
    api('rsvp').then(async (result) => {
      if (!result.ok) {
        console.log('%c🔒 Psst… nur für geladene Gäste.', ERROR);
        return;
      }
      stopEffects[name] = (await import(path)).start();
    });
    return emoji;
  };
}

console.log(`%c${DIAMOND}%c${RINGS}`, 'color:#fffaf0;font-family:monospace;line-height:1.1', `${GOLD};font-family:monospace;line-height:1.1`);
console.log('%cLena & Alexander', `${GOLD};font-family:Georgia,serif;font-size:28px;font-style:italic`);
console.log(
  '%cNa, F12 gedrückt? 👀 Dann seid ihr hier genau richtig.\n\n%c  hochzeit()                      %calles Wichtige als Tabelle\n%c  countdown()                     %cwie lange noch?\n%c  login("benutzer", "passwort")   %cnur für geladene Gäste ✨',
  'font-size:16px;font-weight:bold', `${GOLD};font-size:14px`, `${MUTED};font-size:14px`, `${GOLD};font-size:14px`, `${MUTED};font-size:14px`, `${GOLD};font-size:14px`, `${MUTED};font-size:14px`,
);

api('rsvp').then((result) => result.ok && hintAtEffects());
