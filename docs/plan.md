prompt-compiler/
│
├── frontend/                  # React application
│   ├── public/
│   └── src/
│       ├── components/        # Reusable UI components
│       │   ├── PromptInput.jsx
│       │   ├── LLMSelector.jsx
│       │   ├── StructuredPromptView.jsx
│       │   ├── OutputViewer.jsx
│       │   └── FeedbackButtons.jsx
│       │
│       ├── pages/             # Page-level components
│       │   ├── Home.jsx
│       │   └── Playground.jsx
│       │
│       ├── context/           # Global state (Context API)
│       │   └── PromptContext.jsx
│       │
│       ├── services/          # API calls
│       │   └── promptApi.js
│       │
│       ├── utils/             # Helpers
│       │   └── formatUtils.js
│       │
│       ├── App.jsx
│       └── main.jsx
│
├── backend/                   # FastAPI backend
│   ├── app/
│   │   ├── main.py            # FastAPI entry point
│   │   │
│   │   ├── api/               # API routes
│   │   │   └── prompt.py      # /analyze /structure /execute
│   │   │
│   │   ├── core/              # Core configuration
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   │
│   │   ├── services/          # Business logic (IMPORTANT)
│   │   │   ├── intent_analyzer.py
│   │   │   ├── prompt_structurer.py
│   │   │   ├── prompt_compiler.py
│   │   │   └── execution_engine.py
│   │   │
│   │   ├── llm_adapters/      # LLM abstraction layer
│   │   │   ├── base.py        # Adapter interface
│   │   │   └── gpt_adapter.py # First LLM implementation
│   │   │
│   │   ├── models/            # MongoDB models / schemas
│   │   │   ├── prompt.py
│   │   │   ├── execution.py
│   │   │   └── feedback.py
│   │   │
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   │   └── prompt_schema.py
│   │   │
│   │   ├── utils/             # Utilities
│   │   │   └── logger.py
│   │   │
│   │   └── constants/         # Prompt templates & enums
│   │       └── prompt_templates.py
│   │
│   └── requirements.txt
│
├── .env                       # Environment variables
├── .gitignore
├── README.md                  # Very important (architecture explanation)
└── docker-compose.yml         # (Optional later)

SYSTEM COMPONENTS (WHAT EACH PART DOES)
🟦 A. Frontend (React)

Responsibilities

Take raw natural language input

Let user select LLM (GPT / later Claude)

Show structured prompt

Let user edit & approve

Display final output

Key UI Screens

Prompt input box

LLM selector dropdown

Structured prompt preview

Output viewer

📌 Frontend is NOT doing AI — only interaction.

🟩 B. Backend (FastAPI) — THE BRAIN

FastAPI coordinates everything.

It does not “think” directly — it orchestrates thinking.

🟨 C. Prompt Intelligence Engine (CORE LOGIC)

This is the heart of your project.

It does 3 things:

Understand intent & emotion

Convert raw text → structured schema

Compile schema → LLM-specific prompt

This is where your uniqueness lives.

🟥 D. LLM Adapter Layer (EXTENSIBILITY)

You do NOT call the LLM directly everywhere.

You use an adapter pattern:

LLMAdapter (interface)
   ├── GPTAdapter (phase 1)
   ├── ClaudeAdapter (phase 2)


This proves clean system design.

🟪 E. Database (MongoDB)

You store:

User prompts

Structured prompts

Selected LLM

Output

Feedback (optional)

This is lightweight, not big-data.