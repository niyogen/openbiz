# Product Requirements Document (PRD)
**Project:** OpenClaw Wrapper Platform (MVP)
**Document Version:** 1.5

## 1. Executive Summary
The platform is a SaaS tool that allows entrepreneurs to create and deploy their own custom, AI-agent-driven services without writing code. The platform acts as a "factory," providing a Wizard to configure an intelligent agent (powered by the OpenClaw orchestration engine) and instantly provisioning a functional web application prototype connected to that agent.

## 2. Target Audience
Non-technical founders, consultants, and business managers (e.g., a founder launching an automated auditing tool, or an expert creating a specialized automated data analyst) who want to productize an AI workflow.

---

## 3. Non-Negotiable Features (MVP Scope)
These are the core requirements that must be present in the First Working Prototype.

### 3.1 The Builder UI Wizard
A step-by-step form for the creator to configure their business.
- **Business Details:** Name, description, and target use case.
- **Agent Persona Builder:** A text input translating to the system prompt.
- **Knowledge Base Ingestion:** Ability to upload text rules or documents (RAG).
- **Template Selection:** Pick from at least one generic "Master Template" layout.

### 3.2 Tenant Isolation Backend
- **Data Boundary:** Strong isolation between different generated businesses.
- **Bring Your Own Key (BYOK):** Users must provide their own OpenAI/Anthropic API Key to fund the LLM usage.

### 3.3 The ReAct Loop & Sandboxed Execution (Powered by OpenClaw)
This is the core differentiator justifying the robust backend. The generated agents do not just answer questions linearly. The platform leverages OpenClaw's native ReAct (Reasoning and Acting) loop:
- **Autonomous Coding & Execution:** The generated agent can proactively write scripts, execute terminal commands, parse complex data, and call external APIs.
- **The Self-Evaluation Loop:** OpenClaw executes the generated code within a secure sandbox, reads the terminal output (stdout/stderr), and passes the results back to the LLM. If an error occurs, the LLM analyzes the failure, issues a fix, and tries again iteratively until the task succeeds.

### 3.4 Plugin-Driven Core Architecture (The Modular Engine)
The platform's backend must utilize a strict "Plugin/Middleware" pattern. The generation engine must be modular enough that future advanced services can simply be "plugged in" around the OpenClaw execution loop without a refactor.

### 3.5 Media & Document Storage
- Robust blob storage solution for handling the Creator's Knowledge Base uploads AND the End-User's interaction uploads.

### 3.6 The Master Template (Output)
A functional React/Next.js web application that gets automatically deployed. It includes:
- **End-User View:** Interface where the client interacts with the agent.
- **Manager Dashboard:** Back-office view for the platform user.

### 3.7 Orchestration & Provisioning
- **Live Preview:** iframe staging.
- **One-Click Publish:** Deployment to a live environment (e.g., `yourplatform.com/app/[business-name]`).

---

## 4. Pre-Launch & Premium Features (Post-MVP Upsells)
- **Synthetic Agent Self-Testing Plugins:** An adversarial testing plugin that loops and prompt-tunes the newly generated agent before deployment.
- **Platform Authentication (Pre-Launch):** Integration with **Agent Hub OAuth**.
- **Custom Domains & White Labeling**
- **End-User Authentication**
- **Automated Escalation Plugins:** Sending SMS, WhatsApp, or Emails based on agent triggers.
- **Integrated Payments (Stripe Connect)**
