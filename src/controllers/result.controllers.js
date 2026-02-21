const db = require("../config/db.config");
const success = (res, data, message = "Success", status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });

// Lấy toàn bộ bảng điểm
const getAllResult = async (req, res) => {
  try {
    const rawData = await db.query(`
      SELECT 
        scr.*,
        c.ten AS tenmon,
        c.tin_chi AS tinchi,
        s.academic_year,
        s.term_name
      FROM student_course_result scr
      JOIN course c
        ON c.mamon = scr.mamon
      JOIN semester s
        ON s.semester_id = scr.semester_id
      ORDER BY s.semester_id, c.mamon;
    `);

    /// Lấy hết danh sách các kì học
    const my_semesters =
      await db.query(`SELECT * FROM semester_gpa_summary sgpa_sum 
      JOIN semester s ON s.semester_id = sgpa_sum.semester_id 
      ORDER BY s.semester_id;`);

    console.log("Danh sach cac ki hoc cua toi: ", my_semesters.rows);

    let data = [];

    // Duyet qua danh sach ki hoc
    my_semesters.rows.forEach((element) => {
      let item = {};
      item.semester_id = element.semester_id;
      item.term_name = element.term_name;
      item.academic_year = element.academic_year;
      item.semester_gpa = element.semester_gpa;
      item.course_results = [];
      rawData.rows.forEach((ele) => {
        if (ele.semester_id === item.semester_id) {
          const itemCourse = {
            // tạo object mới mỗi lần
            course_id: ele.mamon,
            course_name: ele.tenmon,
            credit: ele.tinchi,
            gpa: ele.gpa,
          };

          item.course_results.push(itemCourse);
        }
      });

      data.push(item);
    });

    const calResult = await db.query(`SELECT 
    SUM(c.tin_chi) AS total_credit,
    SUM(c.tin_chi * scr.gpa) AS total_quality_point,
    ROUND(
        SUM(c.tin_chi * scr.gpa) 
        / NULLIF(SUM(c.tin_chi), 0),
        3
    ) AS cumulative_gpa
FROM student_course_result scr
JOIN course c 
    ON c.mamon = scr.mamon;
`);

      if (calResult.rowCount > 0 ) {
        data.total_credit = calResult.rows[0].total_credit; 
        data.total_quality_point = calResult.rows[0].total_quality_point; 
        data.cumulative_gpa = calResult.rows[0].cumulative_gpa; 
      }
      



    console.log(JSON.stringify(data, null, 2));

    res.json({
      success: true,
      message: "Fetched Data Successfully",
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

/// Delete a course in Semester
const deleteCourseOfStudent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const normalizedCourseId = courseId.trim().toUpperCase();
    console.log("Tien hanh xoa mon hoc cua ki: ", normalizedCourseId);
    const result = await db.query(
      "DELETE FROM student_course_result WHERE TRIM(UPPER(mamon)) = $1",
      [normalizedCourseId],
    );
    if (result.rowCount == 0) {
      return res.status(404).json({
        message: "Không tìm thấy môn học",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Xoá môn học thành công",
      deletedRows: result.rowCount,
    });

    // console.log('Xem thu return ve dang gi: ', query)
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
  /* res.json({
        message: `Tien hanh xoa mon hoc cua ki: ${courseId}`
    }) */
};

const updateCourseResult = async (req, res) => {
  try {
    const { courseId, gpa, semester_id } = req.body;

    console.log("Update result request:", { courseId, gpa, semester_id });

    if (!courseId || gpa == null || !semester_id) {
      console.log("Missing data:", { courseId, gpa, semester_id });
      return fail(res, "Thiếu dữ liệu");
    }

    // Sử dụng TRIM và so sánh không phân biệt hoa thường để tìm kiếm chính xác hơn
    const result = await db.query(
      `UPDATE student_course_result 
       SET gpa = $1 
       WHERE TRIM(UPPER(mamon)) = TRIM(UPPER($2)) AND semester_id = $3
       RETURNING *`,
      [gpa, courseId, parseInt(semester_id)],
    );

    console.log("Update result:", result.rowCount, "rows affected");

    if (result.rowCount === 0) {
      console.log("No record found to update for:", { courseId, semester_id });
      return fail(res, "Không tìm thấy bản ghi để cập nhật", 404);
    }

    return success(res, result.rows[0], "Cập nhật điểm thành công");
  } catch (error) {
    console.error("Update error details:", error);
    return fail(res, "Server error: " + error.message, 500);
  }
};

const addCourseForStudent = async (req, res) => {
  try {
    const { courseId, gpa, semester_id } = req.body;

    // validate
    if (!courseId || gpa == null || !semester_id) {
      return fail(res, "Thiếu dữ liệu");
    }

    const normalizedCourseId = courseId.trim().toUpperCase();

    // check course tồn tại
    const courseExist = await db.query(
      `SELECT 1 FROM course WHERE TRIM(UPPER(mamon)) = $1`,
      [normalizedCourseId],
    );

    if (courseExist.rowCount === 0) {
      return fail(res, "Mã môn học không tồn tại trong hệ thống. Vui lòng kiểm tra lại.", 404);
    }

    // tránh duplicate trong cùng semester
    const existed = await db.query(
      `SELECT 1
       FROM student_course_result
       WHERE semester_id = $1 AND TRIM(UPPER(mamon)) = $2`,
      [parseInt(semester_id), normalizedCourseId],
    );

    if (existed.rowCount > 0) {
      return fail(res, "Môn học này đã có điểm trong học kỳ này rồi. Vui lòng sử dụng tính năng chỉnh sửa.", 409);
    }

    // insert
    const result = await db.query(
      `INSERT INTO student_course_result
       (semester_id, mamon, gpa)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [parseInt(semester_id), normalizedCourseId, gpa],
    );

    return success(res, result.rows[0], "Thêm môn học thành công", 201);
  } catch (error) {
    console.error("Add course result error:", error);
    return fail(res, error.message || "Server error", 500);
  }
};

module.exports = {
  getAllResult,
  deleteCourseOfStudent,
  addCourseForStudent,
  updateCourseResult,
};
