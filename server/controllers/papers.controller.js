import { db } from "../db/mysql.js";
import path from "path";
import fs from "fs";
import { PDFDocument } from "pdf-lib";

export const uploadPaper = async (req, res) => {
  try {
    const {
      title,
      description,
      class: className,
      subject,
      exam_name,
      country,
      state,
    } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "You can only upload PDF files" });
    }

    const pdfBytes = fs.readFileSync(req.file.path);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const pageCount = pdfDoc.getPageCount();
    const fileSize = req.file.size;

    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Titile is required" });
    }

    const filePath = `/uploads/${req.file.filename}`;

    const [result] = await db.query(
      "INSERT INTO papers (uploaded_by, title, description, class, subject, exam_name, country, state, file_path, page_count, file_size) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
      [
        req.userId,
        title,
        description || null,
        className,
        subject,
        exam_name,
        country,
        state,
        filePath,
        pageCount,
        fileSize,
      ],
    );

    return res.json({
      success: true,
      paper: { id: result.insertId, title, file_path: filePath },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getPapers = async (req, res) => {
  try {
    const { class: className, subject, exam_name, country, state } = req.query;

    let query =
      "SELECT papers.*, users.name AS uploader_name, (SELECT COUNT(*) FROM upvotes u WHERE u.paper_id = papers.id) AS upvote_count FROM papers LEFT JOIN users ON papers.uploaded_by = users.id WHERE 1=1";
    const parameters = [];

    if (className) {
      query += " AND class = ?";
      parameters.push(className);
    }
    if (subject) {
      query += " AND subject = ?";
      parameters.push(subject);
    }

    if (exam_name) {
      query += " AND exam_name = ?";
      parameters.push(subject);
    }

    if (country) {
      query += " AND country = ?";
      parameters.push(country);
    }

    if (state) {
      query += " AND state = ?";
      parameters.push(state);
    }

    query += " ORDER BY uploaded_at DESC";

    const [papers] = await db.query(query, parameters);
    return res.json({
      success: true,
      count: papers.length,
      papers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      sucess: false,
      message: "Something went wrong",
    });
  }
};

export const downloadPaper = async (req, res) => {
  try {
    const { id } = req.params;

    const [papers] = await db.query("SELECT * FROM papers WHERE id =?", [id]);

    if (papers.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Paper not found" });
    }

    const paper = papers[0];

    await db.query(
      "UPDATE papers SET download_count = download_count + 1 WHERE id = ?",
      [id],
    );

    const filePath = path.join(process.cwd(), paper.file_path);

    return res.download(filePath, `${paper.title}.pdf`);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong" });
  }
};

export const getPaperById = async (req, res) => {
  try {
    const { id } = req.params;

    const [papers] = await db.query(
      `
  SELECT
    papers.*,
    users.name AS uploader_name,
    users.avatar_config,
    (SELECT COUNT(*) FROM upvotes u WHERE u.paper_id = papers.id) AS upvote_count
  FROM papers
  LEFT JOIN users ON papers.uploaded_by = users.id
  WHERE papers.id = ?
`,
      [id],
    );

    if (papers.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Someone tore the paper lol" });
    }
    const paper = papers[0];
    try {
      paper.avatar_config = JSON.parse(paper.avatar_config);
    } catch {
      paper.avatar_config = null;
    }

    return res.json({ success: true, paper: paper });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Someone tore the paper lol" });
  }
};

export const getMyPapers = async (req, res) => {
  try {
    const [papers] = await db.query(
      "SELECT * FROM papers WHERE uploaded_by = ? ORDER BY uploaded_at DESC",
      [req.userId],
    );
    return res.json({ success: true, papers });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const deletePaper = async (req, res) => {
  try {
    const { id } = req.params;
    const [papers] = await db.query(
      "SELECT * FROM papers WHERE id = ? AND uploaded_by = ?",
      [id, req.userId],
    );

    if (papers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Paper not found or you don't own it",
      });
    }

    const filePath = path.join(process.cwd(), papers[0].file_path);
    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to delete file:", filePath, err);
    });

    await db.query("DELETE FROM papers WHERE id = ?", [id]);

    return res.json({ success: true, message: "Paper deleted successfully" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong" });
  }
};

export const recentlyAdded = async (req, res) => {
  try {
    const latestCount = Math.min(parseInt(req.query.limit) || 3, 4);

    const [papers] = await db.query(
      `SELECT papers.id, papers.title, papers.description, papers.subject,
              papers.class, papers.exam_name, papers.page_count,
              papers.download_count, papers.uploaded_at,
              users.name AS uploader_name
       FROM papers
       LEFT JOIN users ON papers.uploaded_by = users.id
       ORDER BY papers.uploaded_at DESC
       LIMIT ?`,
      [latestCount],
    );

    return res.json({ success: true, papers });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "can't fetch recently added rn" });
  }
};

export const getUserPaperById = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, avatar_config, created_at FROM users WHERE id = ?",
      [req.params.id],
    );
    const [papersFromUser] = await db.query(
      "SELECT * FROM papers WHERE uploaded_by = ?",
      [req.params.id],
    );

    const user = users[0] || null;
    if (user) {
      try {
        user.avatar_config = JSON.parse(user.avatar_config);
      } catch {
        user.avatar_config = null;
      }
    }

    return res.json({ success: true, user, papersFromUser });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong" });
  }
};

export const addPaperBookmark = async (req, res) => {
  try {
    const userId = req.userId;
    const paperId = req.params.id;
    await db.query(
      `INSERT IGNORE INTO bookmarks (user_id, paper_id) VALUES (?,?)`,
      [userId, paperId],
    );
    res
      .status(201)
      .json({ success: true, message: "paper bookmarked for later!" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "can't add mookmarks now" });
  }
};

export const removePaperBookmark = async (req, res) => {
  try {
    const userId = req.userId;
    const paperId = req.params.id;

    await db.query(`DELETE FROM bookmarks WHERE user_id = ? AND paper_id = ?`, [
      userId,
      paperId,
    ]);

    res.status(200).json({
      success: true,
      message: "paper bookmark hsa been removed successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "couldn't remove the bookmark for now",
    });
  }
};

export const getAllBookmarks = async (req, res) => {
  try {
    const userId = req.userId;
    const [papers] = await db.query(
      "SELECT papers.* FROM bookmarks JOIN papers ON papers.id = bookmarks.paper_id WHERE bookmarks.user_id = ? ORDER BY bookmarks.created_at DESC",
      [userId],
    );

    res.json({ success: true, papers: papers });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "can't fetch the papers rn",
    });
  }
};

export const addPaperUpvotes = async (req, res) => {
  try {
    const userId = req.userId;
    const paperId = req.params.id;

    await db.query(`INSERT INTO upvotes (user_id, paper_id) VALUES (?,?)`, [
      userId,
      paperId,
    ]);

    res
      .status(201)
      .json({ success: true, message: "you upvoted the paper!!!!!!!!" });
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "you have already upvoted this paper",
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        success: false,
        message: "couldn't find the paper for you to upvote for some reason",
      });
    }

    res
      .status(500)
      .json({ success: false, message: "couldn't upvote for some reasong" });
  }
};

export const removePaperUpvote = async (req, res) => {
  try {
    const userId = req.userId;
    const paperId = req.params.id;

    await db.query(`DELETE FROM upvotes WHERE user_id = ? and paper_id = ?`, [
      userId,
      paperId,
    ]);

    res.status(200).json({
      success: true,
      message: "paper upvote removed successfully ",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "failed to remove your upvote for some  reason",
    });
  }
};

export const getAllUpvotes = async (req, res) => {
  try {
    const userId = req.userId;

    const [allUpvotes] = await db.query(
      `SELECT papers.*, users.name AS uploader_name,
         (SELECT COUNT(*) FROM upvotes u WHERE u.paper_id = papers.id) AS upvote_count
       FROM upvotes
       JOIN papers ON papers.id = upvotes.paper_id
       LEFT JOIN users ON users.id = papers.uploaded_by
       WHERE upvotes.user_id = ?
       ORDER BY upvotes.created_at DESC`,
      [userId],
    );

    return res.json({ success: true, upvotes: allUpvotes });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "couldn't fetch all the upvotes " });
  }
};
