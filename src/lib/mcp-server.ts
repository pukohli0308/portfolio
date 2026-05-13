/**
 * src/lib/mcp-server.ts
 *
 * Real MCP server implementation registering the same five tool handlers
 * that `tools.ts` exposes to the Vercel AI SDK. This file's job is to make
 * the portfolio more than a "this site has a chatbot" — it makes Pulkit's
 * portfolio a *real* MCP server that any MCP client can connect to.
 *
 * ARCHITECTURE
 * ────────────
 * The primary chat surface (the portfolio's `/api/chat` route) uses the
 * AI SDK's native tool support (see `tools.ts`) for speed and edge-runtime
 * compatibility. This MCP server is registered with the SAME handlers, so
 * the tool logic stays single-sourced.
 *
 * The MCP server can be exposed to external clients (Claude Desktop, Cursor,
 * etc.) via:
 *   1. An HTTP/SSE transport on a separate route (recommended for production).
 *   2. A stdio transport when run as a standalone Node process (for local
 *      Claude Desktop integration).
 *
 * See the bottom of this file for both bootstraps.
 *
 * COLOPHON CREDIBILITY
 * ────────────────────
 * Mentioning "MCP server" on your portfolio is one thing. Letting a recruiter
 * actually point Claude Desktop at https://yoursite.dev/mcp/sse and query
 * your projects through MCP is another. That's the move this file enables.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { toolHandlers } from './tools';
import type { ProjectId } from './content';

const PROJECT_IDS = [
  'ai-foundation-platform',
  'knowledge-ai-voice-ir',
  'eu-ai-act-accelerator',
  'cross-border-invoice-mcp',
  'agentic-delivery-orchestration',
] as const satisfies readonly ProjectId[];

// ─────────────────────────────────────────────────────────────────────────────
//  Server factory
// ─────────────────────────────────────────────────────────────────────────────

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'pulkit-portfolio',
    version: '1.0.0',
    description:
      'MCP server exposing Pulkit Kohli\'s portfolio data — projects, skills, availability, resume.',
  });

  server.tool(
    'listProjects',
    'Lists all of Pulkit\'s projects with IDs, titles, clients (anonymized), date ranges, and one-line descriptions. Use this first to discover what projects exist.',
    {},
    async () => {
      const result = toolHandlers.listProjects();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'getProjectDetails',
    'Returns full details for a specific project — client, dates, role, description, bullets, and tags.',
    {
      projectId: z
        .enum(PROJECT_IDS)
        .describe('The stable slug ID of the project. Call listProjects first if unsure.'),
    },
    async ({ projectId }) => {
      const result = toolHandlers.getProjectDetails({ projectId });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'getSkills',
    'Returns Pulkit\'s skills grouped by category (Generative & Agentic AI, Cloud / DevOps / Engineering, Data Science & ML).',
    {},
    async () => {
      const result = toolHandlers.getSkills();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'getAvailability',
    'Returns Pulkit\'s current availability — open roles, notice period, work mode, timezone, contact channel.',
    {},
    async () => {
      const result = toolHandlers.getAvailability();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'getResume',
    'Returns a structured digest of Pulkit\'s resume — role, summary, experience, projects, education, certifications, skills.',
    {},
    async () => {
      const result = toolHandlers.getResume();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  return server;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Optional: HTTP / SSE transport (for external MCP clients)
//
//  To expose this MCP server publicly so Claude Desktop or other MCP clients
//  can connect, add this route to your app:
//
//    src/app/mcp/sse/route.ts
//    ────────────────────────
//    import { createMcpServer } from '@/lib/mcp-server';
//    import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
//
//    export const runtime = 'nodejs'; // SSE is not edge-friendly
//
//    export async function GET(req: Request) {
//      const server = createMcpServer();
//      const transport = new SSEServerTransport('/mcp/messages', /* response writer */);
//      await server.connect(transport);
//      // Return the SSE response — adapt this to Next's streaming Response shape.
//    }
//
//  Then add to your Claude Desktop config:
//    { "mcpServers": { "pulkit-portfolio": { "url": "https://yoursite.dev/mcp/sse" } } }
//
//  This is intentionally left as a follow-up to keep the core chat fast on
//  edge runtime. Wire it after the main site is shipped.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
//  Optional: stdio transport (for local CLI / Claude Desktop)
//
//  Create a separate script (e.g. `scripts/mcp-stdio.ts`) and run it as a
//  Node process. Add to Claude Desktop's config:
//
//    { "mcpServers": { "pulkit-portfolio": { "command": "node", "args": ["scripts/mcp-stdio.js"] } } }
//
//  Example script:
//    import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
//    import { createMcpServer } from '../src/lib/mcp-server';
//    const server = createMcpServer();
//    await server.connect(new StdioServerTransport());
// ─────────────────────────────────────────────────────────────────────────────
