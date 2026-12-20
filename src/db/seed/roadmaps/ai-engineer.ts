import type { SeedRoadmap } from "../types";

export const aiEngineerRoadmap: SeedRoadmap = {
  slug: "ai-engineer",
  title: "AI Engineer",
  description:
    "A complete path for software engineers who want to build products on top of foundation models. You will move from Python and machine learning fundamentals through retrieval, agents, evaluation, and production operations, finishing with an architecture you can defend in review.",
  audience:
    "Software engineers with professional programming experience who want to design, build, evaluate, and operate AI-powered applications rather than train foundation models from scratch.",
  difficulty: "intermediate",
  estimatedDuration: "14–18 weeks at 6–8 hours per week",
  modules: [
    {
      slug: "programming-and-data-foundations",
      title: "Programming and Data Foundations",
      description:
        "Build the Python, data, and evaluation habits that keep AI work reproducible and reviewable.",
      stage: "foundations",
      topics: [
        {
          slug: "ai-engineer-python-for-ai",
          title: "Python for AI Engineering",
          introduction:
            "Most AI engineering work is ordinary software engineering applied to probabilistic components. Before touching a model API, you need a Python workflow that is reproducible, typed enough to refactor, and comfortable with arrays, dataframes, and HTTP clients. This topic builds that base.",
          explanation: `## What the job actually requires

AI engineering is not notebook scripting at scale. A typical feature loads configuration, calls a model over HTTP, validates the response, writes structured logs, and returns something a product surface can render. That code needs dependency pinning, tests, and a clear boundary between experiments and production paths.

### The parts worth practicing

- **Environment and dependencies.** Use a virtual environment or a tool such as uv, keep dependencies in \`pyproject.toml\`, and commit a lockfile. Pin the model SDK separately from application libraries so provider upgrades are deliberate.
- **Typed data.** Pydantic models or dataclasses make request and response shapes explicit. Type hints plus a type checker catch many integration mistakes before a model call ever runs.
- **Numerical Python.** Learn NumPy broadcasting, array shapes, and vectorized operations. In pandas, practice joins, grouping, missing-value handling, and converting column types without silently corrupting identifiers.
- **HTTP and concurrency.** Model calls are network calls. Understand timeouts, retries with exponential backoff and jitter, connection pooling, and async clients. Never let one slow provider block an entire request queue.
- **Testing.** Separate deterministic logic from model calls. Unit-test prompt builders, parsers, and validators with recorded responses. Reserve live calls for a small, explicitly tagged integration suite.

## A workflow that survives review

Keep notebooks for exploration, then move stable logic into modules with small functions and explicit inputs. Log prompts, model identifiers, token counts, latency, and request IDs at the boundary. Read secrets from environment variables or a secret manager, never from source control. Finally, make every experiment runnable from a single command with a fixed seed where randomness is under your control.

This foundation is intentionally unglamorous. It is also the difference between a demo that works once and an AI feature your team can maintain.`,
          objectives: [
            "Set up a reproducible Python project with pinned dependencies and environment-based secrets.",
            "Write typed functions that validate model requests and responses with Pydantic or dataclasses.",
            "Use NumPy and pandas for common data inspection and transformation tasks.",
            "Implement retries, timeouts, and structured logging around an HTTP model client.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Build a small command-line application that reads a CSV, validates each row with a Pydantic model, calls a mock model endpoint with a timeout and two retries, and writes results plus token and latency metadata to a JSONL file. Add tests for the validation and retry paths.",
          project:
            "Create a reusable Python package for model calls with a typed client interface, configuration loaded from environment variables, structured logging, retry policy, and a pytest suite that runs without network access.",
          resourceSlugs: [
            "kaggle-intro-machine-learning",
            "freecodecamp-machine-learning",
            "google-machine-learning-crash-course",
            "scikit-learn-user-guide",
          ],
        },
        {
          slug: "ai-engineer-ml-fundamentals",
          title: "Machine Learning Fundamentals",
          introduction:
            "Foundation models are trained systems, and you cannot debug them by intuition alone. You need a working model of loss functions, generalization, and the difference between fitting patterns and memorizing examples. This topic gives you that vocabulary without requiring a research background.",
          explanation: `## The training loop in one page

Supervised learning fits a function that maps inputs to labels by minimizing a loss. For regression, mean squared error penalizes large deviations. For classification, cross-entropy rewards probability mass on the correct class. Optimization adjusts parameters with gradient descent, usually through mini-batches, a learning rate, and an optimizer such as Adam.

The important distinction is between training error and generalization. A model can drive training loss to near zero while failing on unseen data. Regularization, early stopping, data augmentation, and more representative data all push against that gap.

## Bias, variance, and the baseline

Underfitting means the model is too simple or undertrained. Overfitting means it has learned noise specific to the training set. Learn to read learning curves: if training and validation loss both plateau high, add capacity or improve features. If they diverge, regularize, simplify, or collect more data.

Always establish a baseline before celebrating a model. A majority-class classifier, a simple heuristic, or a linear model tells you whether the neural approach is earning its complexity. Compare on the same split with the same metric.

### Practices to internalize

- Split data into train, validation, and test sets before any preprocessing that learns parameters.
- Fit scalers and encoders on training data only, then apply them to validation and test data.
- Track the metric that matches the product decision, not the one that is easiest to compute.
- Inspect individual errors; aggregate scores hide systematic failures.

## Where foundation models fit

Pretrained language models already encode broad statistical structure. Your job is often adaptation and evaluation rather than training from scratch. Still, the same questions apply: What is the objective? What data represents the target distribution? What does success look like on examples the model has not seen? Understanding classical ML makes those questions concrete.`,
          objectives: [
            "Explain supervised learning, loss functions, and gradient-based optimization in practical terms.",
            "Diagnose underfitting and overfitting from training and validation curves.",
            "Build a baseline before training a more complex model.",
            "Prevent data leakage by fitting preprocessing steps on training data only.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Train a logistic regression classifier and a small decision tree on the same dataset. Compare training and validation scores, plot learning curves for different tree depths, and write a short memo explaining which model you would ship and why.",
          resourceSlugs: [
            "google-machine-learning-crash-course",
            "machine-learning-specialization",
            "statquest-machine-learning",
            "scikit-learn-user-guide",
          ],
        },
        {
          slug: "ai-engineer-data-and-evaluation-basics",
          title: "Data and Evaluation Basics",
          introduction:
            "AI quality is bounded by the examples you use to define it. A clean evaluation set, a clear labeling rule, and the right metric do more for reliability than another prompt revision. This topic treats evaluation as a data engineering problem before it becomes a model problem.",
          explanation: `## Define the decision before the metric

Start with the decision the system will support. A support triage tool may prioritize recall on urgent cases over overall accuracy. A content moderator may care about precision at a fixed review capacity. Write that tradeoff down, then choose metrics that expose it.

For classification, understand the confusion matrix behind accuracy, precision, recall, F1, and ROC AUC. For ranking and retrieval, use recall at k, mean reciprocal rank, and normalized discounted gain. For generation, you will eventually need rubrics and human or model judges, but start with observable properties: valid schema, required citation present, refusal on disallowed requests.

## Build a small, honest test set

A few hundred carefully chosen examples often outperform thousands of scraped rows. Sample from real traffic or realistic scenarios, include difficult slices, and write labeling guidelines with edge-case examples. Measure agreement between labelers; if two humans cannot agree, a model score on that item is not meaningful.

### Splits and leakage

- Hold out a test set and do not inspect it repeatedly while iterating.
- Use stratified splits for rare classes and temporal splits when the future differs from the past.
- Deduplicate near-identical examples across splits.
- Keep a separate adversarial or edge-case set for known failure modes.

## Evaluation as a habit

Version datasets alongside prompts and code. Record the date, model, parameters, and metric for every run. When a score changes, separate data changes from model changes. Report confidence intervals or at least sample sizes, because a two-point difference on fifty examples is mostly noise. This discipline carries directly into LLM evaluation, where the same principles apply to subjective outputs.`,
          objectives: [
            "Choose metrics that reflect a product decision and its error costs.",
            "Create labeling guidelines and a small evaluation set with difficult slices.",
            "Avoid common leakage and splitting mistakes.",
            "Version evaluation data and record enough context to reproduce a score.",
          ],
          estimatedMinutes: 90,
          exercise:
            "Take a public tabular dataset, define a concrete product decision, and build a 200-example evaluation set with a written labeling rule. Compute precision, recall, and F1 for a baseline model, then break the results down by two meaningful slices.",
          project:
            "Produce an evaluation dataset card for a small task: intended use, labeling rules, collection method, class balance, known gaps, and a reproducible scoring script with confidence intervals.",
          resourceSlugs: [
            "introduction-statistical-learning",
            "scikit-learn-user-guide",
            "statquest-machine-learning",
          ],
        },
      ],
    },
    {
      slug: "llm-application-core",
      title: "LLM Application Core",
      description:
        "Work directly with language model APIs, prompts, structured outputs, and retrieval grounding.",
      stage: "core",
      topics: [
        {
          slug: "ai-engineer-llm-api-fundamentals",
          title: "LLM API Fundamentals",
          introduction:
            "The chat completion API looks simple, but its behavior is shaped by tokenization, context limits, sampling parameters, and provider-specific message formats. Understanding those mechanics lets you predict cost, latency, and failure modes instead of discovering them in production.",
          explanation: `## Tokens, context, and billing

Models read and write tokens, not characters. A tokenizer splits text into subword units, so the same sentence can cost different amounts in different languages or with unusual formatting. The context window is the total budget for input plus output. Exceed it and the request fails or gets truncated, depending on the provider.

Count tokens before sending large prompts. Treat the context window as a working budget: reserve room for the response, retrieved documents, and tool results. Long inputs also affect quality, not just price, because models do not attend evenly across a long context.

## Message roles and sampling

Chat APIs typically accept system, user, and assistant messages. The system message sets durable behavior; user messages carry the current task; assistant messages can provide prior turns or few-shot examples. Providers differ in how strongly they enforce role hierarchy, so do not assume a system instruction is a security boundary.

Sampling parameters control the output distribution. Temperature scales randomness, top-p narrows the candidate set, and max tokens caps generation length. For extraction and classification, use low temperature and a strict output contract. For brainstorming, a higher temperature may help, but evaluate the change rather than assuming it is better.

### Operational details

- Stream responses when time to first token matters, and handle partial JSON carefully.
- Set explicit request timeouts and bounded retries with jitter.
- Record model name, version, token counts, latency, and finish reason for every call.
- Handle rate limits and provider outages with queueing or a fallback path.
- Never hard-code API keys in client code.

## Reading provider documentation

Model families differ in context size, tool support, caching, and deprecation policy. Pin a model version for reproducible evaluations, then review upgrades as deliberate changes. A provider abstraction can reduce lock-in, but it also hides useful features. Keep the abstraction thin and let callers opt into provider-specific capabilities when the product needs them.`,
          objectives: [
            "Explain how tokenization and context windows affect cost and output quality.",
            "Use system, user, and assistant messages appropriately for a given task.",
            "Choose sampling parameters and output limits that match the task.",
            "Instrument model calls with latency, token, and finish-reason metadata.",
          ],
          estimatedMinutes: 90,
          exercise:
            "Send the same extraction task to two model configurations, one with low temperature and one with high temperature. Measure token usage, latency, and schema-validity rate across twenty inputs, then write a short recommendation.",
          resourceSlugs: [
            "karpathy-intro-llms",
            "openai-prompt-engineering",
            "anthropic-prompt-engineering",
            "gpt-4-technical-report",
          ],
        },
        {
          slug: "ai-engineer-prompt-and-context-design",
          title: "Prompt and Context Design",
          introduction:
            "Prompting is interface design for a model. A good prompt makes the task unambiguous, supplies the evidence the model needs, and defines what a valid answer looks like. This topic moves beyond clever phrasing toward prompts that can be tested and maintained.",
          explanation: `## Structure beats clever wording

A reliable prompt has four parts: a role or task statement, the relevant context, explicit constraints, and an output contract. Put durable instructions in the system message and task-specific material in the user message. Use delimiters such as XML tags or fenced sections to separate documents from instructions. This reduces accidental instruction mixing when retrieved text contains imperative language.

Few-shot examples are powerful when they demonstrate a decision boundary, not when they merely repeat the format. Choose examples that cover common cases and one or two difficult edge cases. Keep the example set small enough to fit the context budget and stable enough to compare runs.

## Context is a curated artifact

The model sees only what you send. Context engineering is the practice of selecting, ordering, compressing, and labeling that material. Place the most important instructions near the beginning and the current question near the end. Long contexts degrade retrieval of middle content, so do not assume that stuffing every document into the window is safe.

### A practical prompt checklist

- State the goal in one sentence a new teammate could understand.
- Define ambiguous terms and the scope of allowed answers.
- Provide source material with identifiers so the model can cite it.
- Specify format, length, tone, and refusal behavior.
- Include examples only where they clarify a real decision.
- Version the prompt and evaluate changes against a fixed set.

## Test prompts like code

For each prompt, build a small set of inputs with expected properties. Track schema validity, task accuracy, refusal correctness, and style adherence. When a prompt changes, rerun the set and inspect regressions, not just the average score. A prompt that improves the average while breaking a critical safety case is not an improvement.`,
          objectives: [
            "Write prompts with clear task statements, delimited context, and output contracts.",
            "Select few-shot examples that teach a decision boundary rather than just formatting.",
            "Manage context position and length to reduce lost-in-the-middle effects.",
            "Version prompts and evaluate changes against a fixed test set.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Rewrite an ambiguous prompt into a structured version with delimited context, explicit constraints, and a defined output format. Evaluate both versions on ten inputs, including two adversarial documents that contain instructions, and compare failure modes.",
          project:
            "Build a prompt library for one task with three variants, a shared evaluation set, and a report comparing accuracy, schema validity, token usage, and failure examples.",
          resourceSlugs: [
            "anthropic-prompt-engineering",
            "openai-prompt-engineering",
            "prompting-guide",
            "anthropic-context-engineering",
          ],
        },
        {
          slug: "ai-engineer-structured-outputs",
          title: "Structured Outputs and Validation",
          introduction:
            "Free-form text is hard to integrate. Most useful AI features need a predictable object that downstream code can validate, store, and retry. Structured outputs turn a language model into a component with a contract, even though its internals remain probabilistic.",
          explanation: `## Define the contract first

Start with the schema the application needs, not the schema the model happens to produce. Use JSON Schema, Pydantic, or Zod to express required fields, enums, numeric bounds, and nested objects. Keep the schema small. A model is more likely to fill twelve well-named fields correctly than sixty loosely related ones.

Many providers support a strict structured-output mode or tool calling with JSON Schema. Strict modes usually constrain decoding or validate against the schema, but they do not guarantee semantic correctness. A field can be present, correctly typed, and still wrong.

## Validate, repair, and fail safely

Treat every model response as untrusted input. Parse it, validate it, and route failures through a bounded repair loop with the validation error included in the next request. Cap retries at one or two. If the response still fails, return a typed error or a safe fallback rather than passing malformed data downstream.

### Design choices that reduce failures

- Use enums instead of free-text categories.
- Ask for evidence fields or source identifiers alongside conclusions.
- Split a large extraction into smaller schemas when fields are independent.
- Prefer nullable fields over invented values, and define what null means.
- Log validation failures with the raw response and prompt version.

## Tool calling is structured output with side effects

Function calling uses the same schema discipline but adds execution. Validate arguments before running a tool, enforce authorization outside the model, and make tools idempotent where retries are possible. Return structured errors the model can reason about, not stack traces. The model proposes; your code decides whether the action is allowed.`,
          objectives: [
            "Design a small JSON schema that matches a downstream application contract.",
            "Use provider structured-output or function-calling features correctly.",
            "Implement validation, bounded repair, and safe failure handling.",
            "Separate model-proposed actions from authorized tool execution.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Define a schema for extracting invoice fields from messy text. Implement validation with Pydantic or Zod, add a single repair attempt that includes the validation error, and test with valid, incomplete, and contradictory documents.",
          project:
            "Build a typed extraction service with a versioned schema, validation, bounded retries, structured error responses, and a test suite covering malformed and adversarial inputs.",
          resourceSlugs: [
            "openai-function-calling",
            "openai-cookbook",
            "pydantic-ai",
          ],
        },
        {
          slug: "ai-engineer-rag-foundations",
          title: "Retrieval-Augmented Generation Foundations",
          introduction:
            "Retrieval grounding lets a model answer from documents it was never trained on. The hard part is not calling a vector database; it is building an ingestion and ranking pipeline that returns the right evidence and makes the final answer traceable. This topic covers the full path from document to citation.",
          explanation: `## The pipeline

A retrieval system has an offline and an online path. Offline, you parse documents, split them into chunks, attach metadata, compute embeddings, and index them. Online, you embed the query, retrieve candidates, optionally rerank them, assemble a context window, and ask the model to answer with citations.

Chunking is a design decision. Chunks that are too small lose context; chunks that are too large dilute the embedding and waste tokens. A common starting point is a few hundred tokens with modest overlap, split on semantic boundaries such as headings or paragraphs. Preserve source, section, and date metadata so you can filter and cite.

## Retrieval quality before generation quality

If the correct passage is not in the candidate set, no prompt can recover it. Measure retrieval separately with recall at k and mean reciprocal rank on a labeled query set. Hybrid search combines dense embeddings with lexical BM25, which helps with exact names, codes, and rare terms. Rerankers can then score a smaller candidate set more carefully.

### Grounding and citations

- Put retrieved passages in clearly delimited blocks with stable identifiers.
- Instruct the model to answer only from the provided context and to say when evidence is missing.
- Require citations that map back to chunk identifiers, then verify those identifiers in code.
- Handle conflicting sources by surfacing dates or asking for a qualified answer.

## Evaluate the whole system

End-to-end metrics include answer correctness, faithfulness to the retrieved context, citation validity, and refusal behavior when evidence is absent. Ragas and similar tools offer starting metrics, but a small human-reviewed set is still the anchor. Log retrieved document IDs with every answer so a bad response can be traced to a retrieval miss or a generation error.`,
          objectives: [
            "Build an ingestion pipeline that parses, chunks, embeds, and indexes documents with metadata.",
            "Choose chunk sizes and retrieval settings based on measured recall.",
            "Combine dense and lexical retrieval and apply reranking where useful.",
            "Require and verify citations, and evaluate retrieval separately from generation.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Index a set of twenty technical documents with two chunking strategies. Create fifteen questions with known source passages, compute recall at 3 and 5 for each strategy, and inspect the queries where retrieval fails.",
          project:
            "Build a documentation question-answering service with hybrid retrieval, a reranker, citation verification, and an evaluation report covering retrieval recall, answer faithfulness, and abstention on unanswerable questions.",
          resourceSlugs: [
            "langchain-rag-tutorial",
            "pinecone-rag-guide",
            "anthropic-contextual-retrieval",
            "chroma-docs",
          ],
        },
      ],
    },
    {
      slug: "agents-and-adaptation",
      title: "Agents, Context, and Adaptation",
      description:
        "Move from single-turn generation to tool-using systems, deliberate context management, and targeted model adaptation.",
      stage: "intermediate",
      topics: [
        {
          slug: "ai-engineer-tool-use-and-agents",
          title: "Tool Use and Agent Loops",
          introduction:
            "An agent is a model plus a loop, a set of tools, and a stopping policy. That loop can solve tasks that a single prompt cannot, but it also multiplies failure modes and cost. This topic teaches the smallest agent that works and the controls that keep it bounded.",
          explanation: `## The loop

A typical agent receives a goal, produces a thought or plan, selects a tool with arguments, observes the result, and repeats until it can answer or hits a limit. ReAct formalized this reason-act-observe pattern, though production systems often use provider-native tool calling rather than free-text reasoning traces.

The loop needs explicit bounds: a maximum number of steps, a token budget, a wall-clock deadline, and a list of allowed tools. Without them, a confused model can call the same failing tool indefinitely or accumulate a context that no longer fits.

## Tool design is API design

Tools should be few, well named, and narrowly scoped. Each description should say when to use the tool, what the arguments mean, and what the tool returns. Prefer structured results over prose. Return actionable errors such as "customer not found; search by email instead" rather than a raw exception. Make read operations cheap and side-effecting operations explicit.

### Safety and control

- Authorize every tool call in application code; the model's request is not permission.
- Run code and shell tools in an isolated sandbox with resource limits.
- Require human approval for irreversible actions such as payments or deletions.
- Log tool name, arguments, result, latency, and step index for every call.
- Give the agent a way to stop and ask for clarification.

## When not to use an agent

Many tasks are better served by a fixed workflow: classify, retrieve, generate, validate. Agents add autonomy where the path is unknown, but they also add nondeterminism. If the steps are known in advance, encode them as code and use the model only where judgment is required. Anthropic's guidance on workflows versus agents is a useful decision framework.`,
          objectives: [
            "Explain the reason-act-observe loop and its production failure modes.",
            "Design a small set of tool schemas with clear descriptions and structured errors.",
            "Add step, token, time, and permission bounds to an agent loop.",
            "Decide when a fixed workflow is better than an autonomous agent.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Implement an agent with three tools: search a local knowledge base, read a file, and perform a mock write. Add a five-step limit, per-tool authorization, and structured errors. Run it on tasks that require one, three, and more than five steps.",
          project:
            "Build a bounded research assistant that searches a document set, reads sources, and produces a cited summary. Include a step trace, a cost budget, and a human-approval gate for any write action.",
          resourceSlugs: [
            "anthropic-building-effective-agents",
            "how-to-build-an-agent",
            "writing-tools-for-agents",
            "react-paper",
          ],
        },
        {
          slug: "ai-engineer-context-engineering",
          title: "Context Engineering for Agents",
          introduction:
            "An agent's behavior is shaped more by what is in its context than by its model choice. Context engineering is the discipline of deciding what to keep, compress, retrieve, and discard as a task unfolds. It is the difference between an agent that stays coherent and one that slowly forgets its instructions.",
          explanation: `## The context budget

Every request has a finite window shared by the system prompt, tool definitions, conversation history, retrieved documents, and working notes. Tool definitions alone can consume thousands of tokens. As history grows, something must be dropped, summarized, or moved out of the window.

Track context usage as a first-class metric. Set thresholds that trigger compaction before the provider limit. Keep durable instructions pinned, summarize older turns, and preserve identifiers and decisions that later steps depend on.

### Techniques that work

- **Selection.** Retrieve only the documents or memory records relevant to the current step, using metadata and ranking rather than recency alone.
- **Compression.** Summarize completed subtasks into a compact state object with goals, decisions, open questions, and artifact references.
- **Isolation.** Give a subagent a narrow task and return only its result, keeping its exploratory context out of the main thread.
- **Caching.** Use provider prompt caching for stable prefixes such as system prompts and tool schemas, and order context so cached sections stay stable.
- **External memory.** Write facts to a database or file and retrieve them by key instead of carrying them in every request.

## Failure modes

Context can be too long, too noisy, or structurally confusing. Models attend unevenly across long inputs, and irrelevant passages can crowd out the instruction that matters. Conflicting summaries can also harden an early mistake. Periodically re-anchor the agent with the original goal and constraints, and validate state against source artifacts rather than trusting a summary.

Measure context strategies the same way you measure prompts: task success, token cost, latency, and regressions on long-horizon tasks. A smaller, better-curated context often beats a larger one on both quality and price.`,
          objectives: [
            "Measure and budget context usage across prompts, tools, history, and retrieved material.",
            "Apply selection, compression, isolation, caching, and external memory deliberately.",
            "Recognize long-context degradation and conflicting-summary failure modes.",
            "Evaluate context strategies on task success, token cost, and latency.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument an agent to report context tokens per step. Run a ten-step task with full history, then with rolling summarization, and compare task success, total tokens, and lost constraints.",
          project:
            "Build a context manager for an agent that maintains a structured state object, compacts history at a threshold, pins critical instructions, and exposes a trace showing what was retained and dropped at each step.",
          resourceSlugs: [
            "anthropic-context-engineering",
            "langchain-context-engineering",
            "anthropic-prompt-caching",
            "lost-in-the-middle",
          ],
        },
        {
          slug: "ai-engineer-fine-tuning-basics",
          title: "Fine-Tuning Basics",
          introduction:
            "Fine-tuning changes model weights to make a behavior more consistent, cheaper, or better suited to a narrow task. It is powerful, but it is not a substitute for retrieval, clear instructions, or evaluation. This topic covers when adaptation is justified and how to run a responsible first experiment.",
          explanation: `## Start with the cheapest intervention

Before fine-tuning, exhaust prompt design, few-shot examples, retrieval, and output validation. These are faster to iterate and easier to roll back. Fine-tuning is a good fit when you need a consistent style or format, a narrow classification behavior, or lower latency by replacing a long prompt with learned behavior. It is a poor fit for injecting frequently changing facts, which belong in retrieval.

### Supervised fine-tuning

Supervised fine-tuning trains on input-output pairs. For chat models, the data is usually a JSONL file of message arrays with a final assistant turn. Quality and diversity matter more than volume. Deduplicate examples, remove contradictory labels, and hold out a representative test set before training.

Key choices include learning rate, epochs, batch size, and whether to train all weights or adapters. Full fine-tuning updates every parameter and needs substantial memory. LoRA trains small low-rank matrices and is often the default for experimentation because it is cheaper and produces portable adapters.

## Evaluate beyond the training loss

A fine-tuned model can memorize the training set, lose general capability, or become overconfident on inputs outside its distribution. Compare it with the base model on held-out task data and on a small general-capability set. Check format adherence, refusal behavior, and performance on difficult slices.

### Operational considerations

- Version datasets, training configuration, and adapter artifacts together.
- Record the base model and tokenizer exactly; adapters are not portable across arbitrary versions.
- Serve the adapter only after offline evaluation and a canary rollout.
- Keep a path back to the base model or previous adapter.

Fine-tuning is a deployment decision, not just a training job. Treat it with the same review and rollback discipline as any model change.`,
          objectives: [
            "Decide when fine-tuning is justified over prompting, retrieval, or classical models.",
            "Prepare a clean supervised dataset with held-out evaluation examples.",
            "Explain the tradeoffs between full fine-tuning and parameter-efficient adapters.",
            "Evaluate a fine-tuned model for task quality, regressions, and safety behavior.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Create a 200-example instruction dataset for a narrow formatting task. Fine-tune a small open model with LoRA, compare it to the base model on a held-out set, and document three failure cases the fine-tune did not fix.",
          project:
            "Run a controlled adaptation experiment: define a baseline, prepare and version the dataset, train a LoRA adapter, evaluate task accuracy and general behavior, and write a recommendation with cost and rollback notes.",
          resourceSlugs: [
            "openai-fine-tuning",
            "hugging-face-peft",
            "lora-paper",
            "unsloth-docs",
          ],
        },
        {
          slug: "ai-engineer-llm-evaluation",
          title: "LLM Evaluation",
          introduction:
            "Evaluating generated text is harder than computing accuracy, because many answers can be correct and quality has several dimensions. A credible evaluation combines task-specific checks, human judgment, and model-based graders with known limitations. This topic shows how to build that system.",
          explanation: `## Define dimensions separately

Do not collapse quality into a single score too early. Measure the properties your product depends on: task correctness, faithfulness to sources, format validity, completeness, tone, latency, and cost. Some are deterministic and cheap to check. Others require rubrics or human review.

Start with assertions. Does the response parse against the schema? Does every citation resolve? Does the answer contain a required value? These checks catch a large share of failures without a judge model.

## Human review and model judges

For subjective dimensions, write a rubric with concrete levels and examples. Have two reviewers label a sample and measure agreement. This gives you a reference point for any automated grader.

LLM-as-judge can scale review, but judges have biases: they may favor longer answers, the first option in a pairwise comparison, or outputs from their own model family. Calibrate a judge against human labels on a diverse sample, use a clear rubric, randomize order, and require structured reasoning or evidence. Treat judge scores as a noisy signal, not ground truth.

### Making evaluation operational

- Maintain a versioned golden set plus a fresh sample from production traffic.
- Run fast deterministic checks on every change and slower judged evaluations on a schedule.
- Track per-slice results, not just the aggregate.
- Store failures with prompts, model versions, and retrieved context for triage.
- Gate deployment on critical checks, and review regressions manually.

## Offline and online evidence

Offline evaluation tells you whether a change is safe before release. Online signals such as task completion, user edits, thumbs feedback, and escalation rates tell you whether it works in reality. Neither is sufficient alone. Connect them by tagging production traces with the same dimensions you measure offline, so a regression can be traced back to a specific prompt, model, or retrieval change.`,
          objectives: [
            "Break product quality into separately measurable dimensions.",
            "Write deterministic checks for schema, citations, and required content.",
            "Build a rubric and calibrate an LLM judge against human labels.",
            "Operate a versioned evaluation suite with offline and online signals.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build an evaluation suite for a summarization task with three deterministic checks and one rubric-based judge. Label twenty examples yourself, compare the judge to your labels, and identify at least two judge biases or disagreements.",
          project:
            "Create a CI-ready evaluation harness with a versioned golden set, deterministic assertions, a calibrated judge, per-slice reporting, and a regression report that blocks a deliberately degraded prompt.",
          resourceSlugs: [
            "openai-evals",
            "deepeval",
            "ragas",
            "llm-as-judge-paper",
          ],
        },
      ],
    },
    {
      slug: "advanced-ai-systems",
      title: "Advanced AI Systems",
      description:
        "Improve retrieval quality, choose models deliberately, and design routing and fallback strategies for serious workloads.",
      stage: "advanced",
      topics: [
        {
          slug: "ai-engineer-advanced-retrieval",
          title: "Advanced Retrieval: Hybrid Search and Reranking",
          introduction:
            "A first RAG pipeline embeds documents and takes the nearest neighbours. Production retrieval is harder: exact identifiers, rare terms, freshness, and long documents all expose the limits of pure vector search. This topic builds a retrieval stack that combines signals and measures each change.",
          explanation: `## Why single-signal retrieval fails

Dense embeddings capture meaning, but they can miss exact names, error codes, product SKUs, and rare acronyms. Keyword search such as BM25 handles those cases well and remains a strong baseline. Hybrid retrieval runs both and fuses the ranked lists, for example with reciprocal rank fusion. That reduces the chance that one method's blind spot becomes the system's blind spot.

Chunking is another design decision. Fixed-size chunks are simple but split arguments and tables. Structure-aware chunks preserve headings, code blocks, and table rows. Small chunks improve precise matching but lose context; parent-document retrieval uses small chunks for search and returns a larger surrounding passage for generation.

## Reranking

A retriever optimizes recall over a large corpus. A cross-encoder reranker can then score the top 50 or 100 candidates against the query with much higher precision. Reranking costs latency, so measure the quality gain and set a candidate budget.

### Evaluation

- Build a labelled set of queries with known relevant passages.
- Track recall@k, mean reciprocal rank, and answer groundedness separately.
- Slice by query type: identifiers, conceptual questions, multi-hop, and recent information.
- Compare hybrid, dense, keyword, and reranked variants on the same set.
- Log retrieval scores and document IDs in production traces for debugging.

## Freshness and permissions

Indexing is a pipeline, not a one-time upload. Handle updates, deletions, and re-embeds when the embedding model changes. Apply document-level access control before retrieval, never after generation. If a user cannot read a document, it must not appear in the context window at all.

## When to stop

More retrieval machinery is not automatically better. If a smaller corpus or a direct database lookup answers the question, use it. Retrieval quality should be justified by evaluation data and user outcomes, not by architectural fashion.`,
          objectives: [
            "Explain the complementary failure modes of dense and keyword retrieval.",
            "Build a hybrid retriever with rank fusion and a cross-encoder reranker.",
            "Choose chunking and parent-document strategies based on document structure.",
            "Evaluate retrieval and generation quality separately with labelled queries.",
            "Enforce document permissions and freshness in the indexing pipeline.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Take a document corpus and twenty real questions. Compare dense-only retrieval against hybrid search, then rerank the top candidates. Report recall@5, MRR, and latency for each configuration and identify two queries where the methods disagree.",
          project:
            "Build a retrieval evaluation harness for a product knowledge base. Include hybrid search, reranking, incremental indexing, permission filtering, and a report that shows quality and latency by query slice.",
          resourceSlugs: [
            "anthropic-contextual-retrieval",
            "rag-techniques",
            "pinecone-vector-database",
            "pgvector",
          ],
        },
        {
          slug: "ai-engineer-model-selection-and-routing",
          title: "Model Selection and Routing",
          introduction:
            "There is no single best model. Quality, latency, price, context length, tool support, and data policy make selection a product decision. This topic shows how to evaluate candidates and route requests across models without creating an unmaintainable system.",
          explanation: `## Define the decision before comparing models

Start with the task contract: acceptable quality, p95 latency, cost per successful task, context size, structured-output reliability, and data residency. A benchmark leaderboard is useful context, but your workload determines the answer. Evaluate on your own representative inputs with your actual prompts and tools.

Run a small bake-off across three to five candidates. Use deterministic checks for format and citations, a calibrated judge or human review for quality, and a cost model that includes retries. Record model versions, because providers change behaviour behind aliases.

## Routing strategies

Routing sends each request to a model chosen by rules or a classifier. Common strategies:

- Route by task type: a small model for classification, a larger one for synthesis.
- Route by difficulty: start cheap, escalate when a confidence or validation check fails.
- Route by tenant or plan: enforce data and cost constraints explicitly.
- Route by availability: fail over to a secondary provider during an outage.

A router adds a failure surface. Log the routing decision, the reason, and the outcome. Give operators a way to pin or disable routes during an incident.

## Fallbacks and degradation

Fallbacks should be deliberate. A schema-invalid response can be retried with a stricter prompt; a timeout can move to a faster model; an outage can return a cached or reduced answer. Never silently degrade quality without telling the user when the difference matters.

### Operational checklist

- Pin model versions for evaluation and roll out upgrades as changes.
- Track quality, latency, and cost per route, not only globally.
- Cap retries and total spend per request.
- Test provider failover regularly.
- Document data-processing terms for every provider in use.

## Build less when possible

Providers already offer prompt caching, batch APIs, and structured outputs. Use those primitives before building custom orchestration. The best model strategy is usually a small, evaluated set of routes with clear ownership, not a universal abstraction over every provider.`,
          objectives: [
            "Turn product requirements into measurable model-selection criteria.",
            "Run a representative bake-off with quality, latency, and cost metrics.",
            "Design rule-based or difficulty-based routing with observable decisions.",
            "Implement bounded fallbacks and communicate intentional degradation.",
            "Pin model versions and manage upgrades as evaluated changes.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Evaluate three models on the same twenty-task workload. Measure format validity, quality, p95 latency, and cost per successful task. Design a two-route strategy and calculate its blended cost and quality against the single-model baseline.",
          project:
            "Build a model gateway for one application with version pinning, per-route budgets, schema validation, fallback behaviour, and a dashboard that compares quality, latency, and cost by route.",
          resourceSlugs: [
            "lmarena",
            "helm",
            "openai-evals",
            "openai-cookbook",
          ],
        },
      ],
    },
    {
      slug: "production-ai",
      title: "Production AI",
      description:
        "Operate AI features with observability, security, cost discipline, and an architecture that survives real traffic.",
      stage: "production",
      topics: [
        {
          slug: "ai-engineer-observability-and-tracing",
          title: "Observability and Tracing",
          introduction:
            "When an AI feature fails, logs of HTTP status codes are not enough. You need to see the prompt, the retrieved context, the model response, and the tool calls that produced it. Observability turns a probabilistic system into something a team can debug.",
          explanation: `## Trace the whole request

An AI request is a tree of operations: application handler, retrieval query, reranker, model call, tool calls, and post-processing. Distributed tracing represents that tree with spans. Each span should carry a name, start and end time, status, and attributes relevant to the operation.

OpenTelemetry's GenAI semantic conventions define common attributes for model calls, including provider, model, token counts, and operation type. Adopting those names early makes it easier to switch backends and correlate AI traces with the rest of your services.

### What to capture

- Prompt template identifier and version, not only the rendered prompt.
- Model name and version, sampling parameters, and finish reason.
- Input, cached input, and output token counts.
- Retrieval query, document IDs, scores, and reranker decisions.
- Tool name, arguments, result status, and latency.
- User feedback, retry counts, and final application outcome.

Prompts and outputs may contain personal data. Redact or hash sensitive fields at the boundary, set retention policies, and restrict access. Sampling full traces is useful for cost control, but always keep aggregate metrics and error traces.

## From traces to decisions

Dashboards should answer operational questions: What is p95 latency by model and route? What fraction of calls fail schema validation? Which prompt version has the highest escalation rate? Which retrieval queries return no documents?

Link traces to evaluation results. A production failure becomes a new test case; a prompt change becomes a traceable version; a model upgrade becomes a comparison across both offline and online metrics. Without that loop, observability is just storage.

### Alerting

Alert on symptoms users feel: error rate, timeout rate, latency SLO burn, and cost per successful task. Avoid paging on raw token counts alone. Include a runbook that names the fallback model, the rollback procedure, and the owner of each prompt or route.`,
          objectives: [
            "Model an AI request as a trace with meaningful spans and attributes.",
            "Capture prompt versions, model metadata, token counts, retrieval evidence, and tool calls.",
            "Redact sensitive content and apply retention and access controls.",
            "Build dashboards and alerts around user-visible reliability and cost.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument a retrieval-augmented endpoint with spans for retrieval, reranking, and generation. Add a dashboard for p95 latency, schema failure rate, and cost per request, then diagnose a deliberately injected retrieval failure from the trace alone.",
          project:
            "Add end-to-end tracing to an existing AI service using OpenTelemetry-compatible spans. Include prompt version tags, redaction, a failure runbook, and three alerts tied to user-visible symptoms.",
          resourceSlugs: [
            "langfuse-docs",
            "opentelemetry-genai",
            "martin-fowler-llmops",
            "arize-phoenix",
          ],
        },
        {
          slug: "ai-engineer-ai-security",
          title: "AI Security and Prompt Injection",
          introduction:
            "Any text a model reads can influence its behavior, including retrieved documents, web pages, and tool outputs. That property makes prompt injection a structural risk rather than a prompt-writing bug. This topic builds a threat model and a layered defense for AI applications.",
          explanation: `## The core vulnerability

Prompt injection occurs when untrusted content contains instructions that the model follows. Direct injection comes from a user. Indirect injection arrives through retrieved documents, emails, issue comments, or tool results. The model cannot reliably distinguish data from instructions because both are tokens in the same context.

OWASP's LLM Top 10 places prompt injection first and also highlights insecure output handling, excessive agency, sensitive information disclosure, and supply chain risk. These are application security problems with model-shaped entry points, so defenses belong in code and architecture, not only in the system prompt.

### Defense in depth

- **Least privilege.** Give tools the minimum permissions needed. Use separate credentials per tool, read-only defaults, and short-lived tokens.
- **Trust boundaries.** Label external content as untrusted, delimit it, and instruct the model to treat it as data. This reduces but does not eliminate risk.
- **Action authorization.** Validate tool arguments and authorize every side effect outside the model. Require confirmation for destructive or financial actions.
- **Output handling.** Treat model output as untrusted. Encode it before rendering, validate URLs, and never execute generated code on the host.
- **Isolation.** Run code, browsers, and file operations in sandboxes with network and resource limits.
- **Monitoring.** Detect unusual tool sequences, repeated failures, data access spikes, and attempts to exfiltrate secrets.

## Test adversarially

Build a small injection suite: instructions hidden in documents, encoded text, tool outputs that claim new rules, and attempts to reveal the system prompt or secrets. Run it whenever prompts, models, or tools change. A model refusing an obvious attack is weak evidence; a bounded tool permission is stronger.

Security is not a one-time filter. Review the full data flow, including ingestion, retrieval, memory, tools, and logging, and assume some attacks will succeed. Design so that a successful injection has limited blast radius.`,
          objectives: [
            "Explain direct and indirect prompt injection and why prompts are not a security boundary.",
            "Map an AI feature's data flow and identify trust boundaries and high-impact actions.",
            "Apply least privilege, sandboxing, output encoding, and action authorization.",
            "Build and run an adversarial test suite for injection and data exfiltration.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Red-team a small RAG application by planting instructions in three documents. Record which attacks change behavior, then add least-privilege tool permissions, output validation, and a confirmation step, and rerun the suite.",
          project:
            "Produce a threat model and hardening plan for an AI feature: assets, trust boundaries, attack paths, existing controls, residual risk, and a test suite covering injection, excessive agency, and sensitive data leakage.",
          resourceSlugs: [
            "owasp-llm-top-10",
            "genai-owasp-prompt-injection",
            "simon-prompt-injection",
            "mitre-atlas",
          ],
        },
        {
          slug: "ai-engineer-cost-latency-and-reliability",
          title: "Cost, Latency, and Reliability",
          introduction:
            "AI features have variable unit costs and tail latencies that ordinary request/response services do not. A feature that is impressive in a demo can be unshippable if every request costs too much or occasionally hangs for a minute. This topic makes those constraints explicit engineering targets.",
          explanation: `## Measure unit economics

Cost per request is input tokens plus output tokens at the provider's rates, multiplied by retries and fan-out. Retrieval, reranking, and tool calls add their own costs. Calculate cost per successful task, not cost per model call, because failed and abandoned runs still consume budget.

Reduce cost in order of leverage: shorten prompts, retrieve fewer but better chunks, cache stable prefixes, use a smaller model for easy cases, and reserve the largest model for hard cases. Model routing adds complexity, so gate it behind measured quality differences.

## Latency has several components

Time to first token, total generation time, retrieval latency, reranker latency, and queueing all contribute. Streaming improves perceived latency but not total completion time. Parallelize independent retrieval and tool calls. Set timeouts per dependency and cap total request time.

### Reliability patterns

- Retry only idempotent operations, with bounded exponential backoff and jitter.
- Use circuit breakers to stop hammering a failing provider.
- Define fallback models or a degraded experience, and test the fallback path.
- Queue long-running work instead of holding an HTTP connection open.
- Enforce per-tenant budgets and rate limits to prevent runaway usage.
- Track cost and latency by route, model, and customer tier.

## SLOs that reflect the product

Choose service-level objectives for availability, latency, and quality. For an interactive assistant, p95 time to useful response may matter more than average latency. For a batch extraction job, cost per document and throughput dominate. Define error budgets and alert on burn rate.

Capacity planning should include provider quotas, concurrency limits, and peak traffic. Load-test with realistic prompt lengths and output distributions, not tiny synthetic requests. The goal is not maximum throughput; it is predictable behavior under the load you actually expect.`,
          objectives: [
            "Compute cost per successful task including retries, retrieval, and tool calls.",
            "Identify and reduce the dominant contributors to latency and spend.",
            "Implement timeouts, bounded retries, circuit breakers, and a tested fallback path.",
            "Define SLOs and capacity assumptions that match the product experience.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument a small AI endpoint for token cost and latency by component. Load-test it with realistic prompts, then apply prompt caching, a smaller model for a subset of requests, and a timeout policy. Report the change in p95 latency and cost per success.",
          project:
            "Build a cost and reliability dashboard for an AI service with per-route token accounting, p50 and p95 latency, fallback rate, and budget alerts. Document one incident scenario and the runbook response.",
          resourceSlugs: [
            "anthropic-prompt-caching",
            "martin-fowler-llmops",
            "full-stack-deep-learning",
            "system-design-primer",
          ],
        },
        {
          slug: "ai-engineer-ai-system-design",
          title: "AI System Design",
          introduction:
            "A senior AI engineer is expected to defend a design, not just assemble a stack. That means clarifying requirements, choosing components with explicit tradeoffs, planning evaluation and failure handling, and estimating cost. This capstone topic ties the roadmap together.",
          explanation: `## Start with requirements and constraints

Write down the user, the task, the quality bar, and the cost ceiling. Distinguish must-have properties from nice-to-haves. A customer support assistant needs correct citations and a safe escalation path; a marketing draft generator needs brand voice and easy human editing. Those differences change retrieval, model choice, and evaluation.

Then map the workflow. Where does data come from? Is retrieval needed, or is the task fully specified by the prompt? Are actions involved? Which steps require determinism? Which require judgment? A clear workflow diagram exposes unnecessary model calls and unsafe autonomy.

## Choose components with reasons

Every component should have an alternative and a rationale. Hosted model versus open model. Vector search in Postgres versus a dedicated engine. Fixed workflow versus agent. Managed observability versus self-hosted. The right answer depends on traffic, team skills, latency, data residency, and budget, not on what is trending.

### A design review checklist

- Quality: evaluation set, metrics, acceptance thresholds, human review.
- Reliability: timeouts, retries, fallbacks, idempotency, degradation mode.
- Security: trust boundaries, tool permissions, sandboxing, data handling.
- Cost: tokens per task, retrieval and reranking costs, expected volume, budget alerts.
- Operations: tracing, dashboards, rollout plan, rollback, ownership.
- Data: ingestion freshness, indexing lag, deletion and retention.

## Present the tradeoffs

A strong design document states what you chose, what you rejected, and what would change your mind. Include a capacity estimate and a failure-mode table. Walk through one normal request and two failure scenarios end to end.

The goal is not a perfect architecture. It is a design that makes risk visible, can be evaluated, and can evolve as models and traffic change. Chip Huyen's AI Engineering and the companion resources are useful references for structuring these decisions.`,
          objectives: [
            "Translate a product requirement into an AI system design with explicit constraints.",
            "Choose models, retrieval, orchestration, and observability components with documented tradeoffs.",
            "Produce evaluation, reliability, security, cost, and operations plans for the design.",
            "Defend the architecture in review and identify what would trigger a redesign.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Write a two-page design for an internal document assistant. Include a request flow, component choices, evaluation plan, failure modes, and a monthly cost estimate with stated assumptions. Present it to a peer and record the three strongest objections.",
          project:
            "Produce a complete AI system design package for a realistic product: requirements, architecture diagram, model and retrieval choices, evaluation plan, threat model, cost model, rollout plan, and a failure-mode table with mitigations.",
          resourceSlugs: [
            "chip-huyen-ai-engineering",
            "aie-book",
            "system-design-primer",
            "openai-cookbook",
          ],
        },
      ],
    },
  ],
};
