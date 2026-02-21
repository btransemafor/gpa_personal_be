const express = require('express'); 
const router = express.Router(); 

const {getAllResult, deleteCourseOfStudent, addCourseForStudent, updateCourseResult} = require('../controllers/result.controllers'); 

router.get('/', getAllResult);
router.post('/', addCourseForStudent);
router.put('/', updateCourseResult);
router.delete('/:courseId', deleteCourseOfStudent); 
module.exports = router;