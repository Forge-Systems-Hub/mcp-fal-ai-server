# Fork Notes — Forge-Systems-Hub/mcp-fal-ai-server

This is a thin fork of [`@monsoft/mcp-fal-ai`](https://github.com/Monsoft-Solutions/model-context-protocols/tree/main/packages/mcp-fal-ai) maintained by Website Factory.

## Why the fork exists

Issue 3.2 in `website-factory-fixes.md`: upstream's `dist/index.js` entrypoint wraps `startServer()` in `main().catch((error) => { process.exit(1); })` with no `console.error` and no stderr emission. When `FAL_API_KEY` is missing, invalid, or scoped wrong, the server exits with code 1 and zero diagnostic. Claude Code's MCP runtime then reports "failed to connect" with no underlying cause, and the standard debugging path (tail logs, check stderr) yields nothing.

Issue 3.1 took significant time to root-cause precisely because of this behavior — the only way to surface the real error was to wrap the import call manually with a re-throw catch handler.

## What the fork patches

A single change in `src/index.ts`. The catch handler now writes the underlying `Error.stack` (or message, or stringification) to stderr before exiting with code 1.

```ts
main().catch((error: unknown) => {
    const message = error instanceof Error ? error.stack ?? error.message : String(error);
    process.stderr.write(`[mcp-fal-ai] startup failure: ${message}\n`);
    process.exit(1);
});
```

No other source changes. No behavior change beyond surfacing the error.

## How it's installed

Pinned by SHA in `.mcp.json` at the Website Factory root:

```json
"fal-ai": {
  "command": "npx",
  "args": ["-y", "github:Forge-Systems-Hub/mcp-fal-ai-server#<sha>"],
  "env": { "FAL_API_KEY": "${FAL_API_KEY}" }
}
```

`package.json` has `"prepare": "npm run build"` so `npm install` from a git URL automatically runs `tsc` and produces `dist/`. The `bin` field points to `dist/index.js`. No manual build step is required at the consumer side.

## Retest condition

Re-evaluate the fork when upstream `@monsoft/mcp-fal-ai` ships a release where the catch handler at `dist/index.js` includes a `console.error` (or any stderr emission) for the underlying error. At that point the factory can drop the fork and re-pin to the upstream npm package.

To check upstream: `npm pack @monsoft/mcp-fal-ai` and inspect `package/dist/index.js` for any error-surfacing call.

## Attribution

License unchanged (MIT) from upstream. Author attribution preserved in `package.json`. This fork is a non-redistributed patch carried for the duration of upstream issue 3.2.
