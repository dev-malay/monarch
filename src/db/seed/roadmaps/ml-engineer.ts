import type { SeedRoadmap } from "../types";

export const mlEngineerRoadmap: SeedRoadmap = {
  slug: "ml-engineer",
  title: "Machine Learning Engineer",
  description:
    "A rigorous path from statistical foundations and classical models to deep learning, experiment tracking, serving, and monitoring. You will learn to own a model end to end: framing the problem, validating it honestly, and operating it as a production service.",
  audience:
    "Software engineers and analysts with basic Python and mathematics who want to train, evaluate, deploy, and maintain machine learning models rather than only call pretrained APIs.",
  difficulty: "intermediate",
  estimatedDuration: "16–20 weeks at 6–8 hours per week",
  modules: [
    {
      slug: "mathematical-foundations",
      title: "Mathematical and Data Foundations",
      description:
        "Frame learning problems, work fluently with the Python data stack, and understand the mathematics that explain model behavior.",
      stage: "foundations",
      topics: [
        {
          slug: "ml-engineer-ml-problem-framing",
          title: "Framing Machine Learning Problems",
          introduction:
            "Most failed machine learning projects were reasonable answers to the wrong question. Before choosing a model, you need a precise target, a realistic baseline, and a definition of success that survives contact with the product. This topic teaches that framing discipline.",
          explanation: `## From product goal to learning problem

Start with the decision the system will influence. A churn model might trigger a retention offer; a fraud model might block a transaction. The cost of a false positive and a false negative differs in each case, and that asymmetry should shape the label, metric, and threshold.

Translate the goal into a prediction task. What is the unit of prediction: user, session, transaction, document? What is the prediction horizon? When is each feature available? A churn label defined as "no activity in 30 days" requires waiting 30 days after the prediction point, which affects how you build training data.

## Labels, features, and leakage

A label is the outcome you train against. It may come from logs, human annotation, or a proxy. Proxy labels can encode historical bias or measure something adjacent to the real goal. Document how labels were collected and what they actually mean.

Features must be available at prediction time. Target leakage occurs when a feature contains information from the future or from the label itself. Examples include using a cancellation reason to predict cancellation, or including an account balance recorded after the decision. Build a point-in-time dataset and verify each feature's availability window.

### Establish a baseline

Before training anything complex, define a trivial baseline: the current heuristic, a majority class, or a simple regression. It sets the bar and exposes whether the problem is learnable from the available data. A sophisticated model that barely beats a rule is not ready for production.

## Write the problem statement

A useful one-page statement includes the user, decision, prediction unit, label definition, prediction time, available data, cost matrix, baseline, and offline metric. This document prevents months of work on a model that cannot be deployed. It also gives reviewers something concrete to challenge.`,
          objectives: [
            "Translate a product decision into a prediction unit, label, horizon, and prediction time.",
            "Identify and prevent target leakage when constructing training data.",
            "Define a baseline and a cost-sensitive success metric.",
            "Write a concise problem statement that exposes assumptions and constraints.",
          ],
          estimatedMinutes: 90,
          exercise:
            "Choose a product scenario and write a one-page problem statement. Specify the prediction unit, label, prediction time, available features, false-positive and false-negative costs, baseline, and offline metric. Exchange it with a peer and find one leakage risk.",
          resourceSlugs: [
            "google-machine-learning-crash-course",
            "introduction-statistical-learning",
            "kaggle-intro-machine-learning",
          ],
        },
        {
          slug: "ml-engineer-python-data-stack",
          title: "The Python Data Stack",
          introduction:
            "Machine learning code spends most of its life moving, checking, and transforming data. Fluency with NumPy, pandas, and scikit-learn pipelines is not optional plumbing; it determines whether experiments are reproducible and bugs are visible. This topic builds practical data-handling skill.",
          explanation: `## Arrays and dataframes

NumPy provides fixed-type multidimensional arrays and vectorized operations. Understand shapes, broadcasting, dtype, and the difference between a view and a copy. Many subtle bugs come from an unexpected shape such as \`(n, 1)\` instead of \`(n,)\`, or from integer division and overflow.

pandas adds labeled tabular data. Learn to read CSV and Parquet, inspect dtypes, handle missing values deliberately, merge with validation, and group and aggregate. Always check row counts before and after a join. A many-to-many merge can silently explode a dataset and leak duplicate examples across splits.

### Preprocessing that does not leak

scikit-learn pipelines chain transformers and an estimator so that fit and transform happen in the right order. Fit imputers, scalers, and encoders on training data only, then apply them to validation and test data. Use \`ColumnTransformer\` for mixed numeric and categorical data, and set \`handle_unknown="ignore"\` on one-hot encoders when production may see new categories.

- Use stratified or group-aware splits when the data requires it.
- Store feature definitions and transformations in version control.
- Prefer explicit dtypes over relying on inference.
- Avoid index-based joins unless you have verified alignment.

## Reproducibility

Set random seeds for data splitting, model initialization, and sampling. Pin library versions. Keep raw data immutable and write derived datasets to a separate location. A run should be reproducible from a config file, a data version, and a code commit.

## Notebook to module

Use notebooks for exploration and visualization, but move reusable logic into functions and modules with tests. The moment a transformation affects a reported metric or a production feature, it needs a test. This habit makes the transition to pipelines and serving much less painful.`,
          objectives: [
            "Manipulate arrays and dataframes safely, including shape, dtype, and join validation.",
            "Build a scikit-learn pipeline that fits preprocessing on training data only.",
            "Handle missing values, categorical variables, and grouped or temporal splits correctly.",
            "Make a data preparation run reproducible from code, config, and pinned dependencies.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take a messy tabular dataset and build a preprocessing pipeline with numeric imputation, scaling, one-hot encoding, and a model. Verify row counts through every join, compare a random split with a group-aware split, and report the difference.",
          project:
            "Create a reproducible data preparation module that ingests raw files, validates schema and row counts, produces train and validation splits, and exports a fitted preprocessing pipeline plus a data quality report.",
          resourceSlugs: [
            "freecodecamp-machine-learning",
            "scikit-learn-user-guide",
            "kaggle-intro-machine-learning",
          ],
        },
        {
          slug: "ml-engineer-math-for-learning",
          title: "Mathematics for Learning",
          introduction:
            "You do not need to derive every algorithm to be an effective ML engineer, but you do need enough linear algebra, calculus, and probability to reason about shapes, gradients, and uncertainty. This topic connects the mathematics to decisions you make in code.",
          explanation: `## Linear algebra as data geometry

A dataset is a matrix: rows are examples, columns are features. Matrix multiplication computes linear combinations and appears everywhere from dense layers to attention. Understand vectors, norms, dot products, matrix rank, and eigen decomposition at an intuitive level.

Dimensionality matters. A weight matrix mapping 768 features to 256 units has shape \`(768, 256)\` or its transpose depending on convention. Most shape errors are conceptual, not syntactic. Being able to trace tensor shapes through a model is a practical debugging skill.

## Calculus and optimization

Gradients point in the direction of steepest increase. Gradient descent moves parameters in the opposite direction, scaled by a learning rate. Backpropagation is the chain rule applied efficiently through a computational graph. You should understand why learning rates that are too large diverge, why vanishing gradients slow deep networks, and what normalization does to optimization.

### Probability and statistics

- Conditional probability and Bayes' rule explain how priors change predictions.
- Expectation and variance describe distributions and estimator stability.
- Maximum likelihood connects loss functions to probabilistic assumptions.
- Sampling and confidence intervals tell you how much to trust a metric.

Mean squared error corresponds to a Gaussian noise assumption; cross-entropy corresponds to categorical distributions. That connection helps you choose losses deliberately rather than by habit.

## Learn by implementing

Implement linear regression with NumPy, then logistic regression with a manual gradient step, then a tiny neural network. Compare your results with scikit-learn or PyTorch. The point is not to avoid libraries, but to recognize what they are doing when a loss curve looks wrong.

Mathematics is a diagnostic tool. When a model fails, the useful questions are often geometric or probabilistic: Is the representation collapsed? Is the gradient noisy? Is the validation sample representative? The math gives you a vocabulary for those questions.`,
          objectives: [
            "Reason about data and model shapes using linear algebra notation.",
            "Explain gradient descent, backpropagation, and the effect of learning rate.",
            "Connect common loss functions to probability assumptions.",
            "Implement and debug a simple model using NumPy before relying on a framework.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Implement linear regression with NumPy using both a closed-form solution and gradient descent. Compare the learned parameters, plot the loss curve for three learning rates, and explain the divergence you observe at the largest rate.",
          resourceSlugs: [
            "mml-book",
            "3b1b-neural-networks",
            "cs229-machine-learning",
          ],
        },
      ],
    },
    {
      slug: "classical-machine-learning",
      title: "Classical Machine Learning",
      description:
        "Build strong baselines with regression, classification, tree ensembles, and honest model selection.",
      stage: "core",
      topics: [
        {
          slug: "ml-engineer-regression-and-classification",
          title: "Regression and Classification",
          introduction:
            "Linear and logistic regression remain the best first models for most tabular problems. They are fast, interpretable, and expose whether a signal exists before complexity obscures it. This topic covers the mechanics, regularization, and practical failure modes.",
          explanation: `## Linear regression

Linear regression predicts a continuous target as a weighted sum of features plus an intercept. Ordinary least squares minimizes squared error and has a closed-form solution, though numerical solvers are used in practice. The coefficients describe conditional associations, not causal effects, unless the design supports a causal claim.

Regularization stabilizes estimates when features are correlated or numerous. Ridge adds an L2 penalty that shrinks coefficients smoothly. Lasso adds an L1 penalty that can set coefficients to zero and perform selection. Elastic net combines both. Always scale features before penalized regression, because the penalty is applied to coefficients on their original scales.

## Logistic regression

Logistic regression models the log-odds of a binary outcome as a linear function of features, then applies the sigmoid to produce a probability. It is still a linear classifier in feature space, but the probability output makes threshold selection and calibration possible.

Use class weights or resampling when classes are imbalanced, but evaluate with precision, recall, and precision-recall curves rather than accuracy. A model that predicts the majority class can look accurate while being useless.

### Practical checks

- Inspect coefficient signs and magnitudes for plausibility.
- Check for multicollinearity and unstable coefficients.
- Plot residuals for regression and calibration for classification.
- Compare against a mean or majority baseline.
- Evaluate on a holdout set with the same preprocessing pipeline.

## When linear models are enough

For small datasets, regulated settings, or a need for explainability, a well-engineered linear model may be the right production choice. It also provides a strong baseline for gradient boosting. Do not skip it because a more complex model is available.`,
          objectives: [
            "Fit and interpret linear and logistic regression models.",
            "Apply L1, L2, and elastic-net regularization and explain their effects.",
            "Handle class imbalance and choose metrics beyond accuracy.",
            "Diagnose calibration, residual, and coefficient stability issues.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Fit ridge and lasso regression on a dataset with correlated features, compare coefficient paths across regularization strengths, and select a value using cross-validation. Then fit logistic regression with class weights and plot the precision-recall curve.",
          resourceSlugs: [
            "introduction-statistical-learning",
            "scikit-learn-user-guide",
            "machine-learning-specialization",
            "statquest-machine-learning",
          ],
        },
        {
          slug: "ml-engineer-tree-ensembles",
          title: "Trees and Gradient Boosting",
          introduction:
            "Decision trees partition feature space with simple rules, and ensembles of trees remain extremely strong on tabular data. Gradient boosting in particular is often the model to beat. This topic explains how the ensembles work and how to tune them without overfitting.",
          explanation: `## From a tree to a forest

A decision tree splits data recursively on feature thresholds, choosing splits that reduce impurity or error. A single deep tree has low bias and high variance: small data changes can produce a very different tree. Limiting depth, requiring minimum samples per leaf, and pruning control that variance.

Random forests train many trees on bootstrap samples and random feature subsets, then average their predictions. The randomness decorrelates the trees and reduces variance. Out-of-bag samples provide a useful internal estimate, though a proper validation set is still required.

## Gradient boosting

Gradient boosting builds trees sequentially. Each new tree fits the residual errors of the current ensemble, using a learning rate to shrink its contribution. This reduces bias and can produce highly accurate models, but it is sensitive to noisy labels and can overfit if trees are deep or training runs too long.

XGBoost and similar libraries add regularization, efficient split finding, and handling for missing values. Important parameters include tree depth, learning rate, number of rounds, minimum child weight, subsample ratio, and column sample ratio. Tune with cross-validation and early stopping, not a single holdout.

### Interpretation and pitfalls

- Gain-based feature importance can favor high-cardinality features; use permutation importance or SHAP with caution.
- Trees cannot extrapolate beyond the training range for a numeric target.
- Encoding high-cardinality categorical variables as integer codes invites spurious splits.
- Monotonic constraints can encode domain knowledge when the relationship should be directional.

## Choosing the model

For tabular problems, start with logistic regression or a small forest, then try gradient boosting with early stopping. Compare on the same folds. The boost in accuracy may not justify the operational cost if the simpler model is close. Always inspect errors by segment, because a strong aggregate score can hide a group that the ensemble consistently gets wrong.`,
          objectives: [
            "Explain how bagging and boosting reduce variance and bias differently.",
            "Tune gradient-boosted trees with early stopping and cross-validation.",
            "Interpret tree ensembles without over-trusting default feature importance.",
            "Choose between linear models, forests, and boosting for a tabular problem.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Train a random forest and an XGBoost model on the same tabular dataset. Tune depth and learning rate with cross-validation and early stopping, compare permutation importance, and analyze errors on the weakest segment.",
          project:
            "Build a tabular prediction pipeline that compares a regularized linear model, a random forest, and gradient boosting on identical folds. Include calibration, permutation importance, segment-level error analysis, and a written recommendation.",
          resourceSlugs: [
            "xgboost-documentation",
            "statquest-machine-learning",
            "scikit-learn-user-guide",
          ],
        },
        {
          slug: "ml-engineer-model-evaluation-and-selection",
          title: "Model Evaluation and Selection",
          introduction:
            "Cross-validation is easy to run and easy to misuse. The difference between a trustworthy estimate and an optimistic one is often a grouping mistake, a preprocessing leak, or repeated tuning on the test set. This topic makes model selection defensible.",
          explanation: `## Resampling correctly

K-fold cross-validation trains and evaluates a model on complementary folds, giving a more stable estimate than a single split. Stratified folds preserve class proportions. Group folds keep all records from the same patient, customer, or document in one fold. Time-series splits respect chronology.

Use nested cross-validation when you both tune hyperparameters and estimate performance. The inner loop selects parameters; the outer loop estimates generalization. If you tune on the same folds you report, the score is optimistic. A separate final test set remains the cleanest check.

## Metrics and calibration

Choose metrics from the decision. For ranking, precision at k or recall at k may matter more than a thresholded score. For probabilistic predictions, log loss and calibration measure whether predicted probabilities match observed frequencies. A model can rank well and still be badly calibrated.

Reliability diagrams and Brier score expose calibration problems. Platt scaling or isotonic regression can recalibrate a model, but fit the calibrator on data not used to train the base model.

### Error analysis

Aggregate metrics hide structure. Slice performance by meaningful groups, inspect the highest-confidence errors, and look for label noise. A confusion matrix is often more informative than a single F1 score. For regression, plot residuals against predictions and key features.

## Comparing models fairly

- Use identical folds, preprocessing, and evaluation code.
- Report uncertainty, not just a point estimate.
- Prefer the simpler model when performance is effectively tied.
- Consider latency, memory, maintainability, and retraining cost.
- Record the selection process so others can reproduce it.

The output of model selection is not only a model. It is evidence that the model is better for a defined purpose, plus an honest statement of the remaining uncertainty.`,
          objectives: [
            "Select cross-validation schemes that respect groups, time, and class balance.",
            "Use nested cross-validation to separate tuning from performance estimation.",
            "Evaluate calibration and slice-level errors in addition to aggregate metrics.",
            "Compare models on statistical, operational, and maintenance criteria.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Take a dataset with a natural group identifier. Compare random k-fold and group k-fold scores for the same model, then run nested cross-validation and report the optimism introduced by tuning on the evaluation folds.",
          resourceSlugs: [
            "scikit-learn-user-guide",
            "introduction-statistical-learning",
            "cs229-machine-learning",
          ],
        },
      ],
    },
    {
      slug: "deep-learning",
      title: "Deep Learning",
      description:
        "Train neural networks with PyTorch, understand representation learning, and debug optimization rather than guessing.",
      stage: "intermediate",
      topics: [
        {
          slug: "ml-engineer-neural-network-fundamentals",
          title: "Neural Network Fundamentals",
          introduction:
            "A neural network is a stack of differentiable transformations trained by gradient descent. The core ideas are compact, but the training dynamics are where most practical difficulty lives. This topic builds both the mental model and the debugging instincts.",
          explanation: `## Layers, activations, and loss

A dense layer computes a weighted sum plus a bias, followed by a nonlinear activation. Without nonlinearity, stacked layers collapse into a single linear map. ReLU is common because it is cheap and reduces vanishing gradients; GELU and SiLU are common in transformers. The output layer and loss depend on the task: softmax with cross-entropy for multiclass classification, sigmoid with binary cross-entropy for independent labels, and a linear output with mean squared error for regression.

## Backpropagation and optimization

Backpropagation computes gradients by applying the chain rule backward through the network. An optimizer such as SGD with momentum or Adam uses those gradients to update parameters. Adam adapts per-parameter step sizes and often works well with little tuning, though it is not universally superior.

Weight initialization matters. Initializations such as Xavier or He keep activation and gradient scales reasonable across layers. Normalization layers stabilize training and often allow higher learning rates, but they add complexity at inference and can behave differently with small batches.

### Training diagnostics

- If loss does not decrease, check labels, learning rate, and data pipeline order.
- If training loss falls but validation loss rises, the model is overfitting.
- If gradients are zero or exploding, inspect initialization, normalization, and clipping.
- If accuracy is suspiciously high, look for leakage or duplicate examples across splits.

## Generalization techniques

Data augmentation, weight decay, dropout, early stopping, and more data all target the gap between training and validation performance. Apply them one at a time and measure. A common mistake is stacking every regularization technique before confirming there is overfitting.

Start with a small subset and a simple architecture. Overfit it deliberately to verify the pipeline can learn, then regularize. That debugging pattern saves hours compared with tuning a model whose data loader is silently mislabeled.`,
          objectives: [
            "Explain forward propagation, activation functions, loss selection, and backpropagation.",
            "Choose initialization and normalization strategies for stable training.",
            "Diagnose underfitting, overfitting, and gradient problems from training curves.",
            "Apply regularization deliberately and verify a pipeline by overfitting a small batch.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Train a small multilayer perceptron on a subset of a dataset. First overfit a single batch to near-zero loss, then add weight decay and dropout one at a time. Document the effect of each change on train and validation loss.",
          resourceSlugs: [
            "mit-6s191",
            "3b1b-neural-networks",
            "karpathy-zero-to-hero",
            "dive-into-deep-learning",
          ],
        },
        {
          slug: "ml-engineer-pytorch-training-loops",
          title: "PyTorch Training Loops",
          introduction:
            "PyTorch makes the training loop explicit, which is both its strength and its burden. You control batching, device placement, gradient accumulation, checkpointing, and evaluation. This topic turns that control into a reliable, reusable workflow.",
          explanation: `## The essential loop

A training step clears old gradients, runs a forward pass, computes the loss, calls backward, and updates parameters. The optimizer owns the parameters and the learning-rate schedule. The model owns layers and buffers. Keep those responsibilities separate.

\`Dataset\` objects define how to load one example; \`DataLoader\` handles batching, shuffling, and worker processes. On GPU, pin memory and tune worker count, but verify that augmentations are deterministic where needed. A data loader bug can waste hours of GPU time.

### A loop you can trust

- Put the model in training mode before training and evaluation mode before validation.
- Disable gradient computation during evaluation with \`torch.no_grad()\`.
- Move inputs and targets to the same device as the model.
- Clip gradients when training is unstable, especially for recurrent or transformer models.
- Save optimizer state, scheduler state, epoch, and configuration in checkpoints.
- Log learning rate, loss, throughput, and validation metrics per epoch.

## Mixed precision and memory

Automatic mixed precision uses lower-precision arithmetic where safe, reducing memory and speeding up supported GPUs. It requires a gradient scaler in some configurations. Gradient accumulation simulates a larger batch when memory is limited, but it changes batch normalization behavior and effective learning dynamics.

Checkpointing strategies should include the best validation checkpoint and the latest state for resumption. Store the random seed and library versions with the run. If training cannot be resumed after a preemption, you do not have a production training pipeline.

## Debugging

Start with a tiny dataset and a tiny model. Inspect a batch visually or statistically. Confirm labels line up with inputs. Overfit one batch. Then scale up. Use hooks or a profiler when memory or speed is the issue, and measure before optimizing. Most training failures are data, shape, or device errors, not exotic optimization problems.`,
          objectives: [
            "Implement a complete PyTorch training and evaluation loop.",
            "Use Dataset and DataLoader correctly, including device placement and worker settings.",
            "Apply mixed precision, gradient accumulation, and checkpointing appropriately.",
            "Debug training failures with batch inspection, overfitting tests, and profiling.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Write a reusable training loop with validation, checkpointing, early stopping, and mixed precision. Verify it by overfitting a small subset, then interrupt and resume training from a checkpoint without changing the final loss trajectory.",
          project:
            "Build a configurable PyTorch training project with dataset classes, a model registry, reproducible seeds, checkpoint resume, metric logging, and a short report comparing two hyperparameter configurations.",
          resourceSlugs: [
            "pytorch-tutorials",
            "dive-into-deep-learning",
            "karpathy-zero-to-hero",
          ],
        },
        {
          slug: "ml-engineer-representation-learning",
          title: "Representation Learning",
          introduction:
            "Deep learning works because learned representations transfer across tasks. Convolutional networks exploit spatial structure, transformers model relationships, and embeddings turn discrete objects into vectors with useful geometry. This topic connects architecture choices to the data they suit.",
          explanation: `## Why architecture encodes assumptions

A convolutional layer shares weights across spatial positions, which gives translation equivariance and far fewer parameters than a dense layer on images. Pooling or strided convolutions build progressively larger receptive fields. This inductive bias is useful for images and spectrograms but less natural for tabular data.

Transformers use self-attention to let each position attend to others. Multi-head attention learns several relationship patterns in parallel. Positional information is added explicitly because attention itself is permutation invariant. Transformers scale well and now dominate language, but they are data-hungry and compute-intensive.

## Embeddings

An embedding maps a discrete token, user, or item to a dense vector. Similar items should land near each other under a chosen metric. Embeddings can be learned end to end or produced by a pretrained encoder. They are useful for retrieval, clustering, recommendation, and as features for downstream models.

Treat embedding spaces as versioned artifacts. A change to the encoder, preprocessing, or normalization changes distances and can invalidate an index. Normalize vectors when using cosine similarity, and evaluate retrieval quality with task-specific queries rather than visual inspection.

### Transfer learning

Pretrained models provide general representations that can be adapted with a new head or full fine-tuning. Freeze early layers when data is small, then unfreeze selectively if needed. Learning rates for pretrained and new parameters often differ.

## Choosing an architecture

- Images: convolutional networks or vision transformers.
- Sequences: transformers, with recurrent models still useful for streaming constraints.
- Tabular: gradient-boosted trees often remain competitive.
- Retrieval: a strong pretrained encoder plus domain evaluation.

Architecture is a hypothesis about data structure. Test it against a simpler baseline and inspect what the learned representation captures. A model that fits the training set but produces unstable embeddings is not a good representation learner.`,
          objectives: [
            "Explain the inductive biases of convolutional and transformer architectures.",
            "Use and version embeddings for retrieval, clustering, or downstream features.",
            "Apply transfer learning with appropriate freezing and learning rates.",
            "Choose an architecture based on data structure and operational constraints.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Compare a small convolutional network and a transformer on an image or text classification task. Report accuracy, parameter count, training time, and performance on a shifted test slice. Then extract embeddings and inspect nearest neighbors for ten examples.",
          resourceSlugs: [
            "cs231n",
            "dive-into-deep-learning",
            "illustrated-transformer",
            "hugging-face-transformers-docs",
          ],
        },
      ],
    },
    {
      slug: "ml-in-production",
      title: "ML in Production",
      description:
        "Track experiments, serve models, monitor drift, and design systems that stay reliable after launch.",
      stage: "production",
      topics: [
        {
          slug: "ml-engineer-experiment-tracking",
          title: "Experiment Tracking and Reproducibility",
          introduction:
            "A model score without a record of the data, code, and configuration behind it is not evidence. Experiment tracking turns training runs into comparable artifacts and makes it possible to reproduce a result weeks later. This topic builds that operational habit.",
          explanation: `## What a run must capture

At minimum, record the code commit, dependency versions, random seeds, dataset version or query, hyperparameters, metrics, and output artifacts. The model weights alone are insufficient if you cannot recreate the preprocessing and evaluation.

A tracking system such as MLflow or an equivalent store organizes runs under experiments. Log parameters at the start and metrics over time. Save confusion matrices, evaluation reports, and sample predictions as artifacts. Use a naming convention that connects runs to issues or hypotheses.

## Data and configuration versioning

Data changes silently break reproducibility. Store immutable raw snapshots or content hashes, and derive training sets through versioned transformations. Configuration should live in files under version control rather than scattered constants. Validate config against a schema before a run starts.

### Model registry discipline

- Promote models by stage only after evaluation and review.
- Record the training run, dataset, and evaluation report for each registered model.
- Keep preprocessing and tokenizer artifacts with the model.
- Define retention and deletion policies for old artifacts.

## Comparing runs

A leaderboard of scalar metrics is not enough. Compare learning curves, per-slice performance, calibration, and cost. A run that is slightly worse on average but much better on a critical segment may be the right choice. Record why a run was rejected, not just why one was accepted.

## Reproducibility in practice

Bit-for-bit determinism is difficult on GPUs and across library versions. Aim for statistical reproducibility: same data, same config, and results within expected variance. Document known nondeterminism. If a result cannot be reproduced approximately, investigate before building on it.

This discipline is the foundation for serving and monitoring. Without a registry of trustworthy artifacts, production rollback and incident response become guesswork.`,
          objectives: [
            "Capture code, data, configuration, seeds, metrics, and artifacts for every run.",
            "Version datasets and configurations so training can be reproduced.",
            "Use a model registry with promotion criteria and linked evaluation evidence.",
            "Compare runs on learning curves, slices, calibration, and cost rather than one score.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Instrument a training script to log parameters, metrics per epoch, and artifacts. Run the same configuration twice with different seeds, compare variance, then reproduce the better run from its recorded configuration and data hash.",
          project:
            "Set up an experiment tracking workflow for a small model: config schema, run naming, metric and artifact logging, a model registry entry, and a reproducibility report that another engineer can follow.",
          resourceSlugs: [
            "mlops-zoomcamp",
            "full-stack-deep-learning",
            "google-mlops",
          ],
        },
        {
          slug: "ml-engineer-model-serving",
          title: "Model Serving",
          introduction:
            "A trained model becomes useful only when it answers requests reliably. Serving introduces concerns that training does not: feature consistency, cold starts, batching, timeouts, and version rollouts. This topic covers the main patterns and their tradeoffs.",
          explanation: `## Batch, online, and streaming

Batch inference scores a large dataset on a schedule and writes results to a table or file. It is simple, cheap, and appropriate when predictions can be stale for minutes or hours. Online inference answers per-request with low latency and requires a service, autoscaling, and monitoring. Streaming inference processes events continuously and sits between the two.

Choose based on freshness requirements, traffic shape, and cost. A nightly churn score and an interactive fraud check have very different architectures even if they use the same model family.

## The feature consistency problem

Training computes features from historical data. Serving computes them from live data. If the two paths differ, the model receives inputs from a different distribution. Use a shared feature definition or feature store where the cost is justified. At minimum, test offline and online feature values for the same entity and alert on divergence.

### Serving mechanics

- Package the model with its preprocessing and tokenizer, not just the weights.
- Pin runtime versions and test the container in a staging environment.
- Set request timeouts, concurrency limits, and health checks.
- Batch requests when throughput matters, but bound queue latency.
- Warm caches and model weights to avoid cold-start spikes.
- Expose model version and metadata in responses or headers for debugging.

## Rollout and rollback

Deploy behind a versioned endpoint. Use shadow traffic to compare predictions without affecting users, then a canary with a small percentage. Monitor latency, error rate, and prediction distribution. Keep the previous artifact deployable. A rollback should be a configuration change, not a rebuild.

## Serving frameworks

A simple FastAPI service is often enough for low traffic. Inference servers such as Triton add model repositories, dynamic batching, and multi-framework support. Managed platforms reduce operations but constrain control. Evaluate the operational burden honestly; a sophisticated server you cannot debug is worse than a simple service you can.`,
          objectives: [
            "Choose between batch, online, and streaming inference for a product requirement.",
            "Prevent training-serving skew through shared feature definitions and validation.",
            "Package a model with preprocessing and expose it behind a reliable endpoint.",
            "Roll out a new model with shadow traffic, canaries, and a tested rollback path.",
          ],
          estimatedMinutes: 150,
          exercise:
            "Wrap a trained model in an HTTP service with schema validation, a health check, a timeout, and model-version metadata. Load-test it, then deploy a second version behind a canary switch and compare prediction distributions.",
          project:
            "Deploy a model as a containerized service with batch and online endpoints, shared preprocessing, request validation, structured logs, a canary rollout, and a rollback runbook.",
          resourceSlugs: [
            "triton-inference-server",
            "modal-docs",
            "google-mlops",
            "system-design-primer",
          ],
        },
        {
          slug: "ml-engineer-monitoring-and-drift",
          title: "Monitoring and Drift",
          introduction:
            "Models degrade quietly. Inputs shift, upstream systems change, labels arrive late, and the world moves away from the training distribution. Monitoring is how you notice before users or the business do, so this topic covers what to measure and when to retrain.",
          explanation: `## Three layers of monitoring

Operational monitoring covers availability, latency, error rate, throughput, and resource usage. Data monitoring covers schema violations, missing values, range violations, and distribution shifts in features. Model monitoring covers prediction distributions, calibration, and eventually task performance when labels arrive.

Label delay is the central difficulty. Fraud labels may arrive after chargebacks; churn labels after a waiting period. In the interim, use proxy signals such as prediction confidence, input drift, and downstream conversion. Be explicit about which metrics are leading indicators and which are ground truth.

## Types of drift

Covariate shift means the input distribution changed while the relationship between inputs and labels stayed similar. Concept drift means the relationship itself changed. Label drift means the base rate changed. Each suggests a different response.

Detect drift with statistical tests or distances: population stability index, Kolmogorov-Smirnov tests, chi-square tests for categorical features, and embedding distribution comparisons. Set thresholds based on historical variation, not arbitrary constants. A drift alert is a prompt to investigate, not proof that the model is wrong.

### A monitoring plan

- Log model version, input features, prediction, and timestamp for every scored entity.
- Track feature distributions and missingness by cohort.
- Monitor prediction distribution and calibration.
- Join delayed labels and compute performance on a rolling window.
- Alert on both sudden changes and slow trends.
- Maintain a dashboard with owners and runbooks.

## Retraining decisions

Retraining is not always the answer. A pipeline bug, a logging change, or a new customer segment can look like drift. Investigate the cause first. When retraining is warranted, use a scheduled or triggered process with the same evaluation gates as the original model. Compare the candidate against the incumbent on recent data before promotion.

Define rollback criteria in advance. Monitoring closes the loop between production evidence and model development, and it is what makes an ML system maintainable rather than merely deployed.`,
          objectives: [
            "Distinguish operational, data, and model monitoring and choose metrics for each.",
            "Explain covariate shift, concept drift, and label drift with examples.",
            "Set up drift detection with sensible thresholds and investigation runbooks.",
            "Define retraining triggers, evaluation gates, and rollback criteria.",
          ],
          estimatedMinutes: 120,
          exercise:
            "Simulate drift by shifting one feature distribution in a held-out stream. Compute a drift statistic, compare prediction distributions before and after, and write a triage note separating data pipeline causes from genuine model degradation.",
          project:
            "Build a monitoring dashboard and alert set for a deployed model: feature drift, prediction distribution, delayed-label performance, latency, and error rate. Include a runbook with investigation steps and retraining criteria.",
          resourceSlugs: [
            "google-mlops",
            "mlops-zoomcamp",
            "full-stack-deep-learning",
          ],
        },
        {
          slug: "ml-engineer-ml-system-design",
          title: "ML System Design",
          introduction:
            "An ML system is a product, a data pipeline, a training process, and an operations practice at once. System design interviews and architecture reviews test whether you can connect those pieces under real constraints. This capstone topic gives you a repeatable approach.",
          explanation: `## Clarify before designing

Start with the user, the decision, and the scale. How many predictions per second? How fresh must they be? What is the cost of an error? Is the label available immediately or after a delay? What data can legally be used? These questions determine whether you need online inference, a feature store, human review, or a simpler heuristic.

Then state the offline and online paths. Offline: ingestion, validation, feature computation, training, evaluation, registry. Online: request, feature lookup, model inference, post-processing, logging, monitoring. Draw both and identify where they share code or definitions.

## Components and tradeoffs

A typical design includes data storage, a processing layer, a training pipeline, an artifact registry, a serving layer, a monitoring stack, and a feedback loop. For each, name the alternative you rejected and why. Managed versus self-hosted, batch versus streaming, Postgres versus a dedicated store, a single model versus a routed ensemble.

### Review checklist

- Data quality: schema validation, freshness, ownership, retention.
- Training: reproducibility, evaluation gates, bias and slice analysis.
- Serving: latency budget, batching, fallbacks, capacity.
- Monitoring: drift, outcome metrics, alerts, retraining triggers.
- Safety: access control, PII handling, audit trails.
- Cost: storage, compute, inference, and human review.

## Presenting the design

Walk through one request end to end, including a failure at each stage. Quantify the latency and cost budget. State the assumptions that would change the design. A good design is not maximally sophisticated; it is the simplest system that meets the requirements with visible risk controls.

The ability to explain these tradeoffs clearly is often more valuable than knowing another model architecture. It is the core skill that distinguishes an ML engineer who ships from one who only experiments.`,
          objectives: [
            "Clarify functional, scale, freshness, and cost requirements before proposing components.",
            "Design offline training and online serving paths with shared feature definitions.",
            "Identify failure modes, monitoring needs, and feedback loops for an ML system.",
            "Present architecture tradeoffs and assumptions clearly in a design review.",
          ],
          estimatedMinutes: 180,
          exercise:
            "Design a real-time recommendation system for an existing product. State assumptions, draw the offline and online paths, estimate request and storage volumes, and identify the three most likely failure modes with mitigations.",
          project:
            "Write a complete ML system design document for a scenario such as fraud detection, demand forecasting, or content ranking. Include data flow, training and serving architecture, evaluation plan, monitoring, cost estimate, and a failure-mode table.",
          resourceSlugs: [
            "system-design-primer",
            "chip-huyen-ai-engineering",
            "full-stack-deep-learning",
            "aie-book",
          ],
        },
      ],
    },
  ],
};
