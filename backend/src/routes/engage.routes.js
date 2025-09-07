import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { assertString } from "../validators/common.js";

const r = Router();
r.use(requireAuth);

/* ---------- Likes ---------- */
// Toggle like on a memory
// POST /api/memories/:id/like  -> { liked, likes }
r.post("/memories/:id/like", async (req, res) => {
  const memoryId = Number(req.params.id);
  const userId = req.user.id;

  const mem = await prisma.memory.findUnique({ where: { id: memoryId } });
  if (!mem) return res.status(404).json({ error: "Memory not found" });

  const existing = await prisma.like.findUnique({
    where: { userId_memoryId: { userId, memoryId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { userId, memoryId } });
  }

  const count = await prisma.like.count({ where: { memoryId } });
  const liked = !!(await prisma.like.findUnique({
    where: { userId_memoryId: { userId, memoryId } },
  }));

  res.json({ liked, likes: count });
});

// Get like status + count
// GET /api/memories/:id/likes -> { likes, liked }
r.get("/memories/:id/likes", async (req, res) => {
  const memoryId = Number(req.params.id);
  const userId = req.user.id;

  const count = await prisma.like.count({ where: { memoryId } });
  const liked = !!(await prisma.like.findUnique({
    where: { userId_memoryId: { userId, memoryId } },
  }));

  res.json({ likes: count, liked });
});

/* ---------- Comments ---------- */
// List comments for a memory
// GET /api/memories/:id/comments -> [{ id, body, createdAt, user:{id,name} }]
r.get("/memories/:id/comments", async (req, res) => {
  const memoryId = Number(req.params.id);

  const comments = await prisma.comment.findMany({
    where: { memoryId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      body: true,
      createdAt: true,
      user: { select: { id: true, name: true } },
    },
  });

  res.json(comments);
});

r.post("/memories/:id/comments", async (req, res) => {
  const memoryId = Number(req.params.id);
  const userId = req.user.id;
  const { body } = req.body || {};
  try {
    assertString(body, "Comment required");
    const mem = await prisma.memory.findUnique({ where: { id: memoryId } });
    if (!mem) return res.status(404).json({ error: "Memory not found" });

    const c = await prisma.comment.create({
      data: { body: body.trim(), memoryId, userId },
      select: {
        id: true,
        body: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
      },
    });
    res.status(201).json(c);
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});
// GET /api/memories/:id/comments?page=1&limit=20
r.get("/memories/:id/comments", async (req, res) => {
  const memoryId = Number(req.params.id);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.comment.findMany({
      where: { memoryId },
      orderBy: { createdAt: "asc" },
      skip,
      take: limit,
      select: {
        id: true,
        body: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.comment.count({ where: { memoryId } }),
  ]);

  res.json({ page, limit, total, items });
});

// Delete own comment
// DELETE /api/comments/:id -> { ok: true }
r.delete("/comments/:id", async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.user.id;

  const existing = await prisma.comment.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Not found" });
  if (existing.userId !== userId)
    return res.status(403).json({ error: "Forbidden" });

  await prisma.comment.delete({ where: { id } });
  res.json({ ok: true });
});

export default r;
