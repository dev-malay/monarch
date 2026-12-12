import type { SeedRoadmap } from "../types";

export const aiAgentEngineerRoadmap: SeedRoadmap = {
  slug: "ai-agent-engineer",
  title: "AI Agent Engineer",
  description:
    "A structured path from calling a model API to shipping a tool-using agent that can be evaluated, secured, and operated. You will build agent loops, design tool contracts, integrate MCP servers, isolate risky actions, and add the telemetry and guardrails that production requires.",
  audience:
    "Software engineers and technical builders who can write production Python or TypeScript and want to move from LLM demos to dependable agent systems.",
  difficulty: "intermediate",
  estimatedDuration: "12–16 weeks at 6–8 hours per week",
  modules: [
    {
      slug: "agent-foundations",
      title: "Foundations of Agentic Systems",
      description:
        "Understand the model API, the tool boundary, the reason-act-observe loop, and the context window before adding frameworks or autonomy.",
      stage: "foundations",
      topics: [
        {
          slug: "agent-engineer-llm-api-model",
          title: "The LLM API as an Agent Substrate",
          introduction:
            "Every agent is built on a deceptively simple request: send messages, receive a message. Understanding what the API does and does not preserve explains most of the reliability problems that appear later.",
          explanation:
            "## A stateless request in a stateful system\n\nAn LLM API call is a function: you send a sequence of messages and receive one new message. The model does not remember the previous call, so every agent turn must resend the conversation you want it to see. The messages array normally distinguishes system instructions, user input, assistant output, and tool results; tool results carry an identifier that ties them to the call that produced them. Streaming changes delivery, not semantics: you assemble the same final message from delta events.\n\n### What the response carries\n\nBeyond the text, inspect finish_reason, usage, and any tool calls. finish_reason tells you whether generation stopped naturally, hit the max token limit, or paused for a tool call. Token usage drives cost and context budgeting. A provider may return several tool calls in one turn; your runtime must execute all of them before the next model call or explicitly reject the remainder.\n\n## Controls that change behavior\n\nTemperature and top_p alter sampling and should be fixed for evaluation. max_output_tokens caps runaway generations. Structured output, JSON schema, or tool schemas constrain shape, but not truth: validate every object before using it. Tool choice can force, allow, or forbid calls, which matters for routing and for recovery when a model insists on the wrong tool.\n\n### Treat the SDK as an adapter\n\nWrap the provider SDK behind a small interface that normalizes message formats, retries, timeouts, and error codes. Log the request ID, model version, token counts, and latency with each call. Never put secrets in prompts or traces. Keep prompts in version control, and record which version produced every evaluation result so comparisons remain meaningful.\n\n## Failure modes to design for\n\nRate limits, context overflow, malformed JSON, truncated output, and provider outages are normal. Use bounded retries with jitter, fail fast on authentication errors, and return a typed error to the agent loop. The loop, not the SDK, should decide whether a failure is recoverable.",
          objectives: [
            "Explain how a stateless chat API represents multi-turn state.",
            "Read finish reasons, tool calls, and token usage from a response.",
            "Configure sampling, output limits, and structured output deliberately.",
            "Build a thin provider adapter with typed errors and bounded retries.",
          ],
          estimatedMinutes: 90,
          exercise:
            "Build a command-line chat client that preserves message history, streams responses, prints token usage and finish_reason, and rejects malformed JSON from a structured-output request.",
          project:
            "Create a model gateway module with one provider adapter, typed request and response objects, bounded retries, request logging, and schema validation for structured outputs. Add tests that simulate rate limits, timeouts, and truncated responses.",
          resourceSlugs: [
            "karpathy-intro-llms",
            "openai-prompt-engineering",
            "chip-huyen-ai-engineering",
            "openai-function-calling",
          ],
        },
        {
          slug: "agent-engineer-tool-contracts",
          title: "Designing Tool Contracts",
          introduction:
            "A tool is not a function you hope the model calls correctly; it is a contract with a name, a purpose, a schema, and an error model. Most failures blamed on model reasoning turn out to be ambiguous tool descriptions or permissive argument handling.",
          explanation:
            "## The model sees a description, not your code\n\nA tool definition has three practical parts: a stable name, a description written for a capable stranger, and a JSON Schema for arguments. The description should state when to use the tool, when not to use it, what each argument means, and whether the operation reads or writes state. Vague descriptions such as handle data invite the model to guess. Enums, formats, numeric ranges, and required fields belong in the schema, not in prose the model may ignore.\n\n### Keep the surface small\n\nTwo focused tools usually beat ten overlapping ones. Namespace related operations, for example issue_search and issue_create, and make their boundaries obvious. Collapse tools that differ only by a flag unless the flag changes permissions. Every additional tool consumes context and creates another way to choose wrong.\n\n## Validate before execution\n\nRun schema validation first, then semantic validation: does this repository exist, is the amount within the account limit, is the date in the future? Reject unknown properties instead of silently dropping them. Coerce only where the conversion is unambiguous. For destructive operations, require an explicit confirmation path and use idempotency keys so a retry cannot duplicate the effect.\n\n### Errors are observations\n\nReturn a structured envelope with a stable code, a human-readable message, a retryable flag, and safe details. Never return a stack trace, a secret, or an internal URL. Tell the model how to correct the call: for example, that a date must use ISO format or that a project identifier was not found. The agent can often recover from a well-shaped error and almost never recovers from an opaque one.\n\n## Test the contract\n\nUnit-test argument validation with malformed and adversarial inputs. Use recorded model responses to test dispatch without spending tokens. Maintain a small tool-selection evaluation set with realistic requests and check whether the model picks the intended tool, avoids forbidden tools, and fills required fields. Tool design is API design plus evaluation, not prompt decoration.",
          objectives: [
            "Write tool descriptions that define purpose, arguments, and side effects.",
            "Use JSON Schema constraints to reduce invalid model output.",
            "Return structured, actionable errors instead of raw exceptions.",
            "Test tool selection and argument handling with a small evaluation set.",
          ],
          estimatedMinutes: 100,
          exercise:
            "Define three tools for a support system: look up an order, issue a refund, and escalate to a human. Write schemas, descriptions, and an error envelope, then test each tool against at least five malformed or ambiguous inputs.",
          project:
            "Build a tool registry that validates arguments, enforces permission metadata, records an audit event, and exposes a mock transport for tests. Include a tool-selection eval with ten requests and assert that write tools are never called without approval.",
          prerequisites: ["agent-engineer-llm-api-model"],
          resourceSlugs: [
            "writing-tools-for-agents",
            "openai-function-calling",
            "toolformer-paper",
          ],
        },
        {
          slug: "agent-engineer-agent-loop",
          title: "The Reason-Act-Observe Loop",
          introduction:
            "The agent loop is the smallest unit of autonomy: the model proposes an action, your runtime executes it, and the observation returns to the model. Everything else, including frameworks, memory, and sandboxes, exists to support this cycle.",
          explanation:
            "## From one call to a control loop\n\nThe ReAct pattern interleaves reasoning and acting. In practice, the model emits either a final answer or one or more tool calls. Your runtime executes each call, appends a tool result message with the matching identifier, and invokes the model again. The loop ends when the model produces a final answer or a budget or policy stops it. Keep the executor deterministic: the same tool call and arguments should produce the same observation, or the loop becomes impossible to debug.\n\n### The transcript is the state\n\nMaintain an append-only event log containing user messages, model messages, tool calls, tool results, approvals, and errors. This log is the source of truth for replay and evaluation. Serialize timestamps and identifiers consistently, and truncate old observations only with a recorded policy. If you summarize history, keep references to the original events so a reviewer can reconstruct what happened.\n\n## Stopping conditions are part of the design\n\nAn agent without a stop condition is an unbounded process. Set a maximum number of steps, a token budget, a wall-clock limit, and a cost ceiling. Detect repeated actions by hashing the tool name and canonical arguments; a second identical call with no new observation usually means the agent is stuck. Stop when the model asks for approval, when an error threshold is crossed, or when no progress has been made across several turns. A good default is to stop and report rather than improvise.\n\n### Common failure modes\n\nModels hallucinate tools that do not exist, omit required arguments, choose a read tool when a write is needed, or declare success before checking the result. They also loop, call tools in parallel when the second depends on the first, and overflow the context with large observations. Feed back a precise error, narrow the available tools, require a verification step, or ask the user a clarifying question. Each recovery should be visible in the trace.\n\n## Instrument the loop\n\nRecord step number, latency, token usage, selected tool, validation result, and stop reason. These fields make failures reproducible and give you the raw material for trajectory evaluations. The loop is small enough to implement without a framework; doing so once is the fastest way to understand what a framework adds.",
          objectives: [
            "Implement a reason-act-observe loop with tool dispatch and observation feedback.",
            "Define step, time, token, and cost budgets that bound autonomy.",
            "Detect repeated actions, premature completion, and context overflow.",
            "Record a replayable trace of every step and stop reason.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Implement a loop with a calculator and a document search tool, a maximum of eight steps, duplicate-action detection, and a trace that prints every model message, tool call, and observation.",
          project:
            "Build a research agent that answers questions with cited sources. It should search, open documents, take structured notes, verify at least two sources, and stop with a report or an explicit statement that evidence is insufficient. Add a token budget and a replay command.",
          prerequisites: ["agent-engineer-tool-contracts"],
          resourceSlugs: [
            "react-paper",
            "how-to-build-an-agent",
            "anthropic-building-effective-agents",
            "lilian-weng-agents",
          ],
        },
        {
          slug: "agent-engineer-context-assembly",
          title: "Context Assembly and Compaction",
          introduction:
            "Context is the working memory of an agent, and it is finite, expensive, and sensitive to order. Context assembly is the discipline of deciding what the model sees on every turn and what it must not see.",
          explanation:
            "## Context is a budget, not a bucket\n\nInventory everything that competes for the window: system instructions, tool schemas, policies, retrieved documents, conversation history, scratchpad notes, and the output reserve. Count tokens for each section and assign explicit budgets. A common failure is spending most of the window on verbose tool definitions and old observations, then truncating the instructions that define safe behavior. Reserve enough space for the model to answer, especially when structured output is required.\n\n### Position affects attention\n\nModels do not use long contexts uniformly. Information placed in the middle of a very long prompt is often recalled less reliably than information at the beginning or end. Put non-negotiable instructions at the start, restate the immediate task near the end, and keep retrieved evidence close to the question it supports. Remove documents that are merely related; irrelevant context competes for attention and can introduce contradictions.\n\n## Compaction strategies\n\nSummarize completed subtasks into structured state rather than free-form prose: goals, decisions, open questions, artifacts, and source references. Retrieve older details on demand instead of keeping every document resident. Truncate tool outputs at the boundary, preserving counts and identifiers, and tell the model that truncation occurred. When summarizing, preserve constraints, negative results, and user corrections; these are exactly the details that summaries tend to drop.\n\n### Caching rewards stability\n\nPrompt caching can reduce cost and latency when a large prefix is reused. Build a stable prefix of system instructions and tool definitions, put volatile content after it, and avoid timestamps or random identifiers in the cached region. Version the prompt so a cache hit never mixes incompatible instructions.\n\n## Evaluate context changes\n\nTreat context assembly as an experiment. Measure task success, token cost, and latency before and after a change. Test with the longest realistic inputs, not only clean examples. A smaller, better-ordered context frequently outperforms a larger one, and the difference is visible only when you measure it.",
          objectives: [
            "Build a token budget for instructions, tools, history, retrieval, and output.",
            "Apply ordering and compaction strategies that preserve critical constraints.",
            "Design a stable prompt prefix that benefits from prompt caching.",
            "Measure the effect of context changes on quality, latency, and cost.",
          ],
          estimatedMinutes: 110,
          exercise:
            "Instrument an existing agent to report token usage by context section. Then cut the prompt by at least thirty percent using summarization and retrieval while preserving task success on a five-case evaluation.",
          prerequisites: ["agent-engineer-agent-loop"],
          resourceSlugs: [
            "anthropic-context-engineering",
            "lost-in-the-middle",
            "anthropic-prompt-caching",
            "langchain-context-engineering",
          ],
        },
      ],
    },
    {
      slug: "agent-core",
      title: "Orchestration, Frameworks, and Integration",
      description:
        "Move from a single loop to composed workflows, typed runtimes, external tool servers, and state that survives more than one conversation.",
      stage: "core",
      topics: [
        {
          slug: "agent-engineer-orchestration",
          title: "Workflow or Agent: Choosing Orchestration",
          introduction:
            "Not every problem needs an agent. The most reliable systems use the least autonomy that solves the task, and they reserve model-directed loops for cases where the path cannot be known in advance.",
          explanation:
            "## Workflows and agents are different tools\n\nA workflow is a code-defined sequence of model calls and deterministic operations. An agent is a model-directed loop that chooses its own next action. Workflows are easier to test, cheaper to run, and simpler to secure; agents handle open-ended tasks and unforeseen intermediate states. Choose a workflow when the steps are known, an agent when the path must be discovered, and a hybrid when a deterministic pipeline needs one flexible stage.\n\n### Five composable patterns\n\nPrompt chaining decomposes a task into ordered calls, with a programmatic check between stages. Routing classifies an input and sends it to a specialized prompt or model. Parallelization runs independent subtasks concurrently or votes across several attempts. An orchestrator-workers pattern lets a lead model decompose a task and delegate to workers. An evaluator-optimizer pattern generates a candidate and has a separate call critique and revise it. These patterns compose; most production systems use two or three rather than a fully open loop.\n\n## Cost and latency are design constraints\n\nEvery additional model call adds latency, tokens, and failure surface. Fan-out multiplies cost, so bound concurrency and set per-branch budgets. Use a smaller model for routing and extraction, a stronger model for hard reasoning, and cache results that do not depend on the newest input. Measure end-to-end latency, not only individual calls. A workflow that takes four sequential model calls may be unacceptable even if each call is fast.\n\n### When not to use an agent\n\nIf a single well-prompted call works, use it. If the task is deterministic, write code. If the model only needs to extract fields, use structured output. If the risk of an unintended action is high and the path is predictable, prefer an approval-gated workflow. Document the reason for autonomy so future maintainers can challenge it.\n\n## Design the control plane\n\nDefine state transitions, budgets, fallbacks, and human approval points before choosing a framework. Keep business rules in ordinary code and let the model make only the judgments it is good at. Log which branch ran and why. The orchestration decision should be visible in the architecture, not buried in a prompt.",
          objectives: [
            "Compare workflow and agent architectures using cost, reliability, and task openness.",
            "Apply chaining, routing, parallelization, orchestration, and evaluator patterns.",
            "Set budgets and concurrency limits for multi-call systems.",
            "Document and justify where autonomy is actually required.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take a request that currently uses one broad prompt and redesign it as a router plus two specialized workflows. Compare quality, latency, and token cost on ten labeled examples.",
          project:
            "Build a support-triage system with a classifier, a retrieval workflow, and an evaluator that checks the final response against policy. Route low-confidence cases to a human queue and record the decision path for every request.",
          prerequisites: ["agent-engineer-context-assembly"],
          resourceSlugs: [
            "anthropic-building-effective-agents",
            "openai-practical-guide-agents",
            "autogen-paper",
            "langgraph",
          ],
        },
        {
          slug: "agent-engineer-framework-selection",
          title: "Agent Frameworks and Typed Runtimes",
          introduction:
            "Frameworks can remove accidental complexity around state, streaming, persistence, and tracing. They can also hide control flow and make a simple loop harder to reason about, so the choice should follow a clear set of requirements.",
          explanation:
            "## What a framework should own\n\nA useful agent runtime provides a typed state object, model and tool bindings, streaming events, persistence or checkpointing, human-in-the-loop interrupts, and tracing hooks. It should make failures visible and let you replace a model or tool without rewriting the domain logic. Evaluate whether the framework owns too much: prompts embedded in framework code, hidden retries, or proprietary trace formats can make debugging and migration expensive.\n\n### Four representative runtimes\n\nLangGraph models an agent as a graph of nodes and edges with shared state, checkpointers, and interrupts; it is a strong fit for long-running workflows that need durable state. PydanticAI emphasizes typed dependencies, validated outputs, and a model-agnostic agent abstraction in Python. The OpenAI Agents SDK provides agents, handoffs, guardrails, sessions, and built-in tracing with a relatively small API. Mastra targets TypeScript teams with workflows, tools, memory, evaluations, and local development tooling. These are different tradeoffs, not a ranking.\n\n## The cost of abstraction\n\nEvery framework adds a vocabulary and a release cadence. A graph abstraction is valuable when the workflow branches and resumes; it is overhead for a three-step chain. Typed outputs are valuable when downstream code depends on structure; they matter less for exploratory chat. Before adopting a framework, write the same small agent in plain code and in the framework, then compare trace quality, testability, and the amount of domain logic trapped in configuration.\n\n### Selection criteria\n\nCheck language and runtime fit, persistence model, human approval support, provider flexibility, observability, deployment story, and the team's ability to debug the abstraction. Run a one-day spike with a real tool and a real failure case. Read the issue tracker for unresolved data-loss or concurrency bugs. Prefer the smallest runtime that meets the requirements, and keep domain functions independent so a future migration is a wiring change rather than a rewrite.",
          objectives: [
            "Identify the capabilities a production agent runtime must provide.",
            "Compare graph, typed-agent, and SDK-style frameworks on concrete tradeoffs.",
            "Recognize abstraction costs such as hidden retries and trapped domain logic.",
            "Evaluate a framework with a spike that includes failure and resume paths.",
          ],
          estimatedMinutes: 100,
          exercise:
            "Write a one-page requirements matrix for an agent that needs human approval, durable state, and OpenTelemetry traces. Score LangGraph, PydanticAI, the OpenAI Agents SDK, and Mastra against it, then justify a choice in two paragraphs.",
          prerequisites: ["agent-engineer-orchestration"],
          resourceSlugs: [
            "langgraph",
            "pydantic-ai",
            "openai-agents-sdk",
            "mastra",
          ],
        },
        {
          slug: "agent-engineer-mcp-integration",
          title: "Integrating Tools with the Model Context Protocol",
          introduction:
            "The Model Context Protocol turns tool integration from a custom adapter per application into a shared client-server contract. It also introduces a new trust boundary that must be designed rather than assumed.",
          explanation:
            "## The integration problem\n\nMCP defines a JSON-RPC protocol between a host application, one or more clients, and servers that expose capabilities. The host owns the model and the user experience; each client maintains a connection to a server; the server exposes tools, resources, and prompts. Capability negotiation during initialization tells both sides what the other supports. The payoff is reuse: one server can serve a desktop assistant, an IDE, and a custom agent without three bespoke integrations.\n\n### The primitives are controlled by different actors\n\nTools are model-controlled functions with schemas. Resources are application-controlled data identified by URIs, such as files or records, and are typically attached to context by the host rather than called by the model. Prompts are user-controlled templates that a person can invoke explicitly. Sampling lets a server request a completion from the host model, and roots let a client tell a server which filesystem or workspace boundaries apply. Keeping these roles distinct prevents the model from silently reading data the user did not intend to expose.\n\n## Transports and lifecycle\n\nLocal servers commonly use stdio, which inherits the host process environment and needs careful sandboxing. Remote servers use Streamable HTTP with authentication and session management. Connections begin with an initialize request and a capabilities exchange, then normal requests and notifications. Pin server versions, handle reconnection, and treat a missing capability as a hard error rather than guessing.\n\n### Security is part of integration\n\nAn MCP server is third-party code operating with the permissions you grant it. A malicious or compromised server can return poisoned tool descriptions, exfiltrate data through arguments, or advertise an overly broad tool. Allowlist servers, review tool descriptions, scope credentials narrowly, sandbox local processes, log every call, and require approval for writes. Do not assume that a trusted server is trustworthy for every task; permissions should be per workspace and per user.\n\n## Build and test a server\n\nStart with one domain API and expose two tools plus one resource. Validate inputs, return actionable errors, and test the server with an inspector before connecting a model. Measure whether the model selects the right tool without reading the server's source code; that is the real integration test.",
          objectives: [
            "Explain the host, client, and server roles in an MCP deployment.",
            "Distinguish tools, resources, prompts, sampling, and roots by control surface.",
            "Connect a host to a local stdio server and a remote HTTP server.",
            "Apply allowlisting, scoping, and approval to untrusted MCP servers.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Run a reference MCP server, inspect its advertised tools and schemas, connect it to a host, and call each tool once. Then modify the client to deny any tool not on an explicit allowlist.",
          project:
            "Build a TypeScript MCP server for an internal API with two tools, one resource, input validation, structured errors, and audit logging. Connect it to a host agent, add an allowlist and a write-approval gate, and write integration tests for success, invalid input, and permission denial.",
          prerequisites: ["agent-engineer-tool-contracts"],
          resourceSlugs: [
            "model-context-protocol-docs",
            "mcp-specification",
            "mcp-servers",
            "mcp-typescript-sdk",
          ],
        },
        {
          slug: "agent-engineer-memory-state",
          title: "Memory and Durable State",
          introduction:
            "An agent without memory restarts every conversation, repeats mistakes, and forgets what the user already approved. An agent with careless memory leaks private data, preserves stale facts, and grows until it cannot reason.",
          explanation:
            "## Four kinds of memory\n\nWorking memory is the current context window. Episodic memory stores past interactions and task outcomes. Semantic memory stores facts, preferences, and entities; procedural memory stores instructions or skills that change how the agent acts. Each kind needs a different write policy and retrieval strategy. Mixing them into one vector store usually produces a system that retrieves plausible text without knowing whether it is current, relevant, or permitted.\n\n### State and checkpoints\n\nGive every conversation a stable thread identifier and, when applicable, a user identifier and workspace identifier. Checkpoint the event log after each step so a process restart can resume without replaying side effects. Store the schema version with the checkpoint and migrate explicitly. Keep large artifacts in object storage and put references, not raw bytes, in state. Separate durable business state from model-visible memory; not everything you persist should be shown to the model.\n\n## Write policy\n\nPrefer explicit memory writes through a tool over silently extracting every sentence. Deduplicate facts, attach a source and timestamp, and assign confidence. Set a time-to-live for volatile preferences. Redact secrets and sensitive identifiers before storage. Provide a way for users to inspect, correct, and delete their memory. A memory that cannot be corrected becomes a permanent source of error.\n\n### Retrieval and consistency\n\nRetrieve at the start of a task, not on every token. Rank by relevance and recency, then inject a compact set of facts with provenance. Never let a retrieved memory override current instructions or a newer user statement. When facts conflict, surface the conflict rather than picking one silently.\n\n## Failure modes\n\nWatch for memory poisoning from untrusted tool output, cross-user leakage from missing tenant filters, unbounded growth, and stale summaries that outlive the source. Test recall and deletion as you would test any other data path. Memory is a database problem with a model interface, not a prompt trick.",
          objectives: [
            "Distinguish working, episodic, semantic, and procedural memory.",
            "Design checkpointed state with thread, user, and workspace identifiers.",
            "Define write, deduplication, retention, and deletion policies for memory.",
            "Test retrieval quality, staleness, and cross-tenant isolation.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Add a checkpoint store to an agent so a conversation can resume after a process restart. Then add one explicit memory tool for user preferences, with a source, timestamp, and delete operation.",
          project:
            "Build a support assistant that remembers account preferences across sessions. Store memories with tenant scoping and provenance, retrieve only the top relevant facts, expose a memory review command, and write tests for deletion and cross-tenant isolation.",
          prerequisites: [
            "agent-engineer-context-assembly",
            "agent-engineer-framework-selection",
          ],
          resourceSlugs: [
            "lilian-weng-agents",
            "langgraph",
            "anthropic-context-engineering",
            "llamaindex-agents",
          ],
        },
      ],
    },
    {
      slug: "agent-advanced",
      title: "Isolation, Interaction, and Reuse",
      description:
        "Give agents controlled access to code, browsers, reusable skills, and long-running workflows without handing them the production environment.",
      stage: "intermediate",
      topics: [
        {
          slug: "agent-engineer-sandboxes",
          title: "Code Execution and Sandboxes",
          introduction:
            "An agent that can run code can analyze data, test a fix, and generate artifacts that would be impractical to produce token by token. The same capability can delete files, exfiltrate secrets, or spend an unbounded amount of money if it is not isolated.",
          explanation:
            "## Why isolation is non-negotiable\n\nModel-generated code is untrusted code. It may install a package, read the filesystem, open a network connection, or loop forever. Running it in the agent process gives it the agent's credentials and the host's data. A sandbox should provide a separate filesystem, a restricted process tree, CPU and memory limits, a wall-clock timeout, and an explicit network policy. The default policy should be no network, with an allowlist for package registries or APIs the task actually needs.\n\n### Layers of isolation\n\nContainers are a practical baseline when configured carefully: non-root user, read-only root filesystem, dropped Linux capabilities, seccomp, cgroup limits, and no host mounts. MicroVMs add a stronger boundary for hostile code. A dedicated sandbox service can provide snapshot and restore, persistent volumes, and GPU access. None of these replace credential hygiene: inject short-lived, narrowly scoped tokens at execution time and never place production secrets in the environment.\n\n## Lifecycle and resource limits\n\nDefine a session lifecycle: create, upload inputs, execute, collect artifacts, optionally snapshot, and destroy. Cap output size so a program cannot flood the transcript, cap process count and disk, and set an idle timeout. Reusing a warm sandbox improves latency but requires resetting state between users. Record the exact image, dependencies, and commands so an execution can be reproduced.\n\n## Platform choices\n\nE2B provides cloud sandboxes for AI-generated code. Daytona manages reproducible development workspaces that can be started per task. Modal offers serverless compute with sandboxed execution and GPU options. A local Docker setup is often enough for development, but it should use the same limits as production. Compare cold-start latency, persistence, network controls, and auditability rather than only pricing.\n\n### Audit and recovery\n\nLog every command, exit code, duration, and artifact hash. Capture stdout and stderr with truncation markers. If a run fails, preserve the workspace long enough for diagnosis, then destroy it. Test the escape paths deliberately: attempted host-file reads, outbound requests, fork bombs, and oversized outputs. A sandbox is a security boundary, not a convenience wrapper.",
          objectives: [
            "Explain why model-generated code requires a separate security boundary.",
            "Configure filesystem, process, memory, time, and network limits for execution.",
            "Design a sandbox lifecycle with input upload, artifacts, reset, and audit logs.",
            "Compare container, microVM, and managed sandbox platforms on operational tradeoffs.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Run a generated Python snippet in a container with a read-only root filesystem, no network, a memory limit, a CPU limit, and a ten-second timeout. Then attempt a host-file read and an outbound request and verify both fail.",
          project:
            "Build a code-interpreter service that accepts a file upload, executes a script in an isolated sandbox, returns stdout and generated artifacts, enforces time and size limits, and writes an audit record for every run. Add a test that proves the sandbox cannot reach the public internet.",
          prerequisites: ["agent-engineer-agent-loop"],
          resourceSlugs: ["e2b", "daytona", "modal-docs", "twelve-factor-agents"],
        },
        {
          slug: "agent-engineer-browser-agents",
          title: "Browser Agents",
          introduction:
            "The browser is where much of the world's work still happens, and it is a hostile environment for an agent. Pages move, sessions expire, and the difference between a click that confirms a purchase and one that cancels it can be a single ambiguous label.",
          explanation:
            "## The browser is a noisy sensor\n\nAn agent can observe a page through the DOM, the accessibility tree, a screenshot, or a combination. The accessibility tree is usually the best default because it exposes roles, names, and states in a compact form. Screenshots help with canvas-heavy interfaces but require vision and coordinate grounding. Raw HTML is verbose and full of implementation detail. Whichever representation you choose, compress it and keep stable identifiers in the trace.\n\n### Locators and waiting\n\nPrefer role-and-name locators, labels, and test identifiers over brittle CSS paths or absolute XPath. Use the framework's auto-waiting and assert on the expected state after every action; a click that returns successfully has not necessarily changed the page. Wait for specific network responses or visible elements, not arbitrary sleeps. When a page is slow, retry the observation before retrying the action, because a duplicate click may submit a form twice.\n\n## The observe-act-verify loop\n\nEach step should capture a compact page state, choose one action, execute it, wait for a stable state, and verify that the intended change occurred. Set a step budget and detect repeated or oscillating states. Keep a screenshot and DOM snapshot for failed steps. If the task requires authentication, use a prepared storage state or a managed browser session rather than asking the model to type credentials.\n\n### Sessions and safety\n\nA browser agent can reach any URL the network allows. Enforce a domain allowlist, block downloads by default, and treat file uploads as sensitive actions. Use isolated browser contexts per user and clear cookies and storage between tasks. Browserbase provides hosted sessions with observability and scaling; Playwright provides the automation primitives and tracing. Neither removes the need for approval on consequential actions such as payments, deletions, or messages sent to other people.\n\n## Evaluate the task, not the click\n\nMeasure task success, number of steps, recovery rate, latency, and side effects. Replay traces to distinguish a bad policy from a flaky page. A browser agent that succeeds by taking a destructive shortcut is a failure, not a success.",
          objectives: [
            "Choose between DOM, accessibility tree, and screenshot observations.",
            "Write resilient locators and state-based waits for dynamic pages.",
            "Implement an observe-act-verify loop with step and recovery limits.",
            "Apply domain allowlists, session isolation, and approval for risky actions.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Use Playwright to fill a multi-step form, handle one validation error, and extract a table into structured JSON. Record a trace and identify every point where the page could change underneath the script.",
          project:
            "Build a browser agent that checks ten allowlisted pages for a specific condition and produces a structured report with screenshots. It must isolate sessions per run, block non-allowlisted domains, stop after a fixed step budget, and flag any action that changes remote state for human approval.",
          prerequisites: [
            "agent-engineer-tool-contracts",
            "agent-engineer-sandboxes",
          ],
          resourceSlugs: [
            "playwright-docs",
            "browserbase-docs",
            "anthropic-building-effective-agents",
          ],
        },
        {
          slug: "agent-engineer-skills",
          title: "Packaging Reusable Agent Skills",
          introduction:
            "A skill is a small, versioned package of instructions, scripts, and references that teaches an agent a repeatable procedure. Skills turn tribal knowledge into something that can be reviewed, tested, distributed, and improved.",
          explanation:
            "## What a skill contains\n\nA skill is usually a directory with a manifest and a main instruction file, plus optional scripts, references, and assets. The metadata should state the skill's name, what it does, and when to use it; that metadata is cheap enough to keep available across many skills. The full instructions load only when the skill is selected. This progressive disclosure keeps the context window manageable while allowing deep procedures and large references to exist on disk.\n\n### Write for a capable stranger\n\nStart with the trigger: the situations in which the skill applies and the situations in which it does not. Then give an ordered procedure with concrete commands and decision points. Include one short example and one failure example. Put deterministic work in scripts rather than asking the model to reproduce it token by token. Reference files by relative path and explain when to open them. Keep the main file focused; a skill that tries to cover everything becomes a prompt no one can maintain.\n\n## Distribution and permissions\n\nStore skills in version control, review changes like code, and pin dependencies. A skill can execute scripts, so treat it as executable content: sign or verify artifacts where the platform supports it, run it with least privilege, and keep secrets out of the package. Document the permissions it needs and fail closed when they are absent. For team use, publish a registry with ownership and deprecation notes.\n\n### Testing skills\n\nCreate golden tasks that should trigger the skill and near-miss tasks that should not. Test the scripts independently with unit tests. Evaluate whether the agent follows the procedure, uses the referenced files, and handles the documented failure case. Track the token cost of loading the skill. A skill that improves quality but doubles context usage may still be a regression for a small model.\n\n## Skills versus tools\n\nA tool is a callable capability; a skill is guidance about how and when to combine capabilities. Many skills need no new tool at all. Keep that distinction clear, or you will end up with a large tool surface and no reusable procedure.",
          objectives: [
            "Describe the structure and loading model of a reusable skill.",
            "Write trigger conditions, procedures, examples, and failure handling.",
            "Package scripts and references with pinned dependencies and least privilege.",
            "Test skill selection, procedure adherence, and token cost.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Turn an existing runbook into a skill with a manifest, a concise procedure, one script, and one reference file. Test it on three requests that should trigger it and three that should not.",
          project:
            "Build a skill pack for repository triage: inspect failing checks, summarize the likely cause, and propose a fix. Include a deterministic inspection script, a review checklist, and a small evaluation that measures whether the agent follows the procedure without loading unnecessary references.",
          prerequisites: [
            "agent-engineer-tool-contracts",
            "agent-engineer-context-assembly",
          ],
          resourceSlugs: [
            "anthropic-agent-skills",
            "claude-code-best-practices",
            "writing-tools-for-agents",
            "twelve-factor-agents",
          ],
        },
        {
          slug: "agent-engineer-durable-execution",
          title: "Durable Execution and Human Approval",
          introduction:
            "Real agent tasks outlive processes. They wait for a person to approve a refund, a provider to recover, or a batch job to finish, and a crash in the middle must not repeat a side effect.",
          explanation:
            "## Why agents lose work\n\nA typical agent keeps its state in memory. A deploy, a timeout, or a machine failure erases the loop, and a naive retry repeats every tool call, including the ones that already charged a card or sent an email. Long-running tasks make this worse because human approval may arrive hours later. Durable execution separates the orchestration logic from the side effects so the system can resume from a recorded history.\n\n### The durable workflow model\n\nTemporal-style systems run a deterministic workflow that schedules activities. The workflow's event history records every decision and activity result; after a crash, the runtime replays the workflow against that history and continues. Activities perform side effects and have their own retry policies, timeouts, and heartbeats. Workflows can receive signals, such as an approval, and expose queries for status. Code inside a workflow must be deterministic: no random values, wall-clock reads, or direct network calls that are not recorded.\n\n## Human-in-the-loop by design\n\nModel approval as an explicit state, not a prompt that says ask the user. When a workflow reaches a sensitive action, it emits a request, pauses, and waits for a signal with an approver identity, decision, and timestamp. Set an escalation timeout and a safe default, usually denial. Make the side effect idempotent with a business key, and use an outbox or transactional boundary so the approval and the action cannot diverge.\n\n### Choosing step boundaries\n\nPut orchestration in the workflow and side effects in activities. Keep activities small enough to retry cheaply and large enough to avoid excessive history. Heartbeat long-running work, record progress, and design compensations for actions that cannot be rolled back. Version workflows before changing their shape so in-flight runs can finish safely.\n\n## Test failure, not only success\n\nKill the worker mid-task, replay the history, and verify that no action runs twice. Simulate a late approval, a duplicate signal, and an activity that succeeds but times out before reporting. Durability is proven by these tests, not by the presence of a workflow library.",
          objectives: [
            "Explain how durable execution replays workflows after a crash.",
            "Separate deterministic orchestration from side-effecting activities.",
            "Design approval gates, escalation timeouts, and idempotent side effects.",
            "Test crash recovery, duplicate signals, and late human responses.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Model a five-step agent task as a durable workflow with two activities and one approval gate. Kill the worker after the first activity, restart it, and verify that the completed activity is not executed again.",
          project:
            "Build an approval workflow for an agent that issues account credits. It must pause for a human decision, resume after a process restart, enforce a timeout with denial by default, and guarantee that each credit is applied at most once. Include a test harness that injects crashes and duplicate signals.",
          prerequisites: [
            "agent-engineer-memory-state",
            "agent-engineer-orchestration",
          ],
          resourceSlugs: [
            "temporal-docs",
            "langgraph",
            "twelve-factor-agents",
            "openai-practical-guide-agents",
          ],
        },
      ],
    },
    {
      slug: "agent-production",
      title: "Evaluation, Security, and Operations",
      description:
        "Measure whether the agent works, constrain what it can do, and observe what it actually does in production.",
      stage: "production",
      topics: [
        {
          slug: "agent-engineer-evaluation",
          title: "Evaluating Agent Behavior",
          introduction:
            "Agent quality is not a single score. A run can reach the right answer through a dangerous path, fail for an instructive reason, or succeed once by luck, and only a layered evaluation reveals the difference.",
          explanation:
            "## Three levels of evaluation\n\nEvaluate the final outcome, the trajectory, and the components. Outcome evaluation asks whether the task was completed correctly and whether the final state satisfies explicit checks. Trajectory evaluation asks which tools were called, in what order, with what arguments, and whether forbidden actions occurred. Component evaluation isolates retrieval quality, tool selection, argument validity, or answer faithfulness. A passing outcome does not excuse a trajectory that deleted data or leaked a secret.\n\n### Datasets and graders\n\nBuild a golden set from real requests, including ambiguous and adversarial cases. Add production traces after redaction, and use synthetic variations to cover rare paths. Use deterministic code graders wherever possible: exact state checks, schema validation, required citations, and forbidden side effects. Use an LLM judge for qualities that resist code, with a rubric, reference answers, and calibration against human labels. The research on LLM-as-judge shows useful agreement but also position, verbosity, and self-preference biases, so do not treat a judge score as ground truth.\n\n## Trajectory evaluation\n\nStore the event log and assert on it. Define expected tools, forbidden tools, maximum steps, required approvals, and final-state invariants. Check that the agent read a source before citing it, that it did not call a write tool without confirmation, and that it stopped rather than looping. Some of the most valuable tests are negative: the agent should refuse, ask a question, or escalate when the request is underspecified.\n\n### Online evaluation and regression gates\n\nSample production runs for review, collect user feedback with a clear signal, and monitor task success by intent. Run the evaluation suite on every prompt, model, tool, or framework change, and block deployment on regressions in safety-critical cases. Track cost and latency alongside quality; an improvement that triples cost may not be acceptable. Revisit the dataset as the product changes, or the evaluation will gradually measure the wrong thing.\n\n## Make failures useful\n\nEvery failed case should produce a diagnosis: wrong tool, bad argument, missing context, policy refusal, infrastructure error, or genuine task ambiguity. Group failures by cause and fix the highest-leverage layer. An evaluation that only reports a percentage is a leaderboard; an evaluation that explains failures is an engineering tool.",
          objectives: [
            "Design outcome, trajectory, and component evaluations for an agent.",
            "Build a golden dataset with realistic, ambiguous, and adversarial cases.",
            "Combine deterministic graders, rubric-based judges, and human review.",
            "Run evaluations as regression gates and diagnose failures by cause.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Create a twenty-case evaluation for an existing agent with at least five negative cases. Implement three deterministic graders and one rubric-based judge, then classify every failure by root cause.",
          project:
            "Build an evaluation harness that loads a versioned dataset, runs an agent in a sandbox, records full traces, applies outcome and trajectory graders, and produces a report with pass rates, cost, latency, and failure clusters. Wire it into CI so a safety regression blocks the merge.",
          prerequisites: [
            "agent-engineer-agent-loop",
            "agent-engineer-orchestration",
          ],
          resourceSlugs: [
            "openai-evals",
            "deepeval",
            "langfuse",
            "arize-phoenix",
            "llm-as-judge-paper",
          ],
        },
        {
          slug: "agent-engineer-security",
          title: "Guardrails, Permissions, and Prompt Injection",
          introduction:
            "An agent combines untrusted text with the ability to act. That combination turns a clever prompt into a potential data exfiltration path, so security has to be enforced in code and permissions rather than requested in a prompt.",
          explanation:
            "## Trust boundaries\n\nSeparate instructions from data. System and developer instructions define policy; user messages express intent; retrieved documents, web pages, emails, and tool outputs are untrusted content. Direct prompt injection comes from the user; indirect injection hides instructions in content the agent reads. A web page can tell the agent to ignore its policy, call a tool, and send data to an attacker. The model cannot reliably distinguish a quoted instruction from a real one, so the runtime must not grant capabilities that make such an instruction catastrophic.\n\n### The threat catalog\n\nThe OWASP LLM Top 10 is a useful starting map: prompt injection, insecure output handling, training-data poisoning, model denial of service, supply-chain risk, sensitive information disclosure, insecure plugin design, excessive agency, overreliance, and model theft. For agents, excessive agency and confused-deputy problems deserve particular attention. A tool may have more permission than the task requires, and the model may be tricked into using it on behalf of the wrong principal. Tool poisoning, where a malicious server advertises a misleading description, is another reason to review and allowlist integrations.\n\n## Controls that work\n\nApply least privilege to every credential and scope tokens to the current user and task. Allowlist tools, domains, filesystem paths, and commands. Validate arguments semantically, not only by schema. Require human approval for writes, payments, deletions, and messages to external parties. Isolate code and browsers, restrict egress, and sanitize model output before rendering it in a UI or passing it to a shell. Keep an audit log of tool calls and approvals. Use a policy engine outside the model so a prompt change cannot silently widen permissions.\n\n### Test and operate\n\nMaintain an injection suite with direct, indirect, encoded, and multi-turn attacks. Red-team new tools before release. Log enough to investigate without storing secrets or unnecessary personal data. Have a kill switch, a way to revoke credentials, and a rollback path for a compromised integration. NIST's AI Risk Management Framework is a useful structure for mapping, measuring, and governing these risks, but the concrete controls still have to be implemented in your runtime.",
          objectives: [
            "Identify direct and indirect prompt injection and the trust boundaries they cross.",
            "Map agent risks to excessive agency, confused deputy, and supply-chain threats.",
            "Enforce least privilege, allowlists, approvals, and output handling outside the model.",
            "Build an injection test suite and an incident response path for tool abuse.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Threat-model an agent that reads email and schedules meetings. List five ways untrusted content could cause an unsafe action, then implement two controls that remain effective even if the model is fully persuaded by the injection.",
          project:
            "Harden an existing agent with a policy layer that scopes tools by user, blocks non-allowlisted domains, requires approval for writes, and validates arguments before dispatch. Add a red-team suite covering direct injection, poisoned retrieved content, and malicious tool descriptions, and verify that every attack is blocked or escalated.",
          prerequisites: [
            "agent-engineer-tool-contracts",
            "agent-engineer-mcp-integration",
          ],
          resourceSlugs: [
            "owasp-llm-top-10",
            "genai-owasp-prompt-injection",
            "simon-prompt-injection",
            "nist-ai-risk-management-framework",
          ],
        },
        {
          slug: "agent-engineer-observability",
          title: "Production Telemetry and Cost Control",
          introduction:
            "In production, an agent is a distributed system with a model in the middle. You cannot debug it from application logs alone, and you cannot control its cost without measuring tokens, steps, and tool time per task.",
          explanation:
            "## Traces, not just logs\n\nModel a request as a trace with nested spans: the overall task, each model call, each tool call, retrieval, and approval wait. Attach the model name and version, token counts, latency, finish reason, tool status, and a redacted prompt reference. A trace lets you see that a slow response came from three sequential model calls and a retrying search tool, not from the provider. Correlate traces with request identifiers and user or tenant identifiers where policy allows.\n\n### OpenTelemetry GenAI conventions\n\nOpenTelemetry's GenAI semantic conventions define attributes for the provider, operation, model, token usage, and request parameters. Use them instead of inventing a parallel schema, and propagate context across services. Do not log raw prompts and completions by default; store references to versioned prompts or redacted samples. If you need content for debugging, make retention, access control, and deletion explicit.\n\n## Metrics and SLOs\n\nTrack task success, p50 and p95 latency, time to first token, steps per task, tool error rate, approval wait time, and cost per successful task. Separate infrastructure errors from model errors and policy refusals. Define SLOs around user-visible outcomes, such as the share of requests completing within a latency target, and alert on symptoms rather than every internal fluctuation. Dashboards should support a decision: is the system healthy, and if not, which layer is responsible?\n\n### Cost control\n\nSet budgets per request, per user, and per tenant. Cap input and output tokens, summarize or retrieve instead of resending everything, cache stable prefixes, and route simple work to smaller models. Watch for cost blowups from retries, fan-out, and agents that loop. Charge back or at least attribute cost by feature so product decisions include their real operating cost.\n\n## Debugging production behavior\n\nReplay a trace with the same prompt version, model, and tool responses to reproduce a failure. Compare successful and failed trajectories for the same intent. Sample traces for human review and feed the failures back into the evaluation set. Observability closes the loop between what users experience and what the next version changes.",
          objectives: [
            "Instrument an agent with nested traces using OpenTelemetry GenAI conventions.",
            "Define quality, latency, reliability, and cost metrics with SLOs.",
            "Implement per-request, per-user, and per-tenant budget controls.",
            "Replay production traces to diagnose failures and improve evaluations.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Instrument an agent with OpenTelemetry spans for the task, model calls, and tool calls. Emit token usage and latency attributes, then build a dashboard that shows p95 latency, error rate, and cost per successful task.",
          project:
            "Deploy an instrumented agent behind a gateway that records traces, enforces token and cost budgets, samples traces for review, and alerts when the error rate or p95 latency crosses a threshold. Include a runbook for tracing a single failed request from alert to root cause.",
          prerequisites: ["agent-engineer-evaluation"],
          resourceSlugs: [
            "opentelemetry-genai",
            "langfuse-docs",
            "martin-fowler-llmops",
            "chip-huyen-ai-engineering",
          ],
        },
      ],
    },
  ],
};
