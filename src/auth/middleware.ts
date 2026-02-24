import { NextFunction, Response } from 'express';
import { config } from '../config/index.js';
import { AuthenticatedRequest } from './types.js';

// Resource metadata URL for WWW-Authenticate header
const RESOURCE_METADATA_URL = `http://localhost:${config.port}/.well-known/oauth-protected-resource`;
const WWW_HEADER_KEY = 'WWW-Authenticate';
const WWW_HEADER_VALUE = `Bearer realm="OAuth", resource_metadata="${RESOURCE_METADATA_URL}"`;

// Paths that don't require authentication
const PUBLIC_PATHS = [
    '/.well-known/oauth-protected-resource',
    '/health',
];

/**
 * Auth middleware that validates Bearer tokens via Scalekit SDK.
 * 
 * In dev mode (no SK_ENV_URL), all requests are allowed through
 * with mock auth context for easier local development.
 */
export async function authMiddleware(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
): Promise<void> {
    // Allow public endpoints without auth
    if (PUBLIC_PATHS.some(path => req.path === path || req.path.startsWith('/.well-known'))) {
        next();
        return;
    }

    // Dev mode: skip auth if Scalekit is not configured
    if (!config.scalekit.envUrl) {
        req.auth = {
            claims: {} as any,
            userId: 'dev-user',
            email: 'dev@localhost',
            orgId: 'dev-org',
            scopes: ['mcp:read', 'mcp:write'],
        };
        next();
        return;
    }

    // Extract Bearer token
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : undefined;

    if (!token) {
        res.status(401)
            .set(WWW_HEADER_KEY, WWW_HEADER_VALUE)
            .json({ error: 'Missing Bearer token' });
        return;
    }

    try {
        // Dynamically import Scalekit SDK (only when auth is enabled)
        const { Scalekit } = await import('@scalekit-sdk/node');
        const scalekit = new Scalekit(
            config.scalekit.envUrl,
            config.scalekit.clientId,
            config.scalekit.clientSecret,
        );

        // Validate token — checks signature (JWKS), issuer, audience, expiration
        const claims = await scalekit.validateToken(token, {
            audience: [config.scalekit.expectedAudience],
        });

        // Attach auth context to request
        req.auth = {
            claims: claims as any,
            userId: (claims as any).sub ?? 'unknown',
            email: (claims as any).email ?? 'unknown',
            orgId: (claims as any).org_id ?? 'default',
            scopes: ((claims as any).scope ?? '').split(' ').filter(Boolean),
        };

        next();
    } catch (error) {
        console.error('Token validation failed:', error);
        res.status(401)
            .set(WWW_HEADER_KEY, WWW_HEADER_VALUE)
            .json({ error: 'Token validation failed' });
    }
}
