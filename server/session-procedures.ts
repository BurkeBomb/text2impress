import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getRoomById,
  getSessionState,
  updateSessionState,
  countAnswersByChapter,
  isChapterReadyForReveal,
  updatePresenceHeartbeat,
} from "./db";

export const sessionProcedures = router({
  // Get current session state
  getState: publicProcedure
    .input(z.object({ roomId: z.number() }))
    .query(async ({ input }) => {
      return await getSessionState(input.roomId);
    }),

  // Heartbeat to track presence
  heartbeat: protectedProcedure
    .input(z.object({ roomId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await updatePresenceHeartbeat(input.roomId, ctx.user.id);
      return { success: true };
    }),

  // Check if chapter is ready for reveal (both users completed)
  isChapterReady: publicProcedure
    .input(z.object({ roomId: z.number(), packId: z.number(), chapter: z.number() }))
    .query(async ({ input }) => {
      return await isChapterReadyForReveal(input.roomId, input.packId, input.chapter);
    }),

  // Mark chapter as complete with STRICT GATING
  markChapterComplete: protectedProcedure
    .input(z.object({ roomId: z.number(), chapter: z.number(), packId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const room = await getRoomById(input.roomId);
      if (!room) throw new Error("Room not found");

      const state = await getSessionState(input.roomId);
      if (!state) throw new Error("Session state not found");

      // STRICT GATING: Verify exactly 7 answers exist for this chapter
      const chapterStatus = await countAnswersByChapter(
        input.roomId,
        ctx.user.id,
        input.packId,
        input.chapter
      );

      if (!chapterStatus.isComplete) {
        throw new Error(
          `Cannot mark chapter complete: only ${chapterStatus.answered}/${chapterStatus.total} questions answered`
        );
      }

      const isCreator = room.creatorId === ctx.user.id;
      const completedKey = isCreator
        ? "creatorCompletedChapters"
        : "partnerCompletedChapters";

      const completed = state[completedKey as keyof typeof state] as number[];
      if (!completed.includes(input.chapter)) {
        completed.push(input.chapter);
      }

      const updates = { [completedKey]: completed };
      await updateSessionState(input.roomId, updates);

      return await getSessionState(input.roomId);
    }),

  // Reveal chapter (called after both users completed)
  revealChapter: protectedProcedure
    .input(z.object({ roomId: z.number(), chapter: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const room = await getRoomById(input.roomId);
      if (!room) throw new Error("Room not found");

      const state = await getSessionState(input.roomId);
      if (!state) throw new Error("Session state not found");

      // Verify both users completed this chapter
      const creatorCompleted = (state.creatorCompletedChapters as number[]).includes(input.chapter);
      const partnerCompleted = (state.partnerCompletedChapters as number[]).includes(input.chapter);

      if (!creatorCompleted || !partnerCompleted) {
        throw new Error("Both users must complete the chapter before revealing");
      }

      const isCreator = room.creatorId === ctx.user.id;
      const revealedKey = isCreator
        ? "creatorRevealedChapters"
        : "partnerRevealedChapters";

      const revealed = state[revealedKey as keyof typeof state] as number[];
      if (!revealed.includes(input.chapter)) {
        revealed.push(input.chapter);
      }

      const updates = { [revealedKey]: revealed };
      await updateSessionState(input.roomId, updates);

      return await getSessionState(input.roomId);
    }),
});
