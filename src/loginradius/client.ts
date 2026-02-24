import { config } from '../config/index.js';

const { apiKey, apiSecret, apiBase } = config.loginRadius;

/**
 * LoginRadius API Client
 * 
 * Wraps the LoginRadius Management API v2 endpoints.
 * All management APIs require apikey + apisecret as query params.
 */
export class LoginRadiusClient {
    private baseUrl: string;
    private apiKey: string;
    private apiSecret: string;

    constructor() {
        this.baseUrl = apiBase;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    /**
   * Build URL with apikey and apisecret query params
   */
    private buildUrl(path: string, extraParams: Record<string, string> = {}): string {
        const url = new URL(path, this.baseUrl);
        url.searchParams.set('apikey', this.apiKey);
        url.searchParams.set('apisecret', this.apiSecret);
        for (const [key, value] of Object.entries(extraParams)) {
            url.searchParams.set(key, value);
        }
        return url.toString();
    }

    /**
     * Generic fetch wrapper with error handling
     */
    private async request<T>(
        method: string,
        path: string,
        body?: unknown,
        extraParams: Record<string, string> = {},
    ): Promise<T> {
        const url = this.buildUrl(path, extraParams);

        const options: RequestInit = {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
        };

        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(body);
        }

        console.log(`📡 LR API: ${method} ${path}`);
        const response = await fetch(url, options);

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`❌ LR API Error: ${response.status} ${response.statusText}`, errorBody);
            throw new Error(`LoginRadius API error: ${response.status} ${response.statusText} - ${errorBody}`);
        }

        const data = await response.json() as T;
        return data;
    }

    // ─── Organization APIs ───────────────────────────────────────

    async createOrganization(body: {
        Name: string;
        Domains?: string[];
    }) {
        return this.request('POST', '/v2/manage/organizations', body);
    }

    async listOrganizations() {
        return this.request('GET', '/v2/manage/organizations');
    }

    async getOrganization(orgId: string) {
        return this.request('GET', `/v2/manage/organizations/${orgId}`);
    }

    async updateOrganization(orgId: string, body: {
        Name?: string;
        Domains?: string[];
    }) {
        return this.request('PUT', `/v2/manage/organizations/${orgId}`, body);
    }

    async deleteOrganization(orgId: string) {
        return this.request('DELETE', `/v2/manage/organizations/${orgId}`);
    }

    // ─── User / Account APIs ────────────────────────────────────

    async createUser(body: {
        Email: Array<{ Type: string; Value: string }>;
        Password: string;
        FirstName?: string;
        LastName?: string;
    }) {
        return this.request('POST', '/identity/v2/manage/account', body);
    }

    async getUserByEmail(email: string) {
        return this.request('GET', '/identity/v2/manage/account', undefined, { email });
    }

    async getUserByUid(uid: string) {
        return this.request('GET', `/identity/v2/manage/account/${uid}`);
    }

    async deleteUser(uid: string) {
        return this.request('DELETE', `/identity/v2/manage/account/${uid}`);
    }

    // ─── Role APIs ──────────────────────────────────────────────

    async createRole(body: {
        Roles: Array<{
            Name: string;
            Permissions?: Record<string, boolean>;
        }>;
    }) {
        return this.request('POST', '/identity/v2/manage/role', body);
    }

    async listRoles() {
        return this.request('GET', '/identity/v2/manage/role');
    }

    async assignRolesToUser(uid: string, body: { Roles: string[] }) {
        return this.request('PUT', `/identity/v2/manage/account/${uid}/role`, body);
    }

    async assignRolesInOrg(uid: string, orgId: string, body: { Roles: string[] }) {
        return this.request(
            'PUT',
            `/v2/manage/account/${uid}/orgcontext/${orgId}/roles`,
            body,
        );
    }

    async getUserRoles(uid: string) {
        return this.request('GET', `/identity/v2/manage/account/${uid}/role`);
    }
}

// Singleton instance
export const lrClient = new LoginRadiusClient();
