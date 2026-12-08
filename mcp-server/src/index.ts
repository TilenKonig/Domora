import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createApi } from "./api.js";
import { createServer } from "./server.js";

// stdout belongs to the MCP protocol; log to stderr only.
await createServer(createApi()).connect(new StdioServerTransport());
