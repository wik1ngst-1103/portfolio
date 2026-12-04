// Vercel serverless function: GET /api/blog?lang=vi|en
// Reads the tech blog's RSS 2.0 feed for one language and returns the newest
// posts as JSON. The feed only changes when the blog is rebuilt, so the result
// is cached at the edge instead of hitting the feed on every visit.

const FEEDS = {
  vi: "https://tech-blog.io/vi/rss.xml",
  en: "https://tech-blog.io/en/rss.xml",
};
const LIMIT = 3;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text) {
  return text
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .trim();
}

// All values of one tag inside an <item>, decoded.
function tags(item, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "g");
  return [...item.matchAll(re)].map((m) => decode(m[1]));
}

function parseFeed(xml) {
  return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => {
      const date = new Date(tags(item, "pubDate")[0] || "");
      return {
        title: tags(item, "title")[0] || "",
        link: tags(item, "link")[0] || "",
        description: (tags(item, "description")[0] || "").replace(/<[^>]+>/g, "").trim(),
        date: Number.isNaN(date.getTime()) ? null : date.toISOString(),
        tags: tags(item, "category"),
      };
    })
    .filter((p) => p.title && /^https:\/\//.test(p.link));
}

// Newest first; two posts on the same timestamp keep feed order.
function newest(posts, limit) {
  return posts
    .map((p, i) => ({ p, i }))
    .sort((a, b) => (Date.parse(b.p.date || 0) || 0) - (Date.parse(a.p.date || 0) || 0) || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}

async function handler(req, res) {
  const lang = req.query?.lang === "en" ? "en" : "vi";
  try {
    const r = await fetch(FEEDS[lang], { headers: { Accept: "application/rss+xml, application/xml", "User-Agent": "portfolio-site" } });
    if (!r.ok) throw new Error(`feed ${r.status}`);
    const posts = newest(parseFeed(await r.text()), LIMIT);
    // Fresh for 10 minutes at the edge, then served stale while revalidating for a day.
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=86400");
    return res.status(200).json({ lang, posts });
  } catch (e) {
    res.setHeader("Cache-Control", "s-maxage=60");
    return res.status(502).json({ error: "Blog feed unavailable" });
  }
}

module.exports = handler;
module.exports.parseFeed = parseFeed;
module.exports.newest = newest;
