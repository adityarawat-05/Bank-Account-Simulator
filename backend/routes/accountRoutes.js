const express = require('express');
const router = express.Router();
const BankAccount = require('../controllers/accountController');
const AuthController = require('../controllers/authController');

router.post('/admin/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const token = await AuthController.adminLogin(username, password);
    res.json({ success: true, message: 'Admin login successful.', token });
  } catch (error) {
    next(error);
  }
});

router.post('/customer/login', async (req, res, next) => {
  try {
    const { accountNumber, password } = req.body;
    const token = await AuthController.customerLogin(accountNumber, password);
    res.json({ success: true, message: 'Customer login successful.', token });
  } catch (error) {
    next(error);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { accountNumber, email } = req.body;
    const message = await AuthController.forgotPassword(accountNumber, email);
    res.json({ success: true, message });
  } catch (error) {
    next(error);
  }
});

router.post('/create-account', async (req, res, next) => {
  try {
    const { name, initialBalance } = req.body;
    const result = await BankAccount.createAccount({ name, email: '', mobile: '', initialBalance });
    res.json({ success: true, message: 'Account created successfully.', account: BankAccount.sanitizeAccount(result.account) });
  } catch (error) {
    next(error);
  }
});

router.post('/deposit', async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const account = await BankAccount.deposit(Number(accountNumber), Number(amount));
    res.json({ success: true, message: 'Deposit completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.post('/withdraw', async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const account = await BankAccount.withdraw(Number(accountNumber), Number(amount));
    res.json({ success: true, message: 'Withdrawal completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.get('/balance/:accountNumber', async (req, res, next) => {
  try {
    const account = await BankAccount.getBalance(Number(req.params.accountNumber));
    res.json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

router.get('/account/:accountNumber', async (req, res, next) => {
  try {
    const account = await BankAccount.getAccountDetails(Number(req.params.accountNumber));
    res.json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

router.get('/transactions/:accountNumber', async (req, res, next) => {
  try {
    const transactions = await BankAccount.getCustomerTransactions(Number(req.params.accountNumber));
    res.json({ success: true, transactions });
  } catch (error) {
    next(error);
  }
});

router.get('/dashboard-stats', async (req, res, next) => {
  try {
    const stats = await BankAccount.getDashboardStats();
    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
});

router.use(AuthController.requireAuth);

router.post('/admin/create-account', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const { name, email, mobile, initialBalance, password } = req.body;
    const result = await BankAccount.createAccount({ name, email, mobile, initialBalance, password });
    res.json({ success: true, message: 'Customer account created successfully.', account: BankAccount.sanitizeAccount(result.account), generatedPassword: result.generatedPassword });
  } catch (error) {
    next(error);
  }
});

router.get('/admin/accounts', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const accounts = await BankAccount.getAllAccounts();
    res.json({ success: true, accounts });
  } catch (error) {
    next(error);
  }
});

router.get('/admin/search', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const { query } = req.query;
    const accounts = await BankAccount.searchAccounts(query || '');
    res.json({ success: true, accounts });
  } catch (error) {
    next(error);
  }
});

router.post('/admin/deposit', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const account = await BankAccount.deposit(Number(accountNumber), Number(amount));
    res.json({ success: true, message: 'Deposit completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.post('/admin/withdraw', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const { accountNumber, amount } = req.body;
    const account = await BankAccount.withdraw(Number(accountNumber), Number(amount));
    res.json({ success: true, message: 'Withdrawal completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.delete('/admin/account/:accountNumber', AuthController.requireAdmin, async (req, res, next) => {
  try {
    await BankAccount.deleteAccount(Number(req.params.accountNumber));
    res.json({ success: true, message: 'Account deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

router.get('/admin/transactions', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const transactions = await BankAccount.getAllTransactions();
    res.json({ success: true, transactions });
  } catch (error) {
    next(error);
  }
});

router.get('/admin/stats', AuthController.requireAdmin, async (req, res, next) => {
  try {
    const stats = await BankAccount.getDashboardStats();
    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
});

router.get('/customer/profile', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const account = await BankAccount.getAccountDetails(req.session.accountNumber);
    res.json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

router.get('/customer/balance', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const account = await BankAccount.getBalance(req.session.accountNumber);
    res.json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

router.get('/customer/transactions', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const transactions = await BankAccount.getCustomerTransactions(req.session.accountNumber);
    res.json({ success: true, transactions });
  } catch (error) {
    next(error);
  }
});

router.post('/customer/deposit', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const { amount } = req.body;
    const account = await BankAccount.deposit(req.session.accountNumber, Number(amount));
    res.json({ success: true, message: 'Deposit completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.post('/customer/withdraw', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const { amount } = req.body;
    const account = await BankAccount.withdraw(req.session.accountNumber, Number(amount));
    res.json({ success: true, message: 'Withdrawal completed successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.post('/customer/change-password', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    await BankAccount.changeCustomerPassword(req.session.accountNumber, oldPassword, newPassword);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
});

router.post('/customer/update-profile', AuthController.requireCustomer, async (req, res, next) => {
  try {
    const { name, mobile, email } = req.body;
    const account = await BankAccount.updateCustomerProfile(req.session.accountNumber, { name, mobile, email });
    res.json({ success: true, message: 'Profile updated successfully.', account });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '').trim();
    await AuthController.logout(token);
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
