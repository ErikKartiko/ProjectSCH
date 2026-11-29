import { pgTable, uuid, varchar, text, timestamp, integer, boolean, uniqueIndex, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("lecturer"), // admin | lecturer
  nidn: varchar("nidn", { length: 50 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessionsAuth = pgTable("sessions_auth", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const faculties = pgTable("faculties", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const studyPrograms = pgTable("study_programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  facultyId: uuid("faculty_id").references(() => faculties.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const academicPeriods = pgTable("academic_periods", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  semester: varchar("semester", { length: 50 }).notNull(),
  startDate: timestamp("start_date", { withTimezone: true }),
  endDate: timestamp("end_date", { withTimezone: true }),
  isActive: boolean("is_active").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  studyProgramId: uuid("study_program_id").references(() => studyPrograms.id),
  lecturerId: uuid("lecturer_id").references(() => users.id),
  code: varchar("code", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  sks: integer("sks").default(3).notNull(),
  defaultDuration: integer("default_duration").default(20).notNull(),
  bufferMinutes: integer("buffer_minutes").default(5).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const courseOfferings = pgTable("course_offerings", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  academicPeriodId: uuid("academic_period_id").references(() => academicPeriods.id),
  lecturerId: uuid("lecturer_id").references(() => users.id),
  className: varchar("class_name", { length: 100 }).default("A"),
  defaultDuration: integer("default_duration").default(20),
  bufferMinutes: integer("buffer_minutes").default(5),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const assessmentSessions = pgTable("assessment_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  lecturerId: uuid("lecturer_id").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  submissionStart: timestamp("submission_start", { withTimezone: true }),
  submissionEnd: timestamp("submission_end", { withTimezone: true }),
  examStart: timestamp("exam_start", { withTimezone: true }),
  examEnd: timestamp("exam_end", { withTimezone: true }),
  defaultDuration: integer("default_duration"),
  bufferMinutes: integer("buffer_minutes").default(5),
  maxGroups: integer("max_groups").default(30),
  location: varchar("location", { length: 255 }),
  meetingLink: text("meeting_link"),
  status: varchar("status", { length: 20 }).default("draft").notNull(), // draft open closed completed
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const submissionLinks = pgTable("submission_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").notNull().references(() => assessmentSessions.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 128 }).notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const projectGroups = pgTable("project_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").notNull().references(() => assessmentSessions.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  leaderName: varchar("leader_name", { length: 255 }).notNull(),
  leaderEmail: varchar("leader_email", { length: 255 }).notNull(),
  leaderPhone: varchar("leader_phone", { length: 50 }),
  customDuration: integer("custom_duration"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("uq_group_session_name").on(t.sessionId, t.name)]);

export const groupMembers = pgTable("group_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  groupId: uuid("group_id").notNull().references(() => projectGroups.id, { onDelete: "cascade" }),
  nim: varchar("nim", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  isLeader: boolean("is_leader").default(false).notNull(),
});

export const scheduleRequests = pgTable("schedule_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  groupId: uuid("group_id").notNull().references(() => projectGroups.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").notNull().references(() => assessmentSessions.id, { onDelete: "cascade" }),
  referenceCode: varchar("reference_code", { length: 20 }).notNull().unique(),
  trackingTokenHash: text("tracking_token_hash").notNull(),
  status: varchar("status", { length: 30 }).default("pending").notNull(), // pending approved rejected revision_requested cancelled
  lecturerNote: text("lecturer_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("uq_request_group_session").on(t.groupId, t.sessionId)]);

export const scheduleOptions = pgTable("schedule_options", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id").notNull().references(() => scheduleRequests.id, { onDelete: "cascade" }),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  label: varchar("label", { length: 50 }),
});

export const lecturerAvailability = pgTable("lecturer_availability", {
  id: uuid("id").defaultRandom().primaryKey(),
  lecturerId: uuid("lecturer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).default("busy"),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const confirmedSchedules = pgTable("confirmed_schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id").notNull().references(() => scheduleRequests.id, { onDelete: "cascade" }),
  groupId: uuid("group_id").notNull().references(() => projectGroups.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").notNull().references(() => assessmentSessions.id, { onDelete: "cascade" }),
  lecturerId: uuid("lecturer_id").notNull().references(() => users.id),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  bufferMinutes: integer("buffer_minutes").default(5).notNull(),
  status: varchar("status", { length: 20 }).default("confirmed").notNull(), // confirmed completed cancelled
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scheduleDecisions = pgTable("schedule_decisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id").notNull().references(() => scheduleRequests.id, { onDelete: "cascade" }),
  lecturerId: uuid("lecturer_id").references(() => users.id),
  action: varchar("action", { length: 30 }).notNull(), // approved rejected revision offered completed
  reason: text("reason"),
  offeredStart: timestamp("offered_start", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scheduleChangeRequests = pgTable("schedule_change_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id").notNull().references(() => scheduleRequests.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(), // reschedule cancel
  reason: text("reason").notNull(),
  proposedStart: timestamp("proposed_start", { withTimezone: true }),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const emailLogs = pgTable("email_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipient: varchar("recipient", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  status: varchar("status", { length: 20 }).default("queued").notNull(), // queued sent failed simulated
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  action: varchar("action", { length: 100 }).notNull(),
  details: text("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
