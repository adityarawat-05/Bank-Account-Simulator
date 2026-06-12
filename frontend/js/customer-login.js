const customerForm = document.getElementById('customerLoginForm');
const customerAccountNumberInput = document.getElementById('customerId');
const customerPasswordInput = document.getElementById('customerPassword');

if (getAuthRole() === 'customer' && getAuthToken()) {
  window.location.href = '/customer-dashboard';
}

customerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const accountNumber = Number(customerAccountNumberInput.value);
  const password = customerPasswordInput.value.trim();

  try {
    const response = await fetch(`${apiBase}/customer/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountNumber, password }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Invalid credentials.');
    }
    saveAuthSession(data.token, 'customer');
    window.location.href = '/customer-dashboard';
  } catch (error) {
    showToast(error.message, 'error', 'Login failed');
  }
});
