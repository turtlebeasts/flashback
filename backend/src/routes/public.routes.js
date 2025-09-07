import { Router } from "express";
import { prisma } from "../db.js";

const r = Router();

// GET /api/public/memories?page=1&limit=12
r.get("/memories", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.memory.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
      include: {
        owner: { select: { id: true, name: true } },
        _count: { select: { events: true, likes: true, comments: true } },
      },
    }),
    prisma.memory.count({ where: { visibility: "PUBLIC" } }),
  ]);
  res.json({
    page,
    limit,
    total,
    items: items.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      updatedAt: m.updatedAt,
      owner: m.owner,
      eventsCount: m._count.events,
      likesCount: m._count.likes,
      commentsCount: m._count.comments,
    })),
  });
});

// GET /api/public/memories/:id - PUBLIC memory with events + counts
r.get("/memories/:id", async (req, res) => {
  const id = Number(req.params.id);
  const mem = await prisma.memory.findFirst({
    where: { id, visibility: "PUBLIC" },
    include: {
      owner: { select: { id: true, name: true } },
      events: { orderBy: { date: "asc" } },
      _count: { select: { events: true, likes: true, comments: true } },
    },
  });
  if (!mem) return res.status(404).json({ error: "Not found" });
  res.json({
    ...mem,
    eventsCount: mem._count.events,
    likesCount: mem._count.likes,
    commentsCount: mem._count.comments,
  });
});

r.get("/users/:id", async (req, res) => {
  const id = Number(req.params.id);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      createdAt: true,
      avatar: true,
      memories: {
        where: { visibility: "PUBLIC" },
        select: {
          id: true,
          title: true,
          description: true,
          updatedAt: true,
          _count: { select: { events: true, likes: true, comments: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!user) return res.status(404).json({ error: "User not found" });

  res.json(user);
});

r.get("/memories", async (req, res) => {
  const q = (req.query.q || "").toString().trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const where = { visibility: "PUBLIC" };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.memory.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
      include: {
        owner: { select: { id: true, name: true } },
        _count: { select: { events: true, likes: true, comments: true } },
      },
    }),
    prisma.memory.count({ where }),
  ]);

  res.json({
    page,
    limit,
    total,
    items: items.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      updatedAt: m.updatedAt,
      owner: m.owner,
      eventsCount: m._count.events,
      likesCount: m._count.likes,
      commentsCount: m._count.comments,
    })),
  });
});

export default r;
