import { Request } from 'express';
/**
 * JWT claims extracted from the Scalekit-validated access token.
 */
export interface JwtClaims {
    sub: string;
    email?: string;
    org_id?: string;
    scope?: string;
    iss: string;
    aud: string[];
    exp: number;
    iat: number;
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
