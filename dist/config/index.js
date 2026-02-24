import 'dotenv/config';
export const config = {
    // Server
    port: Number(process.env.PORT ?? 3002),
    // Scalekit (OAuth 2.1)
    scalekit: {
        envUrl: process.env.SK_ENV_URL ?? '',
        clientId: process.env.SK_CLIENT_ID ?? '',
        clientSecret: process.env.SK_CLIENT_SECRET ?? '',
        expectedAudience: process.env.EXPECTED_AUDIENCE ?? '',
        protectedResourceMetadata: process.env.PROTECTED_RESOURCE_METADATA ?? '',
    },
    // LoginRadius (Management APIs)
    loginRadius: {
        apiKey: process.env.LR_API_KEY ?? '',
        apiSecret: process.env.LR_API_SECRET ?? '',
        apiBase: process.env.LR_API_BASE ?? 'https://api.loginradius.com',
    },
};
// Validate required config on startup
export function validateConfig() {
    const missing = [];
    if (!config.loginRadius.apiKey)
        missing.push('LR_API_KEY');
    if (!config.loginRadius.apiSecret)
        missing.push('LR_API_SECRET');
    // Scalekit is optional for local dev (can run without auth)
    if (!config.scalekit.envUrl) {
        console.warn('⚠️  SK_ENV_URL not set — running WITHOUT authentication (dev mode)');
    }
    if (missing.length > 0) {
        console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
        console.error('   Copy .env.example to .env and fill in the values.');
        process.exit(1);
    }
}
//# sourceMappingURL=index.js.map