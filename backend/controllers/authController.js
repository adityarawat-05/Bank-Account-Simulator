const BankAccount = require('./accountController');
const SessionStore = require('./sessionController');

class AuthController {
  static async adminLogin(username, password) {
    if (!username || !password) {
      const error = new Error('Username and password are required.');
      error.status = 400;
      throw error;
    }
    if (username === 'admin' && password === 'admin123') {
      return SessionStore.createSession(null, 'admin');
    }
    const error = new Error('Invalid admin credentials.');
    error.status = 400;
    throw error;
  }

  static async customerLogin(accountNumber, password) {
    if (!accountNumber || !password) {
      const error = new Error('Account number and password are required.');
      error.status = 400;
      throw error;
    }
    const account = await BankAccount.findAccount(accountNumber);
    if (!account.password) {
      const error = new Error('Customer password is not set.');
      error.status = 400;
      throw error;
    }
    const valid = BankAccount.verifyPassword(password, account.password);
    if (!valid) {
      const error = new Error('Invalid account number or password.');
      error.status = 400;
      throw error;
    }
    return SessionStore.createSession(accountNumber, 'customer');
  }

  static async logout(token) {
    await SessionStore.invalidateSession(token);
  }

  static async forgotPassword(accountNumber, email) {
    const account = await BankAccount.findAccount(accountNumber);
    if (!account) {
      throw new Error('Account not found.');
    }
    if (account.email && account.email.toLowerCase() !== String(email).toLowerCase()) {
      throw new Error('Email does not match the account record.');
    }
    return 'Password recovery is processed. Please contact support for secure reset instructions.';
  }

  static async requireAuth(req, res, next) {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.replace('Bearer ', '').trim();
      if (!token) {
        return res.status(401).json({ success: false, message: 'Authentication token missing.' });
      }
      const session = await SessionStore.verifyToken(token);
      if (!session) {
        return res.status(401).json({ success: false, message: 'Invalid or expired session.' });
      }
      req.session = session;
      next();
    } catch (error) {
      next(error);
    }
  }

  static requireAdmin(req, res, next) {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required.' });
    }
    next();
  }

  static requireCustomer(req, res, next) {
    if (req.session.role !== 'customer') {
      return res.status(403).json({ success: false, message: 'Customer access required.' });
    }
    next();
  }
}

module.exports = AuthController;
