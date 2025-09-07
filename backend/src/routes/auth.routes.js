import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { assertString } from "../validators/common.js";

const r = Router();

r.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    assertString(name, "Name required");
    assertString(email, "Email required");
    assertString(password, "Password required");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing)
      return res.status(409).json({ error: "Email already in use" });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
      },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    const token = jwt.sign(
      { sub: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({ user, token });
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

r.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    assertString(email, "Email required");
    assertString(password, "Password required");

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const payloadUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    };
    const token = jwt.sign(
      { sub: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({ user: payloadUser, token });
  } catch (e) {
    res.status(400).json({ error: e.message || "Bad request" });
  }
});

export default r;
