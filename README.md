# LoginRadius MCP Server with Scalekit Authentication

This project is a Model Context Protocol (MCP) server that exposes LoginRadius management tools (Organizations, Users, Roles) to AI agents (like the Gemini CLI). It is secured using OAuth 2.1 via Scalekit, meaning clients must authenticate before they can execute any commands.

## Overview

The server acts as a bridge between an AI agent and your LoginRadius API. It uses Scalekit's **Client ID Metadata Document (CIMD)** flow to dynamically authenticate the client (e.g., Gemini CLI) without hardcoding client credentials in the agent's configuration.

### Features
* **Stateless Express.js Server** handling MCP traffic via Streamable HTTP Transport.
* **OAuth 2.1 Security** via Scalekit JWT validation.
* **14 Exposed Tools** for managing:
  * Organizations (Create, List, Get, Update, Delete)
  * Users (Create, Get by Email/UID, Delete)
  * Roles (Create, List, Assign to User, Assign in Org, Get User Roles)

---

## Prerequisites

* **Node.js** (v18 or higher recommended)
* **npm** or **yarn**
* A **LoginRadius** account with API credentials.
* A **Scalekit** account with an environment URL and Resource ID configured.
* **Gemini CLI** (for testing as a client).

---

## Installation

1. Clone the repository and navigate into the project directory:
   ```bash
   cd loginradius/mcp_auth
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

---

## Configuration

### 1. Environment Variables (`.env`)

Create a `.env` file in the root directory (or update the existing one) with the following required variables:

```env
# Server Port
PORT=3002

# Scalekit Authentication Settings
SK_ENV_URL=your_scalekit_environment_url
SK_CLIENT_ID=your_scalekit_client_id
SK_CLIENT_SECRET=your_scalekit_client_secret
SK_EXPECTED_AUDIENCE=http://localhost:3002/

# Scalekit Metadata (Found in Scalekit Dashboard -> MCP Servers -> Metadata JSON)
# This is served publicly so the Gemini CLI can discover the auth flow.
# Example:
PROTECTED_RESOURCE_METADATA='{"authorization_servers":["https://your-domain.scalekit.dev/resources/res_123"],"bearer_methods_supported":["header"],"resource":"http://localhost:3002/","resource_documentation":"http://localhost:3002/docs","scopes_supported":["mcp:read","mcp:write"]}'

# LoginRadius API Settings
LR_API_KEY=your_loginradius_api_key
LR_API_SECRET=your_loginradius_api_secret
LR_API_BASE=https://api.loginradius.com
```

### 2. Gemini CLI Configuration (`~/.gemini/settings.json`)

To tell the Gemini CLI about this local server and instruct it to use Scalekit's dynamic registration, update your `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "loginradius": {
      "url": "http://localhost:3002/",
      "oauth": {
        "enabled": true,
        "registrationUrl": "https://your-domain.scalekit.dev/api/v1/resources/res_123/clients:register"
      }
    }
  }
}
```
*Note: Replace `registrationUrl` with the specific registration endpoint provided by your Scalekit authorization server metadata.*

---

## Running the Server

To build the TypeScript files and start the server, run:

```bash
npm run build && npm run start
```

Alternatively, if you are developing and want hot-reloading (assuming you have `npm run dev` configured with `nodemon`/`ts-node`):
```bash
npm run dev
```

You should see an output similar to:
```
🔧 Registered MCP tools: org (5) + user (4) + role (5) = 14 tools
══════════════════════════════════════════════════════════
  🔐 LoginRadius Admin MCP Server
══════════════════════════════════════════════════════════
  📡 Server:    http://localhost:3002/
  🏥 Health:    http://localhost:3002/health
  🔍 Discovery: http://localhost:3002/.well-known/oauth-protected-resource
  🔒 Auth:      Scalekit OAuth 2.1
  🔧 Tools:     14 (orgs: 5, users: 4, roles: 5)
  📦 LR API:    https://api.loginradius.com
══════════════════════════════════════════════════════════
```

---

## Authenticating the Client (Gemini CLI)

Once the server is running, the Gemini CLI must authenticate against it before it can use any tools.

Run the auth command:
```bash
npx @google/gemini-cli mcp auth loginradius
```
*(You may need to use `GEMINI_CLI_DEBUG=true npx gemini /mcp auth loginradius` depending on your specific local setup).*

**What happens next:**
1. The CLI discovers the auth requirements.
2. The CLI opens your web browser.
3. You log in via your Scalekit screen.
4. The browser redirects back to the CLI, exchanging the code for an Access Token.
5. The Access Token is securely stored in your local machine's Keychain/Credential vault.

---

## Using the Tools

After successful authentication, you can interact with the Gemini CLI and ask it to perform tasks using the tools exposed by the server.

Examples of things you can ask the agent:
* *"List all organizations in my LoginRadius app."*
* *"Create a new user with the email test@example.com."*
* *"Get the user profile for UID 12345."*
* *"Create a role named 'Admin' with 'manage_users' permissions."*

---

## Project Structure

* `src/server.ts` - Express application setup, routing, and MCP Server instantiation.
* `src/auth/middleware.ts` - Handles JWT validation and `401 WWW-Authenticate` header formatting for discovery.
* `src/discovery/protected-resource.ts` - Exposes the `/.well-known/oauth-protected-resource` JSON required by Scalekit CIMD.
* `src/loginradius/client.ts` - Abstraction layer for interacting directly with the LoginRadius API.
* `src/tools/*.ts` - Registration files defining the inputs, descriptions, and logic for the 14 MCP tools.
* `src/config/index.ts` - Environment variable validation and loading.

---

## Troubleshooting

* **`client metadata discovery url is invalid`**
   Ensure that there is NO hardcoded `clientId` in your `~/.gemini/settings.json` under the `oauth` block. Scalekit requires dynamic registration (CIMD) for ephemeral clients like CLIs.
* **`dynamic registration not supported`**
   If the CLI fails to discover the registration URL automatically, explicitly provide it in your `settings.json` using the `registrationUrl` field inside the `oauth` block.
* **`Missing Bearer token`**
   Ensure you have successfully run the `/mcp auth` command before trying to execute tools.
