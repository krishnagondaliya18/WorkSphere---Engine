import type {
  EmploymentType,
  JobPostingRecord,
  OrganizationRecord,
  PublicProfileRecord,
  WorkMode,
} from '@/shared/types/workspace';

interface CompanySeedSpec {
  id: string;
  name: string;
  slug: string;
  industry: string;
  location: string;
  size: string;
  website: string;
  description: string;
}

const COMPANY_SPECS: CompanySeedSpec[] = [
  {
    id: 'org-novafin-002',
    name: 'NovaFin Technologies',
    slug: 'novafin-technologies',
    industry: 'FinTech & Digital Banking',
    location: 'Mumbai & Bengaluru, India',
    size: '200-1,000 Employees',
    website: 'https://novafin.example.com',
    description:
      'Building real-time UPI payment rails, credit underwriting engines, and treasury APIs for modern Indian enterprises.',
  },
  {
    id: 'org-cloudpulse-003',
    name: 'CloudPulse Systems',
    slug: 'cloudpulse-systems',
    industry: 'Cloud Infrastructure & DevOps',
    location: 'Pune, India',
    size: '50-200 Employees',
    website: 'https://cloudpulse.example.com',
    description:
      'Observability, Kubernetes automation, and distributed tracing tools trusted by fast-growing SaaS teams.',
  },
  {
    id: 'org-velocart-004',
    name: 'VeloCart Commerce',
    slug: 'velocart-commerce',
    industry: 'E-Commerce & Supply Chain',
    location: 'Bengaluru, India',
    size: '200-1,000 Employees',
    website: 'https://velocart.example.com',
    description:
      'Powering D2C storefronts, hyperlocal inventory fulfillment, and AI product recommendations across 40+ cities.',
  },
  {
    id: 'org-aetherai-005',
    name: 'Aether AI Labs',
    slug: 'aether-ai-labs',
    industry: 'Applied AI & Computer Vision',
    location: 'Hyderabad & Remote, India',
    size: '50-200 Employees',
    website: 'https://aetherai.example.com',
    description:
      'Enterprise LLM orchestration, geospatial imagery intelligence, and document workflow automation.',
  },
  {
    id: 'org-shieldgrid-006',
    name: 'ShieldGrid Security',
    slug: 'shieldgrid-security',
    industry: 'Cybersecurity & Fraud Prevention',
    location: 'Gurugram, India',
    size: '50-200 Employees',
    website: 'https://shieldgrid.example.com',
    description:
      'Zero-trust identity verification, API threat detection, and compliance automation for regulated industries.',
  },
  {
    id: 'org-medbridge-007',
    name: 'MedBridge HealthTech',
    slug: 'medbridge-healthtech',
    industry: 'Healthcare & Telemedicine',
    location: 'Chennai & Bengaluru, India',
    size: '200-1,000 Employees',
    website: 'https://medbridge.example.com',
    description:
      'Connecting hospitals, diagnostics labs, and patients with digital health records and teleconsultation.',
  },
  {
    id: 'org-eduspark-008',
    name: 'EduSpark Learning',
    slug: 'eduspark-learning',
    industry: 'EdTech & Skill Platforms',
    location: 'Ahmedabad & Surat, India',
    size: '50-200 Employees',
    website: 'https://eduspark.example.com',
    description:
      'Interactive coding bootcamps, placement readiness assessments, and live mentorship for college students.',
  },
  {
    id: 'org-logitrack-009',
    name: 'LogiTrack Mobility',
    slug: 'logitrack-mobility',
    industry: 'Logistics & Fleet Tech',
    location: 'Surat & Pune, India',
    size: '50-200 Employees',
    website: 'https://logitrack.example.com',
    description:
      'Route optimization, live GPS telemetry, and automated warehouse dispatch for B2B freight networks.',
  },
  {
    id: 'org-quantedge-010',
    name: 'QuantEdge Analytics',
    slug: 'quantedge-analytics',
    industry: 'Data Engineering & BI',
    location: 'Bengaluru, India',
    size: '50-200 Employees',
    website: 'https://quantedge.example.com',
    description:
      'Real-time customer analytics, ETL pipelines, and predictive revenue intelligence platforms.',
  },
  {
    id: 'org-pixelforge-011',
    name: 'PixelForge Studios',
    slug: 'pixelforge-studios',
    industry: 'Design Systems & Product Engineering',
    location: 'Remote (India)',
    size: '1-50 Employees',
    website: 'https://pixelforge.example.com',
    description:
      'Crafting high-conversion web applications, interactive UI libraries, and mobile experiences for startups.',
  },
  {
    id: 'org-greenvolt-012',
    name: 'GreenVolt Energy',
    slug: 'greenvolt-energy',
    industry: 'CleanTech & EV Infrastructure',
    location: 'Pune & Ahmedabad, India',
    size: '200-1,000 Employees',
    website: 'https://greenvolt.example.com',
    description:
      'Smart EV charging networks, IoT grid monitoring, and billing software across India.',
  },
  {
    id: 'org-payorbit-013',
    name: 'PayOrbit Payments',
    slug: 'payorbit-payments',
    industry: 'Payment Gateways & SaaS Billing',
    location: 'Mumbai, India',
    size: '200-1,000 Employees',
    website: 'https://payorbit.example.com',
    description:
      'Global subscription billing, automated GST invoicing, and multi-currency payouts for SaaS businesses.',
  },
  {
    id: 'org-infrastack-014',
    name: 'InfraStack Cloud',
    slug: 'infrastack-cloud',
    industry: 'Developer Tools & APIs',
    location: 'Remote (India)',
    size: '50-200 Employees',
    website: 'https://infrastack.example.com',
    description:
      'Serverless deployment pipelines, managed PostgreSQL hosting, and CI/CD developer productivity tools.',
  },
  {
    id: 'org-talenthive-015',
    name: 'TalentHive Solutions',
    slug: 'talenthive-solutions',
    industry: 'HR Tech & Enterprise Staffing',
    location: 'Hyderabad & Pune, India',
    size: '50-200 Employees',
    website: 'https://talenthive.example.com',
    description:
      'Helping technology companies hire vetted graduates, run campus drives, and streamline onboarding.',
  },
  {
    id: 'org-retailnexus-016',
    name: 'RetailNexus India',
    slug: 'retailnexus-india',
    industry: 'Retail SaaS & POS Systems',
    location: 'Ahmedabad & Mumbai, India',
    size: '200-1,000 Employees',
    website: 'https://retailnexus.example.com',
    description:
      'Omnichannel POS, loyalty engines, and ERP inventory workflows for 12,000+ retail stores.',
  },
];

export const EXTRA_ORGANIZATIONS: OrganizationRecord[] = COMPANY_SPECS.map((c, idx) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  industry: c.industry,
  website: c.website,
  location: c.location,
  size: c.size,
  description: c.description,
  allowPublicCareers: true,
  requireDailyReports: true,
  autoApproveExtensions: false,
  createdAt: `2026-08-${String((idx % 20) + 2).padStart(2, '0')}T09:00:00Z`,
}));

interface RoleTemplate {
  title: string;
  department: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salaryRange: string;
  experienceLevel: string;
  skills: string[];
  description: string;
}

const ROLE_TEMPLATES: RoleTemplate[] = [
  {
    title: 'Software Engineer Intern (Full-Stack)',
    department: 'Engineering',
    employmentType: 'Internship',
    workMode: 'Hybrid',
    salaryRange: '₹22,000 – ₹35,000 / month',
    experienceLevel: 'Students / Freshers (2025–2027 Batch)',
    skills: ['Java', 'React', 'TypeScript', 'SQL', 'Git'],
    description:
      'Collaborate with product engineers to build responsive React UI modules and REST APIs. Includes 1-on-1 mentorship and PPO opportunity.',
  },
  {
    title: 'Java Spring Boot Backend Developer',
    department: 'Backend Engineering',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    salaryRange: '₹6.5 LPA – ₹11 LPA',
    experienceLevel: '0–2 Years',
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Redis', 'REST APIs'],
    description:
      'Architect scalable microservices, write clean unit/integration tests, and optimize database performance for high-concurrency workloads.',
  },
  {
    title: 'Frontend React & TypeScript Engineer',
    department: 'Frontend Engineering',
    employmentType: 'Full-Time',
    workMode: 'Remote',
    salaryRange: '₹6 LPA – ₹10 LPA',
    experienceLevel: '0–2 Years',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'REST APIs'],
    description:
      'Build accessible, high-performance web applications, reusable component libraries, and real-time enterprise dashboards.',
  },
  {
    title: 'Python FastAPI & AI/ML Engineer',
    department: 'Applied AI',
    employmentType: 'Full-Time',
    workMode: 'Remote',
    salaryRange: '₹7.5 LPA – ₹13 LPA',
    experienceLevel: '0–3 Years',
    skills: ['Python', 'FastAPI', 'LangChain', 'PostgreSQL', 'Docker'],
    description:
      'Deploy LLM workflows, semantic search pipelines, and production inference APIs powering intelligent customer products.',
  },
  {
    title: 'Data Analyst & SQL Specialist',
    department: 'Data & Analytics',
    employmentType: 'Full-Time',
    workMode: 'On-site',
    salaryRange: '₹5 LPA – ₹8.5 LPA',
    experienceLevel: '0–2 Years',
    skills: ['SQL', 'PostgreSQL', 'Python', 'Power BI', 'Excel'],
    description:
      'Transform operational datasets into executive KPIs, cohort dashboards, and automated weekly business reports.',
  },
  {
    title: 'QA & Test Automation Engineer',
    department: 'Quality Assurance',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    salaryRange: '₹4.5 LPA – ₹7.5 LPA',
    experienceLevel: '0–2 Years',
    skills: ['Playwright', 'Selenium', 'Java', 'API Testing', 'SQL'],
    description:
      'Design end-to-end automated regression suites, verify API contracts, and champion release quality across sprints.',
  },
  {
    title: 'Cloud & DevOps Associate',
    department: 'Infrastructure',
    employmentType: 'Full-Time',
    workMode: 'Remote',
    salaryRange: '₹6 LPA – ₹10.5 LPA',
    experienceLevel: '1–3 Years',
    skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
    description:
      'Automate container deployments, monitor uptime SLOs, and harden cloud security across staging and production clusters.',
  },
  {
    title: 'HR & Technical Recruiter',
    department: 'People & Talent',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    salaryRange: '₹4.5 LPA – ₹7.5 LPA',
    experienceLevel: '0–3 Years',
    skills: ['Talent Sourcing', 'ATS', 'Campus Hiring', 'Interview Coordination', 'Communication'],
    description:
      'Lead end-to-end campus and lateral recruitment, coordinate technical interview panels, and drive onboarding.',
  },
  {
    title: 'Product & UI/UX Design Intern',
    department: 'Product & Design',
    employmentType: 'Internship',
    workMode: 'Remote',
    salaryRange: '₹18,000 – ₹28,000 / month',
    experienceLevel: 'Students / Freshers',
    skills: ['Figma', 'Design Systems', 'Wireframing', 'User Research', 'Prototyping'],
    description:
      'Partner with product managers to craft clean B2B workflows, interactive prototypes, and responsive design tokens.',
  },
];

// Generate 135 diverse jobs across 15 companies (plus 3 in seedData = 138 total jobs across 16 companies!)
export const EXTRA_JOBS: JobPostingRecord[] = COMPANY_SPECS.flatMap((company, companyIdx) =>
  ROLE_TEMPLATES.map((tpl, roleIdx) => {
    const day = String(((companyIdx + roleIdx) % 25) + 1).padStart(2, '0');
    const modes: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];
    const workMode = modes[(companyIdx + roleIdx) % modes.length];
    return {
      id: `job-gen-${String(companyIdx + 2).padStart(2, '0')}-${roleIdx + 1}`,
      organizationId: company.id,
      organizationName: company.name,
      title: tpl.title,
      department: tpl.department,
      location: workMode === 'Remote' ? 'Remote (India)' : company.location,
      workMode,
      employmentType: tpl.employmentType,
      salaryRange: tpl.salaryRange,
      experienceLevel: tpl.experienceLevel,
      skills: tpl.skills,
      description: `${company.name} (${company.industry}) is hiring a ${tpl.title}. ${tpl.description}`,
      isOpen: true,
      postedById: `hr-${company.slug}`,
      createdAt: `2026-12-${day}T10:00:00Z`,
    };
  })
);

export const SEEDED_PUBLIC_PROFILES: PublicProfileRecord[] = [
  {
    id: 'prof-001',
    firstName: 'Neha',
    lastName: 'Desai',
    email: 'student@worksphere.app',
    headline: 'MCA (AI/ML) Student • Java Spring Boot & React Full-Stack Developer • Open to Work',
    category: 'STUDENT',
    currentCompanyOrCollege: 'VNSGU, Surat',
    location: 'Surat, Gujarat',
    badge: 'OPEN_TO_WORK',
    about:
      'Final-year MCA student specializing in AI/ML and scalable backend engineering. Built multi-tenant SaaS apps, RAG document engines, and microservices.',
    skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Python'],
    experience: [
      {
        title: 'Software Engineering Intern',
        company: 'PixelForge Studios',
        duration: 'May 2026 – Aug 2026',
        description: 'Built reusable TypeScript form builders and REST API integrations.',
      },
    ],
    education: [
      { degree: 'MCA (AI/ML)', institution: 'VNSGU, Surat', year: '2025 – 2027' },
      { degree: 'BCA', institution: 'VNSGU, Surat', year: '2022 – 2025' },
    ],
    githubUrl: 'https://github.com/krishnagondaliya18',
    connectionsCount: 342,
  },
  {
    id: 'prof-002',
    firstName: 'Priya',
    lastName: 'Patel',
    email: 'hr@worksphere.app',
    headline: 'Head of HR & Technical Talent Acquisition at Acme Global Inc • Hiring Interns & Engineers',
    category: 'HR_RECRUITER',
    currentCompanyOrCollege: 'Acme Global Inc',
    location: 'Pune, Maharashtra',
    badge: 'HIRING',
    about:
      'Leading university hiring, engineering recruitment, and employee onboarding across India. Reach out for Software Internships and Java/React openings!',
    skills: ['Technical Recruiting', 'Campus Drives', 'ATS', 'Interviewing', 'HR Operations'],
    experience: [
      {
        title: 'Head of HR & Talent',
        company: 'Acme Global Inc',
        duration: '2024 – Present',
        description: 'Scaled engineering and product teams from 15 to 60+ employees.',
      },
    ],
    education: [{ degree: 'MBA in HR Management', institution: 'Symbiosis, Pune', year: '2020 – 2022' }],
    connectionsCount: 1240,
  },
  {
    id: 'prof-003',
    firstName: 'Rohan',
    lastName: 'Mehta',
    email: 'manager@worksphere.app',
    headline: 'Engineering Lead (Senior Project Manager) at Acme Global Inc • Mentoring Junior Devs',
    category: 'MANAGER',
    currentCompanyOrCollege: 'Acme Global Inc',
    location: 'Bengaluru, Karnataka',
    badge: 'MENTOR',
    about:
      'Managing full-stack product squads, code reviews, sprint planning, and mentoring junior engineers into production-ready developers.',
    skills: ['System Design', 'Java', 'Spring Boot', 'React', 'Agile', 'Code Review'],
    experience: [
      {
        title: 'Engineering Lead',
        company: 'Acme Global Inc',
        duration: '2023 – Present',
        description: 'Leading 3 cross-functional squads delivering enterprise SaaS modules.',
      },
    ],
    education: [{ degree: 'B.Tech Computer Science', institution: 'NIT Surat', year: '2017 – 2021' }],
    connectionsCount: 890,
  },
  {
    id: 'prof-004',
    firstName: 'Aarav',
    lastName: 'Shah',
    email: 'employee@worksphere.app',
    headline: 'Software Engineer at Acme Global Inc • Java, Spring Boot, Kafka & React',
    category: 'DEVELOPER',
    currentCompanyOrCollege: 'Acme Global Inc',
    location: 'Pune, Maharashtra',
    badge: 'VERIFIED',
    about:
      'Building clean backend APIs, automated notifications, and responsive frontend portals.',
    skills: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'Redis', 'Docker'],
    experience: [
      {
        title: 'Software Engineer',
        company: 'Acme Global Inc',
        duration: '2025 – Present',
        description: 'Developed tenant isolation filters and daily reporting dashboards.',
      },
    ],
    education: [{ degree: 'B.E. IT', institution: 'LDCE, Ahmedabad', year: '2021 – 2025' }],
    connectionsCount: 415,
  },
  {
    id: 'prof-005',
    firstName: 'Ananya',
    lastName: 'Kulkarni',
    email: 'ananya.kulkarni@talent.dev',
    headline: 'Lead Tech Recruiter at NovaFin Technologies • Hiring Backend & Frontend Freshers',
    category: 'HR_RECRUITER',
    currentCompanyOrCollege: 'NovaFin Technologies',
    location: 'Mumbai, Maharashtra',
    badge: 'HIRING',
    about:
      'Passionate about connecting ambitious freshers and experienced engineers with high-impact FinTech roles.',
    skills: ['FinTech Hiring', 'Campus Placement', 'Stakeholder Management', 'LinkedIn Sourcing'],
    experience: [
      {
        title: 'Lead Tech Recruiter',
        company: 'NovaFin Technologies',
        duration: '2023 – Present',
        description: 'Closed 90+ engineering hires across Java, React, and DevOps.',
      },
    ],
    education: [{ degree: 'PGDM HR', institution: 'NMIMS, Mumbai', year: '2019 – 2021' }],
    connectionsCount: 2100,
  },
  {
    id: 'prof-006',
    firstName: 'Kabir',
    lastName: 'Joshi',
    email: 'kabir.joshi@student.edu',
    headline: 'B.Tech CSE Final Year • Python FastAPI, Computer Vision & React • Open to Internships',
    category: 'STUDENT',
    currentCompanyOrCollege: 'DA-IICT, Gandhinagar',
    location: 'Ahmedabad, Gujarat',
    badge: 'OPEN_TO_WORK',
    about:
      'Competitive programmer (1600+ Codeforces) and AI/ML builder interested in backend systems and applied computer vision.',
    skills: ['Python', 'FastAPI', 'PyTorch', 'React', 'Docker', 'SQL'],
    experience: [
      {
        title: 'AI Research Intern',
        company: 'Aether AI Labs',
        duration: 'Summer 2026',
        description: 'Fine-tuned vision-language segmentation models on aerial datasets.',
      },
    ],
    education: [{ degree: 'B.Tech ICT', institution: 'DA-IICT', year: '2023 – 2027' }],
    connectionsCount: 510,
  },
  {
    id: 'prof-007',
    firstName: 'Meera',
    lastName: 'Nair',
    email: 'meera.nair@cloudpulse.dev',
    headline: 'Senior DevOps & Cloud Architect at CloudPulse Systems • Kubernetes & AWS',
    category: 'MANAGER',
    currentCompanyOrCollege: 'CloudPulse Systems',
    location: 'Pune, Maharashtra',
    badge: 'MENTOR',
    about:
      'Designing zero-downtime CI/CD workflows, observability stacks, and multi-region Kubernetes clusters.',
    skills: ['Kubernetes', 'AWS', 'Terraform', 'Docker', 'Go', 'Prometheus'],
    experience: [
      {
        title: 'Cloud Architect',
        company: 'CloudPulse Systems',
        duration: '2022 – Present',
        description: 'Reduced cloud infra spend by 34% while improving p99 API uptime.',
      },
    ],
    education: [{ degree: 'B.Tech CSE', institution: 'COEP, Pune', year: '2016 – 2020' }],
    connectionsCount: 980,
  },
  {
    id: 'prof-008',
    firstName: 'Devansh',
    lastName: 'Trivedi',
    email: 'devansh.trivedi@student.edu',
    headline: 'BCA Graduate & MCA Student • MERN + TypeScript + SQL • Looking for Junior SDE Role',
    category: 'STUDENT',
    currentCompanyOrCollege: 'Dr. D.Y. Patil Vidyapeeth, Pune',
    location: 'Surat, Gujarat',
    badge: 'OPEN_TO_WORK',
    about:
      'Solved 350+ DSA problems on LeetCode & HackerRank (SQL Gold). Built full-stack resume builders and event platforms.',
    skills: ['TypeScript', 'React', 'Node.js', 'MongoDB', 'PostgreSQL', 'Java'],
    experience: [
      {
        title: 'Freelance Web Developer',
        company: 'Self-Employed',
        duration: '2025 – 2026',
        description: 'Delivered 4 responsive web portals for local SMEs.',
      },
    ],
    education: [{ degree: 'MCA', institution: 'DPU Pune (Online)', year: '2026 – Present' }],
    connectionsCount: 288,
  },
  {
    id: 'prof-009',
    firstName: 'Siddharth',
    lastName: 'Rao',
    email: 'siddharth.rao@velocart.dev',
    headline: 'Senior Backend Engineer at VeloCart Commerce • Distributed Java & Kafka',
    category: 'DEVELOPER',
    currentCompanyOrCollege: 'VeloCart Commerce',
    location: 'Bengaluru, Karnataka',
    badge: 'VERIFIED',
    about:
      'Working on real-time order fulfillment, event streaming, and idempotent payment webhooks.',
    skills: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Redis', 'Microservices'],
    experience: [
      {
        title: 'Senior Backend Engineer',
        company: 'VeloCart Commerce',
        duration: '2024 – Present',
        description: 'Handled 50k+ peak RPM order events during festive sales.',
      },
    ],
    education: [{ degree: 'B.E. CS', institution: 'RVCE, Bengaluru', year: '2018 – 2022' }],
    connectionsCount: 740,
  },
  {
    id: 'prof-010',
    firstName: 'Ishita',
    lastName: 'Kapoor',
    email: 'ishita.kapoor@talenthive.hr',
    headline: 'Campus Hiring Lead at TalentHive Solutions • Helping Students Land Tech Internships',
    category: 'HR_RECRUITER',
    currentCompanyOrCollege: 'TalentHive Solutions',
    location: 'Hyderabad, Telangana',
    badge: 'HIRING',
    about:
      'Connecting 2025–2027 engineering & MCA graduates with top SaaS and FinTech companies across India.',
    skills: ['University Relations', 'Resume Screening', 'ATS Pipelines', 'Offer Management'],
    experience: [
      {
        title: 'Campus Hiring Lead',
        company: 'TalentHive Solutions',
        duration: '2023 – Present',
        description: 'Placed 400+ freshers across partner engineering teams.',
      },
    ],
    education: [{ degree: 'MBA HR', institution: 'XIMB', year: '2020 – 2022' }],
    connectionsCount: 1650,
  },
  {
    id: 'prof-011',
    firstName: 'Tanvi',
    lastName: 'Bhatt',
    email: 'tanvi.bhatt@student.edu',
    headline: 'Data Science & SQL Enthusiast • Python, Power BI, PostgreSQL • Open to Data Analyst Roles',
    category: 'STUDENT',
    currentCompanyOrCollege: 'Nirma University, Ahmedabad',
    location: 'Ahmedabad, Gujarat',
    badge: 'OPEN_TO_WORK',
    about:
      'Focused on SQL analytics, predictive modeling, and clean business storytelling dashboards.',
    skills: ['SQL', 'Python', 'Pandas', 'Power BI', 'PostgreSQL', 'Statistics'],
    experience: [
      {
        title: 'Data Analytics Intern',
        company: 'QuantEdge Analytics',
        duration: 'Jan 2026 – Apr 2026',
        description: 'Automated daily cohort retention queries reducing report prep by 70%.',
      },
    ],
    education: [{ degree: 'B.Tech Data Science', institution: 'Nirma University', year: '2022 – 2026' }],
    connectionsCount: 390,
  },
  {
    id: 'prof-012',
    firstName: 'Vikram',
    lastName: 'Malhotra',
    email: 'vikram.m@shieldgrid.sec',
    headline: 'Security Engineering Manager at ShieldGrid Security • AppSec & Zero-Trust Auth',
    category: 'MANAGER',
    currentCompanyOrCollege: 'ShieldGrid Security',
    location: 'Gurugram, Haryana',
    badge: 'HIRING',
    about:
      'Hiring junior security engineers & backend developers passionate about JWT, RBAC, and API security.',
    skills: ['AppSec', 'OAuth2 / JWT', 'Java', 'Python', 'Penetration Testing'],
    experience: [
      {
        title: 'Security Engineering Manager',
        company: 'ShieldGrid Security',
        duration: '2022 – Present',
        description: 'Built automated API gateway threat scanning for 120+ enterprise tenants.',
      },
    ],
    education: [{ degree: 'M.Tech Information Security', institution: 'IIIT Delhi', year: '2017 – 2019' }],
    connectionsCount: 1120,
  },
];
