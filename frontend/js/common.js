const apiBase = '/api';

function getAuthToken() {
  return localStorage.getItem('banksim-token');
}

function getAuthRole() {
  return localStorage.getItem('banksim-role');
}

function saveAuthSession(token, role) {
  localStorage.setItem('banksim-token', token);
  localStorage.setItem('banksim-role', role);
}

function clearAuthSession() {
  localStorage.removeItem('banksim-token');
  localStorage.removeItem('banksim-role');
}

function buildHeaders(extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function authFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: buildHeaders(options.headers),
  });
  if (response.status === 401) {
    clearAuthSession();
    window.location.href = '/';
    throw new Error('Unauthorized access. Please log in again.');
  }
  if (response.status === 403) {
    clearAuthSession();
    const role = getAuthRole();
    const redirectPath = role === 'admin' ? '/admin-login' : role === 'customer' ? '/customer-login' : '/';
    window.location.href = redirectPath;
    throw new Error('Access denied. Please sign in again.');
  }
  return response;
}

function getToastRoot() {
  let root = document.querySelector('.toast-container');
  if (!root) {
    root = document.createElement('div');
    root.className = 'toast-container';
    document.body.appendChild(root);
  }
  return root;
}

function showToast(message, type = 'success', title = '') {
  const root = getToastRoot();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = title ? `<strong>${title}</strong><p>${message}</p>` : `<p>${message}</p>`;
  root.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hidden');
    setTimeout(() => root.removeChild(toast), 300);
  }, 4200);
}

function showPageNotification(element, message, type = 'error') {
  if (!element) {
    showToast(message, type);
    return;
  }
  element.textContent = message;
  element.className = `notification ${type}`;
  element.classList.remove('hidden');
  setTimeout(() => element.classList.add('hidden'), 4500);
}

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function requireRole(role, redirectPath = '/') {
  const currentRole = getAuthRole();
  if (currentRole !== role) {
    clearAuthSession();
    window.location.href = redirectPath;
    return false;
  }
  return true;
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem('banksim-theme', nextTheme);
  applyTheme();
  showToast(`${nextTheme === 'dark' ? 'Dark' : 'Light'} mode enabled`, 'success');
}

function updateThemeToggleButtons() {
  const isDark = document.body.classList.contains('dark');
  document.querySelectorAll('.theme-toggle-btn').forEach((button) => {
    const icon = isDark ? '🌙' : '☀️';
    const label = isDark ? 'Dark Mode' : 'Light Mode';
    button.innerHTML = `<span class="theme-icon">${icon}</span><span class="theme-label">${label}</span>`;
  });
}

function applyTheme() {
  const storedTheme = localStorage.getItem('banksim-theme') || 'light';
  document.body.classList.toggle('dark', storedTheme === 'dark');
  updateThemeToggleButtons();
}

(function initTheme() {
  if (!localStorage.getItem('banksim-theme')) {
    localStorage.setItem('banksim-theme', 'light');
  }
  applyTheme();
  document.querySelectorAll('.theme-toggle-btn').forEach((button) => {
    button.addEventListener('click', toggleTheme);
  });
})();
