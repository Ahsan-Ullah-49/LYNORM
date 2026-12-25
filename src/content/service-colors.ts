/** One plate color and its ink for each service. Doors, answers and the "next service" link share them. */
export const serviceColors: Record<string, [string, string]> = {
  "web-development": ["#f24424", "#2e0610"],
  "ai-automation": ["#7db0d4", "#2e0610"],
  "video-editing": ["#cfe3f2", "#3b0a16"],
  "digital-marketing": ["#74182a", "#e2eef7"],
  "social-media-management": ["#7db0d4", "#2e0610"],
  "software-development": ["#f24424", "#2e0610"],
  "graphic-design": ["#cfe3f2", "#3b0a16"],
};
/** The four plate colors in the order rows of plates use them. */
export const plates: [string, string][] = [
  ["#74182a", "#e2eef7"],
  ["#7db0d4", "#2e0610"],
  ["#f24424", "#2e0610"],
  ["#cfe3f2", "#3b0a16"],
];
