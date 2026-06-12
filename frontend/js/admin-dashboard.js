const adminPages = document.querySelectorAll('.page');
const adminNavItems = document.querySelectorAll('.nav-item');
const adminQuickLinks = document.querySelectorAll('.action-grid button[data-target], .action-card[data-target]');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarThemeToggle = document.getElementById('sidebarThemeToggle');
const adminLogoutButton = document.getElementById('adminLogout');
const adminCreateForm = document.getElementById('adminCreateAccountForm');
const adminSearchForm = document.getElementById('adminSearchForm');
const adminDashboardTransactionTable = document.getElementById('adminDashboardTransactionTable');
const adminDateTime = document.getElementById('adminDateTime');
const adminUsersCount = document.getElementById('adminUsersCount');
const adminSearchInput = document.getElementById('adminSearchInput');
const adminAccountResults = document.getElementById('adminAccountResults');
const adminRecentAccountResults = document.getElementById('adminRecentAccountResults');
const adminTransactionTable = document.getElementById('adminTransactionTable');
const adminTransactionSearchInput = document.getElementById('adminTransactionSearchInput');
const adminTransactionFilter = document.getElementById('adminTransactionFilter');
const adminActivityFeed = document.getElementById('adminActivityFeed');
const adminNotification = document.getElementById('adminNotification');

let allTransactions = [];
let allAccounts = [];
let adminMonthlyChart;
let adminBalanceChart;
let adminTypeChart;
let adminBalanceSpectrum;

if (!requireRole('admin', '/admin-login')) {
  throw new Error('Redirecting to admin login.');
}

const adminPageKeys = Array.from(adminPages).map((page) => page.dataset.page);

function showAdminPage(pageKey, pushState = true) {
  if (!pageKey || !adminPageKeys.includes(pageKey)) {
    pageKey = 'dashboard';
  }
  let activePageElement = null;
  adminPages.forEach((page) => {
    const isActive = page.dataset.page === pageKey;
    page.classList.toggle('active', isActive);
    if (isActive) {
      activePageElement = page;
    }
  });
  adminNavItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.target === pageKey);
  });
  if (pageKey === 'dashboard') {
    renderAdminActivityFeed();
  }
  if (pushState) {
    window.location.hash = `#${pageKey}`;
  }
  if (activePageElement) {
    activePageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function handleAdminRoute() {
  const route = window.location.hash.replace('#', '');
  showAdminPage(route || 'dashboard', false);
}

adminNavItems.forEach((item) => {
  item.addEventListener('click', (event) => {
    event.preventDefault();
    showAdminPage(item.dataset.target);
  });
});

adminQuickLinks.forEach((button) => {
  button.addEventListener('click', () => showAdminPage(button.dataset.target));
});

window.addEventListener('hashchange', handleAdminRoute);

sidebarToggle?.addEventListener('click', () => {
  document.getElementById('sidebar')?.classList.toggle('open');
});

sidebarThemeToggle?.addEventListener('click', toggleTheme);

adminLogoutButton.addEventListener('click', () => {
  clearAuthSession();
  window.location.href = '/admin-login';
});

adminCreateForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('newCustomerName').value.trim();
  const phone = document.getElementById('newCustomerPhone').value.trim();
  const password = document.getElementById('newCustomerPassword').value.trim();
  const initialBalance = Number(document.getElementById('newCustomerDeposit').value);

  if (!name || !phone || initialBalance < 0 || !password) {
    showToast('Please provide valid customer details.', 'error');
    return;
  }

  try {
    const response = await authFetch(`${apiBase}/admin/create-account`, {
      method: 'POST',
      body: JSON.stringify({ name, email: '', mobile: phone, initialBalance, password }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to create account.');
    }
    showToast(data.message, 'success');
    adminCreateForm.reset();
    loadAdminDashboard();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

adminSearchForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = adminSearchInput.value.trim();
  if (!query) {
    showToast('Enter a search query.', 'error');
    return;
  }
  await searchAdminAccount(query);
});

adminTransactionSearchInput?.addEventListener('input', filterAdminTransactions);
adminTransactionFilter?.addEventListener('change', filterAdminTransactions);

async function searchAdminAccount(query) {
  try {
    const response = await authFetch(`${apiBase}/admin/search?query=${encodeURIComponent(query)}`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Search failed.');
    }
    if (!data.accounts.length) {
      showToast('No matching accounts found.', 'error');
      return;
    }
    renderAdminAccountRows(data.accounts);
    showAdminPage('accounts');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadAdminDashboard() {
  await Promise.all([loadAdminStats(), loadAdminAccounts(), loadAdminTransactions()]);
  initAdminCharts();
}

async function loadAdminStats() {
  try {
    const response = await authFetch(`${apiBase}/admin/stats`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load stats.');
    }
    document.getElementById('adminTotalAccounts').textContent = data.stats.totalAccounts;
    document.getElementById('adminTotalBalance').textContent = formatCurrency(data.stats.totalBalance);
    document.getElementById('adminTotalDeposits').textContent = formatCurrency(data.stats.totalDeposits);
    document.getElementById('adminTotalWithdrawals').textContent = formatCurrency(data.stats.totalWithdrawals);
    if (adminUsersCount) {
      adminUsersCount.textContent = `${data.stats.totalAccounts} customers`;
    }
    allAccounts = data.stats.accounts || [];
    renderAdminActivityFeed();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function renderAdminActivityFeed() {
  if (!adminActivityFeed) return;
  adminActivityFeed.innerHTML = '';
  const entries = allTransactions.slice(-6).reverse();
  if (!entries.length) {
    adminActivityFeed.innerHTML = '<p>No recent activity available.</p>';
    return;
  }
  entries.forEach((tx) => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <strong>${tx.type.toUpperCase()}</strong>
      <span><i class="fas fa-user-circle"></i>${tx.accountNumber} · ${tx.date}</span>
      <p>${formatCurrency(tx.amount)} • ${tx.description || 'No description'}</p>
    `;
    adminActivityFeed.appendChild(item);
  });
}

async function loadAdminAccounts() {
  try {
    const response = await authFetch(`${apiBase}/admin/accounts`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load accounts.');
    }
    allAccounts = data.accounts || [];
    renderAdminAccountRows(allAccounts);
    renderAdminRecentAccounts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function renderAdminRecentAccounts() {
  if (!adminRecentAccountResults) return;
  adminRecentAccountResults.innerHTML = '';
  const recent = allAccounts.slice(-5).reverse();
  if (!recent.length) {
    adminRecentAccountResults.innerHTML = '<tr><td colspan="5">No recent accounts available.</td></tr>';
    return;
  }
  recent.forEach((account) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${account.accountNumber}</td>
      <td>${account.name || '—'}</td>
      <td>${formatCurrency(account.balance)}</td>
      <td>${account.mobile || '—'}</td>
      <td>${account.type || 'Standard'}</td>
    `;
    adminRecentAccountResults.appendChild(row);
  });
}

function renderAdminAccountRows(accounts) {
  if (!adminAccountResults) return;
  adminAccountResults.innerHTML = '';
  if (!accounts.length) {
    adminAccountResults.innerHTML = '<tr><td colspan="6">No accounts found.</td></tr>';
    return;
  }
  accounts.forEach((account) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${account.accountNumber}</td>
      <td>${account.name || '—'}</td>
      <td>${formatCurrency(account.balance)}</td>
      <td>${account.mobile || '—'}</td>
      <td>${account.type || 'Standard'}</td>
      <td>
        <button class="btn btn-danger btn-sm delete-account-btn" data-account="${account.accountNumber}" type="button">
          Delete
        </button>
      </td>
    `;
    const deleteButton = row.querySelector('.delete-account-btn');
    deleteButton?.addEventListener('click', () => handleDeleteAdminAccount(account.accountNumber));
    adminAccountResults.appendChild(row);
  });
}

async function handleDeleteAdminAccount(accountNumber) {
  if (!accountNumber) {
    showToast('Account number missing.', 'error');
    return;
  }
  if (!confirm(`Delete account ${accountNumber}? This cannot be undone.`)) {
    return;
  }
  try {
    const response = await authFetch(`${apiBase}/admin/account/${accountNumber}`, {
      method: 'DELETE',
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to delete account.');
    }
    showToast(data.message || 'Account deleted successfully.', 'success');
    await loadAdminAccounts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadAdminTransactions() {
  try {
    const response = await authFetch(`${apiBase}/admin/transactions`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to load transactions.');
    }
    allTransactions = data.transactions || [];
    renderAdminTransactions(allTransactions);
    renderAdminActivityFeed();
    renderAdminDashboardTransactions();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function renderAdminTransactions(transactions) {
  if (!adminTransactionTable) return;
  adminTransactionTable.innerHTML = '';
  if (!transactions.length) {
    adminTransactionTable.innerHTML = '<tr><td colspan="5">No transactions found.</td></tr>';
    return;
  }
  transactions.forEach((transaction) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${transaction.date}</td>
      <td>${transaction.accountNumber}</td>
      <td>${transaction.type}</td>
      <td>${formatCurrency(transaction.amount)}</td>
      <td>${transaction.description || '—'}</td>
    `;
    adminTransactionTable.appendChild(row);
  });
}

function filterAdminTransactions() {
  const query = adminTransactionSearchInput?.value.trim().toLowerCase() || '';
  const type = (adminTransactionFilter?.value || 'all').toLowerCase();
  const normalizedType = type === 'withdrawal' ? 'withdraw' : type;
  const filtered = allTransactions.filter((transaction) => {
    const normalizedTransactionType = String(transaction.type || '').toLowerCase();
    const matchesQuery = query
      ? [transaction.accountNumber, transaction.type, transaction.description, transaction.name, transaction.amount]
          .some((field) => String(field || '').toLowerCase().includes(query))
      : true;
    const matchesType = normalizedType === 'all' || normalizedTransactionType === normalizedType;
    return matchesQuery && matchesType;
  });
  renderAdminTransactions(filtered);
}

function initAdminCharts() {
  if (typeof Chart === 'undefined') return;

  const monthlyCtx = document.getElementById('adminMonthlyChart');
  const balanceCtx = document.getElementById('adminBalanceChart');
  const typeCtx = document.getElementById('adminTypeChart');
  const spectrumCtx = document.getElementById('adminBalanceSpectrum');

  const monthlyLabels = getMonthlyLabels(allTransactions);
  const monthlyValues = getMonthlyAmounts(allTransactions);
  const typeData = getTransactionTypeBreakdown(allTransactions);
  const balanceTop = getTopAccountBalances(allAccounts);

  if (monthlyCtx) {
    adminMonthlyChart = new Chart(monthlyCtx, {
      type: 'line',
      data: {
        labels: monthlyLabels,
        datasets: [{
          label: 'Transactions',
          data: monthlyValues,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.18)',
          fill: true,
          tension: 0.35,
        }],
      },
      options: { responsive: true, plugins: { legend: { display: false } } },
    });
  }

  if (balanceCtx) {
    adminBalanceChart = new Chart(balanceCtx, {
      type: 'bar',
      data: {
        labels: balanceTop.map((item) => item.label),
        datasets: [{
          label: 'Balance',
          data: balanceTop.map((item) => item.value),
          backgroundColor: ['#2563eb', '#4338ca', '#1d4ed8', '#60a5fa'],
        }],
      },
      options: { responsive: true, plugins: { legend: { display: false } } },
    });
  }

  if (typeCtx) {
    adminTypeChart = new Chart(typeCtx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(typeData),
        datasets: [{
          data: Object.values(typeData),
          backgroundColor: ['#10b981', '#f59e0b', '#2563eb'],
        }],
      },
      options: { responsive: true },
    });
  }

  if (spectrumCtx) {
    adminBalanceSpectrum = new Chart(spectrumCtx, {
      type: 'polarArea',
      data: {
        labels: balanceTop.map((item) => item.label),
        datasets: [{
          data: balanceTop.map((item) => item.value),
          backgroundColor: ['#2563eb', '#1d4ed8', '#60a5fa', '#93c5fd'],
        }],
      },
      options: { responsive: true },
    });
  }
}

function updateAdminCharts() {
  if (!adminMonthlyChart || !adminBalanceChart || !adminTypeChart || !adminBalanceSpectrum) return;
  const monthlyLabels = getMonthlyLabels(allTransactions);
  adminMonthlyChart.data.labels = monthlyLabels;
  adminMonthlyChart.data.datasets[0].data = getMonthlyAmounts(allTransactions);
  adminMonthlyChart.update();

  const balanceTop = getTopAccountBalances(allAccounts);
  adminBalanceChart.data.labels = balanceTop.map((item) => item.label);
  adminBalanceChart.data.datasets[0].data = balanceTop.map((item) => item.value);
  adminBalanceChart.update();

  const typeData = getTransactionTypeBreakdown(allTransactions);
  adminTypeChart.data.labels = Object.keys(typeData);
  adminTypeChart.data.datasets[0].data = Object.values(typeData);
  adminTypeChart.update();

  adminBalanceSpectrum.data.labels = balanceTop.map((item) => item.label);
  adminBalanceSpectrum.data.datasets[0].data = balanceTop.map((item) => item.value);
  adminBalanceSpectrum.update();
}

function getMonthlyLabels(transactions) {
  const months = [];
  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    const label = date.toLocaleString('default', { month: 'short' });
    if (!months.includes(label)) months.push(label);
  });
  return months.length ? months : ['Jan', 'Feb', 'Mar', 'Apr'];
}

function getMonthlyAmounts(transactions) {
  const totals = {};
  transactions.forEach((tx) => {
    const label = new Date(tx.date).toLocaleString('default', { month: 'short' });
    totals[label] = (totals[label] || 0) + Number(tx.amount || 0);
  });
  return getMonthlyLabels(transactions).map((label) => totals[label] || 0);
}

function getTransactionTypeBreakdown(transactions) {
  return transactions.reduce((acc, tx) => {
    const type = tx.type || 'other';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
}

function getTopAccountBalances(accounts) {
  const sorted = [...accounts].sort((a, b) => b.balance - a.balance).slice(0, 4);
  return sorted.map((account, index) => ({ label: `Acct ${account.accountNumber}`, value: account.balance || 0 }));
}

function renderAdminDashboardTransactions() {
  if (!adminDashboardTransactionTable) return;
  adminDashboardTransactionTable.innerHTML = '';
  const entries = allTransactions.slice(-5).reverse();
  if (!entries.length) {
    adminDashboardTransactionTable.innerHTML = '<tr><td colspan="5">No recent transactions available.</td></tr>';
    return;
  }
  entries.forEach((tx) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${tx.date}</td>
      <td>${tx.accountNumber}</td>
      <td>${tx.type}</td>
      <td>${formatCurrency(tx.amount)}</td>
      <td>${tx.description || '—'}</td>
    `;
    adminDashboardTransactionTable.appendChild(row);
  });
}

function updateAdminDateTime() {
  if (!adminDateTime) return;
  adminDateTime.textContent = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

updateAdminDateTime();
setInterval(updateAdminDateTime, 60000);

handleAdminRoute();
loadAdminDashboard();
