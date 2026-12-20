import type { SeedRoadmap } from "../types";

export const deepLearningRoadmap: SeedRoadmap = {
  slug: "deep-learning",
  title: "Deep Learning",
  description:
    "A hands-on path through the architectures, training techniques, and engineering discipline behind modern neural networks. You will build models from tensors and backpropagation through transformers, then compress, distribute, and deploy them.",
  audience:
    "Python developers and data scientists who know basic machine learning and want to understand, train, and ship deep neural networks rather than only call them.",
  difficulty: "intermediate",
  estimatedDuration: "12–16 weeks at 6–8 hours per week",
  modules: [
    {
      slug: "dl-foundations",
      title: "Tensors, Gradients, and Training",
      description:
        "Build the mental model and the code: tensors, autograd, the training loop, backpropagation, and regularization.",
      stage: "foundations",
      topics: [
        {
          slug: "deep-learning-tensors-autograd",
          title: "Tensors, Devices, and Autograd",
          introduction:
            "A deep learning framework is a typed array library with a tape recorder attached. Learning to see shapes, dtypes, devices, and gradients clearly removes most of the friction from everything that follows.",
          explanation:
            "## Tensors are typed arrays with metadata\n\nA tensor has a shape, a dtype, a device, and a layout. A batch of RGB images might be shaped batch by channels by height by width, while a language-model batch might be shaped batch by sequence length. Most bugs are shape bugs: a missing batch dimension, a channel-last tensor fed to a channel-first layer, or a label tensor with the wrong rank. Print shapes at every boundary and assert the contract you expect. Dtype matters too: integer inputs cannot flow through floating-point layers, and mixed precision requires deliberate casting.\n\n### Autograd records operations\n\nPyTorch builds a directed acyclic graph as operations run on tensors that require gradients. Calling backward on a scalar loss walks that graph in reverse, applying the chain rule to accumulate gradients on leaf tensors. The graph is freed after backward by default, so retain it only when you need higher-order derivatives. Call zero_grad before each backward pass or gradients accumulate across steps. Use detach or no_grad when you want values without tracking, such as metrics, target networks, or inference.\n\n## Devices and memory\n\nMoving a model and its inputs to the same device is a prerequisite for every operation. Host-to-device transfers are slow relative to compute, so batch data and use pinned memory with asynchronous copies when appropriate. GPU memory is not automatically returned to the operating system when tensors go out of scope; the caching allocator reuses it. Keep an eye on peak memory, not only current memory, and delete references to large intermediates when they are no longer needed.\n\n### Debug from the bottom\n\nStart with a tiny synthetic batch and a model small enough to reason about. Overfit a handful of examples to prove the forward and backward paths work. Check for NaNs after each loss, inspect gradient norms, and compare against a hand-computed gradient on a simple function. These habits scale to large models far better than staring at a training curve and guessing.\n\n## A useful first project\n\nImplement linear regression with tensors and autograd, then compare it with the closed-form solution. The exercise is small, but it exposes the mechanics that every larger model uses: parameter initialization, a forward function, a loss, a backward pass, an optimizer step, and a learning rate.",
          objectives: [
            "Read and assert tensor shapes, dtypes, and devices at module boundaries.",
            "Explain how autograd builds and traverses a computation graph.",
            "Use zero_grad, detach, and no_grad correctly during training and evaluation.",
            "Debug a model by overfitting a tiny batch and inspecting gradients.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Implement linear regression twice: once with a closed-form solution and once with tensors, autograd, and gradient descent. Train on a synthetic dataset, plot the loss, and verify that the learned parameters match the closed form.",
          project:
            "Write a small reverse-mode autograd engine for scalar values, then use it to train a two-layer neural network on a toy classification problem. Add tests that compare your gradients with numerical finite differences.",
          resourceSlugs: [
            "pytorch-tutorials",
            "karpathy-zero-to-hero",
            "3b1b-neural-networks",
          ],
        },
        {
          slug: "deep-learning-training-loop",
          title: "The Training Loop",
          introduction:
            "The canonical training loop is short enough to memorize and subtle enough to fill a career. Data loading, loss computation, optimization, evaluation, and checkpointing each have failure modes that do not appear in a tutorial.",
          explanation:
            "## The canonical loop\n\nFor each batch, move inputs and targets to the device, clear old gradients, run the forward pass, compute the loss, call backward, optionally clip gradients, and step the optimizer. Then update the learning-rate scheduler. Periodically switch the model to evaluation mode, disable gradient tracking, and measure validation loss and task metrics. Save the best checkpoint by validation performance, not by training loss. The order matters: stepping before zeroing silently accumulates gradients; evaluating without eval mode changes dropout and normalization behavior.\n\n### Data pipeline hygiene\n\nUse a dataset abstraction and a loader with shuffling for training, deterministic ordering for validation, and an appropriate worker count. Avoid loading the entire dataset into memory when it is large; decode and augment on the fly. Set persistent workers and pinned memory when the device would otherwise starve. Check that the last batch is handled correctly and that padding does not corrupt the loss. For class imbalance, sample or weight deliberately and report per-class metrics.\n\n## Splits and selection\n\nHold out a test set that you do not touch during iteration. Use a validation set for hyperparameters and checkpoint selection. For time series, split by time; for grouped data, split by group. Leakage from duplicates, preprocessing fit on the full dataset, or normalization that uses test statistics can produce a model that looks excellent and fails in production. Put preprocessing inside a pipeline that is fit only on training data.\n\n### Instrumentation that pays for itself\n\nLog training and validation loss, learning rate, gradient norm, throughput, and peak memory per step. Plot the learning curve and the train-validation gap. If training loss does not fall, the model, optimizer, or data may be broken; overfit a tiny subset to isolate the issue. If validation loss rises while training loss falls, you are overfitting or the validation distribution differs. If both are flat, check the learning rate, initialization, and label alignment. Early stopping is a simple, strong baseline before adding complexity.\n\n## Reproducibility\n\nSet seeds, record library versions and hardware, and save the exact configuration with every checkpoint. A training run is an experiment; if you cannot reproduce it, you cannot debug it.",
          objectives: [
            "Implement the canonical train and evaluation loop correctly.",
            "Build a data pipeline that avoids starvation, leakage, and padding bugs.",
            "Select checkpoints using validation metrics and diagnose learning curves.",
            "Record configurations, seeds, and environment details for reproducibility.",
          ],
          estimatedMinutes: 130,
          exercise:
            "Overfit a small model to twenty examples until training accuracy reaches one hundred percent. Then train on the full training split with early stopping and compare the train-validation gap.",
          project:
            "Train an image classifier end to end: dataset splits, augmentation, training and validation loops, checkpoint selection, and a final test report with per-class metrics and a confusion matrix. Include a configuration file that reproduces the best run.",
          prerequisites: ["deep-learning-tensors-autograd"],
          resourceSlugs: [
            "pytorch-tutorials",
            "dive-into-deep-learning",
            "fastai-practical-deep-learning",
          ],
        },
        {
          slug: "deep-learning-backpropagation",
          title: "Backpropagation and Gradient Flow",
          introduction:
            "Backpropagation is the chain rule applied efficiently to a computation graph. Understanding the shape of each gradient makes vanishing gradients, exploding activations, and failed fine-tuning far less mysterious.",
          explanation:
            "## Reverse-mode differentiation\n\nFor a scalar loss, reverse-mode differentiation computes the gradient with respect to every parameter in roughly the cost of one forward pass. Each operation supplies a local vector-Jacobian product. The framework composes these products from the loss back to the leaves. For a linear layer with input X, weight W, and upstream gradient dZ, the gradient for W is X transpose times dZ and the gradient for X is dZ times W transpose. A ReLU passes gradients only where its input was positive; a sigmoid or tanh saturates and multiplies the gradient by a small derivative. Stacking many such factors is why deep networks can have vanishing or exploding gradients.\n\n### Initialization and normalization\n\nInitialization controls the variance of activations and gradients at the start of training. Xavier initialization balances variance for symmetric activations; He initialization accounts for the variance reduction of ReLU. Normalization layers stabilize the distribution across a batch or feature dimension, but they introduce their own train and eval behavior. Residual connections provide a short path for gradients and make very deep networks trainable. Gradient clipping caps the norm of the update and is standard for recurrent and transformer training.\n\n## Verify the gradient\n\nFinite differences give a numerical approximation of a derivative. Compare a few components of the analytical gradient with the numerical estimate on a small network; relative errors should be tiny in double precision. This catches transposed weight matrices, missing terms, and softmax or cross-entropy implementations that are mathematically convenient but wrong. In production, gradient-norm logging catches divergence before the loss becomes NaN.\n\n### Common failure signatures\n\nA loss that stays at the negative log of the number of classes usually means the model predicts uniformly, often because of a zero learning rate, detached gradients, or an incorrect loss input. A loss that explodes suggests too high a learning rate, missing normalization, or unstable mixed precision. Gradients that are exactly zero may indicate a detached tensor or a saturated activation. Debug the smallest unit first, then scale up.\n\n## From equations to code\n\nImplement a two-layer network in NumPy with explicit forward and backward functions. Writing the matrix calculus once is the most reliable way to stop treating autograd as magic.",
          objectives: [
            "Derive and implement gradients for linear, ReLU, and softmax cross-entropy layers.",
            "Explain how initialization, normalization, and residuals affect gradient flow.",
            "Verify analytical gradients with finite differences.",
            "Diagnose vanishing, exploding, and zero gradients from training signals.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Implement a two-layer MLP in NumPy with forward and backward passes for a softmax classifier. Train it on a small dataset, then compare your gradients with PyTorch autograd on the same parameters.",
          prerequisites: ["deep-learning-tensors-autograd"],
          resourceSlugs: [
            "karpathy-zero-to-hero",
            "3b1b-neural-networks",
            "deep-learning-book",
            "mml-book",
          ],
        },
        {
          slug: "deep-learning-regularization",
          title: "Regularization and Generalization",
          introduction:
            "A model that memorizes its training set is not learning the task. Regularization is the set of choices that trade training fit for performance on unseen data, and it only helps when the diagnosis is actually overfitting.",
          explanation:
            "## Diagnose before regularizing\n\nCompare training and validation performance on the same metric. A large gap points to overfitting and suggests more data, augmentation, or regularization. Low performance on both points to underfitting and suggests more capacity, longer training, or a better learning rate. A validation set that is easier or harder than training points to a distribution problem, not a regularization problem. More data is usually the strongest remedy, followed by augmentation that matches the real invariances of the task.\n\n### The standard tools\n\nWeight decay penalizes large parameters and is implemented as decoupled decay in AdamW. Dropout randomly zeros activations during training and scales the survivors, acting as an ensemble-like regularizer; it must be disabled during evaluation. Early stopping selects the checkpoint with the best validation metric. Label smoothing softens targets and can improve calibration. Data augmentation encodes invariances such as cropping, flipping, color jitter, or token masking. Mixup and cutmix interpolate examples and targets and can improve robustness, at the cost of longer training.\n\n## Apply regularization deliberately\n\nDo not regularize a model that is underfitting. Tune one mechanism at a time against a fixed validation protocol. For transformers, dropout is often small, weight decay is applied to most weights but commonly excluded from biases and normalization parameters, and augmentation is task-specific. For small datasets, transfer learning usually beats heavy regularization from scratch. Keep the validation set large enough that differences are not noise, and report uncertainty across seeds when the effect is small.\n\n### Generalization beyond the validation set\n\nValidation measures one distribution. Test on shifted data, rare classes, and adversarial inputs to understand where the model is brittle. Calibration matters when predicted probabilities drive decisions. A model can have high accuracy and poor calibration, especially after label smoothing or temperature changes. Evaluate the metric the product uses, not only the loss.\n\n## The discipline\n\nRegularization is an empirical tradeoff, not a checklist. Write down the hypothesis, change one variable, and keep the evaluation protocol fixed. The best regularizer is often a cleaner dataset and a validation split that reflects deployment.",
          objectives: [
            "Distinguish overfitting, underfitting, and distribution shift from learning curves.",
            "Apply weight decay, dropout, early stopping, augmentation, and label smoothing.",
            "Tune regularization against a fixed validation protocol and multiple seeds.",
            "Evaluate calibration, robustness, and the product metric beyond validation loss.",
          ],
          estimatedMinutes: 110,
          exercise:
            "Train the same model three times: with no regularization, with weight decay, and with augmentation. Compare training loss, validation loss, and test accuracy, then explain which intervention addressed which gap.",
          project:
            "Run a regularization study on an image dataset. Hold the architecture and optimizer fixed, vary augmentation and weight decay across a small grid, and report validation and test metrics with confidence intervals across at least three seeds.",
          prerequisites: ["deep-learning-training-loop"],
          resourceSlugs: [
            "deep-learning-book",
            "dive-into-deep-learning",
            "fastai-practical-deep-learning",
          ],
        },
      ],
    },
    {
      slug: "dl-core",
      title: "Core Architectures",
      description:
        "Learn the inductive biases of convolutional, recurrent, attention-based, and transfer-learned models, and when each is the right tool.",
      stage: "core",
      topics: [
        {
          slug: "deep-learning-convolutional-networks",
          title: "Convolutional Networks",
          introduction:
            "Convolution encodes two assumptions that are true for most images: nearby pixels matter together, and the same pattern can appear anywhere. That weight sharing is why a modest network can recognize a cat in a corner it never saw during training.",
          explanation:
            "## Convolution as a local, shared operation\n\nA convolution slides a small kernel over the input, computing a dot product at each position. The kernel is shared across space, so the layer learns a detector rather than a separate weight for every pixel. Stride controls the step size, padding controls the output size, and dilation expands the receptive field without increasing parameters. The output size for a square input is the input size plus twice the padding minus the kernel size, divided by the stride, plus one. Channels are mixed: a layer maps an input channel count to an output channel count.\n\n### Receptive fields and architecture\n\nStacking convolutions grows the receptive field, allowing deeper layers to combine local edges into textures and objects. Pooling or strided convolution reduces spatial resolution and increases the effective field per parameter. Batch normalization stabilizes training, and residual connections let gradients bypass blocks. A typical classifier ends with global average pooling and a linear head, which reduces parameters compared with a large flattened layer. Modern vision transformers replace convolution with patch embedding and attention, but the same questions about locality, resolution, and inductive bias remain.\n\n## Training and augmentation\n\nConvolutional networks benefit from augmentation that preserves the label: random crops, horizontal flips, small rotations, and color jitter for natural images. Normalize with dataset statistics and apply the same preprocessing at inference. Use a learning-rate schedule and monitor both training and validation accuracy. Overfit a small subset first to confirm the pipeline. Visualize filters and feature maps, and inspect misclassified examples for label errors, duplicates, and ambiguous cases.\n\n### Efficiency\n\nConvolution cost scales with spatial resolution, channel count, and kernel size. Depthwise separable convolutions reduce computation, and channel pruning or quantization reduces memory. Measure latency on the target hardware; a model that is small in parameters can still be slow because of memory access patterns. For deployment, export and validate against the framework's reference output.\n\n## Evaluate beyond accuracy\n\nReport per-class metrics and a confusion matrix. Check performance on small objects, unusual lighting, and underrepresented groups. A high aggregate accuracy can hide a class-level failure that matters in production.",
          objectives: [
            "Compute convolution output shapes and explain weight sharing and receptive fields.",
            "Assemble a convolutional classifier with normalization, residuals, and pooling.",
            "Apply image augmentation and preprocessing consistently across training and inference.",
            "Analyze errors by class and evaluate computational cost on target hardware.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Build a small convolutional network for a ten-class image dataset. Compute the output shape of every layer by hand, then verify it by printing shapes during a forward pass.",
          project:
            "Train an image classifier with augmentation, batch normalization, and a learning-rate schedule. Reach a strong baseline, then produce a confusion matrix and an error gallery, and identify three concrete data or modeling improvements.",
          prerequisites: ["deep-learning-training-loop"],
          resourceSlugs: ["cs231n", "pytorch-tutorials", "dive-into-deep-learning"],
        },
        {
          slug: "deep-learning-sequence-models",
          title: "Sequence Models and Recurrence",
          introduction:
            "Sequences break the fixed-size assumption of a feedforward network. Before transformers, recurrent networks were the standard answer, and their failure modes still explain why attention won.",
          explanation:
            "## Variable length and masking\n\nA batch of sequences must be padded or packed to a rectangular tensor. Padding tokens are not real data, so the loss and any pooling must ignore them through a mask. For recurrent networks, packed sequences prevent the hidden state from advancing over padding. For attention, a key-padding mask prevents padded positions from contributing. A label shifted by one position is standard for next-token prediction. Always verify that masks have the correct shape and that the same mask is applied to every relevant operation.\n\n### Recurrent computation\n\nAn RNN updates a hidden state from the current input and the previous state. A vanilla RNN suffers from vanishing gradients over long dependencies. LSTM and GRU architectures add gates that control what is written, forgotten, and read, which improves gradient flow but does not eliminate the difficulty of long sequences. Backpropagation through time unrolls the recurrence, so memory grows with sequence length; truncated backpropagation limits the window at the cost of longer-range credit assignment.\n\n## Practical training\n\nEmbed tokens or categorical inputs, apply dropout, and clip gradients to control exploding updates. Use teacher forcing during training and scheduled sampling only if you understand the exposure bias it introduces. Sort or bucket sequences by length to reduce padding, but shuffle the batches. Evaluate with task-appropriate metrics such as token accuracy, sequence-level exact match, or perplexity, and inspect generations qualitatively. A model with a good loss can still produce degenerate output.\n\n### Where recurrence still fits\n\nRecurrent models are compact and streaming-friendly: they can process one token at a time with constant memory. They are useful for small embedded tasks, time-series with short dependencies, and settings where a transformer's quadratic attention cost is unacceptable. For long-range language tasks, attention or state-space models usually dominate.\n\n## Understand the bridge\n\nImplement a character-level RNN to see the mechanics: embedding, hidden state, output projection, loss, and truncated backpropagation. Then compare it with a small transformer on the same data. The comparison teaches more than either model alone.",
          objectives: [
            "Handle variable-length sequences with padding, packing, and masks.",
            "Explain the LSTM and GRU gates and the vanishing-gradient problem.",
            "Train a recurrent model with gradient clipping and truncated backpropagation.",
            "Compare recurrence with attention on long-range dependencies and cost.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Train a character-level LSTM on a small text corpus. Generate samples at several temperatures, then measure how prediction quality changes when the training context window is shortened.",
          resourceSlugs: ["cs224n-nlp", "dive-into-deep-learning", "deep-learning-book"],
        },
        {
          slug: "deep-learning-attention-transformers",
          title: "Attention and the Transformer",
          introduction:
            "Attention lets every position look at every other position and decide what to import. The transformer turned that operation into a stackable block, and the block became the substrate for modern language and multimodal models.",
          explanation:
            "## Scaled dot-product attention\n\nEach token produces a query, a key, and a value through learned projections. Attention scores are query-key dot products scaled by the square root of the key dimension, passed through a softmax, and used to weight the values. Multiple heads project into different subspaces and are concatenated, allowing the model to attend to different relationships at once. A causal mask prevents a position from attending to future tokens during next-token prediction. The cost grows quadratically with sequence length, which is why KV caching, sparse attention, and efficient kernels matter at inference.\n\n### The transformer block\n\nA block combines multi-head attention with a position-wise feedforward network. Residual connections around each sublayer preserve gradient flow, and normalization stabilizes activations; pre-norm placement is common in deep models because it trains more reliably. Position information must be injected explicitly: learned embeddings, sinusoidal encodings, or rotary position embeddings applied to queries and keys. The feedforward network typically expands the hidden dimension by a factor of four and applies a nonlinearity such as GELU. Dropout is applied selectively during training.\n\n## Shapes, masks, and caching\n\nTrack the tensor shapes: batch, heads, sequence length, and head dimension. A mask must broadcast correctly across heads and query positions. At inference, cache the keys and values for previous tokens so each new token costs one query against a growing cache rather than a full recomputation. The cache consumes memory proportional to layers, heads, sequence length, and batch, which is why serving systems manage it as a first-class resource.\n\n### Training a small transformer\n\nStart with a tokenizer, a token embedding, positional information, a stack of blocks, and a language-model head. Train on a small corpus with a causal loss, use a warmup and cosine schedule, clip gradients, and evaluate perplexity plus generated samples. A tiny model can overfit a small dataset, which validates the implementation before scaling.\n\n## Read the architecture critically\n\nAttention is not the only choice; state-space and hybrid models trade the quadratic cost for different strengths. Understand what the block buys and what it costs before treating it as a default.",
          objectives: [
            "Implement scaled dot-product attention with causal and padding masks.",
            "Assemble a transformer block with residuals, normalization, and position information.",
            "Explain KV caching and the memory cost of long-context inference.",
            "Train a small language model and evaluate loss and sample quality.",
          ],
          estimatedMinutes: 160,
          exercise:
            "Implement multi-head self-attention from scratch, verify output shapes for a batch of sequences, and visualize the attention weights for a short sentence. Then compare your implementation with a framework attention function.",
          project:
            "Build and train a small decoder-only transformer for character-level or token-level language modeling. Include a tokenizer, causal masking, KV-cached generation, a learning-rate schedule, and a report comparing generated samples before and after training.",
          prerequisites: [
            "deep-learning-tensors-autograd",
            "deep-learning-backpropagation",
          ],
          resourceSlugs: [
            "attention-is-all-you-need",
            "illustrated-transformer",
            "karpathy-build-gpt",
            "3b1b-attention",
          ],
        },
        {
          slug: "deep-learning-transfer-learning",
          title: "Transfer Learning and Fine-Tuning",
          introduction:
            "Most teams do not train a vision or language backbone from scratch. They start from a pretrained representation and adapt it, which makes data efficiency and forgetting the central problems.",
          explanation:
            "## Features or fine-tuning\n\nA pretrained backbone has learned representations from a large corpus. A linear probe freezes the backbone and trains a small classifier on top; it is cheap, hard to overfit, and a strong baseline. Full fine-tuning updates every parameter and can adapt more deeply, but it needs more data, memory, and regularization. Partial fine-tuning unfreezes the last block or a subset of layers. Parameter-efficient methods such as LoRA add small trainable adapters and keep the base weights fixed, which reduces memory and makes multiple task adapters easy to store.\n\n### A practical protocol\n\nReplace the task head, freeze the backbone, and train the head until validation performance stabilizes. Then unfreeze progressively with a smaller learning rate than the head, often using layer-wise learning-rate decay. Keep normalization layers in evaluation mode while fine-tuning small batches, or use a method that handles their statistics deliberately. Monitor training and validation closely; catastrophic forgetting appears as a drop in performance on data the backbone previously handled.\n\n## Data and evaluation\n\nMatch the preprocessing used during pretraining, including normalization and input resolution. Augment according to the task, not by habit. For small datasets, class balance and label quality matter more than architecture. Evaluate on a held-out split that reflects deployment, and check calibration after fine-tuning because confidence often shifts. When adapting a language model, evaluate with the same prompt format and decoding settings used in production, not only with a loss value.\n\n### Serving and maintenance\n\nA fine-tuned model is an artifact with a base-model revision, adapter weights, tokenizer, and configuration. Version all of them together. If the base model changes, re-evaluate the adapter; compatibility is not guaranteed. For multiple tasks, adapters can share a backbone, but routing and isolation must prevent one tenant's adapter from affecting another.\n\n## When not to fine-tune\n\nIf retrieval or prompting solves the problem, start there. Fine-tuning is best for style, format, domain vocabulary, and tasks where labeled examples are plentiful and the base model is close but not sufficient. It is a poor substitute for missing knowledge that changes frequently.",
          objectives: [
            "Compare linear probing, partial fine-tuning, full fine-tuning, and adapters.",
            "Design a progressive unfreezing protocol with appropriate learning rates.",
            "Prevent catastrophic forgetting and evaluate calibration after adaptation.",
            "Version base models, adapters, tokenizers, and preprocessing together.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Fine-tune a pretrained image backbone twice: once as a linear probe and once with the last block unfrozen. Compare accuracy, training time, and GPU memory on the same split.",
          project:
            "Adapt a pretrained model to a small domain dataset. Compare a linear probe, partial fine-tuning, and a parameter-efficient adapter on accuracy, calibration, and cost. Write a recommendation that includes a plan for base-model upgrades.",
          prerequisites: ["deep-learning-convolutional-networks"],
          resourceSlugs: [
            "fastai-practical-deep-learning",
            "pytorch-tutorials",
            "hugging-face-transformers-docs",
            "hugging-face-llm-course",
          ],
        },
      ],
    },
    {
      slug: "dl-advanced",
      title: "Optimization and Generative Modeling",
      description:
        "Control the optimization process, understand generative objectives, and run experiments that produce trustworthy conclusions.",
      stage: "advanced",
      topics: [
        {
          slug: "deep-learning-optimization",
          title: "Optimizers, Schedules, and Mixed Precision",
          introduction:
            "The optimizer determines how a model moves through a high-dimensional loss surface, and the schedule determines how far it moves at each stage. Small choices here often matter more than architecture tweaks.",
          explanation:
            "## Optimizer mechanics\n\nStochastic gradient descent with momentum accumulates a velocity that smooths noisy updates. Adam maintains per-parameter estimates of the first and second moments, which adapts the step size across dimensions. AdamW decouples weight decay from the adaptive update, which is why it is the default for transformers. The beta parameters control the memory of the moment estimates, epsilon prevents division by zero, and the learning rate still needs tuning. For small batches or unstable objectives, gradient clipping caps the update norm.\n\n### Schedules and warmup\n\nA constant learning rate is a baseline, not a strategy. Cosine decay with a short linear warmup is common for transformers; step decay is common in vision; one-cycle schedules trade a higher peak rate for faster convergence. Warmup prevents large early updates from destroying randomly initialized representations. The batch size interacts with the learning rate: larger batches usually need a higher rate, but the relationship is not automatic. Run a short learning-rate sweep and inspect the loss curve rather than copying a value from another model.\n\n## Mixed precision\n\nFP16 and BF16 reduce memory traffic and use faster tensor cores. Loss scaling prevents FP16 gradients from underflowing; BF16 has enough exponent range that scaling is often unnecessary. Some operations, such as reductions and normalization, may still run in FP32 for stability. Use the framework's autocast and gradient scaler rather than casting every tensor manually, and verify that the loss matches the full-precision baseline on a small batch. Precision bugs can appear as slow divergence rather than an immediate NaN.\n\n### Memory and throughput\n\nGradient accumulation simulates a larger batch without keeping more activations, at the cost of more forward and backward passes. Activation checkpointing trades compute for memory by recomputing intermediates. Channels-last layouts and fused kernels improve convolution performance. Compilation can reduce Python overhead and fuse operations, but it changes graph behavior and should be validated. Measure throughput and peak memory before and after each optimization.\n\n## Stability checklist\n\nCheck for NaNs in the loss and gradients, monitor gradient norms, and keep a deterministic small-batch test. If training diverges, lower the learning rate, add warmup, enable clipping, or switch precision. Optimization is empirical; the best configuration is the one that reaches the target quality within the compute budget.",
          objectives: [
            "Explain SGD with momentum, Adam, and decoupled weight decay.",
            "Choose warmup and decay schedules that match the architecture and batch size.",
            "Apply mixed precision with autocast and loss scaling safely.",
            "Use accumulation and checkpointing to fit a target batch or model into memory.",
          ],
          estimatedMinutes: 140,
          exercise:
            "Train the same model with constant learning rate, cosine decay, and one-cycle schedules. Record the best validation metric and the number of epochs to reach it, then repeat with FP16 or BF16 autocast and compare stability.",
          project:
            "Produce an optimization report for a fixed architecture: compare two optimizers, three learning rates, and two precision modes under a fixed compute budget. Include loss curves, gradient norms, peak memory, throughput, and a final recommendation with evidence.",
          prerequisites: [
            "deep-learning-training-loop",
            "deep-learning-backpropagation",
          ],
          resourceSlugs: [
            "pytorch-tutorials",
            "deep-learning-book",
            "dive-into-deep-learning",
          ],
        },
        {
          slug: "deep-learning-generative-models",
          title: "Generative Models: VAEs, GANs, and Diffusion",
          introduction:
            "Generative modeling is the problem of learning a distribution rather than a decision boundary. Autoencoders, adversarial training, and diffusion represent three different answers, each with a distinct objective and failure mode.",
          explanation:
            "## Variational autoencoders\n\nAn autoencoder maps an input to a latent vector and reconstructs it. A VAE regularizes the latent distribution toward a prior, usually a standard Gaussian, by optimizing a reconstruction term and a Kullback-Leibler divergence. The reparameterization trick keeps the sampling operation differentiable. The result is a smooth latent space suitable for interpolation and generation, but reconstructions can be blurry and the balance between reconstruction and regularization controls how much information the latent carries. Posterior collapse, where the model ignores the latent variables, is a common failure.\n\n### Generative adversarial networks\n\nA GAN trains a generator to fool a discriminator that tries to distinguish real from generated samples. The adversarial objective can produce sharp images, but training is unstable: the discriminator can become too strong, the generator can collapse to a few modes, and evaluation is difficult. Architectural choices, normalization, and gradient penalties help. GANs remain useful for fast single-step generation and for domains where sample quality dominates diversity.\n\n## Diffusion models\n\nDiffusion gradually adds noise to data and trains a network to predict the noise or velocity at each step. Generation starts from noise and applies the learned reverse process. The objective is stable and likelihood-related, and the iterative sampling procedure produces high-quality samples. The cost is many network evaluations per sample, which has driven research on faster samplers, latent diffusion, and distillation. Classifier-free guidance trades diversity for prompt adherence by combining conditional and unconditional predictions.\n\n### Evaluation\n\nLikelihood is not available or meaningful for every model. Fréchet inception distance and related metrics compare feature statistics, but they are sensitive to preprocessing and can reward memorization. Evaluate sample quality, diversity, and faithfulness to conditioning, and inspect for duplication of training data. For product use, also measure latency and the cost of generation.\n\n## Choose by objective\n\nUse a VAE when a compact latent representation matters, a GAN when fast high-fidelity sampling matters, and diffusion when quality and stable training matter more than inference cost. Understand the tradeoff before picking a benchmark winner.",
          objectives: [
            "Explain the VAE evidence lower bound and the role of the KL term.",
            "Describe adversarial training, mode collapse, and GAN instability.",
            "Explain the diffusion forward and reverse processes and guidance.",
            "Evaluate generative models on quality, diversity, memorization, and cost.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Train a small VAE on a simple image dataset. Visualize reconstructions and latent interpolations, then vary the KL weight and describe the effect on reconstruction quality and latent structure.",
          project:
            "Implement and train a small diffusion model on a toy image dataset. Compare two sampling step counts and one guidance setting, then report sample quality, diversity, and generation time with a clear description of the tradeoffs.",
          prerequisites: [
            "deep-learning-convolutional-networks",
            "deep-learning-backpropagation",
          ],
          resourceSlugs: [
            "mit-6s191",
            "deep-learning-book",
            "dive-into-deep-learning",
          ],
        },
        {
          slug: "deep-learning-experiment-discipline",
          title: "Experiment Discipline and Ablation",
          introduction:
            "Deep learning rewards careful experimentation more than clever one-off tricks. A reproducible baseline, a controlled ablation, and an honest report are what turn a promising run into knowledge the team can use.",
          explanation:
            "## Reproducibility first\n\nPin library versions, record the hardware and driver, set seeds, and save the full configuration with every run. Deterministic algorithms can slow training and may not be available for every operation, so document the level of determinism you actually have. Version the dataset and the preprocessing, not only the model code. A run should be reproducible from a commit, a config, and a data snapshot. Store checkpoints and evaluation artifacts alongside metrics so a result can be inspected later.\n\n### Baselines and ablations\n\nEstablish the simplest strong baseline before adding complexity. Change one variable at a time, keep the data and compute budget fixed, and evaluate on the same validation protocol. Run multiple seeds when the effect is small; a single-seed improvement can be noise. Report the mean and spread, not only the best run. An ablation should answer a specific question: does the component improve quality, reduce cost, or both? If a change does not survive a second seed or a second dataset, it is not yet a result.\n\n## Tracking and reporting\n\nLog hyperparameters, metrics, system metrics, git commit, and artifacts in an experiment tracker. Give runs human-readable names and group them by hypothesis. Plot learning curves with the same axes. When reporting, state the dataset, split, metric, compute budget, and limitations. Distinguish a measured improvement from a mechanism you believe explains it. Avoid comparing a tuned model against an untuned baseline or a longer training run against a shorter one.\n\n### Compute-aware research\n\nTime and GPU memory are part of the result. A method that improves accuracy by one point but triples training cost may not be deployable. Report throughput and peak memory. Use small-scale proxies for early exploration, then confirm the finding at the target scale. Keep a lab notebook or run log with failed experiments; negative results prevent the team from repeating them.\n\n## The payoff\n\nDiscipline makes iteration faster because you can trust the numbers. It also makes debugging possible when a result fails to reproduce. The goal is not bureaucracy; it is a short, reliable loop between a hypothesis and evidence.",
          objectives: [
            "Make a training run reproducible from code, config, data, and environment.",
            "Design a controlled ablation with a fixed budget and multiple seeds.",
            "Track experiments, artifacts, and system metrics in a shared system.",
            "Report results with uncertainty, limitations, and compute cost.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take an existing training script and make it reproducible: externalize the config, set seeds, log the git commit and environment, and save the best checkpoint with its evaluation artifacts. Rerun it twice and compare the results.",
          project:
            "Run an ablation study on a model you have trained. Pick one architectural or training change, run baseline and variant across three seeds, and produce a short report with mean and spread, compute cost, and a clear conclusion about whether the change is justified.",
          prerequisites: ["deep-learning-training-loop", "deep-learning-optimization"],
          resourceSlugs: [
            "full-stack-deep-learning",
            "mlops-zoomcamp",
            "dive-into-deep-learning",
          ],
        },
      ],
    },
    {
      slug: "dl-production",
      title: "Scale, Compression, and Deployment",
      description:
        "Train across devices, reduce model cost without losing quality, and ship an artifact that behaves the same outside the notebook.",
      stage: "production",
      topics: [
        {
          slug: "deep-learning-distributed-training",
          title: "Distributed Training",
          introduction:
            "Distributed training is how models outgrow a single device, but it is also where a correct single-GPU script becomes a system with new failure modes: communication stalls, uneven batches, and silent divergence. The techniques are powerful, but they change the debugging model as much as the compute model.",
          explanation:
            "## Data parallelism\n\nIn distributed data parallel training, each worker holds a full copy of the model, processes a different batch, and computes gradients. The workers all-reduce gradients so every replica applies the same update. The effective batch size is the per-worker batch times the number of workers times the accumulation steps, which usually requires adjusting the learning rate and schedule. The framework's distributed wrapper handles gradient bucketing and overlapping communication with backward computation, but the input pipeline must shard data without duplication or gaps.\n\n### Memory-saving parallelism\n\nWhen the model does not fit, sharding splits parameters, gradients, and optimizer state across devices. ZeRO stages progressively shard these tensors; fully sharded data parallel training exposes a similar idea in PyTorch. Tensor parallelism splits individual layers and requires frequent collectives; pipeline parallelism assigns layer stages and introduces bubbles that micro-batching can reduce. Activation checkpointing recomputes forward activations during backward to save memory at the cost of compute. Offloading moves tensors to CPU memory but can bottleneck on transfer bandwidth.\n\n## Performance and debugging\n\nMeasure throughput per device and scaling efficiency relative to one device. If scaling is poor, inspect communication time, data-loader stalls, and imbalance. NCCL errors often point to topology, firewall, or version mismatches. A hang may be a collective called by only some ranks, usually from a conditional that depends on rank-local data. Log the loss on each rank; divergence can come from different data, different seeds, or a bug in gradient synchronization. Validate that the effective batch and learning rate match the intended recipe.\n\n### Reproducibility\n\nRecord the world size, parallelism configuration, global batch size, and communication backend with every run. Distributed runs are expensive; a mistake in the launch configuration can waste hours. Start with a single node, then scale to multiple nodes while checking throughput and correctness at each step.\n\n## Know the limits\n\nNot every model needs distribution. A single device with a smaller model, better data, or quantization may reach the product goal sooner. Distributed training is a tool for a specific constraint, not a badge of seriousness.",
          objectives: [
            "Explain data-parallel gradient synchronization and effective batch size.",
            "Compare ZeRO, FSDP, tensor, pipeline, and activation-checkpointing strategies.",
            "Diagnose scaling inefficiency, collective hangs, and rank-local divergence.",
            "Record the launch configuration and validate correctness at each scale.",
          ],
          estimatedMinutes: 160,
          exercise:
            "Convert a single-device training script to distributed data parallel training on two devices. Verify that the effective batch size and learning rate match the original recipe, then compare throughput and final loss.",
          project:
            "Train a model with distributed data parallelism on at least two GPUs. Measure scaling efficiency, profile communication and data-loading time, and produce a report that identifies the dominant bottleneck and one change that improves it.",
          prerequisites: [
            "deep-learning-training-loop",
            "deep-learning-optimization",
          ],
          resourceSlugs: [
            "pytorch-tutorials",
            "deep-learning-book",
            "full-stack-deep-learning",
          ],
        },
        {
          slug: "deep-learning-model-compression",
          title: "Compression: Quantization, Pruning, and Distillation",
          introduction:
            "Compression is how a model that trains in a data center fits into a product's latency, memory, and cost budget. Every method trades some quality for some resource, and the trade must be measured on the actual task.",
          explanation:
            "## Quantization\n\nPost-training quantization converts weights or activations to lower precision after training. Dynamic quantization computes activation scales at runtime and is simple for CPU inference. Static quantization calibrates scales on representative data and can use integer kernels. Quantization-aware training simulates the rounding during training so the model adapts. Weight-only quantization reduces memory and helps memory-bound generation; activation quantization can improve compute throughput but is more sensitive to outliers. Per-channel scales and smaller groups improve accuracy at the cost of metadata.\n\n### Pruning and distillation\n\nUnstructured pruning removes individual weights and produces sparse tensors that may not accelerate dense hardware. Structured pruning removes channels, heads, or layers and can reduce actual compute if the hardware and compiler support the resulting shapes. Iterative pruning with fine-tuning recovers quality. Knowledge distillation trains a smaller student to match a larger teacher's logits, intermediate features, or generated outputs. Distillation can compress a model while preserving behavior on the teacher's distribution, but it does not create knowledge the teacher lacks.\n\n## Measure what matters\n\nEvaluate accuracy on the task, not only perplexity or top-1 on a generic benchmark. Check calibration, long-tail classes, long contexts, and structured outputs. Measure latency on the target hardware and batch size, because a compressed model can be slower if it lacks optimized kernels. Compare memory, throughput, startup time, and quality against the uncompressed baseline. A compression pipeline should include a regression gate that blocks a release when quality drops beyond an agreed threshold.\n\n### Order of operations\n\nEstablish a strong baseline first. Try quantization before pruning, because it is usually simpler and better supported. Distill when you need a smaller architecture, not only fewer bits. Combine methods carefully; quantization after pruning can amplify quality loss. Keep the uncompressed model and its evaluation artifacts so the comparison remains possible.\n\n## Ship with fallbacks\n\nRecord the compression method, calibration data, and target hardware with the artifact. If the compressed model fails a production check, route to the larger model rather than serving degraded output silently.",
          objectives: [
            "Compare post-training, dynamic, static, and quantization-aware methods.",
            "Distinguish unstructured pruning, structured pruning, and distillation.",
            "Evaluate compressed models on task quality, calibration, latency, and memory.",
            "Design a compression pipeline with a quality regression gate and fallback.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Apply dynamic quantization and structured pruning to a trained classifier. Measure accuracy, model size, and CPU latency for the baseline and each compressed variant, then identify which method gives the best tradeoff.",
          project:
            "Compress a trained model with quantization and distillation or structured pruning. Build a comparison table across quality, calibration, memory, and latency on target hardware, and add an automated check that rejects a compressed artifact if quality falls below the baseline by more than the agreed tolerance.",
          prerequisites: [
            "deep-learning-transfer-learning",
            "deep-learning-optimization",
          ],
          resourceSlugs: [
            "hf-llm-optimization",
            "pytorch-tutorials",
            "deep-learning-book",
            "tensorrt-llm",
          ],
        },
        {
          slug: "deep-learning-deployment",
          title: "Deployment and Model Monitoring",
          introduction:
            "A model is not deployed when the notebook prints a good metric. It is deployed when an artifact produces the same predictions behind an API, under load, with a rollback path and a way to detect when the world changes.",
          explanation:
            "## Export and validate\n\nFramework checkpoints are not portable by default. TorchScript traces or scripts a model into an intermediate representation; ONNX exports a graph that other runtimes can execute. Both require attention to dynamic batch and sequence dimensions, unsupported operators, and preprocessing that lives outside the graph. Validate the exported model against the original on a fixed set of inputs, comparing outputs within a tolerance. Include tokenizer or image preprocessing in the serving contract so training and inference cannot drift apart.\n\n### Serving patterns\n\nBatch scoring maximizes throughput for offline jobs. Online serving needs low latency, concurrency, and health checks. A simple FastAPI wrapper is enough for many models; Triton Inference Server provides dynamic batching, multiple frameworks, model repositories, and GPU scheduling for heavier workloads. Measure latency at the target batch size and concurrency, and protect the service with timeouts, input validation, and a maximum payload. Pin the model version and expose it in the response or headers for traceability.\n\n## Monitor behavior\n\nTrack request rate, latency, error rate, and resource usage. Monitor input distributions for drift, missing fields, and out-of-range values. When labels arrive later, compare live performance with the offline evaluation. Prediction distribution shifts can be an early warning even before labels are available. Log enough to reproduce a bad prediction, but redact sensitive data and set retention. A model that silently receives a new image size or a renamed category is a production incident waiting to happen.\n\n### Rollout and rollback\n\nPackage the model, preprocessing, configuration, and dependency versions as one immutable artifact. Deploy to a canary, compare quality and latency on live traffic, then ramp up. Keep the previous artifact deployable and test the rollback. For high-stakes decisions, add a human review path or a rule-based guardrail. A model is one component in a product; the surrounding checks are part of the system's quality.\n\n## Operate the lifecycle\n\nRetraining is triggered by drift, new labels, or a product change, not by a calendar alone. Version datasets and evaluations so a new model can be compared fairly. Deployment closes the loop from training to evidence.",
          objectives: [
            "Export a model to TorchScript or ONNX and validate numerical equivalence.",
            "Choose batch, FastAPI, or Triton serving for a given workload.",
            "Monitor latency, errors, input drift, and delayed label performance.",
            "Roll out immutable artifacts with canary checks and a tested rollback.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Export a trained model to ONNX with a dynamic batch dimension, run it through an ONNX runtime, and compare outputs with the original PyTorch model on one hundred inputs. Record the maximum absolute difference.",
          project:
            "Deploy a trained model behind an HTTP API with schema validation, versioned artifacts, latency and error metrics, and a drift check on inputs. Add a canary path for a second model version and a script that rolls back to the previous version.",
          prerequisites: [
            "deep-learning-model-compression",
            "deep-learning-experiment-discipline",
          ],
          resourceSlugs: [
            "pytorch-tutorials",
            "full-stack-deep-learning",
            "google-mlops",
            "triton-inference-server",
          ],
        },
      ],
    },
  ],
};
