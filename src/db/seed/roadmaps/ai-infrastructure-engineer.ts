import type { SeedRoadmap } from "../types";

export const aiInfrastructureEngineerRoadmap: SeedRoadmap = {
  slug: "ai-infrastructure-engineer",
  title: "AI Infrastructure Engineer",
  description:
    "A working path for engineers who need to serve, schedule, and operate language models on real hardware. It covers inference mechanics, GPU scheduling, batching and quantization, distributed serving, autoscaling, observability, cost, and incident response.",
  audience:
    "Platform, infrastructure, and MLOps engineers who are comfortable with Linux, containers, and basic machine learning and want to run model serving reliably.",
  difficulty: "advanced",
  estimatedDuration: "12–16 weeks at 8–10 hours per week",
  modules: [
    {
      slug: "infra-foundations",
      title: "Inference and Platform Foundations",
      description:
        "Learn where latency and memory actually go, deploy a model server once, and build the scheduling and reliability vocabulary the rest of the roadmap depends on.",
      stage: "foundations",
      topics: [
        {
          slug: "ai-infra-inference-workloads",
          title: "Inference Workloads and Hardware Limits",
          introduction:
            "A model server is a latency machine constrained by memory bandwidth, cache capacity, and batching decisions. Before tuning a deployment, you need a working model of what each request costs in time and memory.",
          explanation:
            "## Prefill and decode are different regimes\n\nInference has two phases. Prefill processes the prompt tokens together, which produces large matrix multiplications and is usually compute-bound. Decode generates one token per active sequence per step, loading the model weights and the KV cache for every token, which is usually memory-bandwidth-bound. That difference explains why prompt-heavy traffic and long-generation traffic stress different resources. It also explains why time to first token and time per output token must be measured separately.\n\n### Roofline reasoning in practice\n\nArithmetic intensity is the number of operations performed per byte moved. A decode step with batch size one has low intensity: it reads billions of weight bytes to produce one token. Increasing the batch reuses those weights across sequences and raises intensity until the workload becomes compute-bound or the KV cache no longer fits. Quantization lowers bytes per parameter and therefore helps the memory-bound phase directly. Tensor cores help the compute-bound phase. Optimizing the wrong phase produces disappointing results.\n\n## Budget the GPU memory\n\nWeights consume roughly parameter count times bytes per parameter: a seven-billion-parameter model at FP16 needs about fourteen gigabytes before any cache. The KV cache consumes two times layers times KV heads times head dimension times sequence length times active sequences times bytes per element, with additional overhead for block allocation. Activations, communication buffers, CUDA graphs, and fragmentation consume more. Long contexts can make the KV cache larger than the weights, so context limits and concurrency limits are capacity decisions, not only product settings.\n\n### Metrics that describe the experience\n\nTrack time to first token, inter-token latency, end-to-end latency, tokens per second, and goodput, meaning throughput that still meets the latency target. A server reporting high aggregate tokens per second may be failing its interactive users if the queue wait is long. Measure at p50, p95, and p99 and report them per model, context length bucket, and tenant.\n\n## A capacity sketch\n\nEstimate weight memory, KV memory per request, and the target concurrency. If the sum exceeds device memory, reduce context, quantize, use tensor parallelism, or split traffic across replicas. Validate the estimate with a load test; real kernels, allocator behavior, and traffic shape will move the numbers.",
          objectives: [
            "Explain why prefill and decode have different hardware bottlenecks.",
            "Estimate weight and KV-cache memory for a given model and context.",
            "Use arithmetic intensity to reason about batching and quantization gains.",
            "Measure time to first token, inter-token latency, throughput, and goodput.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Estimate the weight memory and per-request KV-cache memory for a seven-billion-parameter model at eight-thousand-token context. Then measure actual GPU memory with a real server at concurrency one, four, and sixteen, and explain the gap.",
          resourceSlugs: [
            "hf-llm-optimization",
            "paged-attention-paper",
            "chip-huyen-ai-engineering",
            "vllm-docs",
          ],
        },
        {
          slug: "ai-infra-serving-basics",
          title: "Serving a Model End to End",
          introduction:
            "A serving stack is more than a model in a container. Tokenization, scheduling, streaming, health checks, and model loading all sit between an HTTP request and the first visible token.",
          explanation:
            "## The request path\n\nA request arrives at an HTTP or gRPC endpoint, passes authentication and rate limiting, and is tokenized. The scheduler decides when to admit it, the model runner performs prefill and then decode, and the detokenizer converts generated token IDs into text. With streaming, the server emits deltas as they are produced, which changes the client contract and the meaning of latency. Every stage can fail independently, so instrument each one.\n\n### The server's internal parts\n\nMost engines separate the API front end, a tokenizer, a scheduler, a KV-cache block manager, and one or more model runners. The scheduler batches requests, the block manager allocates cache pages, and the runner executes kernels. Some engines support multiple models per process; others assume one model per deployment. Understanding the boundary helps you choose what to scale and where to look when throughput drops.\n\n## An operational baseline\n\nExpose liveness and readiness separately. Readiness should fail while the model is loading and while the server cannot accept new work. Warm up the model with representative prompts to trigger kernel compilation and memory allocation. Set a maximum context length, a maximum request body size, a request timeout, and a concurrency limit. Return structured errors for overload, invalid input, and context overflow instead of dropping connections. If you expose an OpenAI-compatible API, verify streaming, tool calls, and usage reporting against the contract clients expect.\n\n### Containers and cold start\n\nPin the CUDA, driver, framework, and engine versions together; a working image on one node may fail on another. Bake model weights into the image for small models or mount a fast shared cache for large ones. Measure cold-start time from container start to readiness, including weight download and graph capture. Prefer a small warm pool over optimistic scale-to-zero for interactive traffic.\n\n## Validate with a load test\n\nSend a realistic mix of prompt lengths, output lengths, and concurrency. Measure latency percentiles, error rate, GPU memory, and throughput. Test the failure paths: an oversized prompt, a client disconnect, a model that generates until the token limit, and a node that disappears. A server is production-ready when its behavior under overload is defined, not only when a single request succeeds.",
          objectives: [
            "Trace a request through tokenization, scheduling, prefill, decode, and streaming.",
            "Configure readiness, warmup, context limits, timeouts, and structured errors.",
            "Build a reproducible container with pinned CUDA, engine, and model versions.",
            "Validate a deployment with a mixed load test and overload scenarios.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Deploy a small open model with vLLM in a container, send streaming and non-streaming requests, and record time to first token, inter-token latency, and GPU memory at concurrency one and eight.",
          project:
            "Build a reproducible single-node serving stack: pinned image, model cache, readiness checks, request limits, structured errors, and a load-test script that reports latency percentiles and memory. Include a runbook for starting, warming, and stopping the service.",
          resourceSlugs: ["vllm-docs", "triton-inference-server", "ollama"],
        },
        {
          slug: "ai-infra-gpu-scheduling",
          title: "GPU Scheduling and Isolation",
          introduction:
            "GPUs are not fungible compute. Memory, topology, and exclusivity make scheduling them closer to placing a database than spreading stateless web workers across a pool.",
          explanation:
            "## Why GPU scheduling is different\n\nA GPU has a fixed amount of high-bandwidth memory, and a model that does not fit cannot be rescued by more CPU. Many workloads expect exclusive access, and performance depends on topology: NVLink-connected GPUs communicate far faster than GPUs separated by PCIe or a network. The Kubernetes device plugin exposes GPUs as resources, but the default model is whole-device allocation. Memory, compute, and interconnect are not independently requestable unless you use partitioning features.\n\n### Kubernetes primitives\n\nRequest GPUs with resource limits such as nvidia.com/gpu, and make the request equal to the limit. Use node pools with taints and tolerations to keep GPU nodes dedicated, and labels to distinguish GPU generations, MIG profiles, and interconnect. Mount a larger shared-memory volume when the engine uses it. Set priority classes and quotas so a batch job cannot consume the interactive pool. Pod disruption budgets and topology spread constraints matter when a model replica is expensive to restart.\n\n## Isolation mechanisms\n\nMulti-Instance GPU partitions a supported device into separate instances with dedicated memory and compute slices, providing stronger isolation than time slicing. MPS allows concurrent processes to share a device but offers weaker fault and memory isolation. Time slicing interleaves workloads and is useful for development, not for predictable latency. Memory fragmentation and allocator behavior can make a device unusable even when the nominal free memory looks sufficient. Choose the isolation level based on the tenant model and the cost of a noisy neighbor.\n\n### Scheduling for inference\n\nBin-pack replicas to reduce idle devices, but preserve headroom for burst traffic. Prefer topology-aware placement for tensor-parallel deployments so the workers land on the same NVLink domain. Use priority classes for interactive traffic and preemptible capacity for batch work. Scale-to-zero saves money but adds cold-start latency; keep a warm minimum for user-facing services. Record why a pod was placed where it was, because GPU incidents are often scheduling incidents in disguise.\n\n## Validate the assumptions\n\nRun a small benchmark that measures tokens per second for one GPU, two GPUs with and without NVLink, and a MIG slice. The numbers will tell you which scheduling policy is worth the complexity.",
          objectives: [
            "Explain whole-device allocation, MIG, MPS, and time slicing.",
            "Configure Kubernetes GPU requests, node pools, taints, and quotas.",
            "Place tensor-parallel workloads with awareness of NVLink topology.",
            "Choose an isolation mechanism based on latency and tenant requirements.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Write Kubernetes manifests for two inference deployments: one whole-GPU interactive service with a pod disruption budget, and one batch worker restricted to a preemptible node pool. Explain each scheduling constraint in a comment.",
          prerequisites: ["ai-infra-serving-basics"],
          resourceSlugs: ["modal-docs", "google-mlops", "system-design-primer"],
        },
        {
          slug: "ai-infra-reliability-basics",
          title: "SLIs, Queues, and Capacity Signals",
          introduction:
            "Inference capacity does not degrade linearly. A server at eighty percent utilization can look healthy while a small traffic spike turns queue wait into a user-visible outage.",
          explanation:
            "## Define the service level\n\nStart with the user-visible contract: successful responses, time to first token, inter-token latency, and availability. Turn each into a service level indicator with a precise measurement window and a service level objective with a target. A useful SLO is measured at the edge, not only inside the model server, because queueing, authentication, and network time all affect the user. Keep separate objectives for interactive and batch traffic; averaging them hides the experience of the interactive users.\n\n### Queueing intuition\n\nFor a simple queue, waiting time grows sharply as utilization approaches one. Little's law relates the average number of requests in the system to arrival rate and time in system, which helps you reason about concurrency and queue depth. A server with no headroom has no ability to absorb a burst, a retry storm, or a slow model load. Provision for peak plus a safety margin, and measure the margin in the same units you use to autoscale.\n\n## Admission control and load shedding\n\nSet a maximum queue depth and reject excess work with a clear retry-after response rather than letting latency grow without bound. Prioritize interactive requests over batch work. Apply per-tenant rate limits so one client cannot consume the pool. If the model is saturated, a smaller model or a cached response may be better than a timeout. Define the degraded behavior in advance and make it observable.\n\n### Alert on symptoms and budgets\n\nAlert when the error budget is burning quickly, when time to first token exceeds the objective, or when the queue is persistently full. Do not page on a single GPU utilization spike; utilization is a cause, not a symptom. Use multi-window burn-rate alerts to catch both fast outages and slow regressions. Record the actions available to the on-call engineer: scale out, reduce context, shed batch traffic, fail over to another region, or roll back a model.\n\n## Test the limits\n\nRun a load test until the SLO breaks, then record the breaking point, the error mode, and the recovery time. Capacity planning is the practice of knowing that number before a customer discovers it.",
          objectives: [
            "Define edge-measured SLIs and SLOs for interactive and batch inference.",
            "Apply queueing reasoning to headroom, concurrency, and burst capacity.",
            "Implement admission control, prioritization, and per-tenant rate limits.",
            "Design burn-rate alerts and a documented degradation ladder.",
          ],
          estimatedMinutes: 110,
          exercise:
            "Define three SLOs for an inference service, then load-test it until each one breaks. Record the breaking concurrency, the dominant error mode, and the first metric that moved before users were affected.",
          prerequisites: ["ai-infra-serving-basics"],
          resourceSlugs: [
            "system-design-primer",
            "google-mlops",
            "martin-fowler-llmops",
          ],
        },
      ],
    },
    {
      slug: "infra-core",
      title: "Serving Mechanics and Optimization",
      description:
        "Understand the scheduler, KV cache, quantization formats, engine choices, and local runtimes that determine throughput and cost.",
      stage: "core",
      topics: [
        {
          slug: "ai-infra-batching-kv-cache",
          title: "Continuous Batching and KV Cache Management",
          introduction:
            "Batching is the main lever for GPU efficiency, but naive batching wastes memory on padding and forces every request to wait for the slowest one. Modern serving engines schedule at the token level and manage the cache in pages.",
          explanation:
            "## Static batching and its limits\n\nStatic batching groups requests, pads them to a common length, and runs the group to completion. Padding wastes compute, a short request waits behind a long one, and the batch cannot accept a new arrival. Continuous batching, also called iteration-level scheduling, makes an admission decision at every decode step. Finished sequences leave, new ones join, and the batch stays full. The result is higher throughput at the cost of a more complex scheduler.\n\n### PagedAttention\n\nThe KV cache for a long sequence is large and was traditionally stored in contiguous memory, which causes fragmentation and makes sharing difficult. PagedAttention divides the cache into fixed-size blocks and stores a block table per sequence. Blocks can be allocated on demand, shared across requests with a common prefix, and copied lazily on write. The vLLM paper describes how this reduces memory waste and enables prefix sharing. The tradeoff is indirection and block-table management, which the engine handles but which shows up in tuning knobs.\n\n## Chunked prefill\n\nA long prompt can monopolize a decode step and spike inter-token latency for everyone else. Chunked prefill splits the prompt into pieces and interleaves them with decode work. This improves fairness and smooths latency, at the cost of a slightly longer time to first token for the long request. The right policy depends on whether the product values first-token latency or steady streaming.\n\n### Tuning the scheduler\n\nKey parameters include the maximum number of sequences in a batch, the maximum number of batched tokens, the fraction of GPU memory reserved for the cache, and the swap space for preempted sequences. Raising concurrency increases throughput until the cache fills and the engine starts preempting. Preemption protects correctness but adds latency and can thrash. Measure the preemption rate and the prefix-cache hit rate alongside throughput. A configuration that is fast on one prompt-length distribution can be poor on another.\n\n## Benchmark the shape of your traffic\n\nUse a realistic mix: short chat turns, long documents, shared system prompts, and occasional very long outputs. Report time to first token, inter-token latency, and throughput for each bucket. The goal is not the highest tokens per second in isolation; it is the highest goodput that still meets the latency objective.",
          objectives: [
            "Compare static and continuous batching on padding, latency, and utilization.",
            "Explain how paged KV-cache blocks reduce fragmentation and enable sharing.",
            "Reason about chunked prefill and its effect on first-token and inter-token latency.",
            "Tune concurrency and memory parameters using preemption and cache-hit metrics.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Benchmark a serving engine with concurrency one, eight, and thirty-two under a mixed prompt-length workload. Record throughput, p95 time to first token, p95 inter-token latency, and preemption count, then identify the point where added concurrency stops helping.",
          project:
            "Tune a serving deployment for two workloads: a chat endpoint with short prompts and a document endpoint with long prompts. Produce a configuration and benchmark report for each, including the chosen batch limits, memory fraction, prefill policy, and the evidence that the configuration meets its latency target.",
          prerequisites: [
            "ai-infra-inference-workloads",
            "ai-infra-serving-basics",
          ],
          resourceSlugs: [
            "paged-attention-paper",
            "vllm-docs",
            "sglang",
            "hf-llm-optimization",
          ],
        },
        {
          slug: "ai-infra-quantization",
          title: "Quantization and Precision Tradeoffs",
          introduction:
            "Quantization is the most direct way to reduce model memory and increase throughput, but every format trades range, precision, and kernel support. The useful question is not which format is smallest, but which one preserves the quality your product needs on the hardware you operate.",
          explanation:
            "## Numeric formats\n\nFP32 is rarely used for serving. FP16 and BF16 halve the bytes per parameter; BF16 keeps FP32's exponent range and is generally easier to train and serve without loss scaling. FP8 comes in E4M3 and E5M2 variants with different range and precision tradeoffs and requires hardware support. INT8 and INT4 offer further compression but need scaling strategies. The format interacts with the kernel: a theoretically attractive INT4 model may run slowly if the serving engine lacks an optimized path for that shape and GPU generation.\n\n### Methods\n\nWeight-only quantization stores weights at low precision and dequantizes during compute; it reduces memory and helps memory-bound decode. W8A8 quantizes both weights and activations and can use integer tensor cores, but activation outliers make calibration important. GPTQ and AWQ are post-training weight quantization methods with different handling of salient weights and grouping. Group size controls how many weights share a scale: smaller groups improve accuracy at the cost of metadata. KV-cache quantization is separate and can dramatically reduce long-context memory, but it directly affects attention quality.\n\n## Evaluate quality on your tasks\n\nPerplexity is a weak signal for chat, code, structured output, and long-context retrieval. Build a task evaluation set with exact-match checks, rubric-graded answers, schema validity, and a long-context case. Compare the quantized model against the FP16 or BF16 baseline on the same prompts and decoding settings. Watch for degradation in instruction following, tool-call formatting, and multilingual output, which may not appear in a general benchmark. Report the quality delta next to the latency and memory gain.\n\n### Deploy with the grain of the hardware\n\nCheck that the engine, CUDA version, and GPU generation support the chosen kernels. TensorRT-LLM provides optimized paths for NVIDIA hardware; llama.cpp is strong for local and CPU or Apple silicon use; vLLM supports a range of quantization methods across GPUs. Validate numerical stability, especially for long generations and high concurrency. Keep an unquantized fallback for cases where quality matters more than cost, and make the choice visible in routing and evaluation.",
          objectives: [
            "Compare FP16, BF16, FP8, INT8, and INT4 on range, precision, and memory.",
            "Distinguish weight-only, W8A8, GPTQ, AWQ, and KV-cache quantization.",
            "Evaluate quantized models on task quality, schema validity, and long context.",
            "Match a quantization method to engine and hardware kernel support.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Quantize a small open model to INT8 and INT4 with two methods, then run the same twenty-task evaluation against the BF16 baseline. Report quality delta, memory, time to first token, and tokens per second.",
          project:
            "Produce a quantization bakeoff for a production candidate. Compare at least three configurations across quality, latency, memory, and long-context behavior, then recommend one with an explicit fallback policy and a monitoring plan for quality regressions.",
          prerequisites: ["ai-infra-batching-kv-cache"],
          resourceSlugs: [
            "hf-llm-optimization",
            "tensorrt-llm",
            "llama-cpp",
            "vllm-docs",
          ],
        },
        {
          slug: "ai-infra-serving-engines",
          title: "Choosing a Serving Engine",
          introduction:
            "vLLM, SGLang, Triton, and TensorRT-LLM overlap in features but optimize for different constraints. The right choice depends on model support, hardware, latency targets, and how much operational complexity you can absorb.",
          explanation:
            "## What every engine must do\n\nA serving engine loads weights, tokenizes input, schedules prefill and decode, manages the KV cache, executes kernels, detokenizes output, and exposes an API. Around that core sit concerns such as continuous batching, prefix caching, tensor parallelism, quantization, structured output, observability, and multi-model hosting. Compare engines on these capabilities and on the maturity of the specific model architecture you need, not only on headline throughput.\n\n### Four distinct profiles\n\nvLLM is a general-purpose, high-throughput engine with PagedAttention, continuous batching, an OpenAI-compatible server, and broad model and quantization support. SGLang focuses on fast serving with efficient runtime scheduling and strong support for structured generation and complex prompting workloads. NVIDIA Triton Inference Server is a multi-framework serving platform with dynamic batching, model repositories, ensembles, and production integrations; it is often the choice when models from several runtimes must share one serving layer. TensorRT-LLM compiles models into optimized NVIDIA kernels and is appropriate when maximum performance on supported hardware justifies a more involved build and validation process.\n\n## Selection criteria\n\nCheck architecture support and how quickly new models arrive. Check quantization and parallelism support on your GPU generation. Check the API surface, streaming behavior, and tool-call compatibility. Check metrics, tracing, and logging. Check whether the project accepts the license and operational model your organization requires. Run a benchmark with your traffic shape, not a vendor benchmark with a different prompt distribution.\n\n### Integration and operations\n\nPut a gateway in front of the engine to handle authentication, quotas, routing, and model aliases. Keep the engine behind a stable internal contract so it can be replaced. Use canary deployments and shadow traffic for a new engine or model version. Capture engine version, model revision, and configuration in every trace. A faster engine that is hard to debug or upgrade is not automatically the better production choice.\n\n## Decide with evidence\n\nDeploy the same model on two candidates, run the same load test, and compare time to first token, inter-token latency, throughput, memory, startup time, and failure behavior. Write a short decision record that states the workload assumptions and the conditions that would trigger a revisit.",
          objectives: [
            "Identify the core components and operational features of a serving engine.",
            "Compare vLLM, SGLang, Triton, and TensorRT-LLM on concrete workloads.",
            "Evaluate model support, quantization, parallelism, and observability.",
            "Run a fair engine bakeoff and document the decision.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Deploy the same model on two engines and run an identical load test. Compare p95 time to first token, inter-token latency, throughput, memory, startup time, and the quality of the metrics exposed.",
          project:
            "Write an engine decision record for a product with one interactive chat workload and one long-document workload. Include benchmark evidence, a deployment diagram, a migration plan, and the criteria that would justify switching engines later.",
          prerequisites: ["ai-infra-batching-kv-cache"],
          resourceSlugs: [
            "vllm-docs",
            "sglang",
            "triton-inference-server",
            "tensorrt-llm",
          ],
        },
        {
          slug: "ai-infra-local-edge",
          title: "Local and Edge Inference",
          introduction:
            "Not every model belongs in a data center. Local inference offers privacy, offline operation, and predictable marginal cost, but it trades away the throughput and operational tooling of a shared GPU fleet.",
          explanation:
            "## Memory bandwidth sets the ceiling\n\nFor single-stream generation, tokens per second is roughly memory bandwidth divided by bytes read per token. A quantized model that fits in memory can be fast even on a CPU; a larger model that spills to disk will not be. Apple silicon's unified memory, consumer GPUs, and server CPUs each have different bandwidth and kernel support. Context length matters too: a larger KV cache consumes memory and can force layers off the device, reducing speed.\n\n### llama.cpp and GGUF\n\nllama.cpp is a C and C++ implementation designed for efficient local inference. GGUF is its model container format, bundling weights, tokenizer metadata, and quantization details. The runtime supports CPU execution, Metal on Apple silicon, CUDA, and layer offloading, which lets you keep part of a model on the GPU and part on the CPU. Memory mapping reduces load time and shared memory pressure. The tradeoff is that extreme quantization and partial offload can degrade quality and throughput in ways that are workload-dependent.\n\n## Ollama as a developer runtime\n\nOllama packages model download, a local server, and a simple API. A Modelfile defines the base model, system prompt, and parameters; the runtime manages model storage and keeps a model loaded for a period after a request. It is excellent for development, prototypes, and single-user tools. It is not a multi-tenant serving platform: concurrency, isolation, and observability are limited compared with a data-center engine.\n\n### When local makes sense\n\nChoose local inference when data cannot leave the device, when connectivity is unreliable, when the workload is low-volume and latency-sensitive, or when the marginal cost of a hosted API dominates. Measure the actual tokens per second, memory, startup time, and quality on the target hardware. For a team tool, a small local model plus retrieval may beat a larger hosted model on privacy and cost. For a public product with bursty traffic, a managed GPU deployment is usually the better fit.\n\n## Design for the device\n\nPin the model revision, record the quantization, and test on the slowest supported machine. Provide a fallback to a hosted model when the local model is unavailable or the task exceeds its capability. Treat model files as artifacts with licenses and checksums, and make updates explicit rather than silently downloading a new version.",
          objectives: [
            "Relate memory bandwidth and quantization to local token throughput.",
            "Explain GGUF, memory mapping, and layer offload in llama.cpp.",
            "Use Ollama for local development while recognizing its operational limits.",
            "Choose local or hosted inference based on privacy, latency, and volume.",
          ],
          estimatedMinutes: 110,
          exercise:
            "Run a four-bit quantized model locally with llama.cpp or Ollama, measure tokens per second at short and long context, and compare the result with a hosted endpoint on the same prompts.",
          resourceSlugs: ["llama-cpp", "ollama", "hf-llm-optimization"],
        },
      ],
    },
    {
      slug: "infra-advanced",
      title: "Distributed Serving and Scale",
      description:
        "Scale beyond one device with model parallelism, route traffic across replicas and model tiers, and run offline inference without wasting expensive GPUs.",
      stage: "advanced",
      topics: [
        {
          slug: "ai-infra-distributed-inference",
          title: "Distributed Inference",
          introduction:
            "When a model does not fit on one device, or one device cannot meet the latency target, serving has to cross a network. Distributed inference is a communication problem as much as a compute problem.",
          explanation:
            "## Why one GPU is not enough\n\nA model's weights, its KV cache, and the compute needed for a latency target each impose a separate limit. A large model may not fit even at low precision, a long-context workload may exhaust memory through the cache alone, and a high-traffic service may need more replicas than a single node can host. The first response is usually quantization or a smaller model; distributed serving is for cases where those are insufficient or unacceptable.\n\n### Parallelism strategies\n\nTensor parallelism splits individual weight matrices across devices. Each layer performs a collective such as all-reduce or all-gather, so the workload is communication-heavy and benefits from NVLink. Pipeline parallelism assigns groups of layers to stages and passes activations between them; it reduces per-device memory but introduces pipeline bubbles and requires careful micro-batching. Data parallelism runs independent replicas of the whole model and is the simplest way to scale throughput for models that fit on one device. Expert parallelism distributes mixture-of-experts layers and routes tokens to the devices that hold the selected experts. In practice, serving deployments combine tensor parallelism within a node, pipeline parallelism across nodes, and data-parallel replicas for capacity.\n\n## Interconnect and topology\n\nNVLink offers much higher bandwidth and lower latency than PCIe. InfiniBand or high-speed Ethernet connects nodes. The placement of tensor-parallel ranks matters: crossing a slow link turns a compute-bound layer into a communication-bound one. Measure interconnect bandwidth and collective latency before choosing a parallel size. A configuration that works in a benchmark on one node may collapse when the same ranks are spread across a network.\n\n### Serving a distributed model\n\nOne process typically acts as the API front end while workers hold model shards. The engine coordinates collectives, health checks, and request routing. If a worker fails, the replica may be unusable until it restarts; plan for that blast radius. Expose per-rank metrics and log the parallelism configuration with every deployment. Test failure and restart, not only steady-state throughput.\n\n## Start with the smallest viable configuration\n\nMeasure single-GPU throughput and memory first. Add tensor parallelism only when the model does not fit or latency requires it, and validate the scaling efficiency. If two GPUs produce far less than twice the throughput, the bottleneck is communication, batching, or the host, not the model.",
          objectives: [
            "Identify when a workload requires tensor, pipeline, expert, or data parallelism.",
            "Explain the communication cost of tensor parallelism and its topology sensitivity.",
            "Configure a multi-GPU serving deployment with health checks and per-rank metrics.",
            "Measure scaling efficiency and recognize communication-bound behavior.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Calculate the weight memory for a seventy-billion-parameter model at FP16 and BF16, then determine the minimum tensor-parallel size for a node with four eighty-gigabyte GPUs after reserving memory for KV cache and activations.",
          project:
            "Serve a model that requires at least two GPUs with tensor parallelism. Benchmark one, two, and four-way configurations where possible, record scaling efficiency and interconnect topology, and write a failure test that kills one worker and documents the recovery behavior.",
          prerequisites: [
            "ai-infra-inference-workloads",
            "ai-infra-gpu-scheduling",
            "ai-infra-serving-engines",
          ],
          resourceSlugs: [
            "vllm-docs",
            "tensorrt-llm",
            "sglang",
            "paged-attention-paper",
          ],
        },
        {
          slug: "ai-infra-routing-autoscaling",
          title: "Model Routing and Autoscaling",
          introduction:
            "A production inference platform rarely serves one model behind one load balancer. Routing decides which model, replica, and region handles each request, and autoscaling decides how much capacity exists to choose from.",
          explanation:
            "## Routing dimensions\n\nRoute by task difficulty: a small model can handle classification, extraction, and simple chat, while a larger model handles reasoning and long-context work. Route by tenant to honor isolation or quotas, by prompt length to avoid overloading a context-limited replica, by cache locality to reuse a prefix, and by region to meet latency or data residency requirements. Each dimension adds a policy that must be observable; a router that silently sends everything to the largest model defeats its purpose.\n\n### Autoscaling signals\n\nCPU utilization is a poor proxy for GPU inference load. Scale on queue depth, KV-cache utilization, time to first token, or requests waiting for admission. These signals often require a custom metrics adapter and a stabilization window, because GPU pods take minutes to start and load a model. Scale up before the queue is full, and scale down slowly to avoid thrash. Keep a warm minimum for interactive traffic and use preemptible capacity for batch work when the workload tolerates interruption.\n\n## Load balancing\n\nLeast-outstanding-requests often beats round robin for long-lived streams. Prefix-aware routing can raise cache hit rates when many requests share a system prompt, but it can also create hot spots. Session affinity helps when the engine caches state locally, but it complicates failure recovery. Health checks should reflect readiness to serve, not only process liveness. When a replica is draining, stop sending new requests and let in-flight streams finish within a deadline.\n\n### Releases and fallbacks\n\nUse weighted canaries for a new model or engine version, compare quality and latency on live traffic, and keep an automatic rollback path. Shadow traffic is useful for offline comparison but doubles cost. Define fallbacks explicitly: a smaller model, a cached answer, a queued retry, or a clear error. A fallback that produces a subtly different answer without telling the caller is worse than a visible failure.\n\n## Control the blast radius\n\nSet per-tenant concurrency and token quotas. Cap request size and output length. Test a region failure, a model version rollback, and a sudden traffic spike. The router is part of the product contract, so version its policies and include the chosen route in every trace.",
          objectives: [
            "Design routing policies by task, tenant, context length, cache locality, and region.",
            "Choose autoscaling signals that reflect GPU inference load.",
            "Configure load balancing, draining, and health checks for streaming services.",
            "Implement canary releases, fallbacks, and per-tenant quotas.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Configure an autoscaler on a queue-depth or time-to-first-token metric rather than CPU. Run a traffic ramp, record scale-up latency, and identify how much headroom is lost while new replicas load.",
          project:
            "Build a routing gateway that sends simple requests to a small model and complex requests to a large model, falls back when the large model is unavailable, enforces per-tenant token quotas, and records the route and fallback reason in a trace.",
          prerequisites: ["ai-infra-serving-engines", "ai-infra-reliability-basics"],
          resourceSlugs: [
            "triton-inference-server",
            "vllm-docs",
            "system-design-primer",
            "martin-fowler-llmops",
          ],
        },
        {
          slug: "ai-infra-batch-pipelines",
          title: "Batch Inference and Serverless GPUs",
          introduction:
            "Offline inference has the opposite objective from chat: maximize throughput and tolerate latency, while surviving interruptions that would be unacceptable in an interactive service. A good batch pipeline is designed for interruption, not only for throughput.",
          explanation:
            "## Offline inference is a data pipeline\n\nA batch job reads a manifest of inputs, shards it, runs inference, validates outputs, and writes results with an idempotent key. Throughput matters more than time to first token, so large batches, long sequences, and full device utilization are acceptable. The failure model is different too: a job may run for hours, use preemptible capacity, and need to resume after a spot instance disappears. Checkpoint completed shards, record the model revision and prompt version, and make every output traceable to its input.\n\n### Serverless GPU platforms\n\nModal and similar platforms let you define a container image, request a GPU, and run functions on demand. They handle provisioning and scaling, but cold starts include image pulls and model loading, which can dominate short jobs. Persistent volumes cache weights; snapshots and warm pools reduce startup. Concurrency settings determine how many requests share a GPU. Spot or preemptible capacity lowers cost at the price of interruption. Measure the real cost per item, including idle time and failed retries.\n\n## Designing for resume\n\nPartition work into chunks small enough to retry cheaply. Write outputs to deterministic paths keyed by input ID and model version. Keep a manifest of completed chunks and verify counts before declaring success. Use a dead-letter area for inputs that repeatedly fail, with the error and the attempt count. Validate a sample of outputs, not only the process exit code. For long pipelines, a durable orchestrator such as Temporal can record activity results and resume without recomputing completed work.\n\n### Cost and quality\n\nBatch jobs are a good place to use quantization and smaller models if quality holds on a representative sample. Compare a cheap configuration against the baseline on the same inputs before committing a large run. Estimate cost from GPU hours, not token prices alone. Schedule jobs on capacity that would otherwise be idle, but do not let them starve interactive traffic.\n\n## Operate the pipeline\n\nEmit progress metrics, per-shard latency, failure counts, and output validation rates. Make reruns safe. A batch pipeline that cannot be resumed will eventually fail at the worst possible time.",
          objectives: [
            "Design idempotent, resumable batch inference pipelines.",
            "Use serverless GPU platforms with attention to cold start and cost.",
            "Partition work, checkpoint progress, and handle repeated failures.",
            "Validate outputs and estimate cost per item for a large run.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Run a batch job over ten thousand prompts with checkpointed shards. Kill the job midway, restart it, and verify that completed shards are not recomputed and the final output count is exact.",
          project:
            "Build a serverless batch pipeline on Modal or a comparable platform: package the model, cache weights on a volume, shard a manifest, write idempotent outputs, retry transient failures, and produce a report with throughput, cost per item, and validation failures.",
          prerequisites: [
            "ai-infra-serving-basics",
            "ai-infra-batching-kv-cache",
          ],
          resourceSlugs: ["modal-docs", "temporal-docs", "google-mlops"],
        },
      ],
    },
    {
      slug: "infra-production",
      title: "Operations, Cost, Security, and Incidents",
      description:
        "Run the platform as a production service: observe it, price it, secure it, and respond when capacity or a deployment goes wrong.",
      stage: "production",
      topics: [
        {
          slug: "ai-infra-observability",
          title: "GPU and LLM Observability",
          introduction:
            "A slow inference response can originate in the GPU, the scheduler, the network, the tokenizer, or the client. Observability is the practice of making that chain legible without collecting more data than you can govern.",
          explanation:
            "## Four layers\n\nObserve the GPU, the serving runtime, the request, and the output quality. At the GPU layer, track utilization, memory used, power, temperature, ECC errors, and throttle reasons through DCGM or vendor tooling. At the runtime layer, track queue depth, running and waiting sequences, KV-cache usage, preemptions, prefix-cache hits, and batch size. At the request layer, track time to first token, inter-token latency, end-to-end latency, token counts, and errors. At the quality layer, sample outputs for evaluation and drift.\n\n### Metrics that explain latency\n\nAggregate tokens per second can look healthy while interactive latency is poor. Report time to first token and inter-token latency separately, by model, context bucket, and tenant. Track queue wait as its own stage; a request that waits two seconds before prefill has a capacity problem, not a kernel problem. Monitor preemption rate and cache-hit rate, which often move before throughput collapses. Include the engine version and parallelism configuration as labels so a regression can be tied to a deployment.\n\n## Traces across the stack\n\nUse OpenTelemetry to propagate a request identifier from the gateway through the engine and any downstream tools. Record spans for admission, tokenization, prefill, decode, and streaming. The GenAI semantic conventions provide standard attributes for model, operation, and token usage. Do not store raw prompts by default; keep references, hashes, or redacted samples with a retention policy. When a user reports a bad response, you need to find the exact model revision, prompt version, and configuration that produced it.\n\n### Dashboards and alerts\n\nBuild dashboards around the golden signals for each model and tenant: traffic, errors, latency, and saturation. Add capacity views for GPU memory, queue depth, and time to scale. Alert on user-visible symptoms and error-budget burn, not every transient spike. Include a link from each alert to the relevant runbook and dashboard. Review the alerts after an incident; an alert that fires constantly trains the team to ignore it.\n\n## Close the loop\n\nFeed production failures into load tests and quality evaluations. A latency regression found in a trace should become a benchmark case, and a quality regression should become an evaluation case. Observability is valuable only when it changes the next release.",
          objectives: [
            "Instrument GPU, runtime, request, and quality layers of an inference platform.",
            "Separate queue, prefill, and decode latency in metrics and traces.",
            "Apply OpenTelemetry and GenAI conventions with a prompt-retention policy.",
            "Build actionable dashboards and alert on symptoms and error budgets.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Instrument an inference gateway with OpenTelemetry and emit at least five metrics: queue wait, time to first token, inter-token latency, token count, and error rate. Build one dashboard that lets you distinguish a capacity problem from a kernel problem.",
          project:
            "Deploy an observable inference stack with GPU metrics, engine metrics, request traces, and a dashboard for one interactive workload. Add alerts for time-to-first-token burn and queue saturation, plus a runbook that maps each alert to a first diagnostic step.",
          prerequisites: [
            "ai-infra-serving-basics",
            "ai-infra-reliability-basics",
          ],
          resourceSlugs: [
            "opentelemetry-genai",
            "google-mlops",
            "langfuse-docs",
            "martin-fowler-llmops",
          ],
        },
        {
          slug: "ai-infra-cost-capacity",
          title: "Cost, Capacity, and Unit Economics",
          introduction:
            "GPU capacity is expensive whether it is busy or idle. Inference economics is the discipline of connecting tokens, utilization, and latency targets to a cost per useful outcome.",
          explanation:
            "## Start with unit economics\n\nCompute cost per million input and output tokens from the GPU hourly price, the achieved throughput, and the utilization rate. A server at fifty percent utilization has twice the effective cost per token of the same server at full utilization, even though the hourly price is identical. Include memory reserved for the KV cache, idle replicas kept for latency, and the cost of retries and failed requests. For a product, go one step further and compute cost per successful task, which captures the effect of retries and abandoned conversations.\n\n### Capacity planning\n\nForecast demand in tokens per second, not only requests per second, and separate input from output tokens because they consume different resources. Model peak-to-average ratio, growth, and the headroom required to meet the latency SLO. Account for model loading time and the delay before a new replica can serve. Plan for failure of one replica or one zone. Revisit the plan when context lengths or model sizes change, since both alter memory and throughput disproportionately.\n\n## Levers that actually move cost\n\nBatching and continuous scheduling raise utilization. Quantization reduces memory and can increase throughput. Prefix caching avoids repeated prefill for shared system prompts. Routing sends easy work to smaller models. Spot and reserved capacity trade flexibility for price. Shorter outputs and stricter context budgets reduce tokens. Each lever has a quality or latency cost; measure it rather than assuming it is free. The cheapest configuration that fails the SLO is not cheap.\n\n### Allocation and chargeback\n\nMeter tokens, GPU seconds, and storage by tenant, feature, and environment. Set quotas and budgets so a runaway integration cannot consume the platform. Show product teams the cost of their prompts and context choices. Chargeback does not need to be perfect to change behavior; visibility alone often reduces waste.\n\n## Review monthly\n\nCompare forecast with actual demand, utilization with target, and cost per task with the previous month. Investigate outliers: a tenant with unusual context length, a model with low cache hits, or a batch job that runs at peak. Cost is an operational signal, and a sudden change often precedes a reliability problem.",
          objectives: [
            "Calculate cost per million tokens and cost per successful task.",
            "Forecast capacity in input and output tokens with realistic headroom.",
            "Evaluate batching, quantization, caching, routing, and purchasing levers.",
            "Implement metering, quotas, and cost visibility by tenant and feature.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Build a cost model for one interactive workload. Use GPU hourly price, measured throughput at the target latency, utilization, and average input and output tokens to calculate cost per thousand requests, then compare it with the provider's per-token price.",
          project:
            "Create a capacity and cost plan for a product expected to grow threefold over two quarters. Include demand assumptions, peak headroom, replica count, utilization target, purchasing mix, per-tenant metering, and the thresholds that trigger a plan revision.",
          prerequisites: [
            "ai-infra-inference-workloads",
            "ai-infra-routing-autoscaling",
          ],
          resourceSlugs: [
            "chip-huyen-ai-engineering",
            "google-mlops",
            "system-design-primer",
          ],
        },
        {
          slug: "ai-infra-security-isolation",
          title: "Tenant Isolation and Serving Security",
          introduction:
            "An inference platform concentrates valuable model weights, sensitive prompts, and shared GPUs behind a network API. Multi-tenancy turns every shared resource into a potential leak path.",
          explanation:
            "## Threat model the platform\n\nAssets include model weights, prompts and completions, API credentials, the GPU fleet, and the billing account. Adversaries include external attackers, malicious tenants, compromised dependencies, and careless internal users. Threats include unauthorized model access, prompt and response leakage across tenants, cache side channels, denial of wallet through runaway inference, supply-chain compromise of an image or model file, and escape from generated-code sandboxes. Map each asset to a boundary and a control before choosing products.\n\n### Isolation boundaries\n\nSeparate tenants with authentication, authorization, and per-tenant rate limits. Isolate request routing so a tenant cannot address another tenant's cache or storage. On the GPU, MIG provides stronger partitioning than time slicing; a shared engine process must enforce tenant boundaries in the scheduler and cache, not only at the API. Use network policies to restrict egress from model servers and sandboxes. Run generated code in a separate sandbox with no production credentials and a restricted filesystem. Encrypt model artifacts and prompt stores at rest, and rotate keys.\n\n## Serving-specific risks\n\nPrompt injection can arrive through user input or retrieved content and attempt to make a tool-using application exfiltrate data. The inference platform should not be the only defense, but it can enforce output size limits, block dangerous tool calls at the gateway, and isolate tenants that use retrieval. KV-cache sharing must be scoped to a tenant or a trusted prefix; a shared cache that crosses tenants can leak prompt content through timing or reuse. Logs and traces are another leak path: redact secrets and personal data, restrict access, and set retention.\n\n### Operate the controls\n\nAuthenticate every request, authorize by tenant and model, and audit administrative actions. Sign images and model artifacts, generate an SBOM, and scan dependencies. Enforce resource quotas and anomaly alerts for unusual token consumption. Test tenant isolation with a deliberate cross-tenant request and a cache-probing attempt. Have a plan to revoke credentials, drain a compromised node, and rotate model access without taking the whole platform down.\n\n## Framework, not checkbox\n\nNIST's AI Risk Management Framework and the OWASP LLM Top 10 help organize the work, but the controls must be concrete: identity, network policy, sandbox, quota, audit, and recovery. Security is a property of the deployment, not a paragraph in the model card.",
          objectives: [
            "Threat-model assets, tenants, and shared GPU resources in a serving platform.",
            "Apply isolation at the API, scheduler, cache, network, and sandbox layers.",
            "Recognize serving-specific leak paths including shared caches and traces.",
            "Implement authentication, quotas, artifact signing, audit, and recovery.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Threat-model a multi-tenant inference platform with two tenants and one shared GPU. Identify three cross-tenant leak paths, then implement or describe a control for each that does not rely on the model behaving well.",
          project:
            "Harden a serving deployment with per-tenant authentication and quotas, network policies, a sandboxed code tool with no production credentials, redacted traces, and an audit log. Add tests for cross-tenant access denial and runaway token consumption.",
          prerequisites: [
            "ai-infra-gpu-scheduling",
            "ai-infra-serving-basics",
          ],
          resourceSlugs: [
            "nist-ai-risk-management-framework",
            "owasp-llm-top-10",
            "e2b",
            "daytona",
          ],
        },
        {
          slug: "ai-infra-incident-response",
          title: "Incident Response and Graceful Degradation",
          introduction:
            "Inference incidents rarely look like a clean server crash. They look like a queue that will not drain, a model that loads slowly, or a latency graph that bends upward while every individual component reports healthy.",
          explanation:
            "## Know the failure modes\n\nCommon causes include GPU out-of-memory from a context or concurrency change, a model that fails to load after an upgrade, a driver or CUDA mismatch on a new node, queue saturation after a traffic spike, a bad model or prompt release, a noisy neighbor on a shared device, and an upstream dependency that stops returning. Each has a different first diagnostic. A runbook should map the symptom to the likely layer and the safest mitigation.\n\n### Detect and triage\n\nStart with the user-visible symptom: errors, time to first token, or incomplete streams. Check the gateway, then the queue, then the engine, then the GPU. Compare the affected model and version with a healthy replica. Look for a recent deployment, a configuration change, or a traffic shift. Establish blast radius early: one tenant, one model, one node, or the whole region. Assign a single incident commander and a scribe; parallel debugging without coordination produces contradictory fixes.\n\n## Degrade deliberately\n\nHave a ladder of responses: shed batch traffic, lower the concurrency limit, shorten maximum output, route to a smaller model, serve cached or static responses, and finally return a clear overload error. Each step should be pre-tested and observable. Do not silently switch to a lower-quality model without marking the response, because downstream evaluation and user trust depend on knowing what happened. Protect the control plane: the ability to roll back, drain a node, and revoke a credential must not depend on the saturated data plane.\n\n### Rollback and recovery\n\nKeep the previous model and engine versions deployable. Roll back before debugging if the change is the likely cause and the user impact is high. Verify recovery with the same metrics that detected the incident, not only with a successful health check. Drain queues gradually to avoid a thundering herd. Confirm that caches, connections, and autoscalers return to a stable state.\n\n## Learn from it\n\nWrite a blameless postmortem with a timeline, contributing factors, what detection missed, and concrete action items with owners and dates. Add a load test or evaluation that would have caught the failure. Incident response is a product capability, and the quality of the degradation path is often what customers remember.",
          objectives: [
            "Recognize common inference failure modes and their first diagnostics.",
            "Triage by symptom across gateway, queue, engine, GPU, and recent changes.",
            "Design and test a graceful degradation ladder with visible behavior.",
            "Run rollback, recovery, and a blameless postmortem with action items.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Write a runbook for queue saturation that includes the first five metrics to check, two mitigations that do not require a deploy, the rollback criteria, and the signal that confirms recovery.",
          project:
            "Run a game day for an inference service: inject a model load failure, a traffic spike, and a bad configuration change. Exercise detection, rollback, degradation, and recovery, then produce a postmortem with timeline, contributing factors, and follow-up tests.",
          prerequisites: [
            "ai-infra-reliability-basics",
            "ai-infra-observability",
            "ai-infra-routing-autoscaling",
          ],
          resourceSlugs: [
            "martin-fowler-llmops",
            "google-mlops",
            "system-design-primer",
          ],
        },
      ],
    },
  ],
};
