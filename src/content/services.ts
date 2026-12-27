export type SubService = { name: string; text: string };
/** Everything a service page shows. Written in short, simple sentences: many readers know little English. */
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
    title: "Fast websites that are easy to use",
    line: "A fast website that brings you customers. Business sites, 3D sites and online stores.",
    intro:
      "We make your website from start to end. We plan the pages, write the text, design it and build it. It opens fast and works well on every phone.",
    seoTitle: "Web Development Services and 3D Websites",
    metaDescription:
      "Business websites, 3D and animated sites, landing pages and online stores. LYNORM designs, builds and tests every page on real phone sizes.",
    suits: [
      "You have no website yet",
      "Your website is slow or hard to use on a phone",
      "You want to sell online",
      "You want a website people remember",
    ],
    subs: [
      {
        name: "Business websites",
        text: "Pages that say what you do and help people contact you.",
      },
      {
        name: "3D and animated websites",
        text: "Websites that move when you scroll, like this one. Phones get a lighter version.",
      },
      { name: "Landing pages", text: "One page for one offer. Good for ads." },
      {
        name: "Online stores",
        text: "Your products, a cart, payment and orders in one place.",
      },
      { name: "Shopify", text: "New Shopify stores, new designs and small fixes." },
      {
        name: "Website redesign",
        text: "A new look for your old website. Your pages and your place on Google stay safe.",
      },
      {
        name: "Speed fixes",
        text: "We find what makes your website slow and fix it. You see the speed before and after.",
      },
      {
        name: "Hosting and maintenance",
        text: "We take care of the domain, hosting, updates and backups. If something breaks, message us.",
      },
    ],
    steps: [
      {
        name: "Plan the pages",
        text: "We decide together which pages you need. You send us your text and photos.",
      },
      { name: "Design", text: "You see how it will look on a phone and a computer." },
      { name: "Build", text: "We build it part by part. You can watch it on a private link." },
      {
        name: "Test and hand over",
        text: "We test it on many phone sizes, fix what you find and give you everything.",
      },
    ],
    questions: [
      {
        q: "Can I update the site myself?",
        a: "Yes. Tell us at the start. We will make it easy to edit and show you how.",
      },
      {
        q: "Will it work on phones?",
        a: "Yes. We design the phone version first, because most people will open it on a phone.",
      },
      {
        q: "Can you work on my existing site?",
        a: "Usually, yes. Send us the link. We will tell you if it is better to fix it or build a new one.",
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
    title: "Let AI do the work you repeat every day",
    line: "AI answers your customers, takes bookings and does the work you repeat every day.",
    intro:
      "We set up an AI assistant for your business. It answers common questions, takes bookings and sends you a note. If it does not know something, it asks you.",
    seoTitle: "AI Automation Services and WhatsApp Assistants",
    metaDescription:
      "Website and WhatsApp assistants, voice agents and workflow automation for your business. Built by LYNORM with clear limits and a person in control.",
    suits: [
      "You answer the same questions all day",
      "New customers leave because nobody replies in time",
      "You copy details from one app to another by hand",
      "You have many documents and cannot find things in them",
    ],
    subs: [
      {
        name: "Website support agents",
        text: "Answers people on your website. Hard questions come to you.",
      },
      {
        name: "WhatsApp agents",
        text: "Answers common questions on WhatsApp and takes orders or bookings. You can take over the chat.",
      },
      {
        name: "Voice agents",
        text: "Picks up the phone, writes down what the caller needs and books a time.",
      },
      {
        name: "RAG assistants",
        text: "Finds answers in your own documents. It also shows where each answer came from.",
      },
      {
        name: "Workflow automation",
        text: "Connects your forms, sheets, email and calendar, so you don't copy things by hand.",
      },
      {
        name: "Content workflows",
        text: "Give it one idea and get drafts for all your pages. You approve them first.",
      },
      {
        name: "Lead follow-up",
        text: "Replies to new customers at once and reminds them politely. It stops when they answer.",
      },
      {
        name: "Store automation",
        text: "Sends order updates, tells you when stock is low and asks buyers for reviews.",
      },
      {
        name: "AI features in your product",
        text: "We can add AI search, short summaries or an assistant to the software you already have.",
      },
    ],
    steps: [
      {
        name: "Find the repeat work",
        text: "We look at what you do again and again, and pick one task to start with.",
      },
      {
        name: "Set the limits",
        text: "You decide what the AI can do alone and what it must ask you first.",
      },
      {
        name: "Build and test",
        text: "We connect it to your apps and test it with hard questions.",
      },
      {
        name: "Watch and improve",
        text: "We read real chats with you and fix weak answers.",
      },
    ],
    questions: [
      {
        q: "What if the AI gets something wrong?",
        a: "It can happen. So it only answers from information you approve. If it is not sure, it says so and sends the message to a person. You choose what needs your approval.",
      },
      {
        q: "Do I need an agent for everything?",
        a: "No. Many tasks need only a simple rule. That costs less and is easier to trust. We will tell you when a simple rule is enough.",
      },
      {
        q: "What happens to my customers' data?",
        a: "We write down which services use the data and for how long. We connect nothing before you say yes.",
      },
      {
        q: "Are there monthly costs?",
        a: "Often, yes. The AI model or the apps it uses can have a monthly fee. We tell you about these fees before you decide.",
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
    title: "Videos people watch to the end",
    line: "Reels, YouTube videos, podcasts and ads that people watch to the end.",
    intro:
      "Send us your raw videos and show us a style you like. We cut the slow parts, fix the sound and color, and add captions. You get a video that is ready to post.",
    seoTitle: "Video Editing Services for Reels, YouTube and Ads",
    metaDescription:
      "Reels, YouTube videos, podcasts, ads and cinematic edits. LYNORM cuts, colors, captions and delivers your video in every size you need.",
    suits: [
      "You film a lot but have no time to edit",
      "You have a podcast and need short clips every week",
      "You want video ads for your business",
      "You have old videos that nobody has used",
    ],
    subs: [
      {
        name: "Reels and shorts",
        text: "A strong start, clear captions and no boring parts.",
      },
      {
        name: "Long YouTube videos",
        text: "We put the story in order, cut the slow parts and add graphics where they help.",
      },
      {
        name: "Podcasts",
        text: "Full episodes with clean sound, and short clips to share.",
      },
      {
        name: "Commercial ads",
        text: "Short ads in a few versions, so you can see which one works.",
      },
      {
        name: "Cinematic edits",
        text: "Beautiful color and sound for travel, events and brand films.",
      },
      {
        name: "Product and promo videos",
        text: "Show what your product is, how it works and why people should buy it.",
      },
      {
        name: "Motion graphics and explainers",
        text: "Moving text, drawings and animation that make an idea easy to understand.",
      },
      { name: "Captions", text: "Correct, easy to read and in the style of your brand." },
    ],
    steps: [
      {
        name: "Send the footage",
        text: "Send us your files, tell us the goal and share one or two videos you like.",
      },
      { name: "First cut", text: "We make the first version. You tell us what to change." },
      { name: "Finish", text: "We fix the color and sound, then add captions and graphics." },
      { name: "Deliver", text: "You get the final files in every size, ready to post." },
    ],
    questions: [
      {
        q: "How do I send large files?",
        a: "Put them in Google Drive or Dropbox and send us the link. If that is hard, we will find an easier way with you.",
      },
      {
        q: "Can you match a style I like?",
        a: "Yes. Send us a link and tell us what you like in it: the speed, the captions, the color or the sound.",
      },
      {
        q: "Do you handle music?",
        a: "Yes. We suggest music you are allowed to use. If a song needs a paid license, we ask you first.",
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
    title: "Help the right people find you",
    line: "More people find you on Google, Facebook and Instagram, and write to you.",
    intro:
      "We run your ads and help your website show up on Google. You always see how much was spent and how many people contacted you.",
    seoTitle: "Digital Marketing Services, SEO and Paid Ads",
    metaDescription:
      "SEO, Google Ads, Meta Ads and lead generation from LYNORM, with clear reporting on what was spent and what came back to your business.",
    suits: [
      "New customers come only when a friend tells them about you",
      "You spend money on ads but don't see the result",
      "You have a new product or a new shop",
    ],
    subs: [
      { name: "SEO", text: "We improve your pages so people can find you on Google." },
      { name: "Google Ads", text: "Your ad shows when someone searches for what you sell." },
      {
        name: "Meta Ads",
        text: "Ads on Facebook and Instagram. We make the pictures and videos too.",
      },
      {
        name: "Lead generation",
        text: "An ad, a page and a form that work together, so new customers write to you.",
      },
      {
        name: "Launch support for startups",
        text: "A simple plan for your first weeks, and help to do it.",
      },
    ],
    steps: [
      { name: "Check the basics", text: "We look at your website and your results today." },
      {
        name: "Choose one goal",
        text: "We pick one thing to improve first: calls, orders or bookings.",
      },
      {
        name: "Run and test",
        text: "We start small, test a few ads and spend more on the ones that work.",
      },
      { name: "Report", text: "You get a short report in simple words, with the next step." },
    ],
    questions: [
      {
        q: "Can you promise results?",
        a: "No. Nobody can promise you a place on Google or a number of sales. But you will always see what was spent and what came back.",
      },
      {
        q: "Is the ad budget included?",
        a: "No. You pay Google or Meta directly from your own account, so you always see and control the money.",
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
    title: "We run your pages every week",
    line: "We plan your posts, make them, put them online and answer the comments.",
    intro:
      "We plan your month, make the posts and reels, and post them on time. You see everything first. Nothing goes out before you say yes.",
    seoTitle: "Social Media Management Services",
    metaDescription:
      "Content planning, posts, reels, scheduling, replies and reporting. LYNORM runs the social media of your business week after week.",
    suits: [
      "You never find time to post",
      "Your posts all look different",
      "You want your posts and ads to match",
    ],
    subs: [
      {
        name: "Content planning",
        text: "A plan for each month, made from what your customers ask.",
      },
      {
        name: "Post and reel production",
        text: "We design the posts, edit the reels and write the text.",
      },
      { name: "Scheduling", text: "Your posts go out on time on every page you use." },
      {
        name: "Page management",
        text: "We sort comments and messages and send you the important ones.",
      },
      { name: "Reporting", text: "What worked, what did not, and what we will try next." },
    ],
    steps: [
      {
        name: "Learn your voice",
        text: "We read your old posts and learn how you talk to people.",
      },
      {
        name: "Plan the month",
        text: "You get a simple calendar. You say yes or ask for changes.",
      },
      { name: "Make and publish", text: "We make the posts, you approve them, we post them." },
      { name: "Review", text: "We do more of what works and stop what does not." },
    ],
    questions: [
      { q: "Will you post without asking?", a: "No. You approve the plan and every post first." },
      {
        q: "Which platforms do you cover?",
        a: "Instagram, Facebook, LinkedIn, TikTok and YouTube. It is best to start with the one or two your customers use most.",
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
    title: "Software made for the way you work",
    line: "Your own software for customers, orders, stock and staff, all in one place.",
    intro:
      "Is your business running on Excel sheets and WhatsApp messages? We build one simple system for it. We start small, your team uses it, and then we add more.",
    seoTitle: "Custom Software Development, SaaS and CRM",
    metaDescription:
      "Custom web apps, SaaS products, CRMs, dashboards, inventory systems and integrations, designed and built by LYNORM around how you work.",
    suits: [
      "Your team works from sheets and chat messages",
      "You have an idea for an app",
      "Your apps are not connected to each other",
    ],
    subs: [
      { name: "Custom web apps", text: "An app made for your work. It opens in any browser." },
      {
        name: "SaaS products",
        text: "Software you can sell by the month, with user accounts, plans and payments.",
      },
      { name: "CRM systems", text: "All your customers and their messages in one place." },
      { name: "Dashboards", text: "The numbers you check every day, on one screen." },
      {
        name: "Inventory systems",
        text: "Know what is in stock, what was sold and what to order.",
      },
      { name: "Mobile apps", text: "Phone apps for your customers or your staff." },
      {
        name: "API integrations",
        text: "We connect your software to payments, delivery, accounting and other services.",
      },
      {
        name: "Deployment and infrastructure",
        text: "We put your software online and take care of servers, backups and updates.",
      },
    ],
    steps: [
      {
        name: "Map the work",
        text: "We look at how you do the work today and where the problems are.",
      },
      {
        name: "Design the first version",
        text: "You see and approve every screen before we write code.",
      },
      { name: "Build in short rounds", text: "You try each part as soon as it is ready." },
      {
        name: "Launch and support",
        text: "We teach your team how to use it. If you want, we take care of it after that.",
      },
    ],
    questions: [
      {
        q: "Who owns the code?",
        a: "You do, after the last payment. Parts made by other companies keep their own licenses.",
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
    title: "One look for your whole business",
    line: "Logos, social posts, thumbnails, app screens and print in one clear style.",
    intro:
      "We design your logo, posts, cards and more, so everything looks like one company. You get clean files that you can use anywhere.",
    seoTitle: "Graphic Design Services, Logos and Branding",
    metaDescription:
      "Logos, brand identity, social posts, ad creatives, UI/UX and print design from LYNORM, delivered as clean files that are ready to use.",
    suits: [
      "Your business is new and needs a logo",
      "Your brand looks different in every place",
      "You need new designs every week",
    ],
    subs: [
      {
        name: "Logos",
        text: "A simple logo that looks good big or small. You get every file you need.",
      },
      {
        name: "Brand identity",
        text: "Your colors, fonts and simple rules, so everything matches.",
      },
      { name: "Social posts", text: "Finished posts, or templates you can fill in yourself." },
      { name: "Ad creatives", text: "A few versions of each ad, so you can see which one works." },
      { name: "UI/UX design", text: "Website and app screens that are easy to understand." },
      { name: "Print", text: "Cards, menus, packaging and banners, ready for the printer." },
    ],
    steps: [
      {
        name: "Understand",
        text: "We ask what you do, who your customers are and what you don't like.",
      },
      { name: "Show directions", text: "You see a few different ideas, and we explain each one." },
      { name: "Refine", text: "You choose one and we make it better with you." },
      { name: "Hand over", text: "You get all the files for web, social media and print." },
    ],
    questions: [
      {
        q: "Which files will I get?",
        a: "Vector files, which stay sharp at any size. You also get PNG and PDF files for daily use.",
      },
      {
        q: "Can you work with my existing logo?",
        a: "Yes. We can keep it and design around it, or clean it up.",
      },
    ],
    work: "design",
  },
];

/** The three services the home page shows at work. */
export const leadServices = services.filter((s) => s.level === "lead");
export const otherServices = services.filter((s) => s.level !== "lead");
export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** Services page, "What is your problem?": the visitor's words, the service that fixes it, and two that go well with it. */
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
    say: "We have videos nobody has used",
    slug: "video-editing",
    with: ["social-media-management", "digital-marketing"],
  },
  {
    say: "We spend money on ads but don't see the result",
    slug: "digital-marketing",
    with: ["web-development", "video-editing"],
  },
  {
    say: "I never find time to post",
    slug: "social-media-management",
    with: ["graphic-design", "video-editing"],
  },
  {
    say: "We work from sheets and chat messages",
    slug: "software-development",
    with: ["ai-automation", "web-development"],
  },
  {
    say: "Our brand looks different in every place",
    slug: "graphic-design",
    with: ["web-development", "social-media-management"],
  },
];
