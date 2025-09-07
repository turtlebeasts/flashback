import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { assertString, assertIn } from "../validators/common.js";

const r = Router();
r.use(requireAuth);

// GET /api/memories (current user's, with counts)
r.get("/", async (req, res) => {
  const items = await prisma.memory.findMany({
    where: { ownerId: req.user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { events: true, likes: true, comments: true } },
    },
  });
  res.json(
    items.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      visibility: m.visibility,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      eventsCount: m._count.events,
      likesCount: m._count.likes,
      commentsCount: m._count.comments,
    }))
  );
});

// POST /api/memories
r.post("/", async (req, res) => {
  try {
    const { title, description, visibility = "PRIVATE" } = req.body || {};
    assertString(title, "Title required");
    assertIn(visibility, ["PUBLIC", "PRIVATE"], "Invalid visibility");

    const mem = await prisma.memory.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        visibility,
        ownerId: req.user.id,
      },
    });
    res.status(201).json(mem);
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

// GET /api/memories/:id (with events, counts, liked)
r.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const mem = await prisma.memory.findFirst({
    where: { id, ownerId: req.user.id },
    include: {
      events: { orderBy: { date: "asc" } },
      _count: { select: { events: true, likes: true, comments: true } },
    },
  });
  if (!mem) return res.status(404).json({ error: "Not found" });

  const liked = await prisma.like.findUnique({
    where: { userId_memoryId: { userId: req.user.id, memoryId: id } },
  });

  res.json({
    ...mem,
    eventsCount: mem._count.events,
    likesCount: mem._count.likes,
    commentsCount: mem._count.comments,
    liked: !!liked,
  });
});

// PATCH /api/memories/:id
r.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = {};
    if (typeof req.body.title === "string") data.title = req.body.title.trim();
    if (typeof req.body.description === "string")
      data.description = req.body.description.trim();
    if (typeof req.body.visibility === "string") {
      assertIn(
        req.body.visibility,
        ["PUBLIC", "PRIVATE"],
        "Invalid visibility"
      );
      data.visibility = req.body.visibility;
    }
    const mem = await prisma.memory.update({ where: { id }, data });
    res.json(mem);
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

// DELETE /api/memories/:id (cascade handles children)
r.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.memory.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

export default r;
