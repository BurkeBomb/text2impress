import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getOrCreateProfile,
  getProfileByUserId,
  updateProfile,
  createRoom,
  getRoomByCode,
  getRoomById,
  joinRoom,
  getAllQuestionPacks,
  getQuestionPackById,
  getQuestionsByPackAndChapter,
  submitAnswer,
  getAnswersByRoomAndUser,
  getAnswersByRoomAndQuestion,
  getSessionState,
  updateSessionState,
  getVipSubscription,
  createVipSubscription,
  recordRoomCompletion,
  updateRoomProgress,
  countAnswersByChapter,
  isChapterReadyForReveal,
  updatePresenceHeartbeat,
  isUserOnline,
} from "./db";

import { nanoid } from "nanoid";
import { invokeLLM } from "./_core/llm";
import { traitExtractionRouter } from "./trait-extraction-router";
import { sessionProcedures } from "./session-procedures";

export const appRouter = router({
  system: systemRouter,
  traits: traitExtractionRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Profile procedures
  profile: router({
    getOrCreate: protectedProcedure
      .input(z.object({ displayName: z.string().min(1).max(255) }))
      .mutation(async ({ input, ctx }) => {
        const profile = await getOrCreateProfile(ctx.user.id, input.displayName);
        return profile;
      }),

    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getProfileByUserId(ctx.user.id);
      return profile;
    }),

    update: protectedProcedure
      .input(
        z.object({
          displayName: z.string().min(1).max(255).optional(),
          traits: z.record(z.string(), z.number()).optional(),
          importedProfiles: z.array(z.any()).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const updates: Record<string, any> = {};
        if (input.displayName) updates.displayName = input.displayName;
        if (input.traits) updates.traits = input.traits;
        if (input.importedProfiles) updates.importedProfiles = input.importedProfiles;

        await updateProfile(ctx.user.id, updates);
        return await getProfileByUserId(ctx.user.id);
      }),
  }),

  // Question pack procedures
  packs: router({
    getAll: publicProcedure.query(async () => {
      return await getAllQuestionPacks();
    }),

    getById: publicProcedure
      .input(z.object({ packId: z.number() }))
      .query(async ({ input }) => {
        return await getQuestionPackById(input.packId);
      }),

    getQuestions: publicProcedure
      .input(z.object({ packId: z.number(), chapter: z.number() }))
      .query(async ({ input }) => {
        return await getQuestionsByPackAndChapter(input.packId, input.chapter);
      }),
  }),

  // Room procedures
  rooms: router({
    create: protectedProcedure
      .input(z.object({ packId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const code = nanoid(6).toUpperCase();
        const roomId = await createRoom(ctx.user.id, input.packId, code);
        const room = await getRoomById(roomId);
        return room;
      }),

    getByCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        return await getRoomByCode(input.code);
      }),

    getById: publicProcedure
      .input(z.object({ roomId: z.number() }))
      .query(async ({ input }) => {
        return await getRoomById(input.roomId);
      }),

    join: protectedProcedure
      .input(z.object({ roomId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const room = await getRoomById(input.roomId);
        if (!room) throw new Error("Room not found");
        if (room.partnerId) throw new Error("Room is full");

        await joinRoom(input.roomId, ctx.user.id);
        return await getRoomById(input.roomId);
      }),

    updateProgress: protectedProcedure
      .input(z.object({ roomId: z.number(), progress: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await updateRoomProgress(input.roomId, ctx.user.id, input.progress);
        return await getRoomById(input.roomId);
      }),
  }),

  // Answer procedures
  answers: router({
    submit: protectedProcedure
      .input(
        z.object({
          roomId: z.number(),
          questionId: z.number(),
          text: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await submitAnswer(input.roomId, ctx.user.id, input.questionId, input.text);
        // Update presence heartbeat on answer submission
        await updatePresenceHeartbeat(input.roomId, ctx.user.id);
        return { success: true };
      }),

    getByRoom: publicProcedure
      .input(z.object({ roomId: z.number(), userId: z.number() }))
      .query(async ({ input }) => {
        return await getAnswersByRoomAndUser(input.roomId, input.userId);
      }),

    getByQuestion: publicProcedure
      .input(z.object({ roomId: z.number(), questionId: z.number() }))
      .query(async ({ input }) => {
        return await getAnswersByRoomAndQuestion(input.roomId, input.questionId);
      }),

    // Get chapter completion status
    getChapterStatus: publicProcedure
      .input(z.object({ roomId: z.number(), packId: z.number(), chapter: z.number(), userId: z.number() }))
      .query(async ({ input }) => {
        return await countAnswersByChapter(input.roomId, input.userId, input.packId, input.chapter);
      }),
  }),

  // Session state procedures with strict chapter gating
  session: sessionProcedures,

  // AI text generation for the app brand
  impress: router({
    generateText: publicProcedure
      .input(
        z.object({
          occasion: z.string().min(1).max(200),
          audience: z.string().min(1).max(200),
          context: z.string().max(1000).optional(),
          tone: z.enum(["sincere", "playful", "confident", "thoughtful"]),
          length: z.enum(["short", "medium", "long"]),
        })
      )
      .mutation(async ({ input }) => {
        const systemPrompt = `You are a polished messaging assistant. Compose a warm, confident, and memorable message that helps the user impress their recipient without sounding forced or over-the-top.`;

        const userPrompt = `Write a ${input.length} ${input.tone} message for the following situation:\n\nOccasion: ${input.occasion}\nRecipient: ${input.audience}\n${input.context ? `Additional context: ${input.context}\n` : ""}\n\nReturn only the final message. Keep it natural, sincere, and easy to share.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          maxTokens: 180,
        });

        const content = response.choices?.[0]?.message?.content;
        if (!content) {
          throw new Error("No message returned from AI");
        }

        const text = Array.isArray(content)
          ? content
              .map((part) =>
                typeof part === "string"
                  ? part
                  : part.type === "text"
                  ? part.text
                  : ""
              )
              .join("")
          : content;

        return { text: text.trim() };
      }),
  }),

  // VIP procedures
  vip: router({
    getSubscription: protectedProcedure.query(async ({ ctx }) => {
      return await getVipSubscription(ctx.user.id);
    }),

    createSubscription: protectedProcedure
      .input(
        z.object({
          subscriptionType: z.enum(["monthly", "yearly", "lifetime"]),
          amount: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await createVipSubscription(
          ctx.user.id,
          input.subscriptionType,
          input.amount
        );

        // Update profile to VIP
        await updateProfile(ctx.user.id, {
          vipStatus: true,
          level: "3",
        });

        return await getVipSubscription(ctx.user.id);
      }),
  }),

  // Room history
  history: router({
    recordCompletion: protectedProcedure
      .input(
        z.object({
          roomId: z.number(),
          partnerId: z.number(),
          packId: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await recordRoomCompletion(input.roomId, ctx.user.id, input.partnerId, input.packId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
