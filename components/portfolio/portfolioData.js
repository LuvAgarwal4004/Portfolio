export const PROFILE = {
  name: "Luv Agarwal",
  monogram: "L.",
  origin: "Kolkata, West Bengal",
  tagline: "Full-Stack Web Developer · Cross-Platform App Builder · Cybersecurity Explorer",
  headline: "Building secure web systems, mobile assistants, and thoughtful software.",
  subheadline:
    "2nd-year engineering undergrad crafting production-level web applications, React Native tools, and exploring security & robotics.",
  education: "Howrah Private School (Class XII) · Top Private Engineering College (WBJEE & JEE Mains)",
  futureInterest: "Electrical & Hardware Engineering · Robots & Drones",
  photo: "/profile_pic.jpg",
  paragraphs: [
    "I'm Luv Agarwal, born and bred in Kolkata, West Bengal. From a young age, I was fascinated by technology, networking, and how systems work beneath the surface. As I grew, technology evolved alongside me at an exponential pace—and instead of watching it vanish ahead like a distant classmate, catching up to it became my obsession.",
    "Through Class 12 at a private school in Howrah, all I knew was basic computing and school-level Java. Cracking WBJEE alongside JEE Mains earned me a seat at a top private college—and the freedom to discover what truly spikes my adrenaline.",
    "I learned web development from scratch, built half a dozen websites, and worked with real-world clients for true field experience—then quickly moved into app development with React. Now in my 2nd year, I've stepped into cybersecurity, diving into OSINT, Google Dorks, and networking.",
    "Still, a restless curiosity for electrical and hardware engineering remains—robots and drones have fascinated me since childhood, even if I haven't built in that space yet. The deeper I go into engineering, the clearer it gets: knowledge here is like drinking an ocean—a vast, bottomless void of possibilities waiting to be discovered.",
  ],
};

export const SKILLS_DATA = [
  {
    id: "fullstack",
    numeral: "01",
    title: "Fullstack Web Developer",
    summary:
      "For a year now, I have been building and deploying production-level, fully secure, and custom-crafted websites. My experience spans designing complete interfaces, bringing customers' web designs to life, integrating AI features, patching bugs and security leaks common in vibe-coded apps, dealing with real-world clients, managing Google Analytics, and verifying sites with Google.",
    tools: [
      "React JS",
      "Node JS",
      "MongoDB",
      "Next JS",
      "MERN Stack",
      "AI Integration",
      "Google Analytics",
    ],
  },
  {
    id: "mobile",
    numeral: "02",
    title: "Cross-Platform App Developer",
    summary:
      "Having spent enough time mastering web development, shifting from React to React Native came effortlessly—followed smoothly by learning Expo Go and Clerk. I built several apps, including an AI assistant that tracks my emails and Google Calendar and prioritizes emails around my pattern-recognition behavior. Many more apps lie ahead, because the stream of ideas never runs dry.",
    tools: ["React Native", "Expo", "Expo Go", "Clerk", "Node JS"],
  },
  {
    id: "cybersecurity",
    numeral: "03",
    title: "Cybersecurity",
    summary:
      "I have been growing a fierce fascination for this vast discipline. Even though the scale of it still leaves me overwhelmed, lost, and confused at times, my passion only flows deeper into this endless tunnel of knowledge. I have been studying cybersecurity independently for months—and while learning it free across the web is tough, I have grasped solid foundations and will not stop until my struggles pay off.",
    tools: ["OSINT", "Networking", "EXIF Metadata Extraction", "Google Dorking"],
  },
];

export const PROJECTS_DATA = [
  {
    id: "nutrifit",
    code: "01",
    category: "web",
    name: "Nutrifit",
    subtitle: "AI-Controlled Fitness, Nutrition & Store Platform",
    description:
      "An AI-controlled fitness & nutrition platform featuring mini-game rewards and a full supplement store (proteins, healthy snacks, dumbbells & gear). Guided onboarding builds your personalized workout and meal plan around your schedule, while an interactive AI chatbox adapts plans in real time—such as replacing all jumping and knee exercises if you report an injury or downstairs neighbors.",
    highlights: [
      "AI Workout & Meal Plans",
      "Real-Time Injury Adaptation",
      "E-Commerce Gear Store",
      "Reward Mini-Games",
    ],
    gitUrl: "https://github.com/LuvAgarwal4004/NutriFit",
    liveUrl: "https://nutrifit-wheat.vercel.app/",
  },
  {
    id: "hitk-stationary",
    code: "02",
    category: "web",
    name: "HITK Stationary",
    subtitle: "Campus Buy, Sell, Borrow & Bounty Rental Network",
    description:
      "A campus marketplace built for college students to seamlessly buy, sell, borrow, or rent lab and academic supplies instead of asking around randomly. Need a lab coat right before class? Post an urgent timed rental request with a reward bounty—peers receive alerts and helpers can message you instantly on WhatsApp directly from the site.",
    highlights: [
      "Campus Marketplace",
      "Reward-Backed Rentals",
      "Instant Peer Alerts",
      "Direct WhatsApp Connect",
    ],
    gitUrl: "https://github.com/LuvAgarwal4004/HITK-Stationary",
    liveUrl: "https://hitk-stationary.vercel.app/",
  },
  {
    id: "sr-creations",
    code: "03",
    category: "web",
    name: "SR Creations",
    subtitle: "Production Full-Stack E-Commerce Storefront",
    description:
      "A complete production-grade e-commerce storefront engineered with separate admin and customer workflows. Admins add new products, launch collections, adjust pricing and discounts, and inspect incoming customer orders, while shoppers log in, build carts, complete checkout with GST and delivery fees, track orders, inspect history, and cancel seamlessly.",
    highlights: [
      "Admin Product & Discount Panel",
      "Order Tracking & History",
      "Checkout with GST & Delivery",
      "Customer Auth & Cancellation",
    ],
    gitUrl: "https://github.com/LuvAgarwal4004/sr-creations",
    liveUrl: "https://sr-creations-opal.vercel.app/",
  },
  {
    id: "multi-shop",
    code: "04",
    category: "web",
    name: "Multi Shop",
    subtitle: "Multi-Vendor SuperAdmin E-Commerce Marketplace",
    description:
      "A scalable multi-vendor production e-commerce architecture uniting one Super Admin with multiple shopkeepers (sub-admins). Each shopkeeper manages their own inventory while the Super Admin oversees all store catalogs and vendor accounts. Customers combine items across multiple shops into one cart, with checkout automatically splitting invoices by vendor alongside GST and delivery charges.",
    highlights: [
      "SuperAdmin + Vendor Roles",
      "Cross-Shop Single Cart",
      "Vendor-Split Checkout Billing",
      "GST & Delivery Rules",
    ],
    gitUrl: "https://github.com/LuvAgarwal4004/multi-shop-web",
    liveUrl: null,
  },
  {
    id: "ai-assistant",
    code: "05",
    category: "mobile",
    name: "AI Assistant",
    subtitle: "Cross-Platform Mobile Personal Assistant App",
    description:
      "A cross-platform mobile personal assistant that ingests the last two months of Gmail to filter spam, prioritize urgent threads, set reminders, and track schedules. It scans Google Calendar to auto-schedule new events and assignment deadlines straight from emails, paired with an AI chatbox capable of reading uploaded yearly holiday PDFs to answer deadline or break questions.",
    highlights: [
      "60-Day Gmail Priority Triage",
      "Spam Filtering & Reminders",
      "Google Calendar Auto-Sync",
      "Holiday PDF AI Chatbox",
    ],
    gitUrl: "https://github.com/LuvAgarwal4004/ai-assistant",
    liveUrl: null,
  },
];

export const EXPERIENCE_DATA = [
  {
    id: "production-web",
    code: "01",
    era: "Full-Stack Web Engineering",
    subtitle: "1.5+ Years · Dozens of Production Websites",
    summary:
      "Over the past 1.5 years, I have built and deployed dozens of production-level websites end to end—owning UI craft, backend systems, hosting, and live performance.",
    notes: [
      "Engineered and shipped dozens of live production websites using React, Next.js, Node.js, and MongoDB.",
      "Handled custom design implementation, AI feature integration, authentication workflows, and bug/security hardening.",
      "Configured Google Analytics, search verification, and production reliability across real deployed domains.",
    ],
    tags: ["1.5+ Years", "Next.js", "React", "Node.js", "MongoDB"],
  },
  {
    id: "freelance",
    code: "02",
    era: "Freelance Web Developer",
    subtitle: "Independent Client Work · Real-Life Delivery",
    summary:
      "Created a dedicated freelancing account and worked directly with real-life clients to turn custom requirements into live, business-ready web applications.",
    notes: [
      "Collaborated one-on-one with real clients from initial requirement scoping and UI planning through live deployment.",
      "Translated custom business expectations into responsive, fast, production-level websites.",
      "Managed feedback cycles, post-launch refinements, domain setup, and ongoing maintenance.",
    ],
    tags: ["Freelancing", "Real-Life Clients", "Custom UI", "End-to-End Delivery"],
  },
  {
    id: "collegebuddies",
    code: "03",
    era: "CollegeBuddies",
    subtitle: "Junior Software Developer · Startup",
    summary:
      "Worked as a Junior Software Developer at the startup CollegeBuddies, contributing directly to feature development, UI workflows, and fast-paced startup shipping.",
    notes: [
      "Served as a Junior Software Developer inside an agile startup engineering environment at CollegeBuddies.",
      "Built and maintained full-stack application features, responsive interfaces, and backend API integrations.",
      "Iterated rapidly on live product improvements, debugging, and user experience polish alongside the team.",
    ],
    tags: ["CollegeBuddies", "Junior Software Dev", "Startup", "Full-Stack"],
  },
  {
    id: "statutide",
    code: "04",
    era: "Statutide",
    subtitle: "Software Engineering Intern · Current Role",
    summary:
      "Currently working as an Intern at Statutide, applying full-stack engineering skills across live company projects and structured team workflows.",
    notes: [
      "Contributing daily as an active Intern at Statutide across real engineering deliverables and production repositories.",
      "Writing clean, maintainable full-stack modules, resolving edge-case bugs, and collaborating through structured workflows.",
      "Expanding production engineering discipline and system design skills while pursuing 2nd-year engineering studies.",
    ],
    tags: ["Statutide", "Current Intern", "Production Code", "Active Role"],
  },
];

export const CONTACT_DATA = [
  {
    key: "whatsapp",
    label: "WhatsApp No.",
    value: "xxx",
    href: null,
  },
  {
    key: "phone",
    label: "Phone No.",
    value: "xxx",
    href: null,
  },
  {
    key: "github",
    label: "GitHub",
    value: "https://github.com/LuvAgarwal4004",
    href: "https://github.com/LuvAgarwal4004",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    value: "xxx",
    href: null,
  },
];

export const CLEAN_NAV = [
  { id: "home", href: "/", label: "Overview" },
  { id: "about", href: "/about", label: "About" },
  { id: "projects", href: "/projects", label: "Projects" },
  { id: "skills", href: "/skills", label: "Skills" },
  { id: "experience", href: "/experience", label: "Experience" },
  { id: "contact", href: "/contact", label: "Contact" },
];
