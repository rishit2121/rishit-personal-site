/**
 * Every word on the site lives here. Edit this file, not the components.
 * Content is taken from the resume (public/resume.pdf).
 */

export const site = {
  name: "Rishit Agrawal",
  url: "https://rishit.dev",
  school: "UC Berkeley",
  degree: "B.A. Computer Science & Data Science",
  gradYear: "2029",
  location: "Berkeley, CA",
  timezone: "America/Los_Angeles",
  email: "rishit.agrawal@berkeley.edu",
  github: "https://github.com/rishit2121",
  linkedin: "https://www.linkedin.com/in/rishit-agrawal-8b21732a6/",
  resume: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/resume.pdf`,
  summary:
    "I build AI systems and the infrastructure under them, from a security gateway for AI agents to a platform that served 100,000+ students. I also research ML and malware detection.",
} as const

export const upNext = {
  company: "Mercor",
  url: "https://mercor.com",
  role: "Member of Technical Staff Intern",
  term: "Summer 2027",
} as const

export type Role = {
  company: string
  role: string
  period: string
  place?: string
  points: string[]
  upcoming?: boolean
}

export const experience: Role[] = [
  {
    company: "Mercor",
    role: "Member of Technical Staff Intern",
    period: "Summer 2027",
    points: [],
    upcoming: true,
  },
  {
    company: "Trident, UC Berkeley",
    role: "Undergraduate Researcher with Rebecca Saul",
    period: "Oct 2026 – Present",
    points: [
      "Detecting malware by clustering embeddings of behavioral reports into rules.",
      "Built a majority-vote pipeline (cluster matching, LLM analysis, decision tree) that beat every baseline and cut false positives significantly.",
      "Reproduced decision tree and CNN models from prior papers as Trident's baselines.",
    ],
  },
  {
    company: "Cookr",
    role: "Co-founder & Software Engineer",
    period: "Jul 2024 – Mar 2026",
    points: [
      "Built a React/Node.js platform that turns student notes into short-form content with LLM and RAG pipelines on Supabase.",
      "Ran the API on EC2 behind a load balancer with scoring offloaded to Lambda, serving 100,000+ users and $30K+ in Stripe subscription revenue.",
      "Led R&D with UIUC Professor ChengXiang Zhai on LLMs for educational image generation. Startup World Cup Regional Winner.",
    ],
  },
  {
    company: "Deepvista",
    role: "Software Engineer Intern",
    period: "Jun 2025 – Nov 2025",
    points: [
      "Built founder chat-history backend services in Python and JavaScript on Supabase, cutting retrieval times by 70%.",
      "Led Babbage, an email automation pipeline driven by Pipedream and LLM decision logic.",
      "Tracked down latency spikes and production bugs, and streamlined founder onboarding.",
    ],
  },
  {
    company: "San Jose State University",
    role: "Cybersecurity Researcher",
    period: "Jun 2023 – Aug 2025",
    points: [
      "Three published papers on machine learning for security (see Research).",
      "Ran 92 ML experiments across 8 models and 8 malware-to-image techniques; classified chatbot vs. human text across 1M+ samples at >99% accuracy.",
    ],
  },
]

export type Project = {
  name: string
  tagline: string
  period?: string
  description: string
  stack: string[]
  award?: string
  href: string
}

export const projects: Project[] = [
  {
    name: "Crictasy",
    tagline: "Real-time fantasy cricket",
    period: "Nov 2026 – Present",
    description:
      "Private leagues with live snake drafts, trades and leaderboards that update during matches. A Go and PostgreSQL backend scores live scorecards and pushes changes over WebSockets, and the React frontend renders an interactive 3D cricket field.",
    stack: ["Go", "React", "TypeScript", "PostgreSQL", "Three.js", "Python"],
    href: "https://crictasy.netlify.app",
  },
  {
    name: "Authority",
    tagline: "Security gateway for AI agents",
    period: "2026 – Present",
    description:
      "Solves for the minimum permission scope a task needs with integer linear programming, and compiles task contracts that block calls triggered by prompt injection. Vector search over past runs flags recurring risks before a call is authorized.",
    stack: ["Python", "Supabase", "OpenTelemetry", "Neo4j", "LangChain"],
    award: "1st place, AWS CyberDefense Hackathon",
    href: "https://github.com/rishit2121/authority",
  },
  {
    name: "Talkode",
    tagline: "AI technical interviews",
    period: "2026",
    description:
      "Runs live voice interviews over real codebases and writes recruiter reports. Deepgram streaming STT, GPT-4o and Redis-cached state keep follow-ups low-latency; Judge0 runs sandboxed coding challenges with auto-generated tests.",
    stack: ["Next.js", "FastAPI", "Redis", "Supabase", "GPT-4o", "Deepgram", "Judge0"],
    href: "https://talkode.netlify.app",
  },
]

export const research = [
  {
    title: "Trident: Improving Malware Detection with LLMs and Behavioral Features",
    venue: "arXiv preprint, 2026",
    detail: "With Rebecca Saul and David Wagner at Berkeley. LLM-generated behavioral rules, a decision tree and direct LLM analysis, combined by majority vote.",
    href: "https://arxiv.org/abs/2605.00297",
  },
  {
    title: "A Comparison of Selected Image Transformation Techniques for Malware Classification",
    venue: "ICISSP 2026",
    detail: "8 malware-to-image techniques compared across 92 experiments and 8 models.",
    href: "https://arxiv.org/abs/2509.10838",
  },
  {
    title: "On the Steganographic Capacity of Selected Learning Models",
    venue: "Springer, 2025",
    detail: "How many bits of trained model weights can be overwritten before accuracy drops.",
    href: "https://doi.org/10.1007/978-3-031-83157-7_16",
  },
  {
    title: "Distinguishing Chatbot from Human",
    venue: "Springer, 2025",
    detail: "1M+ samples, 4 embeddings, 6 ML/DL models, >99% accuracy.",
    href: "https://doi.org/10.1007/978-3-031-83157-7_19",
  },
] as const

export const researchBook = "Machine Learning, Deep Learning, and AI for Cybersecurity"

export const awards = [
  "AWS Builder Loft CyberDefense Hackathon, 1st place",
  "Grammarly Hackathon, 2nd place",
  "Startup World Cup, Regional Winner",
  "USACO Silver",
  "AMC 10 Honor Roll, AIME Qualifier",
  "Congressional App Challenge Finalist (×2)",
] as const
