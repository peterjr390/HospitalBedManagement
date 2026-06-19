require('dotenv').config();
const { Pool } = require('pg');


if (process.env.DB_URL) {
    try {
        const parsed = new URL(process.env.DB_URL);
        console.log('DB_URL (raw):', process.env.DB_URL);
        console.log('Parsed password length:', parsed.password ? parsed.password.length : 0);
        console.log('Parsed password type:', typeof parsed.password);
    } catch (e) {
        console.warn('Failed to parse DB_URL with URL():', e.message);
    }
}


const poolConfig = process.env.DB_URL ? { connectionString: process.env.DB_URL } : {
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
};


const pool = new Pool(poolConfig);


pool.connect()
    .then(client => {
        console.log('✅ DB connection OK');
        client.release();
        return pool.end();
    })
    .catch(err => {
        console.error('❌ DB connection failed:', err.message || err);
        process.exit(1);
    });

