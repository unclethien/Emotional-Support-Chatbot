/**
 * Database service for SQLite operations
 * Handles sessions, messages, and usage statistics
 */

import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { fileURLToPath } from "url";
import type {
  Message,
  Session,
  SessionWithStats,
  Persona,
  UsageStats,
} from "../types/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class DatabaseService {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const finalPath = dbPath || path.join(__dirname, "../../database/chat.db");
    this.db = new Database(finalPath);
    this.db.pragma("foreign_keys = ON");
    this.initDatabase();
  }

  /**
   * Initialize database schema with tables and indexes
   */
  private initDatabase(): void {
    // Create sessions table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        persona TEXT NOT NULL DEFAULT 'default'
      )
    `);

    // Create messages table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        input_tokens INTEGER,
        output_tokens INTEGER,
        cost REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      )
    `);

    // Create indexes for performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_messages_session ON messages(session_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
    `);

    console.log("✅ Database initialized successfully");
  }

  /**
   * Create a new chat session
   */
  createSession(persona: Persona = "default"): Session {
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, persona, created_at, updated_at)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(id, persona, now, now);

    return {
      id,
      persona,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Get a session by ID
   */
  getSession(sessionId: string): Session | null {
    const stmt = this.db.prepare(`
      SELECT id, persona, created_at as createdAt, updated_at as updatedAt
      FROM sessions
      WHERE id = ?
    `);

    return stmt.get(sessionId) as Session | null;
  }

  /**
   * Update session timestamp
   */
  updateSessionTimestamp(sessionId: string): void {
    const stmt = this.db.prepare(`
      UPDATE sessions
      SET updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(sessionId);
  }

  /**
   * Save a message to the database
   */
  saveMessage(
    sessionId: string,
    role: "user" | "assistant",
    content: string,
    inputTokens?: number,
    outputTokens?: number,
    cost?: number
  ): Message {
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO messages (id, session_id, role, content, input_tokens, output_tokens, cost, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      sessionId,
      role,
      content,
      inputTokens || null,
      outputTokens || null,
      cost || null,
      now
    );

    return {
      id,
      sessionId,
      role,
      content,
      inputTokens,
      outputTokens,
      cost,
      createdAt: now,
    };
  }

  /**
   * Get all messages for a session
   */
  getSessionMessages(sessionId: string): Message[] {
    const stmt = this.db.prepare(`
      SELECT 
        id,
        session_id as sessionId,
        role,
        content,
        input_tokens as inputTokens,
        output_tokens as outputTokens,
        cost,
        created_at as createdAt
      FROM messages
      WHERE session_id = ?
      ORDER BY created_at ASC
    `);

    return stmt.all(sessionId) as Message[];
  }

  /**
   * Get all sessions with statistics
   */
  getAllSessions(): SessionWithStats[] {
    const stmt = this.db.prepare(`
      SELECT 
        s.id,
        s.persona,
        s.created_at as createdAt,
        s.updated_at as updatedAt,
        COUNT(m.id) as messageCount,
        COALESCE(SUM(m.cost), 0) as totalCost,
        (SELECT content FROM messages WHERE session_id = s.id AND role = 'user' ORDER BY created_at ASC LIMIT 1) as preview
      FROM sessions s
      LEFT JOIN messages m ON s.id = m.session_id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `);

    return stmt.all() as SessionWithStats[];
  }

  /**
   * Delete a session and all its messages
   */
  deleteSession(sessionId: string): boolean {
    const stmt = this.db.prepare("DELETE FROM sessions WHERE id = ?");
    const result = stmt.run(sessionId);
    return result.changes > 0;
  }

  /**
   * Get usage statistics for a specific session
   */
  getSessionStats(sessionId: string): {
    cost: number;
    inputTokens: number;
    outputTokens: number;
  } {
    const stmt = this.db.prepare(`
      SELECT 
        COALESCE(SUM(cost), 0) as cost,
        COALESCE(SUM(input_tokens), 0) as inputTokens,
        COALESCE(SUM(output_tokens), 0) as outputTokens
      FROM messages
      WHERE session_id = ?
    `);

    return stmt.get(sessionId) as {
      cost: number;
      inputTokens: number;
      outputTokens: number;
    };
  }

  /**
   * Get today's usage statistics
   */
  getTodayStats(): { cost: number; tokens: number; sessions: number } {
    const stmt = this.db.prepare(`
      SELECT 
        COALESCE(SUM(m.cost), 0) as cost,
        COALESCE(SUM(m.input_tokens + m.output_tokens), 0) as tokens,
        COUNT(DISTINCT m.session_id) as sessions
      FROM messages m
      JOIN sessions s ON m.session_id = s.id
      WHERE DATE(s.created_at) = DATE('now')
    `);

    return stmt.get() as { cost: number; tokens: number; sessions: number };
  }

  /**
   * Get all-time usage statistics
   */
  getAllTimeStats(): { cost: number; sessions: number; totalMessages: number } {
    const stmt = this.db.prepare(`
      SELECT 
        COALESCE(SUM(cost), 0) as cost,
        (SELECT COUNT(*) FROM sessions) as sessions,
        COUNT(*) as totalMessages
      FROM messages
    `);

    return stmt.get() as {
      cost: number;
      sessions: number;
      totalMessages: number;
    };
  }

  /**
   * Close database connection
   */
  close(): void {
    this.db.close();
  }
}

export default DatabaseService;
