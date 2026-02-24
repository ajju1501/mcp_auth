import { OAuthUtils } from '/opt/homebrew/lib/node_modules/@google/gemini-cli/node_modules/@google/gemini-cli-core/dist/src/mcp/oauth-utils.js';

async function main() {
    console.log("Discovering OAuth config for http://localhost:3002/");
    const config = await OAuthUtils.discoverOAuthConfig("http://localhost:3002/");
    console.log(JSON.stringify(config, null, 2));
}

main().catch(console.error);
