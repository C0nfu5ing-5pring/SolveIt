import express from "express";
import {
  uploadPaper,
  getPapers,
  downloadPaper,
  getPaperById,
  deletePaper,
  getMyPapers,
  recentlyAdded,
  getUserPaperById,
  addPaperBookmark,
  removePaperBookmark,
  getAllBookmarks,
} from "../controllers/papers.controller.js";
import { verifyToekn } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getPapers);
router.get("/recents", recentlyAdded);
router.get("/my-papers", verifyToekn, getMyPapers);
router.get("/:id/download", verifyToekn, downloadPaper);
router.get("/:id", getPaperById);
router.get("/user/:id", getUserPaperById);
router.get("/bookmarks", verifyToekn, getAllBookmarks);
router.post("/:id/bookmark", verifyToekn, addPaperBookmark);
router.delete("/:id/bookmark", verifyToekn, removePaperBookmark);
router.post("/", verifyToekn, upload.single("file"), uploadPaper);
router.delete("/:id", verifyToekn, deletePaper);

export default router;
