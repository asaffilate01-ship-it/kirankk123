"""Opt-in local MCP transport. Only aggregate report counts are exposed."""
import json
import os

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations

from operations import summary, validate
from workspace import root_path

mcp = FastMCP("iTechLounge Seed")
READ = ToolAnnotations(readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False)


def authorized_root():
    if os.environ.get("SEED_MCP_ENABLED") != "1" or not os.environ.get("SEED_WORKSPACE"):
        raise ValueError("Seed MCP is disabled; configure a dedicated private workspace and explicit opt-in")
    return root_path(os.environ["SEED_WORKSPACE"])


@mcp.tool(annotations=READ)
def seed_overview() -> str:
    """Return aggregate Seed counts only; no investor identities, financial values or messages."""
    return json.dumps(summary(validate(authorized_root())), allow_nan=False)


@mcp.tool(annotations=READ)
def seed_capabilities() -> str:
    """Explain the local server's boundaries; no data or outbound operations."""
    return json.dumps({"server": "iTechLounge Seed", "transport": "stdio", "read_only": True,
                       "external_actions_enabled": False, "live_providers_connected": False,
                       "data_scope": "aggregate counts from explicitly configured private workspace"})


if __name__ == "__main__":
    authorized_root()
    mcp.run(transport="stdio")
