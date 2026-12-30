import { api, errorText } from './api.js';

api('warm-up');

const form = document.getElementById('login-form');
const errorElement = document.getElementById('login-error');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Anmelden …';
  errorElement.textContent = '';
  const result = await api('login', {
    method: 'POST',
    body: { username: form.username.value, password: form.password.value },
  });
  button.disabled = false;
  button.textContent = label;
  if (result.ok) {
    window.location.href = '/anmeldung';
  } else {
    errorElement.textContent = errorText(result);
  }
});

const countdown = document.getElementById('countdown');
const weddingDate = new Date(countdown.dataset.date);
const dayAfterWedding = new Date(weddingDate);
dayAfterWedding.setHours(24, 0, 0, 0);

function renderCountdown() {
  const remaining = weddingDate - Date.now();
  if (remaining <= 0) {
    const message = document.createElement('p');
    message.className = 'countdown-message';
    message.textContent = Date.now() < dayAfterWedding
      ? 'Heute ist der große Tag! 💍'
      : 'Wir haben geheiratet – danke, dass ihr dabei wart!';
    countdown.replaceChildren(message);
    return;
  }
  const parts = [
    [Math.floor(remaining / 86_400_000), 'Tage'],
    [Math.floor(remaining / 3_600_000) % 24, 'Stunden'],
    [Math.floor(remaining / 60_000) % 60, 'Minuten'],
  ];
  countdown.replaceChildren(...parts.map(([value, label]) => {
    const item = document.createElement('div');
    const number = document.createElement('strong');
    const text = document.createElement('span');
    number.textContent = value;
    text.textContent = label;
    item.append(number, text);
    return item;
  }));
}

renderCountdown();
setInterval(renderCountdown, 30_000);
