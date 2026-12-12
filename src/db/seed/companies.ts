import type { SeedCompany } from "./types";

export const seedCompanies: SeedCompany[] = [
  {
    slug: "openai",
    name: "OpenAI",
    description:
      "OpenAI develops the GPT family of models and operates one of the most widely used commercial model APIs. Its platform covers chat and reasoning models, embeddings, image and audio generation, and agent-oriented tooling.",
    website: "https://openai.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=openai.com&sz=128",
    category: "foundation_models",
    industry: "Foundation models and AI products",
    notes:
      "OpenAI's API conventions, function-calling format, and cookbook examples shape how many teams structure model calls. Its documentation is a practical reference for structured outputs, evaluation, and tool use.",
  },
  {
    slug: "anthropic",
    name: "Anthropic",
    description:
      "Anthropic builds the Claude family of language models and provides API access for production applications. The company publishes detailed engineering guidance on agents, context management, tool design, and safety.",
    website: "https://www.anthropic.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=anthropic.com&sz=128",
    category: "foundation_models",
    industry: "Foundation models and AI safety",
    notes:
      "Anthropic's engineering writing on effective agents, context engineering, and the Model Context Protocol is unusually concrete. It is useful even for teams that run models from other providers.",
  },
  {
    slug: "google-deepmind",
    name: "Google DeepMind",
    description:
      "Google DeepMind is Google's central AI research and product organization, responsible for the Gemini model family as well as research across reinforcement learning, science, and multimodal systems. Its models are available through Google AI Studio, Vertex AI, and Google products.",
    website: "https://deepmind.google",
    logoUrl: "https://www.google.com/s2/favicons?domain=deepmind.google&sz=128",
    category: "foundation_models",
    industry: "AI research and foundation models",
    notes:
      "DeepMind sits at the intersection of frontier research and shipped products, which makes its model cards and technical reports useful for understanding capability claims. Gemini's long-context and multimodal features are relevant to retrieval and document workflows.",
  },
  {
    slug: "mistral-ai",
    name: "Mistral AI",
    description:
      "Mistral AI is a Paris-based company that develops open-weight and commercial language models, including the Mistral and Codestral families. It offers hosted APIs and supports self-hosted deployment for teams that need more control.",
    website: "https://mistral.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=mistral.ai&sz=128",
    category: "foundation_models",
    industry: "Foundation models",
    notes:
      "Mistral is a frequent starting point for teams that want open-weight models with a commercial support path. Its releases are worth tracking when licensing and data residency affect architecture choices.",
  },
  {
    slug: "nvidia",
    name: "NVIDIA",
    description:
      "NVIDIA designs the GPUs and networking hardware that underpin most large-scale model training and inference. Its software stack includes CUDA, TensorRT-LLM, Triton Inference Server, and NIM microservices for deploying models.",
    website: "https://www.nvidia.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=nvidia.com&sz=128",
    category: "infrastructure",
    industry: "AI computing and infrastructure",
    notes:
      "Most inference engineering eventually runs into NVIDIA's tooling, from CUDA kernels to TensorRT-LLM. Understanding its serving stack helps when latency and throughput requirements outgrow a managed API.",
  },
  {
    slug: "together-ai",
    name: "Together AI",
    description:
      "Together AI provides hosted inference and fine-tuning for open models, along with GPU clusters for training. Its platform focuses on serving open-weight models through APIs compatible with common OpenAI-style clients.",
    website: "https://www.together.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=together.ai&sz=128",
    category: "infrastructure",
    industry: "AI inference and cloud infrastructure",
    notes:
      "Together is a practical option for comparing open models without operating GPUs. Its catalog and inference APIs are useful for prototyping before committing to a self-hosted deployment.",
  },
  {
    slug: "fireworks-ai",
    name: "Fireworks AI",
    description:
      "Fireworks AI is an inference platform for open and custom models, with APIs for serverless and dedicated deployments. It also offers fine-tuning and model optimization tooling aimed at production latency and throughput.",
    website: "https://fireworks.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=fireworks.ai&sz=128",
    category: "infrastructure",
    industry: "Model inference infrastructure",
    notes:
      "Fireworks targets teams that want managed serving without giving up model choice. Its platform is relevant when custom fine-tunes and predictable throughput matter more than a single vendor's flagship model.",
  },
  {
    slug: "modal",
    name: "Modal",
    description:
      "Modal is a serverless compute platform for Python workloads, with GPU access, container images, and durable job orchestration. AI teams use it for batch inference, fine-tuning, sandboxes, and custom model services.",
    website: "https://modal.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=modal.com&sz=128",
    category: "infrastructure",
    industry: "Cloud compute for AI",
    notes:
      "Modal makes GPU jobs feel like ordinary Python functions, which lowers the cost of experimentation. It is often used for evaluation sweeps, data processing, and agent sandboxes rather than only model serving.",
  },
  {
    slug: "hugging-face",
    name: "Hugging Face",
    description:
      "Hugging Face hosts a large open repository of models, datasets, and demos, and maintains the Transformers, Datasets, and Diffusers libraries. Its Hub has become a default distribution channel for open-weight models and a shared vocabulary for model cards and licenses.",
    website: "https://huggingface.co",
    logoUrl: "https://www.google.com/s2/favicons?domain=huggingface.co&sz=128",
    category: "developer_tools",
    industry: "Open-source AI tooling",
    notes:
      "The Hub is where many engineers inspect model weights, licenses, and community reports before adopting a model. Hugging Face libraries also provide the reference implementations that other tooling tends to follow.",
  },
  {
    slug: "weights-and-biases",
    name: "Weights & Biases",
    description:
      "Weights & Biases provides experiment tracking, dataset versioning, and model evaluation tooling for machine learning teams. Its products are used to log training runs, compare experiments, and maintain artifacts across the model lifecycle.",
    website: "https://wandb.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=wandb.ai&sz=128",
    category: "developer_tools",
    industry: "ML developer tools",
    notes:
      "W&B is a common default for experiment tracking in training and fine-tuning work. Its value grows when teams need reproducible comparisons rather than a single successful run.",
  },
  {
    slug: "langchain",
    name: "LangChain",
    description:
      "LangChain develops open-source frameworks and commercial products for building LLM applications, including LangGraph for stateful agents and LangSmith for tracing and evaluation. The company also maintains a broad integration ecosystem across model providers, vector stores, and tools.",
    website: "https://www.langchain.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=langchain.com&sz=128",
    category: "developer_tools",
    industry: "LLM application tooling",
    notes:
      "LangChain and LangGraph are widely used reference points for agent orchestration, even among teams that eventually write their own loop. LangSmith popularized trace-based debugging and evaluation for LLM applications.",
  },
  {
    slug: "e2b",
    name: "E2B",
    description:
      "E2B provides isolated cloud sandboxes that let agents run code, install packages, and access files safely. Its SDKs are aimed at teams building coding assistants, data analysis agents, and other execution-heavy products.",
    website: "https://e2b.dev",
    logoUrl: "https://www.google.com/s2/favicons?domain=e2b.dev&sz=128",
    category: "agent_platforms",
    industry: "Agent infrastructure",
    notes:
      "Code execution is one of the highest-risk capabilities an agent can have. E2B's sandbox model is a useful case study in isolation, lifecycle management, and giving agents a safe place to fail.",
  },
  {
    slug: "browserbase",
    name: "Browserbase",
    description:
      "Browserbase runs headless browsers in the cloud for agent and automation workloads, with session management, stealth, and debugging tools. It is commonly used to give agents reliable web access without maintaining browser infrastructure.",
    website: "https://www.browserbase.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=browserbase.com&sz=128",
    category: "agent_platforms",
    industry: "Agent infrastructure",
    notes:
      "Browser agents fail in messy, stateful ways that API agents do not. Browserbase's tooling highlights the session replay, concurrency, and observability problems behind reliable computer use.",
  },
  {
    slug: "arize",
    name: "Arize",
    description:
      "Arize provides observability and evaluation tooling for machine learning and LLM applications, including its open-source Phoenix project. Teams use it to trace requests, inspect retrieval and agent behavior, and monitor quality in production.",
    website: "https://arize.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=arize.com&sz=128",
    category: "agent_platforms",
    industry: "AI observability",
    notes:
      "Arize focuses on the operational side of model quality: drift, retrieval relevance, and trace-level debugging. Phoenix is a practical entry point for teams that want open-source tracing before buying a platform.",
  },
  {
    slug: "cursor",
    name: "Cursor (Anysphere)",
    description:
      "Anysphere builds Cursor, an AI-first code editor that combines repository context, chat, and agentic editing. It is a visible example of an AI application designed around model capabilities rather than bolted onto an existing workflow.",
    website: "https://cursor.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=cursor.com&sz=128",
    category: "applications",
    industry: "AI developer applications",
    notes:
      "Cursor is a useful product reference for context assembly, latency-sensitive interfaces, and how coding agents handle large repositories. Its design choices show where model quality ends and product engineering begins.",
  },
  {
    slug: "perplexity",
    name: "Perplexity",
    description:
      "Perplexity operates an AI answer engine that combines web retrieval with cited generated responses. Its product demonstrates how search, ranking, and generation can be composed into a single experience.",
    website: "https://www.perplexity.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=perplexity.ai&sz=128",
    category: "applications",
    industry: "AI search",
    notes:
      "Perplexity is a concrete example of retrieval quality driving product quality. It is worth studying for citation design, query rewriting, and the trust cues that make generated answers usable.",
  },
  {
    slug: "databricks",
    name: "Databricks",
    description:
      "Databricks provides a data lakehouse platform with managed Spark, SQL, and machine learning services, including model training and serving. It has become a common place for enterprises to combine proprietary data with foundation models.",
    website: "https://www.databricks.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=databricks.com&sz=128",
    category: "applications",
    industry: "Data and AI platform",
    notes:
      "Databricks reflects the enterprise reality that most AI systems are data systems first. Its lakehouse and model-serving products are relevant when governance, lineage, and existing data investments dominate the design.",
  },
  {
    slug: "allen-institute-for-ai",
    name: "Allen Institute for AI",
    description:
      "The Allen Institute for AI is a nonprofit research institute that publishes open models, datasets, and benchmarks, including OLMo and the AI2 Dolma corpus. Its work focuses on open science and reproducible language model research.",
    website: "https://allenai.org",
    logoUrl: "https://www.google.com/s2/favicons?domain=allenai.org&sz=128",
    category: "research",
    industry: "AI research",
    notes:
      "Ai2 publishes full training data and model artifacts that many labs keep private. That transparency makes its releases valuable for studying reproducibility, data composition, and open-model evaluation.",
  },
  {
    slug: "eleutherai",
    name: "EleutherAI",
    description:
      "EleutherAI is a nonprofit research collective known for open language model work such as the GPT-Neo and Pythia model suites and the LM Evaluation Harness. It supports independent, transparent research on model training and evaluation.",
    website: "https://www.eleuther.ai",
    logoUrl: "https://www.google.com/s2/favicons?domain=eleuther.ai&sz=128",
    category: "research",
    industry: "Open AI research",
    notes:
      "EleutherAI's models and evaluation harness are widely used in research and industry benchmarking. Its work is a reminder that reproducible evaluation infrastructure is a research contribution in its own right.",
  },
  {
    slug: "metr",
    name: "METR",
    description:
      "METR is a nonprofit research organization that studies the capabilities and safety of advanced AI systems, including evaluations of frontier models on long-horizon tasks. Its work is often cited in discussions of model evaluation and responsible deployment.",
    website: "https://metr.org",
    logoUrl: "https://www.google.com/s2/favicons?domain=metr.org&sz=128",
    category: "research",
    industry: "AI safety research",
    notes:
      "METR's task-based evaluations are relevant to anyone who wants to measure what a model can actually complete, not just how well it answers. Its methodology is a useful counterweight to single-score benchmarks.",
  },
];
