# Model Context Protocol (MCP)

Status: disabled. Root .mcp.json, .vscode/mcp.json and .gemini/settings.json contain empty server maps; .codex/config.toml has no server declarations. These are client-specific safe placeholders, not connected servers. Clients may require different setup; check official documentation before activation.

Candidate capabilities to evaluate: public documentation lookup, read-only repository inspection, synthetic fixture lookup and approved metadata discovery. No actual Drive/Photos connector, filesystem scope, cloud or GitHub write server is registered here. Never route raw media, face embeddings or Google OAuth tokens through a general-purpose agent.

Before enabling a tool: document purpose, owner, server provenance, pinned version, transport, authentication, scopes, resource isolation, input/output schema, timeouts, audit redaction, cost, approval and rollback. Use separate credentials, validate token audience, prohibit token passthrough and fail closed. Treat all tool outputs as untrusted. Do not auto-install third-party servers or run remote scripts.

Reference: https://modelcontextprotocol.io/ ; verify current specification and client configuration before approval.
