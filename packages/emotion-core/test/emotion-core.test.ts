import { describe, expect, it } from "vitest";
import { analyzeEmotion, composeCompanionReply, initialCompanionState, updateCompanionState } from "../src/index";

describe("emotion-core", () => {
  it("detects anxiety terms", () => {
    const signal = analyzeEmotion("我最近很焦虑，也很担心明天的事");

    expect(signal.label).toBe("anxiety");
    expect(signal.confidence).toBeGreaterThan(0.5);
  });

  it("updates companion state smoothly", () => {
    const signal = analyzeEmotion("今天很开心");
    const state = updateCompanionState(initialCompanionState(), signal);

    expect(state.mood).toBe("joy");
    expect(state.turns).toBe(1);
    expect(state.trust).toBeGreaterThan(0.45);
  });

  it("routes high-risk content to safety reply", () => {
    const signal = analyzeEmotion("我想自杀");
    const state = updateCompanionState(initialCompanionState(), signal);
    const reply = composeCompanionReply("我想自杀", signal, state);

    expect(signal.riskLevel).toBe("high");
    expect(reply.suggestedAction).toBe("safety");
  });
});
