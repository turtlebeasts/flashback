import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const r = Router();

r.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      avatar: true, // ✅ add this
      _count: { select: { memories: true, likes: true, comments: true } },
    },
  });
  res.json(user);
});

const uploadDir = path.join(process.cwd(), "uploads/avatars");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 2 * 1024 * 1024 },
});

r.post("/avatar", requireAuth, upload.single("avatar"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const relativePath = `/uploads/avatars/${req.file.filename}${path.extname(
    req.file.originalname
  )}`;
  const newPath = path.join(
    uploadDir,
    req.file.filename + path.extname(req.file.originalname)
  );
  fs.renameSync(req.file.path, newPath);

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatar: relativePath },
    select: { id: true, avatar: true },
  });

  res.json(user);
});

export default r;
