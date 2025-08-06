const fs = require('fs');
const path = require('path');
const db = require('./connection');

async function runSQLFiles(dirPath, label) {
    const files = fs.readdirSync(dirPath)
        .filter(file => file.endsWith('.sql'))
        .sort();

    for (const file of files) {
        const filePath = path.join(dirPath, file);
        const sql = fs.readFileSync(filePath, 'utf-8');

        try {
            await db.query(sql);
            console.log(`${label}: ${file}`);
        } catch (err) {
            console.error(`Error on ${label} ${file}:`, err.message);
        }
    }
}

(async () => {
    await runSQLFiles(path.join(__dirname, 'migrations'), 'Migrating');
    await runSQLFiles(path.join(__dirname, 'seeders'), 'Seeding');
    console.log('DB setup complete.');
})();
