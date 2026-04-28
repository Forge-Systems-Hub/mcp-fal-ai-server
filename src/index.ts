#!/usr/bin/env node
import { startServer } from './server/index.js';

async function main(): Promise<void> {
    await startServer();
}

main().catch((error: unknown) => {
    // Patch (Forge-Systems-Hub/mcp-fal-ai-server v2.7.9, Issue 3.2):
    // Upstream @monsoft/mcp-fal-ai swallows startup errors silently
    // (process.exit(1) with no console.error). When FAL_API_KEY is missing
    // or invalid, Claude Code's MCP runtime reports "failed to connect" with
    // zero diagnostic. This emits the underlying Error to stderr before
    // exiting so the cause surfaces in MCP server logs.
    const message = error instanceof Error ? error.stack ?? error.message : String(error);
    process.stderr.write(`[mcp-fal-ai] startup failure: ${message}\n`);
    process.exit(1);
});
