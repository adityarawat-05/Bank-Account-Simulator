const adminForm = document.getElementById('adminLoginForm');
const adminIdInput = document.getElementById('adminId');
const adminPasswordInput = document.getElementById('adminPassword');

if (getAuthRole() === 'admin' && getAuthToken()) {
  window.location.href = '/admin-dashboard';
}

adminForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const adminId = adminIdInput.value.trim();
  const password = adminPasswordInput.value.trim();

  try {
    const response = await fetch(`${apiBase}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: adminId, password }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Invalid credentials.');
    }
    saveAuthSession(data.token, 'admin');
    window.location.href = '/admin-dashboard';
  } catch (error) {
    showToast(error.message, 'error', 'Login failed');
  }
});
