// src/config/db.config.js
require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Bắt buộc cho Neon
  },
  // Tối ưu cho Serverless DB (Neon)
  max: 20, 
  idleTimeoutMillis: 30000, 
  connectionTimeoutMillis: 5000,
});

// ✅ 1. Bắt lỗi trên các client "rảnh" trong pool
// Khi Neon ngắt kết nối idle, error event này sẽ phát ra. 
// Nếu không bắt, Node.js sẽ crash process.
pool.on('error', (err) => {
  console.error('⚠️ DB Pool Error (Idle Client):', err.message);
});

// ✅ 2. Test kết nối một cách an toàn
pool.query('SELECT NOW()')
  .then(res => console.log("✅ PostgreSQL connected at:", res.rows[0].now))
  .catch(err => console.error("❌ DB connection error:", err.message));

// ✅ 3. Chốt chặn cuối cùng: Ngăn crash toàn bộ App khi có lỗi async bất ngờ
process.on('unhandledRejection', (reason) => {
  console.error('🚨 Unhandled Rejection (Lỗi chưa bắt):', reason);
});

process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception (Ngoại lệ chưa bắt):', err.message);
});

module.exports = pool;