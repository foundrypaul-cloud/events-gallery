# Events Gallery

A PAUL Foundry Technologies product exploring private, account-aware event photography and video discovery inspired by Google Photos.

**Status: Initial application and wedding guest integration merged.** Live hosting, verified OAuth and optional intelligence remain gated. See [release runbook](docs/architecture/release-runbook.md).

## Product direction

- Discover event albums and authorized photos/videos from Google Drive.
- Evaluate Google Sign-In, Photos integration, search, face grouping, timelines, responsive grids, and media viewing against current API capabilities and consent requirements.
- Minimize duplication, infrastructure cost and unnecessary access to personal media.
- Deliver a premium, accessible, mobile-first experience without implying Google affiliation or feature parity.

## Engineering context

[AGENTS.md](AGENTS.md) is the canonical agent operating contract. [Research brief](docs/research/README.md), [decision log](docs/architecture/README.md), [agent skills](.agents/skills/README.md), [ADK](agents/adk/README.md), and [MCP](integrations/mcp/README.md) define the research-stage foundation. The initial application uses a static Next.js/React TypeScript workspace and browser-local processing. Hosting and live Google OAuth are not yet provisioned.

This repository is public. Real event media, source folder identifiers, credentials, personal data and private research artifacts must remain outside version control. See [SECURITY.md](SECURITY.md).

Parent: [PAUL Foundry](https://www.paulfoundry.com/). No license has been selected; public visibility does not grant a software license.
