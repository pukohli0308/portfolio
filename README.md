# Pulkit Kohli — Portfolio

A single-page, production-grade portfolio for an AI Engineer targeting Forward Deployed Engineer / Staff AI roles. Built as proof-of-craft: the site itself is the demo — an MCP-native chat agent, an interactive agent-architecture canvas, and a R3F shader hero, all under a strict performance budget.

## Stack

- **Next.js 16** App Router · React 19 · TypeScript 5
- **Tailwind v4** (CSS-first `@theme` tokens — see `src/app/globals.css`)
- **shadcn/ui** (New York · Neutral · CSS variables)
- **Motion** for state-driven motion, **GSAP** + **Lenis** for scroll
- **React Three Fiber** for the hero shader · **Cobe** for the client-reach globe
- **React Flow** (`@xyflow/react`) for the per-project mini-vizzes and the architecture canvas
- **Vercel AI SDK v6** + `@ai-sdk/amazon-bedrock` for the chat agent (live model: **NVIDIA Nemotron 3 Nano** on Amazon Bedrock, model ID `nvidia.nemotron-nano-3-30b` — open-weights 30B-MoE explicitly tuned for agentic tool calling)
- **Model Context Protocol** (`@modelcontextprotocol/sdk`) — the chat tools are registered as a real MCP server in `src/lib/mcp-server.ts`

## What's in the site

1. **Hero** — full-viewport, word-stagger headline, live IST status chip, R3F shader background (lazy, post-LCP).
2. **About** — narrative + 2×3 stat grid.
3. **Live AI agent** — `useChat` from `@ai-sdk/react` against `/api/chat`. Mock backend by default (no API key required); flip to Bedrock + NVIDIA Nemotron 3 Nano via env.
4. **Projects** — five engagements, each with an interactive mini-viz (Kubernetes pods, radial knowledge, compliance flow, MCP server trio, multi-agent graph). All vizzes load only when scrolled within 500px.
5. **Architecture viz** — full-width React Flow canvas with a "Replay flow" token-trace animation.
6. **Experience** — vertical timeline with scroll-triggered SVG line draw.
7. **Skills** — three columns of mono pills + a marquee of distinctive frameworks.
8. **Client reach** — Cobe globe with markers for Bengaluru, NYC, SF, Houston, London, Frankfurt.
9. **Credentials** — Microsoft Azure AI Engineer (AI-102), Claude Certified Architect — Foundations, education, achievements.
10. **Colophon** — how the site was built.
11. **Footer** — copy-email, link row (LinkedIn, GitHub, resume, cal.com), theme toggle.

## MCP architecture

The chat agent's tools are defined once in `src/lib/tools.ts` and registered into:

- The Vercel AI SDK on the `/api/chat` edge route (production chat surface).
- A real MCP server in `src/lib/mcp-server.ts` (commented bootstraps for HTTP/SSE and stdio transports — wire up when you want Claude Desktop or another external MCP client to query the portfolio).

Five tools exposed:

- `listProjects` · `getProjectDetails(projectId)` · `getSkills` · `getAvailability` · `getResume`

Everything resolves against the single source of truth in `src/lib/content.ts` — the site and the agent never drift.

## Local development

```bash
# 1. Install
npm install

# 2. Wire env (defaults to mock mode — no API key required)
cp .env.example .env.local

# 3. Run
npm run dev
```

Open <http://localhost:3000>. The chat agent runs in deterministic **mock mode** until you set `CHAT_BACKEND=live` and the AWS credentials (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`) in `.env.local`.

## Scripts

| Command           | Action                                                                  |
| ----------------- | ----------------------------------------------------------------------- |
| `npm run dev`     | Dev server with Turbopack at <http://localhost:3000>.                   |
| `npm run build`   | Production build. Verify clean before deploying.                        |
| `npm run start`   | Run the production build locally.                                       |
| `npm run lint`    | ESLint (Next.js + TypeScript rules, React 19 hooks lint enabled).       |

## Environment variables

| Var                       | Required        | Description                                                                                  |
| ------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| `CHAT_BACKEND`            | yes             | `mock` (default) or `live`. Mock streams canned answers from `content.ts`; live proxies to Bedrock + NVIDIA Nemotron 3 Nano. |
| `AWS_ACCESS_KEY_ID`       | when `live`     | IAM key with `bedrock:InvokeModelWithResponseStream` on the Nemotron 3 Nano foundation-model ARN. |
| `AWS_SECRET_ACCESS_KEY`   | when `live`     | Pair for `AWS_ACCESS_KEY_ID`.                                                                |
| `AWS_REGION`              | when `live`     | Bedrock region. Defaults to `us-east-1` in `.env.example`. Nemotron 3 Nano is serverless on Bedrock in us-east-1, us-east-2, us-west-2, ap-northeast-1, ap-south-1, sa-east-1, eu-west-2, eu-south-1. |
| `BEDROCK_MODEL_ID`        | no              | Override the Bedrock model ID. Defaults to `nvidia.nemotron-nano-3-30b`.             |
| `NEXT_PUBLIC_SITE_URL`    | yes             | Used by metadata / sitemap / OG image. Set to the deployed URL in Vercel.                    |
| `NEXT_PUBLIC_CHAT_BACKEND`| no              | Mirror of `CHAT_BACKEND` for the client (used by the chat panel UI; not the source of truth). |

### Lead capture (architecture viz unlock)

The architecture diagrams render as light-blurred thumbnails; clicking opens a modal that gates the full-size view behind a short name / email / mobile form. After a successful submit the `viz-unlocked` cookie (30 days) is set and subsequent clicks open straight into the expanded viz. Captured leads are emailed via **Resend** (free tier).

| Var                       | Required        | Description                                                                                  |
| ------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`          | for emailing    | Resend API key. Sign up at <https://resend.com>, create a key, and paste it here. Without it `/api/lead-capture` returns 503 and the form shows a friendly inline error pointing to a direct email. |
| `LEAD_CAPTURE_TO_EMAIL`   | no              | Override the destination address. Defaults to `pulkit.vijaydeep.kohli@outlook.com` inside the route. |

## Performance budget

Targets enforced after every phase:

| Metric             | Target              |
| ------------------ | ------------------- |
| Initial JS (gz)    | ≤ 180 KB            |
| Largest chunk (gz) | ≤ 120 KB            |
| Total CSS (gz)     | ≤ 30 KB             |
| Lighthouse Perf    | ≥ 90 (mobile, 4G)   |
| Lighthouse A11y    | 100                 |
| LCP (p75)          | ≤ 2.0 s             |
| INP (p75)          | ≤ 200 ms            |
| CLS (p75)          | ≤ 0.05              |

All heavy libraries (R3F, Cobe, React Flow, AI SDK client) are loaded via `next/dynamic({ ssr: false })` and gated to scroll-proximity.

## Project layout

```
src/
├─ app/
│  ├─ api/chat/route.ts         # Edge chat endpoint (mock | live → Bedrock + Nemotron 3 Nano)
│  ├─ opengraph-image.tsx       # 1200×630 OG card (Edge runtime)
│  ├─ icon.tsx                  # 32×32 dynamic favicon
│  ├─ sitemap.ts | robots.ts    # Next.js metadata routes
│  ├─ globals.css               # Tailwind v4 @theme tokens
│  ├─ layout.tsx | page.tsx
├─ components/
│  ├─ sections/                 # Hero, About, AgentDemo, Projects, ArchitectureViz, …
│  ├─ projects/viz/             # 5 mini-vizzes + dispatcher + skeleton
│  ├─ architecture/             # Full-width interactive architecture canvas
│  ├─ chat/                     # ChatPanel, Message, inline Markdown renderer
│  ├─ motion/                   # Lenis, Reveal, Magnetic, Marquee
│  ├─ 3d/                       # hero-shader, hero-shader-mount, cobe-globe
│  ├─ theme-provider, theme-toggle, section.tsx
├─ lib/
   ├─ content.ts                # Single source of truth: projects, stats, skills, …
   ├─ tools.ts                  # AI SDK tool definitions (Zod)
   ├─ mcp-server.ts             # Same tools, registered as a real MCP server
   ├─ system-prompt.ts          # Agent system prompt
   ├─ mock-stream.ts            # Deterministic UI-message stream for mock mode
   ├─ rate-limit.ts             # Edge-friendly in-memory rate limiter
   ├─ utils.ts
```

## Deploying to Vercel

1. Create a new project on Vercel and import this repo.
2. Framework preset: **Next.js** (auto-detected).
3. Set env vars:
   - `CHAT_BACKEND=live`
   - `AWS_ACCESS_KEY_ID=…`
   - `AWS_SECRET_ACCESS_KEY=…`
   - `AWS_REGION=us-east-1` (or `us-east-2` / `us-west-2` — the member regions of the `us.` inference profile)
   - `BEDROCK_MODEL_ID=nvidia.nemotron-nano-3-30b`
   - `NEXT_PUBLIC_SITE_URL=https://<your-domain>`
   - `NEXT_PUBLIC_CHAT_BACKEND=live`
   - Make sure the IAM principal has `bedrock:InvokeModelWithResponseStream` on the foundation-model ARN `arn:aws:bedrock:<region>::foundation-model/nvidia.nemotron-nano-3-30b`, and that model access for NVIDIA Nemotron 3 Nano is granted in the Bedrock console for the region you're deploying to.
4. Enable Speed Insights + Analytics from the Vercel dashboard (one click each).
5. Add a custom domain when ready.

## License & content

All resume content, project descriptions, and design decisions are © Pulkit Kohli.
The code structure and motion primitives are MIT — fork freely if any of the patterns are useful to you.
