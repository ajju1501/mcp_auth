import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { lrClient } from '../loginradius/client.js';

/**
 * Register Role management tools on the MCP server.
 * 
 * @param auth - The authenticated user context (scopes, userId, orgId)
 */
export function registerRoleTools(server: McpServer, auth?: any): void {

    // Helper to verify scopes
    const checkScope = (required: string) => {
        if (auth && auth.scopes && !auth.scopes.includes(required)) {
            throw new Error(`Insufficient permissions. Required scope: ${required}`);
        }
    };

    // ─── Create Role ─────────────────────────────────────────────

    server.tool(
        'create_role',
        'Create a new role with optional permissions in LoginRadius.',
        {
            name: z.string().describe('Role name (e.g., "admin", "editor", "viewer")'),
            permissions: z.record(z.boolean()).optional().describe(
                'Permissions map (e.g., { "manage_users": true, "view_reports": true })',
            ),
        } as any,
        async ({ name, permissions }: any) => {
            try {
                checkScope('mcp:write');
                const result = await lrClient.createRole({
                    Roles: [{
                        Name: name,
                        Permissions: permissions,
                    }],
                });

                return {
                    content: [{
                        type: 'text' as const,
                        text: `✅ Role "${name}" created successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to create role: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── List Roles ──────────────────────────────────────────────

    server.tool(
        'list_roles',
        'List all roles defined in your LoginRadius app.',
        {} as any,
        async () => {
            try {
                checkScope('mcp:read');
                const result = await lrClient.listRoles();
                return {
                    content: [{
                        type: 'text' as const,
                        text: `📋 Roles:\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to list roles: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Assign Roles to User ────────────────────────────────────

    server.tool(
        'assign_role_to_user',
        'Assign one or more roles to a user by their UID.',
        {
            uid: z.string().describe('User UID'),
            roles: z.array(z.string()).describe('Role names to assign (e.g., ["admin", "editor"])'),
        } as any,
        async ({ uid, roles }: any) => {
            try {
                checkScope('mcp:write');
                const result = await lrClient.assignRolesToUser(uid, { Roles: roles });
                return {
                    content: [{
                        type: 'text' as const,
                        text: `✅ Roles ${JSON.stringify(roles)} assigned to user ${uid}!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to assign roles: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Assign Roles in Organization ────────────────────────────

    server.tool(
        'assign_role_in_org',
        'Assign roles to a user within a specific organization context.',
        {
            uid: z.string().describe('User UID'),
            orgId: z.string().describe('Organization ID'),
            roles: z.array(z.string()).describe('Role names to assign'),
        } as any,
        async ({ uid, orgId, roles }: any) => {
            try {
                checkScope('mcp:write');
                const result = await lrClient.assignRolesInOrg(uid, orgId, { Roles: roles });
                return {
                    content: [{
                        type: 'text' as const,
                        text: `✅ Roles ${JSON.stringify(roles)} assigned to user ${uid} in org ${orgId}!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to assign roles in org: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );

    // ─── Get User Roles ──────────────────────────────────────────

    server.tool(
        'get_user_roles',
        'Get all roles assigned to a user by their UID.',
        {
            uid: z.string().describe('User UID'),
        } as any,
        async ({ uid }: any) => {
            try {
                checkScope('mcp:read');
                const result = await lrClient.getUserRoles(uid);
                return {
                    content: [{
                        type: 'text' as const,
                        text: `👤 Roles for user ${uid}:\n\n${JSON.stringify(result, null, 2)}`,
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text' as const,
                        text: `❌ Failed to get user roles: ${error.message}`,
                    }],
                    isError: true,
                };
            }
        },
    );
}
