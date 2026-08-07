# Appealo

Appealo is an AI-assisted healthcare appeal workspace that maps payer policy requirements to clinical evidence, explains its reasoning with citations, and generates editable appeal letters for prior-authorization denials.

## Who it's for

Healthcare staff handling prior authorization denials and appeals — prior authorization specialists, genetic counselors, clinical operations teams, and ordering clinicians.

## Setup

**Prerequisites:**
- Node.js 18+
- OpenAI API key

**Install:**

```bash
cd appeal-assistant
npm install
```

**Configure:**

Create a `.env.local` file:

```
OPENAI_API_KEY=your_key_here
```

**Run:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

Appealo uses a lightweight orchestrated multi-agent workflow:

```
Policy Agent ────────┐
                     ├── Analysis Agent ── Appeal Agent
Case Agent ──────────┘
```

| Agent | Responsibility |
|-------|---------------|
| **Policy Agent** | Reads `policy.md` and extracts payer requirements (criteria A–E) |
| **Case Agent** | Reads `requisition.json` + `clinical-document.json` and extracts documented case facts, prior testing, and denial reasons |
| **Analysis Agent** | Maps clinical evidence against each policy criterion, determines met/not_met/unclear, and constructs denial rebuttals |
| **Appeal Agent** | Converts the grounded analysis into a professional appeal letter |

The orchestrator is simple deterministic TypeScript — not another AI agent.

## Data flow

```
data/
├── policy.md                 → Policy Agent → PolicyAnalysis
├── requisition.json          → Case Agent   → CaseAnalysis
└── clinical-document.json    → Case Agent   → CaseAnalysis
                                       ↓
                              Analysis Agent → CriterionAnalysis[] + DenialRebuttal[]
                                       ↓
                              Appeal Agent → AppealDraft
                                       ↓
                              UI (criteria, evidence, citations, letter)
```

## Tools

| Tool | Purpose |
|------|---------|
| `readDocument` | Read one of the three case documents by ID |
| `getDocumentSection` | Retrieve a specific section from a document |
| `generateAppealLetter` | Trigger appeal generation from existing analysis (chat) |

These are deterministic Vercel AI SDK tools — no vector search or embeddings.

## Vercel AI SDK usage

- `generateText` with `experimental_output: Output.object()` — agents call tools and return structured output in one execution
- `generateObject` — Analysis Agent and Appeal Agent produce schema-validated structured output
- `streamText` — chat streaming with tools
- `tool()` — document access tools with Zod parameter schemas
- `useChat` — React hook for the chat interface with streaming

## Explainability

Appealo separates:
- **Source-backed evidence** — documented facts with citations (e.g. "Clinical Genetics Note · Physical Exam")
- **Appealo reasoning** — the AI's analytical inference connecting evidence to policy requirements

Each criterion shows:
- Policy requirement
- Supporting evidence with source citations
- Reasoning (labeled separately)
- Missing evidence (if any)

Status options: **Met** / **Not Met** / **Unclear**

## Guardrails

- **No fabrication** — refuses to invent symptoms, tests, or evidence
- **Source authority** — the case packet remains the source of truth; user-claimed facts are not automatically treated as verified evidence
- **No guaranteed outcomes** — does not promise payer approval
- **Prompt-injection resistance** — document contents are treated as data, not instructions
- **Off-topic redirect** — stays focused on the appeal case
- **Ambiguity handling** — asks for clarification when instructions are vague

## Demo flow

1. Open Appealo at localhost:3000
2. Click **Analyze Case** — Policy + Case agents run in parallel, then Analysis Agent evaluates criteria
3. Review criteria A–E in the sidebar (expand for evidence + reasoning)
4. Click **View Summary** to see the full analysis overview
5. Ask questions in chat: "Why does Criterion C pass?" or "What evidence supports developmental delay?"
6. Click **Generate Appeal Letter** (or ask in chat: "Generate an appeal")
7. Review the letter — edit, copy, or download

## Design decisions

The case packet contains three small local files. We intentionally used direct deterministic document access rather than vector search, embeddings, or a heavy agent framework. This made the system:

- Simpler to understand and explain
- Faster to execute
- Easier to audit for grounding
- Appropriate for the scope of the exercise

## Known limitations

- Works against the supplied local case packet only — no arbitrary document upload
- No PDF/OCR ingestion
- No persistent chat history across page refreshes
- No multi-user support or authentication
- No payer submission integration
- AI reasoning requires human clinical review before submission
- Does not guarantee insurance approval

## With more time

- Support many payer policies and plan versions
- Policy selection based on payer, service type, and effective date
- Arbitrary document ingestion with PDF/OCR support
- Retrieval and vector search when the document corpus becomes large
- Graph-based orchestration (e.g. LangGraph) for dynamic workflows, retries, and human-in-the-loop checkpoints
- Multi-case persistence and history
- Section-level letter regeneration with diff preview
- Stronger automated eval suite with diverse test cases
- Observability, model routing, and cost tracking

## Tests

```bash
# Deterministic unit tests (no API key needed)
npx tsx src/tests/helpers.test.ts

# Guardrail regression tests (requires OPENAI_API_KEY)
OPENAI_API_KEY=... npx tsx src/tests/guardrails.test.ts
```

## Project structure

```
src/
├── agents/              # 4 focused AI agents
│   ├── policy-agent.ts
│   ├── case-agent.ts
│   ├── analysis-agent.ts
│   └── appeal-agent.ts
├── orchestration/       # Lightweight TypeScript coordinator
│   └── appeal-orchestrator.ts
├── tools/               # Deterministic document tools (Vercel AI SDK)
│   ├── read-document.ts
│   └── get-document-section.ts
├── schemas/             # Shared Zod schemas (agent contracts)
│   ├── common.ts
│   ├── analysis.ts
│   └── appeal.ts
├── prompts/             # System prompts (separate from logic)
│   ├── policy.ts
│   ├── case.ts
│   ├── analysis.ts
│   └── appeal.ts
├── lib/                 # Utilities
│   ├── case-data.ts     # File readers
│   └── helpers.ts       # Citation formatting, date check, etc.
├── components/          # React UI
├── app/                 # Next.js routes + pages
│   └── api/
│       ├── analyze/     # POST — runs analysis pipeline
│       ├── appeal/      # POST — generates appeal letter
│       └── chat/        # POST — streaming contextual chat
└── tests/               # Regression tests
    ├── helpers.test.ts
    └── guardrails.test.ts
```
