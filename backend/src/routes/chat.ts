/**
 * Chat routes for the therapeutic chatbot API
 */

import { Router } from "express";
import type { Request, Response } from "express";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import DatabaseService from "../services/database.js";
import OpenRouterService from "../services/openrouter.js";
import type { ChatRequest, ChatResponse } from "../types/index.js";

const router = Router();

// Initialize services
const db = new DatabaseService();

// Lazy-load OpenRouter service to ensure env vars are loaded
let openRouter: OpenRouterService | null = null;
const getOpenRouter = () => {
  if (!openRouter) {
    openRouter = new OpenRouterService(process.env.OPENROUTER_API_KEY || "");
  }
  return openRouter;
};

/**
 * POST /api/chat/message
 * Send a message and get AI response
 */
router.post(
  "/message",
  asyncHandler(async (req: Request, res: Response) => {
    const { sessionId, persona, message, history }: ChatRequest = req.body;

    // Validation
    if (!message || message.trim().length === 0) {
      throw new AppError("Message is required", 400);
    }

    if (message.length > 1000) {
      throw new AppError(
        "Message exceeds maximum length of 1000 characters",
        400
      );
    }

    if (
      !persona ||
      !["default", "friendly", "calm", "motivational"].includes(persona)
    ) {
      throw new AppError("Invalid persona", 400);
    }

    // Get or create session
    let currentSessionId = sessionId;
    if (!currentSessionId) {
      const newSession = db.createSession(persona);
      currentSessionId = newSession.id;
    } else {
      const existingSession = db.getSession(currentSessionId);
      if (!existingSession) {
        throw new AppError("Session not found", 404);
      }
    }

    // Save user message
    db.saveMessage(currentSessionId, "user", message);

    // Prepare chat history
    const chatHistory = history || [];

    try {
      // Get AI response
      const aiResponse = await getOpenRouter().chat(persona, [
        ...chatHistory,
        { role: "user", content: message },
      ]);

      // Save assistant message with token usage
      db.saveMessage(
        currentSessionId,
        "assistant",
        aiResponse.content,
        aiResponse.tokens.input,
        aiResponse.tokens.output,
        aiResponse.cost
      );

      // Update session timestamp
      db.updateSessionTimestamp(currentSessionId);

      // Prepare response
      const response: ChatResponse = {
        sessionId: currentSessionId,
        message: aiResponse.content,
        tokens: aiResponse.tokens,
        cost: aiResponse.cost,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      console.error("OpenRouter error:", error);
      throw new AppError("Failed to get AI response. Please try again.", 503);
    }
  })
);

/**
 * GET /api/sessions
 * Get all chat sessions with statistics
 */
router.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    const sessions = db.getAllSessions();
    res.json({ sessions });
  })
);

/**
 * GET /api/sessions/:id
 * Get a specific session with all messages
 */
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const session = db.getSession(id);
    if (!session) {
      throw new AppError("Session not found", 404);
    }

    const messages = db.getSessionMessages(id);
    const stats = db.getSessionStats(id);

    res.json({
      id: session.id,
      messages,
      metadata: {
        persona: session.persona,
        createdAt: session.createdAt,
        totalCost: stats.cost,
        totalTokens: stats.inputTokens + stats.outputTokens,
      },
    });
  })
);

/**
 * DELETE /api/sessions/:id
 * Delete a session and all its messages
 */
router.delete(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const deleted = db.deleteSession(id);
    if (!deleted) {
      throw new AppError("Session not found", 404);
    }

    res.json({ success: true, message: "Session deleted successfully" });
  })
);

/**
 * GET /api/sessions/:id/export
 * Export a session as JSON
 */
router.get(
  "/:id/export",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const session = db.getSession(id);
    if (!session) {
      throw new AppError("Session not found", 404);
    }

    const messages = db.getSessionMessages(id);
    const stats = db.getSessionStats(id);

    const exportData = {
      session: {
        id: session.id,
        persona: session.persona,
        createdAt: session.createdAt,
      },
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.createdAt,
      })),
      statistics: {
        totalCost: stats.cost,
        inputTokens: stats.inputTokens,
        outputTokens: stats.outputTokens,
        totalTokens: stats.inputTokens + stats.outputTokens,
      },
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="session-${id}-${Date.now()}.json"`
    );
    res.json(exportData);
  })
);

/**
 * GET /api/stats
 * Get usage statistics (all-time and today)
 */
router.get(
  "/stats/all",
  asyncHandler(async (_req: Request, res: Response) => {
    const todayStats = db.getTodayStats();
    const allTimeStats = db.getAllTimeStats();

    res.json({
      today: todayStats,
      allTime: allTimeStats,
    });
  })
);

/**
 * GET /api/stats/session/:id
 * Get statistics for a specific session
 */
router.get(
  "/stats/session/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const session = db.getSession(id);
    if (!session) {
      throw new AppError("Session not found", 404);
    }

    const stats = db.getSessionStats(id);
    res.json(stats);
  })
);

export default router;
