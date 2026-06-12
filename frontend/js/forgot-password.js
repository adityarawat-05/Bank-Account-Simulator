const forgotForm = document.getElementById('forgotPasswordForm');
const forgotCustomerId = document.getElementById('resetCustomerId');
const forgotEmail = document.getElementById('resetEmail');

forgotForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const accountNumber = Number(forgotCustomerId.value);
  const email = forgotEmail.value.trim();

  try {
    const response = await fetch(`${apiBase}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountNumber, email }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to recover password.');
    }
    showToast(data.message, 'success', 'Request sent');
  } catch (error) {
    showToast(error.message, 'error', 'Password recovery failed');
  }
});
