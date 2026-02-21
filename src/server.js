require('dotenv').config(); 
const app = require('./app'); 
const PORT = process.env.PORT; 
const url =   `http://localhost:${PORT}`
app.listen(PORT, () => {
    console.log(`Server running on ${url} PORT: ${PORT}`)
})