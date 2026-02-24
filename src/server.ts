import 'dotenv/config';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

import { config, validateConfig } from './config/index.js';
import { authMiddleware } from './auth/middleware.js';
import { protectedResourceHandler } from './discovery/protected-resource.js';
import { registerOrgTools } from './tools/org-tools.js';
import { registerUserTools } from './tools/user-tools.js';
import { registerRoleTools } from './tools/role-tools.js';

// ─── Validate config on startup ─────────────────────────────────
validateConfig();

/**
 * Create a fresh MCP server instance with all tools registered.
 * Each stateless request gets its own instance to avoid
 * "already connected" errors.
 */
function createMcpServer(auth?: any): McpServer {
    const server = new McpServer({
        name: 'LoginRadius Admin MCP',
        version: '1.0.0',
    });

    registerOrgTools(server, auth);
    registerUserTools(server, auth);
    registerRoleTools(server, auth);

    return server;
}

console.log('🔧 Registered MCP tools: org (5) + user (4) + role (5) = 14 tools');

// ─── Initialize Express App ────────────────────────────────────
const app = express();

// CORS — allow MCP clients from any origin
app.use(cors({ origin: true, credentials: false }));

// Parse JSON request bodies (MCP uses JSON-RPC)
app.use(express.json());

// ─── Public Endpoints (no auth required) ────────────────────────

// OAuth Protected Resource Metadata (RFC 9728)
app.get('/.well-known/oauth-protected-resource', protectedResourceHandler);

// Health check for Cloud Run / load balancers
app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'healthy',
        server: 'LoginRadius Admin MCP',
        version: '1.0.0',
        tools: 14,
        authEnabled: !!config.scalekit.envUrl,
    });
});

// ─── Auth Middleware (all routes below this require auth) ───────
app.use(authMiddleware);

// ─── MCP Protocol Handler ──────────────────────────────────────

// Handle MCP requests via Streamable HTTP Transport (stateless mode)
app.post('/', async (req: Request, res: Response) => {
    try {
        // Create a fresh MCP server + transport per request (stateless)
        // Pass the auth context so tools can check scopes
        const mcpServer = createMcpServer((req as any).auth);
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined, // Stateless — JWT provides identity
        });

        // Connect and handle the request
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res, req.body);

        // Clean up after response is sent
        res.on('finish', () => {
            transport.close?.();
            mcpServer.close?.();
        });
    } catch (error) {
        console.error('MCP transport error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'MCP transport error' });
        }
    }
});

// Handle GET and DELETE for MCP (not supported in stateless mode)
app.get('/', async (_req: Request, res: Response) => {
    res.status(405).json({ error: 'Method not allowed. Use POST for MCP requests.' });
});

app.delete('/', async (_req: Request, res: Response) => {
    res.status(405).json({ error: 'Method not allowed.' });
});

// ─── Start Server ──────────────────────────────────────────────
app.listen(config.port, () => {
    console.log('');
    console.log('══════════════════════════════════════════════════════════');
    console.log('  🔐 LoginRadius Admin MCP Server');
    console.log('══════════════════════════════════════════════════════════');
    console.log(`  📡 Server:    http://localhost:${config.port}/`);
    console.log(`  🏥 Health:    http://localhost:${config.port}/health`);
    console.log(`  🔍 Discovery: http://localhost:${config.port}/.well-known/oauth-protected-resource`);
    console.log(`  🔒 Auth:      ${config.scalekit.envUrl ? 'Scalekit OAuth 2.1' : 'DISABLED (dev mode)'}`);
    console.log(`  🔧 Tools:     14 (orgs: 5, users: 4, roles: 5)`);
    console.log(`  📦 LR API:    ${config.loginRadius.apiBase}`);
    console.log('══════════════════════════════════════════════════════════');
    console.log('');
});
