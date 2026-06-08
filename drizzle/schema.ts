import {
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with profile-related fields for Text to Impress.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * User profiles: persistent identity data, leveling, VIP status, traits.
 * Traits and imported_profiles stored as JSON for flexibility.
 */
export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  displayName: varchar("displayName", { length: 255 }).notNull(),
  level: mysqlEnum("level", ["1", "2", "3"]).default("1").notNull(),
  vipStatus: boolean("vipStatus").default(false).notNull(),
  vipExpiresAt: timestamp("vipExpiresAt"),
  traits: json("traits").default({}).notNull(), // JSON object: { trait_name: score, ... }
  importedProfiles: json("importedProfiles").default([]).notNull(), // JSON array of imported profile objects
  completedRooms: int("completedRooms").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;

/**
 * Rooms: shared sessions between two users.
 * 6-character code, creator + partner, shared state.
 */
export const rooms = mysqlTable("rooms", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 6 }).notNull().unique(),
  creatorId: int("creatorId").notNull(),
  partnerId: int("partnerId"),
  packId: int("packId").notNull(),
  currentChapter: int("currentChapter").default(1).notNull(), // 1, 2, or 3
  creatorChapterProgress: int("creatorChapterProgress").default(0).notNull(), // 0-7
  partnerChapterProgress: int("partnerChapterProgress").default(0).notNull(), // 0-7
  status: mysqlEnum("status", ["waiting", "active", "completed", "abandoned"]).default("waiting").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  expiresAt: timestamp("expiresAt"), // For cleanup of abandoned rooms
});

export type Room = typeof rooms.$inferSelect;
export type InsertRoom = typeof rooms.$inferInsert;

/**
 * Question packs: preloaded sets of 21 questions (3 chapters x 7 questions).
 */
export const questionPacks = mysqlTable("questionPacks", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  level: mysqlEnum("level", ["1", "2", "3"]).default("1").notNull(),
  gradientStart: varchar("gradientStart", { length: 7 }).default("#1a1a1a").notNull(), // Hex color
  gradientEnd: varchar("gradientEnd", { length: 7 }).default("#2a2a2a").notNull(), // Hex color
  accentColor: varchar("accentColor", { length: 7 }).default("#c6a36a").notNull(), // Gold default
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type QuestionPack = typeof questionPacks.$inferSelect;
export type InsertQuestionPack = typeof questionPacks.$inferInsert;

/**
 * Questions: individual questions within a pack.
 * Linked to pack and chapter.
 */
export const questions = mysqlTable("questions", {
  id: int("id").autoincrement().primaryKey(),
  packId: int("packId").notNull(),
  chapter: int("chapter").notNull(), // 1, 2, or 3
  questionNumber: int("questionNumber").notNull(), // 1-7 within chapter
  text: text("text").notNull(),
  hint: text("hint"), // Optional guidance
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = typeof questions.$inferInsert;

/**
 * Answers: user responses to questions within a room session.
 * Stored per user per question.
 */
export const answers = mysqlTable("answers", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull(),
  userId: int("userId").notNull(),
  questionId: int("questionId").notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Answer = typeof answers.$inferSelect;
export type InsertAnswer = typeof answers.$inferInsert;

/**
 * Session state: tracks chapter completion per user.
 * Used for enforcing chapter gating.
 */
export const sessionState = mysqlTable("sessionState", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().unique(),
  creatorCompletedChapters: json("creatorCompletedChapters").default([]).notNull(), // [1, 2] = chapters completed
  partnerCompletedChapters: json("partnerCompletedChapters").default([]).notNull(),
  creatorRevealedChapters: json("creatorRevealedChapters").default([]).notNull(), // Chapters where answers have been revealed
  partnerRevealedChapters: json("partnerRevealedChapters").default([]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SessionState = typeof sessionState.$inferSelect;
export type InsertSessionState = typeof sessionState.$inferInsert;

/**
 * VIP subscriptions: track subscription status and payment history.
 */
export const vipSubscriptions = mysqlTable("vipSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  subscriptionType: mysqlEnum("subscriptionType", ["monthly", "yearly", "lifetime"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("ZAR").notNull(),
  status: mysqlEnum("status", ["active", "cancelled", "expired"]).default("active").notNull(),
  startDate: timestamp("startDate").defaultNow().notNull(),
  renewalDate: timestamp("renewalDate"),
  cancelledAt: timestamp("cancelledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VipSubscription = typeof vipSubscriptions.$inferSelect;
export type InsertVipSubscription = typeof vipSubscriptions.$inferInsert;

/**
 * Room history: tracks completed rooms for analytics and replay.
 */
export const roomHistory = mysqlTable("roomHistory", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull(),
  creatorId: int("creatorId").notNull(),
  partnerId: int("partnerId").notNull(),
  packId: int("packId").notNull(),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RoomHistory = typeof roomHistory.$inferSelect;
export type InsertRoomHistory = typeof roomHistory.$inferInsert;

/**
 * Bookmarks: users can bookmark questions for later reference.
 */
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  questionId: int("questionId").notNull(),
  packId: int("packId").notNull(),
  notes: text("notes"), // Optional user notes about the question
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = typeof bookmarks.$inferInsert;

/**
 * Session summaries: post-session insights and statistics.
 */
export const sessionSummaries = mysqlTable("sessionSummaries", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull(),
  creatorId: int("creatorId").notNull(),
  partnerId: int("partnerId").notNull(),
  packId: int("packId").notNull(),
  totalQuestionsAnswered: int("totalQuestionsAnswered").notNull(),
  timeSpentMinutes: int("timeSpentMinutes").notNull(),
  emotionalJourneyData: json("emotionalJourneyData").default({}).notNull(), // JSON: { chapter: 1, themes: [...], intensity: 0-10 }
  keyThemes: json("keyThemes").default([]).notNull(), // JSON array of identified themes
  compatibilityScore: decimal("compatibilityScore", { precision: 5, scale: 2 }), // 0-100 score for VIP users
  insights: json("insights").default({}).notNull(), // JSON: { creator: {...}, partner: {...} }
  sharedSummary: text("sharedSummary"), // Optional summary both users can see
  creatorPrivateSummary: text("creatorPrivateSummary"), // Creator-only insights
  partnerPrivateSummary: text("partnerPrivateSummary"), // Partner-only insights
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SessionSummary = typeof sessionSummaries.$inferSelect;
export type InsertSessionSummary = typeof sessionSummaries.$inferInsert;
