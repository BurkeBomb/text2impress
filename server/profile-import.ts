/**
 * Profile Import System
 * Parses user-provided bios, dating app profiles, and JSON to extract traits
 */

export interface ExtractedTraits {
  [key: string]: number;
}

export interface ImportedProfile {
  source: string;
  rawText: string;
  extractedAt: Date;
  traits: ExtractedTraits;
}

/**
 * Trait keywords mapped to trait names and weights
 * Used for simple keyword-based trait inference
 */
const TRAIT_KEYWORDS: Record<string, { trait: string; weight: number }[]> = {
  // Openness
  "creative|artistic|imaginative|innovative|curious|adventurous|experimental": [
    { trait: "openness", weight: 0.8 },
  ],
  "conventional|traditional|practical|realistic": [
    { trait: "openness", weight: -0.5 },
  ],

  // Conscientiousness
  "organized|disciplined|responsible|reliable|hardworking|focused|dedicated": [
    { trait: "conscientiousness", weight: 0.8 },
  ],
  "spontaneous|carefree|laid-back|relaxed|flexible": [
    { trait: "conscientiousness", weight: -0.5 },
  ],

  // Extraversion
  "outgoing|social|friendly|talkative|energetic|extroverted|charismatic": [
    { trait: "extraversion", weight: 0.8 },
  ],
  "introverted|quiet|reserved|shy|solitary|private": [
    { trait: "extraversion", weight: -0.5 },
  ],

  // Agreeableness
  "kind|compassionate|empathetic|caring|helpful|generous|cooperative": [
    { trait: "agreeableness", weight: 0.8 },
  ],
  "competitive|assertive|aggressive|blunt|critical": [
    { trait: "agreeableness", weight: -0.5 },
  ],

  // Neuroticism
  "anxious|stressed|emotional|sensitive|moody|insecure": [
    { trait: "neuroticism", weight: 0.8 },
  ],
  "calm|stable|confident|secure|grounded|resilient": [
    { trait: "neuroticism", weight: -0.5 },
  ],

  // Intimacy-related traits
  "romantic|affectionate|passionate|sensual|intimate|vulnerable": [
    { trait: "intimacy_comfort", weight: 0.8 },
  ],
  "detached|distant|reserved|guarded": [
    { trait: "intimacy_comfort", weight: -0.5 },
  ],

  // Emotional depth
  "introspective|reflective|thoughtful|philosophical|deep|meaningful": [
    { trait: "emotional_depth", weight: 0.8 },
  ],
  "superficial|shallow|light-hearted": [
    { trait: "emotional_depth", weight: -0.5 },
  ],
};

/**
 * Extract traits from bio text using keyword matching
 */
export function extractTraitsFromBio(bioText: string): ExtractedTraits {
  const traits: ExtractedTraits = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0,
    intimacy_comfort: 0,
    emotional_depth: 0,
  };

  const lowerText = bioText.toLowerCase();
  let totalMatches = 0;

  // Match keywords and accumulate trait scores
  for (const [keywords, traitList] of Object.entries(TRAIT_KEYWORDS)) {
    const keywordArray = keywords.split("|");
    for (const keyword of keywordArray) {
      if (lowerText.includes(keyword)) {
        for (const { trait, weight } of traitList) {
          traits[trait] = (traits[trait] || 0) + weight;
        }
        totalMatches++;
      }
    }
  }

  // Normalize scores to 0-1 range
  if (totalMatches > 0) {
    for (const key in traits) {
      // Clamp to -1 to 1, then normalize to 0-1
      traits[key] = Math.max(0, Math.min(1, (traits[key] + 5) / 10));
    }
  }

  return traits;
}

/**
 * Parse structured JSON profile data
 */
export function parseJsonProfile(
  jsonText: string
): { success: boolean; data?: any; error?: string } {
  try {
    const data = JSON.parse(jsonText);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: `Invalid JSON: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

/**
 * Extract traits from structured JSON profile
 */
export function extractTraitsFromJson(jsonData: any): ExtractedTraits {
  const traits: ExtractedTraits = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0,
    intimacy_comfort: 0,
    emotional_depth: 0,
  };

  // Try to extract common profile fields
  const bioFields = [
    jsonData.bio,
    jsonData.description,
    jsonData.about,
    jsonData.profile_text,
    jsonData.summary,
  ].filter((f) => typeof f === "string");

  for (const bio of bioFields) {
    const extractedTraits = extractTraitsFromBio(bio);
    for (const [key, value] of Object.entries(extractedTraits)) {
      traits[key] = (traits[key] || 0) + value;
    }
  }

  // Average if multiple fields were processed
  if (bioFields.length > 1) {
    for (const key in traits) {
      traits[key] = traits[key] / bioFields.length;
    }
  }

  // If JSON has explicit trait fields, use those
  if (jsonData.traits && typeof jsonData.traits === "object") {
    for (const [key, value] of Object.entries(jsonData.traits)) {
      if (typeof value === "number") {
        traits[key] = Math.max(0, Math.min(1, value));
      }
    }
  }

  return traits;
}

/**
 * Process imported profile (bio or JSON)
 */
export function processImportedProfile(
  source: string,
  rawText: string
): { success: boolean; profile?: ImportedProfile; error?: string } {
  let traits: ExtractedTraits = {};

  // Try JSON first
  if (rawText.trim().startsWith("{")) {
    const parseResult = parseJsonProfile(rawText);
    if (parseResult.success && parseResult.data) {
      traits = extractTraitsFromJson(parseResult.data);
    } else {
      return { success: false, error: parseResult.error };
    }
  } else {
    // Treat as bio text
    traits = extractTraitsFromBio(rawText);
  }

  const profile: ImportedProfile = {
    source,
    rawText,
    extractedAt: new Date(),
    traits,
  };

  return { success: true, profile };
}

/**
 * Calculate compatibility score between two trait sets
 * Returns 0-1 score indicating how compatible two profiles are
 */
export function calculateCompatibility(
  traits1: ExtractedTraits,
  traits2: ExtractedTraits
): number {
  let totalDifference = 0;
  let traitCount = 0;

  for (const key in traits1) {
    if (key in traits2) {
      const diff = Math.abs((traits1[key] || 0) - (traits2[key] || 0));
      totalDifference += diff;
      traitCount++;
    }
  }

  if (traitCount === 0) return 0.5; // Neutral if no traits to compare

  // Convert average difference to compatibility score
  // Lower difference = higher compatibility
  const avgDifference = totalDifference / traitCount;
  return Math.max(0, 1 - avgDifference);
}

/**
 * Generate a trait summary description
 */
export function generateTraitSummary(traits: ExtractedTraits): string {
  const descriptions: string[] = [];

  if ((traits.openness || 0) > 0.6) descriptions.push("creative and open-minded");
  if ((traits.conscientiousness || 0) > 0.6) descriptions.push("organized and responsible");
  if ((traits.extraversion || 0) > 0.6) descriptions.push("outgoing and social");
  if ((traits.agreeableness || 0) > 0.6) descriptions.push("kind and compassionate");
  if ((traits.neuroticism || 0) < 0.4) descriptions.push("emotionally stable");
  if ((traits.intimacy_comfort || 0) > 0.6) descriptions.push("comfortable with intimacy");
  if ((traits.emotional_depth || 0) > 0.6) descriptions.push("emotionally deep");

  if (descriptions.length === 0) return "balanced personality";
  return descriptions.join(", ");
}
