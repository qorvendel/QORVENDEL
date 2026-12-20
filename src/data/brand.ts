export const BRAND = {
  name: 'QORVENDEL',
  tagline: 'POWERING THE NEXT ERA',
  companyType: 'Global Technology Company (proposed)',
  positioning: 'Premium All-in-One Technology Corporation',
  heroHeading: 'Engineering the Future. Powering the Next Era.',
  heroSupporting:
    'Building innovative digital solutions, intelligent software and next-generation technologies for a connected world.',
  contact: {
    email: 'qorvandel@gmail.com',
    emailNote: 'Official company contact for business and general enquiries.',
  },
  transparencyNotice:
    'QORVENDEL is currently a proposed global technology company in its planning phase. Its eight divisions, product categories, research directions, and career opportunities represent planned long-term initiatives and are not represented as currently operational entities.',
} as const;

export interface NavItem {
  label: string;
  path: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Divisions', path: '/divisions' },
  { label: 'Products', path: '/products' },
  { label: 'Services', path: '/services' },
  { label: 'Research', path: '/research' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact', path: '/contact' },
];

export type DivisionCluster = 'Intelligence' | 'Platforms' | 'Infrastructure' | 'Frontier';

export interface Division {
  id: string;
  code: string;
  name: string;
  shortName: string;
  domain: string;
  cluster: DivisionCluster;
  status: 'PLANNED';
  summary: string;
  mandate: string;
  focusAreas: readonly string[];
  accent: 'cyan' | 'gold' | 'platinum';
}

export const DIVISIONS: readonly Division[] = [
  {
    id: 'ai',
    code: 'DIV-01',
    name: 'QORVENDEL AI',
    shortName: 'AI',
    domain: 'Artificial Intelligence & Machine Learning',
    cluster: 'Intelligence',
    status: 'PLANNED',
    summary:
      'Planned division dedicated to applied machine learning, intelligent workflows, reasoning systems, and responsible model integration.',
    mandate:
      'Establish practical, transparent, and safety-conscious artificial intelligence capabilities engineered to augment decision-making and software systems.',
    focusAreas: [
      'Applied machine learning pipelines',
      'Enterprise AI workflow integration',
      'Evaluation, reliability & safety frameworks',
      'Decision-support architectures',
    ],
    accent: 'cyan',
  },
  {
    id: 'software',
    code: 'DIV-02',
    name: 'QORVENDEL SOFTWARE',
    shortName: 'SOFTWARE',
    domain: 'SaaS & Enterprise Software',
    cluster: 'Platforms',
    status: 'PLANNED',
    summary:
      'Planned division focused on multi-tenant SaaS architectures, operational business platforms, and dependable enterprise software systems.',
    mandate:
      'Design maintainable, scalable software products engineered for clarity, long-term reliability, and seamless organizational workflows.',
    focusAreas: [
      'Multi-tenant SaaS architecture',
      'Enterprise workflow platforms',
      'API-first software ecosystems',
      'Modular business tooling',
    ],
    accent: 'platinum',
  },
  {
    id: 'digital',
    code: 'DIV-03',
    name: 'QORVENDEL DIGITAL',
    shortName: 'DIGITAL',
    domain: 'Web & Mobile Development',
    cluster: 'Platforms',
    status: 'PLANNED',
    summary:
      'Planned division crafting responsive web applications, cross-platform mobile experiences, and human-centered digital interfaces.',
    mandate:
      'Deliver resilient, accessible, and performance-driven digital experiences across modern browsers and mobile devices.',
    focusAreas: [
      'Modern web application engineering',
      'Cross-platform & native mobile architecture',
      'Design systems & UI engineering',
      'Performance & accessibility standards',
    ],
    accent: 'cyan',
  },
  {
    id: 'cloud',
    code: 'DIV-04',
    name: 'QORVENDEL CLOUD',
    shortName: 'CLOUD',
    domain: 'Cloud Computing & DevOps',
    cluster: 'Infrastructure',
    status: 'PLANNED',
    summary:
      'Planned division addressing resilient cloud architecture, automated delivery pipelines, observability, and operational scalability.',
    mandate:
      'Build repeatable infrastructure patterns and automated DevOps workflows designed for high resilience and cost-aware scaling.',
    focusAreas: [
      'Cloud-native architectural patterns',
      'CI/CD automation & release engineering',
      'Infrastructure-as-code governance',
      'Observability & reliability engineering',
    ],
    accent: 'platinum',
  },
  {
    id: 'cyber',
    code: 'DIV-05',
    name: 'QORVENDEL CYBER',
    shortName: 'CYBER',
    domain: 'Cybersecurity',
    cluster: 'Infrastructure',
    status: 'PLANNED',
    summary:
      'Planned division centering on security-by-design engineering, threat modeling, identity resilience, and data protection standards.',
    mandate:
      'Embed defense-in-depth practices, clear access governance, and rigorous privacy hygiene across every future QORVENDEL platform.',
    focusAreas: [
      'Security-by-design architecture reviews',
      'Identity & access control models',
      'Secure software lifecycle practices',
      'Data protection & resilience planning',
    ],
    accent: 'gold',
  },
  {
    id: 'robotics',
    code: 'DIV-06',
    name: 'QORVENDEL ROBOTICS',
    shortName: 'ROBOTICS',
    domain: 'Robotics & Automation',
    cluster: 'Frontier',
    status: 'PLANNED',
    summary:
      'Planned long-horizon division exploring intelligent automation, embedded control systems, and human-safe cyber-physical engineering.',
    mandate:
      'Evaluate foundational automation architectures bridging software intelligence with dependable physical and industrial systems.',
    focusAreas: [
      'Software-defined automation workflows',
      'Sensor & telemetry integration concepts',
      'Control systems & simulation modeling',
      'Human-safe operational design',
    ],
    accent: 'gold',
  },
  {
    id: 'research',
    code: 'DIV-07',
    name: 'QORVENDEL RESEARCH',
    shortName: 'RESEARCH',
    domain: 'Research & Development',
    cluster: 'Frontier',
    status: 'PLANNED',
    summary:
      'Planned R&D division focused on foundational experimentation, emerging computing paradigms, and cross-division technical exploration.',
    mandate:
      'Investigate long-term scientific and engineering questions to inform disciplined architectural decisions across QORVENDEL.',
    focusAreas: [
      'Exploratory computing architectures',
      'Cross-domain system interoperability',
      'Reliability & verification research',
      'Responsible technology evaluation',
    ],
    accent: 'cyan',
  },
  {
    id: 'systems',
    code: 'DIV-08',
    name: 'QORVENDEL SYSTEMS',
    shortName: 'SYSTEMS',
    domain: 'IT Infrastructure & Integration',
    cluster: 'Infrastructure',
    status: 'PLANNED',
    summary:
      'Planned division dedicated to end-to-end systems integration, enterprise connectivity, and unified technical foundations.',
    mandate:
      'Harmonize diverse hardware, software, and network environments into coherent, maintainable operational backbones.',
    focusAreas: [
      'Enterprise systems integration',
      'Data exchange & middleware architecture',
      'Unified infrastructure planning',
      'Lifecycle maintainability & documentation',
    ],
    accent: 'platinum',
  },
];

export interface ProductCategory {
  id: string;
  code: string;
  name: string;
  status: 'COMING SOON';
  scope: string;
  description: string;
  intendedCapabilities: readonly string[];
  alignment: string;
  stageLabel: string;
}

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  {
    id: 'ai-powered-tools',
    code: 'PRD-01',
    name: 'AI-Powered Tools',
    status: 'COMING SOON',
    scope: 'Intelligent Utilities & Assistance',
    description:
      'Future software utilities built to streamline analysis, synthesis, and repetitive operational workflows using transparent, controllable AI systems.',
    intendedCapabilities: [
      'Workflow-specific intelligent assistants',
      'Structured data extraction & summarization',
      'Human-in-the-loop review interfaces',
      'Model-agnostic integration design',
    ],
    alignment: 'Aligned with QORVENDEL AI (planned)',
    stageLabel: 'Concept & Architecture Planning',
  },
  {
    id: 'business-software',
    code: 'PRD-02',
    name: 'Business Software',
    status: 'COMING SOON',
    scope: 'Operational Clarity & Execution',
    description:
      'Upcoming business applications designed to simplify core operational processes with structured data models, clean reporting, and minimal friction.',
    intendedCapabilities: [
      'Modular operational dashboards',
      'Role-based access & audit readiness',
      'Document & process lifecycle tracking',
      'Interoperable export & API layers',
    ],
    alignment: 'Aligned with QORVENDEL SOFTWARE (planned)',
    stageLabel: 'Requirements & Blueprinting',
  },
  {
    id: 'saas-platforms',
    code: 'PRD-03',
    name: 'SaaS Platforms',
    status: 'COMING SOON',
    scope: 'Scalable Cloud-Native Products',
    description:
      'Planned subscription-ready cloud platforms built on resilient multi-tenant foundations, modern interfaces, and predictable lifecycle maintenance.',
    intendedCapabilities: [
      'Multi-tenant isolation & reliability',
      'Self-service onboarding experiences',
      'Accessible web & mobile parity',
      'Security-first authentication foundations',
    ],
    alignment: 'Aligned with QORVENDEL SOFTWARE & CLOUD (planned)',
    stageLabel: 'Pre-Development Planning',
  },
  {
    id: 'enterprise-solutions',
    code: 'PRD-04',
    name: 'Enterprise Solutions',
    status: 'COMING SOON',
    scope: 'Connected Organizational Systems',
    description:
      'Future enterprise-grade solutions engineered to integrate across complex IT landscapes while upholding rigorous governance, security, and adaptability.',
    intendedCapabilities: [
      'Standards-based system integration',
      'Governance & compliance-ready architecture',
      'High-reliability deployment topologies',
      'Long-term technical documentation & support planning',
    ],
    alignment: 'Aligned with QORVENDEL SYSTEMS & CYBER (planned)',
    stageLabel: 'Strategic Scoping',
  },
];

export interface ServiceItem {
  id: string;
  code: string;
  name: string;
  shortDescription: string;
  overview: string;
  deliverables: readonly string[];
  approach: readonly string[];
}

/* STRICTLY ONLY THESE FOUR SERVICES */
export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'client-projects',
    code: 'SRV-01',
    name: 'Client Projects',
    shortDescription:
      'Structured end-to-end delivery for custom digital initiatives, shaped from discovery through clean technical handoff.',
    overview:
      'Planned engagement track focused on turning clearly defined business requirements into cohesive, well-engineered digital systems with disciplined scope management, transparent milestones, and maintainable documentation.',
    deliverables: [
      'Technical discovery & architecture blueprint',
      'Iterative milestone-based implementation',
      'Quality verification & responsive testing',
      'Structured code handoff & documentation',
    ],
    approach: ['Discovery', 'Architecture', 'Engineering', 'Verification'],
  },
  {
    id: 'web-development',
    code: 'SRV-02',
    name: 'Web Development',
    shortDescription:
      'Responsive, fast, and accessible corporate websites, web platforms, and interactive front-end systems.',
    overview:
      'Modern web engineering built around semantic architecture, clean TypeScript foundations, responsive layouts across desktop and mobile, SEO readiness, and deliberate visual polish.',
    deliverables: [
      'Responsive web application & corporate sites',
      'Reusable UI component & design systems',
      'Performance & Core Web Vitals optimization',
      'Accessible, SEO-friendly page structures',
    ],
    approach: ['Interface System', 'Frontend Engineering', 'Accessibility', 'Optimization'],
  },
  {
    id: 'mobile-app-development',
    code: 'SRV-03',
    name: 'Mobile App Development',
    shortDescription:
      'Cohesive mobile experiences designed for smooth interaction, offline resilience, and cross-platform consistency.',
    overview:
      'Application development centered on intuitive navigation, dependable state management, clean API synchronization, and visual fidelity across tablet and smartphone screen classes.',
    deliverables: [
      'User flow & mobile interaction design',
      'Cross-platform mobile application builds',
      'API integration & state synchronization',
      'Device responsiveness & release readiness',
    ],
    approach: ['UX Flows', 'App Architecture', 'Integration', 'Quality Assurance'],
  },
  {
    id: 'ai-integration',
    code: 'SRV-04',
    name: 'AI Integration',
    shortDescription:
      'Practical integration of intelligent capabilities into software workflows with clear guardrails and human oversight.',
    overview:
      'Thoughtful adoption of modern AI capabilities inside digital products and internal workflows—prioritizing clear evaluation criteria, privacy awareness, graceful fallbacks, and measurable utility over novelty.',
    deliverables: [
      'Use-case feasibility & workflow mapping',
      'Intelligent feature & API integration',
      'Prompt, output validation & fallback handling',
      'Human review & safety guardrail design',
    ],
    approach: ['Feasibility', 'Integration Design', 'Guardrails', 'Evaluation'],
  },
];

export interface CoreValue {
  index: string;
  name: string;
  summary: string;
  principle: string;
}

export const CORE_VALUES: readonly CoreValue[] = [
  {
    index: '01',
    name: 'Excellence',
    summary:
      'Disciplined engineering, thoughtful craftsmanship, and uncompromising attention to detail in every system we design.',
    principle: 'Favor durable quality over rushed output.',
  },
  {
    index: '02',
    name: 'Innovation',
    summary:
      'Pursuing meaningful technical progress that solves concrete human and organizational challenges rather than chasing trends.',
    principle: 'Build what lasts, not merely what is loud.',
  },
  {
    index: '03',
    name: 'Integrity',
    summary:
      'Communicating transparently about what exists today, what is planned tomorrow, and every commitment we make.',
    principle: 'Clarity and honesty before hype.',
  },
  {
    index: '04',
    name: 'Security',
    summary:
      'Treating privacy, resilience, and defense-in-depth as foundational architectural requirements from day one.',
    principle: 'Trust is engineered into every layer.',
  },
  {
    index: '05',
    name: 'Customer Focus',
    summary:
      'Designing interfaces, platforms, and solutions around clarity, accessibility, and genuine operational value for users.',
    principle: 'Technology succeeds only when it serves people.',
  },
  {
    index: '06',
    name: 'Global Collaboration',
    summary:
      'Building inclusive standards, clear documentation, and interoperable architectures ready for a connected world.',
    principle: 'Coherent systems thrive across borders.',
  },
];

export interface ResearchTrack {
  id: string;
  code: string;
  title: string;
  category: 'AI Systems' | 'Software Foundations' | 'Security & Trust' | 'Automation';
  status: 'EXPLORATORY';
  summary: string;
  guidingQuestions: readonly string[];
}

export const RESEARCH_TRACKS: readonly ResearchTrack[] = [
  {
    id: 'reliable-ai',
    code: 'RES-01',
    title: 'Reliable & Interpretable AI Workflows',
    category: 'AI Systems',
    status: 'EXPLORATORY',
    summary:
      'Investigating architectural patterns that make applied machine learning components predictable, auditable, and straightforward to validate in production environments.',
    guidingQuestions: [
      'How should fallback paths behave when probabilistic outputs fall below confidence thresholds?',
      'Which lightweight evaluation harnesses catch drift before end users experience degradation?',
      'How can interfaces communicate model uncertainty calmly and clearly?',
    ],
  },
  {
    id: 'modular-systems',
    code: 'RES-02',
    title: 'Composable Enterprise & SaaS Foundations',
    category: 'Software Foundations',
    status: 'EXPLORATORY',
    summary:
      'Studying clean boundary design, API stability contracts, and multi-tenant data isolation models suited to long-lived software platforms.',
    guidingQuestions: [
      'Where should strict modularity yield to simplicity in early-stage platform cores?',
      'How can shared design systems keep web and mobile surfaces coherent over years of iteration?',
      'What documentation practices minimize architectural drift across cross-functional teams?',
    ],
  },
  {
    id: 'zero-trust-architecture',
    code: 'RES-03',
    title: 'Security-by-Design & Privacy Resilience',
    category: 'Security & Trust',
    status: 'EXPLORATORY',
    summary:
      'Exploring pragmatic threat-modeling workflows, least-privilege access patterns, and minimal-data collection architectures for modern connected applications.',
    guidingQuestions: [
      'How can privacy guarantees be encoded as verifiable software defaults rather than policy afterthoughts?',
      'Which identity and key-management patterns scale cleanly without fragile operational complexity?',
      'How should systems remain observable while protecting sensitive user payloads?',
    ],
  },
  {
    id: 'human-safe-automation',
    code: 'RES-04',
    title: 'Human-Safe Software & Physical Automation',
    category: 'Automation',
    status: 'EXPLORATORY',
    summary:
      'Examining simulation-first development concepts and deterministic safety boundaries for future cyber-physical and operational automation systems.',
    guidingQuestions: [
      'How can software supervision layers guarantee graceful human override at every state transition?',
      'What telemetry schemas best support diagnostics across heterogeneous hardware environments?',
      'Where does deterministic logic outperform adaptive models in safety-critical loops?',
    ],
  },
];

export interface CareerPillar {
  code: string;
  title: string;
  description: string;
}

export const FUTURE_DISCIPLINES: readonly CareerPillar[] = [
  {
    code: 'TRK-01',
    title: 'Software & Platform Engineering',
    description:
      'Future tracks covering frontend architecture, distributed backend systems, API design, and maintainable SaaS foundations.',
  },
  {
    code: 'TRK-02',
    title: 'Applied AI & Research',
    description:
      'Planned roles centered on machine learning engineering, evaluation methodologies, and pragmatic R&D exploration.',
  },
  {
    code: 'TRK-03',
    title: 'Product Design & User Experience',
    description:
      'Design systems, interaction architecture, accessibility engineering, and disciplined visual communication.',
  },
  {
    code: 'TRK-04',
    title: 'Cloud, Security & Integration',
    description:
      'Long-term opportunities in resilient infrastructure, defense-in-depth engineering, and enterprise systems connectivity.',
  },
];

export const GROWTH_PRINCIPLES: readonly CareerPillar[] = [
  {
    code: 'GRW-01',
    title: 'Craft Before Titles',
    description:
      'A planned culture that values clear thinking, reliable execution, and deep technical mastery over performative hierarchy.',
  },
  {
    code: 'GRW-02',
    title: 'Cross-Division Mobility',
    description:
      'As future divisions mature, contributors will be encouraged to understand neighboring domains across software, AI, design, and systems.',
  },
  {
    code: 'GRW-03',
    title: 'Written Clarity & Ownership',
    description:
      'Asynchronous-friendly communication, well-scoped initiatives, and direct accountability suited for global collaboration.',
  },
];
