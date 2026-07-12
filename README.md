# ⚡ Repo Reviewer

An AI-powered automated code review system that analyzes repositories (local directories or remote GitHub URLs), runs custom project structure analysis, retrieves source code via LangChain tool-calling agents, and outputs structured, high-fidelity security, quality, and performance reviews with severities and actionable recommendations.

Developed with a **FastAPI** backend leveraging **LangChain** and **Gemini 3.1 Flash Lite**, and a modern, high-fidelity **Next.js** frontend with a developer-centric terminal-style UX.

---

## 🚀 Features

- **Double-Agent Analysis Pipeline**:
  1. **Structure Analyzer**: Detects primary programming languages, frameworks, package managers, and application entry points.
  2. **File Selection Agent**: Leverages LLM reasoning to scan the file tree and identify critical files to inspect.
  3. **Deep Analysis Agent**: Fetches contents of files in bulk and performs deep review of security, logic, and performance.
  4. **Structuring Agent**: Forces structured schema representation of reviews using Pydantic.
- **GitHub & Local Support**: Input public GitHub repository URLs to trigger automatic, shallow depth cloning and inspection.
- **Interactive Developer Console**: High-fidelity terminal emulator UI showing real-time agent analysis step progressions.
- **Dynamic Review Dashboard**:
  - Score card (Out of 10).
  - Categorized issues (Critical, High, Medium, Low) with clear indicators.
  - Interactive file diff/code-blocks mapping issue locations.
  - Actionable fixing instructions.
  - Search and filter by severity.

---

## 🛠️ Tech Stack

### Backend (`/server`)
- **FastAPI**: Asynchronous high-performance web API framework.
- **LangChain & LangChain Google GenAI**: Agent framework orchestration and Gemini integration.
- **LangSmith**: LLM application tracing, monitoring, and debugging.
- **Pydantic v2**: Strict validation and structured JSON outputs via schema mapping.
- **Subprocess Git Client**: Shallow-depth repository cloning for memory-efficient remote reviews.

### Frontend (`/client`)
- **Next.js (App Router)**: React application framework with server-side rendering (SSR) compatibility.
- **TypeScript**: Typed safety across component interfaces.
- **Tailwind CSS & CSS Variables**: Sleek custom mesh gradient background and dark mode theme.
- **Lucide Icons**: Modern SVG vector icon pack.

---

## 📂 Project Structure

```text
├── client/                      # Next.js App
│   ├── app/
│   │   ├── components/          # Review components (ReviewGithubRepo.tsx)
│   │   ├── page.tsx             # Main view layout
│   │   └── globals.css          # Theme tokens, custom animations & styles
│   └── package.json
└── server/                      # FastAPI Python Application
    ├── main.py                  # API endpoints and CORS configuration
    ├── app/
    │   ├── agent.py             # LangChain agents (Gemini LLM model configuration)
    │   ├── reviewer.py          # Orchestration pipeline (cloning, analyzer, agents)
    │   ├── schemas.py           # Pydantic schema validation structures
    │   ├── tools.py             # Agent tools (file listing, bulk-read)
    │   ├── prompts.py           # System role directives
    │   ├── detectors/           # Framework, language, and entry-point detectors
    │   └── analyzers/           # ProjectAnalyzer entry point
    └── requirments.txt          # Python dependencies
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git CLI
- A Gemini API Key from Google AI Studio

---

### Backend Setup

1. Navigate to the server folder:
   ```bash
   cd server
   ```

2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install the dependencies:
   ```bash
   pip install -r requirments.txt
   ```

4. Create a `.env` file inside `/server`:
   ```env
   GOOGLE_API_KEY="your-gemini-api-key"
   CLIENT_URL="http://localhost:3000"

   # LangSmith Tracing (Optional)
   LANGCHAIN_TRACING_V2="true"
   LANGCHAIN_API_KEY="your-langsmith-api-key"
   LANGCHAIN_PROJECT="repo-reviewer"
   ```

5. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend will be running at `http://localhost:8000`.

---

### Frontend Setup

1. Navigate to the client folder:
   ```bash
   cd ../client
   ```

2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file inside `/client`:
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:8000"
   ```

4. Run the Next.js dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## 🔗 Architecture Workflow

```mermaid
graph TD
    User([User]) -->|Input Repo URL / Path| Frontend[Next.js Client]
    Frontend -->|POST /review| API[FastAPI Server]
    API --> Reviewer[Reviewer Orchestrator]
    Reviewer -->|Clone Repo if URL| Git[GitHubService]
    Reviewer -->|Extract Language, Entry Points, Framework| Analyzer[ProjectAnalyzer]
    Reviewer -->|Metadata| Agent1[List Files Agent]
    Agent1 -->|list_files tool| Files[(Filesystem)]
    Agent1 -->|Critical File List| Agent2[Read Files Agent]
    Agent2 -->|read_multiple_files tool| Files
    Agent2 -->|Raw Review Output| Agent3[Structured Sub Agent]
    Agent3 -->|CodeReview Schema| API
    API -->|JSON CodeReview Response| Frontend
    Frontend -->|Render Dashboard| User
```

---
