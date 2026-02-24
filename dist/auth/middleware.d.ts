import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from './types.js';
/**
 * Auth middleware that validates Bearer tokens via Scalekit SDK.
 *
 * In dev mode (no SK_ENV_URL), all requests are allowed through
 * with mock auth context for easier local development.
 */
export declare function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
