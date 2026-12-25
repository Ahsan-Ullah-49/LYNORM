// Reads every page the way a search engine does and lists what is wrong: PORT=3211 node scripts/check/seo.mjs
const base = `http://localhost:${process.env.PORT || 3211}`;
const get = async (p) => {
  const r = await fetch(base + p, { redirect: "manual" });
  return {
    status: r.status,
    type: r.headers.get("content-type") || "",
    text: /image|video|font/.test(r.headers.get("content-type") || "")
      ? (await r.arrayBuffer(), "")
      : await r.text(),
  };
};
const un = (s = "") =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"');
let bad = 0;
const say = (p, m) => {
  bad++;
  console.log(`  ${p}: ${m}`);
};
const map = (await get("/sitemap.xml")).text,
  urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const site = new URL(urls[0]).origin,
  local = (u) => u.replace(site, "") || "/";
const titles = new Map(),
  texts = new Map(),
  links = new Map(),
  assets = new Set([...map.matchAll(/<image:loc>([^<]+)</g)].map((m) => local(m[1])));
const samples = [...(await get("/work")).text.matchAll(/href="(\/work\/[^"?#]+)"/g)].map(
  (m) => m[1],
);
for (const p of new Set([...urls.map(local), ...samples])) {
  const { status, text: h } = await get(p);
  if (status !== 200) {
    say(p, `status ${status}`);
    continue;
  }
  const listed = urls.includes(site + p),
    tag = (re) => un(h.match(re)?.[1]);
  const title = tag(/<title>([^<]*)<\/title>/),
    desc = tag(/<meta name="description" content="([^"]*)"/),
    noindex = /<meta name="robots" content="[^"]*noindex/.test(h);
  if (listed === noindex)
    say(p, listed ? "is in the sitemap and says noindex" : "is indexable and not in the sitemap");
  if (
    tag(/<link rel="canonical" href="([^"]*)"/) !== (p === "/" ? site : site + p) &&
    tag(/<link rel="canonical" href="([^"]*)"/) !== site + p
  )
    say(p, "canonical is " + tag(/<link rel="canonical" href="([^"]*)"/));
  if (listed) {
    if (title.length < 20 || title.length > 62)
      say(p, `title has ${title.length} letters: ${title}`);
    if (desc.length < 90 || desc.length > 160) say(p, `description has ${desc.length} letters`);
    if (titles.has(title)) say(p, "same title as " + titles.get(title));
    titles.set(title, p);
    if (texts.has(desc)) say(p, "same description as " + texts.get(desc));
    texts.set(desc, p);
  }
  for (const k of [
    "og:title",
    "og:description",
    "og:url",
    "og:image",
    "og:site_name",
    "og:image:alt",
  ])
    if (!h.includes(`property="${k}"`)) say(p, "no " + k);
  for (const k of ["twitter:card", "twitter:title", "twitter:image"])
    if (!h.includes(`name="${k}"`)) say(p, "no " + k);
  assets.add(local(tag(/property="og:image" content="([^"]*)"/)));
  const body = h.replace(/<script[\s\S]*?<\/script>/g, ""),
    heads = [...body.matchAll(/<h([1-6])[ >]/g)].map((m) => +m[1]);
  if (heads.filter((x) => x === 1).length !== 1)
    say(p, `${heads.filter((x) => x === 1).length} main headings`);
  heads.reduce((a, b) => {
    if (b > a + 1) say(p, `heading jumps from h${a} to h${b}`);
    return b;
  }, 0);
  for (const m of body.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) say(p, "picture without alt: " + m[0].slice(0, 90));
    if (!/width=/.test(m[0]) && !/data-nimg="fill"/.test(m[0]))
      say(p, "picture without size: " + m[0].slice(0, 90));
  }
  const all = [],
    known = new Set(),
    refs = new Set();
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      all.push(...JSON.parse(m[1])["@graph"]);
    } catch {
      say(p, "structured data does not parse");
    }
  }
  JSON.stringify(all, (k, v) => {
    if (v && typeof v === "object" && v["@id"])
      (Object.keys(v).length > 1 ? known : refs).add(v["@id"]);
    return v;
  });
  for (const r of refs) if (!known.has(r)) say(p, "structured data points to a missing " + r);
  if (listed)
    console.log(
      `${p}  [${title.length}/${desc.length}]  ${all.map((x) => [x["@type"]].flat().at(-1)).join(", ")}`,
    );
  for (const m of body.matchAll(/href="(\/[^"]*)"/g)) links.set(un(m[1]).split("#")[0] || "/", p);
}
for (const [l, from] of links) {
  const s = (await get(l)).status;
  if (s !== 200) say(from, `link to ${l} gives ${s}`);
}
for (const a of assets) {
  const r = await get(a);
  if (r.status !== 200 || !r.type.startsWith("image/")) say(a, "picture missing");
}
const robots = (await get("/robots.txt")).text,
  llms = await get("/llms.txt"),
  gone = await get("/not-a-page");
if (!robots.includes("Sitemap: " + site)) say("/robots.txt", "does not name the sitemap");
if (llms.status !== 200 || llms.text.includes("undefined")) say("/llms.txt", "missing or broken");
if (gone.status !== 404 || !/noindex/.test(gone.text)) say("404", `status ${gone.status}`);
console.log(
  `${urls.length} pages, ${links.size} internal links, ${assets.size} pictures, ${bad} problems`,
);
process.exit(bad ? 1 : 0);
