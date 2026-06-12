const customerPages = document.querySelectorAll('.page');
const customerNavItems = document.querySelectorAll('.nav-item');
const quickActionButtons = document.querySelectorAll('.action-grid button[data-target], .action-card[data-target]');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarThemeToggle = document.getElementById('sidebarThemeToggle');
const customerLogoutButton = document.getElementById('customerLogout');
const customerBalanceValue = document.getElementById('customerBalance');
const customerDateTime = document.getElementById('customerDateTime');
const customerOverviewName = document.getElementById('customerOverviewName');
const customerAccountNumberHeader = document.getElementById('customerAccountNumberHeader');
const customerAccountNumberHero = document.getElementById('customerAccountNumberHero');
const customerLastLogin = document.getElementById('customerLastLogin');
const customerPhone = document.getElementById('customerPhone');
const customerType = document.getElementById('customerType');
const customerOverviewBalance = document.getElementById('customerOverviewBalance');
const customerTotalDeposits = document.getElementById('customerTotalDeposits');
const customerTotalWithdrawals = document.getElementById('customerTotalWithdrawals');
const customerTotalTransactions = document.getElementById('customerTotalTransactions');
const customerRecentActivity = document.getElementById('customerRecentActivity');
const customerNameTitle = document.getElementById('customerNameTitle');
const customerAccountNumber = document.getElementById('customerAccountNumber');
const customerPhoneDetail = document.getElementById('customerPhoneDetail');
const customerEmailDetail = document.getElementById('customerEmailDetail');
const customerProfileForm = document.getElementById('customerProfileForm');
const customerUpdateName = document.getElementById('customerUpdateName');
const customerUpdatePhone = document.getElementById('customerUpdatePhone');
const customerTransactionSearch = document.getElementById('customerTransactionSearch');
const customerExportCSV = document.getElementById('customerExportCSV');
const customerTransactionTable = document.getElementById('customerTransactionTable');
const customerDepositForm = document.getElementById('customerDepositForm');
const customerWithdrawForm = document.getElementById('customerWithdrawForm');
const customerPasswordForm = document.getElementById('customerPasswordForm');

let customerTransactions = [];
let customerActivityLog = [];

if (!requireRole('customer', '/customer-login')) {
  throw new Error('Redirecting to customer login.');
}

const customerPageKeys = Array.from(customerPages).map((page) => page.dataset.page);

function showCustomerPage(pageKey, pushState = true) {
  if (!pageKey || !customerPageKeys.includes(pageKey)) {
    pageKey = 'overview';
  }
  let activePageElement = null;
  customerPages.forEach((page) => {
    const isActive = page.dataset.page === pageKey;
    page.classList.toggle('active', isActive);
    if (isActive) {
      activePageElement = page;
    }
  });
  customerNavItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.target === pageKey);
  });
  if (pushState) {
    window.location.hash = `#${pageKey}`;
  }
  if (activePageElement) {
    activePageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function handleCustomerRoute() {
  const route = window.location.hash.replace('#', '');
  showCustomerPage(route || 'overview', false);
}

customerNavItems.forEach((item) => {
  item.addEventListener('click', (event) => {
    event.preventDefault();
    showCustomerPage(item.dataset.target);
  });
});

quickActionButtons.forEach((button) => {
  button.addEventListener('click', () => showCustomerPage(button.dataset.target));
});

window.addEventListener('hashchange', handleCustomerRoute);

sidebarToggle?.addEventListener('click', () => {
  document.getElementById('sidebar')?.classList.toggle('open');
});

sidebarThemeToggle?.addEventListener('click', toggleTheme);

customerLogoutButton?.addEventListener('click', () => {
  clearAuthSession();
  window.location.href = '/customer-login';
});

customerProfileForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = customerUpdateName.value.trim();
  const phone = customerUpdatePhone.value.trim();
  if (!name || !phone) {
    showToast('Please enter a valid name and phone number.', 'error');
    return;
  }
  try {
    const response = await authFetch(`${apiBase}/customer/update-profile`, {
      method: 'POST',
      body: JSON.stringify({ name, mobile: phone }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to update profile.');
    }
    showToast(data.message, 'success');
    loadCustomerProfile();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

customerDepositForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const amount = Number(document.getElementById('depositAmount').value);
  const description = document.getElementById('depositDescription').value.trim();
  if (!amount || amount <= 0) {
    showToast('Enter a valid deposit amount.', 'error');
    return;
  }
  try {
    const response = await authFetch(`${apiBase}/customer/deposit`, {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Deposit failed.');
    }
    showToast(data.message, 'success');
    customerDepositForm.reset();
    await refreshCustomerData();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

customerWithdrawForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const amount = Number(document.getElementById('withdrawAmount').value);
  const description = document.getElementById('withdrawDescription').value.trim();
  if (!amount || amount <= 0) {
    showToast('Enter a valid withdrawal amount.', 'error');
    return;
  }
  try {
    const response = await authFetch(`${apiBase}/customer/withdraw`, {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Withdrawal failed.');
    }
    showToast(data.message, 'success');
    customerWithdrawForm.reset();
    await refreshCustomerData();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

customerPasswordForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const currentPassword = document.getElementById('currentPassword').value.trim();
  const newPassword = document.getElementById('newCustomerPasswordField').value.trim();
  if (!currentPassword || !newPassword) {
    showToast('Enter both current and new passwords.', 'error');
    return;
  }
  try {
    const response = await authFetch(`${apiBase}/customer/change-password`, {
      method: 'POST',
      body: JSON.stringify({ oldPassword: currentPassword, newPassword }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Password update failed.');
    }
    showToast(data.message, 'success');
    customerPasswordForm.reset();
    customerActivityLog.unshift({
      title: 'Password updated',
      details: 'Your password was changed successfully.',
      date: new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' }),
      icon: 'fas fa-key',
      tone: 'info',
    });
    renderCustomerRecentActivity();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

customerTransactionSearch?.addEventListener('input', filterCustomerTransactions);
customerExportCSV?.addEventListener('click', exportCustomerCSV);

async function loadCustomerProfile() {
  try {
    const response = await authFetch(`${apiBase}/customer/profile`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load profile.');
    }
    const account = data.account;
    customerNameTitle.textContent = account.name || '—';
    customerAccountNumber.textContent = account.accountNumber || '-';
    customerPhoneDetail.textContent = account.mobile || '—';
    customerEmailDetail.textContent = account.email || 'support@arbank.example';
    customerUpdateName.value = account.name || '';
    customerUpdatePhone.value = account.mobile || '';
    customerPhone.textContent = account.mobile || '—';
    customerType.textContent = account.type || 'Standard';
    customerLastLogin.textContent = new Date().toLocaleDateString();
    if (customerOverviewName) {
      customerOverviewName.textContent = account.name || 'Customer';
    }
    if (customerAccountNumberHeader) {
      customerAccountNumberHeader.textContent = `Account # ${account.accountNumber || '-'}`;
    }
    if (customerAccountNumberHero) {
      customerAccountNumberHero.textContent = account.accountNumber || '-';
    }
    if (customerOverviewBalance) {
      customerOverviewBalance.textContent = formatCurrency(account.balance || 0);
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function updateCustomerDateTime() {
  if (!customerDateTime) return;
  customerDateTime.textContent = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

updateCustomerDateTime();
setInterval(updateCustomerDateTime, 60000);

async function loadCustomerBalance() {
  try {
    const response = await authFetch(`${apiBase}/customer/balance`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load balance.');
    }
    customerBalanceValue.textContent = formatCurrency(data.account.balance);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadCustomerTransactions() {
  try {
    const response = await authFetch(`${apiBase}/customer/transactions`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load transactions.');
    }
    customerTransactions = data.transactions || [];
    customerActivityLog = customerTransactions.slice().reverse().map((tx) => ({
      title: `${tx.type} ${formatCurrency(tx.amount)}`,
      details: tx.description || 'Transaction processed successfully.',
      date: tx.date,
      icon: tx.type.toLowerCase().includes('withdraw') ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
      tone: tx.type.toLowerCase().includes('withdraw') ? 'danger' : 'success',
    }));
    renderCustomerTransactions(customerTransactions);
    renderCustomerRecentActivity();
    updateCustomerOverviewStats();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function renderCustomerTransactions(transactions) {
  if (!customerTransactionTable) return;
  customerTransactionTable.innerHTML = '';
  if (!transactions.length) {
    customerTransactionTable.innerHTML = '<tr><td colspan="4">No transactions found.</td></tr>';
    return;
  }
  transactions.forEach((tx) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${tx.date}</td>
      <td>${tx.type}</td>
      <td>${formatCurrency(tx.amount)}</td>
      <td>${tx.description || '—'}</td>
    `;
    customerTransactionTable.appendChild(row);
  });
}

function renderCustomerRecentActivity() {
  if (!customerRecentActivity) return;
  customerRecentActivity.innerHTML = '';
  if (!customerActivityLog.length) {
    customerRecentActivity.innerHTML = '<div class="timeline-item">No activity to display yet.</div>';
    return;
  }
  customerActivityLog.slice(0, 5).forEach((event) => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <strong>${event.title}</strong>
      <span><i class="${event.icon}"></i>${event.date}</span>
      <p>${event.details}</p>
    `;
    customerRecentActivity.appendChild(item);
  });
}

function updateCustomerOverviewStats() {
  if (!customerTotalDeposits || !customerTotalWithdrawals || !customerTotalTransactions) return;
  const deposits = customerTransactions
    .filter((tx) => tx.type.toLowerCase().includes('deposit'))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
  const withdrawals = customerTransactions
    .filter((tx) => tx.type.toLowerCase().includes('withdraw'))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
  customerTotalDeposits.textContent = formatCurrency(deposits);
  customerTotalWithdrawals.textContent = formatCurrency(withdrawals);
  customerTotalTransactions.textContent = customerTransactions.length;
}

function filterCustomerTransactions() {
  const query = customerTransactionSearch?.value.trim().toLowerCase() || '';
  const filtered = customerTransactions.filter((tx) => {
    return [tx.type, tx.description, tx.date].some((value) => String(value || '').toLowerCase().includes(query));
  });
  renderCustomerTransactions(filtered);
}

function exportCustomerCSV(event) {
  event.preventDefault();
  if (!customerTransactions.length) {
    showToast('No transaction rows available to export.', 'error');
    return;
  }
  const headers = ['Date', 'Type', 'Amount', 'Description'];
  const rows = customerTransactions.map((tx) => [
    tx.date,
    tx.type,
    tx.amount,
    (tx.description || '').replace(/"/g, '""'),
  ]);
  const csvContent = [headers, ...rows].map((row) => row.map((item) => `"${item}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `customer-transactions-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

async function refreshCustomerData() {
  await Promise.all([loadCustomerProfile(), loadCustomerBalance(), loadCustomerTransactions()]);
}

async function initializeCustomerDashboard() {
  await refreshCustomerData();
}

handleCustomerRoute();
initializeCustomerDashboard();
