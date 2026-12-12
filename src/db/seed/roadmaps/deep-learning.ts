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
    // __APPEND_MODULES__
  ],
};
