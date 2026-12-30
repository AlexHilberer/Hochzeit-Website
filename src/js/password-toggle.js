// Adds an eye button to every password field that shows or hides what was typed.
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';

for (const input of document.querySelectorAll('input[type="password"]')) {
  const field = document.createElement('span');
  field.className = 'password-field';
  input.replaceWith(field);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'password-toggle';
  const render = () => {
    const isHidden = input.type === 'password';
    toggle.innerHTML = isHidden ? EYE : EYE_OFF;
    toggle.setAttribute('aria-label', isHidden ? 'Passwort anzeigen' : 'Passwort verbergen');
    toggle.setAttribute('aria-pressed', String(!isHidden));
  };
  toggle.addEventListener('click', () => {
    input.type = input.type === 'password' ? 'text' : 'password';
    render();
    input.focus();
  });
  render();
  field.append(input, toggle);
}
