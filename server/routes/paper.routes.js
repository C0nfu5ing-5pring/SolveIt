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
  addPaperUpvotes,
  removePaperUpvote,
  getAllUpvotes,
} from "../controllers/papers.controller.js";
import { verifyToekn } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getPapers);
router.get("/recents", recentlyAdded);
router.get("/my-papers", verifyToekn, getMyPapers);
router.get("/bookmarks", verifyToekn, getAllBookmarks);
router.get("/upvotes", verifyToekn, getAllUpvotes);
router.get("/:id/download", verifyToekn, downloadPaper);
router.get("/:id", getPaperById);
router.get("/user/:id", getUserPaperById);
router.post("/:id/bookmark", verifyToekn, addPaperBookmark);
router.post("/:id/upvote", verifyToekn, addPaperUpvotes);
router.delete("/:id/bookmark", verifyToekn, removePaperBookmark);
router.delete("/:id/upvote", verifyToekn, removePaperUpvote);
router.post("/", verifyToekn, upload.single("file"), uploadPaper);
router.delete("/:id", verifyToekn, deletePaper);

export default router;
