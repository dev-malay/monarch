import type { SeedRoadmap } from "../types";
import { aiEngineerRoadmap } from "./ai-engineer";
import { mlEngineerRoadmap } from "./ml-engineer";
import { appliedAiEngineerRoadmap } from "./applied-ai-engineer";
import { llmEngineerRoadmap } from "./llm-engineer";
import { aiAgentEngineerRoadmap } from "./ai-agent-engineer";
import { aiInfrastructureEngineerRoadmap } from "./ai-infrastructure-engineer";
import { deepLearningRoadmap } from "./deep-learning";
import { dataScienceRoadmap } from "./data-science";

export const seedRoadmaps: SeedRoadmap[] = [
  aiEngineerRoadmap,
  mlEngineerRoadmap,
  appliedAiEngineerRoadmap,
  llmEngineerRoadmap,
  aiAgentEngineerRoadmap,
  aiInfrastructureEngineerRoadmap,
  deepLearningRoadmap,
  dataScienceRoadmap,
];
