import type { SeedCollection } from "./types";

export const seedCollections: SeedCollection[] = [
  {
    slug: "build-your-first-rag-app",
    title: "Build Your First RAG Application",
    description:
      "A grounded path from the basic retrieve-then-generate loop to chunking, embeddings, and citation-aware answers. Start with a tutorial, then read how production teams improve retrieval quality.",
    resourceSlugs: [
      "langchain-rag-tutorial",
      "openai-retrieval",
      "pinecone-rag-guide",
      "llamaindex-rag",
      "chroma-docs",
      "pinecone-vector-database",
      "anthropic-contextual-retrieval",
    ],
  },
  {
    slug: "agent-engineering-stack",
    title: "The Agent Engineering Stack",
    description:
      "The core reading for building agents that survive contact with users: loop design, tool interfaces, state, tracing, and safe execution. Read the framing pieces first, then study the infrastructure.",
    resourceSlugs: [
      "anthropic-building-effective-agents",
      "openai-practical-guide-agents",
      "how-to-build-an-agent",
      "twelve-factor-agents",
      "langgraph",
      "writing-tools-for-agents",
      "langfuse",
      "e2b",
    ],
  },
  {
    slug: "production-llm-serving",
    title: "Production LLM Serving",
    description:
      "Inference engineering for teams moving beyond a hosted API: batching, KV-cache management, quantization, and the tradeoffs between general-purpose and hardware-specific runtimes.",
    resourceSlugs: [
      "vllm-docs",
      "sglang",
      "tensorrt-llm",
      "triton-inference-server",
      "paged-attention-paper",
      "hf-llm-optimization",
      "llama-cpp",
    ],
  },
  {
    slug: "learn-transformers",
    title: "Learn Transformers from the Inside Out",
    description:
      "A sequence for understanding attention and transformer language models, from visual intuition to reading the original paper and building a small GPT yourself.",
    resourceSlugs: [
      "illustrated-transformer",
      "attention-is-all-you-need",
      "3b1b-attention",
      "karpathy-build-gpt",
      "karpathy-intro-llms",
      "hugging-face-llm-course",
      "cs224n-nlp",
    ],
  },
  {
    slug: "evaluation-toolkit",
    title: "The Evaluation Toolkit",
    description:
      "Frameworks, graders, and judgment methods for measuring LLM and agent quality. Use this collection to build an evaluation loop that can survive changing prompts and models.",
    resourceSlugs: [
      "openai-evals",
      "ragas",
      "deepeval",
      "langsmith-evaluation",
      "inspect-ai",
      "llm-as-judge-paper",
      "lmarena",
    ],
  },
  {
    slug: "ai-security-reading",
    title: "AI Security Reading List",
    description:
      "Threat models and defenses for LLM applications, from prompt injection and unsafe tool use to risk management and frontier safety policy. Read the OWASP material before designing agent permissions.",
    resourceSlugs: [
      "owasp-llm-top-10",
      "genai-owasp-prompt-injection",
      "mitre-atlas",
      "nist-ai-risk-management-framework",
      "simon-prompt-injection",
      "lilian-adversarial-attacks",
      "anthropic-responsible-scaling",
    ],
  },
];
