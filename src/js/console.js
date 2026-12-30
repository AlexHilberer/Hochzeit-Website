// Easter egg for guests who open the developer console.
const WEDDING = new Date('2027-08-21T14:00:00+02:00');
const GOLD = 'color:#d2b072';
const MUTED = 'color:#9a8a74';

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

console.log(`%c${DIAMOND}%c${RINGS}`, 'color:#fffaf0;font-family:monospace;line-height:1.1', `${GOLD};font-family:monospace;line-height:1.1`);
console.log('%cLena & Alexander', `${GOLD};font-family:Georgia,serif;font-size:28px;font-style:italic`);
console.log(
  '%cNa, F12 gedrückt? 👀 Dann seid ihr hier genau richtig.\n\n%c  hochzeit()   %calles Wichtige als Tabelle\n%c  countdown()  %cwie lange noch?',
  'font-size:14px', GOLD, MUTED, GOLD, MUTED,
);
