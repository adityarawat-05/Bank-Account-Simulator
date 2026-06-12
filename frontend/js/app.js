const pages = document.querySelectorAll('.page');
const navItems = document.querySelectorAll('.nav-item');
const notification = document.getElementById('notification');
const darkModeToggle = document.getElementById('darkModeToggle');
const searchButton = document.getElementById('searchButton');
const searchInput = document.getElementById('searchInput');

const apiBase = '/api';

function showPage(pageKey) {
  pages.forEach((page) => {
    page.classList.toggle('active', page.dataset.page === pageKey);
  });
  navItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.target === pageKey);
  });
}

function showNotification(message, type = 'success') {
  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.classList.remove('hidden');
  setTimeout(() => notification.classList.add('hidden'), 4500);
}

async function fetchDashboardStats() {
  try {
    const response = await fetch(`${apiBase}/dashboard-stats`);
    const data = await response.json();
    if (!data.success) throw new Error('Unable to load dashboard data.');

    const { totalAccounts, totalDeposits, totalWithdrawals, totalBalance, accounts } = data.stats;
    document.getElementById('totalAccounts').textContent = totalAccounts;
    document.getElementById('totalDeposits').textContent = totalDeposits;
    document.getElementById('totalWithdrawals').textContent = totalWithdrawals;
    document.getElementById('totalBalance').textContent = `₹${totalBalance.toLocaleString()}`;

    const recentContainer = document.getElementById('recentAccounts');
    recentContainer.innerHTML = '';
    if (!accounts.length) {
      recentContainer.innerHTML = '<p>No accounts available yet.</p>';
      return;
    }

    accounts.slice(-4).reverse().forEach((account) => {
      const item = document.createElement('div');
      item.className = 'recent-item';
      item.innerHTML = `
        <strong>${account.name}</strong>
        <span>Account: ${account.accountNumber}</span>
        <span>Balance: ₹${account.balance.toLocaleString()}</span>
      `;
      recentContainer.appendChild(item);
    });
  } catch (error) {
    console.error(error);
    showNotification(error.message || 'Unable to load dashboard.', 'error');
  }
}

function setDarkMode(enabled) {
  document.body.classList.toggle('dark', enabled);
  darkModeToggle.innerHTML = enabled ? '<i class="fas fa-sun"></i>Light Mode' : '<i class="fas fa-moon"></i>Dark Mode';
  localStorage.setItem('banksim-dark', enabled ? 'true' : 'false');
}

function initDarkMode() {
  const saved = localStorage.getItem('banksim-dark');
  setDarkMode(saved === 'true');
}

async function submitForm(url, payload, successMessage) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Server validation failed.');
    }
    showNotification(successMessage, 'success');
    fetchDashboardStats();
    return data;
  } catch (error) {
    showNotification(error.message || 'Request failed.', 'error');
    throw error;
  }
}

function validatePositiveNumber(value) {
  return Number(value) > 0;
}

async function handleCreateAccount(event) {
  event.preventDefault();
  const name = document.getElementById('holderName').value.trim();
  const balance = Number(document.getElementById('initialBalance').value);

  if (!name) {
    showNotification('Account holder name cannot be empty.', 'error');
    return;
  }
  if (balance < 0) {
    showNotification('Initial balance cannot be negative.', 'error');
    return;
  }

  await submitForm(`${apiBase}/create-account`, { name, initialBalance: balance }, 'Account created successfully.');
  event.target.reset();
}

async function handleDeposit(event) {
  event.preventDefault();
  const accountNumber = Number(document.getElementById('depositAccountNumber').value);
  const amount = Number(document.getElementById('depositAmount').value);

  if (!validatePositiveNumber(accountNumber)) {
    showNotification('Valid account number is required.', 'error');
    return;
  }
  if (!validatePositiveNumber(amount)) {
    showNotification('Deposit amount must be greater than zero.', 'error');
    return;
  }

  await submitForm(`${apiBase}/deposit`, { accountNumber, amount }, 'Deposit completed successfully.');
  event.target.reset();
}

async function handleWithdraw(event) {
  event.preventDefault();
  const accountNumber = Number(document.getElementById('withdrawAccountNumber').value);
  const amount = Number(document.getElementById('withdrawAmount').value);

  if (!validatePositiveNumber(accountNumber)) {
    showNotification('Valid account number is required.', 'error');
    return;
  }
  if (!validatePositiveNumber(amount)) {
    showNotification('Withdrawal amount must be greater than zero.', 'error');
    return;
  }

  await submitForm(`${apiBase}/withdraw`, { accountNumber, amount }, 'Withdrawal completed successfully.');
  event.target.reset();
}

async function fetchAccountDetails(accountNumber, endpoint) {
  try {
    const response = await fetch(`${apiBase}/${endpoint}/${accountNumber}`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to fetch account data.');
    }
    return data;
  } catch (error) {
    showNotification(error.message || 'Fetch request failed.', 'error');
    throw error;
  }
}

async function handleBalanceInquiry(event) {
  event.preventDefault();
  const accountNumber = Number(document.getElementById('balanceAccountNumber').value);
  if (!validatePositiveNumber(accountNumber)) {
    showNotification('Valid account number is required.', 'error');
    return;
  }

  const data = await fetchAccountDetails(accountNumber, 'balance');
  const box = document.getElementById('balanceResult');
  box.classList.remove('hidden');
  box.innerHTML = `
    <h4>Balance Result</h4>
    <p><strong>Account:</strong> ${data.account.accountNumber}</p>
    <p><strong>Name:</strong> ${data.account.name}</p>
    <p><strong>Balance:</strong> ₹${data.account.balance.toLocaleString()}</p>
  `;
}

async function handleAccountDetails(event) {
  event.preventDefault();
  const accountNumber = Number(document.getElementById('detailsAccountNumber').value);
  if (!validatePositiveNumber(accountNumber)) {
    showNotification('Valid account number is required.', 'error');
    return;
  }

  const data = await fetchAccountDetails(accountNumber, 'account');
  const box = document.getElementById('detailsResult');
  box.classList.remove('hidden');
  box.innerHTML = `
    <h4>Account Details</h4>
    <p><strong>Account Number:</strong> ${data.account.accountNumber}</p>
    <p><strong>Customer Name:</strong> ${data.account.name}</p>
    <p><strong>Current Balance:</strong> ₹${data.account.balance.toLocaleString()}</p>
    <p><strong>Total Transactions:</strong> ${data.account.totalTransactions}</p>
  `;
}

async function handleTransactionHistory(event) {
  event.preventDefault();
  const accountNumber = Number(document.getElementById('historyAccountNumber').value);
  if (!validatePositiveNumber(accountNumber)) {
    showNotification('Valid account number is required.', 'error');
    return;
  }

  const data = await fetchAccountDetails(accountNumber, 'transactions');
  const table = document.getElementById('historyTableBody');
  const container = document.getElementById('historyTableContainer');
  table.innerHTML = '';
  container.classList.add('hidden');

  if (!data.transactions.length) {
    showNotification('No transactions found for this account.', 'error');
    return;
  }

  data.transactions.forEach((transaction) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${transaction.date}</td>
      <td>${transaction.time}</td>
      <td>${transaction.type}</td>
      <td>₹${transaction.amount.toLocaleString()}</td>
      <td>₹${transaction.updatedBalance.toLocaleString()}</td>
    `;
    table.appendChild(row);
  });
  container.classList.remove('hidden');
}

async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) {
    showNotification('Please enter account number or name to search.', 'error');
    return;
  }
  let accountNumber = parseInt(query, 10);
  if (!Number.isNaN(accountNumber)) {
    try {
      const data = await fetchAccountDetails(accountNumber, 'account');
      showNotification(`Found ${data.account.name} with balance ₹${data.account.balance}.`, 'success');
      showPage('account-details');
      document.getElementById('detailsAccountNumber').value = accountNumber;
    } catch (error) {
      // error shown in fetchAccountDetails
    }
    return;
  }

  try {
    const response = await fetch(`${apiBase}/dashboard-stats`);
    const data = await response.json();
    const account = data.stats.accounts.find((item) => item.name.toLowerCase().includes(query.toLowerCase()));
    if (!account) {
      throw new Error('No matching account found.');
    }
    showNotification(`Found ${account.name} (AC ${account.accountNumber}).`, 'success');
    showPage('account-details');
    document.getElementById('detailsAccountNumber').value = account.accountNumber;
  } catch (error) {
    showNotification(error.message || 'Search failed.', 'error');
  }
}

navItems.forEach((item) => {
  item.addEventListener('click', () => showPage(item.dataset.target));
});

darkModeToggle.addEventListener('click', () => {
  setDarkMode(!document.body.classList.contains('dark'));
});

searchButton.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') handleSearch();
});

document.getElementById('createAccountForm').addEventListener('submit', handleCreateAccount);
document.getElementById('depositForm').addEventListener('submit', handleDeposit);
document.getElementById('withdrawForm').addEventListener('submit', handleWithdraw);
document.getElementById('balanceForm').addEventListener('submit', handleBalanceInquiry);
document.getElementById('detailsForm').addEventListener('submit', handleAccountDetails);
document.getElementById('historyForm').addEventListener('submit', handleTransactionHistory);

initDarkMode();
fetchDashboardStats();
