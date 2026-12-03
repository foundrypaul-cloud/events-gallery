# Security and privacy

Public code does not imply public event media. Never publish source identifiers, credentials, account information, personal media, biometric data, private operational details or raw logs. Use local ignored configuration or an approved secret manager. Treat link sharing as distinct from consent to copy, analyze or republish.

Research must evaluate least-privilege OAuth scopes, token lifecycle, account/resource authorization, revoked sharing, cache invalidation, deletion, signed access and auditability. No service account or agent should bypass Drive ACLs. No face recognition, embedding generation, or external AI processing of real photos before explicit consent and privacy/legal review. Plan opt-out and deletion for derived data. Use synthetic data for development.

MCP and ADK: deny by default; no token passthrough, unrestricted file access, arbitrary shell execution, or external upload. Validate tool inputs, outputs and identity independently; minimize logs and redact tokens. Human review for writes, spending, deployments and permission changes.

Report vulnerabilities privately via GitHub private vulnerability reporting if enabled; otherwise use an established private PAUL Foundry contact channel. Do not open public issues containing sensitive information. If credentials are exposed, revoke/rotate immediately; deleting a commit alone is insufficient.
