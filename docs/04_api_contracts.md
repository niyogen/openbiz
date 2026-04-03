# Interface & API Contract Design (Stage 3)
**Project:** OpenClaw Wrapper Platform (MVP)

## 1. Overview
This document defines the exact JSON payloads that are passed between the Builder UI Wizard, the Orchestrator Backend, and the Master Template. These contracts act as the strict interface for all frontend and backend routing development in Stage 4 & 5.

## 2. Builder UI -> Orchestrator (Generation Flow)

### 2.1 POST `/api/v1/tenants/provision`
Triggered when the user clicks "Publish Agent to Live URL" on the final step of the Builder Wizard.

**Request Payload (`AgentManifest`):**
```typescript
interface AgentManifestPayload {
  businessDetails: {
    businessName: string;
    domainSlug: string;
    targetIndustry: string;
  };
  agentPersona: {
    agentName: string;
    systemPrompt: string; // The core rules for the OpenClaw ReAct loop
  };
  knowledgeBase: {
    s3Uris: string[]; // Array of pre-uploaded file URIs (PDF/DOCX)
  };
  plugins: {
    webSearchEnabled: boolean;
    smsAlertsEnabled: boolean; // Premium
    endUserAuthRequired: boolean; // Premium
  };
  billing: {
    llmApiKey: string; // User's BYOK OpenAI/Anthropic API Key
  };
}
```

**Success Response (201 Created):**
```typescript
interface ProvisionResponse {
  tenantId: string;
  previewUrl: string; // e.g., https://yourplatform.com/app/preview/[tenantId]
  liveUrl: string; // e.g., https://yourplatform.com/app/[domainSlug]
}
```

---

## 3. End-User -> Master Template -> Orchestrator (Inference Flow)

### 3.1 POST `/api/v1/engine/execute`
Triggered when a final customer interacts with the deployed agent (e.g., uploads a room photo or sends a chat message).

**Request Payload:**
```typescript
interface InferenceRequest {
  tenantId: string; // Used to isolate the DB and fetch the correct OpenClaw schema
  sessionId: string; // Tracks the state of the ReAct loop discussion
  input: {
    type: "text" | "image" | "document";
    content: string; // Clean text string or secure S3 Media URI
  };
}
```

**Success Response (200 OK):**
```typescript
interface InferenceResponse {
  status: "success" | "failed" | "processing";
  agentReply: string; // The final output from OpenClaw after completing the ReAct coding/execution loop
  actionFlags?: string[]; // e.g., ["ESCALATE_TO_HUMAN", "SEND_SMS"]
}
```

## 4. Platform User Authorization (Pre-Launch API)

### 4.1 Agent Hub OAuth Mapping
Data structure expected back from Agent Hub upon successful Builder logic.
```typescript
interface OAuthIdentity {
  accountId: string;
  email: string;
  jwtToken: string;
}
```
