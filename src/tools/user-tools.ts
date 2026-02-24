import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { lrClient } from '../loginradius/client.js';

/**
 * Register User management tools on the MCP server.
 * 
 * @param auth - The authenticated user context (scopes, userId, orgId)
 */
export function registerUserTools(server: McpServer, auth?: any): void {

    // Helper to verify scopes
    const checkScope = (required: string) => {
        if (auth && auth.scopes && !auth.scopes.includes(required)) {
            throw new Error(`Insufficient permissions. Required scope: ${required}`);
        }
    };

    // ─── Create User ─────────────────────────────────────────────

    server.tool(
        'create_user',
        'Create a new user account in the LoginRadius Cloud Directory. Bypasses email verification.',
        {
            email: z.string().describe('User email address'),
            password: z.string().describe('User password (min 6 characters)'),
            firstName: z.string().optional().describe('User first name'),
            lastName: z.string().optional().describe('User last name'),
        } as any,
        async ({ email, password, firstName, lastName }: any) => {
            try {
                checkScope('mcp:write');
                const result = await lrClient.createUser({
                    Email: [{ Type: 'Primary', Value: email }],
                    Password: password,
                    FirstName: firstName,
                    LastName: lastName,
                });

                return {
                    content: [{
                        type: 'text' as const,
                        text: `✅ User created successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to create user: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Get User by Email ───────────────────────────────────────

    server.tool(
        'get_user_by_email',
        'Look up a user by their email address.',
        {
            email: z.string().email().describe('Email address to search for'),
        } as any,
        async ({ email }: any) => {
            try {
                checkScope('mcp:read');
                const result = await lrClient.getUserByEmail(email);
                return {
                    content: [{
                        type: 'text' as const,
                        text: `👤 User found:\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to find user: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Get User by UID ─────────────────────────────────────────

    server.tool(
        'get_user',
        'Get a user profile by their UID (unique identifier).',
        {
            uid: z.string().min(1).describe('User UID'),
        } as any,
        async ({ uid }: any) => {
            try {
                checkScope('mcp:read');
                const result = await lrClient.getUserByUid(uid);
                return {
                    content: [{
                        type: 'text' as const,
                        text: `👤 User profile:\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to get user: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Delete User ─────────────────────────────────────────────

    server.tool(
        'delete_user',
        'Delete a user account by their UID. ⚠️ This is irreversible!',
        {
            uid: z.string().min(1).describe('User UID to delete'),
        } as any,
        async ({ uid }: any) => {
            try {
                checkScope('mcp:write');
                const result = await lrClient.deleteUser(uid);
                return {
                    content: [{
                        type: 'text' as const,
                        text: `🗑️ User deleted successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to delete user: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );
}
