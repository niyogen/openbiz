# Database & State Design (Stage 2)
**Project:** OpenClaw Wrapper Platform (MVP)
**Database:** PostgreSQL (via Prisma ORM)

## 1. Core Entities and Relationships

```mermaid
erDiagram
    PlatformUser ||--o{ TenantBusiness : creates
    TenantBusiness ||--o{ AgentProfile : configures
    TenantBusiness ||--o{ KnowledgeDocument : uploads
    TenantBusiness ||--o{ PluginConfig : enables
    TenantBusiness ||--o{ EndUserSession : hosts

    PlatformUser {
        string id PK
        string email
        string oauth_id
        timestamp created_at
    }

    TenantBusiness {
        string id PK
        string builder_id FK "PlatformUser.id"
        string business_name
        string domain_slug "e.g., hotel-qa-app"
        string llm_api_key "encrypted"
        timestamp created_at
    }

    AgentProfile {
        string id PK
        string tenant_id FK "TenantBusiness.id"
        string name "e.g., InspectorBot"
        text system_prompt "The ReAct instructions"
        string openclaw_id "Ref to OpenClaw subsystem"
    }

    KnowledgeDocument {
        string id PK
        string tenant_id FK "TenantBusiness.id"
        string filename
        string s3_uri
        string vector_index_id
        timestamp uploaded_at
    }

    PluginConfig {
        string id PK
        string tenant_id FK "TenantBusiness.id"
        string plugin_name "e.g., sms-alerts"
        jsonb config_values
        boolean is_active
    }

    EndUserSession {
        string id PK
        string tenant_id FK "TenantBusiness.id"
        string session_token
        string status "e.g., active, failed"
        text last_terminal_log
        timestamp created_at
    }
```

## 2. Multi-Tenancy Enforcement
- Every table (except `PlatformUser`) MUST contain a strictly indexed `tenant_id` foreign key.
- All Orchestrator backend routes or database service functions must actively check `where: { tenant_id: req.tenant_id }` to prevent highly fatal cross-contamination between generic SaaS clients.

## 3. Storage State (S3 / Blob)
- Uploaded Knowledge Base files: `s3://[bucket-name]/tenants/[tenant_id]/knowledge/`
- End-User interaction media uploads (for ReAct evaluation): `s3://[bucket-name]/tenants/[tenant_id]/sessions/[session_id]/`

## 4. OpenClaw State Dependencies
- OpenClaw maintains its own internal memory and ReAct loop state sandboxed locally. 
- We map our `AgentProfile.openclaw_id` to retrieve state from OpenClaw's execution logs via its API rather than duplicating execution text purely in Postgres.
