const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const sessionsFile = path.join(__dirname, '../../data/sessions.json');

class SessionStore {
  static async loadSessions() {
    try {
      const rawData = await fs.readFile(sessionsFile, 'utf-8');
      return JSON.parse(rawData || '[]');
    } catch (error) {
      if (error.code === 'ENOENT') {
        await fs.writeFile(sessionsFile, '[]', 'utf-8');
        return [];
      }
      throw error;
    }
  }

  static async saveSessions(sessions) {
    await fs.writeFile(sessionsFile, JSON.stringify(sessions, null, 2), 'utf-8');
  }

  static async createSession(accountNumber, role) {
    const sessions = await SessionStore.loadSessions();
    const token = crypto.randomBytes(32).toString('hex');
    const session = {
      token,
      role,
      accountNumber: accountNumber || null,
      createdAt: new Date().toISOString(),
    };
    sessions.push(session);
    await SessionStore.saveSessions(sessions);
    return token;
  }

  static async verifyToken(token) {
    if (!token) return null;
    const sessions = await SessionStore.loadSessions();
    return sessions.find((session) => session.token === token) || null;
  }

  static async invalidateSession(token) {
    const sessions = await SessionStore.loadSessions();
    const filtered = sessions.filter((session) => session.token !== token);
    await SessionStore.saveSessions(filtered);
  }
}

module.exports = SessionStore;
