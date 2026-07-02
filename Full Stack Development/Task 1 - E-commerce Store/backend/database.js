const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'ecommerce.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Create tables
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE,
                password TEXT
            )`);
            
            db.run(`CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                description TEXT,
                price REAL,
                image TEXT
            )`);
            
            db.run(`CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                total REAL,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )`);
            
            // Insert some initial products if the table is empty
            db.get("SELECT count(*) as count FROM products", (err, row) => {
                if (row.count === 0) {
                    const stmt = db.prepare("INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)");
                    stmt.run("Premium Wireless Headphones", "High-quality noise-canceling wireless headphones.", 299.99, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80");
                    stmt.run("Smart Watch Series X", "Advanced smartwatch with health tracking and seamless connectivity.", 199.50, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80");
                    stmt.run("Ergonomic Keyboard", "Mechanical ergonomic keyboard for comfortable typing.", 129.00, "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80");
                    stmt.run("Minimalist Desk Lamp", "LED desk lamp with adjustable brightness and color temperature.", 49.99, "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&q=80");
                    stmt.finalize();
                    console.log("Inserted mock products.");
                }
            });
        });
    }
});

module.exports = db;
