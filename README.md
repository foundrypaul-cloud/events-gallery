# Events Gallery

A PAUL Foundry Technologies product exploring private, account-aware event photography and video discovery inspired by Google Photos.

**Status: Research / pre-implementation.** No application, live integrations, or deployment yet. The approved sequence is deep research, architecture and implementation plan, explicit implementation approval, then delivery.

## Product direction

- Discover event albums and authorized photos/videos from Google Drive.
- Evaluate Google Sign-In, Photos integration, search, face grouping, timelines, responsive grids, and media viewing against current API capabilities and consent requirements.
- Minimize duplication, infrastructure cost and unnecessary access to personal media.
- Deliver a premium, accessible, mobile-first experience without implying Google affiliation or feature parity.

## Engineering context

[AGENTS.md](AGENTS.md) is the canonical agent operating contract. [Research brief](docs/research/README.md), [decision log](docs/architecture/README.md), [agent skills](.agents/skills/README.md), [ADK](agents/adk/README.md), and [MCP](integrations/mcp/README.md) define the research-stage foundation. The stack remains undecided; PAUL Foundry's existing Google Cloud, Firebase and web engineering patterns are candidates, not commitments.

This repository is public. Real event media, source folder identifiers, credentials, personal data and private research artifacts must remain outside version control. See [SECURITY.md](SECURITY.md).

Parent: [PAUL Foundry](https://www.paulfoundry.com/). No license has been selected; public visibility does not grant a software license.
