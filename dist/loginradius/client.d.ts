/**
 * LoginRadius API Client
 *
 * Wraps the LoginRadius Management API v2 endpoints.
 * All management APIs require apikey + apisecret as query params.
 */
export declare class LoginRadiusClient {
    private baseUrl;
    private apiKey;
    private apiSecret;
    constructor();
    /**
   * Build URL with apikey and apisecret query params
   */
    private buildUrl;
    /**
     * Generic fetch wrapper with error handling
     */
    private request;
    createOrganization(body: {
        Name: string;
        Domains?: string[];
    }): Promise<unknown>;
    listOrganizations(): Promise<unknown>;
    getOrganization(orgId: string): Promise<unknown>;
    updateOrganization(orgId: string, body: {
        Name?: string;
        Domains?: string[];
    }): Promise<unknown>;
    deleteOrganization(orgId: string): Promise<unknown>;
    createUser(body: {
        Email: Array<{
            Type: string;
            Value: string;
        }>;
        Password: string;
        FirstName?: string;
        LastName?: string;
    }): Promise<unknown>;
    getUserByEmail(email: string): Promise<unknown>;
    getUserByUid(uid: string): Promise<unknown>;
    deleteUser(uid: string): Promise<unknown>;
    createRole(body: {
        Roles: Array<{
            Name: string;
            Permissions?: Record<string, boolean>;
        }>;
    }): Promise<unknown>;
    listRoles(): Promise<unknown>;
    assignRolesToUser(uid: string, body: {
        Roles: string[];
    }): Promise<unknown>;
    assignRolesInOrg(uid: string, orgId: string, body: {
        Roles: string[];
    }): Promise<unknown>;
    getUserRoles(uid: string): Promise<unknown>;
}
export declare const lrClient: LoginRadiusClient;
