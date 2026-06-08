import mysql from 'mysql2/promise';
import { questionPacksData } from './question-packs-data.ts';

const pool = mysql.createPool({
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'text_to_impress',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function seedQuestionPacks() {
  const connection = await pool.getConnection();
  
  try {
    console.log('Starting question pack seeding...');
    
    for (const pack of questionPacksData) {
      // Insert question pack
      const [packResult] = await connection.execute(
        `INSERT INTO question_packs (name, description, level, gradient_start, gradient_end, accent_color) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [pack.name, pack.description, pack.level, pack.gradientStart, pack.gradientEnd, pack.accentColor]
      );
      
      const packId = packResult.insertId;
      console.log(`Created pack: ${pack.name} (ID: ${packId})`);
      
      // Insert questions for this pack
      for (const question of pack.questions) {
        await connection.execute(
          `INSERT INTO questions (pack_id, chapter, question_order, text, hint) 
           VALUES (?, ?, ?, ?, ?)`,
          [packId, question.chapter, question.order, question.text, question.hint]
        );
      }
      
      console.log(`  - Added ${pack.questions.length} questions`);
    }
    
    console.log('Question pack seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding question packs:', error);
    throw error;
  } finally {
    await connection.release();
    await pool.end();
  }
}

seedQuestionPacks().catch(console.error);
