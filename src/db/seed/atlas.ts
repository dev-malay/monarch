import type { SeedAtlas } from "./types";

/**
 * Curated repo Atlas guides. Every file path points at a real file in the
 * linked GitHub repository and files are ordered as a reading path.
 */
export const seedAtlas: SeedAtlas[] = [
  {
    slug: "production-rag-eval-harness",
    title: "How a production RAG eval harness works",
    resourceSlug: "deepeval",
    excerpt:
      "Trace DeepEval end to end: from a RAG test case and a reusable metric base class to faithfulness scoring, parallel execution, and the assertion that breaks CI when quality drops.",
    architectureMarkdown: `DeepEval makes evaluation feel like a unit test. The trick is that every piece of a RAG check is an object with a small, explicit contract: the **test case** carries the evidence, the **metric** turns it into a score, and the **runner** turns a list of cases into a report and a pass/fail signal.

## The pipeline in one pass

1. A \`LLMTestCase\` packages the RAG interaction: \`input\`, \`actual_output\`, optional \`expected_output\`, \`retrieval_context\`, \`context\`, tool calls, token counts, and metadata. Metrics read from this object instead of reaching into your application.
2. \`BaseMetric\` defines the contract. A metric implements \`measure(test_case)\` or \`a_measure(test_case)\`, stores a numeric \`score\`, and \`is_successful()\` compares that score against \`threshold\`. In strict mode the faithfulness threshold becomes \`1\`.
3. \`FaithfulnessMetric\` does the actual RAG work: extract **truths** from \`retrieval_context\`, extract **claims** from \`actual_output\`, ask an LLM judge for a \`YES\`, \`NO\`, or \`BORDERLINE\` verdict on each claim, then score the share of claims that do not contradict the context. The async path extracts truths and claims with \`asyncio.gather\`.
4. \`execute_test_cases\` and \`a_execute_test_cases\` fan out over cases. The async version wraps work in \`asyncio.Semaphore(async_config.max_concurrent)\` so a large suite does not stampede the judge model, and both reuse metric instances from a cache.
5. \`evaluate()\` builds a test run, delegates to the executor, prints the summary, and returns an \`EvaluationResult\`. \`assert_test()\` raises \`AssertionError\` when \`test_result.success is False\`, which is exactly what turns an eval suite into a CI gate. Flaky tests warn instead of raising.

## A table of responsibilities

| Layer | File | Job |
| --- | --- | --- |
| Evidence | \`llm_test_case.py\` | Defines the RAG facts every metric reads |
| Contract | \`base_metric.py\` | Thresholds, success rules, sync and async API |
| Metric | \`faithfulness.py\` | Truth extraction, claim extraction, verdict scoring |
| Engine | \`e2e.py\` | Loops cases and metrics, caching, concurrency limits |
| Gate | \`evaluate.py\` | Public \`evaluate\` and \`assert_test\` entry points |

## Why the design holds up

The test case is a Pydantic model, so payloads are validated and serializable for reports. Metrics are stateless enough to be reused, yet each measurement resets its score before running. Sync and async paths mirror each other so interactive notebooks and CI pipelines share the same behavior. Most importantly, the pass/fail rule lives in one base class rather than being reinvented by every metric.

## What to notice as you read

- \`retrieval_context\` is a list of retrieved chunks, while \`context\` is optional ground-truth context. Faithfulness judges groundedness against retrieved chunks, not against a golden answer.
- \`FaithfulnessMetric\` can penalize borderline claims, so a verdict of \`BORDERLINE\` can count as a failure depending on configuration.
- \`evaluate()\` accepts a list of metrics, not a single metric. Each case gets every metric evaluated against it.
- \`assert_test()\` is intentionally thin. The interesting decision is \`test_result.success\`, which was computed per metric and aggregated over the case.`,
    difficulty: "advanced",
    estimatedMinutes: 45,
    featured: true,
    flagship: true,
    sortOrder: 0,
    files: [
      {
        path: "deepeval/test_case/llm_test_case.py",
        title: "The RAG test case contract",
        summary:
          "A Pydantic model holding input, actual_output, expected_output, retrieval_context, context, tools, costs, and metadata. Start here to see everything a metric is allowed to inspect.",
      },
      {
        path: "deepeval/metrics/base_metric.py",
        title: "BaseMetric and the success rule",
        summary:
          "Defines the abstract measure and a_measure methods, score and threshold fields, is_successful(), and the shared error handling that marks a metric failed.",
      },
      {
        path: "deepeval/metrics/faithfulness/faithfulness.py",
        title: "FaithfulnessMetric in practice",
        summary:
          "Extracts truths from retrieval_context, pulls claims out of actual_output, asks the judge for YES, NO, or BORDERLINE verdicts, and converts the verdicts into a score.",
      },
      {
        path: "deepeval/evaluate/execute/e2e.py",
        title: "The execution engine",
        summary:
          "execute_test_cases and a_execute_test_cases loop over cases and metrics, reuse cached metrics, bound async concurrency with a semaphore, and assemble test results.",
      },
      {
        path: "deepeval/evaluate/evaluate.py",
        title: "evaluate() and assert_test()",
        summary:
          "The public entry points that create a test run, invoke the executor, print results, and raise AssertionError when a case does not pass so CI can fail the build.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "A FaithfulnessMetric runs against an LLMTestCase. Which field does it treat as the retrieved evidence for extracting truths?",
        options: [
          "expected_output",
          "context",
          "retrieval_context",
          "input",
        ],
        correctIndex: 2,
        explanation:
          "FaithfulnessMetric reads retrieval_context for the truths that grounded answers must respect. context and expected_output are optional reference fields, not the retrieved evidence.",
      },
      {
        prompt:
          "Where does DeepEval decide whether a measured metric counts as passing?",
        options: [
          "In assert_test(), by comparing score to 0.5",
          "In execute_test_cases(), by majority vote across metrics",
          "In FaithfulnessMetric, by hard-coding a pass condition",
          "In BaseMetric.is_successful(), by comparing score against threshold",
        ],
        correctIndex: 3,
        explanation:
          "BaseMetric owns the threshold comparison in is_successful(). Individual metrics only produce a score, and assert_test reads the aggregated success flag on the result.",
      },
      {
        prompt:
          "Why does a_execute_test_cases use asyncio.Semaphore?",
        options: [
          "To cap how many case evaluations run concurrently so the judge model is not overwhelmed",
          "To serialize writes to the database",
          "To guarantee test cases run in their original order",
          "To prevent metrics from being cached between runs",
        ],
        correctIndex: 0,
        explanation:
          "The semaphore is sized from async_config.max_concurrent. It limits in-flight async evaluation work, which protects rate limits on the judge model while keeping the suite fast.",
      },
    ],
    topicSlugs: [
      "applied-ai-engineer-rag-evaluation",
      "ai-engineer-llm-evaluation",
      "applied-ai-engineer-llm-evaluation",
      "applied-ai-engineer-rag-pipeline",
    ],
    mission: {
      title: "Build a replayable RAG eval gate",
      brief:
        "Create a small offline eval harness that scores a RAG pipeline over a golden question set, reports faithfulness and relevancy per case, and exits non-zero when the suite drops below your quality bar.",
      steps: [
        "Write five golden questions with expected answers and the exact chunks your retriever should surface.",
        "Capture your RAG pipeline outputs into a JSONL file with input, actual_output, expected_output, and retrieval_context per row.",
        "Evaluate each row with a faithfulness metric plus a custom metric that subclasses BaseMetric and checks one domain rule.",
        "Run the suite in CI and fail the job when any case misses its threshold, printing the failing claim and its verdict.",
      ],
      deliverable:
        "A repository with a runnable eval command, a JSONL golden set, one custom BaseMetric, and a CI step that fails on regression.",
    },
  },
  {
    slug: "how-inspect-ai-runs-an-eval",
    title: "How Inspect AI runs an eval from dataset to log",
    resourceSlug: "inspect-ai",
    excerpt:
      "Follow one sample through Inspect AI: a Task ties dataset, solver plan, and scorer together; a Plan sequences the solver steps; the react agent loops over tools; and run.py turns it all into an EvalLog.",
    architectureMarkdown: `Inspect AI separates the **what** of an evaluation from the **how**. A \`Task\` declares a dataset, a solver, and a scorer. A \`Plan\` turns the solver into ordered steps. The runtime in \`run.py\` executes those steps sample by sample and records everything in an \`EvalLog\`.

## From declaration to run

1. \`Task\` is the unit of work. It packages a dataset, optional setup and cleanup functions, a solver, a scorer, metrics, model settings, limits, epochs, and sandbox configuration. The constructor of a task is mostly configuration plus validation.
2. \`Dataset\` is a sequence of \`Sample\` objects. Each \`Sample\` has \`input\`, optional \`target\`, \`choices\`, an \`id\`, \`metadata\`, sandbox settings, and files. \`MemoryDataset\` is the in-memory implementation.
3. \`Plan\` is a solver made of steps. Its \`__call__\` walks steps in order, passes state from one step to the next, stops early if \`state.completed\` is set, always runs the plan's finish step, and always runs cleanup in a \`finally\` block.
4. \`react()\` is the built-in agent loop. It prompts the model, executes tool calls, repeats until the model submits an answer through a submit tool, and handles continue prompts when a turn produces no tool call. The default submit tool is \`submit(answer: str)\`; \`react_no_submit\` omits it for agents that return text directly.
5. \`run.py\` is the evaluation runtime. It resolves the task's plan, handles epochs and sample limits, runs sample attempts with retries and cancellation, scores outputs, and writes the \`EvalLog\`.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`task.py\` | Declares the eval and resolves dataset, solver, and scorers |
| \`_dataset.py\` | Defines Sample and the Dataset abstraction |
| \`_plan.py\` | Sequences solver steps and guarantees cleanup |
| \`_react.py\` | Implements the tool-using agent loop |
| \`run.py\` | Executes samples, handles retries and cancellation, logs results |

## Why the design holds up

The solver is a callable over \`TaskState\`, not a subclass with hidden hooks, so composition is the default. That is what lets a plan wrap another plan and still run finish and cleanup correctly. The runtime accepts cancellation and retries at the sample level, so a flaky model or a long-running sandbox operation does not corrupt the whole eval. Logs are structured from the start, which makes a run reproducible after the fact.

## What to notice as you read

- \`Sample.id\` matters for epochs and resume behavior. Generated ids are stable enough to match a sample across retries.
- \`Plan.__call__\` runs cleanup even when a step raises. Read that \`finally\` block closely if you plan to add custom solvers.
- \`react()\` ends on a tool call, not on a plain assistant message. The submit tool is the explicit stop condition.
- \`run.py\` is the largest file because it owns all the operational edges: epochs, timeouts, cancellations, retries, and log flushing.`,
    difficulty: "advanced",
    estimatedMinutes: 40,
    featured: true,
    sortOrder: 1,
    files: [
      {
        path: "src/inspect_ai/_eval/task/task.py",
        title: "Task: the eval declaration",
        summary:
          "The Task class bundles dataset, setup, solver, cleanup, scorer, metrics, model config, epochs, and limits. Read its fields and validation helpers to see the whole surface of an eval.",
      },
      {
        path: "src/inspect_ai/dataset/_dataset.py",
        title: "Sample and Dataset",
        summary:
          "Sample is the Pydantic record that flows through the eval: input, target, choices, id, metadata, sandbox, and files. Dataset defines the sequence interface and MemoryDataset implements it.",
      },
      {
        path: "src/inspect_ai/solver/_plan.py",
        title: "Plan: ordered solver steps",
        summary:
          "Plan.__call__ runs steps sequentially, stops when state.completed is set, runs finish on the way out, and always runs cleanup in a finally block.",
      },
      {
        path: "src/inspect_ai/agent/_react.py",
        title: "The react agent loop",
        summary:
          "react() builds the default tool-using agent: call the model, run tool calls, inject continue prompts when needed, and stop when the model calls the submit tool.",
      },
      {
        path: "src/inspect_ai/_eval/task/run.py",
        title: "The runtime that produces EvalLog",
        summary:
          "Resolves the plan, runs samples with epochs and limits, applies retries and cancellation, scores results, and records the run into a structured EvalLog.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "What does Plan.__call__ guarantee even when a step raises an exception?",
        options: [
          "The plan's cleanup function still runs",
          "The sample is silently dropped from the log",
          "All remaining steps still execute",
          "The model is called one more time to recover",
        ],
        correctIndex: 0,
        explanation:
          "Plan wraps step execution in try/finally logic that runs cleanup regardless of failure, and it runs the finish step on the normal path.",
      },
      {
        prompt:
          "In the default react() loop, what condition ends the agent run?",
        options: [
          "The assistant sends a message with no tool calls",
          "The model calls the submit tool with its answer",
          "The sample log reaches its token limit",
          "The plan's cleanup step is invoked",
        ],
        correctIndex: 1,
        explanation:
          "react() keeps looping until the model calls the submit tool. A turn with no tool calls triggers a continue prompt rather than ending the run.",
      },
      {
        prompt:
          "Which statement best describes the division of labor between Task and run.py?",
        options: [
          "Task executes samples and run.py only formats logs",
          "Task defines the eval and run.py resolves and executes it, handling epochs, retries, and cancellation",
          "run.py defines the dataset while Task only stores model settings",
          "Task and run.py are alternate entry points with no shared code",
        ],
        correctIndex: 1,
        explanation:
          "Task is declarative: dataset, solver, scorer, limits. run.py is the runtime that resolves those declarations and manages execution details like epochs, cancellation, and logs.",
      },
    ],
    topicSlugs: [
      "ai-engineer-llm-evaluation",
      "agent-engineer-evaluation",
      "agent-engineer-agent-loop",
    ],
    mission: {
      title: "Wrap a real agent task as an Inspect eval",
      brief:
        "Author an Inspect AI task that evaluates a small tool-using agent on five arithmetic and lookup questions, using a custom scorer and a plan with setup, solver, and cleanup.",
      steps: [
        "Create a dataset of five samples with input, target, and metadata that identifies the expected tool path.",
        "Write a custom solver step that wraps react() with one lookup tool and records which tools were called.",
        "Write a scorer that checks the final answer and rewards using the lookup tool when the question requires it.",
        "Run the eval with inspect eval, inspect the EvalLog, and confirm cleanup runs when you deliberately trigger a solver error.",
      ],
      deliverable:
        "A runnable Inspect AI task file, an EvalLog from a real run, and a short note mapping each log field back to the source file that produced it.",
    },
  },
  {
    slug: "how-openai-evals-scores-a-model",
    title: "How OpenAI Evals turns a registry entry into an accuracy score",
    resourceSlug: "openai-evals",
    excerpt:
      "Read OpenAI Evals from the outside in: the registry resolves YAML into classes, Eval runs samples in parallel, Match asks the model for answers and records verdicts, and the recorder aggregates accuracy.",
    architectureMarkdown: `OpenAI Evals is a small framework with a long shadow. Its central idea is that an eval is a named recipe in a registry, and running it means pairing a dataset with an eval class that knows how to grade one sample at a time.

## The path through the code

1. \`Registry\` reads YAML registry files and resolves names to Python objects. It knows about eval classes, completion function factories, and aliases, and \`_dereference\` walks dotted names to the actual class or function.
2. \`Eval\` is the abstract base class. Subclasses implement \`eval_sample(sample)\`. The base class provides \`eval_all_samples\`, which runs samples through a thread pool sized by the \`EVALS_THREADS\` environment variable and wraps each sample with \`as_default_recorder(sample_id)\` so events are tagged correctly even across threads.
3. \`SolverEval\` narrows \`Eval\` for evals that use a solver. It copies the solver for each sample so state cannot leak between concurrent runs.
4. \`Match\` is the canonical eval. \`eval_sample\` validates that the sample has \`input\` and \`ideal\` fields, calls the completion function at temperature 0, and records the outcome with \`record_and_check_match\`. \`run\` computes accuracy over recorded events and also reports a bootstrap standard error.
5. \`RecorderBase\` is the event sink. Helpers like \`record_match\`, \`record_sampling\`, and \`record_metrics\` append events; \`current_sample_id()\` reads a context variable so records from parallel samples stay separated.

## A table of responsibilities

| File | Responsibility |
| --- | --- |
| \`registry.py\` | Loads YAML, resolves names, creates completion functions |
| \`base.py\` | Dataclasses for eval, completion function, and run specs |
| \`eval.py\` | Eval and SolverEval base classes and parallel sample execution |
| \`match.py\` | Exact-match eval implementation |
| \`record.py\` | Event recording, thread-local sample ids, local and HTTP recorders |

## Why the design holds up

Evaluation logic and bookkeeping are separate. An eval author implements a single-sample method and never touches threads or log formatting. Because events carry the current sample id through a context variable, the same recorder can be used safely from a thread pool. \`Match\` is deliberately tiny, which makes it a good template for custom graders.

## What to notice as you read

- The registry is a dependency-injection mechanism. A registry entry can point at a class, a factory, or an alias, and tests can override entries without editing eval code.
- \`Match.run\` reports uncertainty, not just a mean. The bootstrap standard deviation is a first-class output.
- \`record_and_check_match\` records once and extracts correctness. Graders should not recompute accuracy themselves.
- Completion functions are normalized factories, so an eval can swap models by changing the registry configuration only.`,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    featured: true,
    sortOrder: 2,
    files: [
      {
        path: "evals/registry.py",
        title: "Registry: names to runnable objects",
        summary:
          "Loads YAML registry entries, resolves dotted names and aliases, builds completion function factories, and exposes get_eval and get_class.",
      },
      {
        path: "evals/base.py",
        title: "Specification dataclasses",
        summary:
          "Small dataclasses such as CompletionFnSpec, EvalSpec, and RunSpec describe what a registry entry means before anything executes.",
      },
      {
        path: "evals/eval.py",
        title: "Eval and SolverEval",
        summary:
          "The abstract eval interface plus eval_all_samples, which runs work in a thread pool with a per-sample recorder context. SolverEval deep-copies solvers per sample.",
      },
      {
        path: "evals/elsuite/basic/match.py",
        title: "Match: the smallest real eval",
        summary:
          "Validates input and ideal fields, calls the completion function, and records a checked match. Its run method computes accuracy and bootstrap uncertainty from events.",
      },
      {
        path: "evals/record.py",
        title: "RecorderBase and events",
        summary:
          "The event model and recording helpers, including context-variable sample ids, local and HTTP recorder implementations, and the top-level record_* functions.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "How does OpenAI Evals keep recorded events attributed to the right sample when samples run in a thread pool?",
        options: [
          "Each thread gets its own process and writes to a separate file",
          "The recorder wraps each sample with as_default_recorder(sample_id), which uses a context variable",
          "Events are recorded without sample ids and matched by timestamp",
          "Match passes a sample id directly into every record_* function",
        ],
        correctIndex: 1,
        explanation:
          "eval_all_samples runs each sample under as_default_recorder(sample_id). Recording helpers read current_sample_id() from a context variable, so parallel samples stay separated.",
      },
      {
        prompt:
          "What does Match.eval_sample require on each sample?",
        options: [
          "messages and tools",
          "prompt only",
          "input and ideal",
          "question and context",
        ],
        correctIndex: 2,
        explanation:
          "Match asserts that the sample has input and ideal fields, calls the completion function with the input, and compares the result to ideal through record_and_check_match.",
      },
      {
        prompt:
          "Besides mean accuracy, what additional statistic does Match.run compute from events?",
        options: [
          "A bootstrap standard deviation of accuracy",
          "The p-value of a t-test",
          "The median latency per token",
          "The total token cost across samples",
        ],
        correctIndex: 0,
        explanation:
          "Match.run calls get_accuracy and get_bootstrap_accuracy_std, giving a standard error estimate alongside the headline accuracy.",
      },
    ],
    topicSlugs: [
      "ai-engineer-data-and-evaluation-basics",
      "ai-engineer-llm-evaluation",
      "llm-engineer-llm-evaluation",
    ],
    mission: {
      title: "Write a custom eval and register it",
      brief:
        "Add a new exact-match style eval to a local OpenAI Evals checkout, register it in YAML, and run it against a small JSONL dataset of ten examples to reproduce an accuracy number.",
      steps: [
        "Create a dataset file with input and ideal fields for ten short classification prompts.",
        "Implement a custom Eval subclass that grades one sample and records a match event.",
        "Add registry YAML wiring the eval, a completion function, and a local run.",
        "Run the eval, read the recorded events, and report accuracy with its bootstrap standard deviation.",
      ],
      deliverable:
        "A custom eval class, a registry YAML entry, a JSONL dataset, and a terminal output showing accuracy plus bootstrap uncertainty.",
    },
  },
  {
    slug: "how-pgvector-stores-and-searches-vectors",
    title: "How pgvector stores and searches vectors inside Postgres",
    resourceSlug: "pgvector",
    excerpt:
      "See how a float array becomes a Postgres type, how distance operators map to C functions, and how HNSW builds a graph, flushes it to disk, and walks it during a nearest-neighbor scan.",
    architectureMarkdown: `pgvector is a compact example of extending a database instead of building one. The vector column type, the distance operators, and the HNSW index all live inside Postgres as ordinary extensions with well-defined hooks.

## The layers

1. \`sql/vector.sql\` declares the \`vector\` type, its input and output functions, the distance operators, casts, and the index access methods and operator classes. When you write \`ORDER BY embedding <=> $1\`, this file is what binds the operator to an index strategy.
2. \`src/vector.c\` implements the type. A stored vector is a varlena payload with a dimension header followed by float values. The file implements text and binary I/O, dimension checks, distance functions such as L2, inner product, cosine, and L1, and casts.
3. \`src/hnsw.c\` registers the HNSW index handler, parses reloptions like \`m\` and \`ef_construction\`, and exposes GUCs for runtime search behavior such as \`hnsw.ef_search\` and iterative scans.
4. \`src/hnswbuild.c\` builds the graph. It inserts each tuple into layers up to the tuple's level, links neighbors under the \`m\` limit, and maintains the entry point. Builds can run in parallel workers using shared memory and are flushed to disk when memory limits are reached.
5. \`src/hnswscan.c\` answers queries. It starts at the entry point, greedily descends upper layers, then runs a best-first search at layer 0 with a candidate queue sized by \`ef_search\`, returning the nearest tuples to the executor.

## A table of responsibilities

| File | Responsibility |
| --- | --- |
| \`vector.sql\` | SQL type, operators, casts, access methods, opclasses |
| \`vector.c\` | In-memory format and distance math |
| \`hnsw.c\` | Index handler, reloptions, GUCs |
| \`hnswbuild.c\` | Graph construction, parallelism, disk persistence |
| \`hnswscan.c\` | Entry point descent, layer-0 search, scan resumption |

## Why the design holds up

The type and the index are decoupled through operator classes. The same vector column can be indexed with HNSW or IVFFlat, and both reuse the distance functions in \`vector.c\` because the opclass binds SQL operators to support functions by name. The graph is stored as index tuples, so WAL, vacuum, and backups work the way Postgres expects.

## What to notice as you read

- Operators are not magic syntax. The operator classes in SQL choose which distance function an index uses for a given operator.
- The entry point is the only gateway into the graph. Search quality and latency are governed by how many layers are skipped and how wide the layer-0 candidate list grows.
- \`ef_search\` is a per-query trade between recall and work. It is a GUC, so a session or a query can tune it differently.
- Iterative scanning exists so a filtered query can keep pulling candidates instead of returning fewer rows than requested.`,
    difficulty: "advanced",
    estimatedMinutes: 35,
    featured: true,
    sortOrder: 3,
    files: [
      {
        path: "sql/vector.sql",
        title: "The SQL surface",
        summary:
          "Declares the vector type, I/O functions, distance operators, casts, and the HNSW and IVFFlat access methods with their operator classes.",
      },
      {
        path: "src/vector.c",
        title: "Value format and distance math",
        summary:
          "Implements vector_in, vector_out, binary send and receive, dimension checks, L2, inner product, cosine distance, and casts between representations.",
      },
      {
        path: "src/hnsw.c",
        title: "Index handler, options, and GUCs",
        summary:
          "Registers hnswhandler, defines reloptions like m and ef_construction, and exposes settings such as hnsw.ef_search and iterative scan controls.",
      },
      {
        path: "src/hnswbuild.c",
        title: "Building the graph",
        summary:
          "Inserts tuples into HNSW layers, manages neighbor lists and the entry point, coordinates parallel workers, and flushes in-memory graph state to disk.",
      },
      {
        path: "src/hnswscan.c",
        title: "Searching the graph",
        summary:
          "Descends from the entry point to layer 0, runs a best-first search bounded by ef_search, and supports resuming a scan for iterative results.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "In a pgvector HNSW index, how does the operator class connect a SQL operator like <=> to the index?",
        options: [
          "The executor recognizes the operator name at parse time",
          "The vector type stores a copy of every index",
          "The operator class binds the operator to support functions used by the access method",
          "The HNSW handler rewrites the query into a function call",
        ],
        correctIndex: 2,
        explanation:
          "The SQL operator class maps operators and support functions for an access method. That is why HNSW and IVFFlat can index the same type while sharing distance functions.",
      },
      {
        prompt:
          "What happens first when an HNSW search begins?",
        options: [
          "It scans every tuple in the table and sorts by distance",
          "It descends upper layers from the entry point before searching layer 0",
          "It loads the entire graph into shared memory",
          "It recomputes the graph level for each query vector",
        ],
        correctIndex: 1,
        explanation:
          "Search enters at the entry point, greedily descends through upper layers to narrow the region, then runs a wider best-first search at layer 0.",
      },
      {
        prompt:
          "Why can an HNSW build spill to disk instead of keeping everything in memory?",
        options: [
          "Graph tuples are written into index pages when the in-memory build area reaches its limit, so builds stay bounded by maintenance_work_mem",
          "Postgres compresses the graph into the vector column",
          "HNSW only builds at query time",
          "The graph is stored in a separate client cache",
        ],
        correctIndex: 0,
        explanation:
          "Build memory is bounded. When the in-memory graph area fills, hnswbuild materializes graph tuples to index pages and continues, which keeps large index builds feasible.",
      },
    ],
    topicSlugs: [
      "applied-ai-engineer-embeddings-and-vector-search",
      "applied-ai-engineer-rag-pipeline",
      "ai-engineer-rag-foundations",
    ],
    mission: {
      title: "Benchmark HNSW recall against exact search",
      brief:
        "Load a few thousand embeddings into Postgres with pgvector, build an HNSW index, and measure how ef_search changes recall and latency compared with an exact sequential scan.",
      steps: [
        "Create a table with a vector column sized to your embedding model and insert at least two thousand vectors.",
        "Run exact nearest-neighbor queries and save the top ten ids as ground truth for twenty query vectors.",
        "Build an HNSW index with cosine ops, then run the same queries with ef_search set to 10, 40, and 100.",
        "Compute recall against ground truth and plot or tabulate latency for each setting.",
      ],
      deliverable:
        "A SQL script and results table showing recall and latency for three ef_search values, with a one-paragraph recommendation for a production setting.",
    },
  },
  {
    slug: "how-llama-cpp-loads-and-runs-a-model",
    title: "How llama.cpp loads a GGUF model, builds a graph, and samples tokens",
    resourceSlug: "llama-cpp",
    excerpt:
      "Follow llama.cpp across five C++ files: GGUF loading and tensor creation, tokenizer families, the context execution loop, ggml graph construction, and the sampler chain that picks each next token.",
    architectureMarkdown: `llama.cpp runs language models on everything from laptops to phones. The codebase is large, but the inference path narrows to five concerns: load weights, turn text into tokens, build a compute graph, run it, and choose the next token.

## The path of one token

1. \`llama-model-loader.cpp\` opens a GGUF file or a split set of files, reads metadata and tensor descriptors, selects a backend buffer type for each weight, and creates tensors. Large weights can be mapped from disk and loaded on demand through \`load_data_range\` instead of up-front copies.
2. \`llama-vocab.cpp\` owns the vocabulary. It supports several tokenizer families, including SentencePiece, BPE, WordPiece, UGM, RWKV, and newer variants, each with its own session type. It converts text to tokens, tokens back to text, and token ids to pieces.
3. \`llama-context.cpp\` is the runtime. A decode call splits work into ubatches, applies the memory context for KV cache, builds or reuses a graph, allocates tensors with the backend scheduler, sets inputs, and computes. It also handles logits and embeddings for outputs.
4. \`llama-graph.cpp\` constructs the computation graph. Helpers add input embeddings, positions, attention masks, normalization, feed-forward blocks, and attention into a \`ggml\` context, then expand them into a forward graph.
5. \`llama-sampler.cpp\` implements a chain of small samplers. Each sampler can transform candidate token distributions and observe accepted tokens. The chain is built from pieces like top-k, top-p, temperature, repetition penalties, and grammar, then applied in order until a token is sampled.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`llama-model-loader.cpp\` | GGUF parsing, split files, weight tensors, backend buffers |
| \`llama-vocab.cpp\` | Tokenizer implementations, tokenize and detokenize |
| \`llama-context.cpp\` | Ubatch execution, graph reuse, allocations, outputs |
| \`llama-graph.cpp\` | ggml graph builders for transformer blocks |
| \`llama-sampler.cpp\` | Composable sampler chain and sampling implementations |

## Why the design holds up

The GGUF format carries both metadata and tensors, so loading is a single pass over a self-describing file. Tokenizers sit behind a common vocabulary interface, which lets model families keep their own preprocessing without changing the rest of the runtime. Graphs are rebuilt only when shape or inputs require it. Sampling is a chain rather than a pile of flags, so a feature like grammar-constrained output composes with temperature and top-p instead of duplicating them.

## What to notice as you read

- The loader is also a memory manager. Choosing buffer types and loading ranges is how a model that does not fit in RAM can still run.
- \`llama-context.cpp\` separates ubatch preparation from graph computation. That boundary is where KV cache and batching decisions meet the compute graph.
- \`llama-graph.cpp\` is model-architecture heavy. Read the helper names as a checklist of transformer components.
- Sampler order matters. Temperature scaling before top-p behaves differently from after, and the chain API makes that order explicit.`,
    difficulty: "advanced",
    estimatedMinutes: 45,
    featured: true,
    sortOrder: 4,
    files: [
      {
        path: "src/llama-model-loader.cpp",
        title: "GGUF loading and weight creation",
        summary:
          "Reads GGUF metadata and tensor descriptors, handles split files, creates tensors, picks backend buffer types, and loads weight ranges from disk.",
      },
      {
        path: "src/llama-vocab.cpp",
        title: "Tokenizer families behind one vocabulary",
        summary:
          "Implements SentencePiece, BPE, WordPiece, UGM, RWKV, and other tokenizer sessions, plus tokenize, detokenize, and token-to-piece conversion.",
      },
      {
        path: "src/llama-context.cpp",
        title: "The execution loop",
        summary:
          "Decode and encode paths slice work into ubatches, apply KV cache state, reuse or rebuild graphs, allocate with the backend scheduler, and compute outputs.",
      },
      {
        path: "src/llama-graph.cpp",
        title: "Building the ggml graph",
        summary:
          "Graph helper functions assemble embeddings, positions, masks, normalization, feed-forward, and attention tensors before expanding the forward graph.",
      },
      {
        path: "src/llama-sampler.cpp",
        title: "The sampler chain",
        summary:
          "Defines the sampler interface and implementations for greedy, random, top-k, top-p, temperature, penalties, and grammars, plus chain construction and sampling.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "What is the role of a sampler chain in llama.cpp?",
        options: [
          "It stores KV cache blocks for attention",
          "It applies ordered sampler stages that filter and reshape token probabilities before choosing one token",
          "It parses GGUF metadata into tensors",
          "It tokenizes the prompt using SentencePiece",
        ],
        correctIndex: 1,
        explanation:
          "Samplers are chained. Each stage transforms the candidate token data, and the chain applies them in order until one token is selected.",
      },
      {
        prompt:
          "Why does llama.cpp have several tokenizer session types in llama-vocab.cpp?",
        options: [
          "Because each backend device needs a different tokenizer",
          "Because GGUF stores tokens as images",
          "Because different model families use different tokenization algorithms with their own rules",
          "Because sampling only works after token strings are sorted",
        ],
        correctIndex: 2,
        explanation:
          "Models trained with SentencePiece, BPE, WordPiece, and other algorithms need different splitting and merge rules. The vocabulary interface hides that variety from the runtime.",
      },
      {
        prompt:
          "Which file is responsible for reusing or rebuilding a compute graph across decode calls?",
        options: [
          "src/llama-vocab.cpp",
          "src/llama-sampler.cpp",
          "src/llama-model-loader.cpp",
          "src/llama-context.cpp",
        ],
        correctIndex: 3,
        explanation:
          "llama-context.cpp owns execution state, including when an existing graph can be reused and when a new one must be built for a ubatch.",
      },
    ],
    topicSlugs: [
      "llm-engineer-local-inference",
      "ai-infra-local-edge",
      "llm-engineer-inference-optimization",
      "llm-engineer-tokenization",
    ],
    mission: {
      title: "Trace one generation through a small GGUF model",
      brief:
        "Run a small quantized model with llama.cpp and instrument or trace the path from prompt tokens to the sampled token, then compare sampling chains at fixed seeds.",
      steps: [
        "Download or convert a small GGUF model and print its metadata and tensor list.",
        "Tokenize a short prompt, print the token ids and pieces, and confirm the round trip through detokenization.",
        "Run with temperature 0 and a fixed seed, logging the logits summary or chosen token at each decode step.",
        "Run the same prompt with top-k plus top-p and compare the distribution of outputs across three seeds.",
      ],
      deliverable:
        "A short trace showing prompt token ids, per-step sampled tokens, and a comparison of greedy versus top-k plus top-p decoding on the same prompt.",
    },
  },
  {
    slug: "how-sglang-schedules-and-caches-llm-requests",
    title: "How SGLang schedules requests and shares KV cache",
    resourceSlug: "sglang",
    excerpt:
      "Open the SGLang serving loop: ScheduleBatch represents a forward pass, the scheduler admits and retracts requests, the radix cache shares prefixes across conversations, and a paged allocator hands out KV memory.",
    architectureMarkdown: `High-throughput LLM serving is mostly a scheduling and memory problem. SGLang's runtime answers two questions on every iteration: which requests go into the next forward batch, and which cached token prefixes can be reused so their KV work is not computed again.

## Five pieces of the serving loop

1. \`ScheduleBatch\` is the unit of work sent to the model worker. It holds the running requests, the forward mode, input token ids, KV pool indices, and sampling metadata. Methods prepare an extend batch, convert running work to decode, filter finished requests, merge batches, and retract requests when memory is tight.
2. \`SchedulePolicy\` names the admission orderings the scheduler can use, such as longest prefix match, depth-first weighting, highest response ratio next, shortest prefill first, and FCFS. The policy object ranks waiting requests; the scheduler asks its planner for the next batch.
3. \`Scheduler\` is the control loop. It receives requests, asks for the next batch, runs it through the model worker, processes outputs, streams tokens back, and handles aborts. It also runs either a normal or an overlap event loop, depending on whether launch and result processing are pipelined.
4. \`RadixCache\` stores KV indices in a radix tree keyed by token sequences. \`match_prefix\` finds the longest cached prefix for an incoming request, \`insert\` records newly computed KV indices, and \`evict\` releases least useful leaves. Extra keys keep cache entries in separate namespaces.
5. \`PagedTokenToKVPoolAllocator\` manages KV memory in fixed pages. Extend allocations need contiguous runs for new prompt tokens, decode allocations need one page at a time, and freed pages return to a pool for reuse.

## A table of responsibilities

| Layer | File | Job |
| --- | --- | --- |
| Batch | \`schedule_batch.py\` | Shape requests into one forward pass |
| Policy | \`schedule_policies/policy.py\` | Name the waiting-request ranking strategies |
| Control | \`scheduler.py\` | Admit, run, retract, stream, repeat |
| Prefix reuse | \`mem_cache/radix_cache.py\` | Match and store shared KV prefixes |
| Memory | \`mem_cache/allocator/paged.py\` | Allocate and free KV pages |

## Why the design holds up

Scheduling policy and batch mechanics are separated, so a new ordering strategy does not change how batches are prepared. Prefix caching works at token granularity in a radix tree, so shared system prompts or multi-turn conversation histories become shared KV pages. Paging prevents fragmentation, and the allocator can report available and evictable memory so the scheduler can decide when to retract before it runs out.

## What to notice as you read

- Prefix matching is longest-prefix matching, not full-sequence matching. A new conversation that starts with your system prompt can reuse that cached prefix.
- \`extra_key\` namespaces the cache. Adapters or tenants can be kept from sharing prefix nodes even with identical token ids.
- The scheduler reacts to memory pressure by retracting requests rather than failing. Prefill priority versus decode priority is a latency decision made here.
- Page size trades internal fragmentation and table size against prefix reuse granularity.`,
    difficulty: "advanced",
    estimatedMinutes: 45,
    featured: true,
    sortOrder: 5,
    files: [
      {
        path: "python/sglang/srt/managers/schedule_batch.py",
        title: "ScheduleBatch: the forward pass as data",
        summary:
          "The batch struct and its preparation methods: prepare_for_extend, prepare_for_decode, filter_batch, merge_batch, and retraction helpers for memory pressure.",
      },
      {
        path: "python/sglang/srt/managers/schedule_policies/policy.py",
        title: "Scheduling policy options",
        summary:
          "The SchedulePolicy enum names the strategies the scheduler can rank waiting requests with, from longest prefix match to FCFS, shortest prefill first, and HRRN.",
      },
      {
        path: "python/sglang/srt/managers/scheduler.py",
        title: "The scheduler control loop",
        summary:
          "The Scheduler class initializes memory pools and the planner, then runs normal or overlap event loops that admit batches, execute them, process results, and stream tokens.",
      },
      {
        path: "python/sglang/srt/mem_cache/radix_cache.py",
        title: "RadixCache: prefix reuse in a tree",
        summary:
          "RadixKey and TreeNode define the tree. match_prefix finds the longest shared prefix, insert stores KV indices, and evict frees cached leaves under pressure.",
      },
      {
        path: "python/sglang/srt/mem_cache/allocator/paged.py",
        title: "The paged KV allocator",
        summary:
          "PagedTokenToKVPoolAllocator tracks free and used pages, provides alloc_extend and alloc_decode, returns pages on free, and reports available capacity.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "Two requests start with the same 500-token system prompt. Which mechanism avoids recomputing those 500 tokens?",
        options: [
          "RadixCache match_prefix finds the shared prefix and reuses its KV indices",
          "ScheduleBatch duplicates the prompt into a larger batch",
          "The scheduler lowers temperature for the second request",
          "Event loops overwrite the first request's outputs",
        ],
        correctIndex: 0,
        explanation:
          "RadixCache matches the longest cached token prefix and returns cached KV indices, so the shared system prompt is not prefilled again.",
      },
      {
        prompt:
          "What is ScheduleBatch.prepare_for_decode mainly responsible for?",
        options: [
          "Loading model weights from disk",
          "Choosing which waiting request has the longest prefix",
          "Deciding the sampler grammar for each request",
          "Turning running requests into a batch that generates the next token, including allocating KV space for it",
        ],
        correctIndex: 3,
        explanation:
          "prepare_for_decode prepares the running batch for a decode step, reserving the KV slots each request needs to write its next token's key and value.",
      },
      {
        prompt:
          "Why would a request be retracted by the scheduler?",
        options: [
          "Its prompt contained an unknown token",
          "The batch ran out of KV memory and the scheduler needs to reduce or pause running work",
          "Its sampling temperature was set to zero",
          "The radix tree matched a prefix that was too long",
        ],
        correctIndex: 1,
        explanation:
          "Retraction is a memory-pressure response. When KV pages are scarce, running requests may be retracted so the scheduler can continue with a batch that fits.",
      },
    ],
    topicSlugs: [
      "ai-infra-batching-kv-cache",
      "llm-engineer-serving-engines",
      "ai-infra-inference-workloads",
      "llm-engineer-inference-optimization",
    ],
    mission: {
      title: "Measure prefix-cache reuse in SGLang",
      brief:
        "Start a local SGLang server, send three groups of requests that share system prompts of different lengths, and use cache and throughput metrics to show how much work prefix matching saves.",
      steps: [
        "Launch SGLang with a small model and prefix caching enabled, and record baseline throughput with unique prompts.",
        "Send a batch of prompts that share a 1,000-token prefix and compare time to first token against the unique prompts.",
        "Run a multi-turn conversation where each turn grows the shared prefix, and inspect cache hit metrics between turns.",
        "Vary page size or cache capacity, repeat the shared-prefix test, and note where reuse degrades.",
      ],
      deliverable:
        "A metrics table comparing unique prompts, shared-prefix prompts, and multi-turn prompts, plus a short explanation tied to RadixCache and the allocator.",
    },
  },
  {
    slug: "how-langfuse-ingests-llm-traces",
    title: "How Langfuse ingests an LLM trace from SDK event to queue",
    resourceSlug: "langfuse",
    excerpt:
      "Trace an observability event through Langfuse: shared domain schemas define traces and observations, the public ingestion endpoint authorizes a batch, processEventBatch validates and groups events, and a worker queue drains them into storage.",
    architectureMarkdown: `Langfuse is an observability backend for LLM applications. Its job is to accept high-volume trace and observation events from SDKs and OpenTelemetry, keep them intact, and make them queryable. The path from HTTP request to background worker is clearer than most.

## The ingestion path

1. The domain schemas in \`traces.ts\` and \`observations.ts\` define the shared vocabulary. A \`TraceDomain\` carries a trace id, name, timestamp, environment, tags, input, output, metadata, session, user, and project. An observation adds a type such as \`SPAN\`, \`EVENT\`, or \`GENERATION\`, timing, cost and usage fields, model data, and parent relationships.
2. \`isGenerationLike\` classifies observation types that can carry model-style input and output. Generations, agents, tools, chains, retrievers, evaluators, embeddings, and guardrails count as generation-like so the same rendering and metric code can treat them consistently.
3. \`ingestion.ts\` is the public \`POST /api/public/ingestion\` endpoint. It authenticates the project, checks ingestion authorization, optionally filters batches that should only contain events, and then hands the batch to \`processEventBatch\`. It returns a per-event success and error summary rather than failing the whole batch on one bad record.
4. \`processEventBatch.ts\` validates every event with Zod, separates invalid entries, drops SDK log events after logging them, sorts the batch so project and entity events are processed in a safe order, groups events by body id, writes blobs, and enqueues work.
5. \`ingestionQueue.ts\` in the worker consumes jobs. The processor checks a seen-event cache, can redirect noisy projects to a secondary queue, creates ClickHouse write clients, and persists the queued events.

## A table of responsibilities

| Layer | File | Job |
| --- | --- | --- |
| Trace shape | \`domain/traces.ts\` | Zod schema for trace records |
| Observation shape | \`domain/observations.ts\` | Types, levels, usage, model call fields |
| Public API | \`api/public/ingestion.ts\` | Auth, request parsing, batch filtering |
| Batch processor | \`ingestion/processEventBatch.ts\` | Validation, sorting, grouping, enqueue |
| Worker | \`queues/ingestionQueue.ts\` | Queue consumer and storage writes |

## Why the design holds up

The API is asynchronous. Accepting a batch validates shape and authorization, but storage happens in a worker, so traffic spikes do not block SDK callers. Per-event results let clients know exactly which spans were rejected. Shared domain schemas mean the web API, workers, and frontend agree on field names. Ordering matters because a generation must not arrive before its trace exists, which is why batches are sorted rather than processed in arrival order.

## What to notice as you read

- The API returns a 207 response with successes and errors for each event. Partial failure is a first-class outcome.
- \`isGenerationLike\` is about UI and feature behavior, not just a type check. It drives which observations get model-specific panels.
- The worker is idempotence-aware. Seen-event caching protects against duplicate delivery from the queue.
- Events carry both a project id and a user or session id, so traces can be grouped without joining back to application tables.`,
    difficulty: "intermediate",
    estimatedMinutes: 35,
    featured: true,
    sortOrder: 6,
    files: [
      {
        path: "packages/shared/src/domain/traces.ts",
        title: "TraceDomain: the shared trace contract",
        summary:
          "A Zod schema for trace records: identity, timestamps, environment, tags, input and output payloads, metadata, session, user, and project.",
      },
      {
        path: "packages/shared/src/domain/observations.ts",
        title: "Observation types and schemas",
        summary:
          "Defines observation type and level enums, the full observation schema with timing, cost, and usage fields, and isGenerationLike for model-bearing types.",
      },
      {
        path: "web/src/pages/api/public/ingestion.ts",
        title: "The public ingestion endpoint",
        summary:
          "Authenticates the project, parses the batch request, applies events-only or cutoff filters, calls processEventBatch, and returns per-event outcomes.",
      },
      {
        path: "packages/shared/src/server/ingestion/processEventBatch.ts",
        title: "Validation, ordering, and enqueue",
        summary:
          "Zod-validates each event, drops SDK logs, sorts the batch into a safe order, groups events by entity body id, and enqueues grouped work.",
      },
      {
        path: "worker/src/queues/ingestionQueue.ts",
        title: "The ingestion queue processor",
        summary:
          "Consumes queued events, checks a recent-event cache, supports secondary queue redirection, and writes through ClickHouse and blob storage clients.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "Why does processEventBatch sort the batch before enqueuing?",
        options: [
          "To make the JSON response alphabetically ordered",
          "To compress identical payloads together",
          "So entity events such as traces are created before the observations that reference them",
          "To reduce the number of Zod schema instances",
        ],
        correctIndex: 2,
        explanation:
          "Sorting establishes a safe processing order across event types, so a generation or span is not persisted ahead of the trace it belongs to.",
      },
      {
        prompt:
          "What does the public ingestion endpoint return when some events fail validation?",
        options: [
          "A 207 style per-event result listing successes and errors",
          "An empty 204 with no detail",
          "A single 500 that discards the batch",
          "Only the first error, with all other events silently accepted",
        ],
        correctIndex: 0,
        explanation:
          "Ingestion is built for partial success. The response reports each event's status so SDKs can retry only what failed.",
      },
      {
        prompt:
          "Which observation types does isGenerationLike treat as generation-like?",
        options: [
          "Only GENERATION",
          "Only GENERATION and EVENT",
          "SPAN and EVENT only",
          "GENERATION plus agent, tool, chain, retriever, evaluator, embedding, and guardrail types",
        ],
        correctIndex: 3,
        explanation:
          "isGenerationLike covers a list of model-bearing observation types, not just GENERATION, so shared rendering and analytics apply across them.",
      },
    ],
    topicSlugs: [
      "ai-engineer-observability-and-tracing",
      "applied-ai-engineer-observability",
      "llm-engineer-llmops",
      "ai-infra-observability",
    ],
    mission: {
      title: "Send and inspect a real trace through Langfuse ingestion",
      brief:
        "Instrument a tiny two-step LLM call with Langfuse, then inspect the resulting trace, spans, and generation usage. Finish by sending one valid and one invalid event directly to the ingestion endpoint.",
      steps: [
        "Start Langfuse locally or point the SDK at a project you control, and create a trace for a question-answering request.",
        "Add a retrieval span, a generation observation with model and usage fields, and a score event with a short tag.",
        "Verify in the UI that the nested observations appear under their parent trace with correct timing and levels.",
        "POST a two-event batch to the ingestion endpoint where one event lacks a required field, and confirm the response reports one success and one error.",
      ],
      deliverable:
        "A trace link or screenshot of the nested observations plus the ingestion API response showing per-event success and error handling.",
    },
  },
  {
    slug: "how-e2b-launches-and-controls-a-sandbox",
    title: "How E2B launches a sandbox and streams a command",
    resourceSlug: "e2b",
    excerpt:
      "Follow an E2B sandbox from the OpenAPI control plane to the gRPC process service inside it: the client binds connection options, Sandbox manages lifecycle, and Commands streams process I/O.",
    architectureMarkdown: `E2B gives agents a disposable computer. The codebase splits cleanly into a control plane for sandbox lifecycle and an in-sandbox agent, envd, that executes processes and moves files. Reading the OpenAPI spec, the process proto, and the JavaScript SDK together shows how those halves meet.

## Two planes and a client

1. \`spec/openapi.yml\` is the contract for the control plane. It describes the REST endpoints for creating, listing, connecting to, pausing, and killing sandboxes, plus templates, snapshots, and other resources. The SDK's \`Sandbox\` methods map directly onto these routes.
2. \`spec/envd/process/process.proto\` defines the in-sandbox process service. It declares messages and RPCs for starting a process, connecting to its streams, sending input, and delivering signals. That service is what makes a command feel local even though it runs on a remote VM.
3. \`client.ts\` implements the \`E2B\` client. It copies connection options such as API key and domain, drops a per-request abort signal, and returns resource classes bound to those defaults. Multiple clients can coexist without leaking configuration.
4. \`sandbox/index.ts\` defines the \`Sandbox\` resource. It creates or connects to a sandbox, exposes filesystem and command interfaces, manages timeouts and metadata, supports pause, resume, fork, snapshot, and kill, and builds envd connection details.
5. \`sandbox/commands/index.ts\` implements \`Commands\`. Running a command starts a process through envd, streams stdout and stderr chunks, forwards stdin, waits for an exit code, and supports killing or listing processes.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`openapi.yml\` | Control-plane REST contract for sandbox lifecycle |
| \`process.proto\` | envd process RPCs, streaming, and signals |
| \`client.ts\` | Connection options bound to resource classes |
| \`sandbox/index.ts\` | Sandbox lifecycle, filesystem, envd connection |
| \`commands/index.ts\` | Process launch, streaming I/O, stdin, kill, list |

## Why the design holds up

Splitting control plane and data plane is the key decision. Creating a sandbox is an ordinary HTTPS API call. Running a command is a long-lived stream handled by envd inside the VM, so output can flow incrementally and processes can outlive a single HTTP request. The SDK mirrors that split: \`Sandbox\` talks to the control plane while \`Commands\` talks to envd.

## What to notice as you read

- The OpenAPI spec is the source of truth for the REST API. SDK methods are thin wrappers over documented operations.
- \`DEFAULT_SHELL\` in the commands module shows how a command string becomes argv for bash. Understanding that explains quoting behavior.
- A command result is not just a string. Streaming callbacks receive output chunks as they arrive, while the final result carries stdout, stderr, and exit code.
- Signals and stdin travel over the same process connection, which is why closing stdin is an explicit operation.`,
    difficulty: "intermediate",
    estimatedMinutes: 35,
    featured: true,
    sortOrder: 7,
    files: [
      {
        path: "spec/openapi.yml",
        title: "The control-plane REST contract",
        summary:
          "OpenAPI paths and schemas for sandboxes, templates, and related resources. Read the sandbox lifecycle endpoints first to map SDK calls to HTTP routes.",
      },
      {
        path: "spec/envd/process/process.proto",
        title: "The envd process protocol",
        summary:
          "Protobuf definitions for starting and controlling processes inside a sandbox, including streaming input and output and the signal enum.",
      },
      {
        path: "packages/js-sdk/src/client.ts",
        title: "The E2B client",
        summary:
          "A small class that binds connection options and exposes Sandbox, Volume, Template, and Secret classes that inherit those defaults without sharing mutable state.",
      },
      {
        path: "packages/js-sdk/src/sandbox/index.ts",
        title: "Sandbox lifecycle and interfaces",
        summary:
          "The Sandbox class: create and connect, filesystem and commands accessors, timeout management, pause, fork, snapshot, kill, and envd connection details.",
      },
      {
        path: "packages/js-sdk/src/sandbox/commands/index.ts",
        title: "Running and streaming commands",
        summary:
          "The Commands class: launches processes with a shell, streams stdout and stderr, sends stdin, closes input, kills processes, and lists running processes.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "Which two files best represent E2B's control plane and its in-sandbox data plane?",
        options: [
          "client.ts for the data plane and openapi.yml for the control plane",
          "openapi.yml for the control plane and process.proto for the in-sandbox process service",
          "process.proto for both planes",
          "sandbox/index.ts for the control plane and client.ts for the data plane",
        ],
        correctIndex: 1,
        explanation:
          "openapi.yml documents the REST API used to create and manage sandboxes. process.proto defines envd's process RPCs that run commands inside the sandbox.",
      },
      {
        prompt:
          "What does the E2B client constructor do with options passed to it?",
        options: [
          "Stores them globally so every SDK instance shares the same key",
          "Writes them to environment variables",
          "Copies them, drops signal, and binds them to subclassed resource classes",
          "Sends them immediately to create a sandbox",
        ],
        correctIndex: 2,
        explanation:
          "The client copies options, removes the per-request abort signal, and creates Sandbox, Volume, Template, and Secret subclasses whose static methods use those bound defaults.",
      },
      {
        prompt:
          "How does the Commands class handle output from a command that runs for several seconds?",
        options: [
          "It streams stdout and stderr chunks through callbacks or a stream as the process runs, then returns exit code and collected output",
          "It buffers everything and only returns after the sandbox is killed",
          "It polls the control-plane OpenAPI endpoint once per second",
          "It writes output only to the filesystem for later download",
        ],
        correctIndex: 0,
        explanation:
          "Command execution connects to envd's process stream, so output can be delivered incrementally while the final result still reports stdout, stderr, and the exit code.",
      },
    ],
    topicSlugs: [
      "agent-engineer-sandboxes",
      "agent-engineer-durable-execution",
      "ai-infra-security-isolation",
      "agent-engineer-security",
    ],
    mission: {
      title: "Build a sandboxed code runner with a timeout and audit log",
      brief:
        "Use the E2B SDK to create a sandbox, run a short Python script that accepts stdin, stream its output, and guarantee cleanup even when the script exceeds its timeout.",
      steps: [
        "Create a sandbox, run a one-line command that prints its working directory and Python version, and save the output.",
        "Run a script that reads a name from stdin, prints a greeting, and writes a file into the sandbox filesystem.",
        "Start a long-running command, stream its output, then kill it and confirm the exit status is reported.",
        "Wrap the run in try/finally that always kills the sandbox, and log sandbox id, commands, duration, and cleanup outcome.",
      ],
      deliverable:
        "A runnable script with streamed command output, a stdin interaction, a forced timeout or kill path, and proof that the sandbox was terminated.",
    },
  },
  {
    slug: "how-mcp-reference-servers-expose-tools",
    title: "How MCP reference servers expose tools, resources, and safety rails",
    resourceSlug: "mcp-servers",
    excerpt:
      "Compare three reference MCP servers: the everything server registers the full protocol surface, the filesystem server guards paths before touching disk, and the sequential thinking server keeps state across tool calls.",
    architectureMarkdown: `The Model Context Protocol gives models a standard way to call tools and read context. The reference servers are small enough to read in an afternoon, and together they show the three jobs an MCP server usually has: advertise capabilities, enforce safety, and manage state between calls.

## Three servers, three lessons

1. The **everything** server is a protocol showcase. Its launcher in \`src/everything/index.ts\` picks a transport from the first argument, dynamically imports only that transport, and starts the server. The factory in \`src/everything/server/index.ts\` builds an \`McpServer\`, advertises tools, resources, prompts, and logging, registers handlers for each, and returns a cleanup function tied to the connection lifetime.
2. The **filesystem** server is a safety lesson. \`src/filesystem/index.ts\` parses CLI arguments for allowed directories and modes such as read-only or root confinement, resolves those roots, and connects the server over stdio or HTTP. Before any file operation runs, \`path-validation.ts\` checks the requested path.
3. The **sequential thinking** server is a state lesson. \`createServer\` registers one tool, \`sequentialthinking\`, with a rich input schema: a thought, its number, an estimated total, revision flags, and branch identifiers. The server keeps thought history and named branches in memory per connection, then returns structured content describing where the reasoning stands.
4. Path validation is not a simple string prefix check. It normalizes and resolves paths, rejects null bytes, catches Windows alternate data streams, reserved device names, and trailing dots or spaces, then checks that the canonical path sits inside one allowed directory.
5. The thinking tool is intentionally not read-only or idempotent. Each call appends to history, and a branching call also updates a named branch. Its annotations tell clients that repeated calls change server state.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`everything/index.ts\` | Launcher, transport selection, entry-point guard |
| \`everything/server/index.ts\` | Full MCP capability registration and cleanup |
| \`filesystem/index.ts\` | CLI modes, allowed roots, transport startup |
| \`filesystem/path-validation.ts\` | Canonical path containment and platform guards |
| \`sequentialthinking/index.ts\` | Tool schema, thought history, branches, output |

## Why the design holds up

Each server keeps the protocol layer thin and puts its real logic in a factory or validation function that can be tested without spawning a transport. The entry-point guard lets tests import a server module without accidentally starting stdio. Tool annotations declare side effects honestly, so a client can decide whether to ask for confirmation before calling a tool.

## What to notice as you read

- MCP tools have an input schema and an output schema. The sequential thinking server returns both human-readable text and structured content, which is much easier for clients to consume reliably.
- The filesystem server's security depends on canonicalization. Symlinks, Windows device names, and path traversal are all variations of the same escape attempt.
- The everything server's cleanup function matters for long-lived connections. Subscriptions and timers are released when the connection ends.
- Dynamic imports in the launcher keep unused transports from initializing, which avoids starting HTTP listeners during a stdio run.`,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    featured: true,
    sortOrder: 8,
    files: [
      {
        path: "src/everything/index.ts",
        title: "The everything launcher",
        summary:
          "Chooses stdio, SSE, or streamable HTTP from a CLI argument, imports the matching transport dynamically, and guards execution with an entry-point check.",
      },
      {
        path: "src/everything/server/index.ts",
        title: "createServer and the full protocol surface",
        summary:
          "Builds an McpServer, declares capabilities, registers tools, resources, prompts, and logging handlers, and returns a cleanup callback for the connection.",
      },
      {
        path: "src/filesystem/index.ts",
        title: "Filesystem server startup and modes",
        summary:
          "Parses transport and access flags, resolves allowed directories, configures read-only or confined modes, and connects the server to the chosen transport.",
      },
      {
        path: "src/filesystem/path-validation.ts",
        title: "Path containment and platform traps",
        summary:
          "Normalizes and checks requested paths against allowed roots, rejecting null bytes, alternate data streams, reserved Windows device names, and trailing dot or space components.",
      },
      {
        path: "src/sequentialthinking/index.ts",
        title: "The sequential thinking tool",
        summary:
          "Registers a single stateful tool with a detailed schema for thoughts, revisions, and branches, validates input, updates history, and returns structured progress.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "Why does the filesystem server validate paths with normalization instead of checking whether a string starts with an allowed directory?",
        options: [
          "Because prefix checks are slower",
          "Because normalization resolves traversal, symlink, and platform-specific forms that could otherwise escape an allowed directory",
          "Because MCP clients require absolute paths only on Linux",
          "Because the server stores files in memory",
        ],
        correctIndex: 1,
        explanation:
          "Path escapes come in many forms: parent segments, extra separators, Windows device names, and alternate data streams. Canonical resolution plus containment closes those gaps.",
      },
      {
        prompt:
          "What state does the sequential thinking server keep across tool calls?",
        options: [
          "A vector database of all documents in the workspace",
          "A list of connected MCP clients",
          "The thought history and named branches for the connection",
          "The filesystem allowlist parsed from CLI arguments",
        ],
        correctIndex: 2,
        explanation:
          "Each sequentialthinking call appends a thought to history, and branching calls also record thoughts under a branch id. The result reports history length and available branches.",
      },
      {
        prompt:
          "Why do the server entry points export a function and guard startup with an entry-point check?",
        options: [
          "So tests can import and call the server factory without starting a transport on process stdio",
          "So the server can run inside a browser",
          "To make the server stateless",
          "To avoid registering tool schemas",
        ],
        correctIndex: 0,
        explanation:
          "Importing a module should not have the side effect of binding stdio or starting a listener. Tests can call createServer or main directly, while running the file as a script starts the real transport.",
      },
    ],
    topicSlugs: [
      "agent-engineer-mcp-integration",
      "applied-ai-engineer-mcp-integration",
      "agent-engineer-tool-contracts",
    ],
    mission: {
      title: "Write a safe MCP server with one stateful tool",
      brief:
        "Build a small MCP server that exposes a notes workspace inside one allowed directory, validates every path, and offers a stateful outline tool that refines a plan step by step.",
      steps: [
        "Create a server that accepts one allowed directory and rejects any read or write path outside it, including parent traversal and symlink escapes.",
        "Register two tools: one that reads a note and one that appends a bullet to a note only when the path is valid.",
        "Register a stateful planning tool that tracks steps, supports revisions, and returns structured progress like nextStepNeeded and history length.",
        "Test it with an MCP client over stdio, and show the error returned when a tool asks for ../outside.txt.",
      ],
      deliverable:
        "A working MCP server with path containment tests, a stateful tool schema, and a client transcript showing both a successful call and a rejected escape attempt.",
    },
  },
  {
    slug: "how-langgraph-checkpoints-and-resumes-an-agent",
    title: "How LangGraph runs a graph and checkpoints every step",
    resourceSlug: "langgraph",
    excerpt:
      "Read LangGraph from graph definition to durable run: StateGraph compiles channels, Pregel schedules tasks, apply_writes updates channel versions, the loop checkpoints each superstep, and the saver persists resumable state.",
    architectureMarkdown: `LangGraph makes an agent look like a graph, but its real subject is durable execution. The graph definition is the easy part. The interesting machinery is how a step is scheduled, how state updates are applied deterministically, and how each step can be saved and resumed.

## From StateGraph to a saved checkpoint

1. \`StateGraph\` collects nodes, edges, and state schema. When compiled, it inspects the state annotations and creates channels: one per state key, with reducers such as append or add represented by channel classes. Conditional edges attach routing functions that decide which node runs next.
2. \`Pregel\` is the compiled runtime in \`pregel/main.py\`. It accepts input, merges configuration, loads the latest checkpoint when a thread id is supplied, runs supersteps, and streams updates or final state. It owns the checkpointer and store integrations.
3. \`_algo.py\` turns channel versions into tasks. \`apply_writes\` consumes writes from finished tasks, updates channel values and versions, marks which channels changed, and determines which nodes are triggered. \`prepare_next_tasks\` builds the next set of \`PregelTask\` objects from those triggers.
4. \`_loop.py\` is the superstep loop. Each tick reads the current checkpoint, prepares tasks, runs node functions (possibly concurrently), writes results, then saves a new checkpoint and its pending writes. On interrupts or failures it can stop and persist enough state to resume later.
5. \`BaseCheckpointSaver\` is the persistence contract. \`Checkpoint\` records channel values, channel versions, and versions seen by each node. A \`CheckpointTuple\` pairs a checkpoint with its config, metadata, parent config, and pending writes. Savers implement \`get_tuple\`, \`list\`, \`put\`, \`put_writes\`, and thread utilities.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`graph/state.py\` | Build nodes and edges, compile to channels and Pregel |
| \`pregel/main.py\` | Public runtime: invoke, stream, config, checkpoint setup |
| \`pregel/_algo.py\` | Apply writes, trigger nodes, prepare tasks |
| \`pregel/_loop.py\` | Superstep tick, execute tasks, persist progress |
| \`checkpoint/base\` | Checkpoint format and BaseCheckpointSaver interface |

## Why the design holds up

Channels are the unit of state change. Nodes do not mutate a shared dictionary directly; they return writes, and the runtime applies them in a deterministic order sorted by task path. That ordering is what makes parallel branches replayable. Versions track which nodes have seen which values, so a node only reruns when its inputs actually change. Because saves happen at superstep boundaries and pending writes are recorded alongside the checkpoint, a process crash or an explicit interrupt can resume without repeating completed nodes.

## What to notice as you read

- Read \`_get_channels\` to understand how a plain Python state type becomes reducer channels. A list annotation with an append reducer becomes a channel that merges values instead of overwriting.
- \`apply_writes\` sorts tasks by path before applying writes. Determinism in parallel execution depends on that sort.
- \`versions_seen\` is the trigger bookkeeping. If a channel version is newer than what a node has seen, that node becomes eligible to run.
- Checkpoints store both values and pending writes. Durable resume needs both, not just the state snapshot.`,
    difficulty: "advanced",
    estimatedMinutes: 45,
    featured: true,
    sortOrder: 9,
    files: [
      {
        path: "libs/langgraph/langgraph/graph/state.py",
        title: "StateGraph and compilation",
        summary:
          "The graph builder: node and edge registration, conditional routing, schema inspection, and compiling into channels plus a Pregel runtime.",
      },
      {
        path: "libs/langgraph/langgraph/pregel/main.py",
        title: "Pregel: the compiled runtime",
        summary:
          "Invoke and stream entry points, configuration and checkpoint resolution, step execution coordination, and how the runtime exposes interrupts and state history.",
      },
      {
        path: "libs/langgraph/langgraph/pregel/_algo.py",
        title: "Applying writes and preparing tasks",
        summary:
          "apply_writes merges task outputs into channels and versions. prepare_next_tasks turns updated channels and triggers into the next set of runnable tasks.",
      },
      {
        path: "libs/langgraph/langgraph/pregel/_loop.py",
        title: "The superstep loop",
        summary:
          "PregelLoop ticks through supersteps: load checkpoint, run tasks, apply writes, save a new checkpoint, and handle interrupts and pending writes.",
      },
      {
        path: "libs/checkpoint/langgraph/checkpoint/base/__init__.py",
        title: "Checkpoint format and saver contract",
        summary:
          "Checkpoint and CheckpointTuple definitions plus the BaseCheckpointSaver methods that storage backends implement for durable, resumable runs.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "What makes a node eligible to run in the next superstep?",
        options: [
          "Its name appears in the previous checkpoint's metadata",
          "A channel it subscribes to has a version that the node has not seen yet",
          "The client calls invoke again with the same input",
          "The checkpoint saver returns a new thread id",
        ],
        correctIndex: 1,
        explanation:
          "Each checkpoint tracks channel versions and versions_seen per node. A trigger fires when a channel version is newer than the version that node last observed.",
      },
      {
        prompt:
          "Why does apply_writes sort tasks by path before applying their writes?",
        options: [
          "To keep write application deterministic when parallel tasks finish in any order",
          "To reduce the size of the checkpoint",
          "To prevent channels from having versions",
          "To bypass the checkpointer for parallel branches",
        ],
        correctIndex: 0,
        explanation:
          "Parallel tasks can finish in arbitrary order. Sorting by task path gives a stable application order, which keeps reducers and resulting checkpoint state reproducible.",
      },
      {
        prompt:
          "What must a saver persist for a run to resume correctly after an interrupt?",
        options: [
          "Only the final graph output",
          "Only the channel values and nothing else",
          "The Python objects for all nodes and edges",
          "The checkpoint with channel values and versions, plus pending writes and its config metadata",
        ],
        correctIndex: 3,
        explanation:
          "CheckpointTuple carries the checkpoint, config, metadata, parent config, and pending writes. Resume needs the versions to know what ran and pending writes to finish partially recorded work.",
      },
    ],
    topicSlugs: [
      "agent-engineer-durable-execution",
      "agent-engineer-orchestration",
      "agent-engineer-agent-loop",
      "agent-engineer-memory-state",
    ],
    mission: {
      title: "Build a resumable approval workflow and inspect its checkpoints",
      brief:
        "Create a LangGraph graph with a research node, a human approval interrupt, and a publish node backed by a SQLite checkpointer. Stop at the interrupt, inspect stored checkpoints, then resume the same thread.",
      steps: [
        "Define a state schema with a list reducer for notes plus status and approved fields, and build a three-node graph.",
        "Compile with a SQLite checkpointer and run the graph with a thread id, interrupting before the publish node.",
        "List checkpoints for the thread and print channel values, versions, and pending writes at the interrupt.",
        "Resume the thread with an approval update and confirm the publish node runs once without re-running research.",
      ],
      deliverable:
        "A runnable graph script, a checkpoint listing for the paused and resumed thread, and a short note explaining how versions_seen prevented duplicate work.",
    },
  },
  {
    slug: "how-pydantic-ai-runs-a-typed-agent-loop",
    title: "How Pydantic AI runs a typed agent loop",
    resourceSlug: "pydantic-ai",
    excerpt:
      "Follow Pydantic AI from typed message parts and tool validation to the agent graph: a prompt node calls the model, a request node and tool node loop until validation passes, and the Model interface keeps providers swappable.",
    architectureMarkdown: `Pydantic AI brings type safety to agent loops. The model's outputs, the tool arguments, and the final answer are all validated against schemas. The architecture is a small state machine spread across four files, with a provider abstraction behind it.

## The graph at a glance

1. \`messages.py\` defines the conversation vocabulary. A \`ModelRequest\` holds request parts such as \`SystemPromptPart\` and \`UserPromptPart\`; a \`ModelResponse\` holds response parts such as \`TextPart\`, \`ThinkingPart\`, and \`ToolCallPart\`. Tool results and retries are modeled as their own part types, so every message is structured data instead of raw provider JSON.
2. \`tools.py\` defines \`Tool\`. A tool carries a name, description, argument schema, and function. Before a run it can produce a \`ToolDefinition\` for the model. At call time it validates the model's arguments against the schema, invokes the function with a run context, and turns validation failures into a retry prompt the model can correct.
3. \`_agent_graph.py\` builds the execution graph. \`build_agent_graph\` wires a \`UserPromptNode\`, a \`ModelRequestNode\`, a \`CallToolsNode\`, and a final result node. The prompt node assembles instructions and history, the request node calls the model, and the tool node runs requested tools or returns the final validated output. If the model calls tools, control loops back to the request node.
4. \`agent/__init__.py\` defines the \`Agent\` facade. It stores instructions, model, tools, output type, and dependency type, then exposes \`run\`, \`run_sync\`, \`run_stream\`, and \`iter\`. A run resolves the model and tools, builds the graph run context, and returns an \`AgentRunResult\` with output, messages, and usage.
5. \`models/__init__.py\` defines the \`Model\` interface and request preparation. A model implementation turns messages and tool definitions into a provider request, returns a \`ModelResponse\` or stream of events, and reports token usage and settings.

## A table of responsibilities

| File | Responsibility |
| --- | --- |
| \`messages.py\` | Typed request, response, and part models |
| \`tools.py\` | Tool schema, validation, execution, retries |
| \`_agent_graph.py\` | Nodes and edges of the agent loop |
| \`agent/__init__.py\` | Public Agent API and run lifecycle |
| \`models/__init__.py\` | Provider-neutral model request contract |

## Why the design holds up

The agent loop is a graph with explicit nodes, which makes retries and final-result validation ordinary edges rather than ad hoc recursion. Structured messages mean a tool call, a tool result, and a retry prompt all survive serialization and can be replayed. Tool validation errors become conversation parts, so the model gets a chance to fix its arguments instead of crashing the run. The model interface isolates provider differences, allowing the same agent to run against different backends.

## What to notice as you read

- \`ModelRequest\` and \`ModelResponse\` are distinct types. Requests are what the app sends; responses are what the model produced. Usage and finish reason live on the response.
- A tool validation failure is not necessarily an exception. It can become a \`RetryPromptPart\` that tells the model what was wrong.
- \`build_agent_graph\` is cached per agent name. The graph structure is shared; run state and dependencies flow through the context.
- Final output is validated against the agent's output type before the run completes. That validation is why structured output works without extra glue.`,
    difficulty: "advanced",
    estimatedMinutes: 40,
    featured: true,
    sortOrder: 10,
    files: [
      {
        path: "pydantic_ai_slim/pydantic_ai/messages.py",
        title: "Typed messages and parts",
        summary:
          "ModelRequest and ModelResponse plus parts for system prompts, user prompts, text, thinking, tool calls, tool returns, and retry prompts.",
      },
      {
        path: "pydantic_ai_slim/pydantic_ai/tools.py",
        title: "Tool schema, preparation, and validation",
        summary:
          "The Tool class declares schemas and execution functions, prepares ToolDefinition objects for the model, and validates arguments before calling user code.",
      },
      {
        path: "pydantic_ai_slim/pydantic_ai/_agent_graph.py",
        title: "The agent graph",
        summary:
          "build_agent_graph wires UserPromptNode, ModelRequestNode, and CallToolsNode so model calls and tool calls alternate until a validated final result is ready.",
      },
      {
        path: "pydantic_ai_slim/pydantic_ai/agent/__init__.py",
        title: "Agent: the public facade",
        summary:
          "Configures instructions, model, tools, output type, and dependencies, and exposes run, run_sync, run_stream, and iter with run results and usage.",
      },
      {
        path: "pydantic_ai_slim/pydantic_ai/models/__init__.py",
        title: "The Model interface",
        summary:
          "Abstract request and streaming methods, request preparation helpers, settings, and usage accounting that provider implementations fill in.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "When a model calls a tool with arguments that fail the tool's schema, what can Pydantic AI do instead of aborting the run?",
        options: [
          "Silently drop the tool call and return an empty string",
          "Turn the validation error into a retry prompt part so the model can correct its arguments",
          "Send the raw arguments to the function without validation",
          "Restart the entire agent graph from the user prompt",
        ],
        correctIndex: 1,
        explanation:
          "Tool validation is part of the conversation loop. A RetryPromptPart tells the model what was invalid, and the loop returns to the model request node.",
      },
      {
        prompt:
          "Which nodes form the repeating part of the Pydantic AI agent graph?",
        options: [
          "ModelRequestNode and CallToolsNode",
          "UserPromptNode and SetFinalResult only",
          "Only ModelRequestNode",
          "Only CallToolsNode",
        ],
        correctIndex: 0,
        explanation:
          "After the user prompt is prepared, the graph alternates between asking the model for a response and processing tool calls until a final validated result is produced.",
      },
      {
        prompt:
          "Why are messages built from distinct part types instead of raw provider dictionaries?",
        options: [
          "To make the model call faster",
          "To avoid storing token usage",
          "To force every provider to use the same JSON field names",
          "So tool calls, retries, thinking, and text remain structured data that can be validated, streamed, and replayed",
        ],
        correctIndex: 3,
        explanation:
          "Typed parts give the runtime and tests a stable vocabulary for every kind of content and let request preparation translate to each provider format.",
      },
    ],
    topicSlugs: [
      "agent-engineer-framework-selection",
      "agent-engineer-tool-contracts",
      "agent-engineer-agent-loop",
    ],
    mission: {
      title: "Build a typed support agent with validated tools and output",
      brief:
        "Use Pydantic AI to build an agent with two typed tools, one deliberately strict argument schema, and a Pydantic output model. Show a validation retry and a successful structured result.",
      steps: [
        "Define an output model with category, confidence, and recommended action fields, plus two tools that accept typed arguments.",
        "Create an Agent with instructions, the tools, and the output type, and run it on three sample customer messages.",
        "Trigger a tool validation failure with a mocked model response or a malformed call, and log the RetryPromptPart the model receives.",
        "Add a test using TestModel or FunctionModel that asserts the final output validates and that each tool was called with parsed arguments.",
      ],
      deliverable:
        "A runnable agent with typed tools and output, a captured retry prompt, and a test file proving argument validation and structured output.",
    },
  },
  {
    slug: "how-openai-agents-sdk-runs-a-tool-calling-agent",
    title: "How the OpenAI Agents SDK runs a tool-calling agent",
    resourceSlug: "openai-agents-sdk",
    excerpt:
      "Trace the OpenAI Agents SDK: Agent declares instructions, tools, handoffs, and guardrails; AgentRunner prepares session history; the run loop executes turns and tools; FunctionTool wraps schemas; Session stores transcript items.",
    architectureMarkdown: `The OpenAI Agents SDK is a compact agent runtime built around one idea: a run is a sequence of turns, and each turn asks a model what to do, then executes any tool calls it requested. The interesting parts are everything around that loop: tool schemas, sessions, guardrails, handoffs, and tracing.

## The run loop

1. \`Agent\` is the configuration object. It carries a name, instructions (static text or a function of context), model, model settings, tools, handoffs, output type, input and output guardrails, hooks, and a context type. An agent is mostly declarative.
2. \`run.py\` exposes \`Runner.run\`, \`run_sync\`, and \`run_streamed\`, backed by \`AgentRunner\`. The runner normalizes config, sets up tracing, slots for the current agent and turn, resolves session or conversation state, and enters the internal run loop.
3. \`run_internal/run_loop.py\` implements the turns. \`run_single_turn\` prepares the turn, obtains a model response, processes any tool calls (including approvals and guardrails), and decides the next step. \`run_single_turn_streamed\` provides the streaming equivalent. The loop ends when the model produces a final output with no tool calls to run, or a handoff moves control to another agent.
4. \`tool.py\` defines \`FunctionTool\` and other tool shapes. A function tool stores a name, description, JSON schema, and an \`on_invoke_tool\` callback that receives context and raw JSON arguments. Flags control strict schema validation, dynamic enablement, approval requirements, timeouts, and input or output guardrails.
5. \`memory/session.py\` defines the \`Session\` protocol: \`get_items\`, \`add_items\`, \`pop_item\`, and \`clear_session\`. A session lets the runner load prior conversation items and persist new ones, with optional limits and compaction hooks.

## Responsibilities at a glance

| File | Responsibility |
| --- | --- |
| \`agent.py\` | Declarative agent configuration |
| \`run.py\` | Runner entry points, config normalization, tracing |
| \`run_loop.py\` | Turn execution, tool handling, handoffs, streaming |
| \`tool.py\` | Tool schemas, invocation callbacks, approvals, guardrails |
| \`session.py\` | Conversation memory protocol |

## Why the design holds up

The runner, not the agent, owns control flow. Agents can hand off to one another without special recursion, and sessions persist between runs without agents knowing where history is stored. Tools standardize the boundary between model JSON and application code, including error formatting so a failed tool call can be returned to the model as a message. Tracing wraps the run as a workflow with spans for agent turns and tool calls.

## What to notice as you read

- A handoff changes which agent handles the next turn. The run continues rather than starting a new one.
- FunctionTool invocation receives a raw JSON string. Parsing and validation happen at the boundary, and failures should return a model-visible result rather than crashing when that policy is chosen.
- Sessions are optional. Without one, the caller supplies the history in the input list. With one, the runner loads and appends items.
- Guardrails are inputs and outputs of the run or of individual tools. They can trip and stop the run, or be handled by the caller.`,
    difficulty: "intermediate",
    estimatedMinutes: 35,
    featured: true,
    sortOrder: 11,
    files: [
      {
        path: "src/agents/agent.py",
        title: "Agent: declarative configuration",
        summary:
          "The Agent and AgentBase fields: name, instructions, model, tools, handoffs, output type, guardrails, and hooks, with helper behavior for dynamic configuration.",
      },
      {
        path: "src/agents/run.py",
        title: "Runner entry points",
        summary:
          "Runner.run, run_sync, and run_streamed delegate to AgentRunner, which normalizes run config, sets up tracing, and starts the agent loop.",
      },
      {
        path: "src/agents/run_internal/run_loop.py",
        title: "The turn-by-turn run loop",
        summary:
          "run_single_turn and its streaming counterpart prepare inputs, call the model, execute tool calls and approvals, apply guardrails, and choose the next step.",
      },
      {
        path: "src/agents/tool.py",
        title: "FunctionTool and tool contracts",
        summary:
          "FunctionTool fields and invocation contract: JSON schema, on_invoke_tool, strict mode, approvals, timeouts, guardrails, and the function_tool decorator.",
      },
      {
        path: "src/agents/memory/session.py",
        title: "The Session memory protocol",
        summary:
          "Session and SessionABC define get_items, add_items, pop_item, and clear_session for conversation persistence, with optional history windows and compaction.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "What ends a normal run in the OpenAI Agents SDK run loop?",
        options: [
          "The agent's first assistant message, even if it contains tool calls",
          "The Session.clear_session method being called by a tool",
          "A model turn that produces a final output with no tool calls left to execute, or a handoff that resolves to a final result",
          "The tracing span closing after one model call",
        ],
        correctIndex: 2,
        explanation:
          "The loop keeps running while tool calls need execution or control hands off to another agent. It finishes when a turn produces final output without pending work.",
      },
      {
        prompt:
          "What does FunctionTool.on_invoke_tool receive from the runtime?",
        options: [
          "A Python dictionary already validated against the schema",
          "Only the tool name",
          "The full conversation transcript",
          "A tool context and the raw JSON argument string for the call",
        ],
        correctIndex: 3,
        explanation:
          "The callback receives a ToolContext and the arguments as a JSON string, then parses and validates at the tool boundary and returns a model-visible output.",
      },
      {
        prompt:
          "Which four methods does the Session protocol define for conversation history?",
        options: [
          "get_items, add_items, pop_item, and clear_session",
          "load_messages, save_messages, fork_thread, and reset_agent",
          "start_run, finish_run, approve, and reject",
          "request, stream, parse, and validate",
        ],
        correctIndex: 0,
        explanation:
          "Session abstracts transcript storage with those four methods, letting the runner restore history and persist new items regardless of backend.",
      },
    ],
    topicSlugs: [
      "agent-engineer-agent-loop",
      "agent-engineer-orchestration",
      "agent-engineer-framework-selection",
    ],
    mission: {
      title: "Build a triage agent with a handoff, a session, and an approval gate",
      brief:
        "Create a support desk with a triage agent and a billing specialist agent. Add a tool that requires approval, persist the conversation in a session, and run a two-turn interaction that hands off and resumes.",
      steps: [
        "Define a billing tool with a typed schema that needs approval and a triage agent that hands off to a billing agent when the topic matches.",
        "Configure a session so the first turn's items are stored and the second turn loads prior history automatically.",
        "Run a request that triggers approval, approve the tool call, and verify the handoff moves control to the billing agent.",
        "Inspect the final RunResult items and trace to identify the agent turns, tool call item, handoff item, and final output.",
      ],
      deliverable:
        "A runnable two-agent example with a persisted session, an approved tool call, and a trace or item list annotated with the turn structure.",
    },
  },
  {
    slug: "how-mastra-composes-agents-tools-workflows-and-memory",
    title: "How Mastra composes agents, tools, workflows, and memory",
    resourceSlug: "mastra",
    excerpt:
      "See how Mastra fits its pieces together: the agent package exposes the facade, the loop delegates model turns to a streaming workflow engine, Tool validates inputs, Workflow adds durable branching and resume, and MastraMemory persists threads.",
    architectureMarkdown: `Mastra is a TypeScript agent framework assembled from a few strong primitives. An agent is a configuration plus an execution loop. Tools are typed callable contracts. Workflows are durable step graphs. Memory is a storage and recall interface. Reading one representative file for each shows how they compose.

## Five pieces of the framework

1. \`packages/core/src/agent/index.ts\` is the agent package entry point. It re-exports the \`Agent\` class and its option types, plus signals, schedules, subagent helpers, and other public surfaces. Consumers import agent APIs here; the implementation lives in the sibling agent module.
2. \`packages/core/src/loop/loop.ts\` is the execution bridge. The \`loop\` function validates model and timeout settings, resolves a run id, sets up processor state for resumed runs, packages models, message list, tools, model settings, and tracing into loop props, and delegates to \`workflowLoopStream\`. The result is wrapped in \`MastraModelOutput\` so callers can stream or await text, tool calls, and usage.
3. \`packages/core/src/tools/tool.ts\` defines \`Tool\` and the \`createTool\` helper. A tool has an id, description, input and output schemas, optional suspend and resume schemas, an \`execute\` function receiving validated input and context, and options such as \`requireApproval\` and \`beforeApproval\`. Agents and workflow steps can call the same tool.
4. \`packages/core/src/workflows/workflow.ts\` defines \`Workflow\`. Its builder methods include \`then\`, \`branch\`, \`parallel\`, \`dowhile\`, \`foreach\`, and \`map\`. \`createRun\` produces a run, \`start\` executes it, \`resume\` continues a suspended run with resume data, and \`restart\`, \`cancel\`, and \`watch\` control and observe it. Step suspension is how human approval or external events fit into durable flows.
5. \`packages/core/src/memory/memory.ts\` defines the abstract \`MastraMemory\`. It combines message storage with optional vector search and an embedder. Methods cover threads, messages, semantic recall, working memory, cloning, and deletion, so an agent can load relevant history before a turn and save new messages after it.

## A table of responsibilities

| File | Responsibility |
| --- | --- |
| \`agent/index.ts\` | Public agent package exports and types |
| \`loop/loop.ts\` | Build model output stream from models, tools, messages |
| \`tools/tool.ts\` | Typed tool contract, execution, approvals |
| \`workflows/workflow.ts\` | Durable workflow graph, runs, suspend and resume |
| \`memory/memory.ts\` | Thread, message, recall, and working memory API |

## Why the design holds up

Tools and steps share schema-driven contracts, so an approval gate can pause either an agent tool call or a workflow step. The loop delegates to the workflow streaming engine instead of maintaining a second orchestration implementation. Memory is abstract, so storage backends and semantic recall can vary without changing agent code.

## What to notice as you read

- \`loop.ts\` is mostly assembly. The interesting execution logic sits behind \`workflowLoopStream\`, which is why reading the workflow file next pays off.
- Tools can suspend and resume. A long-running or approval-required action does not need to block a process.
- Workflow runs are addressable by run id. \`resume\` takes a run and resume data, which is the foundation for durable human-in-the-loop flows.
- Working memory is different from message history. It is a compact state record that persists across turns even when old messages are trimmed.`,
    difficulty: "intermediate",
    estimatedMinutes: 35,
    featured: true,
    sortOrder: 12,
    files: [
      {
        path: "packages/core/src/agent/index.ts",
        title: "The agent package entry point",
        summary:
          "Public exports for the agent module: the Agent class and execution option types, signals, schedules, subagent helpers, and related APIs.",
      },
      {
        path: "packages/core/src/loop/loop.ts",
        title: "loop(): assembling a model run",
        summary:
          "Validates models, resolves a run id and resumed processor state, packages tools, messages, settings, and tracing, and wraps workflowLoopStream output in MastraModelOutput.",
      },
      {
        path: "packages/core/src/tools/tool.ts",
        title: "Tool contracts and approvals",
        summary:
          "The Tool class and createTool: id, schemas, execute, validation, requireApproval and beforeApproval hooks, and support for suspension and resume.",
      },
      {
        path: "packages/core/src/workflows/workflow.ts",
        title: "Workflow graphs and durable runs",
        summary:
          "Workflow builder methods for sequence, branch, parallel, loops, and maps, plus createRun, start, startAsync, resume, restart, cancel, and watch.",
      },
      {
        path: "packages/core/src/memory/memory.ts",
        title: "MastraMemory interface",
        summary:
          "Abstract thread and message storage plus semantic recall, working memory methods, cloning, and deletion, with optional vector and embedder integrations.",
      },
    ],
    checkpoints: [
      {
        prompt:
          "What does the loop function in loop.ts actually return?",
        options: [
          "A raw model response object from the provider",
          "A MastraModelOutput wrapping the stream produced by workflowLoopStream",
          "A WorkflowRun persisted to memory",
          "An array of tool definitions",
        ],
        correctIndex: 1,
        explanation:
          "loop assembles configuration and state, calls workflowLoopStream, and wraps the stream in MastraModelOutput, which exposes streaming and final output helpers.",
      },
      {
        prompt:
          "How does a Mastra workflow handle a pause that waits for external input?",
        options: [
          "It throws away the run and asks the caller to start over",
          "It blocks a Node process until the input arrives",
          "It suspends the run, and a later resume call continues it with resume data",
          "It converts the workflow into a single agent tool call",
        ],
        correctIndex: 2,
        explanation:
          "Workflows support suspending a run and resuming it by run id with resume data, which is how approvals and external events enter durable flows.",
      },
      {
        prompt:
          "Which statement best distinguishes working memory from message history in MastraMemory?",
        options: [
          "Working memory is a compact persistent state record, while message history is the stored conversation messages and recall indexes",
          "Working memory only exists in browser localStorage",
          "Message history is deleted after each model call",
          "They are two names for the same read method",
        ],
        correctIndex: 0,
        explanation:
          "MastraMemory separates message and thread storage from working memory methods, so a bounded working memory can survive even when message history is trimmed.",
      },
    ],
    topicSlugs: [
      "agent-engineer-framework-selection",
      "agent-engineer-orchestration",
      "agent-engineer-memory-state",
    ],
    mission: {
      title: "Build a support agent with an approval tool, workflow, and working memory",
      brief:
        "Use Mastra to create an agent with one read-only tool and one approval-gated refund tool, put the refund in a workflow with a suspend and resume step, and keep customer preferences in working memory across turns.",
      steps: [
        "Define two tools with input and output schemas: lookupOrder and issueRefund, marking issueRefund as requiring approval.",
        "Create an agent using both tools and connect it to a memory implementation with a thread id per customer conversation.",
        "Store a preference in working memory, run a turn that requests a refund, and show that the tool call pauses for approval.",
        "Approve and resume the call, then start a second turn in the same thread and confirm the preference is recalled.",
      ],
      deliverable:
        "A runnable Mastra example with two tools, an approval resume transcript, and proof that working memory persisted across turns in the same thread.",
    },
  },
];
