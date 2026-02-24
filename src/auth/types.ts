import { Request } from 'express';

/**
 * JWT claims extracted from the Scalekit-validated access token.
 */
export interface JwtClaims {
    sub: string;        // User ID
    email?: string;     // User email
    org_id?: string;    // Scalekit organization ID (multi-tenant)
    scope?: string;     // Space-separated scopes (e.g., "mcp:read mcp:write")
    iss: string;        // Issuer (Scalekit env URL)
    aud: string[];      // Audience
    exp: number;        // Expiration timestamp
    iat: number;        // Issued at timestamp
}

/**
 * Extends Express Request with authenticated user context.
 */
export interface AuthenticatedRequest extends Request {
    auth?: {
        claims: JwtClaims;
        userId: string;
        email: string;
        orgId: string;
        scopes: string[];
    };
}
