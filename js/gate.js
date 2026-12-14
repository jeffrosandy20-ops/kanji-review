// Entry point: show the lock screen until the password is entered, then load the app.
import { checkPassword, isUnlocked, rememberUnlock } from './lock.js';

const app = document.getElementById('app');
const start = () => import('./app.js');

if (isUnlocked(localStorage)) {
  start();
} else {
  app.innerHTML = `
    <form id="lock" class="card hero" autocomplete="off">
      <h2>Private</h2>
      <p class="muted">Enter the password to open.</p>
      <input id="pw" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Password" required>
      <p id="lockMsg" class="muted" role="alert"></p>
      <button class="primary block">Unlock</button>
    </form>`;
  const form = app.querySelector('#lock');
  const pw = app.querySelector('#pw');
  pw.focus();
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (await checkPassword(pw.value)) {
      rememberUnlock(localStorage);
      app.innerHTML = '';
      start();
    } else {
      app.querySelector('#lockMsg').textContent = 'Wrong password.';
      pw.select();
    }
  };
}
