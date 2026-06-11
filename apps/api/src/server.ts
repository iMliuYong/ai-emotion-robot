import cors from "cors";
import "dotenv/config";
import express from "express";
import { z } from "zod";
import {
  analyzeEmotion,
  composeCompanionReply,
  initialCompanionState,
  updateCompanionState,
  type CompanionState
} from "@emotion-robot/core";

const app = express();
const port = Number(process.env.PORT ?? 8787);
const sessions = new Map<string, CompanionState>();

const chatSchema = z.object({
  sessionId: z.string().min(1).max(128).default("demo"),
  message: z.string().min(1).max(2000)
});

app.use(cors());
app.use(express.json({ limit: "64kb" }));

app.get("/health", (_request, response) => {
  response.json({
    ok: true,
    service: "ai-emotion-robot-api",
    version: "0.1.0"
  });
});

app.post("/api/chat", (request, response) => {
  const parsed = chatSchema.safeParse(request.body);

  if (!parsed.success) {
    response.status(400).json({
      error: "INVALID_CHAT_PAYLOAD",
      details: parsed.error.flatten()
    });
    return;
  }

  const previousState = sessions.get(parsed.data.sessionId) ?? initialCompanionState();
  const signal = analyzeEmotion(parsed.data.message);
  const state = updateCompanionState(previousState, signal);
  const reply = composeCompanionReply(parsed.data.message, signal, state);

  sessions.set(parsed.data.sessionId, state);

  response.json({
    reply,
    signal,
    state,
    sessionId: parsed.data.sessionId
  });
});

app.post("/api/session/:sessionId/reset", (request, response) => {
  sessions.delete(request.params.sessionId);
  response.json({ ok: true });
});

app.listen(port, () => {
  console.log(`AI Emotion Robot API listening on http://localhost:${port}`);
});
