# 🔐 LoginRadius Admin MCP Server — Implementation Plan

> **Decisions Made:**
> - **Server Use Case:** LoginRadius Admin MCP Server — manage orgs, users, roles via natural language
> - **Tool Backend:** [LoginRadius APIs](https://www.loginradius.com/docs/api/) (v2 Management APIs)
> - **Auth Provider:** Scalekit (OAuth 2.1 for MCP)
> - **Scopes:** Simple (`mcp:read`, `mcp:write`) — extensible later
> - **Multi-tenant:** Yes — via Scalekit organizations with `org_id` in JWT claims
> - **Deployment:** Google Cloud Run (auto-HTTPS, auto-scaling)
> - **MCP Client:** Gemini CLI (primary target)

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                     USER'S LOCAL MACHINE                             │
│                                                                      │
│   ┌──────────────┐                                                   │
│   │  Gemini CLI  │ ← MCP Client                                     │
│   └──────┬───────┘                                                   │
│          │  OAuth 2.1 (Scalekit) → Bearer Token                     │
└──────────┼───────────────────────────────────────────────────────────┘
           │ HTTPS
           ▼
┌──────────────────────────────────────────────────────────────────────┐
│              LOGINRADIUS ADMIN MCP SERVER  (Cloud Run)                │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  Express.js + TypeScript + MCP SDK                             │  │
│  │                                                                │  │
│  │  PUBLIC ENDPOINTS                                              │  │
│  │  ├── GET  /.well-known/oauth-protected-resource                │  │
│  │  └── GET  /health                                              │  │
│  │                                                                │  │
│  │  AUTH MIDDLEWARE (Scalekit JWT validation)                      │  │
│  │                                                                │  │
│  │  MCP TOOLS (POST /) ─── calls LoginRadius APIs ──────────┐    │  │
│  │  ├── create_organization         [mcp:write]              │    │  │
│  │  ├── list_organizations          [mcp:read]               │    │  │
│  │  ├── get_organization            [mcp:read]               │    │  │
│  │  ├── create_user                 [mcp:write]              │    │  │
│  │  ├── get_user_by_email           [mcp:read]               │    │  │
│  │  ├── list_users                  [mcp:read]               │    │  │
│  │  ├── delete_user                 [mcp:write]              │    │  │
│  │  ├── create_role                 [mcp:write]              │    │  │
│  │  ├── list_roles                  [mcp:read]               │    │  │
│  │  ├── assign_role_to_user         [mcp:write]              │    │  │
│  │  └── assign_role_in_org          [mcp:write]              ▼    │  │
│  │                                                                │  │
│  │                         LoginRadius REST API v2                │  │
│  │                         (API Key + API Secret)                 │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Auth: Scalekit ←── JWKS token validation                           │
└──────────────────────────────────────────────────────────────────────┘
```

## MCP Tools → LoginRadius API Mapping

| Tool | Scope | LR API Endpoint | Method |
|------|-------|----------------|--------|
| `create_organization` | `mcp:write` | `/v2/manage/organizations` | POST |
| `list_organizations` | `mcp:read` | `/v2/manage/organizations` | GET |
| `get_organization` | `mcp:read` | `/v2/manage/organizations/:orgId` | GET |
| `create_user` | `mcp:write` | `/identity/v2/manage/account` | POST |
| `get_user_by_email` | `mcp:read` | `/identity/v2/manage/account?email=` | GET |
| `list_users` | `mcp:read` | `/identity/v2/manage/account` | GET |
| `delete_user` | `mcp:write` | `/identity/v2/manage/account/:uid` | DELETE |
| `create_role` | `mcp:write` | `/identity/v2/manage/role` | POST |
| `list_roles` | `mcp:read` | `/identity/v2/manage/role` | GET |
| `assign_role_to_user` | `mcp:write` | `/identity/v2/manage/account/:uid/role` | PUT |
| `assign_role_in_org` | `mcp:write` | `/v2/manage/account/:uid/orgcontext/:orgId/roles` | PUT |

## Folder Structure

```
mcp_auth/
├── src/
│   ├── server.ts                         # Entry point
│   ├── auth/
│   │   ├── middleware.ts                 # Scalekit JWT validation
│   │   └── types.ts                      # Auth types
│   ├── discovery/
│   │   └── protected-resource.ts         # /.well-known endpoint
│   ├── loginradius/
│   │   └── client.ts                     # LoginRadius API client (fetch-based)
│   ├── tools/
│   │   ├── org-tools.ts                  # create/list/get organization
│   │   ├── user-tools.ts                 # create/get/list/delete user
│   │   └── role-tools.ts                 # create/list/assign roles
│   └── config/
│       └── index.ts                      # Env config
├── .env.example
├── .gitignore
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

## Environment Variables

```env
PORT=3002

# Scalekit (OAuth 2.1 Authorization Server)
SK_ENV_URL=https://<your-env>.scalekit.com
SK_CLIENT_ID=<scalekit-client-id>
SK_CLIENT_SECRET=<scalekit-client-secret>
EXPECTED_AUDIENCE=http://localhost:3002/
PROTECTED_RESOURCE_METADATA='<json-from-scalekit-dashboard>'

# LoginRadius (Tool Backend APIs)
LR_API_KEY=<your-loginradius-api-key>
LR_API_SECRET=<your-loginradius-api-secret>
LR_API_BASE=https://api.loginradius.com
```
