const pool = require("../config/db.config");

async function getTable() {
  try {
    const res = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public'"
    );

    console.log(res.rows);
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end(); // đóng connection khi test xong
  }
}

//  QUAN TRỌNG
getTable();