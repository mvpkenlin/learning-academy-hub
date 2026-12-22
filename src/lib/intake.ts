import type {
  IntakeAnswers,
  IntakeRecommendation,
  Module,
} from "@/lib/types";

const MODULE_BY_GOAL: Record<IntakeAnswers["goal"], string> = {
  foundations: "ai-foundations-prompt-craft",
  productivity: "everyday-productivity-workflows",
  build: "building-with-ai-apis-tools",
  rag: "rag-knowledge-assistants",
  agents: "ai-agents-safe-deployment",
};

const MODULE_ORDER = [
  "ai-foundations-prompt-craft",
  "everyday-productivity-workflows",
  "building-with-ai-apis-tools",
  "rag-knowledge-assistants",
  "ai-agents-safe-deployment",
];

export function recommendJourney(
  answers: IntakeAnswers,
  modules: Pick<Module, "slug" | "sortOrder">[] = [],
): IntakeRecommendation {
  const available = new Set(
    (modules.length ? modules.map((m) => m.slug) : MODULE_ORDER).filter(Boolean),
  );

  const goalModule = MODULE_BY_GOAL[answers.goal];
  let startModuleSlug = "ai-foundations-prompt-craft";

  if (answers.experience === "beginner") {
    startModuleSlug = "ai-foundations-prompt-craft";
  } else if (answers.experience === "intermediate") {
    startModuleSlug =
      answers.goal === "foundations"
        ? "ai-foundations-prompt-craft"
        : goalModule;
  } else {
    startModuleSlug =
      answers.goal === "foundations"
        ? "everyday-productivity-workflows"
        : goalModule;
  }

  if (answers.role === "developer" && answers.experience !== "beginner") {
    if (answers.goal === "build" || answers.goal === "rag" || answers.goal === "agents") {
      startModuleSlug = goalModule;
    }
  }

  if (answers.role === "manager" && answers.goal === "foundations") {
    startModuleSlug = "ai-foundations-prompt-craft";
  }

  if (!available.has(startModuleSlug)) {
    startModuleSlug =
      MODULE_ORDER.find((slug) => available.has(slug)) ?? startModuleSlug;
  }

  const priority = new Set<string>([startModuleSlug, goalModule]);
  if (answers.experience === "beginner") {
    priority.add("ai-foundations-prompt-craft");
    priority.add("everyday-productivity-workflows");
  }
  if (answers.role === "developer") {
    priority.add("building-with-ai-apis-tools");
  }
  if (answers.role === "trainer" || answers.role === "manager") {
    priority.add("ai-foundations-prompt-craft");
  }
  if (answers.goal === "agents") {
    priority.add("rag-knowledge-assistants");
  }

  const priorityModuleSlugs = MODULE_ORDER.filter(
    (slug) => priority.has(slug) && (available.size === 0 || available.has(slug)),
  );

  return {
    startModuleSlug,
    priorityModuleSlugs,
    rationaleKey: `intake.rationale.${answers.experience}.${answers.goal}`,
  };
}

export function isIntakeAnswers(value: unknown): value is IntakeAnswers {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.role === "string" &&
    typeof v.experience === "string" &&
    typeof v.goal === "string"
  );
}
