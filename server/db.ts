import { eq, and, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  profiles,
  rooms,
  questions,
  questionPacks,
  answers,
  sessionState,
  vipSubscriptions,
  roomHistory,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Profile queries
export async function getOrCreateProfile(userId: number, displayName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  await db.insert(profiles).values({
    userId,
    displayName,
    level: "1",
    vipStatus: false,
    traits: {},
    importedProfiles: [],
    completedRooms: 0,
  });

  const newProfile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  return newProfile[0];
}

export async function getProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get profile: database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get profile:", error);
    return null;
  }
}

export async function updateProfile(userId: number, updates: Record<string, any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(profiles)
    .set(updates)
    .where(eq(profiles.userId, userId));
}

// Room queries
export async function createRoom(creatorId: number, packId: number, code: string): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(rooms).values({
    code,
    creatorId,
    packId,
    status: "waiting",
  });

  const roomId = (result as any)[0]?.insertId as number;

  // Create session state
  await db.insert(sessionState).values({
    roomId: roomId,
    creatorCompletedChapters: [],
    partnerCompletedChapters: [],
    creatorRevealedChapters: [],
    partnerRevealedChapters: [],
  });

  return roomId;
}

export async function getRoomByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(rooms)
    .where(eq(rooms.code, code))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getRoomById(roomId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(rooms)
    .where(eq(rooms.id, roomId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function joinRoom(roomId: number, partnerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(rooms)
    .set({ partnerId, status: "active" })
    .where(eq(rooms.id, roomId));
}

export async function updateRoomProgress(
  roomId: number,
  userId: number,
  progress: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const room = await getRoomById(roomId);
  if (!room) throw new Error("Room not found");

  if (room.creatorId === userId) {
    await db
      .update(rooms)
      .set({ creatorChapterProgress: progress })
      .where(eq(rooms.id, roomId));
  } else if (room.partnerId === userId) {
    await db
      .update(rooms)
      .set({ partnerChapterProgress: progress })
      .where(eq(rooms.id, roomId));
  }
}

// Question pack queries
export async function getAllQuestionPacks() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(questionPacks);
}

export async function getQuestionPackById(packId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(questionPacks)
    .where(eq(questionPacks.id, packId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getQuestionsByPackAndChapter(packId: number, chapter: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(questions)
    .where(and(eq(questions.packId, packId), eq(questions.chapter, chapter)));
}

// Answer queries
export async function submitAnswer(
  roomId: number,
  userId: number,
  questionId: number,
  text: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if answer already exists
  const existing = await db
    .select()
    .from(answers)
    .where(
      and(
        eq(answers.roomId, roomId),
        eq(answers.userId, userId),
        eq(answers.questionId, questionId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    // Update existing
    await db
      .update(answers)
      .set({ text })
      .where(eq(answers.id, existing[0].id));
  } else {
    // Insert new
    await db.insert(answers).values({
      roomId,
      userId,
      questionId,
      text,
    });
  }
}

export async function getAnswersByRoomAndUser(roomId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(answers)
    .where(and(eq(answers.roomId, roomId), eq(answers.userId, userId)));
}

export async function getAnswersByRoomAndQuestion(roomId: number, questionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(answers)
    .where(and(eq(answers.roomId, roomId), eq(answers.questionId, questionId)));
}

// Session state queries
export async function getSessionState(roomId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(sessionState)
    .where(eq(sessionState.roomId, roomId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateSessionState(roomId: number, updates: Record<string, any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(sessionState)
    .set(updates)
    .where(eq(sessionState.roomId, roomId));
}

// VIP subscription queries
export async function getVipSubscription(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get VIP subscription: database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(vipSubscriptions)
      .where(eq(vipSubscriptions.userId, userId))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get VIP subscription:", error);
    return null;
  }
}

export async function createVipSubscription(
  userId: number,
  subscriptionType: "monthly" | "yearly" | "lifetime",
  amount: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(vipSubscriptions).values({
    userId: userId,
    subscriptionType: subscriptionType,
    amount: amount.toString(),
    currency: "ZAR",
    status: "active",
  });
}

// Chapter gating - count answers per user per chapter
export async function countAnswersByChapter(
  roomId: number,
  userId: number,
  packId: number,
  chapter: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get all questions for this pack/chapter
  const chapterQuestions = await db
    .select()
    .from(questions)
    .where(and(eq(questions.packId, packId), eq(questions.chapter, chapter)));

  // Count answers for this user in this room for these questions
  const userAnswers = await db
    .select()
    .from(answers)
    .where(
      and(
        eq(answers.roomId, roomId),
        eq(answers.userId, userId),
        inArray(
          answers.questionId,
          chapterQuestions.map((q) => q.id)
        )
      )
    );

  return {
    answered: userAnswers.length,
    total: chapterQuestions.length,
    isComplete: userAnswers.length === chapterQuestions.length,
  };
}

// Check if both users completed a chapter
export async function isChapterReadyForReveal(
  roomId: number,
  packId: number,
  chapter: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const room = await getRoomById(roomId);
  if (!room || !room.partnerId) return false;

  const creatorCount = await countAnswersByChapter(roomId, room.creatorId, packId, chapter);
  const partnerCount = await countAnswersByChapter(roomId, room.partnerId, packId, chapter);

  return creatorCount.isComplete && partnerCount.isComplete;
}

// Presence tracking - update last heartbeat
export async function updatePresenceHeartbeat(roomId: number, userId: number) {
  const db = await getDb();
  if (!db) return;

  try {
    const state = await getSessionState(roomId);
    if (!state) return;

    const room = await getRoomById(roomId);
    if (!room) return;

    const isCreator = room.creatorId === userId;
    const heartbeatKey = isCreator ? "creatorLastHeartbeat" : "partnerLastHeartbeat";

    await updateSessionState(roomId, {
      [heartbeatKey]: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Database] Failed to update presence heartbeat:", error);
  }
}

// Check if user is online (heartbeat within 30 seconds)
export async function isUserOnline(roomId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const state = await getSessionState(roomId);
    if (!state) return false;

    const room = await getRoomById(roomId);
    if (!room) return false;

    const isCreator = room.creatorId === userId;
    const heartbeatKey = isCreator ? "creatorLastHeartbeat" : "partnerLastHeartbeat";
    const lastHeartbeat = state[heartbeatKey as keyof typeof state] as string | undefined;

    if (!lastHeartbeat) return false;

    const lastHeartbeatTime = new Date(lastHeartbeat).getTime();
    const now = new Date().getTime();
    const thirtySecondsMs = 30 * 1000;

    return now - lastHeartbeatTime < thirtySecondsMs;
  } catch (error) {
    console.error("[Database] Failed to check user online status:", error);
    return false;
  }
}

// Room history
export async function recordRoomCompletion(
  roomId: number,
  creatorId: number,
  partnerId: number,
  packId: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(roomHistory).values({
    roomId,
    creatorId,
    partnerId,
    packId,
  });
}
