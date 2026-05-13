/**
 * src/lib/content.ts
 *
 * Canonical source of truth for everything that renders in the portfolio
 * AND everything the AI agent's MCP tools return. If a fact about Pulkit
 * needs to show up anywhere on the site or in any agent response, it lives
 * here — never inline in a component.
 *
 * Conventions:
 * - All data is `as const` where it makes sense, so types narrow to literals.
 * - Dates are ISO `YYYY-MM` strings (no timezone gymnastics needed for ranges).
 * - Project IDs are stable slugs — used as MCP tool arguments and section anchors.
 * - Don't import from React or Next here. This file must remain framework-agnostic
 *   so the MCP server can import it on the edge runtime without bloat.
 */

// ─────────────────────────────────────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────────────────────────────────────

export type ProjectId =
  | 'ai-foundation-platform'
  | 'knowledge-ai-voice-ir'
  | 'eu-ai-act-accelerator'
  | 'cross-border-invoice-mcp'
  | 'agentic-delivery-orchestration';

export type VizType =
  | 'kubernetes-pods'
  | 'radial-knowledge'
  | 'compliance-flow'
  | 'mcp-server-trio'
  | 'multi-agent-graph';

export interface Project {
  id: ProjectId;
  number: string;                 // "01", "02" … display order
  title: string;
  client: string;                 // anonymized — "leading US energy company"
  dateRange: string;              // human-readable
  dateStart: string;              // ISO YYYY-MM
  dateEnd: string | 'present';    // ISO YYYY-MM or 'present'
  role: string;                   // "Sole offshore engineer" / "Agentic AI Developer"
  oneLiner: string;               // one-sentence hook for cards / hover states
  description: string;            // 2-3 sentences for the project card body
  bullets: string[];              // expanded detail for the agent / future detail view
  tags: string[];
  vizType: VizType;               // drives which mini-visualization renders
  featured: boolean;              // top-billed on the projects section
}

export interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  location: string;
  dateRange: string;
  dateStart: string;
  dateEnd: string | 'present';
  bullets: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  verifyUrl: string;
  abbreviation?: string;
}

export interface Achievement {
  id: string;
  label: string;
  detail?: string;
}

export interface SkillGroup {
  id: 'ai' | 'cloud' | 'data';
  label: string;
  items: string[];
}

export interface ClientLocation {
  city: string;
  country: string;
  region: 'home' | 'us' | 'eu';
  lat: number;
  lng: number;
}

export interface Stat {
  value: string;
  label: string;
  caption?: string;
}

export interface SuggestedPrompt {
  label: string;        // shown on the chip
  prompt: string;       // what gets sent to the agent
}

// ─────────────────────────────────────────────────────────────────────────────
//  Personal
// ─────────────────────────────────────────────────────────────────────────────

export const personal = {
  name: 'Pulkit Kohli',
  title: 'AI Engineer: Cloud, Agentic AI & Generative AI Systems',
  shortTitle: 'AI Engineer',
  location: 'Bengaluru, India',
  timezone: 'Asia/Kolkata',
  email: 'pulkit.vijaydeep.kohli@outlook.com',
  phone: '+91-7878017813',
  linkedin: 'https://www.linkedin.com/in/pulkit-kohli-01b43422a/',
  github: 'https://github.com/pukohli0308',
  resumeUrl: 'https://drive.google.com/file/d/13YUmwV5dO804ajfuFcCbHgrxvhSPBhCs/view?usp=drivesdk',
  calendarUrl: 'https://calendly.com/pulkit-vijaydeep-kohli/new-meeting',
  currentRole: 'Associate, Agentic AI Engineering: Data & GenAI, PwC',
  eyebrow: '// AI ENGINEER · BENGALURU · OPEN TO STAFF / FDE ROLES',
  headline: 'Shipping production agentic AI to Fortune 500 enterprises.',
  subheadline:
    'Full-stack AI Engineer at PwC. Embedded with US consultants. Building multi-agent systems on AWS, Azure, and GCP, from SOW through production handover.',
  summary:
    'Full-stack AI Engineer building production-grade Generative AI, multi-agent, and agentic systems for Fortune 500 clients. Embedded within a globally distributed delivery team as the dedicated GenAI/Agentic AI specialist, partnering with US-based management consultants to ship AI products for Silicon Valley technology leaders and tier-1 audit clients. End-to-end across the AI stack: data pipelines, LLM orchestration, agentic and multi-agent architectures, cloud-native infrastructure on AWS, Azure, and GCP, Kubernetes, and DevOps. Client-facing from SOW through production handover, with a Forward Deployed Engineer mindset focused on shipping enterprise systems, not just prototypes.',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Availability (returned by the `getAvailability` MCP tool)
// ─────────────────────────────────────────────────────────────────────────────

export const availability = {
  status: 'Open to senior IC roles: Forward Deployed Engineer, Staff AI Engineer, Applied AI',
  preferredEngagement: ['Full-time', 'Contract-to-hire'],
  workMode: ['Remote', 'Hybrid in Bengaluru', 'Open to relocation for the right role'],
  noticePeriod: '60 days from current employer',
  timezoneOffset: 'UTC+5:30 (IST)',
  responseTime: 'Within 24 hours on weekdays',
  bestContact: 'email',
  email: personal.email,
  linkedin: personal.linkedin,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Stats — for the About section grid
// ─────────────────────────────────────────────────────────────────────────────

export const stats: readonly Stat[] = [
  { value: '5', label: 'concurrent enterprise engagements' },
  { value: '95%+', label: 'utilization', caption: 'top-of-cohort' },
  { value: '3', label: 'cloud platforms in production', caption: 'AWS · Azure · GCP' },
  { value: '10+', label: 'LLM / agentic frameworks shipped' },
  { value: '2', label: 'engagements solo-owned', caption: 'SOW → handover' },
  { value: '1st', label: 'AI Immersion Hackathon', caption: 'firm-wide' },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Projects
// ─────────────────────────────────────────────────────────────────────────────

export const projects: readonly Project[] = [
  {
    id: 'ai-foundation-platform',
    number: '01',
    title: 'AI Foundation Platform on Kubernetes',
    client: 'Leading US energy company (Fortune 500)',
    dateRange: 'Jan 2026 to present',
    dateStart: '2026-01',
    dateEnd: 'present',
    role: 'Infrastructure / DevOps core team',
    oneLiner: "Helped a Fortune 500 energy major make their first enterprise AI investment.",
    description:
      "Designed and shipped the client's first AI Foundations Platform on AWS EKS, hosting agentic workflow tooling (n8n, Dify, OpenWebUI) and a production operations digital assistant. Drove the platform into production; currently lead the infrastructure track.",
    bullets: [
      'Architected the platform on AWS EKS with multi-tenant namespaces for workflow tools and assistants.',
      'Stood up n8n, Dify, and OpenWebUI as managed services with SSO, secrets management, and audit logging.',
      'Shipped a production operations digital assistant integrated with the client\'s internal knowledge sources.',
      'Wired Azure DevOps CI/CD pipelines with container vulnerability scanning gates before production deploys.',
      'Currently leading the infrastructure roadmap and platform expansion to additional business units.',
      "Owned the engagement end to end from SOW through production handover, partnering directly with the client's infrastructure / DevOps team.",
    ],
    tags: ['AWS EKS', 'Kubernetes', 'n8n', 'Dify', 'OpenWebUI', 'Azure DevOps', 'Infrastructure'],
    vizType: 'kubernetes-pods',
    featured: true,
  },
  {
    id: 'knowledge-ai-voice-ir',
    number: '02',
    title: 'Knowledge AI Platform with Real-Time Voice: Investor Relations Simulation',
    client: 'Leading US oil & gas exploration company',
    dateRange: 'Oct 2025 to Dec 2025',
    dateStart: '2025-10',
    dateEnd: '2025-12',
    role: 'Sole offshore engineer · SOW to handover',
    oneLiner: 'Real-time voice personas that simulate analyst-driven earnings calls.',
    description:
      'Architected a knowledge-orchestrated AI platform fusing Glean enterprise search with custom GPTs and real-time voice personas to simulate analyst earnings calls and executive interviews. Sole engineer from the acceleration center; owned the engagement end-to-end from SOW through client handover.',
    bullets: [
      'Designed the knowledge orchestration layer on top of Glean enterprise search.',
      'Built custom GPT personas modeled on analyst archetypes (buy-side, sell-side, generalist).',
      'Integrated low-latency real-time voice (sub-second TTFA) for interactive Q&A.',
      'Delivered end-to-end as the sole offshore engineer: SOW scoping, build, demos, client handover.',
    ],
    tags: ['Glean', 'Custom GPTs', 'Real-Time Voice AI', 'Knowledge Orchestration', 'Sole Owner'],
    vizType: 'radial-knowledge',
    featured: true,
  },
  {
    id: 'eu-ai-act-accelerator',
    number: '03',
    title: 'EU AI Act Compliance Accelerator',
    client: "One of the world's largest technology and cloud companies",
    dateRange: 'Jul 2025 to Sep 2025',
    dateStart: '2025-07',
    dateEnd: '2025-09',
    role: 'Agentic AI Developer · Code Optimization Lead',
    oneLiner: 'Agentic, explainable AI that interprets the EU AI Act and scans enterprise controls.',
    description:
      'Engineered an agentic, explainable AI compliance accelerator. Autonomously interprets EU AI Act regulations, scans enterprise control landscapes for risk gaps, and produces audit-ready remediation guidance at scale. Led code optimization and shipped core features to client production.',
    bullets: [
      'Built the agentic interpreter that maps EU AI Act provisions to enterprise control taxonomies.',
      'Designed the explainability layer surfacing which controls failed and why, with citation back to source regulation.',
      'Owned code optimization across the pipeline, cutting end-to-end scan time materially.',
      'Shipped core features into the client production environment.',
    ],
    tags: ['Agentic AI', 'Explainable AI', 'Compliance', 'Azure Foundry', 'Production'],
    vizType: 'compliance-flow',
    featured: true,
  },
  {
    id: 'cross-border-invoice-mcp',
    number: '04',
    title: 'Cross-Border Invoice Intelligence (MCP)',
    client: 'Big-4 advisory · European enterprise clients',
    dateRange: 'Oct 2025',
    dateStart: '2025-10',
    dateEnd: '2025-10',
    role: 'Sole engineer · Acceleration center',
    oneLiner: 'MCP servers powering autonomous, multi-lingual financial workflows.',
    description:
      'Built MCP servers for invoice extraction, English/German translation, and image-scanning automation for a Big-4 advisory engagement. Enabled document-heavy financial workflows to run autonomously end-to-end. Delivered single-handedly from the acceleration center.',
    bullets: [
      'Designed and implemented three composable MCP servers: extraction, translation, image-scan.',
      'Servers compose into a single agent loop that ingests cross-border invoices and produces normalized output.',
      'Handled the full English ↔ German translation pipeline with domain-specific financial terminology.',
      'Sole engineer on the engagement.',
    ],
    tags: ['MCP', 'Sole Owner', 'Multi-lingual', 'Document AI'],
    vizType: 'mcp-server-trio',
    featured: true,
  },
  {
    id: 'agentic-delivery-orchestration',
    number: '05',
    title: 'Agentic Delivery Orchestration Platform',
    client: 'Internal: Firm-wide flagship',
    dateRange: 'Apr 2025 to Jul 2025',
    dateStart: '2025-04',
    dateEnd: '2025-07',
    role: 'Engineering Pod Contributor · Feature Launch + DevOps',
    oneLiner: 'A firm-wide flagship that autonomously plans, prioritizes, and orchestrates delivery.',
    description:
      'Built a firm-wide internal flagship AI platform that autonomously plans, prioritizes, and orchestrates enterprise project delivery, with native integrations into Jira boards and team collaboration tools via MCP-based tool use. Contributed across two engineering pods.',
    bullets: [
      'Contributed to multi-agent orchestration logic across planning, prioritization, and execution phases.',
      'Built MCP-based tool integrations to Jira and collaboration platforms.',
      'Worked across two pods: feature launch (user-facing capabilities) and DevOps (platform reliability).',
    ],
    tags: ['MCP', 'Multi-Agent', 'Jira Integration', 'Internal Flagship'],
    vizType: 'multi-agent-graph',
    featured: true,
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Experience timeline
// ─────────────────────────────────────────────────────────────────────────────

export const experience: readonly ExperienceEntry[] = [
  {
    id: 'pwc-associate',
    title: 'Associate, Agentic AI Engineering: Data & GenAI',
    company: 'PwC',
    location: 'Bengaluru, India',
    dateRange: 'Aug 2025 to present',
    dateStart: '2025-08',
    dateEnd: 'present',
    bullets: [
      'Lead AI engineer across multiple client and internal engagements; design and ship production-grade agentic AI systems on AWS and Azure.',
      'Maintained 95%+ utilization across 5 concurrent engagements.',
      'Recognized top performer: 1st place AI Immersion Hackathon, 2nd place Generative AI Team Hackathon.',
    ],
  },
  {
    id: 'pwc-advisory-intern',
    title: 'Advisory Intern: Data Analytics & AI',
    company: 'PwC',
    location: 'Bengaluru, India',
    dateRange: 'Feb 2025 to Aug 2025',
    dateStart: '2025-02',
    dateEnd: '2025-08',
    bullets: [
      'Joined the AI Foundations track delivering agentic AI compliance, automation, and orchestration solutions for enterprise clients.',
      'Promoted to Associate based on technical contribution and client-facing delivery impact.',
    ],
  },
  {
    id: 'pwc-apprentice',
    title: 'Apprentice: Analytics Insights Launchpad',
    company: 'PwC',
    location: 'Remote (while in college)',
    dateRange: 'Feb 2024 to Jul 2024',
    dateStart: '2024-02',
    dateEnd: '2024-07',
    bullets: [
      'Selected for a 6-month accelerator program in data analytics and AI.',
      'Contributed to early GenAI prototypes and BI workstreams alongside senior consultants.',
    ],
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Skills
// ─────────────────────────────────────────────────────────────────────────────

export const skills: readonly SkillGroup[] = [
  {
    id: 'ai',
    label: 'Generative & Agentic AI',
    items: [
      'AI scaffolding',
      'Agent workflows',
      'Tool calling',
      'Plugins',
      'RAG',
      'LangGraph',
      'LangChain',
      'MCP',
      'A2A',
      'ADK',
      'Transformers',
      'Fine-tuning',
      'Prompt engineering',
      'Vector databases',
      'n8n',
      'Glean',
      'Dify',
      'Crew AI',
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud, DevOps & Engineering',
    items: [
      'AWS EKS',
      'AWS ECR',
      'AWS Bedrock',
      'AWS RDS',
      'AWS S3',
      'Azure Foundry',
      'Azure AI Search',
      'Azure DevOps',
      'GCP Vertex AI',
      'Kubernetes',
      'Docker',
      'CI/CD',
      'FastAPI',
      'Python',
      'PostgreSQL',
    ],
  },
  {
    id: 'data',
    label: 'Data Science & ML',
    items: [
      'ML/DL pipelines',
      'Time-series forecasting',
      'Regression',
      'Statistical modeling',
      'Reinforcement learning',
      'Clustering',
    ],
  },
] as const;

// The smaller, opinionated subset that scrolls in the marquee strip.
export const marqueeSkills: readonly string[] = [
  'LangGraph',
  'MCP',
  'A2A',
  'ADK',
  'Glean',
  'n8n',
  'Dify',
  'Crew AI',
  'AWS EKS',
  'Azure Foundry',
  'Vertex AI',
  'Claude',
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Education + Certifications + Achievements
// ─────────────────────────────────────────────────────────────────────────────

export const education = {
  degree: 'B.Tech, Computer Science',
  institution: 'Manipal University Jaipur',
  location: 'Jaipur, Rajasthan, India',
  dateRange: '2021 to 2025',
} as const;

export const certifications: readonly Certification[] = [
  {
    id: 'azure-ai-102',
    name: 'Microsoft Azure AI Engineer Associate',
    abbreviation: 'AI-102',
    issuer: 'Microsoft',
    verifyUrl:
      'https://learn.microsoft.com/en-us/users/pulkitkohli-5508/credentials/e780933eb47012e1',
  },
  {
    id: 'claude-certified-architect',
    name: 'Claude Certified Architect: Foundations',
    abbreviation: 'CCA-F',
    issuer: 'Anthropic',
    verifyUrl: 'https://verify.skilljar.com/c/hdaxwobb4vvv',
  },
] as const;

export const achievements: readonly Achievement[] = [
  {
    id: 'enterprise-conversion',
    label: 'Enterprise client conversion',
    detail: 'Contributed to a new enterprise client now serviced end-to-end from offshore delivery centres.',
  },
  {
    id: 'utilization',
    label: '95%+ utilization (top-of-cohort)',
    detail: 'Across 5 concurrent enterprise-client engagements.',
  },
  {
    id: 'demos',
    label: '3 agentic AI demos delivered',
    detail: '1 client-facing + 2 partner-facing.',
  },
  {
    id: 'hackathon-1st',
    label: '1st place: Firm-wide AI Immersion Hackathon',
  },
  {
    id: 'hackathon-2nd',
    label: '2nd place: Generative AI Team Hackathon',
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Client reach — for the Cobe globe
// ─────────────────────────────────────────────────────────────────────────────

export const clientLocations: readonly ClientLocation[] = [
  { city: 'Bengaluru',     country: 'India',         region: 'home', lat: 12.9716, lng:  77.5946 },
  { city: 'New York',      country: 'United States', region: 'us',   lat: 40.7128, lng: -74.0060 },
  { city: 'San Francisco', country: 'United States', region: 'us',   lat: 37.7749, lng: -122.4194 },
  { city: 'Houston',       country: 'United States', region: 'us',   lat: 29.7604, lng: -95.3698 },
  { city: 'London',        country: 'United Kingdom',region: 'eu',   lat: 51.5074, lng:  -0.1278 },
  { city: 'Frankfurt',     country: 'Germany',       region: 'eu',   lat: 50.1109, lng:   8.6821 },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Navigation
// ─────────────────────────────────────────────────────────────────────────────

export const navigation = [
  { id: 'about',        label: 'About',        href: '#about' },
  { id: 'agent',        label: 'Agent',        href: '#agent' },
  { id: 'projects',     label: 'Projects',     href: '#projects' },
  { id: 'architecture', label: 'Architecture', href: '#architecture' },
  { id: 'experience',   label: 'Experience',   href: '#experience' },
  { id: 'credentials',  label: 'Credentials',  href: '#credentials' },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Suggested chat prompts (shown as chips above the agent input)
// ─────────────────────────────────────────────────────────────────────────────

export const suggestedPrompts: readonly SuggestedPrompt[] = [
  {
    label: 'What did you build for the energy client?',
    prompt: 'What did you build for the US energy company?',
  },
  {
    label: 'How do you use MCP?',
    prompt: 'How have you used MCP in production? Give me concrete examples.',
  },
  {
    label: 'Are you available for FDE roles?',
    prompt: 'Are you available for Forward Deployed Engineer or Staff AI Engineer roles?',
  },
  {
    label: 'Walk me through your stack.',
    prompt: 'Walk me through your full production stack across the projects you have shipped.',
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
//  Helpers — used by both UI and MCP tools
// ─────────────────────────────────────────────────────────────────────────────

export function getProjectById(id: ProjectId): Project | undefined {
  return projects.find((p) => p.id === id);
}

export function getFeaturedProjects(): readonly Project[] {
  return projects.filter((p) => p.featured);
}

/**
 * Structured resume summary — exactly what the `getResume` MCP tool returns.
 * Keep this lean: it's serialized into a tool result and consumed by the LLM.
 */
export function getResumeSummary() {
  return {
    name: personal.name,
    title: personal.title,
    location: personal.location,
    currentRole: personal.currentRole,
    summary: personal.summary,
    experience: experience.map((e) => ({
      title: e.title,
      company: e.company,
      dateRange: e.dateRange,
    })),
    projects: projects.map((p) => ({
      id: p.id,
      title: p.title,
      client: p.client,
      dateRange: p.dateRange,
      role: p.role,
      oneLiner: p.oneLiner,
      tags: p.tags,
    })),
    education,
    certifications: certifications.map((c) => ({
      name: c.name,
      issuer: c.issuer,
      verifyUrl: c.verifyUrl,
    })),
    skills: skills.map((g) => ({ group: g.label, items: g.items })),
  } as const;
}
