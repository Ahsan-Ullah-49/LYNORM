export type SubService = { name: string; text: string };
/** Everything a service page shows. */
export type Service = {
  slug: string;
  name: string;
  word: "Build" | "Automate" | "Create" | "Grow";
  level: "lead" | "second" | "support";
  /** Used in "Ask about ..." and in the WhatsApp message */
  ask: string;
  line: string;
  intro: string;
  title: string;
  /** Page title in search results, up to 51 letters. " | LYNORM" is added. */
  seoTitle: string;
  metaDescription: string;
  suits: string[];
  subs: SubService[];
  steps: { name: string; text: string }[];
  questions: { q: string; a: string }[];
  work: "web" | "ai" | "video" | "design" | null;
};

/** The seven services, in the order the site shows them. */
export const services: Service[] = [
  {
    slug: "web-development",
    name: "Web Development",
    word: "Build",
    level: "lead",
    ask: "a website",
    title: "Websites that load fast and make it easy to call",
    line: "Professional business websites, 3D websites and landing pages.",
    intro:
      "We plan the pages, write the words and build it for phones first. After launch you can change it yourself or ask us to.",
    seoTitle: "Web Development Services and 3D Websites",
    metaDescription:
      "Business websites, 3D and animated sites, landing pages and online stores. LYNORM designs, builds and tests every page on real phone sizes.",
    suits: [
      "A business with no site yet",
      "A site that is slow or hard to use on a phone",
      "A store ready to sell online",
      "A brand that needs a site people remember",
    ],
    subs: [
      {
        name: "Business websites",
        text: "Clear pages that explain what you do and make it easy to get in touch.",
      },
      {
        name: "3D and animated websites",
        text: "Scroll scenes and motion like this site, with a lighter version for phones.",
      },
      { name: "Landing pages", text: "One page for one offer, ready for ads and easy to measure." },
      {
        name: "Online stores",
        text: "Products, cart, checkout and orders, set up around how you sell.",
      },
      { name: "Shopify", text: "New stores, theme changes and the small fixes that lift a store." },
      {
        name: "Website redesign",
        text: "A new design with your existing pages, links and search results looked after.",
      },
      {
        name: "Speed fixes",
        text: "We find what slows the site down, fix it, and show you before and after.",
      },
      {
        name: "Hosting and maintenance",
        text: "Domain, hosting, updates, backups and someone to message when something breaks.",
      },
    ],
    steps: [
      {
        name: "Plan the pages",
        text: "We agree on what each page must do and collect your content.",
      },
      { name: "Design", text: "You see the real look on phone and desktop before we build." },
      { name: "Build", text: "We build section by section and share a private link." },
      {
        name: "Test and hand over",
        text: "We test on phone sizes, fix what you find, and hand over everything.",
      },
    ],
    questions: [
      {
        q: "Can I update the site myself?",
        a: "Yes, if you want to. Tell us early and we'll build it with simple editing, then show you how to use it.",
      },
      {
        q: "Will it work on phones?",
        a: "Yes. We design the phone version on its own, because most visitors will use it first.",
      },
      {
        q: "Can you work on my existing site?",
        a: "Usually, yes. Send us the link and we'll tell you whether to fix it or rebuild it.",
      },
    ],
    work: "web",
  },
  {
    slug: "ai-automation",
    name: "AI Automation",
    word: "Automate",
    level: "lead",
    ask: "AI automation",
    title: "The repeat work, done while you sleep",
    line: "Assistants and workflows that answer, sort, follow up and report.",
    intro:
      "We set up an assistant that answers the usual questions, takes bookings and leaves you a note for the morning. When it isn't sure, it asks you. The same setup can follow up on leads or fill in your reports.",
    seoTitle: "AI Automation Services and WhatsApp Assistants",
    metaDescription:
      "Website and WhatsApp assistants, voice agents and workflow automation for your business. Built by LYNORM with clear limits and a person in control.",
    suits: [
      "A team that answers the same questions all day",
      "Leads that go cold before anyone replies",
      "Work copied by hand between apps",
      "A business with documents nobody can search",
    ],
    subs: [
      {
        name: "Website support agents",
        text: "Answer visitors from your own content and pass the hard ones to you.",
      },
      {
        name: "WhatsApp agents",
        text: "Reply to common questions, take orders or bookings, and hand over when asked.",
      },
      { name: "Voice agents", text: "Pick up calls, note what the caller needs and book a time." },
      {
        name: "RAG assistants",
        text: "Search your documents and answer with the source, so people can check it.",
      },
      {
        name: "Workflow automation",
        text: "Connect your forms, sheets, inbox and calendar so details move by themselves.",
      },
      {
        name: "Content workflows",
        text: "Turn one idea into drafts for several channels, ready for a person to approve.",
      },
      {
        name: "Lead follow-up",
        text: "Reply at once, remind politely and stop when the person answers.",
      },
      { name: "Store automation", text: "Order updates, stock alerts and review requests." },
      {
        name: "AI features in your product",
        text: "We can add search, summaries or an assistant to software you already have.",
      },
    ],
    steps: [
      {
        name: "Find the repeat work",
        text: "We list what your team does again and again, and pick one task to start.",
      },
      {
        name: "Set the limits",
        text: "We agree what it may do alone, what needs approval and what it must never do.",
      },
      {
        name: "Build and test",
        text: "We connect it to your tools and test it with awkward questions.",
      },
      {
        name: "Watch and improve",
        text: "We check real conversations with you and correct weak answers.",
      },
    ],
    questions: [
      {
        q: "What if the AI gets something wrong?",
        a: "It can happen. We limit it to approved content, ask it to say when it is unsure, and pass those messages to a person. You decide which actions need approval.",
      },
      {
        q: "Do I need an agent for everything?",
        a: "No. Many tasks only need a simple rule, which costs less and is easier to trust. We'll tell you when that is enough.",
      },
      {
        q: "What happens to my customers' data?",
        a: "We agree in writing which services handle it and for how long. Nothing is connected without your approval.",
      },
      {
        q: "Are there monthly costs?",
        a: "Often there are fees from the AI model or the apps it uses. We list them before you decide.",
      },
    ],
    work: "ai",
  },
  {
    slug: "video-editing",
    name: "Video Editing",
    word: "Create",
    level: "lead",
    ask: "video editing",
    title: "Edits made to be watched to the end",
    line: "Reels, podcasts, ads and long videos that people watch to the end.",
    intro:
      "Send us the raw files and tell us the style you want, or just show us a video you like. We cut what drags, fix the sound and color, and set the pace and captions to your taste. You get it ready for every place you post.",
    seoTitle: "Video Editing Services for Reels, YouTube and Ads",
    metaDescription:
      "Reels, YouTube videos, podcasts, ads and cinematic edits. LYNORM cuts, colors, captions and delivers your video in every size you need.",
    suits: [
      "Creators who film more than they can edit",
      "Podcasts that need clips every week",
      "Brands running video ads",
      "Businesses with footage nobody has used",
    ],
    subs: [
      {
        name: "Reels and shorts",
        text: "A fast opening, captions you can read, and no slow middle.",
      },
      {
        name: "Long YouTube videos",
        text: "We work out the order, keep the pace up and add graphics where they help.",
      },
      {
        name: "Podcasts",
        text: "Full episodes with clean sound, plus short clips to promote them.",
      },
      {
        name: "Commercial ads",
        text: "Short ads in several versions, so you can test what works.",
      },
      {
        name: "Cinematic edits",
        text: "Color, rhythm and sound for travel, events and brand films.",
      },
      {
        name: "Product and promo videos",
        text: "Show what it is, how it works and why it is worth buying.",
      },
      {
        name: "Motion graphics and explainers",
        text: "Titles, diagrams and animation for ideas a camera can't show.",
      },
      { name: "Captions", text: "Accurate and easy to read, in your brand's style." },
    ],
    steps: [
      {
        name: "Send the footage",
        text: "You share the files, the goal and one or two videos you like.",
      },
      { name: "First cut", text: "We build the story and pace, and you comment on it." },
      { name: "Finish", text: "We do the color and sound, then add captions and graphics." },
      { name: "Deliver", text: "Final files in every size, named and ready to post." },
    ],
    questions: [
      {
        q: "How do I send large files?",
        a: "A shared folder such as Google Drive or Dropbox works well. We'll send you the simplest way when we talk.",
      },
      {
        q: "Can you match a style I like?",
        a: "Yes. Send a link and tell us what you like about it: the pace, the captions, the color or the sound.",
      },
      {
        q: "Do you handle music?",
        a: "We suggest tracks that are licensed for your use. Any paid license is agreed with you first.",
      },
    ],
    work: "video",
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    word: "Grow",
    level: "second",
    ask: "digital marketing",
    title: "Bring the right people in",
    line: "We help businesses grow through Google, Meta and other digital platforms.",
    intro:
      "We set up search and ads around one question: did the right person get in touch? You see what was spent, what came back and what we'll change.",
    seoTitle: "Digital Marketing Services, SEO and Paid Ads",
    metaDescription:
      "SEO, Google Ads, Meta Ads and lead generation from LYNORM, with clear reporting on what was spent and what came back to your business.",
    suits: [
      "A business that relies only on referrals",
      "Ads that spend money without clear results",
      "A new product or location",
    ],
    subs: [
      { name: "SEO", text: "Pages, structure and content that help people find you in search." },
      { name: "Google Ads", text: "Reach people at the moment they search for what you sell." },
      {
        name: "Meta Ads",
        text: "Facebook and Instagram campaigns with creative made by the same team.",
      },
      {
        name: "Lead generation",
        text: "Landing page, form, ad and follow-up working as one system.",
      },
      {
        name: "Launch support for startups",
        text: "A simple plan for your first weeks, and help carrying it out.",
      },
    ],
    steps: [
      { name: "Check the basics", text: "We look at your site, tracking and current results." },
      {
        name: "Choose one goal",
        text: "We pick one number to improve first, such as calls, orders or bookings.",
      },
      {
        name: "Run and test",
        text: "We launch small, compare versions and move money to what works.",
      },
      { name: "Report", text: "A short report in plain words, with the next step." },
    ],
    questions: [
      {
        q: "Can you promise results?",
        a: "No, and nobody else can promise you a ranking or a number of sales either. You'll always see what was spent and what came back.",
      },
      {
        q: "Is the ad budget included?",
        a: "Ad spend goes directly to Google or Meta from your own account, so you always see and control it.",
      },
    ],
    work: null,
  },
  {
    slug: "social-media-management",
    name: "Social Media Management",
    word: "Grow",
    level: "second",
    ask: "social media management",
    title: "Your pages, looked after every week",
    line: "Planning, posts, reels and replies. We look after it all the time.",
    intro:
      "We plan the month, make the posts and reels, publish them and tell you what people responded to. You approve everything before it goes out.",
    seoTitle: "Social Media Management Services",
    metaDescription:
      "Content planning, posts, reels, scheduling, replies and reporting. LYNORM runs the social media of your business week after week.",
    suits: [
      "Owners who never find time to post",
      "Pages with no consistent look",
      "Brands that want content and ads to match",
    ],
    subs: [
      { name: "Content planning", text: "A monthly plan built around what your customers ask." },
      { name: "Post and reel production", text: "Design, captions and editing by the same team." },
      { name: "Scheduling", text: "Posts go out on time, on every channel you use." },
      {
        name: "Page management",
        text: "Comments and messages sorted, with the important ones sent to you.",
      },
      { name: "Reporting", text: "What worked, what didn't, and what we'll try next." },
    ],
    steps: [
      { name: "Learn your voice", text: "We read your past posts and agree on tone and topics." },
      { name: "Plan the month", text: "You get a simple calendar to approve." },
      { name: "Make and publish", text: "We produce, you approve, we post." },
      { name: "Review", text: "We keep what works and drop what doesn't." },
    ],
    questions: [
      { q: "Will you post without asking?", a: "No. You approve the plan and the posts first." },
      {
        q: "Which platforms do you cover?",
        a: "Instagram, Facebook, LinkedIn, TikTok and YouTube. We suggest starting with the one or two your customers use.",
      },
    ],
    work: null,
  },
  {
    slug: "software-development",
    name: "Software Development",
    word: "Build",
    level: "support",
    ask: "custom software",
    title: "Software shaped to how you work",
    line: "SaaS apps, dashboards, CRMs and systems that run a business day to day.",
    intro:
      "When spreadsheets stop working, we build the system that replaces them. We start with the smallest useful version, put it in your team's hands and grow it from there.",
    seoTitle: "Custom Software Development, SaaS and CRM",
    metaDescription:
      "Custom web apps, SaaS products, CRMs, dashboards, inventory systems and integrations, designed and built by LYNORM around how you work.",
    suits: [
      "Teams running on spreadsheets and chat messages",
      "Founders with a product idea",
      "Businesses with tools that do not talk to each other",
    ],
    subs: [
      { name: "Custom web apps", text: "Tools made for one job, used from any browser." },
      {
        name: "SaaS products",
        text: "Accounts, plans, billing and admin for software you want to sell.",
      },
      { name: "CRM systems", text: "Every customer, message and next step in one place." },
      { name: "Dashboards", text: "The numbers you check each morning, on one screen." },
      { name: "Inventory systems", text: "Stock, orders and suppliers that stay in step." },
      { name: "Mobile apps", text: "Apps for customers or staff, connected to the same data." },
      {
        name: "API integrations",
        text: "Payments, delivery, accounting and other services connected.",
      },
      {
        name: "Deployment and infrastructure",
        text: "Servers, backups and updates set up properly.",
      },
    ],
    steps: [
      {
        name: "Map the work",
        text: "We follow how the job is done today and where it goes wrong.",
      },
      { name: "Design the first version", text: "We agree on every screen before we write code." },
      { name: "Build in short rounds", text: "You try each part as it is finished." },
      {
        name: "Launch and support",
        text: "We show your team how it works and agree on any care after launch.",
      },
    ],
    questions: [
      {
        q: "Who owns the code?",
        a: "You do, after the final payment. Third-party parts keep their own licenses.",
      },
      {
        q: "Can you take over an existing system?",
        a: "Often, yes. We read the code first and tell you what we find.",
      },
    ],
    work: "web",
  },
  {
    slug: "graphic-design",
    name: "Graphic Design",
    word: "Create",
    level: "support",
    ask: "graphic design",
    title: "One look, everywhere you show up",
    line: "Logos, brand identity, posts and interfaces with one clear look.",
    intro:
      "From a logo to a month of posts, we design things that look like they come from the same company. You get clean files you can use anywhere.",
    seoTitle: "Graphic Design Services, Logos and Branding",
    metaDescription:
      "Logos, brand identity, social posts, ad creatives, UI/UX and print design from LYNORM, delivered as clean files that are ready to use.",
    suits: [
      "New businesses that need a name people recognize",
      "Brands with a different look on every page",
      "Teams that need regular designs",
    ],
    subs: [
      { name: "Logos", text: "A simple mark that works at any size, with every file you need." },
      { name: "Brand identity", text: "Colors, type and rules so everything matches." },
      { name: "Social posts", text: "Templates or finished posts, ready to publish." },
      { name: "Ad creatives", text: "Several versions of each ad, made to test." },
      { name: "UI/UX design", text: "Screens for sites and apps that people understand quickly." },
      { name: "Print", text: "Cards, menus, packaging and banners, prepared for the printer." },
    ],
    steps: [
      { name: "Understand", text: "We ask what you do, who it is for and what you dislike." },
      { name: "Show directions", text: "You see different ideas, each with a reason." },
      { name: "Refine", text: "We develop the one you choose." },
      { name: "Hand over", text: "Organized files for web, social and print." },
    ],
    questions: [
      {
        q: "Which files will I get?",
        a: "Vector files for scaling, plus PNG and PDF versions for daily use.",
      },
      { q: "Can you work with my existing logo?", a: "Yes. We can build around it or tidy it up." },
    ],
    work: "design",
  },
];

/** The three services the home page shows at work. */
export const leadServices = services.filter((s) => s.level === "lead");
export const otherServices = services.filter((s) => s.level !== "lead");
export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** Services page, "Start with the problem": the visitor's words, the service that fixes it, and two that go well with it. */
export const problems: { say: string; slug: string; with: string[] }[] = [
  {
    say: "My website is slow or hard to use on a phone",
    slug: "web-development",
    with: ["graphic-design", "digital-marketing"],
  },
  {
    say: "We answer the same questions all day",
    slug: "ai-automation",
    with: ["web-development", "software-development"],
  },
  {
    say: "We have footage nobody has used",
    slug: "video-editing",
    with: ["social-media-management", "digital-marketing"],
  },
  {
    say: "Our ads spend money without clear results",
    slug: "digital-marketing",
    with: ["web-development", "video-editing"],
  },
  {
    say: "I never find time to post",
    slug: "social-media-management",
    with: ["graphic-design", "video-editing"],
  },
  {
    say: "We run on spreadsheets and chat messages",
    slug: "software-development",
    with: ["ai-automation", "web-development"],
  },
  {
    say: "Our brand looks different on every page",
    slug: "graphic-design",
    with: ["web-development", "social-media-management"],
  },
];
