const { eq, sql } = require("drizzle-orm");
const db = require("./db");
const { users, lessons } = require("./schema");
const { hashPassword } = require("../utils/auth");

async function ensureSeedData() {
  try {
    // 1. Ensure default admin exists
    const adminEmail = "admin@mathiasz.hu";
    const [existingAdmin] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, adminEmail));

    if (!existingAdmin) {
      await db.insert(users).values({
        name: "Iskolai Adminisztrátor",
        email: adminEmail,
        passwordHash: hashPassword("Admin123!"),
        role: "admin",
      });
    }

    // 2. Ensure demo visitor exists
    const visitorEmail = "latogato@mathiasz.hu";
    const [existingVisitor] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, visitorEmail));

    if (!existingVisitor) {
      await db.insert(users).values({
        name: "Kiss Anna",
        email: visitorEmail,
        passwordHash: hashPassword("Latogato123!"),
        role: "visitor",
      });
    }

    // 3. Seed sample open-day lessons if table is empty
    const [countRow] = await db
      .select({ count: sql`COUNT(*)`.mapWith(Number) })
      .from(lessons);

    if ((countRow?.count || 0) === 0) {
      const openDayDate = new Date();
      openDayDate.setDate(openDayDate.getDate() + 7);
      const yyyy = openDayDate.getFullYear();
      const mm = String(openDayDate.getMonth() + 1).padStart(2, "0");
      const dd = String(openDayDate.getDate()).padStart(2, "0");
      const datePrefix = `${yyyy}-${mm}-${dd}`;

      await db.insert(lessons).values([
        {
          subject: "Informatika – Webfejlesztés alapjai",
          teacher: "Kovács Gábor",
          room: "C1",
          startTime: new Date(`${datePrefix}T08:30:00`),
          endTime: new Date(`${datePrefix}T09:15:00`),
          capacity: 18,
          description: "Interaktív bevezetés a modern weboldalak és alkalmazások világába.",
        },
        {
          subject: "Matematika – Logikai játékok",
          teacher: "Nagy Eszter",
          room: "A1",
          startTime: new Date(`${datePrefix}T08:30:00`),
          endTime: new Date(`${datePrefix}T09:15:00`),
          capacity: 24,
          description: "Játékos feladatmegoldás és érettségi előkészítő betekintés.",
        },
        {
          subject: "Angol nyelv – Kommunikációs óra",
          teacher: "Szabó Márta",
          room: "B4",
          startTime: new Date(`${datePrefix}T09:30:00`),
          endTime: new Date(`${datePrefix}T10:15:00`),
          capacity: 16,
          description: "Beszédközpontú nyelvóra játékos szituációs gyakorlatokkal.",
        },
        {
          subject: "Fizika – Látványos kísérletek",
          teacher: "Tóth László",
          room: "Gyakorló Terem",
          startTime: new Date(`${datePrefix}T10:30:00`),
          endTime: new Date(`${datePrefix}T11:15:00`),
          capacity: 20,
          description: "Elektromosságtani és optikai bemutató kísérletek a laborban.",
        },
        {
          subject: "Gazdasági és vállalkozási ismeretek",
          teacher: "Horváth Péter",
          room: "D2",
          startTime: new Date(`${datePrefix}T11:30:00`),
          endTime: new Date(`${datePrefix}T12:15:00`),
          capacity: 22,
          description: "Hogyan működik egy modern vállalkozás? Technikumi ízelítő.",
        },
      ]);
    }
  } catch (error) {
    console.warn("[SEED] Demo adatok inicializálása sikertelen:", error.message);
  }
}

module.exports = { ensureSeedData };
