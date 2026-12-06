const express = require("express");
const { eq } = require("drizzle-orm");
const db = require("../db/db");
const { users } = require("../db/schema");
const {
  hashPassword,
  verifyPassword,
  signToken,
  authenticate,
} = require("../utils/auth");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/register - Visitor registration
router.post("/register", async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({ error: "Érvényes e-mail cím megadása kötelező." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "A jelszónak legalább 6 karakter hosszúnak kell lennie." });
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, rawEmail));

    if (existing) {
      return res.status(409).json({ error: "Ezzel az e-mail címmel már létezik fiók." });
    }

    const displayName = name || rawEmail.split("@")[0];
    const passwordHash = hashPassword(password);

    const [result] = await db.insert(users).values({
      name: displayName,
      email: rawEmail,
      passwordHash,
      role: "visitor",
    });

    const user = {
      id: result.insertId,
      name: displayName,
      email: rawEmail,
      role: "visitor",
    };

    const token = signToken(user);
    return res.status(201).json({
      message: "Sikeres regisztráció!",
      token,
      user,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Szerverhiba a regisztráció során." });
  }
});

// POST /api/auth/login - Login for visitors & admins
router.post("/login", async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!rawEmail || !password) {
      return res.status(400).json({ error: "E-mail cím és jelszó megadása kötelező." });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, rawEmail));

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Hibás e-mail cím vagy jelszó." });
    }

    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);

    return res.status(200).json({
      message: "Sikeres bejelentkezés!",
      token,
      user: publicUser,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Szerverhiba a bejelentkezés során." });
  }
});

// GET /api/auth/me - Current authenticated user
router.get("/me", authenticate, async (req, res) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json({ error: "A felhasználó nem található." });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
