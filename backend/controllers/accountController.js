const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const accountsFile = path.join(__dirname, '../../data/accounts.json');

class BankAccount {
  constructor(accountNumber, name, email, mobile, password, balance = 0, transactions = []) {
    this.accountNumber = accountNumber;
    this.name = name;
    this.email = email;
    this.mobile = mobile;
    this.password = password;
    this.balance = balance;
    this.transactions = transactions;
  }

  deposit(amount) {
    if (amount <= 0) {
      throw new Error('Deposit amount must be greater than zero.');
    }
    this.balance += amount;
    this.addTransaction('Deposit', amount);
  }

  withdraw(amount) {
    if (amount <= 0) {
      throw new Error('Withdrawal amount must be greater than zero.');
    }
    if (amount > this.balance) {
      throw new Error('Insufficient balance for this withdrawal.');
    }
    this.balance -= amount;
    this.addTransaction('Withdraw', amount);
  }

  addTransaction(type, amount) {
    const now = new Date();
    const date = now.toLocaleDateString('en-GB');
    const time = now.toLocaleTimeString('en-US', { hour12: false });

    this.transactions.unshift({
      type,
      amount,
      date,
      time,
      updatedBalance: this.balance,
    });
  }

  static hashPassword(password) {
    return crypto.createHash('sha256').update(String(password)).digest('hex');
  }

  static verifyPassword(password, hash) {
    if (!hash) {
      return false;
    }
    const normalizedHash = String(hash).trim();
    const candidateHash = BankAccount.hashPassword(password);
    if (normalizedHash === candidateHash) {
      return true;
    }
    return normalizedHash === String(password);
  }

  static generateTempPassword() {
    return `P@ss${Math.floor(1000 + Math.random() * 9000)}`;
  }

  static async loadAccounts() {
    try {
      const rawData = await fs.readFile(accountsFile, 'utf-8');
      return JSON.parse(rawData || '[]');
    } catch (error) {
      if (error.code === 'ENOENT') {
        await fs.writeFile(accountsFile, '[]', 'utf-8');
        return [];
      }
      throw error;
    }
  }

  static async saveAccounts(accounts) {
    await fs.writeFile(accountsFile, JSON.stringify(accounts, null, 2), 'utf-8');
  }

  static generateAccountNumber(accounts) {
    if (!accounts.length) return 1001;
    const highest = Math.max(...accounts.map((item) => Number(item.accountNumber)));
    return highest + 1;
  }

  static sanitizeAccount(account) {
    const { password, transactions, ...rest } = account;
    return { ...rest, transactions };
  }

  static async createAccount(payload) {
    const data = typeof payload === 'object' && payload !== null ? payload : {};
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const mobile = String(data.mobile || '').trim();
    const initialBalance = Number(data.initialBalance || 0);
    const rawPassword = String(data.password || '').trim();

    if (!name) {
      throw new Error('Customer name is required.');
    }
    if (!email) {
      throw new Error('Customer email is required.');
    }
    if (!mobile) {
      throw new Error('Customer mobile number is required.');
    }
    if (initialBalance < 0) {
      throw new Error('Initial balance cannot be negative.');
    }

    const accounts = await BankAccount.loadAccounts();
    const accountNumber = BankAccount.generateAccountNumber(accounts);
    const password = rawPassword || BankAccount.generateTempPassword();
    const hashedPassword = BankAccount.hashPassword(password);
    const account = new BankAccount(accountNumber, name, email, mobile, hashedPassword, initialBalance, []);

    if (initialBalance > 0) {
      account.addTransaction('Deposit', initialBalance);
    }

    accounts.push(account);
    await BankAccount.saveAccounts(accounts);

    return {
      account,
      generatedPassword: rawPassword ? null : password,
    };
  }

  static async findAccount(accountNumber) {
    const accounts = await BankAccount.loadAccounts();
    const account = accounts.find((item) => Number(item.accountNumber) === Number(accountNumber));
    if (!account) {
      throw new Error('Account number not found.');
    }
    return account;
  }

  static async findAccountIndex(accountNumber) {
    const accounts = await BankAccount.loadAccounts();
    return accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
  }

  static async getAllAccounts() {
    const accounts = await BankAccount.loadAccounts();
    return accounts.map((account) => BankAccount.sanitizeAccount(account));
  }

  static async searchAccounts(query) {
    const accounts = await BankAccount.loadAccounts();
    const lowerQuery = String(query).toLowerCase();
    return accounts
      .filter((account) =>
        String(account.accountNumber).includes(lowerQuery) ||
        String(account.name).toLowerCase().includes(lowerQuery)
      )
      .map((account) => BankAccount.sanitizeAccount(account));
  }

  static async deposit(accountNumber, amount) {
    if (!accountNumber) {
      throw new Error('Account number is required.');
    }
    if (Number(amount) <= 0) {
      throw new Error('Deposit amount must be greater than zero.');
    }
    const accounts = await BankAccount.loadAccounts();
    const index = accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
    if (index === -1) {
      throw new Error('Account number not found.');
    }
    const account = new BankAccount(
      accounts[index].accountNumber,
      accounts[index].name,
      accounts[index].email,
      accounts[index].mobile,
      accounts[index].password,
      accounts[index].balance,
      accounts[index].transactions
    );
    account.deposit(Number(amount));
    accounts[index] = account;
    await BankAccount.saveAccounts(accounts);
    return BankAccount.sanitizeAccount(account);
  }

  static async withdraw(accountNumber, amount) {
    if (!accountNumber) {
      throw new Error('Account number is required.');
    }
    if (Number(amount) <= 0) {
      throw new Error('Withdrawal amount must be greater than zero.');
    }
    const accounts = await BankAccount.loadAccounts();
    const index = accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
    if (index === -1) {
      throw new Error('Account number not found.');
    }
    const account = new BankAccount(
      accounts[index].accountNumber,
      accounts[index].name,
      accounts[index].email,
      accounts[index].mobile,
      accounts[index].password,
      accounts[index].balance,
      accounts[index].transactions
    );
    account.withdraw(Number(amount));
    accounts[index] = account;
    await BankAccount.saveAccounts(accounts);
    return BankAccount.sanitizeAccount(account);
  }

  static async deleteAccount(accountNumber) {
    const accounts = await BankAccount.loadAccounts();
    const index = accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
    if (index === -1) {
      throw new Error('Account number not found.');
    }
    accounts.splice(index, 1);
    await BankAccount.saveAccounts(accounts);
  }

  static async verifyCustomerPassword(accountNumber, password) {
    const account = await BankAccount.findAccount(accountNumber);
    return BankAccount.verifyPassword(password, account.password);
  }

  static async changeCustomerPassword(accountNumber, oldPassword, newPassword) {
    if (!newPassword || newPassword.length < 4) {
      throw new Error('New password must be at least 4 characters long.');
    }
    const accounts = await BankAccount.loadAccounts();
    const index = accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
    if (index === -1) {
      throw new Error('Account number not found.');
    }
    const account = accounts[index];
    if (!BankAccount.verifyPassword(oldPassword, account.password)) {
      throw new Error('Old password is incorrect.');
    }
    account.password = BankAccount.hashPassword(newPassword);
    accounts[index] = account;
    await BankAccount.saveAccounts(accounts);
    return BankAccount.sanitizeAccount(account);
  }

  static async updateCustomerProfile(accountNumber, profileData) {
    const accounts = await BankAccount.loadAccounts();
    const index = accounts.findIndex((item) => Number(item.accountNumber) === Number(accountNumber));
    if (index === -1) {
      throw new Error('Account number not found.');
    }
    const account = accounts[index];
    account.name = String(profileData.name || account.name).trim();
    account.mobile = String(profileData.mobile || account.mobile).trim();
    if (profileData.email) {
      account.email = String(profileData.email).trim();
    }
    accounts[index] = account;
    await BankAccount.saveAccounts(accounts);
    return BankAccount.sanitizeAccount(account);
  }

  static async getBalance(accountNumber) {
    const account = await BankAccount.findAccount(accountNumber);
    return {
      accountNumber: account.accountNumber,
      name: account.name,
      balance: account.balance,
    };
  }

  static async getAccountDetails(accountNumber) {
    const account = await BankAccount.findAccount(accountNumber);
    return {
      accountNumber: account.accountNumber,
      name: account.name,
      email: account.email,
      mobile: account.mobile,
      balance: account.balance,
      totalTransactions: account.transactions.length,
      transactions: account.transactions,
    };
  }

  static async getAllTransactions() {
    const accounts = await BankAccount.loadAccounts();
    return accounts.flatMap((account) =>
      account.transactions.map((transaction) => ({
        accountNumber: account.accountNumber,
        name: account.name,
        type: transaction.type,
        amount: transaction.amount,
        date: transaction.date,
        time: transaction.time,
        updatedBalance: transaction.updatedBalance,
      }))
    );
  }

  static async getCustomerTransactions(accountNumber) {
    const account = await BankAccount.findAccount(accountNumber);
    return account.transactions;
  }

  static async getDashboardStats() {
    const accounts = await BankAccount.loadAccounts();
    const totalAccounts = accounts.length;
    let totalDeposits = 0;
    let totalWithdrawals = 0;
    let totalBalance = 0;

    accounts.forEach((account) => {
      totalBalance += account.balance;
      account.transactions.forEach((transaction) => {
        if (transaction.type === 'Deposit') {
          totalDeposits += 1;
        }
        if (transaction.type === 'Withdraw') {
          totalWithdrawals += 1;
        }
      });
    });

    return {
      totalAccounts,
      totalDeposits,
      totalWithdrawals,
      totalBalance,
      accounts: accounts.map((account) => BankAccount.sanitizeAccount(account)),
    };
  }
}

module.exports = BankAccount;
