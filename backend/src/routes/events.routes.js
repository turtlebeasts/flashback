import { Router } from "express";
import path from "path";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../utils/uploader.js";
import { assertString, assertIn, parseISO } from "../validators/common.js";

const r = Router();
r.use(requireAuth);

// helper: ensure the memory belongs to the current user
async function ensureOwner(memoryId, userId) {
  const mem = await prisma.memory.findUnique({ where: { id: memoryId } });
  if (!mem || mem.ownerId !== userId) throw new Error("Memory not found");
  return mem;
}

// GET /api/memories/:memoryId/events
r.get("/memories/:memoryId/events", async (req, res) => {
  try {
    const memoryId = Number(req.params.memoryId);
    await ensureOwner(memoryId, req.user.id);
    const events = await prisma.event.findMany({
      where: { memoryId },
      orderBy: { date: "asc" },
    });
    res.json(events);
  } catch (e) {
    res.status(404).json({ error: e.message || "Not found" });
  }
});

// POST /api/memories/:memoryId/events (TEXT or media)
r.post(
  "/memories/:memoryId/events",
  upload.single("file"),
  async (req, res) => {
    try {
      const memoryId = Number(req.params.memoryId);
      await ensureOwner(memoryId, req.user.id);

      const { type, title, body, date } = req.body || {};
      assertIn(type, ["TEXT", "IMAGE", "VIDEO"], "Invalid type");
      assertString(title, "Title required");
      const dt = parseISO(date, "Invalid date");

      let mediaPath = null,
        mediaMime = null;
      if (type === "IMAGE" || type === "VIDEO") {
        if (!req.file) throw new Error("file required for IMAGE/VIDEO");
        mediaPath = path.posix.join("/uploads", req.file.filename);
        mediaMime = req.file.mimetype;
      }

      const event = await prisma.event.create({
        data: {
          memoryId,
          type,
          title: title.trim(),
          body: type === "TEXT" ? (body || "").trim() : null,
          mediaPath,
          mediaMime,
          date: dt,
        },
      });

      res.status(201).json(event);
    } catch (e) {
      res.status(400).json({ error: e.message || "Bad request" });
    }
  }
);

// PATCH /api/events/:id
r.patch("/events/:id", upload.single("file"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.event.findUnique({
      where: { id },
      include: { memory: true },
    });
    if (!existing || existing.memory.ownerId !== req.user.id)
      return res.status(404).json({ error: "Not found" });

    const data = {};
    if (typeof req.body.title === "string") data.title = req.body.title.trim();
    if (typeof req.body.body === "string") data.body = req.body.body.trim();
    if (typeof req.body.date === "string") data.date = new Date(req.body.date);

    if (req.file) {
      data.mediaPath = path.posix.join("/uploads", req.file.filename);
      data.mediaMime = req.file.mimetype;
    }

    const updated = await prisma.event.update({ where: { id }, data });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

// DELETE /api/events/:id
r.delete("/events/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.event.findUnique({
      where: { id },
      include: { memory: true },
    });
    if (!existing || existing.memory.ownerId !== req.user.id)
      return res.status(404).json({ error: "Not found" });
    await prisma.event.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

export default r;
