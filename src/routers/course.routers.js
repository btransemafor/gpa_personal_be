const express = require('express'); 
const router = express.Router(); 
const {addNewCourse, deleteCourse, getAllCourses} = require('../controllers/course.controllers'); 
router.get('/', getAllCourses);
router.post('/', addNewCourse); 
router.delete('/:courseId', deleteCourse)
module.exports = router;

