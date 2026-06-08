import { invokeLLM } from "./_core/llm";

/**
 * Trait categories extracted from dating bios
 * Each trait is scored 0-10 based on evidence in the text
 */
export interface ExtractedTraits {
  openness: number; // Willingness to try new things, adventure
  conscientiousness: number; // Organized, responsible, goal-oriented
  extraversion: number; // Social, outgoing, energetic
  agreeableness: number; // Compassionate, cooperative, kind
  neuroticism: number; // Emotional sensitivity, anxiety
  authenticity: number; // Genuine, honest, vulnerable
  humor: number; // Witty, funny, playful
  ambition: number; // Driven, career-focused, goal-setting
  emotionalIntelligence: number; // Self-aware, empathetic, understanding
  spirituality: number; // Spiritual, philosophical, meaning-seeking
  independence: number; // Self-reliant, autonomous, confident
  romanticism: number; // Romantic, sentimental, relationship-focused
  adventurousness: number; // Risk-taking, spontaneous, exploratory
  creativity: number; // Artistic, imaginative, innovative
  intellectualism: number; // Thoughtful, analytical, curious
}

export interface TraitExtractionResult {
  traits: ExtractedTraits;
  summary: string;
  keywords: string[];
  confidence: number; // 0-100, overall confidence in extraction
  source: string; // Original bio text (truncated)
}

/**
 * Extract personality traits from dating bio text using LLM
 * Returns structured trait scores and confidence metrics
 */
export async function extractTraitsFromBio(bioText: string): Promise<TraitExtractionResult> {
  if (!bioText || bioText.trim().length === 0) {
    throw new Error("Bio text cannot be empty");
  }

  if (bioText.length > 5000) {
    throw new Error("Bio text is too long (max 5000 characters)");
  }

  const systemPrompt = `You are an expert psychologist and dating profile analyst. Your task is to analyze dating bios and extract personality traits using the Big Five personality model plus additional relationship-relevant traits.

Analyze the provided bio and return a JSON object with the following structure:
{
  "traits": {
    "openness": <0-10>,
    "conscientiousness": <0-10>,
    "extraversion": <0-10>,
    "agreeableness": <0-10>,
    "neuroticism": <0-10>,
    "authenticity": <0-10>,
    "humor": <0-10>,
    "ambition": <0-10>,
    "emotionalIntelligence": <0-10>,
    "spirituality": <0-10>,
    "independence": <0-10>,
    "romanticism": <0-10>,
    "adventurousness": <0-10>,
    "creativity": <0-10>,
    "intellectualism": <0-10>
  },
  "summary": "<2-3 sentence personality summary>",
  "keywords": ["<key phrase 1>", "<key phrase 2>", ...],
  "confidence": <0-100>
}

Scoring guidelines:
- 0-2: Not evident or opposite trait shown
- 3-4: Minimal evidence
- 5-6: Moderate evidence
- 7-8: Strong evidence
- 9-10: Very strong evidence, central to identity

Focus on what's explicitly stated or clearly implied. Be conservative with scores - only score high if there's clear evidence.`;

  const userPrompt = `Analyze this dating bio and extract personality traits:\n\n"${bioText}"`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt as string },
        { role: "user", content: userPrompt as string },
      ] as any,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "trait_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              traits: {
                type: "object",
                properties: {
                  openness: { type: "number", minimum: 0, maximum: 10 },
                  conscientiousness: { type: "number", minimum: 0, maximum: 10 },
                  extraversion: { type: "number", minimum: 0, maximum: 10 },
                  agreeableness: { type: "number", minimum: 0, maximum: 10 },
                  neuroticism: { type: "number", minimum: 0, maximum: 10 },
                  authenticity: { type: "number", minimum: 0, maximum: 10 },
                  humor: { type: "number", minimum: 0, maximum: 10 },
                  ambition: { type: "number", minimum: 0, maximum: 10 },
                  emotionalIntelligence: { type: "number", minimum: 0, maximum: 10 },
                  spirituality: { type: "number", minimum: 0, maximum: 10 },
                  independence: { type: "number", minimum: 0, maximum: 10 },
                  romanticism: { type: "number", minimum: 0, maximum: 10 },
                  adventurousness: { type: "number", minimum: 0, maximum: 10 },
                  creativity: { type: "number", minimum: 0, maximum: 10 },
                  intellectualism: { type: "number", minimum: 0, maximum: 10 },
                },
                required: [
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
                ],
                additionalProperties: false,
              },
              summary: { type: "string" },
              keywords: {
                type: "array",
                items: { type: "string" },
                minItems: 3,
                maxItems: 10,
              },
              confidence: { type: "number", minimum: 0, maximum: 100 },
            },
            required: ["traits", "summary", "keywords", "confidence"],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the response
    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== "string") {
      throw new Error("No response from LLM");
    }

    const parsed = JSON.parse(content) as TraitExtractionResult;

    // Validate the response structure
    if (!parsed.traits || typeof parsed.traits !== "object") {
      throw new Error("Invalid traits object in response");
    }

    // Add source (truncated bio)
    parsed.source = bioText.length > 200 ? bioText.substring(0, 200) + "..." : bioText;

    return parsed;
  } catch (error) {
    console.error("[TraitExtraction] Failed to extract traits:", error);
    throw new Error(`Failed to analyze bio: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Extract traits from structured JSON profile data
 * Useful for importing from other platforms that export JSON
 */
export async function extractTraitsFromJSON(profileData: Record<string, any>): Promise<TraitExtractionResult> {
  // Construct a bio-like text from available fields
  const bioFields: string[] = [];

  if (profileData.bio) bioFields.push(profileData.bio);
  if (profileData.about) bioFields.push(profileData.about);
  if (profileData.description) bioFields.push(profileData.description);
  if (profileData.interests && Array.isArray(profileData.interests)) {
    bioFields.push(`Interests: ${profileData.interests.join(", ")}`);
  }
  if (profileData.hobbies && Array.isArray(profileData.hobbies)) {
    bioFields.push(`Hobbies: ${profileData.hobbies.join(", ")}`);
  }
  if (profileData.lookingFor) bioFields.push(`Looking for: ${profileData.lookingFor}`);
  if (profileData.personality) bioFields.push(`Personality: ${profileData.personality}`);

  const combinedBio = bioFields.filter((f) => f && f.length > 0).join("\n\n");

  if (!combinedBio) {
    throw new Error("No extractable text found in JSON profile data");
  }

  return extractTraitsFromBio(combinedBio);
}

/**
 * Batch extract traits from multiple bios
 * Useful for comparing multiple profiles
 */
export async function extractTraitsFromMultipleBios(
  bios: string[]
): Promise<TraitExtractionResult[]> {
  const results = await Promise.all(bios.map((bio) => extractTraitsFromBio(bio)));
  return results;
}

/**
 * Calculate compatibility score between two trait profiles
 * Returns 0-100 score based on trait alignment
 */
export function calculateCompatibilityScore(traits1: ExtractedTraits, traits2: ExtractedTraits): number {
  const traitKeys = Object.keys(traits1) as Array<keyof ExtractedTraits>;

  // Calculate differences for each trait
  const differences = traitKeys.map((key) => {
    const diff = Math.abs(traits1[key] - traits2[key]);
    // Convert difference (0-10) to compatibility (10-0)
    return 10 - diff;
  });

  // Average compatibility across all traits
  const avgCompatibility = differences.reduce((a, b) => a + b, 0) / differences.length;

  // Scale to 0-100
  return Math.round((avgCompatibility / 10) * 100);
}

/**
 * Get trait interpretation for display
 */
export function getTraitInterpretation(
  traitName: keyof ExtractedTraits,
  score: number
): string {
  const interpretations: Record<keyof ExtractedTraits, Record<string, string>> = {
    openness: {
      low: "Prefers routine and familiar experiences",
      medium: "Open to new experiences with some caution",
      high: "Adventurous and curious about new things",
    },
    conscientiousness: {
      low: "Spontaneous and flexible",
      medium: "Balanced between planning and spontaneity",
      high: "Organized, responsible, and goal-oriented",
    },
    extraversion: {
      low: "Introverted, prefers small groups",
      medium: "Ambivert, comfortable in various social settings",
      high: "Extroverted, energetic, and social",
    },
    agreeableness: {
      low: "Independent, values honesty over harmony",
      medium: "Balanced between independence and cooperation",
      high: "Compassionate, cooperative, and kind",
    },
    neuroticism: {
      low: "Emotionally stable and resilient",
      medium: "Moderate emotional sensitivity",
      high: "Emotionally sensitive and prone to anxiety",
    },
    authenticity: {
      low: "Guarded or less transparent",
      medium: "Reasonably genuine and open",
      high: "Very authentic and vulnerable",
    },
    humor: {
      low: "Serious, prefers depth over jokes",
      medium: "Appreciates humor and wit",
      high: "Very funny and playful",
    },
    ambition: {
      low: "Content with current situation",
      medium: "Has goals and aspirations",
      high: "Highly driven and career-focused",
    },
    emotionalIntelligence: {
      low: "Less aware of emotions",
      medium: "Reasonably self-aware and empathetic",
      high: "Highly emotionally intelligent and empathetic",
    },
    spirituality: {
      low: "Secular or non-spiritual",
      medium: "Some spiritual or philosophical interests",
      high: "Deeply spiritual or philosophical",
    },
    independence: {
      low: "Values interdependence and togetherness",
      medium: "Balanced independence and connection",
      high: "Highly independent and self-reliant",
    },
    romanticism: {
      low: "Pragmatic about relationships",
      medium: "Appreciates romance and sentiment",
      high: "Very romantic and relationship-focused",
    },
    adventurousness: {
      low: "Prefers stability and predictability",
      medium: "Enjoys some adventure and novelty",
      high: "Highly adventurous and spontaneous",
    },
    creativity: {
      low: "Practical and conventional",
      medium: "Some creative interests and expression",
      high: "Highly creative and artistic",
    },
    intellectualism: {
      low: "Practical focus, less academic interest",
      medium: "Enjoys learning and intellectual discussion",
      high: "Highly intellectual and analytical",
    },
  };

  const level = score < 4 ? "low" : score < 7 ? "medium" : "high";
  return interpretations[traitName]?.[level] || "Unknown trait";
}
