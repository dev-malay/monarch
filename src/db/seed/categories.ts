export type SeedCategory = {
  slug: string;
  name: string;
  description: string;
};

export const seedCategories: SeedCategory[] = [
  {
    slug: "ai-fundamentals",
    name: "AI Fundamentals",
    description:
      "The ideas beneath the stack: intelligence, learning, representation, and the vocabulary of modern AI.",
  },
  {
    slug: "machine-learning",
    name: "Machine Learning",
    description:
      "Models that learn from data, from linear regression to gradient-boosted trees and the discipline of evaluation.",
  },
  {
    slug: "deep-learning",
    name: "Deep Learning",
    description:
      "Neural networks, optimization, and the architectures that turned representation learning into an engineering discipline.",
  },
  {
    slug: "llms",
    name: "LLMs",
    description:
      "How large language models are trained, prompted, adapted, and understood as systems.",
  },
  {
    slug: "prompt-engineering",
    name: "Prompt Engineering",
    description:
      "Designing instructions, examples, and output contracts that make model behavior more reliable.",
  },
  {
    slug: "context-engineering",
    name: "Context Engineering",
    description:
      "Assembling the right information, tools, and constraints at inference time.",
  },
  {
    slug: "retrieval-augmented-generation",
    name: "Retrieval-Augmented Generation",
    description:
      "Grounding generation in external knowledge through retrieval, ranking, and citation.",
  },
  {
    slug: "vector-databases",
    name: "Vector Databases",
    description:
      "Similarity search infrastructure, index structures, and the operational details of embedding stores.",
  },
  {
    slug: "ai-agents",
    name: "AI Agents",
    description:
      "Systems that plan, call tools, observe results, and act toward a goal with bounded autonomy.",
  },
  {
    slug: "agent-frameworks",
    name: "Agent Frameworks",
    description:
      "Libraries and runtimes for composing agent loops, tools, state, and multi-agent workflows.",
  },
  {
    slug: "agent-infrastructure",
    name: "Agent Infrastructure",
    description:
      "Sandboxes, browsers, durable execution, tracing, and the plumbing production agents need.",
  },
  {
    slug: "agent-skills",
    name: "Agent Skills",
    description:
      "Practical patterns for tool design, code generation, computer use, and teaching agents reusable capabilities.",
  },
  {
    slug: "model-context-protocol",
    name: "Model Context Protocol",
    description:
      "The open protocol for connecting models to tools, resources, and prompts across applications.",
  },
  {
    slug: "model-evaluation",
    name: "Model Evaluation",
    description:
      "Measuring quality, safety, latency, and cost with datasets, graders, and production feedback loops.",
  },
  {
    slug: "fine-tuning",
    name: "Fine-tuning",
    description:
      "Adapting pretrained models with supervised training, parameter-efficient methods, and preference optimization.",
  },
  {
    slug: "inference-engineering",
    name: "Inference Engineering",
    description:
      "Serving models efficiently: batching, caching, quantization, GPUs, and inference runtimes.",
  },
  {
    slug: "ai-security",
    name: "AI Security",
    description:
      "Threat models and defenses for prompt injection, data exfiltration, unsafe tools, and model abuse.",
  },
  {
    slug: "production-ai",
    name: "Production AI",
    description:
      "Operating AI systems: observability, reliability, cost control, incident response, and iteration.",
  },
  {
    slug: "ai-system-design",
    name: "AI System Design",
    description:
      "Architecting end-to-end AI products across models, retrieval, orchestration, storage, and interfaces.",
  },
];
