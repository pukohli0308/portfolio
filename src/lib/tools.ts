/**
 * src/lib/tools.ts
 *
 * Tool definitions for the portfolio chat agent — defined using the Vercel
 * AI SDK's `tool()` helper with Zod schemas for input validation.
 *
 * These tools are the SINGLE SOURCE OF TRUTH for tool logic. The MCP server
 * in `mcp-server.ts` registers the same handlers under MCP protocol so the
 * portfolio can additionally be consumed by external MCP clients (Claude
 * Desktop, Cursor, etc.) — see the architecture note in mcp-server.ts.
 *
 * NOTE on AI SDK version:
 *   - AI SDK v5+ uses `inputSchema` for the Zod schema parameter.
 *   - AI SDK v4 used `parameters`.
 *   If you see a type error on `inputSchema`, rename to `parameters`.
 */

import { tool } from 'ai';
import { z } from 'zod';
import {
  projects,
  getProjectById,
  getResumeSummary,
  availability,
  skills,
  personal,
  experience,
  certifications,
  achievements,
  type ProjectId,
} from './content';

// ─────────────────────────────────────────────────────────────────────────────
//  Shared schemas
// ─────────────────────────────────────────────────────────────────────────────

const PROJECT_IDS = [
  'ai-foundation-platform',
  'knowledge-ai-voice-ir',
  'eu-ai-act-accelerator',
  'cross-border-invoice-mcp',
  'agentic-delivery-orchestration',
] as const satisfies readonly ProjectId[];

const projectIdSchema = z.enum(PROJECT_IDS).describe(
  'Stable slug for one of Pulkit\'s projects. Use `listProjects` first if unsure which ID is relevant.'
);

// ─────────────────────────────────────────────────────────────────────────────
//  Tool handlers — also exported for reuse by mcp-server.ts
// ─────────────────────────────────────────────────────────────────────────────

export const toolHandlers = {
  listProjects: () => {
    return {
      count: projects.length,
      projects: projects.map((p) => ({
        id: p.id,
        title: p.title,
        client: p.client,
        dateRange: p.dateRange,
        oneLiner: p.oneLiner,
        tags: p.tags,
      })),
    };
  },

  getProjectDetails: ({ projectId }: { projectId: ProjectId }) => {
    const project = getProjectById(projectId);
    if (!project) {
      return {
        error: `No project found with ID "${projectId}". Call listProjects to see valid IDs.`,
      };
    }
    return {
      id: project.id,
      title: project.title,
      client: project.client,
      dateRange: project.dateRange,
      role: project.role,
      oneLiner: project.oneLiner,
      description: project.description,
      bullets: project.bullets,
      tags: project.tags,
    };
  },

  getSkills: () => {
    return {
      groups: skills.map((g) => ({
        group: g.label,
        items: [...g.items],
      })),
    };
  },

  getAvailability: () => {
    return {
      ...availability,
      // Spread availability and add a derived "summary" line for the LLM's convenience.
      summary: `${availability.status}. ${availability.workMode.join(' or ')}. Notice period: ${availability.noticePeriod}.`,
    };
  },

  getResume: () => {
    const summary = getResumeSummary();
    return {
      ...summary,
      experienceCount: experience.length,
      certificationsCount: certifications.length,
      achievementsCount: achievements.length,
      contact: {
        email: personal.email,
        linkedin: personal.linkedin,
        location: personal.location,
      },
    };
  },
} as const;

// ─────────────────────────────────────────────────────────────────────────────
//  AI SDK tool definitions
// ─────────────────────────────────────────────────────────────────────────────

export const tools = {
  listProjects: tool({
    description:
      'Lists all of Pulkit\'s projects with their IDs, titles, clients (anonymized), date ranges, one-line descriptions, and tags. Call this first when you need to know what projects exist before drilling into specifics.',
    inputSchema: z.object({}),
    execute: async () => toolHandlers.listProjects(),
  }),

  getProjectDetails: tool({
    description:
      'Returns full details for a specific project: client, dates, role, description, key bullets, and tags. Use after `listProjects` to dig into a specific engagement.',
    inputSchema: z.object({
      projectId: projectIdSchema,
    }),
    execute: async ({ projectId }) => toolHandlers.getProjectDetails({ projectId }),
  }),

  getSkills: tool({
    description:
      'Returns Pulkit\'s skills, grouped by category (Generative & Agentic AI, Cloud / DevOps / Engineering, Data Science & ML). Use when someone asks about technologies, stack, or capabilities.',
    inputSchema: z.object({}),
    execute: async () => toolHandlers.getSkills(),
  }),

  getAvailability: tool({
    description:
      'Returns Pulkit\'s current availability — role type interest, notice period, work mode preferences, timezone, and best contact channel. Use when someone asks about hiring, availability, or logistics.',
    inputSchema: z.object({}),
    execute: async () => toolHandlers.getAvailability(),
  }),

  getResume: tool({
    description:
      'Returns a structured digest of Pulkit\'s resume — current role, summary, experience, projects (just titles), education, certifications, skills. Use for high-level "tell me about Pulkit" questions.',
    inputSchema: z.object({}),
    execute: async () => toolHandlers.getResume(),
  }),
} as const;

export type ToolName = keyof typeof tools;
