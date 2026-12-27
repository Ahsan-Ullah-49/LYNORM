/** The four filters on the work page. */
export const categories = [
  { id: "web", name: "Web & Software" },
  { id: "ai", name: "AI & Automation" },
  { id: "video", name: "Video" },
  { id: "design", name: "Graphic Design" },
] as const;
export type CategoryId = (typeof categories)[number]["id"];

export type Shot = { src: string; w: number; h: number; alt: string };
/** One project. `sample: true` marks an invented one that holds the place of real work. */
export type Project = {
  slug: string;
  name: string;
  type: string;
  category: CategoryId;
  service: string;
  /** true until it is replaced by real work */
  sample: boolean;
  /** A real design that nobody ordered. The page says so and stays out of search results. */
  concept?: string;
  /** How far the work is, such as "In testing" */
  state?: string;
  /** A small line under the name, for anything a visitor could take the wrong way */
  note?: string;
  line: string;
  need: string;
  made: string[];
  tools: string[];
  people: string;
  live?: string;
  video?: { src: string; poster: string };
  cover: Shot;
  shots: Shot[];
};

/** Picture sizes, so the page keeps the right space before a picture loads. */
const wide = (slug: string, n: string, alt: string, w = 1600): Shot => ({
  src: `/work/${slug}-${n}.webp`,
  w,
  h: w / 1.6,
  alt,
});
const tall = (slug: string, n: string, alt: string): Shot => ({
  src: `/work/${slug}-${n}.webp`,
  w: 1080,
  h: 1920,
  alt,
});
const square = (slug: string, n: string, alt: string): Shot => ({
  src: `/work/${slug}-${n}.webp`,
  w: 1400,
  h: 1400,
  alt,
});

/**
 * Real projects stand first. The ones after them are SAMPLES with invented names. They show the
 * layout until real work takes their place.
 * To swap one: replace the text, put the new images in public/work, set sample to false.
 */
export const projects: Project[] = [
  {
    slug: "school-software",
    name: "Al-Asr School System",
    type: "School software",
    category: "web",
    service: "software-development",
    sample: false,
    state: "Built, now in testing",
    note: "The names and numbers in the pictures are examples. They are not the school's own.",
    line: "Attendance, fees and messages to parents, in English and Urdu.",
    need: "The school runs on paper registers, fee slips and phone calls. The director needed one screen that shows who is absent, who has paid and what is left.",
    made: [
      "Attendance on the teacher's phone, with one tap for each absent child",
      "Fees, family payments, printed vouchers and receipts",
      "WhatsApp messages to parents from the school's own number",
    ],
    tools: ["React", "TypeScript", "Supabase", "PostgreSQL"],
    people: "Design and build by Ahsan Ullah",
    cover: wide(
      "school-software",
      "1",
      "School dashboard in English with the profit and fees of the month. Example figures",
      1280,
    ),
    shots: [
      wide("school-software", "2", "The same school dashboard in Urdu. Example figures", 1280),
    ],
  },
  {
    slug: "food-point",
    name: "Food Point",
    type: "Restaurant website",
    category: "web",
    service: "web-development",
    sample: false,
    state: "Live preview",
    line: "See the menu, fill the cart and order on WhatsApp.",
    need: "A fast food shop in Okara needed its menu, deals and address in one place, easy to open on a phone.",
    made: [
      "A menu with prices, deals and a cart",
      "Orders that arrive on WhatsApp",
      "An admin panel for the shop",
    ],
    tools: ["HTML", "Tailwind CSS", "JavaScript"],
    people: "Design and build by Ahsan Ullah",
    live: "https://aufp.vercel.app/",
    cover: wide("food-point", "1", "Food Point home page with a large burger", 1800),
    shots: [wide("food-point", "2", "Best sellers with prices and cart buttons", 1440)],
  },
  {
    slug: "lead-engine",
    name: "Lead Engine",
    type: "Email automation",
    category: "ai",
    service: "ai-automation",
    sample: false,
    state: "In trial",
    line: "It finds businesses, checks their websites and writes the first email. A person sends it.",
    need: "Finding the right businesses by hand takes whole days, and a careless email does more harm than good.",
    made: [
      "It searches every day and checks each website it finds",
      "It writes a draft. It cannot send it, only a person can",
      "A report shows what it skipped and why",
    ],
    tools: ["Python", "PostgreSQL", "GitHub Actions", "Google APIs"],
    people: "Design and build by Ahsan Ullah",
    cover: wide(
      "lead-engine",
      "1",
      "Three cards: new businesses, a website check and a draft email. Example data",
      1800,
    ),
    shots: [
      wide("lead-engine", "2", "The five steps: find, check, draft, you approve, you send", 1800),
    ],
  },
  {
    slug: "university-of-sahiwal",
    name: "University of Sahiwal",
    type: "Website redesign",
    category: "web",
    service: "web-development",
    sample: false,
    concept: "Ahsan Ullah made this redesign as an assignment. It is not the official website.",
    state: "Concept",
    line: "A new design idea for a big university website.",
    need: "New students, current students and teachers all use the same website. Each of them should find the right page quickly.",
    made: [
      "One clear menu for departments, events and scholarships",
      "A card for each department with its programs",
      "Events and news that are easy to read",
    ],
    tools: ["HTML", "Tailwind CSS", "JavaScript"],
    people: "Design and build by Ahsan Ullah",
    live: "https://uniofsahiwal.netlify.app/",
    cover: wide(
      "university-of-sahiwal",
      "1",
      "Home page of the redesign with the university gate",
      1800,
    ),
    shots: [wide("university-of-sahiwal", "2", "Department cards with their programs", 1440)],
  },
  {
    slug: "korrin-tiles",
    name: "Korrin Tiles",
    type: "Online store",
    category: "web",
    service: "web-development",
    sample: true,
    line: "A tile store where you lay the floor before you buy it.",
    need: "Shoppers could not picture a full floor from a photo of one tile, so they left to think about it.",
    made: [
      "A pattern tool that lays the chosen tile across a floor in real time",
      "Product pages with sizes, coverage and sample orders",
      "A cart that works out how many boxes a room needs",
    ],
    tools: ["Next.js", "Shopify", "SVG"],
    people: "Design and build by LYNORM",
    cover: wide(
      "korrin-tiles",
      "1",
      "Store home page with a large floor pattern in clay and cream",
    ),
    shots: [wide("korrin-tiles", "2", "Pattern tool with color choices beside a laid floor")],
  },
  {
    slug: "harbenfield-stays",
    name: "Harbenfield Stays",
    type: "WhatsApp agent",
    category: "ai",
    service: "ai-automation",
    sample: true,
    line: "Guests who write at midnight get their answer at midnight.",
    need: "A small guest house lost bookings because messages waited until morning.",
    made: [
      "An assistant that answers from the house rules, prices and calendar",
      "Booking requests saved to a sheet and sent to the owner",
      "A clear handover when a guest asks for a person",
    ],
    tools: ["WhatsApp Business", "n8n", "Google Sheets"],
    people: "Workflow by LYNORM",
    cover: square(
      "harbenfield-stays",
      "1",
      "Conversation between a guest and the booking assistant",
    ),
    shots: [wide("harbenfield-stays", "2", "Workflow from message to calendar to owner approval")],
  },
  {
    slug: "low-tide",
    name: "Low Tide",
    type: "Cinematic film",
    category: "video",
    service: "video-editing",
    sample: true,
    line: "One quiet morning by the sea, cut to the rhythm of the waves.",
    need: "Hours of travel footage with no story and uneven color.",
    made: [
      "A two minute story built from one morning",
      "Color matched across every shot",
      "Sound rebuilt from waves, wind and one piano line",
    ],
    tools: ["DaVinci Resolve", "Premiere Pro"],
    people: "Edit, color and sound by LYNORM",
    video: { src: "/video/tide.mp4", poster: "/video/tide.webp" },
    cover: wide("low-tide", "1", "Film frame of a low sun over a calm sea"),
    shots: [wide("low-tide", "2", "Four color stages of the same frame")],
  },
  {
    slug: "long-table",
    name: "Long Table",
    type: "Podcast and reels",
    category: "video",
    service: "video-editing",
    sample: true,
    line: "One long talk a week, turned into a week of short ones.",
    need: "Good conversations were only heard by people with an hour to spare.",
    made: [
      "Full episodes with clean sound",
      "Vertical clips that open on the strongest line",
      "Captions in one house style",
    ],
    tools: ["Premiere Pro", "After Effects"],
    people: "Edit and captions by LYNORM",
    cover: tall("long-table", "1", "Vertical podcast clip with a large caption"),
    shots: [wide("long-table", "2", "Three vertical clips side by side")],
  },
  {
    slug: "stokkline",
    name: "Stokkline",
    type: "Inventory system",
    category: "web",
    service: "software-development",
    sample: true,
    line: "Stock, orders and suppliers on one screen.",
    need: "Three spreadsheets, two phones and nobody sure what was on the shelf.",
    made: [
      "One screen that shows what to reorder today",
      "Barcode check-in from a phone",
      "Supplier orders created from low stock",
    ],
    tools: ["Next.js", "PostgreSQL", "TypeScript"],
    people: "Design and build by LYNORM",
    cover: wide("stokkline", "1", "Inventory dashboard with stock levels and reorder list"),
    shots: [wide("stokkline", "2", "Phone check-in screen and supplier order")],
  },
  {
    slug: "norrelby",
    name: "Norrelby",
    type: "Brand identity",
    category: "design",
    service: "graphic-design",
    sample: true,
    line: "A furniture maker with a mark you could build.",
    need: "A workshop with good hands and three different logos.",
    made: [
      "A mark cut from two boards",
      "Color, type and rules on eight pages",
      "Labels, cards and stamps ready to print",
    ],
    tools: ["Illustrator", "Figma"],
    people: "Identity by LYNORM",
    cover: square("norrelby", "1", "Logo and stationery for a furniture maker"),
    shots: [wide("norrelby", "2", "Logo, colors and labels on one sheet")],
  },
  {
    slug: "quillmere",
    name: "Quillmere",
    type: "RAG assistant",
    category: "ai",
    service: "ai-automation",
    sample: true,
    line: "Staff ask a question and get the answer, with the page it came from.",
    need: "Staff spent mornings searching old policies for one sentence.",
    made: [
      "Search across thousands of pages in plain language",
      "Every answer shows its source",
      "It says so when the documents do not cover the question",
    ],
    tools: ["Python", "Vector search", "Next.js"],
    people: "Design and build by LYNORM",
    cover: wide("quillmere", "1", "Document assistant showing an answer beside its source page"),
    shots: [wide("quillmere", "2", "Reply that says the documents do not cover the question")],
  },
  {
    slug: "ollivane-dental",
    name: "Ollivane Dental",
    type: "Business website",
    category: "web",
    service: "web-development",
    sample: true,
    line: "A calm clinic site where booking takes three taps.",
    need: "Patients called to ask what the old site should have told them.",
    made: [
      "Treatments explained in plain words",
      "Online booking that works with one thumb",
      "Pages for each location, so people find the right one",
    ],
    tools: ["Next.js", "Cal.com"],
    people: "Design and build by LYNORM",
    cover: wide("ollivane-dental", "1", "Clinic home page with a booking panel"),
    shots: [wide("ollivane-dental", "2", "Three phone screens of the booking steps")],
  },
  {
    slug: "brasswick",
    name: "Brasswick Coffee",
    type: "Product ad",
    category: "video",
    service: "video-editing",
    sample: true,
    line: "Fifteen seconds that smell like coffee.",
    need: "A new roast, a small budget and one day of footage.",
    made: [
      "Three openings to test against each other",
      "Versions for feed, story and wide screens",
      "Sound design made from the machine itself",
    ],
    tools: ["After Effects", "DaVinci Resolve"],
    people: "Edit and motion by LYNORM",
    video: { src: "/video/cup.mp4", poster: "/video/cup.webp" },
    cover: square("brasswick", "1", "Orange coffee cup on a dark surface"),
    shots: [wide("brasswick", "2", "The ad in three sizes")],
  },
  {
    slug: "penwick-supply",
    name: "Penwick Supply",
    type: "Order workflow",
    category: "ai",
    service: "ai-automation",
    sample: true,
    line: "Orders arrive by email and leave as invoices.",
    need: "Someone copied every order by hand, then copied it again.",
    made: [
      "Orders read from email and PDF",
      "Anything unusual waits for a person",
      "Invoice, stock and customer updated together",
    ],
    tools: ["n8n", "Gmail", "QuickBooks"],
    people: "Workflow by LYNORM",
    cover: wide("penwick-supply", "1", "Automation map from email to invoice"),
    shots: [wide("penwick-supply", "2", "Approval screen for an unusual order")],
  },
  {
    slug: "fennimoor",
    name: "Fennimoor Bakery",
    type: "Packaging and posts",
    category: "design",
    service: "graphic-design",
    sample: true,
    line: "Bread wrapped in the same idea as the shop window.",
    need: "Every bag, post and sign looked like a different bakery.",
    made: [
      "A pattern taken from the scoring on a loaf",
      "Bags, boxes and stickers",
      "A month of post templates",
    ],
    tools: ["Illustrator", "Photoshop"],
    people: "Design by LYNORM",
    cover: tall("fennimoor", "1", "Tall bakery poster with a pattern of loaves"),
    shots: [wide("fennimoor", "2", "Bags and boxes in three colors")],
  },
  {
    slug: "paceyard",
    name: "Paceyard",
    type: "App design",
    category: "design",
    service: "graphic-design",
    sample: true,
    line: "A running app you can read while you run.",
    need: "Runners could not read small numbers on a moving screen.",
    made: [
      "One number per screen, as large as it can be",
      "Screens tested at arm's length",
      "A full set of parts for the developers",
    ],
    tools: ["Figma"],
    people: "UI and UX by LYNORM",
    cover: wide("paceyard", "1", "Three running app screens with very large numbers"),
    shots: [wide("paceyard", "2", "App parts and sizes for the developers")],
  },
];

/** Work we can show to search engines as our own: no samples and no concepts. */
export const realProjects = projects.filter((p) => !p.sample && !p.concept);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
/** All projects, or only those of one type. */
export const byCategory = (id?: string) =>
  id ? projects.filter((p) => p.category === id) : projects;
