import { Request, Response } from 'express';
/**
 * GET /.well-known/oauth-protected-resource
 *
 * Serves OAuth Protected Resource Metadata (RFC 9728).
 * This allows MCP clients (Gemini CLI) to discover the
 * authorization server (Scalekit) and initiate the OAuth flow.
 */
export declare function protectedResourceHandler(_req: Request, res: Response): void;
