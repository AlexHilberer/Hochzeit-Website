// Easter egg for guests who open the developer console.
import { api, errorText } from './api.js';

const WEDDING = new Date('2027-08-21T14:00:00+02:00');
const GOLD = 'color:#d2b072';
const MUTED = 'color:#9a8a74';
const ERROR = 'color:#ffb4a6';
const FIREWORKS_FLAG = 'feuerwerk';

const DIAMOND = String.raw`
              *   .   *
                 /_\
                 \ /`;
const RINGS = String.raw`
          .-~~~~~-V-.     .-~~~~~~~-.
        .'           '. .'           '.
       /               X               \
      |               / \               |
      |              |   |              |
      |               \ /               |
       \               X               /
        '.           .' '.           .'
          '-.......-'     '-.......-'
`;

function timeLeft() {
  const seconds = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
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
  const { tage, stunden, minuten, sekunden } = timeLeft();
  console.log(`%c${tage} Tage, ${stunden} Std, ${minuten} Min, ${sekunden} Sek`, `${GOLD};font-size:16px`);
  return Date.now() >= WEDDING ? 'Heute ist der Tag! 🥂' : '⏳';
};

window.login = (username, password) => {
  if (!username || !password) {
    console.log('%cAufruf: login("benutzername", "passwort") – die Daten stehen auf eurer Einladung.', MUTED);
    return '🔑';
  }
  api('login', { method: 'POST', body: { username, password } }).then(async (result) => {
    if (!result.ok) {
      console.log(`%c✗ ${errorText(result)}`, ERROR);
      return;
    }
    const { data } = await api('rsvp');
    console.log(`%c✓ Willkommen, ${data.invitation.displayName}! Jetzt mal feuerwerk() probieren.`, `${GOLD};font-size:14px`);
  });
  return '🔑 …';
};

window.feuerwerk = () => {
  api('rsvp').then(async (result) => {
    if (!result.ok) {
      console.log('%c🔒 Nur für Gäste. Erst login("benutzername", "passwort").', ERROR);
      return;
    }
    sessionStorage.setItem(FIREWORKS_FLAG, 'an');
    (await import('./fireworks.js')).startFireworks();
    console.log('%c🎆 Läuft, bis ihr den Tab schließt. Mit ruhe() wieder aus.', `${GOLD};font-size:14px`);
  });
  return '🎆 …';
};

window.ruhe = () => {
  sessionStorage.removeItem(FIREWORKS_FLAG);
  import('./fireworks.js').then((module) => module.stopFireworks());
  return '🌙';
};

if (sessionStorage.getItem(FIREWORKS_FLAG)) import('./fireworks.js').then((module) => module.startFireworks());

console.log(`%c${DIAMOND}%c${RINGS}`, 'color:#fffaf0;font-family:monospace;line-height:1.1', `${GOLD};font-family:monospace;line-height:1.1`);
console.log('%cLena & Alexander', `${GOLD};font-family:Georgia,serif;font-size:28px;font-style:italic`);
console.log(
  '%cNa, F12 gedrückt? 👀 Dann seid ihr hier genau richtig.\n\n%c  hochzeit()                      %calles Wichtige als Tabelle\n%c  countdown()                     %cwie lange noch?\n%c  login("benutzer", "passwort")   %cfür Gäste – und dann? Lasst euch überraschen.',
  'font-size:14px', GOLD, MUTED, GOLD, MUTED, GOLD, MUTED,
);
