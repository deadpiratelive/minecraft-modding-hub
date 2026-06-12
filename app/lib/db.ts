import { join } from 'path';

let neonClient: any = null;
const isPostgres = !!process.env.DATABASE_URL;

if (isPostgres) {
  try {
    // @ts-ignore
    const { neon } = require('@neondatabase/serverless');
    neonClient = neon(process.env.DATABASE_URL);
  } catch (err) {
    console.error('Failed to load @neondatabase/serverless:', err);
  }
}

let sqliteDb: any = null;
if (!isPostgres) {
  try {
    // @ts-ignore
    const { DatabaseSync } = require('node:sqlite');
    sqliteDb = new DatabaseSync(join(process.cwd(), 'modding.db'));
    initSqlite(sqliteDb);
  } catch (err) {
    console.error('Failed to load node:sqlite:', err);
  }
}

function initSqlite(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      user_uuid TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_uuid TEXT NOT NULL,
      step_id TEXT NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS quiz_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_uuid TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_uuid TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_uuid, achievement_id)
    );
  `);
}

let pgInitialized = false;
async function ensurePgInitialized() {
  if (!isPostgres || pgInitialized || !neonClient) return;
  try {
    await neonClient(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        user_uuid VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await neonClient(`
      CREATE TABLE IF NOT EXISTS progress (
        id SERIAL PRIMARY KEY,
        user_uuid VARCHAR(255) NOT NULL,
        step_id VARCHAR(255) NOT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await neonClient(`
      CREATE TABLE IF NOT EXISTS quiz_submissions (
        id SERIAL PRIMARY KEY,
        user_uuid VARCHAR(255) NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await neonClient(`
      CREATE TABLE IF NOT EXISTS achievements (
        id SERIAL PRIMARY KEY,
        user_uuid VARCHAR(255) NOT NULL,
        achievement_id VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_uuid, achievement_id)
      );
    `);
    pgInitialized = true;
  } catch (err) {
    console.error('Failed to initialize PostgreSQL tables:', err);
  }
}

export async function executeQuery(sql: string, params: any[] = []): Promise<any> {
  if (isPostgres) {
    await ensurePgInitialized();
    if (!neonClient) throw new Error('PostgreSQL client is not loaded');
    
    // Replace ? placeholders with $1, $2, etc. for PostgreSQL compatibility
    let pgSql = sql;
    let index = 1;
    while (pgSql.includes('?')) {
      pgSql = pgSql.replace('?', `$${index++}`);
    }
    
    return await neonClient(pgSql, params);
  } else {
    if (!sqliteDb) throw new Error('SQLite database is not initialized');
    const stmt = sqliteDb.prepare(sql);
    const isWrite = sql.trim().toUpperCase().startsWith('INSERT') || sql.trim().toUpperCase().startsWith('CREATE') || sql.trim().toUpperCase().startsWith('UPDATE');
    if (isWrite) {
      return stmt.run(...params);
    }
    return stmt.all(...params);
  }
}

export interface ProgressRecord {
  id: number;
  user_uuid: string;
  step_id: string;
  completed_at: string;
}

export interface QuizSubmissionRecord {
  id: number;
  user_uuid: string;
  score: number;
  total_questions: number;
  submitted_at: string;
}

export interface AchievementRecord {
  id: number;
  user_uuid: string;
  achievement_id: string;
  title: string;
  description: string;
  unlocked_at: string;
}

export interface UserProgressData {
  progress: ProgressRecord[];
  submissions: QuizSubmissionRecord[];
  achievements: AchievementRecord[];
}

export async function getUserData(userUuid: string): Promise<UserProgressData> {
  const progress = await executeQuery('SELECT * FROM progress WHERE user_uuid = ? ORDER BY completed_at DESC', [userUuid]) as ProgressRecord[];
  const submissions = await executeQuery('SELECT * FROM quiz_submissions WHERE user_uuid = ? ORDER BY submitted_at DESC', [userUuid]) as QuizSubmissionRecord[];
  const achievements = await executeQuery('SELECT * FROM achievements WHERE user_uuid = ? ORDER BY unlocked_at DESC', [userUuid]) as AchievementRecord[];

  return {
    progress,
    submissions,
    achievements
  };
}

export async function saveProgress(userUuid: string, stepId: string): Promise<void> {
  const existing = await executeQuery('SELECT id FROM progress WHERE user_uuid = ? AND step_id = ?', [userUuid, stepId]);
  if (existing.length === 0) {
    await executeQuery('INSERT INTO progress (user_uuid, step_id) VALUES (?, ?)', [userUuid, stepId]);
  }
}

export async function saveQuizSubmission(userUuid: string, score: number, totalQuestions: number): Promise<void> {
  await executeQuery('INSERT INTO quiz_submissions (user_uuid, score, total_questions) VALUES (?, ?, ?)', [userUuid, score, totalQuestions]);
}

export async function unlockAchievement(userUuid: string, achievementId: string, title: string, description: string): Promise<boolean> {
  const existing = await executeQuery('SELECT id FROM achievements WHERE user_uuid = ? AND achievement_id = ?', [userUuid, achievementId]);
  if (existing.length === 0) {
    try {
      await executeQuery('INSERT INTO achievements (user_uuid, achievement_id, title, description) VALUES (?, ?, ?, ?)', [userUuid, achievementId, title, description]);
      return true;
    } catch (error) {
      console.warn('Failed to insert achievement (race condition):', error);
    }
  }
  return false;
}

export async function getUserByUsername(username: string): Promise<any> {
  const rows = await executeQuery('SELECT * FROM users WHERE username = ?', [username]);
  return rows.length > 0 ? rows[0] : null;
}

export async function createUser(username: string, passwordHash: string, userUuid: string): Promise<void> {
  await executeQuery('INSERT INTO users (username, password_hash, user_uuid) VALUES (?, ?, ?)', [username, passwordHash, userUuid]);
}

export async function mergeProgress(oldUuid: string, newUuid: string): Promise<void> {
  if (oldUuid === newUuid) return;
  
  // 1. Merge progress steps
  const oldProgress = await executeQuery('SELECT step_id FROM progress WHERE user_uuid = ?', [oldUuid]);
  for (const row of oldProgress) {
    const stepId = row.step_id;
    const existing = await executeQuery('SELECT id FROM progress WHERE user_uuid = ? AND step_id = ?', [newUuid, stepId]);
    if (existing.length === 0) {
      await executeQuery('INSERT INTO progress (user_uuid, step_id) VALUES (?, ?)', [newUuid, stepId]);
    }
  }
  
  // 2. Merge achievements
  const oldAchievements = await executeQuery('SELECT achievement_id, title, description FROM achievements WHERE user_uuid = ?', [oldUuid]);
  for (const row of oldAchievements) {
    await unlockAchievement(newUuid, row.achievement_id, row.title, row.description);
  }
  
  // 3. Update quiz submissions
  await executeQuery('UPDATE quiz_submissions SET user_uuid = ? WHERE user_uuid = ?', [newUuid, oldUuid]);
}
