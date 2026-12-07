const {
  mysqlTable,
  int,
  varchar,
  datetime,
  timestamp,
  mysqlEnum,
  uniqueIndex,
  index,
} = require("drizzle-orm/mysql-core");

const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["visitor", "admin"]).notNull().default("visitor"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

const lessons = mysqlTable(
  "lessons",
  {
    id: int("id").primaryKey().autoincrement(),
    subject: varchar("subject", { length: 255 }).notNull(),
    major: varchar("major", { length: 120 }).notNull().default("Általános"),
    teacher: varchar("teacher", { length: 255 }).notNull(),
    room: varchar("room", { length: 100 }).notNull(),
    startTime: datetime("start_time").notNull(),
    endTime: datetime("end_time").notNull(),
    capacity: int("capacity").notNull(),
    description: varchar("description", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("lessons_room_time_idx").on(table.room, table.startTime, table.endTime)]
);

const registrations = mysqlTable(
  "registrations",
  {
    id: int("id").primaryKey().autoincrement(),
    userId: int("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: int("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("registrations_user_lesson_idx").on(table.userId, table.lessonId),
  ]
);

module.exports = { users, lessons, registrations };
