import express from "express";
import {
  generateUploadUrl,
  confirmUpload,
} from "../controllers/upload.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.post("/generate-upload-url", isAuthenticated, generateUploadUrl);
router.post("/confirm", isAuthenticated, confirmUpload);

export default router;
