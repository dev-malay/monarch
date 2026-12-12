import type { SeedRoadmap } from "../types";

export const llmEngineerRoadmap: SeedRoadmap = {
  slug: "llm-engineer",
  title: "LLM Engineer",
  description:
    "A deep path into language models below the API boundary: transformer internals, tokenization, pretraining and post-training, parameter-efficient adaptation, inference optimization, serving, evaluation, and safety. You will finish able to adapt and operate open models with evidence rather than guesswork.",
  audience:
    "Machine learning engineers and strong software engineers who want to understand, fine-tune, serve, and evaluate language models rather than only consume hosted APIs.",
  difficulty: "advanced",
  estimatedDuration: "14–18 weeks at 8–10 hours per week",
  modules: [
    {
      slug: "transformer-foundations",
      title: "Transformer Foundations",
      description:
        "Understand the architecture, tokenizer, training pipeline, and post-training stages that produce a modern language model.",
      stage: "foundations",
      topics: [
        {
          slug: "llm-engineer-transformer-architecture",
          title: "Transformer Architecture",
          introduction:
            "The transformer is a sequence model built from attention, feed-forward layers, and residual connections. Understanding its shapes and data flow explains context limits, KV-cache memory, and many serving tradeoffs. This topic builds that mechanical understanding.",
          explanation: `## Self-attention

An input sequence is projected into queries, keys, and values. Attention scores are the scaled dot product of queries and keys, passed through a softmax, then used to weight the values. Scaling by the square root of the head dimension keeps logits in a stable range as dimensionality grows.

Multi-head attention runs several projections in parallel, letting the model attend to different relationships. In a decoder-only language model, a causal mask prevents each position from attending to future tokens. That mask is what makes next-token prediction a valid training objective: the model learns to predict each token from its prefix.

## The block

A transformer block combines attention with a position-wise feed-forward network, usually an expansion to a wider hidden dimension followed by a projection back. Residual connections carry information around each sublayer, and normalization stabilizes activations. Pre-norm architectures place normalization before the sublayer; RMSNorm is common because it is cheaper than LayerNorm.

Position information is injected explicitly. Learned positional embeddings were common in early models; rotary position embeddings, or RoPE, rotate query and key vectors by position and are widely used because they support relative position behavior and context extension techniques.

### Shapes and parameters

- Hidden size, number of layers, attention heads, and feed-forward width determine capacity.
- The vocabulary projection often dominates parameter count at large vocabularies.
- Grouped-query attention shares key and value heads across query heads, shrinking the KV cache.
- Mixture-of-experts models activate a subset of parameters per token, separating total capacity from inference cost.

## Why architecture matters operationally

Context length is not free. Attention compute grows with sequence length, and the KV cache grows with sequence length, batch size, layers, and KV head count. Inference optimizations such as paged attention and grouped-query attention are direct responses to these costs.

Reading the original Attention Is All You Need paper alongside a visual explanation and a from-scratch implementation is the fastest way to connect the equations to code.`,
          objectives: [
            "Explain scaled dot-product attention, multi-head attention, and causal masking.",
            "Trace tensor shapes through a decoder-only transformer block.",
            "Compare pre-norm, RMSNorm, RoPE, and grouped-query attention choices.",
            "Relate architecture parameters to training cost, context length, and KV-cache memory.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Implement a single causal self-attention head in PyTorch, verify the mask by checking that position t cannot attend to t+1, then extend it to multi-head attention and compare parameter counts with a feed-forward layer.",
          project:
            "Build a small decoder-only transformer from scratch, train it on a character-level corpus, and produce a shape and parameter audit that explains every tensor and its memory cost at inference.",
          resourceSlugs: [
            "attention-is-all-you-need",
            "illustrated-transformer",
            "3b1b-attention",
            "karpathy-build-gpt",
          ],
        },
        {
          slug: "llm-engineer-tokenization",
          title: "Tokenization",
          introduction:
            "Models do not see text; they see token IDs. The tokenizer determines vocabulary size, sequence length, multilingual cost, and some surprising failure modes. This topic explains byte-pair encoding and the practical consequences of tokenizer design.",
          explanation: `## Byte-pair encoding

Byte-level BPE starts with raw bytes, then repeatedly merges the most frequent adjacent pair into a new token. The result is a vocabulary that balances common words against rare strings. Frequent words become single tokens; unusual names and code identifiers fragment into several.

The vocabulary size is a tradeoff. A larger vocabulary shortens sequences but increases the embedding and output projection parameters and can make rare tokens harder to learn. A smaller vocabulary keeps parameters down but produces longer sequences for the same text.

## What tokenization changes

Token counts drive cost and context usage. The same content can require very different token counts in English, Hindi, code, or JSON. Whitespace and formatting are not free: indentation and punctuation consume tokens, which matters for structured output and code generation.

Token boundaries can also affect behavior. Arithmetic, character-level tasks, and string manipulation are harder when digits or letters are split inconsistently. A model may struggle to count characters because it never sees individual characters as stable units.

### Special tokens and chat templates

Special tokens mark roles, turns, and boundaries. Chat templates convert message arrays into the exact token sequence a model was trained on. Using the wrong template can degrade instruction following even when the weights are correct. Always load the tokenizer and template that belong to the model.

When extending a vocabulary, resize the embedding matrix and train the new rows. Otherwise the added tokens have random representations and the model cannot use them well.

## Practical checks

- Measure token counts for representative inputs before setting context budgets.
- Inspect how identifiers, URLs, and non-Latin text tokenize.
- Verify that special tokens are not produced by user input.
- Store the tokenizer version with the model and any fine-tuning artifact.
- Evaluate truncation behavior, since silent truncation can remove the instruction.

Tokenization is a small component with outsized effects on cost, multilingual quality, and the reliability of structured tasks.`,
          objectives: [
            "Explain byte-level BPE training and vocabulary size tradeoffs.",
            "Measure how tokenization affects context usage and cost across languages and formats.",
            "Apply the correct chat template and special-token handling for a model.",
            "Extend a vocabulary and resize embeddings without breaking training.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Train a small BPE tokenizer on a mixed corpus of English, code, and Hindi text. Compare token counts against a pretrained tokenizer, inspect fragmentation of identifiers, and write a note on the cost implications.",
          project:
            "Build a tokenizer audit for an open model: chat template verification, special-token handling, multilingual token fertility, truncation tests, and a vocabulary-extension experiment with embedding resizing.",
          resourceSlugs: [
            "karpathy-tokenizer",
            "hugging-face-llm-course",
            "hugging-face-transformers-docs",
          ],
        },
        {
          slug: "llm-engineer-pretraining-pipeline",
          title: "Pretraining Pipeline",
          introduction:
            "Pretraining turns raw text into a general-purpose next-token predictor. The compute and data scale are large, but the engineering principles are familiar: collect, filter, deduplicate, tokenize, train, checkpoint, and evaluate. This topic explains how those pieces fit together.",
          explanation: `## The objective and the data

Decoder-only language models are typically trained with next-token prediction: given a token sequence, predict the next token at every position. The loss is cross-entropy over the vocabulary. This simple objective forces the model to learn syntax, facts, and some reasoning patterns from the data distribution.

Data quality dominates. A pretraining pipeline extracts text, removes boilerplate, filters low-quality pages, deduplicates near-identical documents, and applies safety and licensing rules. Deduplication reduces memorization and wasted compute. Contamination checks against evaluation sets are essential; a benchmark score is meaningless if its questions appeared in training data.

## Distributed training

Large models do not fit on one device. Data parallelism replicates the model and splits batches. Tensor parallelism splits individual layers across devices. Pipeline parallelism assigns layer groups to stages. ZeRO and FSDP shard optimizer state, gradients, and parameters to reduce memory. Real training runs combine these strategies and tune communication overhead.

Mixed precision speeds up computation and reduces memory, with loss scaling to preserve small gradients. Activation checkpointing trades compute for memory. Gradient accumulation simulates larger batches.

### Checkpointing and evaluation

- Save model, optimizer, scheduler, and data-loader state at intervals.
- Track loss, gradient norm, throughput, and hardware utilization.
- Run held-out evaluations on a schedule, not only at the end.
- Keep a reproducible record of data mixtures and tokenizer versions.
- Plan for hardware failures; long runs will experience them.

## Scaling considerations

Scaling laws describe predictable relationships between model size, data size, compute, and loss. Compute-optimal training balances parameters and tokens rather than maximizing either alone. In practice, deployment constraints and data availability also shape the choice.

## What an LLM engineer needs from pretraining

You may not pretrain a frontier model, but you will read technical reports, select base models, and reason about data cutoffs, tokenizers, and licensing. Understanding the pipeline makes those decisions concrete instead of marketing-driven.`,
          objectives: [
            "Explain next-token prediction and the components of a pretraining data pipeline.",
            "Describe data, tensor, pipeline, and sharded parallelism and their tradeoffs.",
            "Interpret loss curves, throughput, and scaling relationships in training reports.",
            "Evaluate base models on data cutoff, contamination, licensing, and tokenizer fit.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Read the Llama 3 technical report and extract the data pipeline, parallelism strategy, context length, and evaluation approach into a one-page summary. Identify three decisions you would need to revisit for a smaller compute budget.",
          resourceSlugs: [
            "llama-3-herd-of-models",
            "state-of-gpt",
            "karpathy-deep-dive-llms",
            "karpathy-intro-llms",
          ],
        },
        {
          slug: "llm-engineer-post-training-overview",
          title: "Post-Training Overview",
          introduction:
            "A pretrained model completes text; a useful assistant follows instructions, refuses harmful requests, and often reasons before answering. Post-training is the collection of methods that shape base-model behavior. This topic maps the stages before you implement any of them.",
          explanation: `## From base model to assistant

Supervised fine-tuning teaches the model to respond in a chat format using curated instruction-response pairs. It is imitation learning: the model learns the style, format, and task behavior present in the data. Quality and diversity matter more than raw volume.

Preference optimization then adjusts behavior using comparisons between responses. RLHF trains a reward model on human preferences and optimizes the policy against it with a constraint that keeps it close to the supervised model. DPO skips the explicit reward model and optimizes a preference objective directly. Both aim to make preferred responses more likely.

## Reasoning-oriented post-training

Some models are trained on long chains of thought or on tasks with verifiable rewards, such as math and code. Reinforcement learning can increase test-time compute by teaching the model to explore, check, and revise. These methods are powerful but sensitive to reward design and data quality.

### The stages in order

1. Continued pretraining or domain adaptation, when the base model lacks necessary knowledge.
2. Supervised fine-tuning for instruction following and format.
3. Preference optimization for helpfulness, tone, and safety.
4. Safety tuning and red teaming before release.
5. Evaluation after every stage, including regression checks.

## Data and templates

Chat templates define role boundaries and special tokens. Training data must use the same template as inference. A mismatch can produce a model that looks fine in training loss but behaves poorly in the product.

Safety data should cover refusals, sensitive topics, and adversarial prompts, but over-refusal is also a failure. Measure helpfulness and safety separately.

## What comes next

The following modules go deeper into supervised fine-tuning, parameter-efficient methods, and preference optimization. Keep the overall pipeline in mind: each stage changes the model's behavior and its failure modes, and each needs its own evaluation.`,
          objectives: [
            "Explain the roles of continued pretraining, supervised fine-tuning, and preference optimization.",
            "Compare RLHF and DPO at a conceptual level.",
            "Describe how reasoning-oriented post-training differs from imitation learning.",
            "Recognize chat-template and safety-data failure modes.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take a base model card and an instruct model card from the same family. Compare training stages, data descriptions, context length, and reported evaluations. Write a short brief on which model you would start from for a customer-support assistant and why.",
          resourceSlugs: [
            "state-of-gpt",
            "karpathy-deep-dive-llms",
            "llama-3-herd-of-models",
            "gpt-4-technical-report",
          ],
        },
      ],
    },
    {
      slug: "model-adaptation",
      title: "Model Adaptation",
      description:
        "Fine-tune open models with supervised data, parameter-efficient adapters, and preference objectives.",
      stage: "core",
      topics: [
        {
          slug: "llm-engineer-supervised-fine-tuning",
          title: "Supervised Fine-Tuning",
          introduction:
            "Supervised fine-tuning is the most direct way to change a model's behavior: show it examples and optimize the likelihood of the target responses. The method is simple, but dataset construction and evaluation determine whether it helps. This topic covers a disciplined first fine-tune.",
          explanation: `## Dataset construction

A chat fine-tuning example is a sequence of messages with a final assistant response. Convert it to the model's chat template, tokenize it, and mask the loss on system and user tokens so the model is trained only on what it should generate. Some frameworks apply masking automatically; verify it rather than assuming.

Data quality dominates. Remove duplicates, contradictory examples, boilerplate, and responses that violate policy. Include diverse tasks and lengths. If the target behavior is narrow, keep some general instruction data to reduce catastrophic forgetting.

## Training choices

Key hyperparameters include learning rate, epochs, batch size, sequence length, warmup, and weight decay. Fine-tuning usually uses a lower learning rate than pretraining. One to three epochs is a common starting range; more can memorize.

Packing multiple short examples into one sequence improves throughput but requires correct attention masking so tokens from different examples do not attend to each other. Truncation must preserve the target response; cutting it off teaches the model to stop early.

### Evaluation

- Hold out examples that reflect production inputs, not just random splits.
- Measure task accuracy and format adherence.
- Check general instruction following to detect forgetting.
- Inspect generated failures, not only aggregate scores.
- Compare against the base model and a prompt-only baseline.

## When SFT is the right tool

Use SFT for consistent format, tone, or task behavior that prompting cannot achieve reliably. It is less suitable for injecting frequently changing facts or for teaching a model a capability absent from its pretraining data.

## Operational discipline

Version the dataset, template, base model, and training configuration. Save training logs and evaluation reports with the adapter or checkpoint. Serve behind a canary and keep the base model available for rollback. Fine-tuning is an experiment until it beats the baseline on evidence.`,
          objectives: [
            "Prepare a chat-format supervised dataset with correct loss masking and templates.",
            "Choose learning rate, epochs, packing, and truncation settings deliberately.",
            "Evaluate task quality, format adherence, and general-capability regressions.",
            "Version data, configuration, and artifacts for reproducible fine-tuning.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Fine-tune a small instruct model on 300 curated examples. Verify that prompt tokens are masked, compare one and three epochs on held-out data, and inspect ten generated responses for format and content failures.",
          project:
            "Run a supervised fine-tuning experiment with a documented dataset card, chat-template verification, loss-masking tests, baseline comparison, and a held-out evaluation report.",
          resourceSlugs: [
            "hugging-face-llm-course",
            "openai-fine-tuning",
            "axolotl",
            "unsloth-docs",
          ],
        },
        {
          slug: "llm-engineer-lora-and-qlora",
          title: "LoRA and QLoRA",
          introduction:
            "Full fine-tuning updates every weight and demands substantial memory. Low-rank adaptation freezes the base model and trains small matrices instead, making experimentation practical on modest hardware. This topic explains how LoRA works and where its limits lie.",
          explanation: `## The low-rank idea

LoRA approximates a weight update as the product of two smaller matrices, A and B, so that the update has low rank r. The base weight stays frozen; only A and B are trained. At inference, the update can be merged into the base weight or kept as a separate adapter.

The scaling factor alpha divided by rank controls the effective magnitude of the update. Target modules matter: adapting all attention projections often works better than adapting only the query and value projections, but costs more memory. Rank, alpha, dropout, and target modules are the main knobs.

## QLoRA

QLoRA quantizes the frozen base model to 4-bit precision, typically with NF4, and trains LoRA adapters in higher precision. Double quantization reduces the memory overhead of quantization constants, and paged optimizers handle memory spikes. The result is that a larger model can fit on a smaller GPU, at some cost in speed and numerical fidelity.

Quantization is not free. Evaluate quality after quantization, especially on tasks that require precise reasoning or long outputs. The adapter learns against the quantized base, so serving must use the same base configuration.

### Practical choices

- Start with a rank that matches the task complexity; higher rank is not automatically better.
- Scale the learning rate with rank and adapter size.
- Train on a diverse dataset and monitor held-out loss.
- Save adapter weights plus the exact base model identifier.
- Test merged and unmerged inference for equivalence.
- Measure throughput and memory, not just quality.

## Serving adapters

A single base model can serve multiple adapters, enabling per-tenant or per-task specialization. Some serving engines support dynamic adapter loading; others require separate deployments. Adapter switching adds operational complexity and can affect batching efficiency.

## Limits

LoRA changes behavior but does not add knowledge the base model lacks. It can still overfit, forget, or amplify biases in the data. Treat it as a parameter-efficient fine-tuning method, not a shortcut around data quality and evaluation.`,
          objectives: [
            "Explain the low-rank decomposition and the roles of rank, alpha, and target modules.",
            "Describe QLoRA quantization and its memory and quality tradeoffs.",
            "Choose LoRA hyperparameters and verify loss masking and adapter saving.",
            "Serve and evaluate adapters against the base model with rollback.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Train two LoRA adapters with different ranks on the same dataset, compare held-out quality and memory use, then merge one adapter and verify that merged and unmerged outputs are equivalent within tolerance.",
          project:
            "Build a LoRA experiment matrix across two ranks and two target-module configurations, evaluate quality and cost, and produce a recommendation with adapter artifacts and serving notes.",
          resourceSlugs: [
            "lora-paper",
            "hugging-face-peft",
            "unsloth-docs",
            "axolotl",
          ],
        },
        {
          slug: "llm-engineer-preference-optimization",
          title: "Preference Optimization",
          introduction:
            "Supervised fine-tuning teaches a model what to say; preference optimization teaches it which of several plausible responses people prefer. The methods range from reward modeling with RL to direct objectives that skip the reward model. This topic covers the concepts and the data requirements.",
          explanation: `## Preference data

A preference example contains a prompt, a chosen response, and a rejected response. The pairs can come from human annotators, model comparisons, or filtered synthetic data. Quality depends on the margin between chosen and rejected: near-identical pairs teach little, while pairs that differ in obvious ways can teach format rather than substance.

Collect diverse prompts and vary the dimension of preference: correctness, helpfulness, tone, safety, and conciseness. Annotator guidelines must be explicit, and agreement should be measured.

## RLHF and DPO

Classical RLHF trains a reward model on pairwise preferences using a Bradley-Terry-style objective, then optimizes the language model with reinforcement learning against that reward, with a KL penalty to stay close to the supervised policy. PPO is the common optimizer. The pipeline is powerful but complex: reward hacking, instability, and tuning difficulty are real.

DPO defines a loss directly on preference pairs. It increases the relative likelihood of chosen responses while regularizing toward a reference model. The beta parameter controls how strongly the policy is allowed to deviate. DPO is simpler and more stable to implement, but it is not automatically better; results depend on data and hyperparameters.

### Evaluation

- Measure win rate against the reference model on held-out prompts.
- Check both helpfulness and safety, since optimizing one can harm the other.
- Watch for length bias: judges and reward models often prefer longer answers.
- Test general capabilities for regressions.
- Inspect failures where the model becomes terse, evasive, or sycophantic.

## Data and compute realities

Preference optimization needs a reference model and, for RLHF, a reward model, which increases memory. DPO still requires careful batch construction and masking. Synthetic preference data can scale coverage but risks amplifying the judge's biases.

Preference optimization is not a substitute for a clear product policy. Define what "better" means, measure it, and keep humans in the loop for high-stakes behavior.`,
          objectives: [
            "Construct preference pairs with clear guidelines and meaningful margins.",
            "Explain the RLHF pipeline and how DPO differs from it.",
            "Tune beta and training settings while watching for reward hacking and length bias.",
            "Evaluate helpfulness, safety, and general-capability regressions.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Build 150 preference pairs for a writing task with a written rubric. Train a small DPO adapter, compare win rate against the supervised baseline, and analyze whether the judge favors longer responses.",
          project:
            "Run a preference optimization experiment with a documented annotation guide, held-out pairwise evaluation, length-bias analysis, safety checks, and a comparison of two beta values.",
          resourceSlugs: [
            "dpo-paper",
            "trl-docs",
            "llama-3-herd-of-models",
          ],
        },
      ],
    },
    {
      slug: "inference-and-serving",
      title: "Inference and Serving",
      description:
        "Make models fast and affordable: KV cache, batching, quantization, serving engines, structured generation, and local deployment.",
      stage: "advanced",
      topics: [
        {
          slug: "llm-engineer-inference-optimization",
          title: "Inference Optimization",
          introduction:
            "LLM inference has two phases with different bottlenecks: prefill processes the prompt in parallel, while decode generates one token at a time. Serving performance is mostly about memory bandwidth, batching, and the KV cache. This topic builds the cost model you need to optimize.",
          explanation: `## Prefill and decode

During prefill, the model processes all prompt tokens and fills the KV cache. This phase is compute-heavy and determines time to first token. During decode, each new token attends to the cached keys and values. Decode is memory-bandwidth-bound because every generated token reads model weights and the growing cache.

The KV cache size is roughly two tensors (keys and values) times layers times KV heads times head dimension times sequence length times batch size times bytes per element. Grouped-query attention reduces KV heads and therefore cache size. Long contexts and large batches multiply the cost.

## Batching and scheduling

Static batching waits for a full batch and runs it to completion, wasting capacity when sequences finish early. Continuous batching admits new requests as slots free up, improving throughput. PagedAttention stores the KV cache in fixed-size blocks, reducing fragmentation and enabling flexible sharing.

Prefix caching reuses the KV state for a shared prompt prefix, which helps system prompts and multi-turn conversations. Chunked prefill interleaves prompt processing with decode to smooth latency.

### Optimization levers

- Quantize weights and activations to reduce memory and increase throughput.
- Use speculative decoding with a small draft model to propose tokens for verification.
- Choose tensor parallelism when a model does not fit on one device.
- Cap output length and stop sequences to avoid wasted decode.
- Tune batch size against latency SLOs, not throughput alone.

## Measure the right metrics

Time to first token, time per output token, end-to-end latency, throughput, and goodput under a latency constraint all matter. A configuration that maximizes tokens per second may violate interactive latency. Benchmark with realistic prompt and output length distributions.

Optimization is workload-specific. Establish a baseline, change one variable, and measure quality, latency, and cost together.`,
          objectives: [
            "Explain prefill versus decode and identify the bottleneck in each.",
            "Estimate KV-cache memory from model and workload parameters.",
            "Apply continuous batching, paged attention, prefix caching, and quantization.",
            "Benchmark with time to first token, inter-token latency, throughput, and goodput.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Estimate KV-cache memory for a model at two context lengths and batch sizes. Benchmark the same model with and without prefix caching, then report time to first token, inter-token latency, and throughput.",
          project:
            "Build an inference benchmark harness for an open model that sweeps batch size, context length, and quantization. Produce a report with latency-throughput curves and a recommended serving configuration for an interactive SLO.",
          resourceSlugs: [
            "hf-llm-optimization",
            "paged-attention-paper",
            "vllm-docs",
            "llama-cpp",
          ],
        },
        {
          slug: "llm-engineer-serving-engines",
          title: "Serving Engines",
          introduction:
            "An inference engine is a scheduler, a memory manager, and a set of optimized kernels behind an API. Choosing one affects throughput, latency, hardware support, and operational complexity. This topic compares the major options and the decisions that surround them.",
          explanation: `## What a serving engine does

A production engine accepts requests, schedules them into batches, manages the KV cache, runs prefill and decode, and streams tokens back. It may support multiple models, adapters, quantization formats, and tensor parallelism. The scheduling policy and memory manager often matter as much as raw kernel speed.

vLLM popularized PagedAttention and continuous batching and offers an OpenAI-compatible API. SGLang emphasizes structured generation and runtime scheduling, with strong support for constrained decoding. TensorRT-LLM compiles models into optimized NVIDIA kernels and can deliver high throughput at the cost of a more complex build pipeline. Triton Inference Server provides a general serving layer with model repositories, dynamic batching, and multi-framework support.

## Choosing an engine

- Hardware: NVIDIA, AMD, Apple silicon, or CPU.
- Model support: architecture, quantization format, adapters, multimodal inputs.
- Features: structured output, prefix caching, speculative decoding, multi-LoRA.
- Operations: metrics, health checks, autoscaling, model loading time.
- Team skills: compiled engines need more specialized maintenance.

Benchmark on your workload. Published throughput numbers often use short prompts and generous latency budgets that do not match interactive products.

### Production concerns

- Load models at startup and verify readiness before routing traffic.
- Expose Prometheus metrics for queue depth, cache usage, and token throughput.
- Configure request timeouts and maximum context length.
- Version the engine and model artifacts together.
- Test rolling upgrades and rollback with in-flight requests.
- Isolate tenants when batching could leak data or create noisy neighbors.

## Autoscaling

LLM workers are expensive and slow to start. Scale on queue depth and token throughput rather than CPU. Keep warm capacity for latency-sensitive traffic, and use a queue or admission control to avoid overload. A cold start that takes minutes is an outage for interactive users.

The engine is one layer. Reliability also depends on the gateway, authentication, rate limits, observability, and the fallback path when capacity is exhausted.`,
          objectives: [
            "Describe the core functions of an LLM serving engine.",
            "Compare vLLM, SGLang, TensorRT-LLM, and Triton for a given workload.",
            "Configure readiness, timeouts, metrics, and maximum context limits.",
            "Plan autoscaling and capacity around startup time and queueing.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Deploy the same open model on two serving engines and benchmark both with identical prompts. Compare time to first token, inter-token latency, throughput, memory, and setup complexity, then recommend one for an interactive product.",
          project:
            "Stand up a production-shaped serving deployment with an OpenAI-compatible endpoint, readiness checks, Prometheus metrics, request limits, a load test, and a rollback plan.",
          resourceSlugs: [
            "vllm-docs",
            "sglang",
            "tensorrt-llm",
            "triton-inference-server",
          ],
        },
        {
          slug: "llm-engineer-structured-generation",
          title: "Structured Generation",
          introduction:
            "Asking a model to return JSON is not the same as guaranteeing JSON. Constrained decoding masks invalid tokens at each step, turning a schema into a hard constraint on the output. This topic explains how the technique works and where it can still go wrong.",
          explanation: `## Constrained decoding

At each generation step, the model produces logits over the vocabulary. A constrained decoder computes which tokens are valid given the current state of a grammar or schema, then masks the rest before sampling. The result is guaranteed to follow the grammar, assuming the implementation and tokenizer handling are correct.

Common implementations compile a JSON schema, regular expression, or context-free grammar into a finite-state machine. Libraries such as Outlines, XGrammar, and engine-native constrained decoding use variants of this approach. Support and performance differ by engine.

## Why it is not a complete solution

A valid object can still be semantically wrong. Constrained decoding does not verify that an order ID exists, a date is in range, or a citation supports a claim. It also cannot fix a schema that is ambiguous or too complex for the model to fill well.

Some schemas are expensive to constrain. Deep nesting, large unions, and free-form fields can slow decoding or force awkward tokenization. Keep schemas simple and test performance with realistic outputs.

### Practical guidance

- Define the schema before choosing a model or engine.
- Use enums and bounded fields where possible.
- Validate semantically after generation, even when decoding is constrained.
- Test the tokenizer boundary cases for whitespace and special characters.
- Measure the latency overhead of constrained decoding.
- Have a fallback for schemas the engine cannot compile.

## Tool calling

Tool calls are structured generation plus execution. Constrain the arguments, validate authorization, and treat the result as untrusted input. A grammar guarantees shape, not intent. The model can propose a syntactically perfect call that should never run.

## Evaluation

Test schema validity, semantic correctness, latency, and refusal behavior. Include adversarial prompts that try to inject extra fields or break the grammar. Compare constrained and unconstrained generation on quality, not just format, because constraints can change how the model reasons.`,
          objectives: [
            "Explain how logit masking enforces a grammar or JSON schema.",
            "Choose a constrained-decoding implementation that fits the serving engine.",
            "Recognize the semantic limits of syntactically valid output.",
            "Measure latency and quality effects of constrained generation.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Implement JSON-schema-constrained generation with an open model and engine. Test valid, ambiguous, and adversarial inputs, measure schema validity and latency, and add semantic validation for two fields the grammar cannot check.",
          project:
            "Build a structured extraction endpoint with constrained decoding, semantic validation, a fallback path for unsupported schemas, and a benchmark comparing constrained and unconstrained quality and latency.",
          resourceSlugs: [
            "sglang",
            "vllm-docs",
            "hugging-face-transformers-docs",
          ],
        },
        {
          slug: "llm-engineer-local-inference",
          title: "Local and Edge Inference",
          introduction:
            "Running a model locally changes the economics and privacy profile of an application. It also exposes hardware constraints that hosted APIs hide. This topic covers quantization formats, local runtimes, and the tradeoffs of deploying models outside a data center.",
          explanation: `## Quantization for local hardware

Local inference is usually limited by memory capacity and bandwidth. Quantization reduces weight precision: 8-bit, 5-bit, 4-bit, and lower formats trade accuracy for size and speed. GGUF is a common container format for quantized models used by llama.cpp, with naming schemes that encode the quantization method and bit width.

Not all quantization is equal. Some methods quantize most tensors while keeping sensitive layers at higher precision. Key-value caches can also be quantized, which matters for long contexts. Evaluate quality on your task rather than assuming a format is lossless.

## Runtimes

llama.cpp is a C/C++ inference implementation optimized for CPUs, GPUs, and Apple silicon, and it defines the GGUF ecosystem. Ollama wraps local model management and serving in a developer-friendly interface. Both can expose an HTTP API, which makes them useful for prototypes and privacy-sensitive desktop applications.

### Hardware realities

- CPU inference is viable for smaller models but sensitive to memory bandwidth.
- GPU offloading speeds up layers that fit in VRAM; the rest run on CPU.
- Apple silicon uses unified memory, allowing larger models than a comparably priced discrete GPU in some configurations.
- Context length consumes memory in addition to model weights.
- Batch size and concurrency are limited by available memory.

## When local makes sense

Local inference fits offline tools, privacy-sensitive data, low-volume workloads, and applications where a per-token API cost is unacceptable. It is less attractive when you need frontier quality, high concurrency, or minimal operational burden.

## Evaluate before committing

Benchmark tokens per second, time to first token, memory use, and quality on representative tasks. Test long contexts and concurrent requests. Measure energy and hardware cost if the deployment is at scale.

Keep the model and runtime versions pinned. Local deployments drift silently when a user updates a runtime or swaps a quantization file. Provide a compatibility check and a clear fallback when the model cannot load.`,
          objectives: [
            "Explain quantization formats and their quality, memory, and speed tradeoffs.",
            "Choose between llama.cpp, Ollama, and hosted inference for a use case.",
            "Estimate memory requirements for weights, context, and concurrency.",
            "Benchmark local quality, latency, and resource use before deployment.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Run the same model at two quantization levels with llama.cpp or Ollama. Measure tokens per second, memory, and quality on a ten-question task, then test a long-context request and record where memory becomes the limit.",
          project:
            "Build a local inference package for a desktop or offline use case with a pinned model, quantization choice, hardware compatibility check, benchmark report, and fallback behavior when memory is insufficient.",
          resourceSlugs: [
            "llama-cpp",
            "ollama",
            "hf-llm-optimization",
          ],
        },
      ],
    },
    {
      slug: "evaluation-and-production",
      title: "Evaluation and Production",
      description:
        "Measure model quality and safety, then operate LLM services with versioning, observability, and rollback.",
      stage: "production",
      topics: [
        {
          slug: "llm-engineer-llm-evaluation",
          title: "LLM Evaluation",
          introduction:
            "Benchmark scores are not product quality. A model can top a public leaderboard and fail on your domain, your format, or your safety requirements. This topic covers rigorous evaluation design, from task suites to judge calibration and contamination checks.",
          explanation: `## Start with the task

Define the behavior you need: answer correctness, reasoning, code execution, retrieval faithfulness, instruction following, refusal behavior, or multi-turn coherence. Each requires different data and scoring. A generic benchmark is at best a screening signal.

Build a task suite from real inputs and edge cases. Include easy, medium, and hard examples, plus negative cases where the correct behavior is to abstain. Keep a held-out set that is not used for prompt or model selection.

## Scoring methods

Exact match and multiple-choice accuracy are cheap and reproducible but narrow. Execution-based tests work for code. Rubrics and LLM judges handle open-ended outputs but need calibration. Pairwise comparisons produce win rates and Elo-style rankings, though they depend on the opponent set and judge.

For LLM judges, measure agreement with human labels, randomize answer order, and control for length. A judge that prefers verbose answers can make a model look better while making the product worse.

### Rigor checklist

- Report sample sizes and confidence intervals.
- Evaluate per slice, not only in aggregate.
- Check for benchmark contamination and data leakage.
- Compare against a strong baseline, not just an older version.
- Include cost, latency, and safety in the release decision.
- Version datasets, prompts, and decoding settings.

## Public benchmarks

HELM evaluates models across accuracy, robustness, fairness, bias, and efficiency. Inspect AI supports reproducible, sample-level evaluation with solvers and scorers. Public leaderboards are useful for orientation, but they cannot tell you whether a model fits your product.

## From offline to online

Offline evaluation gates a release. Online evaluation measures real task success, user satisfaction, and failure rates. Sample production traces into the offline set. A model that wins offline but increases escalations online is not an improvement.

Evaluation is an ongoing engineering system, not a one-time report.`,
          objectives: [
            "Design task-specific evaluation suites with held-out and negative examples.",
            "Choose scoring methods and calibrate LLM judges against human labels.",
            "Report uncertainty, slice performance, and contamination checks.",
            "Combine offline benchmarks with online product evidence.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Build a 50-example evaluation suite for a domain task with three scoring methods: exact match, an execution check, and a rubric judge. Compare two models, report confidence intervals, and identify one case where the aggregate score hides a critical failure.",
          project:
            "Create an evaluation report for two open models on a realistic task, including task design, judge calibration, per-slice results, contamination review, cost and latency, and a release recommendation.",
          resourceSlugs: [
            "helm",
            "inspect-ai",
            "llm-as-judge-paper",
            "openai-evals",
          ],
        },
        {
          slug: "llm-engineer-red-teaming-and-safety",
          title: "Red Teaming and Safety",
          introduction:
            "A model that behaves well on ordinary prompts can still be manipulated, leak data, or produce harmful content under adversarial pressure. Red teaming is the structured attempt to find those failures before users or attackers do. This topic covers threats, methods, and defenses.",
          explanation: `## Threat categories

Jailbreaks try to bypass safety behavior through role-play, encoding, hypothetical framing, or multi-turn escalation. Prompt injection targets applications by placing instructions in untrusted content. Data extraction attempts to recover training data, system prompts, or secrets. Excessive agency covers tool-using systems that take unsafe actions.

MITRE ATLAS provides an adversarial threat matrix for AI systems. OWASP's LLM Top 10 gives a risk taxonomy for applications. Use both to structure a review rather than relying on a generic checklist.

## Running a red team

Define scope and rules of engagement. Assemble diverse perspectives: security engineers, domain experts, and people who understand the product's failure costs. Test direct requests, indirect injection through documents and tools, multilingual and encoded inputs, and multi-turn manipulation.

Record the exact prompt, model, configuration, and response. Classify severity by impact and likelihood. A successful jailbreak that produces offensive text is different from one that exfiltrates another user's data.

### Defense layers

- Safety training and refusal behavior in the model.
- Input and output classifiers for known harm categories.
- Application-level authorization and least-privilege tools.
- Sandboxing for code and browser actions.
- Monitoring and rate limits for abuse.
- Human review for high-stakes decisions.

No single layer is sufficient. Defense in depth assumes that some prompts will bypass the model's safety behavior.

## Safety evaluation

Measure false negatives and false positives. An over-refusing model damages usability and can disproportionately affect certain users. Evaluate across languages and dialects, because safety behavior often degrades outside the dominant training language.

## Governance

Document intended use, prohibited use, known limitations, and escalation paths. Frameworks such as Anthropic's Responsible Scaling Policy show how capability thresholds can be tied to safeguards. For most teams, the practical version is a release checklist, an incident process, and a commitment to monitor after launch.`,
          objectives: [
            "Map jailbreak, prompt injection, data extraction, and excessive agency threats.",
            "Design a red-team exercise with scope, severity, and evidence capture.",
            "Apply layered defenses across model, application, tools, and monitoring.",
            "Measure refusal false positives and document governance and incident response.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Run a structured red-team exercise against an open model and a small tool-using application. Test five jailbreak strategies and two indirect injection paths, classify findings by severity, and propose one control for each high-severity issue.",
          project:
            "Produce a safety assessment for a model-backed feature: threat model, red-team findings, control inventory, false-positive analysis, residual risk, and an incident response plan.",
          resourceSlugs: [
            "lilian-adversarial-attacks",
            "owasp-llm-top-10",
            "mitre-atlas",
            "anthropic-responsible-scaling",
          ],
        },
        {
          slug: "llm-engineer-llmops",
          title: "LLMOps",
          introduction:
            "Operating an LLM service means managing models, prompts, capacity, cost, and quality as one changing system. Unlike a traditional model deployment, the behavior can shift when a prompt changes, a provider updates a model, or retrieval data drifts. This topic covers the operating model.",
          explanation: `## Version everything that affects behavior

Version the model, tokenizer, chat template, prompts, decoding parameters, adapters, retrieval index, and evaluation dataset. A response should be traceable to all of them. Store artifacts in a registry with promotion stages and evaluation evidence.

Prompt changes deserve the same review as code changes. Treat them as configuration with tests, not as strings edited in production.

## Deployment and rollout

Use shadow traffic to compare a candidate against the incumbent without affecting users. Then canary a small percentage, monitor quality and latency, and expand gradually. Keep the previous model and prompt deployable. A rollback should be fast and reversible.

Capacity planning must account for model load time, GPU memory, concurrency, and provider quotas. Autoscale on queue depth and token throughput, not CPU. Protect the system with admission control and per-tenant rate limits.

### Observability

- Trace requests across retrieval, prompting, generation, and tools.
- Record token counts, latency, finish reasons, and model versions.
- Capture user feedback and downstream outcomes.
- Monitor cost per successful task and per tenant.
- Alert on quality regressions, error spikes, and capacity saturation.
- Sample traces for offline evaluation.

## Incident response

Define what counts as an incident: a safety failure, a data leak, a quality regression, or an outage. Have a runbook that identifies the owner, the rollback path, and the communication channel. Preserve traces and prompts for investigation, with privacy controls.

## Cost and lifecycle

Models are deprecated. Track provider deprecation notices and maintain an upgrade path. Evaluate new models against the same suite before switching. Budget for retraining, reindexing, and evaluation, not just inference.

LLMOps is a feedback loop: production evidence informs evaluation, evaluation informs changes, and changes are rolled out with controls. The discipline is what turns a model demo into a dependable service.`,
          objectives: [
            "Version models, prompts, templates, adapters, indexes, and evaluation data together.",
            "Roll out changes with shadow traffic, canaries, and tested rollback.",
            "Instrument traces, cost, quality, and capacity with actionable alerts.",
            "Plan incident response, model deprecation, and lifecycle upgrades.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Create a release checklist for an LLM service covering artifacts, evaluation gates, shadow traffic, canary thresholds, rollback, and monitoring. Apply it to a prompt change and a model upgrade, noting where the steps differ.",
          project:
            "Build an LLMOps runbook for a deployed model service with a version registry, rollout and rollback procedure, observability dashboard, incident template, and a model deprecation plan.",
          resourceSlugs: [
            "martin-fowler-llmops",
            "langfuse-docs",
            "opentelemetry-genai",
            "chip-huyen-ai-engineering",
          ],
        },
      ],
    },
  ],
};
