import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
/**
 * Register User management tools on the MCP server.
 *
 * @param auth - The authenticated user context (scopes, userId, orgId)
 */
export declare function registerUserTools(server: McpServer, auth?: any): void;
