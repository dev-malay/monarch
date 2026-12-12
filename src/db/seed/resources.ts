export type SeedGithub = {
  owner: string;
  repo: string;
  whyUseful: string;
  language?: string;
  topics?: string[];
};

export type SeedResource = {
  slug: string;
  title: string;
  description: string;
  url: string;
  source: string;
  type:
    | "documentation"
    | "article"
    | "research_paper"
    | "github"
    | "youtube"
    | "course"
    | "tutorial"
    | "tool"
    | "open_source";
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  language?: "en" | "hi";
  featured?: boolean;
  creator?: string;
  duration?: string;
  tags?: string[];
  github?: SeedGithub;
};

export const seedResources: SeedResource[] = [
  // AI Fundamentals
  {
    slug: "ai-for-everyone",
    title: "AI for Everyone",
    description:
      "Andrew Ng's non-technical introduction to what AI can and cannot do, how projects are scoped, and how organizations adopt it.",
    url: "https://www.coursera.org/learn/ai-for-everyone",
    source: "DeepLearning.AI",
    type: "course",
    category: "ai-fundamentals",
    difficulty: "beginner",
    featured: true,
    creator: "Andrew Ng",
    tags: ["ai", "strategy", "fundamentals", "course"],
  },
  {
    slug: "elements-of-ai",
    title: "Elements of AI",
    description:
      "A free university-backed course that explains the core ideas of artificial intelligence without requiring programming.",
    url: "https://www.elementsofai.com/",
    source: "University of Helsinki",
    type: "course",
    category: "ai-fundamentals",
    difficulty: "beginner",
    tags: ["ai", "fundamentals", "ethics"],
  },
  {
    slug: "artificial-intelligence-modern-approach",
    title: "Artificial Intelligence: A Modern Approach",
    description:
      "The companion site for the standard AI textbook, with chapter material on search, knowledge, reasoning, and learning.",
    url: "https://aima.cs.berkeley.edu/",
    source: "UC Berkeley",
    type: "documentation",
    category: "ai-fundamentals",
    difficulty: "intermediate",
    tags: ["ai", "search", "reasoning", "textbook"],
  },
  {
    slug: "mit-6s191",
    title: "MIT 6.S191: Introduction to Deep Learning",
    description:
      "MIT's open lecture series covering neural network foundations, computer vision, NLP, and generative models.",
    url: "https://introtodeeplearning.com/",
    source: "MIT",
    type: "course",
    category: "ai-fundamentals",
    difficulty: "beginner",
    featured: true,
    tags: ["deep-learning", "course", "neural-networks"],
  },
  {
    slug: "3b1b-neural-networks",
    title: "3Blue1Brown: Neural Networks",
    description:
      "Visual explanations of neurons, gradient descent, and backpropagation that build intuition before the math.",
    url: "https://www.3blue1brown.com/topics/neural-networks",
    source: "3Blue1Brown",
    type: "course",
    category: "ai-fundamentals",
    difficulty: "beginner",
    featured: true,
    creator: "Grant Sanderson",
    tags: ["neural-networks", "math", "visualization", "fundamentals"],
  },
  {
    slug: "stanford-ai-index",
    title: "AI Index Report",
    description:
      "Stanford HAI's annual, data-rich survey of AI research, investment, adoption, policy, and technical progress.",
    url: "https://aiindex.stanford.edu/report/",
    source: "Stanford HAI",
    type: "article",
    category: "ai-fundamentals",
    difficulty: "beginner",
    tags: ["industry", "research", "statistics"],
  },
  {
    slug: "google-machine-learning-crash-course",
    title: "Machine Learning Crash Course",
    description:
      "Google's practical introduction to ML concepts with interactive exercises and production-oriented framing.",
    url: "https://developers.google.com/machine-learning/crash-course",
    source: "Google",
    type: "course",
    category: "ai-fundamentals",
    difficulty: "beginner",
    featured: true,
    tags: ["machine-learning", "course", "fundamentals"],
  },

  // Machine Learning
  {
    slug: "cs229-machine-learning",
    title: "Stanford CS229: Machine Learning",
    description:
      "The full Stanford machine learning course, from supervised learning and optimization to learning theory.",
    url: "https://cs229.stanford.edu/",
    source: "Stanford University",
    type: "course",
    category: "machine-learning",
    difficulty: "intermediate",
    featured: true,
    tags: ["machine-learning", "math", "stanford"],
  },
  {
    slug: "machine-learning-specialization",
    title: "Machine Learning Specialization",
    description:
      "Andrew Ng's updated three-course sequence covering supervised learning, advanced learning algorithms, and unsupervised learning.",
    url: "https://www.coursera.org/specializations/machine-learning-introduction",
    source: "DeepLearning.AI",
    type: "course",
    category: "machine-learning",
    difficulty: "beginner",
    featured: true,
    creator: "Andrew Ng",
    tags: ["machine-learning", "course", "supervised-learning"],
  },
  {
    slug: "scikit-learn-user-guide",
    title: "scikit-learn User Guide",
    description:
      "The definitive reference for classical machine learning in Python: estimators, pipelines, model selection, and preprocessing.",
    url: "https://scikit-learn.org/stable/user_guide.html",
    source: "scikit-learn",
    type: "documentation",
    category: "machine-learning",
    difficulty: "intermediate",
    featured: true,
    tags: ["python", "scikit-learn", "documentation", "modeling"],
  },
  {
    slug: "introduction-statistical-learning",
    title: "An Introduction to Statistical Learning",
    description:
      "A free, rigorous but accessible textbook covering regression, classification, resampling, trees, and unsupervised learning.",
    url: "https://www.statlearning.com/",
    source: "Springer",
    type: "documentation",
    category: "machine-learning",
    difficulty: "intermediate",
    tags: ["statistics", "textbook", "regression", "classification"],
  },
  {
    slug: "kaggle-intro-machine-learning",
    title: "Intro to Machine Learning",
    description:
      "A short, hands-on Kaggle course that gets you from data to a first validated model in a few hours.",
    url: "https://www.kaggle.com/learn/intro-to-machine-learning",
    source: "Kaggle",
    type: "course",
    category: "machine-learning",
    difficulty: "beginner",
    tags: ["kaggle", "course", "beginner", "practical"],
  },
  {
    slug: "freecodecamp-machine-learning",
    title: "Machine Learning for Everybody",
    description:
      "A long-form freeCodeCamp course covering the ML workflow with hands-on Python examples and clear explanations.",
    url: "https://www.youtube.com/watch?v=i_LwzRVP7bg",
    source: "freeCodeCamp",
    type: "youtube",
    category: "machine-learning",
    difficulty: "beginner",
    creator: "Kylie Ying",
    tags: ["machine-learning", "python", "video"],
  },
  {
    slug: "statquest-machine-learning",
    title: "StatQuest: Machine Learning",
    description:
      "A visual playlist that explains decision trees, boosting, clustering, and model evaluation one concept at a time.",
    url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
    source: "StatQuest",
    type: "youtube",
    category: "machine-learning",
    difficulty: "beginner",
    creator: "Josh Starmer",
    tags: ["statistics", "machine-learning", "video"],
  },
  {
    slug: "xgboost-documentation",
    title: "XGBoost Documentation",
    description:
      "Reference and tutorials for gradient-boosted trees, still one of the strongest baselines for tabular data.",
    url: "https://xgboost.readthedocs.io/",
    source: "XGBoost",
    type: "documentation",
    category: "machine-learning",
    difficulty: "intermediate",
    tags: ["gradient-boosting", "trees", "tabular-data"],
  },
  {
    slug: "mml-book",
    title: "Mathematics for Machine Learning",
    description:
      "A free textbook connecting linear algebra, calculus, probability, and optimization to machine learning methods.",
    url: "https://mml-book.github.io/",
    source: "Cambridge University Press",
    type: "documentation",
    category: "machine-learning",
    difficulty: "intermediate",
    tags: ["mathematics", "linear-algebra", "probability", "textbook"],
  },

  // Deep Learning
  {
    slug: "dive-into-deep-learning",
    title: "Dive into Deep Learning",
    description:
      "An interactive, open textbook with runnable notebooks spanning deep learning fundamentals through transformers.",
    url: "https://d2l.ai/",
    source: "D2L",
    type: "course",
    category: "deep-learning",
    difficulty: "intermediate",
    tags: ["deep-learning", "pytorch", "notebooks", "textbook"],
  },
  {
    slug: "fastai-practical-deep-learning",
    title: "Practical Deep Learning for Coders",
    description:
      "fast.ai's top-down course that has learners training strong models early, then unpacking how and why they work.",
    url: "https://course.fast.ai/",
    source: "fast.ai",
    type: "course",
    category: "deep-learning",
    difficulty: "beginner",
    featured: true,
    creator: "Jeremy Howard",
    tags: ["deep-learning", "course", "pytorch", "practical"],
  },
  {
    slug: "pytorch-tutorials",
    title: "PyTorch Tutorials",
    description:
      "Official tutorials for tensors, autograd, training loops, and deploying models with PyTorch.",
    url: "https://pytorch.org/tutorials/",
    source: "PyTorch",
    type: "documentation",
    category: "deep-learning",
    difficulty: "intermediate",
    featured: true,
    tags: ["pytorch", "tutorials", "deep-learning"],
  },
  {
    slug: "karpathy-zero-to-hero",
    title: "Neural Networks: Zero to Hero",
    description:
      "Andrej Karpathy builds neural networks, backpropagation, and GPT from first principles in code.",
    url: "https://karpathy.ai/zero-to-hero.html",
    source: "Andrej Karpathy",
    type: "course",
    category: "deep-learning",
    difficulty: "intermediate",
    featured: true,
    creator: "Andrej Karpathy",
    tags: ["neural-networks", "backpropagation", "gpt", "video"],
  },
  {
    slug: "cs231n",
    title: "Stanford CS231n: Deep Learning for Computer Vision",
    description:
      "The canonical computer vision course covering convolutional networks, training dynamics, and visual recognition.",
    url: "https://cs231n.stanford.edu/",
    source: "Stanford University",
    type: "course",
    category: "deep-learning",
    difficulty: "advanced",
    tags: ["computer-vision", "cnn", "deep-learning", "stanford"],
  },
  {
    slug: "deep-learning-book",
    title: "Deep Learning",
    description:
      "The Goodfellow, Bengio, and Courville textbook covering the mathematical and conceptual foundations of deep learning.",
    url: "https://www.deeplearningbook.org/",
    source: "MIT Press",
    type: "documentation",
    category: "deep-learning",
    difficulty: "advanced",
    tags: ["deep-learning", "theory", "textbook"],
  },
  {
    slug: "tensorflow-tutorials",
    title: "TensorFlow Tutorials",
    description:
      "Official end-to-end tutorials for TensorFlow and Keras, from basic classification to distributed training.",
    url: "https://www.tensorflow.org/tutorials",
    source: "Google",
    type: "documentation",
    category: "deep-learning",
    difficulty: "intermediate",
    tags: ["tensorflow", "keras", "tutorials"],
  },
  {
    slug: "karpathy-build-gpt",
    title: "Let's Build GPT From Scratch",
    description:
      "A two-hour implementation of a transformer language model in code, starting from bigram models and ending with attention.",
    url: "https://www.youtube.com/watch?v=kCc8FmEb1nY",
    source: "Andrej Karpathy",
    type: "youtube",
    category: "deep-learning",
    difficulty: "advanced",
    featured: true,
    creator: "Andrej Karpathy",
    tags: ["transformers", "gpt", "pytorch", "video"],
  },

  // LLMs
  {
    slug: "attention-is-all-you-need",
    title: "Attention Is All You Need",
    description:
      "The 2017 paper introducing the Transformer architecture that underpins modern language models.",
    url: "https://arxiv.org/abs/1706.03762",
    source: "arXiv",
    type: "research_paper",
    category: "llms",
    difficulty: "advanced",
    featured: true,
    tags: ["transformers", "attention", "research"],
  },
  {
    slug: "karpathy-intro-llms",
    title: "Intro to Large Language Models",
    description:
      "A one-hour overview of how LLMs work, how they are trained, and where their capabilities and limits come from.",
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
    source: "Andrej Karpathy",
    type: "youtube",
    category: "llms",
    difficulty: "beginner",
    featured: true,
    creator: "Andrej Karpathy",
    tags: ["llms", "overview", "video"],
  },
  {
    slug: "karpathy-deep-dive-llms",
    title: "Deep Dive into LLMs like ChatGPT",
    description:
      "A long-form technical walkthrough of pretraining, post-training, reinforcement learning, and inference for modern chat models.",
    url: "https://www.youtube.com/watch?v=7xTGNNLPyMI",
    source: "Andrej Karpathy",
    type: "youtube",
    category: "llms",
    difficulty: "intermediate",
    featured: true,
    creator: "Andrej Karpathy",
    tags: ["llms", "training", "post-training", "video"],
  },
  {
    slug: "hugging-face-llm-course",
    title: "Hugging Face LLM Course",
    description:
      "A free, practical course on transformers, fine-tuning, datasets, and sharing models with the Hugging Face ecosystem.",
    url: "https://huggingface.co/learn/llm-course",
    source: "Hugging Face",
    type: "course",
    category: "llms",
    difficulty: "intermediate",
    featured: true,
    tags: ["transformers", "fine-tuning", "hugging-face", "course"],
  },
  {
    slug: "illustrated-transformer",
    title: "The Illustrated Transformer",
    description:
      "Jay Alammar's visual, step-by-step explanation of self-attention and the transformer architecture.",
    url: "https://jalammar.github.io/illustrated-transformer/",
    source: "Jay Alammar",
    type: "article",
    category: "llms",
    difficulty: "beginner",
    featured: true,
    tags: ["transformers", "attention", "visualization"],
  },
  {
    slug: "cs224n-nlp",
    title: "Stanford CS224N: Natural Language Processing with Deep Learning",
    description:
      "A rigorous course on NLP with deep learning, including word vectors, recurrent models, attention, and LLMs.",
    url: "https://web.stanford.edu/class/cs224n/",
    source: "Stanford University",
    type: "course",
    category: "llms",
    difficulty: "advanced",
    tags: ["nlp", "deep-learning", "transformers", "stanford"],
  },
  {
    slug: "hugging-face-transformers-docs",
    title: "Hugging Face Transformers Documentation",
    description:
      "Documentation for loading, running, and fine-tuning thousands of pretrained transformer models.",
    url: "https://huggingface.co/docs/transformers/index",
    source: "Hugging Face",
    type: "documentation",
    category: "llms",
    difficulty: "intermediate",
    tags: ["transformers", "models", "documentation"],
  },
  {
    slug: "gpt-4-technical-report",
    title: "GPT-4 Technical Report",
    description:
      "OpenAI's report on GPT-4's capabilities, evaluation methodology, and safety work, with deliberate limits on disclosed details.",
    url: "https://arxiv.org/abs/2303.08774",
    source: "OpenAI",
    type: "research_paper",
    category: "llms",
    difficulty: "advanced",
    tags: ["gpt-4", "evaluation", "safety", "research"],
  },
  {
    slug: "llama-3-herd-of-models",
    title: "The Llama 3 Herd of Models",
    description:
      "Meta's detailed technical report on training the Llama 3 family, including data, infrastructure, and post-training.",
    url: "https://arxiv.org/abs/2407.21783",
    source: "Meta AI",
    type: "research_paper",
    category: "llms",
    difficulty: "advanced",
    tags: ["llama", "pretraining", "post-training", "research"],
  },
  {
    slug: "karpathy-tokenizer",
    title: "Let's Build the GPT Tokenizer",
    description:
      "A from-scratch implementation of byte-pair encoding and the tokenizer used by GPT models.",
    url: "https://www.youtube.com/watch?v=zduSFxRajkE",
    source: "Andrej Karpathy",
    type: "youtube",
    category: "llms",
    difficulty: "intermediate",
    creator: "Andrej Karpathy",
    tags: ["tokenization", "byte-pair-encoding", "video"],
  },
  {
    slug: "state-of-gpt",
    title: "State of GPT",
    description:
      "Karpathy's Microsoft Build talk on the full LLM training pipeline, from pretraining to RLHF and product behavior.",
    url: "https://www.youtube.com/watch?v=bZQun8Y4L2A",
    source: "Microsoft Build",
    type: "youtube",
    category: "llms",
    difficulty: "intermediate",
    creator: "Andrej Karpathy",
    tags: ["gpt", "rlhf", "training", "video"],
  },
  {
    slug: "3b1b-attention",
    title: "But What Is a GPT? Visual Intro to Transformers",
    description:
      "A visual explanation of GPT architecture, attention, and next-token prediction from 3Blue1Brown.",
    url: "https://www.youtube.com/watch?v=wjZofJX0v4M",
    source: "3Blue1Brown",
    type: "youtube",
    category: "llms",
    difficulty: "beginner",
    creator: "Grant Sanderson",
    tags: ["transformers", "attention", "visualization", "video"],
  },

  // Prompt engineering
  {
    slug: "anthropic-prompt-engineering",
    title: "Claude Prompt Engineering Overview",
    description:
      "Anthropic's guide to clear instructions, multishot examples, chain-of-thought, and system prompts for Claude.",
    url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
    source: "Anthropic",
    type: "documentation",
    category: "prompt-engineering",
    difficulty: "beginner",
    featured: true,
    tags: ["prompting", "claude", "documentation"],
  },
  {
    slug: "openai-prompt-engineering",
    title: "OpenAI Prompt Engineering Guide",
    description:
      "OpenAI's practical guidance on message roles, specificity, delimiters, and iterating on prompts with evaluations.",
    url: "https://platform.openai.com/docs/guides/prompt-engineering",
    source: "OpenAI",
    type: "documentation",
    category: "prompt-engineering",
    difficulty: "beginner",
    featured: true,
    tags: ["prompting", "openai", "documentation"],
  },
  {
    slug: "prompting-guide",
    title: "Prompt Engineering Guide",
    description:
      "A broad community reference covering prompting techniques, model settings, applications, and risks.",
    url: "https://www.promptingguide.ai/",
    source: "DAIR.AI",
    type: "documentation",
    category: "prompt-engineering",
    difficulty: "beginner",
    tags: ["prompting", "techniques", "reference"],
  },
  {
    slug: "google-prompting-strategies",
    title: "Gemini Prompting Strategies",
    description:
      "Google's current guidance for prompting Gemini models, including structured output, multimodal input, and examples.",
    url: "https://ai.google.dev/gemini-api/docs/prompting-strategies",
    source: "Google",
    type: "documentation",
    category: "prompt-engineering",
    difficulty: "beginner",
    tags: ["prompting", "gemini", "multimodal"],
  },
  {
    slug: "anthropic-prompt-library",
    title: "Claude Prompt Library",
    description:
      "A library of tested prompt patterns for analysis, coding, writing, and business tasks.",
    url: "https://docs.anthropic.com/en/prompt-library/library",
    source: "Anthropic",
    type: "documentation",
    category: "prompt-engineering",
    difficulty: "beginner",
    tags: ["prompting", "examples", "claude"],
  },
  {
    slug: "learn-prompting",
    title: "Learn Prompting",
    description:
      "A free course covering prompt engineering fundamentals, advanced techniques, and AI safety considerations.",
    url: "https://learnprompting.org/",
    source: "Learn Prompting",
    type: "course",
    category: "prompt-engineering",
    difficulty: "beginner",
    tags: ["prompting", "course", "fundamentals"],
  },
  {
    slug: "deeplearning-ai-prompt-engineering",
    title: "ChatGPT Prompt Engineering for Developers",
    description:
      "A short DeepLearning.AI course on writing effective prompts for software tasks using the OpenAI API.",
    url: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/",
    source: "DeepLearning.AI",
    type: "course",
    category: "prompt-engineering",
    difficulty: "beginner",
    creator: "Andrew Ng & Isa Fulford",
    tags: ["prompting", "openai", "course"],
  },

  // Context engineering
  {
    slug: "anthropic-context-engineering",
    title: "Effective Context Engineering for AI Agents",
    description:
      "Anthropic's guide to curating context, managing system prompts, tools, memory, and long-horizon agent behavior.",
    url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
    source: "Anthropic",
    type: "article",
    category: "context-engineering",
    difficulty: "intermediate",
    featured: true,
    tags: ["context", "agents", "prompting", "memory"],
  },
  {
    slug: "lost-in-the-middle",
    title: "Lost in the Middle: How Language Models Use Long Contexts",
    description:
      "Research showing that models retrieve information unevenly across long contexts, especially in the middle.",
    url: "https://arxiv.org/abs/2307.03172",
    source: "arXiv",
    type: "research_paper",
    category: "context-engineering",
    difficulty: "intermediate",
    tags: ["long-context", "retrieval", "research"],
  },
  {
    slug: "context-rot",
    title: "Context Rot",
    description:
      "Chroma's empirical investigation of how increasing input length degrades model performance on retrieval and reasoning.",
    url: "https://research.trychroma.com/context-rot",
    source: "Chroma Research",
    type: "research_paper",
    category: "context-engineering",
    difficulty: "intermediate",
    tags: ["context", "long-context", "evaluation", "research"],
  },
  {
    slug: "simon-context-engineering",
    title: "Context Engineering",
    description:
      "Simon Willison's concise definition of context engineering and why it better describes practical LLM development than prompting alone.",
    url: "https://simonwillison.net/2025/Jun/27/context-engineering/",
    source: "Simon Willison",
    type: "article",
    category: "context-engineering",
    difficulty: "beginner",
    tags: ["context", "prompting", "essay"],
  },
  {
    slug: "anthropic-prompt-caching",
    title: "Prompt Caching",
    description:
      "Anthropic's documentation on caching long prompts and context to reduce latency and cost across requests.",
    url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching",
    source: "Anthropic",
    type: "documentation",
    category: "context-engineering",
    difficulty: "intermediate",
    tags: ["caching", "latency", "cost", "claude"],
  },
  {
    slug: "langchain-context-engineering",
    title: "Context Engineering for Agents",
    description:
      "LangChain's breakdown of writing, selecting, compressing, and isolating context for agent systems.",
    url: "https://blog.langchain.com/context-engineering-for-agents/",
    source: "LangChain",
    type: "article",
    category: "context-engineering",
    difficulty: "intermediate",
    tags: ["context", "agents", "memory", "langchain"],
  },

  // RAG
  {
    slug: "retrieval-augmented-generation-paper",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    description:
      "The original RAG paper combining parametric generation with non-parametric retrieval over a document index.",
    url: "https://arxiv.org/abs/2005.11401",
    source: "arXiv",
    type: "research_paper",
    category: "retrieval-augmented-generation",
    difficulty: "advanced",
    featured: true,
    tags: ["rag", "retrieval", "research"],
  },
  {
    slug: "openai-retrieval",
    title: "OpenAI Retrieval Guide",
    description:
      "OpenAI's documentation for file search and retrieval in the Responses API, including chunking and vector stores.",
    url: "https://platform.openai.com/docs/guides/retrieval",
    source: "OpenAI",
    type: "documentation",
    category: "retrieval-augmented-generation",
    difficulty: "intermediate",
    tags: ["rag", "retrieval", "openai", "vector-stores"],
  },
  {
    slug: "llamaindex-rag",
    title: "LlamaIndex RAG Framework",
    description:
      "Documentation for building retrieval pipelines, from ingestion and indexing to query engines and response synthesis.",
    url: "https://docs.llamaindex.ai/en/stable/understanding/",
    source: "LlamaIndex",
    type: "documentation",
    category: "retrieval-augmented-generation",
    difficulty: "intermediate",
    tags: ["rag", "llamaindex", "indexing"],
  },
  {
    slug: "langchain-rag-tutorial",
    title: "Build a RAG Application",
    description:
      "LangChain's current tutorial for loading documents, splitting them, embedding, retrieving, and generating grounded answers.",
    url: "https://python.langchain.com/docs/tutorials/rag/",
    source: "LangChain",
    type: "tutorial",
    category: "retrieval-augmented-generation",
    difficulty: "beginner",
    featured: true,
    tags: ["rag", "langchain", "tutorial"],
  },
  {
    slug: "pinecone-rag-guide",
    title: "Retrieval-Augmented Generation",
    description:
      "Pinecone's conceptual and practical guide to RAG architectures, retrieval quality, and production considerations.",
    url: "https://www.pinecone.io/learn/retrieval-augmented-generation/",
    source: "Pinecone",
    type: "article",
    category: "retrieval-augmented-generation",
    difficulty: "beginner",
    tags: ["rag", "vector-search", "guide"],
  },
  {
    slug: "anthropic-contextual-retrieval",
    title: "Contextual Retrieval",
    description:
      "Anthropic's method for prepending chunk context before embedding and BM25 indexing to improve retrieval accuracy.",
    url: "https://www.anthropic.com/news/contextual-retrieval",
    source: "Anthropic",
    type: "article",
    category: "retrieval-augmented-generation",
    difficulty: "intermediate",
    featured: true,
    tags: ["rag", "retrieval", "embeddings", "bm25"],
  },
  {
    slug: "rag-techniques",
    title: "RAG Techniques",
    description:
      "A well-maintained collection of RAG patterns with runnable notebooks, from simple retrieval to agentic and graph RAG.",
    url: "https://github.com/NirDiamant/RAG_Techniques",
    source: "GitHub",
    type: "github",
    category: "retrieval-augmented-generation",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "NirDiamant",
      repo: "RAG_Techniques",
      language: "Jupyter Notebook",
      topics: ["rag", "llm", "retrieval", "notebooks"],
      whyUseful:
        "Thirty-plus runnable retrieval patterns with explanations, useful for comparing designs before building your own pipeline.",
    },
    tags: ["rag", "notebooks", "patterns", "github"],
  },
  {
    slug: "azure-rag-overview",
    title: "RAG in Azure AI Search",
    description:
      "Microsoft's architecture guidance for retrieval-augmented generation with hybrid search, semantic ranking, and grounded citations.",
    url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview",
    source: "Microsoft",
    type: "documentation",
    category: "retrieval-augmented-generation",
    difficulty: "intermediate",
    tags: ["rag", "search", "azure", "citations"],
  },

  // Vector databases
  {
    slug: "pgvector",
    title: "pgvector",
    description:
      "An open-source PostgreSQL extension for exact and approximate nearest-neighbor search over vector embeddings.",
    url: "https://github.com/pgvector/pgvector",
    source: "GitHub",
    type: "github",
    category: "vector-databases",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "pgvector",
      repo: "pgvector",
      language: "C",
      topics: ["postgresql", "vector-search", "embeddings", "ann"],
      whyUseful:
        "The default choice when you already run Postgres and want vector search without operating another database.",
    },
    tags: ["postgres", "vector-search", "embeddings", "github"],
  },
  {
    slug: "pinecone-docs",
    title: "Pinecone Documentation",
    description:
      "Managed vector database documentation covering indexes, namespaces, metadata filtering, and production operations.",
    url: "https://docs.pinecone.io/",
    source: "Pinecone",
    type: "documentation",
    category: "vector-databases",
    difficulty: "intermediate",
    tags: ["vector-database", "managed", "search"],
  },
  {
    slug: "qdrant-docs",
    title: "Qdrant Documentation",
    description:
      "Documentation for Qdrant's open-source vector search engine, including filtering, quantization, and distributed deployment.",
    url: "https://qdrant.tech/documentation/",
    source: "Qdrant",
    type: "documentation",
    category: "vector-databases",
    difficulty: "intermediate",
    tags: ["vector-database", "rust", "filtering", "open-source"],
  },
  {
    slug: "weaviate-docs",
    title: "Weaviate Documentation",
    description:
      "Guides for Weaviate's vector database, hybrid search, modules, and multi-tenancy.",
    url: "https://weaviate.io/developers/weaviate",
    source: "Weaviate",
    type: "documentation",
    category: "vector-databases",
    difficulty: "intermediate",
    tags: ["vector-database", "hybrid-search", "open-source"],
  },
  {
    slug: "chroma-docs",
    title: "Chroma Documentation",
    description:
      "Documentation for Chroma, an open-source embedding database designed for local development and RAG prototypes.",
    url: "https://docs.trychroma.com/",
    source: "Chroma",
    type: "documentation",
    category: "vector-databases",
    difficulty: "beginner",
    tags: ["vector-database", "embeddings", "rag", "open-source"],
  },
  {
    slug: "milvus-docs",
    title: "Milvus Documentation",
    description:
      "Documentation for Milvus, a distributed vector database built for large-scale similarity search.",
    url: "https://milvus.io/docs",
    source: "Milvus",
    type: "documentation",
    category: "vector-databases",
    difficulty: "advanced",
    tags: ["vector-database", "distributed", "scale"],
  },
  {
    slug: "hnsw-paper",
    title: "Efficient and Robust Approximate Nearest Neighbor Search Using HNSW Graphs",
    description:
      "The paper behind the hierarchical navigable small-world graph index used by many vector databases.",
    url: "https://arxiv.org/abs/1603.09320",
    source: "arXiv",
    type: "research_paper",
    category: "vector-databases",
    difficulty: "advanced",
    tags: ["ann", "hnsw", "indexing", "research"],
  },
  {
    slug: "pinecone-vector-database",
    title: "What Is a Vector Database?",
    description:
      "A clear introduction to vector embeddings, similarity metrics, indexes, and when a dedicated vector database is justified.",
    url: "https://www.pinecone.io/learn/vector-database/",
    source: "Pinecone",
    type: "article",
    category: "vector-databases",
    difficulty: "beginner",
    tags: ["vector-database", "embeddings", "fundamentals"],
  },
  {
    slug: "ann-benchmarks",
    title: "ANN Benchmarks",
    description:
      "An open benchmark suite comparing approximate nearest-neighbor libraries on recall, throughput, and build time.",
    url: "https://github.com/erikbern/ann-benchmarks",
    source: "GitHub",
    type: "github",
    category: "vector-databases",
    difficulty: "advanced",
    github: {
      owner: "erikbern",
      repo: "ann-benchmarks",
      language: "Python",
      topics: ["benchmarks", "ann", "vector-search"],
      whyUseful:
        "Independent, reproducible comparisons of ANN algorithms and libraries instead of vendor marketing claims.",
    },
    tags: ["benchmarks", "ann", "vector-search", "github"],
  },

  // AI agents
  {
    slug: "anthropic-building-effective-agents",
    title: "Building Effective Agents",
    description:
      "Anthropic's field guide to workflows versus agents, composable patterns, tool design, and when not to build an agent.",
    url: "https://www.anthropic.com/engineering/building-effective-agents",
    source: "Anthropic",
    type: "article",
    category: "ai-agents",
    difficulty: "intermediate",
    featured: true,
    tags: ["agents", "workflows", "design-patterns"],
  },
  {
    slug: "lilian-weng-agents",
    title: "LLM Powered Autonomous Agents",
    description:
      "Lilian Weng's foundational survey of planning, memory, and tool use in LLM-based agents.",
    url: "https://lilianweng.github.io/posts/2023-06-23-agent/",
    source: "Lilian Weng",
    type: "article",
    category: "ai-agents",
    difficulty: "intermediate",
    featured: true,
    tags: ["agents", "planning", "memory", "tools"],
  },
  {
    slug: "openai-practical-guide-agents",
    title: "A Practical Guide to Building Agents",
    description:
      "OpenAI's guide to agent fundamentals, orchestration patterns, guardrails, and evaluating agent workflows.",
    url: "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf",
    source: "OpenAI",
    type: "article",
    category: "ai-agents",
    difficulty: "intermediate",
    tags: ["agents", "guardrails", "orchestration"],
  },
  {
    slug: "chip-huyen-agents",
    title: "Agents",
    description:
      "Chip Huyen's essay on agent planning, tool selection, failure modes, and evaluation, with a clear separation of autonomy levels.",
    url: "https://huyenchip.com/2025/01/07/agents.html",
    source: "Chip Huyen",
    type: "article",
    category: "ai-agents",
    difficulty: "intermediate",
    featured: true,
    tags: ["agents", "evaluation", "autonomy"],
  },
  {
    slug: "react-paper",
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    description:
      "The paper introducing the reason-act-observe loop that underpins most tool-using agents.",
    url: "https://arxiv.org/abs/2210.03629",
    source: "arXiv",
    type: "research_paper",
    category: "ai-agents",
    difficulty: "advanced",
    tags: ["agents", "reasoning", "tool-use", "research"],
  },
  {
    slug: "toolformer-paper",
    title: "Toolformer: Language Models Can Teach Themselves to Use Tools",
    description:
      "A study of models learning when and how to call external APIs through self-supervised training.",
    url: "https://arxiv.org/abs/2302.04761",
    source: "arXiv",
    type: "research_paper",
    category: "ai-agents",
    difficulty: "advanced",
    tags: ["tool-use", "training", "research"],
  },
  {
    slug: "anthropic-building-agents-sdk",
    title: "Building Agents with the Claude Agent SDK",
    description:
      "Anthropic's engineering notes on the agent loop, context management, subagents, and production agent architecture.",
    url: "https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk",
    source: "Anthropic",
    type: "article",
    category: "ai-agents",
    difficulty: "advanced",
    tags: ["agents", "sdk", "context", "production"],
  },
  {
    slug: "autogen-paper",
    title: "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
    description:
      "The research system behind AutoGen's conversational multi-agent framework and its design tradeoffs.",
    url: "https://arxiv.org/abs/2308.08155",
    source: "Microsoft Research",
    type: "research_paper",
    category: "ai-agents",
    difficulty: "advanced",
    tags: ["multi-agent", "frameworks", "research"],
  },

  // Agent frameworks
  {
    slug: "langgraph",
    title: "LangGraph",
    description:
      "A low-level orchestration framework for stateful, durable agents and multi-agent workflows built as graphs.",
    url: "https://github.com/langchain-ai/langgraph",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "langchain-ai",
      repo: "langgraph",
      language: "Python",
      topics: ["agents", "orchestration", "state-machines", "llm"],
      whyUseful:
        "Explicit state and graph edges make agent loops inspectable, resumable, and easier to test than prompt-chained prototypes.",
    },
    tags: ["agents", "orchestration", "python", "github"],
  },
  {
    slug: "crewai",
    title: "CrewAI",
    description:
      "A framework for role-based multi-agent teams with task delegation and process orchestration.",
    url: "https://github.com/crewAIInc/crewAI",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "beginner",
    github: {
      owner: "crewAIInc",
      repo: "crewAI",
      language: "Python",
      topics: ["multi-agent", "agents", "framework"],
      whyUseful:
        "A fast way to prototype role-based multi-agent workflows, with clear abstractions for tasks and crews.",
    },
    tags: ["agents", "multi-agent", "python", "github"],
  },
  {
    slug: "mastra",
    title: "Mastra",
    description:
      "A TypeScript agent framework with workflows, tools, memory, evals, and local development tooling.",
    url: "https://github.com/mastra-ai/mastra",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "intermediate",
    github: {
      owner: "mastra-ai",
      repo: "mastra",
      language: "TypeScript",
      topics: ["typescript", "agents", "workflows", "evals"],
      whyUseful:
        "One of the strongest TypeScript-native options if your application already lives in the Node ecosystem.",
    },
    tags: ["agents", "typescript", "workflows", "github"],
  },
  {
    slug: "pydantic-ai",
    title: "PydanticAI",
    description:
      "A Python agent framework from the Pydantic team focused on typed outputs, validation, and model-agnostic agents.",
    url: "https://github.com/pydantic/pydantic-ai",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "pydantic",
      repo: "pydantic-ai",
      language: "Python",
      topics: ["agents", "pydantic", "types", "llm"],
      whyUseful:
        "Brings Pydantic-style validation to agent outputs and dependencies, which helps keep LLM code honest in production.",
    },
    tags: ["agents", "python", "typing", "github"],
  },
  {
    slug: "openai-agents-sdk",
    title: "OpenAI Agents SDK",
    description:
      "OpenAI's lightweight Python SDK for agents, handoffs, guardrails, and tracing.",
    url: "https://github.com/openai/openai-agents-python",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "intermediate",
    github: {
      owner: "openai",
      repo: "openai-agents-python",
      language: "Python",
      topics: ["agents", "openai", "tracing", "guardrails"],
      whyUseful:
        "A compact, opinionated runtime with built-in tracing and handoffs, useful for teams already on OpenAI models.",
    },
    tags: ["agents", "openai", "python", "github"],
  },
  {
    slug: "google-adk",
    title: "Google Agent Development Kit",
    description:
      "Google's open-source framework for building, evaluating, and deploying agents with multi-agent composition.",
    url: "https://github.com/google/adk-python",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "intermediate",
    github: {
      owner: "google",
      repo: "adk-python",
      language: "Python",
      topics: ["agents", "google", "multi-agent", "framework"],
      whyUseful:
        "A vendor-supported framework that integrates with Gemini and Google Cloud while staying model-agnostic in principle.",
    },
    tags: ["agents", "google", "python", "github"],
  },
  {
    slug: "semantic-kernel",
    title: "Microsoft Semantic Kernel",
    description:
      "Microsoft's model-agnostic SDK for integrating models, plugins, planners, and memory into applications.",
    url: "https://github.com/microsoft/semantic-kernel",
    source: "GitHub",
    type: "github",
    category: "agent-frameworks",
    difficulty: "advanced",
    github: {
      owner: "microsoft",
      repo: "semantic-kernel",
      language: "C#",
      topics: ["agents", "plugins", "orchestration", "dotnet"],
      whyUseful:
        "A mature option for .NET and enterprise environments that need model abstraction, plugins, and observability.",
    },
    tags: ["agents", "microsoft", "dotnet", "github"],
  },
  {
    slug: "llamaindex-agents",
    title: "LlamaIndex Agents",
    description:
      "Docs for building agents with tools, memory, and workflows on top of LlamaIndex's data framework.",
    url: "https://docs.llamaindex.ai/en/stable/use_cases/agents/",
    source: "LlamaIndex",
    type: "documentation",
    category: "agent-frameworks",
    difficulty: "intermediate",
    tags: ["agents", "llamaindex", "memory", "tools"],
  },

  // Agent infrastructure
  {
    slug: "e2b",
    title: "E2B",
    description:
      "Open-source secure cloud sandboxes for running AI-generated code and agent tools.",
    url: "https://github.com/e2b-dev/E2B",
    source: "GitHub",
    type: "github",
    category: "agent-infrastructure",
    difficulty: "advanced",
    github: {
      owner: "e2b-dev",
      repo: "E2B",
      language: "TypeScript",
      topics: ["sandbox", "code-execution", "agents", "infrastructure"],
      whyUseful:
        "Executing model-generated code requires isolation; E2B provides a practical sandbox runtime with SDKs.",
    },
    tags: ["sandbox", "code-execution", "agents", "github"],
  },
  {
    slug: "daytona",
    title: "Daytona",
    description:
      "A development environment manager designed for isolated, reproducible agent and developer workspaces.",
    url: "https://github.com/daytonaio/daytona",
    source: "GitHub",
    type: "github",
    category: "agent-infrastructure",
    difficulty: "advanced",
    github: {
      owner: "daytonaio",
      repo: "daytona",
      language: "TypeScript",
      topics: ["sandbox", "dev-environment", "agents"],
      whyUseful:
        "Useful when agents need persistent, isolated machines rather than short-lived code execution calls.",
    },
    tags: ["sandbox", "workspaces", "agents", "github"],
  },
  {
    slug: "modal-docs",
    title: "Modal Documentation",
    description:
      "Serverless compute documentation for GPU inference, batch jobs, and sandboxed code execution.",
    url: "https://modal.com/docs",
    source: "Modal",
    type: "documentation",
    category: "agent-infrastructure",
    difficulty: "intermediate",
    tags: ["serverless", "gpu", "inference", "sandbox"],
  },
  {
    slug: "temporal-docs",
    title: "Temporal Documentation",
    description:
      "Durable execution documentation for building reliable long-running workflows that survive failures.",
    url: "https://docs.temporal.io/",
    source: "Temporal",
    type: "documentation",
    category: "agent-infrastructure",
    difficulty: "advanced",
    tags: ["workflows", "durable-execution", "reliability"],
  },
  {
    slug: "langfuse",
    title: "Langfuse",
    description:
      "Open-source LLM observability, tracing, prompt management, and evaluation platform.",
    url: "https://github.com/langfuse/langfuse",
    source: "GitHub",
    type: "github",
    category: "agent-infrastructure",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "langfuse",
      repo: "langfuse",
      language: "TypeScript",
      topics: ["observability", "llmops", "tracing", "evaluation"],
      whyUseful:
        "Self-hostable tracing and prompt management make it a strong default for teams that need visibility into model calls.",
    },
    tags: ["observability", "tracing", "llmops", "github"],
  },
  {
    slug: "arize-phoenix",
    title: "Arize Phoenix",
    description:
      "Open-source LLM tracing, evaluation, and dataset curation built on OpenTelemetry.",
    url: "https://github.com/Arize-ai/phoenix",
    source: "GitHub",
    type: "github",
    category: "agent-infrastructure",
    difficulty: "intermediate",
    github: {
      owner: "Arize-ai",
      repo: "phoenix",
      language: "Python",
      topics: ["observability", "evaluation", "opentelemetry", "llm"],
      whyUseful:
        "A practical open-source way to inspect traces and run evals without locking into a closed platform.",
    },
    tags: ["observability", "evaluation", "opentelemetry", "github"],
  },
  {
    slug: "browserbase-docs",
    title: "Browserbase Documentation",
    description:
      "Documentation for running headless browsers in the cloud, useful for agents that need reliable web interaction.",
    url: "https://docs.browserbase.com/",
    source: "Browserbase",
    type: "documentation",
    category: "agent-infrastructure",
    difficulty: "intermediate",
    tags: ["browser", "agents", "automation", "infrastructure"],
  },
  {
    slug: "playwright-docs",
    title: "Playwright Documentation",
    description:
      "The standard browser automation toolkit, with strong selectors, tracing, and multi-browser support.",
    url: "https://playwright.dev/",
    source: "Microsoft",
    type: "documentation",
    category: "agent-infrastructure",
    difficulty: "beginner",
    tags: ["browser", "automation", "testing", "playwright"],
  },

  // Agent skills
  {
    slug: "anthropic-agent-skills",
    title: "Agent Skills",
    description:
      "Anthropic's documentation for packaging instructions, scripts, and resources into reusable skills for agents.",
    url: "https://docs.anthropic.com/en/docs/agents-and-tools/agent-skills/overview",
    source: "Anthropic",
    type: "documentation",
    category: "agent-skills",
    difficulty: "intermediate",
    featured: true,
    tags: ["agents", "skills", "tools", "claude"],
  },
  {
    slug: "claude-code-best-practices",
    title: "Claude Code Best Practices",
    description:
      "Practical guidance for using Claude Code effectively: workflows, tool use, context management, and automation.",
    url: "https://www.anthropic.com/engineering/claude-code-best-practices",
    source: "Anthropic",
    type: "article",
    category: "agent-skills",
    difficulty: "beginner",
    tags: ["coding-agents", "claude-code", "workflow"],
  },
  {
    slug: "writing-tools-for-agents",
    title: "Writing Tools for Agents",
    description:
      "Anthropic's lessons on tool interfaces, namespacing, error messages, and designing tools agents can actually use well.",
    url: "https://www.anthropic.com/engineering/writing-tools-for-agents",
    source: "Anthropic",
    type: "article",
    category: "agent-skills",
    difficulty: "intermediate",
    featured: true,
    tags: ["tools", "agents", "design"],
  },
  {
    slug: "openai-function-calling",
    title: "OpenAI Function Calling Guide",
    description:
      "Documentation for defining tools, forcing tool calls, and handling structured results in the OpenAI API.",
    url: "https://platform.openai.com/docs/guides/function-calling",
    source: "OpenAI",
    type: "documentation",
    category: "agent-skills",
    difficulty: "beginner",
    tags: ["tools", "function-calling", "openai", "structured-output"],
  },
  {
    slug: "how-to-build-an-agent",
    title: "How to Build an Agent",
    description:
      "Thorsten Ball's minimal, code-first explanation of the agent loop in roughly 400 lines of Go.",
    url: "https://ampcode.com/how-to-build-an-agent",
    source: "Amp",
    type: "article",
    category: "agent-skills",
    difficulty: "intermediate",
    tags: ["agents", "code", "tutorial"],
  },
  {
    slug: "twelve-factor-agents",
    title: "12-Factor Agents",
    description:
      "A set of principles for building reliable, maintainable LLM-powered software, modeled on the twelve-factor app.",
    url: "https://github.com/humanlayer/12-factor-agents",
    source: "GitHub",
    type: "github",
    category: "agent-skills",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "humanlayer",
      repo: "12-factor-agents",
      language: "TypeScript",
      topics: ["agents", "architecture", "principles"],
      whyUseful:
        "A useful counterweight to framework-first thinking, focused on controllable, debuggable agent software.",
    },
    tags: ["agents", "architecture", "principles", "github"],
  },

  // MCP
  {
    slug: "model-context-protocol-docs",
    title: "Model Context Protocol",
    description:
      "The official specification and guides for connecting AI applications to tools, resources, and prompts.",
    url: "https://modelcontextprotocol.io/",
    source: "MCP",
    type: "documentation",
    category: "model-context-protocol",
    difficulty: "beginner",
    featured: true,
    tags: ["mcp", "protocol", "tools", "documentation"],
  },
  {
    slug: "mcp-specification",
    title: "MCP Specification Repository",
    description:
      "The versioned protocol specification, schema, and change history for the Model Context Protocol.",
    url: "https://github.com/modelcontextprotocol/modelcontextprotocol",
    source: "GitHub",
    type: "github",
    category: "model-context-protocol",
    difficulty: "advanced",
    github: {
      owner: "modelcontextprotocol",
      repo: "modelcontextprotocol",
      language: "TypeScript",
      topics: ["mcp", "protocol", "specification"],
      whyUseful:
        "The source of truth when you need to implement or debug an MCP client or server beyond the quick-start docs.",
    },
    tags: ["mcp", "protocol", "specification", "github"],
  },
  {
    slug: "mcp-servers",
    title: "MCP Reference Servers",
    description:
      "Maintained reference implementations for filesystem, git, fetch, memory, and other MCP capabilities.",
    url: "https://github.com/modelcontextprotocol/servers",
    source: "GitHub",
    type: "github",
    category: "model-context-protocol",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "modelcontextprotocol",
      repo: "servers",
      language: "TypeScript",
      topics: ["mcp", "servers", "tools", "examples"],
      whyUseful:
        "Readable implementations that show how tools, resources, and prompts are exposed in practice.",
    },
    tags: ["mcp", "servers", "examples", "github"],
  },
  {
    slug: "anthropic-mcp-announcement",
    title: "Introducing the Model Context Protocol",
    description:
      "Anthropic's introduction to MCP, the integration problem it addresses, and the architecture of clients and servers.",
    url: "https://www.anthropic.com/news/model-context-protocol",
    source: "Anthropic",
    type: "article",
    category: "model-context-protocol",
    difficulty: "beginner",
    tags: ["mcp", "protocol", "agents"],
  },
  {
    slug: "mcp-typescript-sdk",
    title: "MCP TypeScript SDK",
    description:
      "The official TypeScript SDK for building MCP clients and servers in Node.js and edge runtimes.",
    url: "https://github.com/modelcontextprotocol/typescript-sdk",
    source: "GitHub",
    type: "github",
    category: "model-context-protocol",
    difficulty: "intermediate",
    github: {
      owner: "modelcontextprotocol",
      repo: "typescript-sdk",
      language: "TypeScript",
      topics: ["mcp", "typescript", "sdk"],
      whyUseful:
        "The fastest path to a typed MCP server or client when you work in TypeScript.",
    },
    tags: ["mcp", "typescript", "sdk", "github"],
  },
  {
    slug: "hugging-face-mcp-course",
    title: "Hugging Face MCP Course",
    description:
      "A free course covering MCP fundamentals, server and client implementation, and integration patterns.",
    url: "https://huggingface.co/learn/mcp-course/unit0/introduction",
    source: "Hugging Face",
    type: "course",
    category: "model-context-protocol",
    difficulty: "beginner",
    tags: ["mcp", "course", "agents"],
  },

  // Model evaluation
  {
    slug: "openai-evals",
    title: "OpenAI Evals",
    description:
      "OpenAI's open-source framework and registry for evaluating model behavior with reproducible datasets and graders.",
    url: "https://github.com/openai/evals",
    source: "GitHub",
    type: "github",
    category: "model-evaluation",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "openai",
      repo: "evals",
      language: "Python",
      topics: ["evaluation", "benchmarks", "openai", "testing"],
      whyUseful:
        "A concrete reference for structuring evals as datasets, graders, and repeatable runs rather than ad hoc prompts.",
    },
    tags: ["evaluation", "benchmarks", "testing", "github"],
  },
  {
    slug: "ragas",
    title: "Ragas",
    description:
      "An open-source evaluation framework for RAG pipelines with metrics for faithfulness, answer relevance, and context quality.",
    url: "https://docs.ragas.io/",
    source: "Ragas",
    type: "documentation",
    category: "model-evaluation",
    difficulty: "intermediate",
    featured: true,
    tags: ["rag", "evaluation", "metrics", "framework"],
  },
  {
    slug: "deepeval",
    title: "DeepEval",
    description:
      "An open-source LLM evaluation framework with unit-test-style assertions, metrics, and CI integration.",
    url: "https://github.com/confident-ai/deepeval",
    source: "GitHub",
    type: "github",
    category: "model-evaluation",
    difficulty: "intermediate",
    github: {
      owner: "confident-ai",
      repo: "deepeval",
      language: "Python",
      topics: ["evaluation", "testing", "llm", "ci"],
      whyUseful:
        "Makes LLM quality checks feel like software tests, which is a useful discipline for shipping changes safely.",
    },
    tags: ["evaluation", "testing", "ci", "github"],
  },
  {
    slug: "langsmith-evaluation",
    title: "LangSmith Evaluation",
    description:
      "Documentation for datasets, evaluators, experiments, and online evaluation in LangSmith.",
    url: "https://docs.smith.langchain.com/evaluation",
    source: "LangChain",
    type: "documentation",
    category: "model-evaluation",
    difficulty: "intermediate",
    tags: ["evaluation", "datasets", "experiments", "langsmith"],
  },
  {
    slug: "helm",
    title: "HELM: Holistic Evaluation of Language Models",
    description:
      "Stanford CRFM's framework for measuring language models across accuracy, robustness, fairness, bias, and efficiency.",
    url: "https://crfm.stanford.edu/helm/",
    source: "Stanford CRFM",
    type: "documentation",
    category: "model-evaluation",
    difficulty: "advanced",
    tags: ["evaluation", "benchmarks", "fairness", "robustness"],
  },
  {
    slug: "lmarena",
    title: "LMArena",
    description:
      "A public, human-preference leaderboard for comparing language models through blind pairwise evaluations.",
    url: "https://lmarena.ai/",
    source: "LMArena",
    type: "tool",
    category: "model-evaluation",
    difficulty: "beginner",
    tags: ["leaderboard", "preference", "benchmarks"],
  },
  {
    slug: "inspect-ai",
    title: "Inspect AI",
    description:
      "An open-source framework from the UK AI Security Institute for rigorous, reproducible LLM evaluations.",
    url: "https://github.com/UKGovernmentBEIS/inspect_ai",
    source: "GitHub",
    type: "github",
    category: "model-evaluation",
    difficulty: "advanced",
    github: {
      owner: "UKGovernmentBEIS",
      repo: "inspect_ai",
      language: "Python",
      topics: ["evaluation", "benchmarks", "security", "testing"],
      whyUseful:
        "Designed for evaluation rigor, with solvers, scorers, and sample-level inspection suited to safety work.",
    },
    tags: ["evaluation", "safety", "benchmarks", "github"],
  },
  {
    slug: "llm-as-judge-paper",
    title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
    description:
      "Research on using strong models as graders, including agreement with humans and known biases.",
    url: "https://arxiv.org/abs/2306.05685",
    source: "arXiv",
    type: "research_paper",
    category: "model-evaluation",
    difficulty: "advanced",
    tags: ["evaluation", "llm-as-judge", "research"],
  },

  // Fine-tuning
  {
    slug: "openai-fine-tuning",
    title: "OpenAI Fine-tuning Guide",
    description:
      "OpenAI's documentation for supervised fine-tuning, dataset formatting, and evaluating fine-tuned models.",
    url: "https://platform.openai.com/docs/guides/fine-tuning",
    source: "OpenAI",
    type: "documentation",
    category: "fine-tuning",
    difficulty: "intermediate",
    featured: true,
    tags: ["fine-tuning", "openai", "supervised-learning"],
  },
  {
    slug: "hugging-face-peft",
    title: "Hugging Face PEFT",
    description:
      "Documentation for parameter-efficient fine-tuning methods including LoRA, prefix tuning, and adapters.",
    url: "https://huggingface.co/docs/peft/index",
    source: "Hugging Face",
    type: "documentation",
    category: "fine-tuning",
    difficulty: "intermediate",
    featured: true,
    tags: ["fine-tuning", "peft", "lora", "hugging-face"],
  },
  {
    slug: "lora-paper",
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    description:
      "The paper introducing low-rank adapters, which made fine-tuning large models dramatically cheaper.",
    url: "https://arxiv.org/abs/2106.09685",
    source: "arXiv",
    type: "research_paper",
    category: "fine-tuning",
    difficulty: "advanced",
    tags: ["lora", "fine-tuning", "peft", "research"],
  },
  {
    slug: "unsloth-docs",
    title: "Unsloth Documentation",
    description:
      "Docs for memory-efficient fine-tuning and faster training of open models with LoRA and QLoRA.",
    url: "https://docs.unsloth.ai/",
    source: "Unsloth",
    type: "documentation",
    category: "fine-tuning",
    difficulty: "intermediate",
    tags: ["fine-tuning", "lora", "qlora", "gpu"],
  },
  {
    slug: "axolotl",
    title: "Axolotl",
    description:
      "A configuration-driven open-source framework for fine-tuning many LLM architectures reproducibly.",
    url: "https://github.com/axolotl-ai-cloud/axolotl",
    source: "GitHub",
    type: "github",
    category: "fine-tuning",
    difficulty: "advanced",
    github: {
      owner: "axolotl-ai-cloud",
      repo: "axolotl",
      language: "Python",
      topics: ["fine-tuning", "llm", "training", "lora"],
      whyUseful:
        "YAML-based training configs make experiments reproducible across models and hardware setups.",
    },
    tags: ["fine-tuning", "training", "reproducibility", "github"],
  },
  {
    slug: "trl-docs",
    title: "Hugging Face TRL",
    description:
      "Documentation for reinforcement learning and preference optimization methods for language models.",
    url: "https://huggingface.co/docs/trl/index",
    source: "Hugging Face",
    type: "documentation",
    category: "fine-tuning",
    difficulty: "advanced",
    tags: ["fine-tuning", "rlhf", "dpo", "training"],
  },
  {
    slug: "dpo-paper",
    title: "Direct Preference Optimization",
    description:
      "The paper introducing DPO, a simpler alternative to RLHF for aligning models with preference data.",
    url: "https://arxiv.org/abs/2305.18290",
    source: "arXiv",
    type: "research_paper",
    category: "fine-tuning",
    difficulty: "advanced",
    tags: ["dpo", "alignment", "preference-optimization", "research"],
  },

  // Inference engineering
  {
    slug: "vllm-docs",
    title: "vLLM Documentation",
    description:
      "Documentation for the high-throughput vLLM inference engine, including PagedAttention, batching, and serving.",
    url: "https://docs.vllm.ai/",
    source: "vLLM",
    type: "documentation",
    category: "inference-engineering",
    difficulty: "advanced",
    featured: true,
    tags: ["inference", "serving", "throughput", "gpu"],
  },
  {
    slug: "llama-cpp",
    title: "llama.cpp",
    description:
      "An efficient C/C++ implementation for running quantized LLMs locally on CPUs, GPUs, and Apple silicon.",
    url: "https://github.com/ggml-org/llama.cpp",
    source: "GitHub",
    type: "github",
    category: "inference-engineering",
    difficulty: "advanced",
    featured: true,
    github: {
      owner: "ggml-org",
      repo: "llama.cpp",
      language: "C++",
      topics: ["inference", "quantization", "local-llm", "gguf"],
      whyUseful:
        "The reference implementation for efficient local inference and the source of the GGUF ecosystem.",
    },
    tags: ["inference", "quantization", "local", "github"],
  },
  {
    slug: "ollama",
    title: "Ollama",
    description:
      "A developer-friendly runtime for downloading and running open models locally with a simple API.",
    url: "https://github.com/ollama/ollama",
    source: "GitHub",
    type: "github",
    category: "inference-engineering",
    difficulty: "beginner",
    github: {
      owner: "ollama",
      repo: "ollama",
      language: "Go",
      topics: ["local-llm", "inference", "developer-tools"],
      whyUseful:
        "The quickest way to get a local model running for prototypes, experiments, and offline development.",
    },
    tags: ["local", "inference", "models", "github"],
  },
  {
    slug: "tensorrt-llm",
    title: "TensorRT-LLM",
    description:
      "NVIDIA's library for optimizing and serving LLMs with fused kernels, quantization, and multi-GPU support.",
    url: "https://github.com/NVIDIA/TensorRT-LLM",
    source: "GitHub",
    type: "github",
    category: "inference-engineering",
    difficulty: "advanced",
    github: {
      owner: "NVIDIA",
      repo: "TensorRT-LLM",
      language: "Python",
      topics: ["inference", "nvidia", "optimization", "gpu"],
      whyUseful:
        "A production option when maximum NVIDIA GPU throughput matters and the operational complexity is justified.",
    },
    tags: ["inference", "nvidia", "optimization", "github"],
  },
  {
    slug: "sglang",
    title: "SGLang",
    description:
      "A fast serving framework for LLMs and multimodal models with structured generation and efficient runtime scheduling.",
    url: "https://github.com/sgl-project/sglang",
    source: "GitHub",
    type: "github",
    category: "inference-engineering",
    difficulty: "advanced",
    github: {
      owner: "sgl-project",
      repo: "sglang",
      language: "Python",
      topics: ["inference", "serving", "structured-output", "gpu"],
      whyUseful:
        "Strong structured-generation support and throughput, with an active research-driven community.",
    },
    tags: ["inference", "serving", "structured-output", "github"],
  },
  {
    slug: "paged-attention-paper",
    title: "Efficient Memory Management for Large Language Model Serving with PagedAttention",
    description:
      "The vLLM paper on paged KV-cache management, continuous batching, and serving throughput.",
    url: "https://arxiv.org/abs/2309.06180",
    source: "arXiv",
    type: "research_paper",
    category: "inference-engineering",
    difficulty: "advanced",
    tags: ["inference", "kv-cache", "serving", "research"],
  },
  {
    slug: "hf-llm-optimization",
    title: "Efficient Inference for LLMs",
    description:
      "Hugging Face's guide to inference strategies, batching, quantization, and memory tradeoffs.",
    url: "https://huggingface.co/docs/transformers/en/llm_tutorial_optimization",
    source: "Hugging Face",
    type: "documentation",
    category: "inference-engineering",
    difficulty: "intermediate",
    tags: ["inference", "optimization", "quantization"],
  },
  {
    slug: "triton-inference-server",
    title: "NVIDIA Triton Inference Server",
    description:
      "An open-source inference server supporting multiple frameworks, dynamic batching, and production deployment.",
    url: "https://github.com/triton-inference-server/server",
    source: "GitHub",
    type: "github",
    category: "inference-engineering",
    difficulty: "advanced",
    github: {
      owner: "triton-inference-server",
      repo: "server",
      language: "C++",
      topics: ["inference", "serving", "nvidia", "deployment"],
      whyUseful:
        "A mature serving layer when you need model repositories, dynamic batching, and multi-framework support.",
    },
    tags: ["inference", "serving", "deployment", "github"],
  },

  // AI security
  {
    slug: "owasp-llm-top-10",
    title: "OWASP Top 10 for LLM Applications",
    description:
      "The standard risk taxonomy for LLM applications, from prompt injection and data leakage to supply chain and excessive agency.",
    url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
    source: "OWASP",
    type: "documentation",
    category: "ai-security",
    difficulty: "intermediate",
    featured: true,
    tags: ["security", "owasp", "risk", "prompt-injection"],
  },
  {
    slug: "nist-ai-risk-management-framework",
    title: "NIST AI Risk Management Framework",
    description:
      "A voluntary framework for governing, mapping, measuring, and managing AI risks across an organization.",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    source: "NIST",
    type: "documentation",
    category: "ai-security",
    difficulty: "intermediate",
    tags: ["security", "governance", "risk", "policy"],
  },
  {
    slug: "mitre-atlas",
    title: "MITRE ATLAS",
    description:
      "An adversarial threat matrix for AI systems, with techniques mapped to real-world attack patterns.",
    url: "https://atlas.mitre.org/",
    source: "MITRE",
    type: "documentation",
    category: "ai-security",
    difficulty: "advanced",
    tags: ["security", "threat-modeling", "adversarial"],
  },
  {
    slug: "simon-prompt-injection",
    title: "Prompt Injection Attacks Against GPT-3",
    description:
      "Simon Willison's original write-up on prompt injection, still the clearest explanation of the core vulnerability.",
    url: "https://simonwillison.net/2022/Sep/12/prompt-injection/",
    source: "Simon Willison",
    type: "article",
    category: "ai-security",
    difficulty: "beginner",
    featured: true,
    tags: ["security", "prompt-injection", "llm"],
  },
  {
    slug: "lilian-adversarial-attacks",
    title: "Adversarial Attacks on LLMs",
    description:
      "Lilian Weng's survey of jailbreaks, prompt injection, data poisoning, and defenses for language models.",
    url: "https://lilianweng.github.io/posts/2023-10-25-adv-attack-llm/",
    source: "Lilian Weng",
    type: "article",
    category: "ai-security",
    difficulty: "advanced",
    tags: ["security", "adversarial", "jailbreak", "research"],
  },
  {
    slug: "anthropic-responsible-scaling",
    title: "Anthropic's Responsible Scaling Policy",
    description:
      "An example of a frontier-lab safety framework that ties capability thresholds to deployment safeguards.",
    url: "https://www.anthropic.com/news/anthropics-responsible-scaling-policy",
    source: "Anthropic",
    type: "article",
    category: "ai-security",
    difficulty: "beginner",
    tags: ["safety", "governance", "policy"],
  },
  {
    slug: "genai-owasp-prompt-injection",
    title: "LLM01: Prompt Injection",
    description:
      "OWASP's detailed entry on direct and indirect prompt injection, impact, and mitigation strategies.",
    url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/",
    source: "OWASP",
    type: "documentation",
    category: "ai-security",
    difficulty: "intermediate",
    tags: ["security", "prompt-injection", "owasp"],
  },

  // Production AI
  {
    slug: "martin-fowler-llmops",
    title: "LLMOps",
    description:
      "Martin Fowler's overview of the LLMOps discipline, including evaluation, prompt management, and operational feedback loops.",
    url: "https://martinfowler.com/articles/llmops.html",
    source: "Martin Fowler",
    type: "article",
    category: "production-ai",
    difficulty: "intermediate",
    featured: true,
    tags: ["llmops", "operations", "production"],
  },
  {
    slug: "opentelemetry-genai",
    title: "OpenTelemetry GenAI Semantic Conventions",
    description:
      "Standard attributes and spans for tracing generative AI calls, models, tokens, and tool use.",
    url: "https://opentelemetry.io/docs/specs/semconv/gen-ai/",
    source: "OpenTelemetry",
    type: "documentation",
    category: "production-ai",
    difficulty: "advanced",
    tags: ["observability", "tracing", "opentelemetry", "llmops"],
  },
  {
    slug: "google-mlops",
    title: "MLOps: Continuous Delivery and Automation Pipelines",
    description:
      "Google Cloud's architecture guide to MLOps maturity, CI/CD for models, and production monitoring.",
    url: "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning",
    source: "Google Cloud",
    type: "documentation",
    category: "production-ai",
    difficulty: "advanced",
    tags: ["mlops", "ci-cd", "monitoring", "architecture"],
  },
  {
    slug: "chip-huyen-ai-engineering",
    title: "AI Engineering: Building Applications with Foundation Models",
    description:
      "Chip Huyen's book on the emerging AI engineering stack, from evaluation and RAG to finetuning and inference optimization.",
    url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
    source: "O'Reilly",
    type: "documentation",
    category: "production-ai",
    difficulty: "intermediate",
    featured: true,
    tags: ["ai-engineering", "production", "book"],
  },
  {
    slug: "mlops-zoomcamp",
    title: "MLOps Zoomcamp",
    description:
      "A free, project-based course covering experiment tracking, orchestration, deployment, and monitoring for ML systems.",
    url: "https://github.com/DataTalksClub/mlops-zoomcamp",
    source: "GitHub",
    type: "github",
    category: "production-ai",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "DataTalksClub",
      repo: "mlops-zoomcamp",
      language: "Jupyter Notebook",
      topics: ["mlops", "course", "deployment", "monitoring"],
      whyUseful:
        "A complete, cohort-tested curriculum with practical modules instead of isolated tutorials.",
    },
    tags: ["mlops", "course", "deployment", "github"],
  },
  {
    slug: "llm-zoomcamp",
    title: "LLM Zoomcamp",
    description:
      "A free course on building and evaluating LLM applications, RAG pipelines, and agents in production.",
    url: "https://github.com/DataTalksClub/llm-zoomcamp",
    source: "GitHub",
    type: "github",
    category: "production-ai",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "DataTalksClub",
      repo: "llm-zoomcamp",
      language: "Jupyter Notebook",
      topics: ["llm", "rag", "course", "evaluation"],
      whyUseful:
        "Project-driven lessons with an explicit focus on evaluation and monitoring, not just demos.",
    },
    tags: ["llm", "rag", "course", "github"],
  },
  {
    slug: "full-stack-deep-learning",
    title: "Full Stack Deep Learning",
    description:
      "A course on the engineering and product practices required to take ML from notebook to production.",
    url: "https://fullstackdeeplearning.com/course/",
    source: "Full Stack Deep Learning",
    type: "course",
    category: "production-ai",
    difficulty: "intermediate",
    tags: ["production", "mlops", "course"],
  },
  {
    slug: "langfuse-docs",
    title: "Langfuse Documentation",
    description:
      "Docs for tracing, prompt versioning, datasets, and evaluation with Langfuse.",
    url: "https://langfuse.com/docs",
    source: "Langfuse",
    type: "documentation",
    category: "production-ai",
    difficulty: "intermediate",
    tags: ["observability", "tracing", "prompt-management"],
  },

  // AI system design
  {
    slug: "openai-cookbook",
    title: "OpenAI Cookbook",
    description:
      "Runnable examples and guides for building with OpenAI models, from structured output to agents and retrieval.",
    url: "https://cookbook.openai.com/",
    source: "OpenAI",
    type: "documentation",
    category: "ai-system-design",
    difficulty: "intermediate",
    featured: true,
    tags: ["examples", "openai", "recipes", "architecture"],
  },
  {
    slug: "anthropic-cookbook",
    title: "Anthropic Cookbook",
    description:
      "A collection of notebooks and recipes for tool use, retrieval, evaluation, and multimodal applications.",
    url: "https://github.com/anthropics/anthropic-cookbook",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "intermediate",
    featured: true,
    github: {
      owner: "anthropics",
      repo: "anthropic-cookbook",
      language: "Jupyter Notebook",
      topics: ["anthropic", "cookbook", "tool-use", "rag"],
      whyUseful:
        "Practical, current examples maintained by the model provider, useful for validating integration patterns.",
    },
    tags: ["examples", "anthropic", "recipes", "github"],
  },
  {
    slug: "generative-ai-for-beginners",
    title: "Generative AI for Beginners",
    description:
      "Microsoft's free, structured course on building generative AI applications, with lessons and code samples.",
    url: "https://github.com/microsoft/generative-ai-for-beginners",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "beginner",
    featured: true,
    github: {
      owner: "microsoft",
      repo: "generative-ai-for-beginners",
      language: "Jupyter Notebook",
      topics: ["generative-ai", "course", "beginners", "llm"],
      whyUseful:
        "A broad, well-organized starting point with lesson plans and runnable examples.",
    },
    tags: ["course", "beginner", "microsoft", "github"],
  },
  {
    slug: "aie-book",
    title: "AI Engineering Book Resources",
    description:
      "The companion repository for Chip Huyen's AI Engineering book, with chapter summaries and curated references.",
    url: "https://github.com/chiphuyen/aie-book",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "intermediate",
    github: {
      owner: "chiphuyen",
      repo: "aie-book",
      language: "Jupyter Notebook",
      topics: ["ai-engineering", "book", "resources"],
      whyUseful:
        "A high-signal reading list organized around the real problems of building foundation-model applications.",
    },
    tags: ["ai-engineering", "book", "resources", "github"],
  },
  {
    slug: "awesome-llm-apps",
    title: "Awesome LLM Apps",
    description:
      "A large collection of runnable LLM application examples, from RAG and agents to multimodal tools.",
    url: "https://github.com/Shubhamsaboo/awesome-llm-apps",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "intermediate",
    github: {
      owner: "Shubhamsaboo",
      repo: "awesome-llm-apps",
      language: "Python",
      topics: ["llm", "apps", "examples", "agents"],
      whyUseful:
        "Useful for seeing how complete applications are assembled, though examples still need production hardening.",
    },
    tags: ["examples", "applications", "llm", "github"],
  },
  {
    slug: "google-generative-ai-repo",
    title: "Google Cloud Generative AI",
    description:
      "Google's samples and notebooks for Gemini, Vertex AI, RAG, and agent development.",
    url: "https://github.com/GoogleCloudPlatform/generative-ai",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "intermediate",
    github: {
      owner: "GoogleCloudPlatform",
      repo: "generative-ai",
      language: "Jupyter Notebook",
      topics: ["gemini", "vertex-ai", "rag", "agents"],
      whyUseful:
        "Provider-maintained examples for the Google Cloud stack, including retrieval and evaluation workflows.",
    },
    tags: ["google", "examples", "gemini", "github"],
  },
  {
    slug: "hf-agents-course",
    title: "Hugging Face Agents Course",
    description:
      "A free course on agent fundamentals, frameworks, tool use, and final projects using open models.",
    url: "https://huggingface.co/learn/agents-course",
    source: "Hugging Face",
    type: "course",
    category: "ai-system-design",
    difficulty: "beginner",
    tags: ["agents", "course", "hugging-face"],
  },
  {
    slug: "deeplearning-ai-short-courses",
    title: "DeepLearning.AI Short Courses",
    description:
      "A catalog of short, focused courses on LLMs, RAG, agents, evaluation, and AI application development.",
    url: "https://www.deeplearning.ai/short-courses/",
    source: "DeepLearning.AI",
    type: "course",
    category: "ai-system-design",
    difficulty: "beginner",
    tags: ["course", "llm", "agents", "rag"],
  },
  {
    slug: "system-design-primer",
    title: "The System Design Primer",
    description:
      "A broad system design reference that helps AI engineers reason about scaling, storage, and distributed tradeoffs.",
    url: "https://github.com/donnemartin/system-design-primer",
    source: "GitHub",
    type: "github",
    category: "ai-system-design",
    difficulty: "intermediate",
    github: {
      owner: "donnemartin",
      repo: "system-design-primer",
      language: "Python",
      topics: ["system-design", "architecture", "distributed-systems"],
      whyUseful:
        "AI systems still live inside distributed systems; this is a solid reference for the surrounding architecture.",
    },
    tags: ["system-design", "architecture", "github"],
  },
];
