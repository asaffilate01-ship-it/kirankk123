import asyncio
import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

from workspace import initialize


@unittest.skipUnless(importlib.util.find_spec("mcp"), "Optional MCP dependency not installed")
class MCPTests(unittest.TestCase):
    def test_stdio_protocol(self):
        from mcp import ClientSession, StdioServerParameters
        from mcp.client.stdio import stdio_client
        with tempfile.TemporaryDirectory() as folder:
            root = initialize(Path(folder) / "seed")
            params = StdioServerParameters(command=sys.executable,
                args=[str(Path(__file__).with_name("mcp_server.py"))],
                env={"SEED_WORKSPACE": str(root), "SEED_MCP_ENABLED": "1"})
            async def run():
                async with stdio_client(params) as (reader, writer):
                    async with ClientSession(reader, writer) as session:
                        await session.initialize()
                        listing = await session.list_tools()
                        self.assertEqual({t.name for t in listing.tools}, {"seed_overview", "seed_capabilities"})
                        self.assertTrue(all(t.annotations.readOnlyHint for t in listing.tools))
                        response = await session.call_tool("seed_overview", {})
                        self.assertFalse(response.isError)
                        data = json.loads(response.content[0].text)
                        self.assertEqual(data["ventures"], 0)
                        self.assertFalse(data["external_actions_enabled"])
            asyncio.run(asyncio.wait_for(run(), timeout=30))
