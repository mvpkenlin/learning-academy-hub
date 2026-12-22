import { describe, expect, it } from "vitest";
import { recommendJourney } from "../src/lib/intake";

describe("intake recommendation", () => {
  it("starts beginners on foundations regardless of goal", () => {
    const result = recommendJourney({
      role: "professional",
      experience: "beginner",
      goal: "agents",
    });
    expect(result.startModuleSlug).toBe("ai-foundations-prompt-craft");
    expect(result.priorityModuleSlugs).toContain("ai-foundations-prompt-craft");
    expect(result.priorityModuleSlugs).toContain("ai-agents-safe-deployment");
  });

  it("sends intermediate productivity learners to module 2", () => {
    const result = recommendJourney({
      role: "professional",
      experience: "intermediate",
      goal: "productivity",
    });
    expect(result.startModuleSlug).toBe("everyday-productivity-workflows");
  });

  it("sends advanced developers with a build goal to APIs", () => {
    const result = recommendJourney({
      role: "developer",
      experience: "advanced",
      goal: "build",
    });
    expect(result.startModuleSlug).toBe("building-with-ai-apis-tools");
    expect(result.priorityModuleSlugs).toContain("building-with-ai-apis-tools");
  });

  it("highlights RAG when the goal is agents", () => {
    const result = recommendJourney({
      role: "manager",
      experience: "intermediate",
      goal: "agents",
    });
    expect(result.startModuleSlug).toBe("ai-agents-safe-deployment");
    expect(result.priorityModuleSlugs).toContain("rag-knowledge-assistants");
  });
});
