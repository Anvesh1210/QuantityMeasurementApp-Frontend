/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   index.js  –  Login & Register page logic
   Quantity Measurement App
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

'use strict';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   MOCK USER STORE  (in-memory, session only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const users = [];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   VIEW SWITCHING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Show the Login view and hide the Register view.
 */
function showLogin() {
  document.getElementById('view-login').classList.add('active');
  document.getElementById('view-register').classList.remove('active');
  window.scrollTo(0, 0);
}

/**
 * Show the Register view and hide the Login view.
 */
function showRegister() {
  document.getElementById('view-register').classList.add('active');
  document.getElementById('view-login').classList.remove('active');
  window.scrollTo(0, 0);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   UTILITY HELPERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Toggle the visibility of a password field.
 * @param {string} inputId - ID of the <input> element.
 * @param {string} eyeId   - ID of the eye-toggle <span>.
 */
function togglePw(inputId, eyeId) {
  const input = document.getElementById(inputId);
  const eye   = document.getElementById(eyeId);

  if (input.type === 'password') {
    input.type       = 'text';
    eye.textContent  = '🙈';
  } else {
    input.type       = 'password';
    eye.textContent  = '👁';
  }
}

/**
 * Validate a single input field.
 * Adds/removes .err / .ok classes and sets the error message.
 *
 * @param {string}   inputId  - ID of the <input>.
 * @param {string}   errId    - ID of the <small> error label.
 * @param {Function} testFn   - Returns true when the value is valid.
 * @param {string}   badMsg   - Message shown when testFn returns false.
 * @param {string}   emptyMsg - Message shown when the field is empty.
 * @returns {boolean} Whether the field is currently valid.
 */
function vf(inputId, errId, testFn, badMsg, emptyMsg) {
  const input = document.getElementById(inputId);
  const err   = document.getElementById(errId);
  const val   = input.value;

  if (!val.trim()) {
    err.textContent  = emptyMsg;
    input.className  = 'err';
    return false;
  }

  if (!testFn(val)) {
    err.textContent  = badMsg;
    input.className  = 'err';
    return false;
  }

  err.textContent  = '';
  input.className  = 'ok';
  return true;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   LOGIN PAGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Validate the login email field. */
function validateLoginEmail() {
  return vf(
    'login-email',
    'login-email-err',
    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    'Enter a valid email',
    'Email is required'
  );
}

/** Validate the login password field. */
function validateLoginPass() {
  return vf(
    'login-pass',
    'login-pass-err',
    v => v.length >= 6,
    'Minimum 6 characters',
    'Password is required'
  );
}

/**
 * Handle the Login form submission.
 * Validates fields, checks credentials, then navigates to dashboard.html.
 */
function handleLogin() {
  const okEmail = validateLoginEmail();
  const okPass  = validateLoginPass();
  if (!okEmail || !okPass) return;

  const email  = document.getElementById('login-email').value.trim();
  const pass   = document.getElementById('login-pass').value;
  const banner = document.getElementById('login-banner');

  const registeredUser = users.find(u => u.email === email && u.password === pass);

  /* If no registered users yet, accept any valid credentials as a guest */
  if (!registeredUser && users.length === 0) {
    const name = email.split('@')[0];
    sessionStorage.setItem('qm_user', JSON.stringify({ name, email }));
    banner.style.display = 'none';
    window.location.href = 'dashboard.html';
    return;
  }

  if (!registeredUser) {
    banner.textContent   = 'Invalid email or password. Please try again.';
    banner.style.display = 'block';
    return;
  }

  banner.style.display = 'none';
  sessionStorage.setItem('qm_user', JSON.stringify(registeredUser));
  window.location.href = 'dashboard.html';
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   REGISTER PAGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Handle the Register (Signup) form submission.
 * Validates all fields, creates a new user, then redirects to login.
 */
function handleRegister() {
  const okName  = vf(
    'reg-name', 'reg-name-err',
    v => v.trim().length >= 2,
    'Minimum 2 characters', 'Name is required'
  );
  const okPhone = vf(
    'reg-phone', 'reg-phone-err',
    v => /^\d{10,15}$/.test(v.trim()),
    'Enter a valid phone number (10–15 digits)', 'Phone number is required'
  );
  const okEmail = vf(
    'reg-email', 'reg-email-err',
    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    'Enter a valid email', 'Email is required'
  );
  const okPass  = vf(
    'reg-pass', 'reg-pass-err',
    v => v.length >= 6,
    'Minimum 6 characters', 'Password is required'
  );

  if (!okName || !okPhone || !okEmail || !okPass) return;

  const name  = document.getElementById('reg-name').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;

  const errEl     = document.getElementById('reg-error');
  const successEl = document.getElementById('reg-success');

  /* Duplicate email check */
  if (users.find(u => u.email === email)) {
    errEl.textContent   = 'This email is already registered.';
    errEl.style.display = 'block';
    successEl.style.display = 'none';
    return;
  }

  /* Save user */
  users.push({ name, phone, email, password: pass });

  errEl.style.display     = 'none';
  successEl.textContent   = '✓ Account created successfully! Redirecting to login…';
  successEl.style.display = 'block';

  /* Redirect to login after a short delay */
  setTimeout(showLogin, 1500);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   GOOGLE / SOCIAL MOCK LOGIN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Simulate a successful Google OAuth login.
 * Sets session storage and navigates to the dashboard.
 */
function mockGoogleLogin() {
  const mockUser = { name: 'Google User', email: 'user@gmail.com' };
  sessionStorage.setItem('qm_user', JSON.stringify(mockUser));
  window.location.href = 'dashboard.html';
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   GUARD: redirect to dashboard if already logged in
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function guardAuth() {
  const session = sessionStorage.getItem('qm_user');
  if (session) {
    window.location.href = 'dashboard.html';
  }
})();
