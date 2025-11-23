const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

// 📦 Initialize tables
function initDB() {
  // 🔧 General config with prefix column
  db.run(`
    CREATE TABLE IF NOT EXISTS config (
      guildId TEXT PRIMARY KEY,
      data TEXT,
      prefix TEXT DEFAULT '+'
    )
  `);

  // 💾 Backup roles before jail
  db.run(`
    CREATE TABLE IF NOT EXISTS jailBackup (
      guildId TEXT,
      userId TEXT,
      roles TEXT,
      PRIMARY KEY (guildId, userId)
    )
  `);

  // ⚠️ User warnings
  db.run(`
    CREATE TABLE IF NOT EXISTS warns (
      guildId TEXT,
      userId TEXT,
      reason TEXT,
      staffId TEXT,
      date TEXT
    )
  `);

  // 🛡️ Security settings (on/off)
  db.run(`
    CREATE TABLE IF NOT EXISTS securitySettings (
      guildId TEXT PRIMARY KEY,
      antiBot INTEGER DEFAULT 0,
      antiLink INTEGER DEFAULT 0,
      antiToken INTEGER DEFAULT 0,
      antiWebhook INTEGER DEFAULT 0
    )
  `);

  // 📋 Log channels for security events
  db.run(`
    CREATE TABLE IF NOT EXISTS securityLogs (
      guildId TEXT PRIMARY KEY,
      antiBotLogId TEXT,
      antiTokenLogId TEXT,
      antiLinkLogId TEXT,
      antiWebhookLogId TEXT
    )
  `);

  // ✅ Add prefix column if missing (legacy DB)
  db.run(`ALTER TABLE config ADD COLUMN prefix TEXT DEFAULT '+'`, err => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('[DB ERROR]', err);
    }
  });
}

// 💾 Save JSON config
function saveConfig(guildId, config) {
  db.run(
    'INSERT OR REPLACE INTO config (guildId, data, prefix) VALUES (?, ?, ?)',
    [guildId, JSON.stringify(config), config.prefix || '+']
  );
}

// 🔄 Load config
function getConfig(guildId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT data, prefix FROM config WHERE guildId = ?', [guildId], (err, row) => {
      if (err) return reject(err);
      if (!row) return resolve(null);

      try {
        const data = JSON.parse(row.data || '{}');
        data.prefix = row.prefix || '+';
        resolve(data);
      } catch (e) {
        resolve(null);
      }
    });
  });
}

// ✏️ Set new prefix only
function setPrefix(guildId, newPrefix) {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE config SET prefix = ? WHERE guildId = ?',
      [newPrefix, guildId],
      function (err) {
        if (err) return reject(err);
        resolve(true);
      }
    );
  });
}

module.exports = {
  db,
  init: initDB,
  saveConfig,
  getConfig,
  setPrefix // ✅ Exported
};
