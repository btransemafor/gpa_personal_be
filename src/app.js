const express = require('express'); 
const cors = require('cors'); 
const pool = require('./config/db.config'); 
const app = express(); 
const apiRouter = require('./routers/index.routers'); 
const path = require('path');

app.use(cors()); 
app.use(express.json()); 

// Middleware log request để debug lỗi 404
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Phục vụ các tệp tĩnh từ thư mục uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/', (req,res) => {
    res.send('Server is running...'); 
})

app.use('/api/v1', apiRouter); 

//  Global Error Handler - Chốt chặn cuối cùng cho các lỗi trong Route
app.use((err, req, res, next) => {
  console.error('❌ Global Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

module.exports = app;


