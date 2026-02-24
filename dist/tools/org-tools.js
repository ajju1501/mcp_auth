import { z } from 'zod';
import { lrClient } from '../loginradius/client.js';
/**
 * Register Organization management tools on the MCP server.
 *
 * @param auth - The authenticated user context (scopes, userId, orgId)
 */
export function registerOrgTools(server, auth) {
    // Helper to verify scopes
    const checkScope = (required) => {
        if (auth && auth.scopes && !auth.scopes.includes(required)) {
            throw new Error(`Insufficient permissions. Required scope: ${required}`);
        }
    };
    // ─── Create Organization ─────────────────────────────────────
    server.tool('create_organization', 'Create a new organization in LoginRadius. Provide a name and optional domain list.', {
        name: z.string().describe('Organization name (e.g., "Acme Corp")'),
        domains: z.array(z.string()).optional().describe('Email domains for the org (e.g., ["acme.com"])'),
    }, async ({ name, domains }) => {
        try {
            checkScope('mcp:write');
            const result = await lrClient.createOrganization({
                Name: name,
                Domains: domains,
            });
            return {
                content: [{
                        type: 'text',
                        text: `✅ Organization "${name}" created successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: `❌ Error: ${error.message}`,
                    }],
                isError: true,
            };
        }
    });
    // ─── List Organizations ──────────────────────────────────────
    server.tool('list_organizations', 'List all organizations in your LoginRadius app.', {}, async () => {
        try {
            checkScope('mcp:read');
            const result = await lrClient.listOrganizations();
            return {
                content: [{
                        type: 'text',
                        text: `📋 Organizations List:\n\n${JSON.stringify(result, null, 2)}`,
                    }],
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: `❌ Error: ${error.message}`,
                    }],
                isError: true,
            };
        }
    });
    // ─── Get Organization ────────────────────────────────────────
    server.tool('get_organization', 'Get details of a specific organization by its ID.', {
        orgId: z.string().min(1).describe('Organization ID'),
    }, async ({ orgId }) => {
        try {
            checkScope('mcp:read');
            const result = await lrClient.getOrganization(orgId);
            return {
                content: [{
                        type: 'text',
                        text: `🏢 Organization Details (${orgId}):\n\n${JSON.stringify(result, null, 2)}`,
                    }],
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: `❌ Error: ${error.message}`,
                    }],
                isError: true,
            };
        }
    });
    // ─── Update Organization ─────────────────────────────────────
    server.tool('update_organization', 'Update existing organization details (name, domains).', {
        orgId: z.string().min(1).describe('Organization ID to update'),
        name: z.string().optional().describe('New organization name'),
        domains: z.array(z.string()).optional().describe('New email domains'),
    }, async ({ orgId, name, domains }) => {
        try {
            checkScope('mcp:write');
            const result = await lrClient.updateOrganization(orgId, {
                Name: name,
                Domains: domains,
            });
            return {
                content: [{
                        type: 'text',
                        text: `🔄 Organization "${orgId}" updated successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: `❌ Error: ${error.message}`,
                    }],
                isError: true,
            };
        }
    });
    // ─── Delete Organization ─────────────────────────────────────
    server.tool('delete_organization', 'Delete an organization by its ID. ⚠️ This is irreversible!', {
        orgId: z.string().min(1).describe('Organization ID to delete'),
    }, async ({ orgId }) => {
        try {
            checkScope('mcp:write');
            const result = await lrClient.deleteOrganization(orgId);
            return {
                content: [{
                        type: 'text',
                        text: `🗑️ Organization "${orgId}" deleted successfully!\n\n${JSON.stringify(result, null, 2)}`,
                    }],
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: `❌ Error: ${error.message}`,
                    }],
                isError: true,
            };
        }
    });
}
//# sourceMappingURL=org-tools.js.map