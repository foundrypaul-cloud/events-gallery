"""Offline structural checks for the research-stage repository."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
required = ["README.md", "AGENTS.md", "CLAUDE.md", "GEMINI.md", "SECURITY.md",
            "CONTRIBUTING.md", ".gitignore", ".env.example",
            ".github/copilot-instructions.md", "docs/research/README.md",
            "docs/architecture/README.md", "agents/adk/README.md",
            "integrations/mcp/README.md", ".agents/skills/README.md"]
for name in required:
    assert (root / name).is_file(), f"Missing {name}"
for name, key in [(".mcp.json", "mcpServers"), (".gemini/settings.json", "mcpServers"),
                  (".vscode/mcp.json", "servers")]:
    assert json.loads((root / name).read_text())[key] == {}, f"Unexpected enabled MCP: {name}"
adk = json.loads((root / "agents/adk/agent-contract.json").read_text())
assert adk["enabled"] is False and adk["allowedTools"] == []
assert adk["realMediaAllowed"] is False and adk["sideEffectsAllowed"] is False
skills = sorted((root / ".agents/skills").glob("*/SKILL.md"))
assert len(skills) >= 7
for skill in skills:
    content = skill.read_text()
    assert re.match(r"^---\nname: " + re.escape(skill.parent.name) + r"\ndescription: .+\n---\n", content), skill
print(f"Foundation structural checks passed ({len(skills)} skills).")
