/** The two founders, as shown on the home and about pages. */
export const founders = [
  {
    name: "Ahsan Ullah",
    role: "Co-founder",
    years: "3",
    badge: "",
    profile: "",
    line: "Builds the websites, software and automation.",
    text: "A developer with 3 years of experience. Ahsan plans how a project will work, builds it and keeps it fast.",
    photo: "/team/ahsan-ullah-afzal.webp",
  },
  {
    name: "Ikram Raza",
    role: "Co-founder",
    years: "8+",
    badge: "Level 2 seller on Fiverr",
    profile: "https://www.fiverr.com/ikramraza",
    line: "Leads client work, from first message to final files.",
    text: "A freelancer with 8+ years of experience and a Level 2 seller profile on Fiverr. Ikram has spent those years learning what clients need and delivering it.",
    photo: "/team/ikram-raza.webp",
  },
];

/** Founders' record before LYNORM. Check against the Fiverr profile before launch. */
export const record = [
  { to: 1000, label: "projects delivered" },
  { to: 100, label: "clients worked with on Fiverr" },
];
/** Seller level on Fiverr. Check it on the day of launch. */
export const level = {
  title: "Level 2 seller",
  text: "Seller status on Fiverr, held by Ikram Raza",
  profile: "https://www.fiverr.com/ikramraza",
};

export const values = [
  {
    name: "Square with people",
    text: "You know the price, the date and the scope before we start. If something slips, you hear it from us first.",
  },
  {
    name: "Finish the corner",
    text: "Spelling, captions, loading speed, how it looks on a phone. People tend to skip these, so we check them twice.",
  },
  {
    name: "One team on the job",
    text: "The people who build the site also know the video, the ads and the automation behind it.",
  },
  { name: "Leave it better", text: "Every project ends with something you can run without us." },
];

/** How working from a distance goes, one line at a time */
export const remote = [
  "You don't pay for an office.",
  "We meet on a call, at an hour that suits you.",
  "You follow the work through a private link.",
  "What we decide together, we write down.",
];

/** How a project runs, step by step. */
export const processSteps = [
  { name: "Talk", text: "Tell us what you need by message or call. Asking is free." },
  {
    name: "Plan",
    text: "We meet at a time that suits you and agree on the scope, price and date.",
  },
  { name: "Gather", text: "You send your content and files. We tell you exactly what is missing." },
  { name: "Build", text: "We share progress as we go and take your feedback on the way." },
  { name: "Review", text: "You see a demo and ask for changes within the agreed scope." },
  { name: "Deliver", text: "You approve, the balance is paid and the final files are yours." },
];

/**
 * Real reviews from Ikram's Fiverr profile, one for each client. The words are the client's own,
 * spelling included, so never correct them. `flag` is a file in public/flags and `photo` one in
 * public/reviews. Without a photo the card shows the first letter of the name, as Fiverr does.
 * While this list is empty the section stays hidden.
 */
export type Review = {
  name: string;
  country: string;
  flag: string;
  photo?: string;
  rating: number;
  quote: string;
};
export const reviews: Review[] = [
  {
    name: "leannerose11",
    country: "United Kingdom",
    flag: "gb",
    rating: 5,
    quote:
      "Working with Ikram has been amazing from start to finish- He goes above and beyond, is super quick in his delivery and the quality of his work is absolutely unmatched. I'd recommend him to anyone IN A HEARTBEAT. He's become an essential part of my team and I don't know what I'd do without him now! He really cares about the quality of the work he's delivering and is so attentive to detail- very happy!",
  },
  {
    name: "capax321x",
    country: "South Africa",
    flag: "za",
    photo: "/reviews/capax321x.webp",
    rating: 5,
    quote:
      "Unbelievable service. Exceeded expectation. Excellent understanding of task and perfect execution. Deserve 7 stars.",
  },
  {
    name: "drjulianowens",
    country: "United States",
    flag: "us",
    photo: "/reviews/drjulianowens.webp",
    rating: 5,
    quote:
      "This is my first official engagement with Ikram. I found him to be exceptionally coperative, attentive to details, polite and courteous, and excellent at his craft. It was my distinct honor to work with him. He is highly recommended!!",
  },
  {
    name: "Hammadc",
    country: "Australia",
    flag: "au",
    photo: "/reviews/hammadc.webp",
    rating: 5,
    quote:
      "Ikram's level of professionalism has me absolutely shocked by his ability to listen and create the vision of what is required. He was pateint and not pushy at all. His skills in editing exceed any I have worked with over fiver and I have worked with over editors, thanks a lot Ikram, will definitely hire him again.",
  },
  {
    name: "Rebecca H",
    country: "United Kingdom",
    flag: "gb",
    photo: "/reviews/rebecca-h.webp",
    rating: 5,
    quote:
      "Ikram has been fantastic! It was my first time using Fiverr and I was nervous but Ikram has made it all seamless. He's professional, quick to respond and eager to help. Highly rated and will be using again. Thanks Ikram!",
  },
  {
    name: "xerox_only1",
    country: "India",
    flag: "in",
    photo: "/reviews/xerox-only1.webp",
    rating: 5,
    quote:
      "Excellent service and the video was on point. Understood my requirement completely and delivered and worked on the video with a lot of patience. Highly recommended.",
  },
  {
    name: "Malia",
    country: "United States",
    flag: "us",
    rating: 5,
    quote:
      "As usual great job, great communication, friendly and easy to work with! Cares about the results and makes sure delivers a great a product! Will use again and recommend to others! Delivers on time!",
  },
  {
    name: "jdixonphoto",
    country: "United States",
    flag: "us",
    rating: 5,
    quote:
      "10/10 job for my talking head content video. Will definitely be using him again in the near future for other videos just like this one he did. With a quick delivery and great attention to detail, amazing work! Thank you!",
  },
  {
    name: "hodaabdo",
    country: "United Arab Emirates",
    flag: "ae",
    photo: "/reviews/hodaabdo.webp",
    rating: 5,
    quote:
      "awesome work professional editing very patient and cooperative thank you and your wonderful team",
  },
  {
    name: "michellelevi487",
    country: "United Kingdom",
    flag: "gb",
    rating: 5,
    quote:
      "Ikram was patient as I had not sent all the correct photos. He cared and waited until he had received them in a good format so that the quality was perfect for editing. I love his animations that he has used.",
  },
  {
    name: "Mr Sandmansttv",
    country: "United States",
    flag: "us",
    photo: "/reviews/mr-sandmansttv.webp",
    rating: 5,
    quote:
      "Always a pleasure working with the team! Y’all are the best out there with video edits and continue to use you guys! Thank y’all so much!",
  },
  {
    name: "f43434",
    country: "United States",
    flag: "us",
    rating: 5,
    quote:
      "I have been working with the seller for almost 2 years. The seller is incredible. The seller is respectful, hardworking, kind, and does quality work. I highly recommend this seller. Thank you so much for your amazing work.",
  },
];

/** Ikram's score on his Fiverr profile, read on 25 December 2026. Update both numbers together. */
export const fiverrScore = { rating: 5, count: 139, url: "https://www.fiverr.com/ikramraza" };

/**
 * Projects Ahsan built for clients. They stand among the reviews, but the words are ours, so they
 * carry no stars and no quote. When a client writes a review, add it to `reviews` in their words.
 */
export type ClientProject = {
  name: string;
  country: string;
  flag: string;
  /** Round picture beside the name, and the full logo at the top. Both are in public/clients. */
  photo: string;
  logo: { src: string; width: number; height: number };
  text: string;
  /** Only pages that are public and that the client is happy to show. */
  url?: string;
};
export const clientProjects: ClientProject[] = [
  {
    name: "Medicine Bear Arts",
    country: "Canada",
    flag: "ca",
    photo: "/clients/jadeon-rathgeber.webp",
    logo: { src: "/clients/medicine-bear-arts.webp", width: 199, height: 200 },
    text: "A website and landing pages for Cree artist Jadeon Rathgeber. You read his story, choose a piece of jewellery and pay through his Shopify store.",
    url: "https://medicine-bear-arts-landing-page-2-s.vercel.app",
  },
  {
    name: "Tamseel Production",
    country: "United Arab Emirates",
    flag: "ae",
    photo: "/clients/tamseel-mark.webp",
    logo: { src: "/clients/tamseel.webp", width: 535, height: 200 },
    text: "A landing page for a video and photography studio in Dubai. Its showreels play on the page and the phone number is always close.",
    url: "https://tamseel-production-landing-page.vercel.app",
  },
  {
    name: "Hammad Chaudhry",
    country: "Australia",
    flag: "au",
    photo: "/clients/focus-tv-mark.webp",
    logo: { src: "/clients/focus-tv.webp", width: 640, height: 145 },
    text: "The Focus TV and Diskoshaman TV websites, a few landing pages, and two sponsor decks for his productions.",
    url: "https://focustv.tv",
  },
  {
    name: "Al-Asr School System",
    country: "Pakistan",
    flag: "pk",
    photo: "/clients/al-asr-mark.webp",
    logo: { src: "/clients/al-asr.webp", width: 332, height: 200 },
    text: "School software for the Islah Campus. Attendance, fees, staff and WhatsApp messages to parents are all in one place.",
  },
];

/** Questions at the end of the home page. */
export const homeQuestions = [
  {
    q: "How do we start?",
    a: "Send us a message or ask for a call. Tell us what you need in your own words. We ask a few questions, then send you a scope, a price and a date to agree on.",
  },
  {
    q: "How does payment work?",
    a: "You pay an advance to start, usually 10 to 20 percent. The balance is due when you approve the finished work, and then you get the final files.",
  },
  {
    q: "What if I want changes?",
    a: "Changes within the agreed scope are part of the job. If you ask for something new, we tell you what it adds before we begin it.",
  },
  {
    q: "Does it matter where I am?",
    a: "No. We work remotely, so your country is rarely a problem, and we meet at a time that suits you.",
  },
  {
    q: "Who will do the work?",
    a: "You deal with the two founders from the first message to the final files. A trusted specialist may help on some projects.",
  },
  {
    q: "Will I own what you make?",
    a: "Yes. After the final payment, the finished work is yours. Fonts, stock and other third-party parts keep their own licenses.",
  },
];
