const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, process.env.DB_PATH || './chatapp.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening SQLite database:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Connected to SQLite database:', dbPath);
    initSchema();
  }
});

const initSchema = () => {
  db.serialize(() => {
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');

    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      username  TEXT    UNIQUE NOT NULL,
      email     TEXT    UNIQUE NOT NULL,
      password  TEXT    NOT NULL,
      avatar    TEXT    DEFAULT '',
      bio       TEXT    DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Rooms (channels)
    db.run(`CREATE TABLE IF NOT EXISTS rooms (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    UNIQUE NOT NULL,
      description TEXT    DEFAULT '',
      owner_id    INTEGER NOT NULL,
      is_private  INTEGER DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Room messages
    db.run(`CREATE TABLE IF NOT EXISTS messages (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id   INTEGER NOT NULL,
      user_id   INTEGER NOT NULL,
      content   TEXT    NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id)   REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Direct messages
    db.run(`CREATE TABLE IF NOT EXISTS direct_messages (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id    INTEGER NOT NULL,
      recipient_id INTEGER NOT NULL,
      content      TEXT    NOT NULL,
      is_read      INTEGER DEFAULT 0,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id)    REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Room members (join table)
    db.run(`CREATE TABLE IF NOT EXISTS room_members (
      room_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (room_id, user_id),
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Seed default system user and default rooms
    db.run(`INSERT OR IGNORE INTO users (id, name, username, email, password) VALUES (1, 'System', 'system', 'system@chat.app', 'N/A')`);

    const seedRooms = [
      { name: 'general', description: 'General discussion for everyone', owner_id: 1 },
      { name: 'random', description: 'Off-topic chats and fun stuff', owner_id: 1 },
      { name: 'announcements', description: 'Important announcements', owner_id: 1 },
    ];

    seedRooms.forEach((room) => {
      db.run(
        `INSERT OR IGNORE INTO rooms (name, description, owner_id) VALUES (?, ?, ?)`,
        [room.name, room.description, room.owner_id]
      );
    });

    console.log('✅ Database schema initialized.');
  });
};

// Promisify db.all and db.run for async/await usage
db.allAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });

db.getAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });

db.runAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });

module.exports = db;
