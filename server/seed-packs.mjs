import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const PACKS = [
  {
    name: "Original",
    description: "The foundational 21 questions that started it all",
    level: "1",
    gradientStart: "#0d0d0d",
    gradientEnd: "#1a1a1a",
  },
  {
    name: "Deep Waters",
    description: "Dive deeper into emotional territories",
    level: "2",
    gradientStart: "#0a1628",
    gradientEnd: "#1a2a3a",
  },
  {
    name: "Personality Map",
    description: "Explore personality traits and patterns",
    level: "1",
    gradientStart: "#1a0a1a",
    gradientEnd: "#2a1a2a",
  },
  {
    name: "Slow Burn",
    description: "Gentle, intimate questions for deeper connection",
    level: "2",
    gradientStart: "#2a1a0a",
    gradientEnd: "#3a2a1a",
  },
  {
    name: "After Dark",
    description: "Provocative questions for late-night conversations",
    level: "3",
    gradientStart: "#0a0a1a",
    gradientEnd: "#1a1a2a",
  },
  {
    name: "Shadow Work",
    description: "Explore your shadow self and hidden aspects",
    level: "3",
    gradientStart: "#1a0a0a",
    gradientEnd: "#2a1a1a",
  },
  {
    name: "Future Tense",
    description: "Questions about dreams, goals, and tomorrow",
    level: "2",
    gradientStart: "#0a1a1a",
    gradientEnd: "#1a2a2a",
  },
  {
    name: "Uncharted",
    description: "Explore unknown territories of self",
    level: "3",
    gradientStart: "#1a0a2a",
    gradientEnd: "#2a1a3a",
  },
  {
    name: "Desires Map",
    description: "Navigate desires, wants, and needs",
    level: "3",
    gradientStart: "#2a0a1a",
    gradientEnd: "#3a1a2a",
  },
];

const QUESTIONS = {
  Original: {
    1: [
      "Given the choice of anyone in the world, whom would you want as a dinner guest?",
      "Before making a telephone call, do you ever rehearse what you are going to say? Why?",
      "What would constitute a \"perfect\" day for you?",
      "When did you last sing to yourself? To someone else?",
      "If you were able to live to the age of 90 and retain either the mind or body of a 30-year-old for the last 60 years of your life, which would you want?",
      "Do you have a secret hunch about how you will die?",
      "Name three things you and your partner appear to have in common.",
    ],
    2: [
      "For what in your life do you feel most grateful?",
      "If you could change anything about the way you were raised, what would it be?",
      "Take four minutes and tell your partner your life story in as much detail as possible.",
      "If you could wake up tomorrow having gained any one quality or ability, what would it be?",
      "Is there something that you've dreamed of doing for a long time? Why haven't you done it?",
      "What is the greatest accomplishment of your life?",
      "What do you value most in a friendship?",
    ],
    3: [
      "What is your most treasured memory?",
      "What is your most terrible memory?",
      "If you knew that in one year you would die suddenly, would you change anything about the way you are now living? Why?",
      "What does friendship mean to you?",
      "What roles do love and affection play in your life?",
      "Alternate sharing something you consider a positive characteristic of your partner. Share a total of five items.",
      "How close and warm is your family? Do you feel your childhood was happier than most other people's?",
    ],
  },
  "Deep Waters": {
    1: [
      "What fear have you been carrying the longest?",
      "Describe a moment when you felt truly seen by another person.",
      "What part of yourself do you hide from the world?",
      "When have you felt most alone, even surrounded by people?",
      "What would it mean to be truly vulnerable with someone?",
      "Describe your relationship with your own body.",
      "What shame have you carried that you've never spoken aloud?",
    ],
    2: [
      "What does emotional intimacy mean to you?",
      "When did you last cry? What triggered it?",
      "What patterns do you notice in your relationships?",
      "How do you typically respond when someone gets close to you?",
      "What would it take for you to trust someone completely?",
      "Describe a time you felt rejected. How did it shape you?",
      "What do you need that you've been afraid to ask for?",
    ],
    3: [
      "What would your younger self need to hear from you now?",
      "How has love disappointed you?",
      "What does it mean to truly know someone?",
      "What would change if you stopped hiding?",
      "Describe the most intimate moment you've ever experienced.",
      "What legacy of pain or healing do you carry from your family?",
      "If you could rewrite one relationship, what would you do differently?",
    ],
  },
  "Personality Map": {
    1: [
      "How would you describe your personality in three words?",
      "What personality trait do you most admire in others?",
      "What trait do you wish you had more of?",
      "How do people typically perceive you on first meeting?",
      "What aspect of your personality surprises people?",
      "Describe how you handle conflict.",
      "What role do you typically play in a group?",
    ],
    2: [
      "How has your personality changed over time?",
      "What triggers your defensiveness?",
      "How do you express anger?",
      "What makes you feel most alive?",
      "Describe your relationship with ambition.",
      "How do you handle failure?",
      "What does success mean to you?",
    ],
    3: [
      "What parts of your personality do you like least?",
      "How do you sabotage yourself?",
      "What would a healed version of you look like?",
      "How do you show love?",
      "What are your non-negotiable values?",
      "How do you want to be remembered?",
      "What is your greatest strength and how does it sometimes work against you?",
    ],
  },
  "Slow Burn": {
    1: [
      "What small gesture makes you feel cared for?",
      "Describe a moment of quiet intimacy you cherish.",
      "What does presence mean to you?",
      "When do you feel most at peace?",
      "What sensory experience brings you comfort?",
      "How do you like to be touched?",
      "What creates safety for you with another person?",
    ],
    2: [
      "What would a perfect evening together look like?",
      "How do you express affection?",
      "What does it mean to truly listen?",
      "When have you felt most understood?",
      "What vulnerability feels easiest for you to share?",
      "How do you want to be held?",
      "What ritual would deepen your connection?",
    ],
    3: [
      "What does unconditional acceptance feel like?",
      "How do you want to grow together?",
      "What does forever mean to you?",
      "How can we create more moments like this?",
      "What would you want me to know about loving you?",
      "How do you want to be known?",
      "What is the most intimate thing you could share right now?",
    ],
  },
  "After Dark": {
    1: [
      "What have you never told anyone?",
      "What fantasy have you kept secret?",
      "What would you do if no one would ever know?",
      "What tempts you?",
      "What do you desire most?",
      "What makes you feel most alive and slightly dangerous?",
      "What boundary have you wanted to cross?",
    ],
    2: [
      "What turns you on?",
      "What do you crave?",
      "What would you never admit in daylight?",
      "What part of yourself is purely selfish?",
      "What do you want that you feel you shouldn't?",
      "What would liberate you?",
      "What darkness do you carry?",
    ],
    3: [
      "What have you fantasized about?",
      "What would you regret not experiencing?",
      "What would you do with complete freedom?",
      "What excites and terrifies you equally?",
      "What would you want from me if nothing was forbidden?",
      "What is your deepest desire?",
      "What would you choose if shame wasn't a factor?",
    ],
  },
  "Shadow Work": {
    1: [
      "What quality in others bothers you most?",
      "What do you judge others for harshly?",
      "What part of yourself do you reject?",
      "What would you never want to become?",
      "What do you fear you are capable of?",
      "What jealousy do you carry?",
      "What resentment have you been holding?",
    ],
    2: [
      "What power do you refuse to claim?",
      "What would you do if you weren't afraid?",
      "What rage lives inside you?",
      "What grief are you still carrying?",
      "What have you refused to forgive?",
      "What part of your past haunts you?",
      "What would change if you accepted all of yourself?",
    ],
    3: [
      "What would integration look like for you?",
      "How would you be different if you owned your power?",
      "What would you create from your pain?",
      "How can your shadow serve you?",
      "What would wholeness feel like?",
      "What would you do with full self-acceptance?",
      "How can we help each other heal?",
    ],
  },
  "Future Tense": {
    1: [
      "What is your biggest dream?",
      "What would you do with unlimited resources?",
      "Where do you see yourself in five years?",
      "What legacy do you want to leave?",
      "What would make your life feel complete?",
      "What are you building toward?",
      "What does your ideal life look like?",
    ],
    2: [
      "What scares you about the future?",
      "What would you regret not doing?",
      "How do you want to grow?",
      "What do you want to create?",
      "What would you want to be known for?",
      "What is worth sacrificing for?",
      "What does success look like to you?",
    ],
    3: [
      "What is your purpose?",
      "How do you want to impact the world?",
      "What would you want our future to hold?",
      "What are you willing to commit to?",
      "How do you want to evolve together?",
      "What would make this life meaningful?",
      "What are we building together?",
    ],
  },
  Uncharted: {
    1: [
      "What have you never explored about yourself?",
      "What would you discover if you were brave?",
      "What territory feels forbidden?",
      "What would you learn if you asked?",
      "What possibility have you never considered?",
      "What would change if you tried?",
      "What are you curious about?",
    ],
    2: [
      "What would you do differently if you knew you couldn't fail?",
      "What have you been too afraid to want?",
      "What would you create from nothing?",
      "What would you become?",
      "What would you discover about yourself?",
      "What new version of you wants to emerge?",
      "What are you ready to explore?",
    ],
    3: [
      "What is calling to you?",
      "What would transformation look like?",
      "What would you become together?",
      "What new territory could we explore?",
      "What is possible if we're brave?",
      "What would we discover about each other?",
      "What adventure are we ready for?",
    ],
  },
  "Desires Map": {
    1: [
      "What do you truly want?",
      "What have you been denying yourself?",
      "What would feel indulgent?",
      "What do you crave?",
      "What would pleasure look like?",
      "What do you want to experience?",
      "What calls to you?",
    ],
    2: [
      "What do you want from this connection?",
      "What would satisfy you?",
      "What do you need that you haven't asked for?",
      "What would make you feel alive?",
      "What do you want to give?",
      "What would you want to receive?",
      "What would fulfill you?",
    ],
    3: [
      "What is your deepest want?",
      "What would you choose for yourself?",
      "What do you want from me?",
      "What would you want me to want?",
      "What would mutual desire look like?",
      "What would you want to create together?",
      "What is the ultimate expression of what you want?",
    ],
  },
};

async function seedDatabase() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    // Insert packs
    for (const pack of PACKS) {
      const [result] = await connection.execute(
        "INSERT INTO questionPacks (name, description, level, gradientStart, gradientEnd, accentColor) VALUES (?, ?, ?, ?, ?, ?)",
        [
          pack.name,
          pack.description,
          pack.level,
          pack.gradientStart,
          pack.gradientEnd,
          "#c6a36a",
        ]
      );

      const packId = result.insertId;

      // Insert questions for this pack
      const packQuestions = QUESTIONS[pack.name];
      if (packQuestions) {
        for (const [chapter, questions] of Object.entries(packQuestions)) {
          for (let i = 0; i < questions.length; i++) {
            await connection.execute(
              "INSERT INTO questions (packId, chapter, questionNumber, text) VALUES (?, ?, ?, ?)",
              [packId, parseInt(chapter), i + 1, questions[i]]
            );
          }
        }
      }

      console.log(`✓ Seeded pack: ${pack.name} (ID: ${packId})`);
    }

    console.log("\n✓ Database seeding complete!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await connection.end();
  }
}

seedDatabase();
