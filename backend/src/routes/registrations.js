const express = require("express");
const { and, asc, eq, sql } = require("drizzle-orm");
const db = require("../db/db");
const { lessons, registrations } = require("../db/schema");
const { authenticate } = require("../utils/auth");

const router = express.Router();

// GET /api/registrations/my - Get current user's booked lessons (Saját menetrend)
router.get("/my", authenticate, async (req, res) => {
  try {
    const myLessons = await db
      .select({
        registrationId: registrations.id,
        registeredAt: registrations.createdAt,
        id: lessons.id,
        subject: lessons.subject,
        major: lessons.major,
        teacher: lessons.teacher,
        room: lessons.room,
        startTime: lessons.startTime,
        endTime: lessons.endTime,
        capacity: lessons.capacity,
        description: lessons.description,
      })
      .from(registrations)
      .innerJoin(lessons, eq(registrations.lessonId, lessons.id))
      .where(eq(registrations.userId, req.user.id))
      .orderBy(asc(lessons.startTime));

    return res.status(200).json(myLessons);
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba a menetrend lekérdezésekor." });
  }
});

// POST /api/registrations - Register current user for a lesson
router.post("/", authenticate, async (req, res) => {
  try {
    const lessonId = Number(req.body.lessonId);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ error: "Érvénytelen óra azonosító." });
    }

    const result = await db.transaction(async (tx) => {
      const [lesson] = await tx
        .select()
        .from(lessons)
        .where(eq(lessons.id, lessonId));

      if (!lesson) {
        return { status: 404, body: { error: "A kiválasztott óra nem található." } };
      }

      const [existing] = await tx
        .select({ id: registrations.id })
        .from(registrations)
        .where(
          and(
            eq(registrations.userId, req.user.id),
            eq(registrations.lessonId, lessonId)
          )
        );

      if (existing) {
        return { status: 409, body: { error: "Már jelentkeztél erre az órára." } };
      }

      const [countRow] = await tx
        .select({ count: sql`COUNT(*)`.mapWith(Number) })
        .from(registrations)
        .where(eq(registrations.lessonId, lessonId));

      const currentCount = countRow?.count || 0;
      if (currentCount >= lesson.capacity) {
        return {
          status: 409,
          body: { error: "Sajnos ez az óra már betelt, nincs több szabad hely." },
        };
      }

      const [inserted] = await tx.insert(registrations).values({
        userId: req.user.id,
        lessonId,
      });

      return {
        status: 201,
        body: {
          message: `Sikeres jelentkezés: ${lesson.subject} (${lesson.room})`,
          registrationId: inserted.insertId,
          lessonId,
        },
      };
    });

    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba a jelentkezés során." });
  }
});

// DELETE /api/registrations/:lessonId - Cancel registration for a lesson
router.delete("/:lessonId", authenticate, async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ error: "Érvénytelen óra azonosító." });
    }

    const [existing] = await db
      .select({ id: registrations.id })
      .from(registrations)
      .where(
        and(
          eq(registrations.userId, req.user.id),
          eq(registrations.lessonId, lessonId)
        )
      );

    if (!existing) {
      return res.status(404).json({ error: "Nem található jelentkezés ehhez az órához." });
    }

    await db
      .delete(registrations)
      .where(
        and(
          eq(registrations.userId, req.user.id),
          eq(registrations.lessonId, lessonId)
        )
      );

    return res.status(200).json({
      message: "A jelentkezés sikeresen visszamondva, a hely felszabadult.",
      lessonId,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hiba a visszamondás során." });
  }
});

module.exports = router;
