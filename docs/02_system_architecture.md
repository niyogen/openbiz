# System Architecture Document
**Project:** OpenClaw Wrapper Platform (MVP)

## 1. High-Level System Architecture

This diagram illustrates how the components interact, explicitly showing the OpenClaw Sandboxed Execution Environment.

```mermaid
graph TD
    %% Entities
    BuilderUser[Platform User/Entrepreneur]
    EndUser[End-Client / Field Worker]
    
    %% Platform Components
    subgraph Platform Frontend
        BuilderUI[Builder Interface Next.js]
    end
    
    subgraph Platform Backend
        Orch[Orchestrator Node.js API]
        PluginEngine[[Plugin Middleware Pipeline]]
        DB[(Tenant PostgreSQL DB)]
        S3[(AWS S3 / Blob Storage)]
    end
    
    subgraph Generated Output
        Template[Master Template Next.js]
    end
    
    %% External Services
    subgraph OpenClaw Subsystem
        OpenClaw[OpenClaw Agent Orchestrator]
        Sandbox[(Secure Code Sandbox/REPL)]
        LLM[LLM API e.g. OpenAI]
    end
    AgentHub[Agent Hub OAuth]

    %% Relationships
    BuilderUser -->|Logs in via| AgentHub
    BuilderUser -->|Configures Config & Plugins| BuilderUI
    BuilderUI -->|Submits Manifest| Orch
    Orch <--> PluginEngine
    Orch -->|Provisions Tenant| DB
    Orch -->|Saves Files| S3
    
    Template -->|Fetches Branding| Orch
    
    EndUser -->|Submits Task| Template
    Template -->|Proxies Action| Orch
    Orch <--> PluginEngine
    Orch <-->|Triggers Inference| OpenClaw
    OpenClaw <-->|Reasoning| LLM
    OpenClaw <-->|Acts & Observes Logs| Sandbox
```

## 2. System Components Detail

### 2.1 The Builder Interface (Frontend)
- **Tech Stack:** Next.js (React), Tailwind CSS.
- **Output:** Generates a structured JSON configuration (The `AgentManifest`).

### 2.2 The Orchestrator (Backend) & Plugin Engine
- **Tech Stack:** Node.js.
- **The Plugin Engine Architecture:** Utilizes a middleware pipeline strategy around the Agent lifecycle.
- **Database Architecture:** PostgreSQL with Prisma/Drizzle ORM.
- **Blob File Storage:** AWS S3 or Cloudflare R2.

### 2.3 The Master Template (End-User App)
- **Tech Stack:** Next.js.
- **Architecture:** Parameterized application dynamically configured by the `AgentManifest`.

### 2.4 The OpenClaw Subsystem & Dynamic Fleet Manager
- **Purpose:** Acts as the massively scalable execution engine matrix for deployed agents.
- **Fleet Orchestration:** To prevent data collision and memory exhaustion, the Node.js Orchestrator utilizes the Docker Engine API to physically spin up distinct, isolated Python Sandbox Containers (`docker run`) upon every new Business creation request.
- **Dynamic Reverse Proxying:** An Edge router inherently reads the `openClawInstanceId` from incoming chat sockets, queries PostgreSQL for the internal IP assignment, and securely pipes the TCP connection straight to the isolated instance without exposing the broader Docker network.
- **Scale-to-Zero Economics:** Active monitoring immediately halts containers (`docker stop`) that have been idle for >15 minutes, ensuring infrastructure compute costs approach $0 while supporting infinite scalability.

---

## 3. Workflow Sequences

### 3.1 Autonomous Execution Loop (The ReAct Loop)
How the OpenClaw Engine solves complex problems autonomously for the end-user.

```mermaid
sequenceDiagram
    participant API as Orchestrator API
    participant OC as OpenClaw Core
    participant LLM as LLM Engine (e.g. GPT-4)
    participant Term as Execution Sandbox

    API->>OC: Provide Task (e.g. "Analyze this uploaded CSV")
    loop Autonomous Execution Loop
        OC->>LLM: Pass context and request instructions
        LLM-->>OC: Instruction: "Write a python script to parse the CSV"
        OC->>Term: Executes: `python parse.py`
        Term-->>OC: Result: "Error: pandas module not found"
        OC->>LLM: Feeds terminal stdout/stderr back as Observation
        LLM-->>OC: Instruction: "pip install pandas... then re-run"
        OC->>Term: Executes Fix
    end
    OC-->>API: Task Succeeded. Returns Final Output/Chart.
```

### 3.2 End-User Interaction Sequence
How a final customer triggers the above loop.

```mermaid
sequenceDiagram
    actor EU as End-User
    participant App as Master Template (/app/123)
    participant API as Orchestrator API
    participant OC as OpenClaw Core

    EU->>App: Submits Data (e.g., Complex document/data)
    App->>API: POST /api/engine/execute (Tenant ID, Data)
    API->>OC: Request Inference 
    Note over API, OC: (The Autonomous Execution Loop runs here)
    OC-->>API: Returns completed output
    API-->>App: Return Result
    App-->>EU: Displays Output to User
```

## 4. Security & Compliance
- **Sandbox Security:** The Code Execution sandbox MUST be heavily restricted (e.g., no raw disk access outside of `tmp`, restricted networking) to prevent malicious prompted scripts from attacking the host.
