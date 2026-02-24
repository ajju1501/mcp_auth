import { Request, Response } from 'express';
import { config } from '../config/index.js';

/**
 * GET /.well-known/oauth-protected-resource
 * 
 * Serves OAuth Protected Resource Metadata (RFC 9728).
 * This allows MCP clients (Gemini CLI) to discover the
 * authorization server (Scalekit) and initiate the OAuth flow.
 */
export function protectedResourceHandler(_req: Request, res: Response): void {
    res.json({
        "authorization_servers": [
            "https://ajayradius.scalekit.dev/resources/res_113806798036664848"
        ],
        "bearer_methods_supported": [
            "header"
        ],
        "resource": "http://localhost:3002/",
        "resource_documentation": "http://localhost:3002/docs",
        "scopes_supported": [
            "mcp:read",
            "mcp:write"
        ]
    });
}
