/** The two founders, as shown on the home and about pages. */
export const founders = [
  {
    name: "Ikram Raza",
    role: "Co-founder",
    years: "8+",
    badge: "Level 2 seller on Fiverr",
    profile: "https://www.fiverr.com/ikramraza",
    line: "",
    text: "A freelancer with 8+ years of experience and a Level 2 seller on Fiverr. Ikram has worked with clients from all over the world, on videos, designs and websites.",
    photo: "/team/ikram-raza.webp",
    cut: { src: "/team/ikram-cut.webp", w: 553, h: 951 },
  },
  {
    name: "Ahsan Ullah",
    role: "Co-founder",
    years: "3",
    badge: "",
    profile: "",
    line: "",
    text: "A developer with 3 years of experience in websites, software and AI. Ahsan also works on design and video with the team.",
    photo: "/team/ahsan-ullah-office.webp",
    cut: { src: "/team/ahsan-cut.webp", w: 970, h: 1026 },
  },
];

export type Founder = (typeof founders)[number];
/**
 * The cards on the About page. "posters" shows each person cut out in front of the first name, "pair" is
 * the design with the shared triangle and "rows" the first one. All three stay in the code.
 */
export const founderCards: "posters" | "pair" | "rows" = "posters";

/** Founders' record before LYNORM. Check against the Fiverr profile before launch. */
export const record = [
  { to: 1000, label: "projects delivered" },
  { to: 100, label: "clients on Fiverr" },
];
/** Seller level on Fiverr. Check it on the day of launch. */
export const level = {
  title: "Level 2 seller",
  text: "See profile",
  profile: "https://www.fiverr.com/ikramraza",
};

export const values = [
  {
    name: "Honest with you",
    text: "You know the price, the date and the work before we start. If something is late, we tell you first.",
  },
  {
    name: "Careful with small things",
    text: "We check the spelling, the captions, the speed and how it looks on a phone. Then we check again.",
  },
  {
    name: "One team for everything",
    text: "The same team makes your website, your videos, your ads and your AI. You explain things only once.",
  },
  {
    name: "You can run it yourself",
    text: "We show you how to use what we made, so you don't need us for every small thing.",
  },
];

/** How working from a distance goes, one line at a time */
export const remote = [
  "You don't pay for our office.",
  "We talk on a call, at a time that is good for you.",
  "You see the work any time on a private link.",
  "We write down everything we agree on.",
];

/** How a project runs, step by step, from the client's side: what you do and what you get. */
export const processSteps = [
  {
    name: "Talk",
    you: "Send us a message or ask for a call. It is free.",
    get: "Clear advice on what will help your business.",
  },
  {
    name: "Plan",
    you: "Read our plan. Say yes only if you like it.",
    get: "The work, the price and the date in writing.",
  },
  {
    name: "Gather",
    you: "Send your text, photos and files.",
    get: "A short list of anything that is missing.",
  },
  {
    name: "Build",
    you: "Watch the work grow and tell us what you think.",
    get: "Updates from the people who do the work.",
  },
  {
    name: "Review",
    you: "Check the finished work and ask for changes.",
    get: "Changes until it matches the plan.",
  },
  {
    name: "Deliver",
    you: "Say yes, and only then you pay.",
    get: "All the final files. They are yours.",
  },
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

/**
 * Companies we have worked with, as LYNORM or before it. Their logos run under the reviews. The files are in public/clients. They are made
 * for a light ground.
 */
export const clients = [
  { name: "Medicine Bear Arts", logo: "medicine-bear-arts", width: 199, height: 200 },
  { name: "Tamseel Production", logo: "tamseel", width: 642, height: 240 },
  { name: "Soopah Genius", logo: "soopah-genius", width: 285, height: 320 },
  { name: "Pulsar Security", logo: "pulsar-security", width: 728, height: 240 },
  { name: "Catapult", logo: "catapult", width: 714, height: 200 },
  { name: "Al-Asr School System", logo: "al-asr", width: 398, height: 240 },
  { name: "Glonetex Technologies", logo: "glonetex", width: 480, height: 129 },
];

/** Questions at the end of the home page. */
export const homeQuestions = [
  {
    q: "How do we start?",
    a: "Send us a message or ask for a call. Tell us what you need in your own words. We ask a few questions, then we write down what we will make, the price and the date.",
  },
  {
    q: "How does payment work?",
    a: "You pay nothing before we start. You see the finished work first. When you say yes to it, you pay and get the final files.",
  },
  {
    q: "What if I want changes?",
    a: "Changes to the work we agreed on are part of the job. We keep correcting it until it matches the plan. If you ask for something new, we first tell you how much more it costs and how much more time it takes.",
  },
  {
    q: "Can you work with me from another country?",
    a: "Yes. We work online with people all over the world. We find a time for calls that is good for you.",
  },
  {
    q: "Who will do the work?",
    a: "Our own team. We have people for websites, software, AI, video, design and marketing. You talk to one person from the first message to the final files.",
  },
  {
    q: "Will I own what you make?",
    a: "Yes. After the last payment, the finished work is yours. Fonts, stock photos and other parts made by other companies keep their own licenses.",
  },
];
