import { MCPOAuthProvider } from '/opt/homebrew/lib/node_modules/@google/gemini-cli/node_modules/@google/gemini-cli-core/dist/src/mcp/oauth-provider.js';
async function run() {
  try {
    const provider = new MCPOAuthProvider();
    const res = await provider.discoverAuthServerMetadataForRegistration('https://ajayradius.scalekit.dev/resources/res_113806798036664848/oauth/authorize');
    console.log("SELECTED ISSUER:", res.issuerUrl);
    console.log("METADATA:", Object.keys(res.metadata).join(', '));
  } catch (e) {
    console.error(e.message);
  }
}
run();
