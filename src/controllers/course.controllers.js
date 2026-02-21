const db = require("../config/db.config");

const addNewCourse = async (req, res) => {
  try {
    const { courseId, courseName, credit } = req.body;

    //  validate input
    if (!courseId || !courseName || !credit) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin môn học",
      });
    }

    const normalizedCourseId = courseId.trim().toUpperCase();

    // Sử dụng ON CONFLICT để tránh báo lỗi 409 nếu môn đã tồn tại
    const result = await db.query(
      `INSERT INTO course (mamon, ten, tin_chi)
       VALUES ($1, $2, $3)
       ON CONFLICT (mamon) DO NOTHING
       RETURNING *`,
      [normalizedCourseId, courseName, credit]
    );

    // Nếu result.rowCount === 0 nghĩa là môn đã tồn tại, vẫn trả về success để Frontend tiếp tục
    return res.status(201).json({
      success: true,
      message: result.rowCount > 0 ? "Thêm môn học thành công" : "Môn học đã tồn tại, tiếp tục gán điểm",
      data: result.rowCount > 0 ? result.rows[0] : { courseId: normalizedCourseId },
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Server error: " + error.message,
    });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // ✅ validate param
    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Thiếu courseId",
      });
    }

    // ✅ xoá và trả về dòng đã xoá
    const result = await db.query(
      `DELETE FROM course
       WHERE mamon = $1
       RETURNING *`,
      [courseId]
    );

    // ✅ không tìm thấy
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học",
      });
    }

    // ✅ success
    return res.status(200).json({
      success: true,
      message: "Xoá môn học thành công",
      data: result.rows[0],
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const getAllCourses = async (req, res) => {
  try {
    const result = await db.query(`SELECT mamon as courseId, ten as courseName, tin_chi as credit FROM course ORDER BY ten`);
    
    return res.status(200).json({
      success: true,
      message: "Lấy danh sách môn học thành công",
      data: result.rows,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = {
  addNewCourse,
  deleteCourse,
  getAllCourses
};
