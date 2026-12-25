/**
 * Which opening the service pages show. "new" is a scene made for that one service. "classic" is the
 * opening they had before: a sign or towers built from blocks. Change one word to switch a page back.
 */
export type Opening = "new" | "classic";
export const openings: Record<string, Opening> = {
  services: "new",
  "web-development": "new",
  "ai-automation": "new",
  "video-editing": "new",
  "digital-marketing": "new",
  "social-media-management": "new",
  "software-development": "new",
  "graphic-design": "new",
};
