const express = require("express");
const { and, asc, eq, gt, lt, ne, sql } = require("drizzle-orm");
const db = require("../db/db");
const { lessons, registrations, users } = require("../db/schema");
const { authenticate, optionalAuth, requireAdmin } = require("../utils/auth");

const router = express.Router();

// GET /api/lessons - List all open-day lessons with capacity & user registration state
router.get("/", optionalAuth, async (req, res) => {
  try {
    const allLessons = await db
      .select()
      .from(lessons)
      .orderBy(asc(lessons.startTime));

    const counts = await db
      .select({
        lessonId: registrations.lessonId,
        count: sql`COUNT(*)`.mapWith(Number),
      })
      .from(registrations)
      .groupBy(registrations.lessonId);

    const countMap = new Map(counts.map((c) => [c.lessonId, c.count]));

    let myLessonIds = new Set();
    if (req.user) {
      const myRegs = await db
        .select({ lessonId: registrations.lessonId })
        .from(registrations)
        .where(eq(registrations.userId, req.user.id));
      myLessonIds = new Set(myRegs.map((r) => r.lessonId));
    }

    const enriched = allLessons.map((lesson) => {
      const registeredCount = countMap.get(lesson.id) || 0;
      const availableSpots = Math.max(0, lesson.capacity - registeredCount);
      return {
        ...lesson,
        registeredCount,
        availableSpots,
        isRegistered: myLessonIds.has(lesson.id),
      };
    });

    return res.status(200).json(enriched);
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba az órák lekérdezésekor." });
  }
});

// POST /api/lessons - Create a new open-day lesson (Admin only, with room conflict validation)
router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const major =
      typeof req.body.major === "string" && req.body.major.trim()
        ? req.body.major.trim().slice(0, 120)
        : "Általános";
    const teacher = typeof req.body.teacher === "string" ? req.body.teacher.trim() : "";
    const room = typeof req.body.room === "string" ? req.body.room.trim() : "";
    const description =
      typeof req.body.description === "string" ? req.body.description.trim() : null;
    const capacity = Number(req.body.capacity);
    const startDate = new Date(req.body.startTime);
    const endDate = new Date(req.body.endTime);

    if (!subject || !teacher || !room) {
      return res.status(400).json({
        error: "A tantárgy, a tanár és a terem megadása kötelező.",
      });
    }

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({
        error: "Érvénytelen kezdési vagy befejezési időpont.",
      });
    }

    if (startDate >= endDate) {
      return res.status(400).json({
        error: "A befejezés időpontjának a kezdés után kell lennie.",
      });
    }

    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
      return res.status(400).json({
        error: "A kapacitásnak 1 és 500 közötti egész számnak kell lennie.",
      });
    }

    // Critical: Room conflict validation (overlapping intervals in the same room)
    const normalizedRoom = room.toLowerCase();
    const conflicts = await db
      .select()
      .from(lessons)
      .where(
        and(
          sql`LOWER(TRIM(${lessons.room})) = ${normalizedRoom}`,
          lt(lessons.startTime, endDate),
          gt(lessons.endTime, startDate)
        )
      );

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      return res.status(409).json({
        error: `Teremütközés! A(z) "${conflict.room}" teremben ebben az időpontban már szerepel egy óra (${conflict.subject} – ${conflict.teacher}).`,
        conflict,
      });
    }

    const [result] = await db.insert(lessons).values({
      subject,
      major,
      teacher,
      room,
      startTime: startDate,
      endTime: endDate,
      capacity,
      description: description || null,
    });

    const [created] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, result.insertId));

    return res.status(201).json({
      message: "Nyílt óra sikeresen meghirdetve!",
      lesson: {
        ...created,
        registeredCount: 0,
        availableSpots: created.capacity,
        isRegistered: false,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba az óra létrehozásakor." });
  }
});

// PUT /api/lessons/:id - Update an existing open-day lesson (Admin only)
router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ error: "Érvénytelen óra azonosító." });
    }

    const [existing] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId));

    if (!existing) {
      return res.status(404).json({ error: "A keresett óra nem található." });
    }

    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const major =
      typeof req.body.major === "string" && req.body.major.trim()
        ? req.body.major.trim().slice(0, 120)
        : "Általános";
    const teacher = typeof req.body.teacher === "string" ? req.body.teacher.trim() : "";
    const room = typeof req.body.room === "string" ? req.body.room.trim() : "";
    const description =
      typeof req.body.description === "string" ? req.body.description.trim() : null;
    const capacity = Number(req.body.capacity);
    const startDate = new Date(req.body.startTime);
    const endDate = new Date(req.body.endTime);

    if (!subject || !teacher || !room) {
      return res.status(400).json({
        error: "A tantárgy, a tanár és a terem megadása kötelező.",
      });
    }

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({
        error: "Érvénytelen kezdési vagy befejezési időpont.",
      });
    }

    if (startDate >= endDate) {
      return res.status(400).json({
        error: "A befejezés időpontjának a kezdés után kell lennie.",
      });
    }

    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
      return res.status(400).json({
        error: "A kapacitásnak 1 és 500 közötti egész számnak kell lennie.",
      });
    }

    // Ensure capacity cannot drop below already-registered visitors
    const [countRow] = await db
      .select({ count: sql`COUNT(*)`.mapWith(Number) })
      .from(registrations)
      .where(eq(registrations.lessonId, lessonId));
    const registeredCount = countRow?.count || 0;

    if (capacity < registeredCount) {
      return res.status(400).json({
        error: `A kapacitás nem lehet kisebb a jelenlegi jelentkezők számánál (${registeredCount} fő).`,
      });
    }

    // Room conflict validation excluding this lesson itself
    const normalizedRoom = room.toLowerCase();
    const conflicts = await db
      .select()
      .from(lessons)
      .where(
        and(
          ne(lessons.id, lessonId),
          sql`LOWER(TRIM(${lessons.room})) = ${normalizedRoom}`,
          lt(lessons.startTime, endDate),
          gt(lessons.endTime, startDate)
        )
      );

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      return res.status(409).json({
        error: `Teremütközés! A(z) "${conflict.room}" teremben ebben az időpontban már szerepel egy óra (${conflict.subject} – ${conflict.teacher}).`,
        conflict,
      });
    }

    await db
      .update(lessons)
      .set({
        subject,
        major,
        teacher,
        room,
        startTime: startDate,
        endTime: endDate,
        capacity,
        description: description || null,
      })
      .where(eq(lessons.id, lessonId));

    const [updated] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId));

    return res.status(200).json({
      message: "Nyílt óra sikeresen frissítve!",
      lesson: {
        ...updated,
        registeredCount,
        availableSpots: Math.max(0, updated.capacity - registeredCount),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba az óra frissítésekor." });
  }
});

// GET /api/lessons/:id/registrations - List registered visitors for a lesson (Admin only)
router.get("/:id/registrations", authenticate, requireAdmin, async (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ error: "Érvénytelen óra azonosító." });
    }

    const rows = await db
      .select({
        id: registrations.id,
        userId: users.id,
        name: users.name,
        email: users.email,
        registeredAt: registrations.createdAt,
      })
      .from(registrations)
      .innerJoin(users, eq(registrations.userId, users.id))
      .where(eq(registrations.lessonId, lessonId))
      .orderBy(asc(registrations.createdAt));

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// DELETE /api/lessons/:id - Delete a lesson and its registrations (Admin only)
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ error: "Érvénytelen óra azonosító." });
    }

    const [existing] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId));

    if (!existing) {
      return res.status(404).json({ error: "A keresett óra nem található." });
    }

    await db.transaction(async (tx) => {
      await tx.delete(registrations).where(eq(registrations.lessonId, lessonId));
      await tx.delete(lessons).where(eq(lessons.id, lessonId));
    });

    return res.status(200).json({
      message: "Az óra és a hozzá tartozó jelentkezések törölve lettek.",
      id: lessonId,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba az óra törlésekor." });
  }
});

module.exports = router;
