import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  extractTraitsFromBio,
  extractTraitsFromJSON,
  calculateCompatibilityScore,
  getTraitInterpretation,
} from "./trait-extraction";
import { updateProfile, getProfileByUserId } from "./db";

export const traitExtractionRouter = router({
  /**
   * Extract traits from a dating bio text
   * Uses LLM to analyze and return structured trait scores
   */
  extractFromBio: protectedProcedure
    .input(
      z.object({
        bioText: z.string().min(10).max(5000),
        saveToProfile: z.boolean().optional().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await extractTraitsFromBio(input.bioText);

        // Optionally save to user's profile
        if (input.saveToProfile) {
          try {
            const currentProfile = await getProfileByUserId(ctx.user.id);
            const existingTraits = (currentProfile?.traits as Record<string, number>) || {};

            // Merge new traits with existing ones (average them)
            const mergedTraits = { ...existingTraits };
            Object.entries(result.traits).forEach(([key, value]) => {
              if (existingTraits[key] !== undefined) {
                mergedTraits[key] = (existingTraits[key] + value) / 2;
              } else {
                mergedTraits[key] = value;
              }
            });

            await updateProfile(ctx.user.id, {
              traits: mergedTraits,
            });
          } catch (profileError) {
            console.warn("[TraitExtraction] Could not save to profile:", profileError);
            // Continue without saving - trait extraction still succeeds
          }
        }

        return result;
      } catch (error) {
        console.error("[TraitExtraction] Error extracting traits:", error);
        throw new Error(
          `Failed to extract traits: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  /**
   * Extract traits from structured JSON profile data
   * Useful for importing from platforms that export JSON
   */
  extractFromJSON: protectedProcedure
    .input(
      z.object({
        profileData: z.record(z.string(), z.any()),
        saveToProfile: z.boolean().optional().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await extractTraitsFromJSON(input.profileData);

        if (input.saveToProfile) {
          try {
            const currentProfile = await getProfileByUserId(ctx.user.id);
            const existingTraits = (currentProfile?.traits as Record<string, number>) || {};

            const mergedTraits = { ...existingTraits };
            Object.entries(result.traits).forEach(([key, value]) => {
              if (existingTraits[key] !== undefined) {
                mergedTraits[key] = (existingTraits[key] + value) / 2;
              } else {
                mergedTraits[key] = value;
              }
            });

            await updateProfile(ctx.user.id, {
              traits: mergedTraits,
            });
          } catch (profileError) {
            console.warn("[TraitExtraction] Could not save to profile:", profileError);
            // Continue without saving - trait extraction still succeeds
          }
        }

        return result;
      } catch (error) {
        console.error("[TraitExtraction] Error extracting from JSON:", error);
        throw new Error(
          `Failed to extract traits from JSON: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  /**
   * Get trait interpretation for display
   * Returns human-readable description of a trait score
   */
  getInterpretation: protectedProcedure
    .input(
      z.object({
        traitName: z.enum([
          "openness",
          "conscientiousness",
          "extraversion",
          "agreeableness",
          "neuroticism",
          "authenticity",
          "humor",
          "ambition",
          "emotionalIntelligence",
          "spirituality",
          "independence",
          "romanticism",
          "adventurousness",
          "creativity",
          "intellectualism",
        ]),
        score: z.number().min(0).max(10),
      })
    )
    .query(({ input }) => {
      try {
        const interpretation = getTraitInterpretation(
          input.traitName,
          input.score
        );
        return { interpretation };
      } catch (error) {
        console.error("[TraitExtraction] Error getting interpretation:", error);
        return { interpretation: "Unable to interpret trait" };
      }
    }),

  /**
   * Calculate compatibility between two trait profiles
   * Returns 0-100 score based on trait alignment
   */
  calculateCompatibility: protectedProcedure
    .input(
      z.object({
        traits1: z.record(z.string(), z.number()),
        traits2: z.record(z.string(), z.number()),
      })
    )
    .query(({ input }) => {
      try {
        const score = calculateCompatibilityScore(
          input.traits1 as any,
          input.traits2 as any
        );
        return { compatibilityScore: score };
      } catch (error) {
        console.error("[TraitExtraction] Error calculating compatibility:", error);
        return { compatibilityScore: 0 };
      }
    }),
});
