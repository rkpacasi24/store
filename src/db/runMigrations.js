const fs = require('fs');
const path = require('path');
const db = require('./connection');

const migrationsPath = path.join(__dirname, 'migrations');
// Sorted, because each file name starts with its date and some depend on earlier ones.
const files = fs.readdirSync(migrationsPath).filter(file => file.endsWith('.sql')).sort();

(async () => {
    try {
        // Keeps track of what already ran, so ALTER TABLE migrations do not run twice.
        await db.query(`CREATE TABLE IF NOT EXISTS migrations (
            name VARCHAR(255) PRIMARY KEY,
            run_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        const [rows] = await db.query('SELECT name FROM migrations');
        const done = new Set(rows.map(row => row.name));

        for (const file of files) {
            if (done.has(file)) continue;

            const sql = fs.readFileSync(path.join(migrationsPath, file), 'utf-8');
            await db.query(sql);
            await db.query('INSERT INTO migrations (name) VALUES (?)', { replacements: [file] });
            console.log(` Migrate DB: ${file}`);
        }
        console.log('Migrations up to date.');
    } catch (err) {
        // Stops at the first failure: later migrations may depend on it.
        console.error('Migration failed:', err.message);
        process.exitCode = 1;
    } finally {
        await db.close();
    }
})();
