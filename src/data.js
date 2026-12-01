// ============================================================
//  PORTFOLIO DATA — Sri Hari Jagan Mushini
//  Software Engineer / Full Stack Developer positioning — honest, production-verified
// ============================================================

export const experienceData = [
  {
    id: 1,
    company: "Xperts Tech Sphere Solutions",
    monogram: "XT",
    role: "Full Stack Developer",
    period: "May 2026 — Present",
    duration: "Current",
    location: "Hyderabad, India",
    type: "Full-time",
    current: true,
    product: "MetaHealth — multi-role hospital management system",
    summary:
      "Building MetaHealth, a hospital management system that runs clinical and administrative operations for multiple hospital roles inside one platform.",
    points: [
      "Shipping MetaHealth across eight hospital functions — doctors, nursing, reception, pharmacy, diagnostics, blood bank, ambulance and administration — on React.js, TypeScript, Node.js, Express.js and MySQL.",
      "Building role-based interfaces and REST APIs with JWT authentication, authorization and request validation.",
      "Owning features end to end — UI, API, database and Docker/Nginx deployment — including production debugging.",
    ],
    metrics: [
      { value: "8", label: "hospital roles" },
      { value: "E2E", label: "feature ownership" },
    ],
    tech: ["React.js", "TypeScript", "Node.js", "Express.js", "MySQL", "JWT", "RBAC", "REST APIs", "Docker", "Nginx"],
  },
  {
    id: 2,
    company: "TTL Engineering Pvt. Ltd.",
    monogram: "TTL",
    role: "Software Engineer — Full Stack",
    period: "Apr 2024 — Apr 2026",
    duration: "2 yrs",
    location: "Hyderabad, India",
    type: "Full-time",
    current: false,
    product: "Wellness platform for Pragya Yoga (India) and Halisprings (Kenya)",
    summary:
      "Delivered and maintained production web applications for construction, infrastructure and wellness clients — owning frontend, APIs, database and deployment.",
    points: [
      "Designed and shipped 45+ secured REST APIs for authentication, role-based access and business workflows, protected with JWT and request validation.",
      "Integrated Razorpay (India) and Pesapal (Kenya) payment gateways, including checkout, server-side verification and webhooks.",
      "Deployed and maintained client platforms with Docker, Nginx and PM2 on Linux VPS, plus Vercel and Netlify.",
    ],
    metrics: [
      { value: "45+", label: "secured APIs" },
      { value: "2", label: "payment gateways" },
      { value: "4", label: "client sites live" },
    ],
    tech: ["React.js", "TypeScript", "Node.js", "Express.js", "FastAPI", "MongoDB", "MySQL", "Redis", "BullMQ", "Razorpay", "Pesapal", "Docker", "Nginx", "PM2"],
  },
  {
    id: 3,
    company: "Civil-AI",
    monogram: "CA",
    role: "Freelance Full Stack Developer",
    period: "Jan 2024 — Mar 2024",
    duration: "3 mos",
    location: "Remote",
    type: "Contract",
    current: false,
    product: "AI-assisted construction management platform",
    summary:
      "Built the frontend for an AI-focused construction workflow platform, working directly with the product team.",
    points: [
      "Built responsive React.js and Tailwind CSS interfaces for AI-focused construction workflows.",
      "Created reusable components and integrated REST APIs with validation, loading and error states.",
    ],
    metrics: [],
    tech: ["React.js", "Tailwind CSS", "REST APIs", "Form Validation"],
  },
  {
    id: 4,
    company: "Coding Ninjas",
    monogram: "CN",
    role: "Teaching Assistant — React.js & Web Development",
    period: "May 2023 — Nov 2023",
    duration: "7 mos",
    location: "Remote",
    type: "Part-time",
    current: false,
    product: "Frontend mentorship program",
    summary:
      "Mentored learners in JavaScript, React.js and frontend fundamentals through practical sessions and code reviews.",
    points: [
      "Mentored students in JavaScript, React.js and frontend fundamentals through coding sessions and code reviews.",
    ],
    metrics: [],
    tech: ["JavaScript", "React.js", "HTML5", "CSS3"],
  },
];


export const projectsData = [
  {
    id: 1,
    title: "MetaHealth — Hospital Management Platform",
    image: "/Images/project/metahealth.webp",
    tech: ["React.js", "TypeScript", "Node.js", "Express.js", "MySQL", "JWT", "Docker"],
    category: "Healthcare · Full Stack",
    description:
      "A hospital management platform that brings doctors, nursing, reception, pharmacy, lab, blood bank, ambulance and admin into one secure, role-based system.",
    highlights: [
      "Eight hospital roles with JWT authentication and role-based access.",
      "REST APIs, MySQL schemas and reusable React dashboards.",
      "Docker and Nginx deployment, with production debugging.",
    ],
    live: "https://www.metahealth.co.in/",
    github: null,
  },
  {
    id: 2,
    title: "Pragya Yoga Alliance — Bookings & Payments",
    image: "/Images/project/pragya.webp",
    tech: ["React.js", "TypeScript", "Node.js", "Express.js", "Razorpay", "REST APIs"],
    category: "Wellness · Full Stack",
    description:
      "A live yoga website with class and course bookings, an online book store, coupons and secure Razorpay payments.",
    highlights: [
      "Booking, cart and order flows built end to end.",
      "Razorpay checkout with server-side payment verification.",
      "Admin screens for bookings, orders, coupons and reports.",
    ],
    live: "https://pragyayoga.in/",
    github: null,
  },
  {
    id: 3,
    title: "Halisprings — International Wellness Platform",
    image: "/Images/project/halisprings.webp",
    tech: ["React.js", "TanStack Query", "i18next", "M-Pesa", "REST APIs"],
    category: "Wellness · International",
    description:
      "A live wellness website for Halisprings in Kenya, with retreats, classes, English/Swahili support and M-Pesa mobile payments.",
    highlights: [
      "Bilingual experience in English and Swahili.",
      "M-Pesa checkout tied to each booking.",
      "Booking, cart and order-tracking flows.",
    ],
    live: "https://www.halisprings.com/",
    github: null,
  },
  {
    id: 4,
    title: "GeoTech — Project & Workforce Management",
    image: "/Images/project/geotech.png",
    tech: ["React.js", "FastAPI", "Python", "MySQL", "JWT"],
    category: "Operations · Backend",
    description:
      "A field-operations platform for tracking projects, vendors, machinery, daily reports, attendance and costs in one place.",
    highlights: [
      "Role-based dashboards for admins and supervisors.",
      "JWT-secured FastAPI backend with a normalised MySQL schema.",
      "Project, workforce and cost-tracking workflows.",
    ],
    live: null,
    github: "https://github.com/SriHariJagan/GeoTech-Backend",
  },
];

// Compact list of additional shipped/live work — keeps breadth without 18 full cards.
export const moreWorkData = [
  {
    title: "MetaDev",
    note: "Digital solutions platform",
    links: [{ label: "metadev.in", href: "https://metadev.in/" }],
  },
  {
    title: "MetaDev product suite",
    note: "MetaHire, MetaPe, MetaCheck, MetaAds and MetaLedger",
    links: [
      { label: "MetaHire", href: "https://metahire.in/" },
      { label: "MetaPe", href: "https://metape.in/" },
      { label: "MetaCheck", href: "https://metacheck.in/" },
      { label: "MetaAds", href: "https://metaads.in/" },
      { label: "MetaLedger", href: "https://metaledger.in/" },
    ],
  },
  {
    title: "Shree Surbhi Kripa Pariwar",
    note: "Bilingual charity and community website — 2026",
    links: [{ label: "surbhikripariwar.com", href: "https://surbhikripapariwar.com/index.html" }],
  },
  {
    title: "Eccellenza Infra",
    note: "Interior design and construction website",
    links: [{ label: "eccellenzainfra.in", href: "https://eccellenzainfra.in/" }],
  },
  {
    title: "JK Grani Marmo",
    note: "Marble, granite and stone product catalogue",
    links: [{ label: "jkgranimarmo.in", href: "https://jkgranimarmo.in/" }],
  },
];


// ============================================================
//  SKILLS DATA — grouped professionally, no percentages
// ============================================================

export const skillsData = {
  languages: ["JavaScript", "TypeScript", "Python", "SQL"],
  backend: ["Node.js", "Express.js", "REST APIs", "JWT", "Authentication", "RBAC"],
  databases: ["PostgreSQL", "MySQL", "MongoDB", "Redis"],
  frontend: ["React", "React Router", "React Query (TanStack)", "Zustand", "Redux Toolkit", "Tailwind CSS"],
  devops: ["Docker", "Linux", "Nginx", "PM2", "Git", "GitHub", "Vercel", "Netlify"],
  integrations: ["Razorpay", "M-Pesa", "Email APIs", "REST API Integrations"],
  concepts: ["API Design", "Database Design", "Validation (Zod)", "Error Handling", "SEO", "Performance Optimization"],
};


// ============================================================
//  BACKEND ENGINEERING — for dedicated section
// ============================================================

export const backendEngineeringData = [
  {
    title: "API Development",
    desc: "RESTful APIs with Zod validation, centralized error handling, pagination and JWT authentication — modular router → service → schema architecture.",
    icon: "api",
  },
  {
    title: "Security",
    desc: "JWT access/refresh, Argon2id hashing, role-based authorization, RBAC guards per route and input validation to protect sensitive workflows.",
    icon: "security",
  },
  {
    title: "Database",
    desc: "Schema design with Prisma / SQLAlchemy, relationships and transactions, normalized MySQL/PostgreSQL/MongoDB models and query optimization where applicable.",
    icon: "database",
  },
  {
    title: "Performance",
    desc: "Query optimization, caching strategies and asynchronous workflows for responsive APIs — with attention to indexing and payload design.",
    icon: "performance",
  },
  {
    title: "Infrastructure",
    desc: "Docker builds, Linux VPS, Nginx reverse proxy, PM2 process management and Vercel/Netlify/Render deployments with health checks and graceful shutdown.",
    icon: "infra",
  },
  {
    title: "Integrations",
    desc: "Razorpay and M-Pesa payment gateways with server-side verification, email services and external REST API integrations for real business flows.",
    icon: "integrations",
  },
];


// ============================================================
//  PERSONAL / META
// ============================================================

export const personalData = {
  name: "Sri Hari Jagan Mushini",
  shortName: "Sri Hari Jagan",
  title: "Software Engineer | Full Stack Developer",
  headline: "Building secure, scalable production applications using React.js, Node.js, TypeScript, Express.js, FastAPI and modern databases.",
  summary:
    "I'm a Software Engineer and Full Stack Developer with 2.5+ years of experience designing, developing and deploying production applications using React.js, Node.js, TypeScript, Express.js, FastAPI, MongoDB and MySQL. I currently build MetaHealth, a multi-role hospital management system at Xperts Tech Sphere Solutions, and previously shipped 45+ secured APIs and payment-enabled client platforms at TTL Engineering — across healthcare, construction and wellness domains.",
  email: "sriharijagan04@gmail.com",
  phone: "+91 95052 22778",
  linkedin: "https://www.linkedin.com/in/sri-hari-jagan-mushini",
  github: "https://github.com/SriHariJagan",
  portfolio: "https://sriharijagan.vercel.app/",
  location: "Hyderabad, India",
  available: true,
  targetRoles: ["Software Engineer", "Full Stack Developer", "Backend Developer", "Node.js Developer", "TypeScript Developer"],
  resumePath: "/resume/SriHariJaganMushini.pdf",
};
