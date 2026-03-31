// ═══════════════════════════════════════════════════════
// AUTHENTICATION
// ═══════════════════════════════════════════════════════

const AUTH_KEY = 'shopDemo_auth';
let failedAttempts = 0;
let lockoutUntil = 0;

function login(username, password) {
  // Rate limiting
  if (CONFIG.AUTH.RATE_LIMITING && Date.now() < lockoutUntil) {
    const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
    return { success: false, error: 'rate_limited', message: `Too many attempts. Wait ${remaining} seconds.` };
  }

  if (!CONFIG.AUTH.LOGIN_WORKS) {
    return { success: false, error: 'network', message: 'Network error. Please try again.' };
  }

  const valid = CONFIG.AUTH.VALID_USERS;
  if (valid[username] && valid[username] === password) {
    failedAttempts = 0;
    const session = {
      username: username,
      email: username === 'admin' ? 'admin@shopdemo.com' : 'user@shopdemo.com',
      role: username === 'admin' ? 'admin' : 'user',
      loginTime: Date.now(),
      expiresAt: Date.now() + CONFIG.AUTH.SESSION_DURATION_MS,
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return { success: true, user: session };
  }

  failedAttempts++;
  if (CONFIG.AUTH.RATE_LIMITING && failedAttempts >= 3) {
    lockoutUntil = Date.now() + 30000;
    return { success: false, error: 'rate_limited', message: 'Too many attempts, wait 30 seconds.' };
  }

  // Check if username exists but password wrong
  if (valid[username]) {
    return { success: false, error: 'invalid_password', message: 'Invalid password. Please try again.' };
  }

  return { success: false, error: 'invalid_credentials', message: 'Invalid username or password.' };
}

function logout() {
  localStorage.removeItem(AUTH_KEY);
}

function isLoggedIn() {
  const data = localStorage.getItem(AUTH_KEY);
  if (!data) return false;
  try {
    const session = JSON.parse(data);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(AUTH_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getCurrentUser() {
  if (!isLoggedIn()) return null;
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch {
    return null;
  }
}

function requireAuth() {
  if (!isLoggedIn()) {
    sessionStorage.setItem('redirectAfterLogin', window.location.href);
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Check session expiry periodically
setInterval(() => {
  const data = localStorage.getItem(AUTH_KEY);
  if (data) {
    try {
      const session = JSON.parse(data);
      if (Date.now() > session.expiresAt) {
        localStorage.removeItem(AUTH_KEY);
        if (typeof showToast === 'function') {
          showToast('Session expired. Please log in again.', 'warning');
        }
      }
    } catch { /* ignore */ }
  }
}, 60000);
