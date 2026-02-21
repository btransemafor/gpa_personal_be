const express = require('express'); 
const resultRouter = require('./result.routers'); 
const courseRouter = require('./course.routers'); 
const profileRouter = require('./profile.routers');
const router = express.Router(); 

router.use('/courses', courseRouter);
router.use('/results', resultRouter); 
router.use('/profile', profileRouter);
module.exports = router; 
