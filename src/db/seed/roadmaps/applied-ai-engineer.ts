import type { SeedRoadmap } from "../types";

export const appliedAiEngineerRoadmap: SeedRoadmap = {
  slug: "applied-ai-engineer",
  title: "Applied AI Engineer",
  description:
    "A product-focused path for engineers who integrate foundation models into real applications. You will learn prompting, structured outputs, retrieval, agents, evaluation, guardrails, and cost control, with an emphasis on shipping features that behave predictably under real user traffic.",
  audience:
    "Full-stack and backend engineers who want to add reliable AI features to existing products without training models from scratch.",
  difficulty: "intermediate",
  estimatedDuration: "10–12 weeks at 6–8 hours per week",
  modules: [
    {
      slug: "application-foundations",
      title: "Application Foundations",
      description:
        "Integrate model APIs into application code with clear prompts, validated outputs, and sound backend mechanics.",
      stage: "foundations",
      topics: [
        {
          slug: "applied-ai-engineer-llm-apis",
          title: "Working with LLM APIs",
          introduction:
            "A model API is a remote dependency with unusual failure modes: variable latency, token-based billing, and outputs that are plausible but wrong. Treating it like any other third-party service is the first step toward a reliable feature. This topic covers the integration surface you actually need.",
          explanation: `## The request model

Most providers expose a chat-style endpoint with system, user, and assistant messages. The system message carries durable instructions; user messages carry the task; assistant messages can represent prior turns. Some providers also support tool definitions, structured output modes, prompt caching, and batch endpoints.

Tokens are the unit of context and billing. Input tokens include instructions, conversation history, retrieved documents, and tool schemas. Output tokens are generated until a stop condition or a limit. Count tokens for large or unusual inputs, and reserve part of the context window for the response.

## Parameters that matter

Temperature and top-p shape sampling. Max output tokens caps cost and latency. Stop sequences end generation at a known boundary. Seed parameters may improve reproducibility but do not guarantee identical outputs across providers or hardware.

Choose settings per task. Extraction and classification usually want low temperature and a strict schema. Drafting and ideation may use more randomness. Evaluate the effect instead of assuming a setting is universally better.

### Integration concerns

- Keep API keys server-side and scope them per environment.
- Set connect and read timeouts, then retry only safe failures with backoff.
- Handle rate limits with queues and per-tenant concurrency caps.
- Stream when time to first token affects the experience.
- Log model version, token counts, latency, and request IDs.
- Abstract the provider thinly so you can switch without hiding useful features.

## Streaming and cancellation

Server-sent events are common for streaming text. Parse incrementally, handle partial UTF-8 and partial JSON, and propagate client disconnects so the upstream request is canceled. If you persist the response, store the final assembled text rather than fragments.

## Cost awareness from day one

Track tokens per feature and per customer. A prompt that works can still be unshippable if it sends a large document on every keystroke. Debounce, cache, and summarize before scaling traffic.`,
          objectives: [
            "Integrate a chat completion API with correct message roles and parameters.",
            "Manage tokens, context limits, timeouts, retries, and rate limits.",
            "Stream responses and cancel upstream work when clients disconnect.",
            "Instrument model calls for cost, latency, and debugging.",
          ],
          estimatedMinutes: 90,
          exercise:
            "Build a small chat endpoint with a system prompt, a token counter, a timeout, one bounded retry, and streaming. Log model, token counts, latency, and finish reason, then test with a client that disconnects mid-stream.",
          resourceSlugs: [
            "karpathy-intro-llms",
            "openai-prompt-engineering",
            "anthropic-prompt-engineering",
            "google-prompting-strategies",
          ],
        },
        {
          slug: "applied-ai-engineer-prompt-design",
          title: "Prompt Design for Products",
          introduction:
            "Product prompts are interfaces, not one-off instructions. They must handle varied user input, produce a predictable shape, and remain maintainable as the feature evolves. This topic treats prompt design as a versioned engineering artifact.",
          explanation: `## Structure and instruction hierarchy

Write the task in plain language, then add constraints and an output contract. Put durable behavior in the system prompt and task-specific content in the user message. Use delimiters such as XML tags to separate instructions from user text and retrieved documents.

Be explicit about scope. Say what the model should do when information is missing, when the request is out of scope, or when sources conflict. A prompt that never refuses will invent answers; a prompt that refuses too readily is unhelpful. Test both directions.

## Few-shot examples

Examples teach format and judgment. Choose them to cover common cases and decision boundaries, not just easy cases. Keep examples consistent with the written instructions. If an example contradicts a rule, the model may follow the example.

For classification, include examples near the boundary and label them clearly. For extraction, show null handling. For writing tasks, show tone and length. Avoid dozens of near-duplicate examples; they consume context and add little signal.

### Prompt components

- Role or task statement.
- Context with source identifiers.
- Constraints on content, length, and tone.
- Output format, including refusal and error shapes.
- Examples that clarify a real decision.
- A version identifier for tracing.

## Iterate with evidence

Create a small test set from real inputs, including difficult and adversarial cases. Compare variants on task success, schema validity, refusal correctness, latency, and token usage. Inspect individual failures rather than relying on an average.

## Maintain prompts

Store prompts as files or managed templates under version control. Separate prompt text from code so non-engineers can review it, but keep validation and authorization in code. Record which prompt version produced each response. When a model changes, rerun the suite; prompt behavior is model-dependent.

A good prompt is concise, specific, and testable. Cleverness is not the goal; predictable behavior is.`,
          objectives: [
            "Structure prompts with clear task statements, delimited context, and explicit output contracts.",
            "Choose few-shot examples that teach format and judgment without bloating context.",
            "Define refusal, uncertainty, and missing-information behavior.",
            "Version prompts and evaluate changes against a fixed test set.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Write three versions of a product prompt for the same task: minimal instructions, structured instructions, and structured instructions with examples. Evaluate all three on fifteen real inputs and report accuracy, format validity, refusals, and token usage.",
          project:
            "Build a versioned prompt library for one product feature, with a test set, a comparison report across three variants, and a documented rollback version.",
          resourceSlugs: [
            "anthropic-prompt-engineering",
            "openai-prompt-engineering",
            "prompting-guide",
            "learn-prompting",
          ],
        },
        {
          slug: "applied-ai-engineer-structured-output",
          title: "Structured Output and Validation",
          introduction:
            "A feature that returns prose is hard to test and impossible to type. Structured output turns model responses into application data, but only if you validate what comes back. This topic covers schemas, parsing, repair, and safe failure.",
          explanation: `## Schema design

Begin with the object your UI and database need. Use a schema library such as Zod or Pydantic to define required fields, optional fields, enums, bounds, and nested structures. Keep the schema focused. If a response needs fifty fields, split the task into smaller calls or stages.

Map schema fields to product meaning. A \`summary\` field should have a length and content rule. A \`category\` field should be an enum with a defined fallback. A \`confidence\` field should not be a free-text number without calibration.

## Provider mechanisms

Some providers support strict JSON schema output that constrains decoding. Others support tool calling, where the model returns arguments for a declared function. Both reduce format errors but do not guarantee that values are correct. A valid object can still contain a hallucinated date or a wrong customer ID.

### Validation pipeline

1. Parse the response as JSON.
2. Validate against the schema.
3. Apply semantic checks such as referential integrity and allowed transitions.
4. On failure, call the model once with the validation error.
5. If it still fails, return a typed error or a safe fallback.

Log the raw response and validation error for failed calls. Do not silently drop malformed data or coerce it into something plausible.

## Tool arguments are a security boundary

When structured output triggers an action, validate authorization outside the model. The model can propose \`refund(order_id, amount)\`; your code decides whether the user may refund that order and whether the amount is within policy. Use idempotency keys for side effects so a retry cannot double-charge or double-send.

## Testing

Create fixtures for valid output, missing fields, wrong types, extra fields, contradictory values, and prompt-injection text in inputs. Assert that valid responses pass and invalid ones fail closed. Structured output is only an improvement when the validation is strict and the failure path is intentional.`,
          objectives: [
            "Design a focused JSON schema that matches a real application contract.",
            "Use strict structured-output or tool-calling features without trusting semantics.",
            "Implement validation, bounded repair, and typed failure responses.",
            "Separate proposed tool arguments from authorized side effects.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Build an endpoint that extracts a meeting record with title, date, attendees, and action items. Add schema validation, a semantic check that attendees are known users, one repair attempt, and a typed error response for unrepairable output.",
          project:
            "Ship a structured extraction service with a versioned schema, validation tests for malformed and contradictory inputs, bounded repair, idempotent writes, and a metrics counter for failure reasons.",
          resourceSlugs: [
            "openai-function-calling",
            "openai-cookbook",
            "pydantic-ai",
          ],
        },
        {
          slug: "applied-ai-engineer-backend-integration",
          title: "Backend Integration Patterns",
          introduction:
            "Most AI feature failures are ordinary backend failures: a request timed out, a retry duplicated a write, or a burst of traffic exhausted a quota. The model is only one dependency in the path. This topic covers the application mechanics that keep the feature dependable.",
          explanation: `## Synchronous, asynchronous, and streaming

Use a synchronous call when the user is waiting and the response is fast, such as a short classification. Use a background job when generation takes longer than a request should live, then notify the client through polling, server-sent events, or a webhook. Use streaming when partial output is useful and the client can render it.

Each pattern has different retry semantics. A synchronous request may be retried if it is safe. A background job should be idempotent and resumable. A stream that fails midway needs a way to recover or restart without duplicating visible output.

## Idempotency and exactly-once illusions

Networks fail after the server has processed a request. If the client retries, the operation may execute twice. Use an idempotency key generated by the client and stored with the operation result. For database writes, use a unique constraint or transaction. For external side effects such as email or payment, use the provider's idempotency support.

### Reliability checklist

- Timeouts at every network boundary, including model, database, and tools.
- Bounded retries with exponential backoff and jitter.
- Rate limits and concurrency caps per tenant.
- Queue depth and job age metrics for asynchronous work.
- Dead-letter handling for jobs that exceed retry limits.
- Graceful degradation when the model provider is unavailable.

## Data handling

Minimize what you send to the provider. Redact or tokenize sensitive fields before the request, and restore them after the response if needed. Set retention policies for prompts and outputs. Encrypt data in transit and at rest. If the provider offers regional processing or zero-retention options, verify that your configuration actually uses them.

## Schema evolution

Prompts and model versions are part of your API surface. Version them, keep old versions available during rollout, and record the version on every stored result. When changing a prompt, run the evaluation suite and a canary before full traffic.

These patterns are not AI-specific, but AI features stress them because latency is high, outputs are variable, and costs scale with usage. Sound backend engineering is what makes the model feel reliable.`,
          objectives: [
            "Choose synchronous, asynchronous, or streaming execution for an AI feature.",
            "Make retries and side effects idempotent.",
            "Add timeouts, rate limits, queue monitoring, and graceful degradation.",
            "Minimize sensitive data exposure and version prompts as part of the API surface.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Convert a slow synchronous generation endpoint into a background job with polling. Add an idempotency key, a dead-letter path after three failures, and a progress endpoint. Verify that retrying the same request does not create duplicate results.",
          project:
            "Build a production-shaped AI feature backend with streaming and asynchronous modes, idempotent writes, per-tenant rate limits, structured errors, and a degraded response when the provider fails.",
          resourceSlugs: [
            "system-design-primer",
            "openai-cookbook",
            "twelve-factor-agents",
            "full-stack-deep-learning",
          ],
        },
      ],
    },
    {
      slug: "retrieval-and-context",
      title: "Retrieval and Context",
      description:
        "Ground answers in your own data with embeddings, retrieval pipelines, citations, and deliberate context management.",
      stage: "core",
      topics: [
        {
          slug: "applied-ai-engineer-embeddings-and-vector-search",
          title: "Embeddings and Vector Search",
          introduction:
            "Embeddings turn text into vectors whose distances reflect semantic similarity. They power search, clustering, deduplication, and retrieval-augmented generation. Using them well requires understanding metrics, indexes, and the limits of similarity.",
          explanation: `## What an embedding represents

An embedding model maps an input to a fixed-length vector, such as 384, 768, or 1536 dimensions. Training shapes the space so related inputs land near each other. Different models capture different notions of similarity, and a model trained for retrieval may behave differently from one trained for classification.

Always use the same model and preprocessing for documents and queries. Normalize vectors when using cosine similarity. Store the model identifier and version with every vector; changing the encoder invalidates comparisons and requires reindexing.

## Similarity and indexes

Cosine similarity measures angle, dot product combines angle and magnitude, and Euclidean distance measures straight-line separation. For normalized vectors, cosine and dot product rank identically. Choose a metric, then keep it consistent between indexing and querying.

Exact nearest-neighbor search compares the query to every vector. Approximate nearest-neighbor indexes trade a small amount of recall for speed and memory. HNSW builds a navigable graph with tunable construction and search parameters. IVF partitions vectors into clusters. Quantization reduces memory at the cost of precision.

### Operational choices

- Start with pgvector if you already run Postgres and the corpus is modest.
- Use a dedicated engine when you need filtering, multi-tenancy, or large scale.
- Measure recall at k on real queries before trusting an index.
- Store metadata for filtering and citation.
- Plan for reindexing when the embedding model changes.

## Limits of similarity

Semantic similarity is not task relevance. A query about a specific policy may retrieve documents that discuss the topic generally but omit the exact rule. Hybrid search with lexical matching helps with names, codes, and dates. Rerankers can improve ordering after a broad retrieval pass.

Vector search is a component, not an answer. Evaluate it on the questions your users actually ask, including ambiguous and adversarial ones.`,
          objectives: [
            "Explain embedding similarity metrics and choose one consistently.",
            "Compare exact search, HNSW, IVF, and quantization tradeoffs.",
            "Choose between Postgres-based and dedicated vector search for a workload.",
            "Evaluate retrieval recall and combine dense search with lexical signals.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Embed a small document set with two models, store both indexes, and run ten queries. Compare nearest neighbors, measure recall at 3 against known relevant documents, and identify queries where lexical search would help.",
          project:
            "Build a searchable document index with metadata filters, a versioned embedding model, a recall evaluation, and a comparison between dense-only and hybrid retrieval.",
          resourceSlugs: [
            "pinecone-vector-database",
            "pgvector",
            "qdrant-docs",
            "hnsw-paper",
          ],
        },
        {
          slug: "applied-ai-engineer-rag-pipeline",
          title: "Building a RAG Pipeline",
          introduction:
            "RAG connects a model to knowledge it was not trained on. The pipeline looks straightforward until retrieval returns the wrong passage, chunks split a table, or the model cites a source it did not use. This topic builds a pipeline that is accurate and traceable.",
          explanation: `## Ingestion and chunking

Parse documents into text while preserving structure: headings, tables, lists, and page numbers. Split on semantic boundaries where possible. A chunk of a few hundred tokens with modest overlap is a common starting point, but the right size depends on document structure and query type. Keep parent document and section identifiers on every chunk.

Enrich chunks with context before embedding. Anthropic's contextual retrieval approach prepends a short description of the chunk's place in the document, improving both dense and lexical retrieval. Metadata such as source, date, author, and access level enables filtering and citation.

## Retrieval and ranking

Embed the query, retrieve candidates, optionally apply metadata filters, then rerank. Hybrid retrieval combines dense similarity with BM25 or another lexical method. A cross-encoder reranker scores query-document pairs more carefully than embedding distance and can substantially improve the top few results.

### Generation with evidence

Pass retrieved chunks in delimited blocks with stable IDs. Instruct the model to answer only from the provided evidence, cite chunk IDs, and abstain when evidence is missing. Verify citations in code: every cited ID must exist in the retrieved set, and every factual claim should map to at least one citation where the product requires it.

## Freshness and deletion

Indexing is a data pipeline. Track document versions, update changed documents, and delete removed content from the index. A RAG system that answers from deleted or obsolete documents is a compliance problem, not just a quality problem.

## Failure modes

- Retrieval miss: the right passage was not returned.
- Chunk fragmentation: the answer spans two chunks.
- Distractor: a similar but irrelevant passage dominates.
- Citation drift: the model cites a source that does not support the claim.
- Stale index: content changed after ingestion.

Instrument retrieval and generation separately so you can tell which stage failed. The next topic builds the evaluation that makes those failures measurable.`,
          objectives: [
            "Ingest and chunk documents while preserving structure and metadata.",
            "Implement hybrid retrieval, filtering, and reranking.",
            "Generate answers with verified citations and explicit abstention.",
            "Handle document updates, deletions, and stale index content.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build a RAG pipeline over twenty documents with structure-aware chunking, hybrid retrieval, and citation verification. Create ten questions, including two unanswerable ones, and trace each failure to ingestion, retrieval, or generation.",
          project:
            "Ship a grounded question-answering feature over a document collection with incremental indexing, metadata filters, reranking, citation checks, and an abstention path for missing evidence.",
          resourceSlugs: [
            "langchain-rag-tutorial",
            "anthropic-contextual-retrieval",
            "rag-techniques",
            "azure-rag-overview",
          ],
        },
        {
          slug: "applied-ai-engineer-rag-evaluation",
          title: "Evaluating RAG Systems",
          introduction:
            "A RAG demo can impress with one good answer and fail on the next twenty. Evaluation separates retrieval quality from generation quality and tells you which one to fix. This topic builds a measurement loop for grounded answers.",
          explanation: `## Evaluate retrieval first

Create a query set with known relevant documents. Measure recall at k, mean reciprocal rank, and normalized discounted cumulative gain. If the correct document is not retrieved, generation cannot be grounded. Track retrieval metrics separately for dense, lexical, and hybrid configurations.

Include queries with exact identifiers, paraphrases, multi-hop requirements, and unanswerable questions. Slice results by document type and recency. A system that works for FAQs may fail on contracts or tables.

## Evaluate generation

For each answer, measure correctness against a reference or rubric, faithfulness to the retrieved context, citation validity, and completeness. Faithfulness asks whether claims are supported by the provided evidence. Citation validity asks whether cited IDs exist and actually support the claim.

Ragas provides metrics such as faithfulness, answer relevance, and context precision. These are useful starting points, but validate them on your domain. A metric can be high while the answer is subtly wrong.

### Build the harness

- Store query, expected answer or evidence, retrieved IDs, answer, and citations for every case.
- Run deterministic checks first: citation IDs, required phrases, refusal behavior.
- Use a judge model for nuanced correctness, calibrated against human labels.
- Report per-slice results and failure categories.
- Re-run on every change to chunking, embeddings, retrieval, prompt, or model.

## Diagnose with traces

When a case fails, inspect the retrieved chunks and their scores. If the answer is wrong but the evidence is present, the generation prompt or model is at fault. If the evidence is absent, fix retrieval. If the evidence is split across chunks, adjust chunking or add parent-context expansion.

## Online signals

Track citation clicks, user corrections, thumbs feedback, and escalation rates. Sample production failures into the offline set. A RAG evaluation suite is never finished; it grows with the product and the document collection.`,
          objectives: [
            "Build a labeled query set covering retrieval and generation failure modes.",
            "Measure retrieval recall and ranking metrics separately from answer quality.",
            "Evaluate faithfulness, citation validity, and abstention.",
            "Use failure traces to decide whether to change retrieval, chunking, or prompting.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Create twenty RAG test cases with expected evidence. Compute recall at 3 for two retrieval configurations and faithfulness for the final answers. Categorize every failure as retrieval, chunking, generation, or citation.",
          project:
            "Build a RAG evaluation harness with a versioned test set, deterministic citation checks, a calibrated judge, per-slice reporting, and a regression report that compares two pipeline versions.",
          resourceSlugs: [
            "ragas",
            "deepeval",
            "pinecone-rag-guide",
            "openai-retrieval",
          ],
        },
        {
          slug: "applied-ai-engineer-context-engineering",
          title: "Context Engineering",
          introduction:
            "Every model call has a limited budget of attention. What you put in the context, and in what order, changes the answer more than most parameter tweaks. Context engineering is the practice of assembling that material deliberately.",
          explanation: `## The context assembly problem

A request may combine a system prompt, tool definitions, conversation history, user input, retrieved documents, and intermediate results. Each competes for tokens and attention. More context is not automatically better; irrelevant material can distract the model and increase cost.

Start by deciding what the model must know for this specific step. Retrieve or select only that material. Keep stable prefixes, such as system instructions and tool schemas, in a consistent order so provider prompt caching can reuse them.

## Ordering and compression

Put critical instructions near the beginning and the current task near the end. Long contexts exhibit uneven recall, with information in the middle sometimes overlooked. If a document is long, extract the relevant section rather than sending the whole file.

Summarize conversation history once it exceeds a threshold. Preserve decisions, constraints, identifiers, and open questions. Discard exploratory chatter. For agents, keep a structured state object and render only the fields needed for the next step.

### Techniques

- Selection: filter by metadata, recency, and relevance before including.
- Compression: summarize completed work and long documents.
- Isolation: use a subagent or separate call for a narrow task.
- Caching: keep stable prefixes cacheable and measure cache hit rate.
- External memory: store facts in a database and retrieve by key.

## Caching and cost

Prompt caching can reduce latency and cost for repeated prefixes, but it requires stable content and provider support. Do not put a timestamp or random ID at the top of a cached prompt. Measure actual cache reads rather than assuming they occur.

## Evaluate context changes

Test the same task with full context, retrieved context, and compressed context. Measure task success, token usage, latency, and regressions on long conversations. A context strategy that saves tokens but loses a critical constraint is a bad trade.

Context engineering is iterative and product-specific. The right answer depends on the task, the model, and the failure modes you observe.`,
          objectives: [
            "Assemble context deliberately from instructions, history, retrieval, and tool results.",
            "Apply selection, compression, isolation, caching, and external memory.",
            "Order context to preserve critical instructions and enable prompt caching.",
            "Measure the effect of context changes on quality, tokens, and latency.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take a multi-turn assistant and compare three context strategies: full history, rolling summary, and structured state. Measure answer quality on ten conversations plus total tokens, and identify any constraint lost by summarization.",
          project:
            "Build a context assembler that budgets tokens across instructions, history, retrieval, and tools, compacts at a threshold, and emits a trace showing what was included and excluded.",
          resourceSlugs: [
            "anthropic-context-engineering",
            "lost-in-the-middle",
            "anthropic-prompt-caching",
            "simon-context-engineering",
          ],
        },
      ],
    },
    {
      slug: "agents-and-workflows",
      title: "Agents and Workflows",
      description:
        "Add tools, bounded autonomy, and standard integrations without turning a product feature into an unpredictable loop.",
      stage: "intermediate",
      topics: [
        {
          slug: "applied-ai-engineer-tool-calling",
          title: "Tool Calling",
          introduction:
            "Tool calling lets a model request an action instead of only producing text. It is the foundation of agents, but it is also where reliability and security get harder. This topic focuses on tool interfaces that are safe, predictable, and easy for a model to use.",
          explanation: `## Defining a tool

A tool definition includes a name, a description, and a JSON schema for arguments. The description should state when to use the tool and when not to. Argument names should be unambiguous. Return a structured result with a clear success or error shape.

Fewer, focused tools usually outperform a large catalog. If two tools overlap, the model will choose inconsistently. Group related operations behind one tool with an explicit action parameter only when the operations share validation and permissions.

## Execution is your responsibility

The model proposes arguments; your code validates and executes. Check types, bounds, and authorization. Never pass model-generated strings into a shell, SQL query, or file path without strict validation. Use parameterized queries, allowlists, and sandboxing.

### Error design

- Return a machine-readable error code and a short human-readable message.
- Distinguish retryable failures from permanent ones.
- Include enough context for the model to correct its arguments.
- Do not expose secrets, stack traces, or internal identifiers.

## Idempotency and side effects

Read tools are safe to retry. Write tools need idempotency keys or deduplication. If a tool sends an email, charges a card, or deletes a record, require explicit confirmation or a policy check outside the model. Record the tool call and its result for audit.

## Testing tools

Test each tool directly with valid, invalid, and adversarial arguments. Then test the model's selection behavior with a set of prompts that should and should not trigger the tool. Measure selection accuracy, argument validity, and unnecessary calls. A tool that works in isolation can still be chosen at the wrong time.

Tool calling is an interface contract between probabilistic and deterministic systems. Clarity, validation, and least privilege matter more than the number of tools.`,
          objectives: [
            "Write clear tool schemas with unambiguous names, descriptions, and argument types.",
            "Validate and authorize tool arguments before execution.",
            "Return structured errors that help the model recover without leaking internals.",
            "Test tool selection and idempotency for side-effecting operations.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Implement three tools for a support assistant: look up an order, issue a refund, and escalate to a human. Add schema validation, authorization checks, idempotency for refunds, and tests for invalid order IDs and duplicate refund attempts.",
          project:
            "Build a tool layer for a product workflow with typed schemas, per-tool permissions, idempotent writes, structured errors, an audit log, and a test suite for selection and argument validation.",
          resourceSlugs: [
            "openai-function-calling",
            "writing-tools-for-agents",
            "anthropic-building-effective-agents",
          ],
        },
        {
          slug: "applied-ai-engineer-agent-workflows",
          title: "Agent Workflows",
          introduction:
            "Most production agent systems are workflows with a few bounded model decisions, not autonomous loops. Choosing the right level of autonomy is the central design question. This topic maps patterns to product needs and adds the controls that keep them predictable.",
          explanation: `## Workflow first

A workflow encodes known steps: classify the request, retrieve evidence, draft a response, validate, and route. The model supplies judgment inside a step, while code controls the path. This is easier to test, debug, and secure than an open-ended agent.

Use an agent loop when the sequence cannot be known in advance, such as investigating an incident across multiple tools. Even then, bound the loop with step limits, time limits, token budgets, and a defined stopping condition.

### Common patterns

- Prompt chaining: sequential steps with checks between them.
- Routing: classify the input and send it to a specialized prompt or model.
- Parallelization: run independent subtasks and aggregate results.
- Orchestrator-worker: a planner delegates narrow tasks to workers.
- Evaluator-optimizer: one call generates, another critiques against criteria.

## State and durability

Long-running workflows need durable state. Store the current step, inputs, outputs, and errors so a failure can resume rather than restart. A graph-based orchestration tool such as LangGraph makes state transitions explicit and supports checkpoints, but the same discipline applies in custom code.

### Controls

- Human approval before irreversible actions.
- Maximum retries per step and a dead-letter path.
- Timeouts per tool and for the overall workflow.
- Idempotency for every side effect.
- Clear ownership of prompts and routing rules.
- Traces that show each decision and its inputs.

## Evaluate the workflow, not just the model

Measure end-to-end task success, cost per success, latency, and escalation rate. Test failure injection: a tool times out, returns an error, or returns plausible but wrong data. The workflow should degrade gracefully, not loop or silently produce a confident wrong answer.

Autonomy is a spectrum. Start with the least autonomy that solves the problem, then expand only where evidence shows the workflow is too rigid.`,
          objectives: [
            "Choose between a fixed workflow, a routed pipeline, and a bounded agent.",
            "Implement state, checkpoints, retries, and human approval for long-running work.",
            "Apply step, time, token, and cost limits to agent loops.",
            "Evaluate end-to-end task success and failure behavior under injected faults.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build a support triage workflow with classification, retrieval, drafting, and escalation. Add a five-step cap, a timeout, and a human approval gate. Inject a failing retrieval tool and verify that the workflow escalates instead of looping.",
          project:
            "Implement a durable agent workflow with explicit states, checkpoint and resume, bounded retries, approval for side effects, and an evaluation report covering success, cost, latency, and injected failures.",
          resourceSlugs: [
            "anthropic-building-effective-agents",
            "langgraph",
            "chip-huyen-agents",
          ],
        },
        {
          slug: "applied-ai-engineer-mcp-integration",
          title: "Model Context Protocol Integration",
          introduction:
            "The Model Context Protocol standardizes how applications expose tools, resources, and prompts to models. Instead of building a bespoke integration for every client and data source, you implement a server once and connect it to compatible hosts. This topic covers the practical integration path.",
          explanation: `## The architecture

MCP uses a client-server model. A host application, such as an IDE or chat client, runs one or more clients. Each client connects to a server over a transport such as standard input/output or streamable HTTP. The server exposes capabilities through three primitives: tools for actions, resources for readable context, and prompts for reusable templates.

The protocol is JSON-RPC based. Clients discover capabilities, list tools or resources, and invoke them with structured arguments. The specification defines lifecycle, capability negotiation, and error shapes, which is why an existing SDK is preferable to a hand-rolled implementation.

## Building a server

Choose the TypeScript or Python SDK and define a small, coherent capability set. Tool descriptions should be specific, and schemas should validate arguments. Resources should have stable URIs and useful MIME types. Return errors in the protocol's expected shape rather than crashing the process.

### Security considerations

- Treat the server as a security boundary. Authenticate clients where the transport requires it.
- Apply least privilege to files, databases, and APIs the server can access.
- Validate paths and identifiers to prevent traversal or injection.
- Do not expose secrets in tool results or resource contents.
- Log invocations for audit, with sensitive fields redacted.

MCP servers often run with the user's local permissions, so a permissive filesystem server can read more than intended. Scope roots and allowlists deliberately.

## Integrating with a host

Configure the host with the server command or URL, verify capability discovery, and test each tool with valid and invalid inputs. Confirm how the host handles approval for tool calls and whether it displays results faithfully. A tool that works in a test client may behave differently under a host's confirmation policy.

## When MCP is a good fit

MCP shines when multiple clients should share the same integration, or when you want a standard boundary between an agent and enterprise systems. For a single application with one model provider, a direct tool implementation may be simpler. Evaluate the operational cost of running and securing another service.

Start with a read-only server, measure usage, then add write capabilities with approval and audit. The protocol standardizes the interface, not the safety policy.`,
          objectives: [
            "Explain MCP's client-server architecture, transports, and core primitives.",
            "Implement a small MCP server with validated tools and resources.",
            "Apply authentication, least privilege, and path validation to an MCP integration.",
            "Connect a server to a host and test discovery, invocation, and error handling.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build a read-only MCP server that exposes a document search tool and a resource for reading a document by ID. Connect it to an MCP-compatible host, verify discovery, and test invalid IDs and path traversal attempts.",
          project:
            "Create an MCP server for an internal data source with two read tools, one write tool behind approval, scoped filesystem access, audit logging, and an integration test against an MCP client.",
          resourceSlugs: [
            "model-context-protocol-docs",
            "mcp-servers",
            "mcp-typescript-sdk",
            "hugging-face-mcp-course",
          ],
        },
      ],
    },
    {
      slug: "shipping-ai-features",
      title: "Shipping AI Features",
      description:
        "Evaluate, observe, secure, and cost-control the feature after it reaches users.",
      stage: "production",
      topics: [
        {
          slug: "applied-ai-engineer-llm-evaluation",
          title: "LLM Evaluation in Practice",
          introduction:
            "You cannot ship what you cannot measure. LLM features need a test suite that covers quality, format, safety, and cost, and it must run on every change. This topic builds a practical evaluation loop for product teams.",
          explanation: `## Start with product requirements

Write down what a good response must do. It may need to answer the question, cite a source, stay within a length limit, follow brand tone, and refuse unsafe requests. Turn each requirement into a check. Some checks are deterministic; others need a rubric or judge.

A small golden set of real inputs is more useful than a large synthetic set. Include common cases, edge cases, known failures, and adversarial inputs. Keep expected properties rather than exact strings, because correct outputs vary.

## Deterministic checks first

Schema validation, citation resolution, required fields, banned phrases, length bounds, and refusal behavior are cheap and reliable. Run them on every commit. They catch regressions that a judge might smooth over.

## Model-based grading

For correctness and style, use a judge model with a clear rubric and structured output. Calibrate it against human labels on a sample. Watch for position bias, verbosity bias, and self-preference. Randomize order in pairwise comparisons and include evidence requirements in the rubric.

### A CI-ready suite

- A versioned dataset with expected properties.
- A runner that records model, prompt, parameters, and retrieved context.
- Deterministic assertions plus judged scores.
- Thresholds for release, with per-slice reporting.
- A stored report for every run.

## Online evaluation

Offline sets drift away from production. Sample real traffic, collect user feedback, and track task completion and escalation. Add failures to the offline set. Use production traces to understand why a score changed, not just that it did.

## Evaluate cost and latency too

A quality improvement that doubles latency or cost may not be shippable. Include token usage, p95 latency, and cost per successful task in the report. Evaluation is a product decision aid, not a leaderboard.

Keep the suite fast enough to run often. A slow evaluation that nobody runs is worse than a small one that gates every release.`,
          objectives: [
            "Translate product quality requirements into deterministic and judged checks.",
            "Build a versioned golden set with edge cases and adversarial inputs.",
            "Calibrate an LLM judge and recognize common grading biases.",
            "Gate releases on quality, latency, and cost metrics with per-slice reporting.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build an evaluation suite for a support reply generator with schema checks, citation checks, a refusal test, and a rubric-based judge. Label fifteen examples manually, compare the judge, and set release thresholds.",
          project:
            "Create a CI evaluation pipeline for an AI feature with a versioned dataset, deterministic checks, a calibrated judge, per-slice metrics, and a regression gate that fails on a deliberately degraded prompt.",
          resourceSlugs: [
            "deepeval",
            "openai-evals",
            "llm-as-judge-paper",
            "langsmith-evaluation",
          ],
        },
        {
          slug: "applied-ai-engineer-observability",
          title: "Observability for AI Features",
          introduction:
            "AI failures rarely look like a clean error. The service returns 200, the text is fluent, and the answer is wrong. Observability must capture the prompt, context, and evidence behind each response so the team can reconstruct what happened.",
          explanation: `## Traces, not just logs

Model a request as a trace with spans for retrieval, reranking, generation, validation, and tools. Each span carries attributes: model, prompt version, token counts, latency, document IDs, tool name, and status. A trace shows the order and timing of operations, which is essential for diagnosing slow or wrong responses.

OpenTelemetry's GenAI semantic conventions provide a common vocabulary for model spans. Use them where they fit, and add application-specific attributes for your retrieval and validation stages.

### What to log

- Prompt template ID and version.
- Rendered input, with PII redacted or hashed.
- Model name and version, parameters, and finish reason.
- Input, cached, and output token counts.
- Retrieved document IDs and scores.
- Tool calls, arguments, results, and errors.
- Validation outcome and final response status.

## Privacy and retention

Prompts and outputs can contain personal or confidential data. Redact at the boundary, restrict trace access, and set retention shorter than your general application logs. Store full content only where necessary for debugging, and prefer hashed identifiers for routine analytics.

## Dashboards and alerts

Track error rate, schema failure rate, p95 latency, fallback rate, cost per successful task, and user feedback. Break metrics down by prompt version, model, route, and customer tier. Alert on symptoms users feel, with a runbook that names the owner and rollback path.

## Close the loop

Link traces to evaluation cases. When a user reports a bad answer, the trace should show whether retrieval missed, the model ignored evidence, or validation accepted a bad response. Add that case to the golden set.

Observability is also a product research tool. Aggregate failure categories reveal which prompt or retrieval change to make next. Without that feedback loop, the team is guessing.`,
          objectives: [
            "Model an AI request as a trace with retrieval, generation, validation, and tool spans.",
            "Capture prompt versions, token counts, evidence, and outcomes with PII controls.",
            "Build dashboards and alerts around user-visible failures and cost.",
            "Turn production failures into versioned evaluation cases.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument an AI endpoint with spans and prompt-version tags. Create a dashboard for schema failures, p95 latency, and cost per request. Reproduce a bad answer from its trace and identify the failing stage.",
          project:
            "Add end-to-end tracing and feedback capture to an AI feature, including redaction, retention policy, three alerts, and a weekly review process that promotes failures into the evaluation set.",
          resourceSlugs: [
            "langfuse-docs",
            "opentelemetry-genai",
            "martin-fowler-llmops",
          ],
        },
        {
          slug: "applied-ai-engineer-guardrails-and-security",
          title: "Guardrails and Security",
          introduction:
            "AI features accept untrusted text and can take actions, which makes them a new security surface. Guardrails are the layered controls that limit what the model can be persuaded to do and what damage a mistake can cause. This topic builds defenses that do not depend on the model behaving perfectly.",
          explanation: `## Threat model the feature

List assets: user data, internal documents, credentials, tools, and money. List entry points: user input, retrieved documents, web content, tool results, and memory. Trace what the model can influence and what code trusts its output. That map reveals where injection or data leakage could cause harm.

Indirect prompt injection is the key risk for RAG and agents. A malicious document can instruct the model to ignore its rules, call a tool, or reveal context. OWASP's LLM Top 10 frames this alongside excessive agency, insecure output handling, and sensitive information disclosure.

### Layered defenses

- Input handling: label untrusted content, strip active markup where possible, and limit length.
- Prompt design: define scope and refusal behavior, but do not treat instructions as a security boundary.
- Tool permissions: least privilege, per-tool authorization, and confirmation for irreversible actions.
- Output handling: validate schemas, encode before rendering, and block unsafe URLs or code execution.
- Isolation: sandbox code and browser tools with network and resource limits.
- Monitoring: detect unusual tool sequences, secret access, and repeated injection attempts.
- Human review: require approval for high-impact actions.

## Guardrail categories

Content filters, PII detectors, allowlists, schema validators, and policy engines each catch different failures. Chain them: deterministic checks first, then model-based classifiers where needed. Measure false positives as well as false negatives, because an overzealous guardrail damages the product.

## Test adversarially

Build a suite of direct and indirect injection attempts, jailbreaks, data exfiltration requests, and malformed tool arguments. Run it on every prompt, model, or tool change. A refusal on one phrasing is not evidence of robustness.

Assume an attack will occasionally succeed. Design so the blast radius is small: scoped credentials, read-only defaults, audit logs, and a clear incident response path. Security is an architecture property, not a filter at the end.`,
          objectives: [
            "Map assets, entry points, and trust boundaries for an AI feature.",
            "Explain direct and indirect prompt injection and excessive agency risks.",
            "Apply layered controls across input, tools, output, isolation, and monitoring.",
            "Build an adversarial test suite and measure guardrail false positives.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Plant an injection in a retrieved document and observe whether a RAG assistant follows it. Harden the feature with scoped tool permissions, output validation, and a confirmation gate, then measure attack success and false-positive refusals.",
          project:
            "Produce a security review for an AI feature with a threat model, control inventory, adversarial test suite, residual risk statement, and an incident runbook for suspected prompt injection.",
          resourceSlugs: [
            "owasp-llm-top-10",
            "genai-owasp-prompt-injection",
            "simon-prompt-injection",
            "nist-ai-risk-management-framework",
          ],
        },
        {
          slug: "applied-ai-engineer-cost-and-reliability",
          title: "Cost and Reliability",
          introduction:
            "AI features have usage-based costs and long-tailed latency, so a successful demo can become an expensive, flaky product. Reliability engineering for AI means making cost and failure behavior visible, bounded, and predictable. This topic covers the levers that matter.",
          explanation: `## Understand the cost model

Cost is driven by input tokens, output tokens, retries, fan-out to multiple models, retrieval, reranking, and tool calls. Calculate cost per successful task, not per API call. A cheap model that fails and retries three times may cost more than a stronger model that succeeds once.

Track spend by feature, customer, and route. Set budgets and alerts. For consumer products, consider per-user quotas; for enterprise products, meter usage and include it in pricing. A feature without unit economics is a liability.

## Reduce cost with leverage

- Shorten prompts and remove redundant instructions.
- Retrieve fewer, better chunks instead of stuffing context.
- Cache stable prefixes and reusable results.
- Route simple requests to smaller models.
- Batch non-interactive work.
- Cap output length and stop generation at a defined boundary.

Measure quality after each optimization. A cost reduction that breaks a critical slice is not a win.

## Reliability patterns

Use timeouts at every boundary, bounded retries with jitter, and circuit breakers for failing providers. Define a fallback: a smaller model, a cached answer, a template, or a clear error with a retry path. Test the fallback deliberately. If the fallback has never run in staging, it will fail in production.

### SLOs and capacity

Set objectives for availability, p95 latency, and quality. Monitor error budget burn. Capacity planning must include provider quotas, concurrency limits, and peak prompt sizes. Load-test with realistic inputs, not tiny synthetic prompts.

## Graceful degradation

Decide what users see when generation is unavailable. A search feature can return retrieved results without a summary. An assistant can queue the request. A classification feature can fall back to a rule. The worst outcome is a spinner followed by a generic error after a long timeout.

## Operate the economics

Review cost and reliability monthly with product and finance. Model upgrades, prompt changes, and traffic shifts all move the numbers. Keep a decision log so the team knows why a route uses a particular model or cache policy.`,
          objectives: [
            "Compute cost per successful task including retries, retrieval, and tools.",
            "Apply prompt, retrieval, caching, routing, and batching optimizations with quality checks.",
            "Implement timeouts, circuit breakers, fallbacks, and capacity limits.",
            "Define SLOs and graceful degradation for provider outages.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument an AI endpoint for cost and latency, then apply three optimizations: prompt shortening, prefix caching, and routing a subset of requests to a smaller model. Measure quality, p95 latency, and cost per success before and after.",
          project:
            "Build a cost and reliability plan for an AI feature: unit economics, budget alerts, fallback behavior, load-test results, SLOs, and a monthly review template.",
          resourceSlugs: [
            "anthropic-prompt-caching",
            "martin-fowler-llmops",
            "system-design-primer",
          ],
        },
      ],
    },
  ],
};
