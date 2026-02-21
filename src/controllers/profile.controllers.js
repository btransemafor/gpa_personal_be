const success = (res, data, message = "Success", status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return fail(res, "Không có tệp nào được tải lên");
    }

    // Trả về đường dẫn của file trên server
    // Trong thực tế, bạn có thể lưu link này vào Database của user
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    return success(res, { url: fileUrl }, "Tải ảnh lên thành công", 201);
  } catch (error) {
    console.error("Upload error:", error);
    return fail(res, "Lỗi server khi upload ảnh", 500);
  }
};

module.exports = {
  uploadAvatar
};
