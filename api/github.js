// Vercel serverless function: GET /api/github
// Returns the GitHub profile and recent public events for the portfolio in one
// cached response, so visitors don't each spend the 60 req/h unauthenticated
// limit. Optional env var GITHUB_TOKEN raises the limit to 5000 req/h.

const USER = process.env.GITHUB_USER || "thanhson0514";

async function gh(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com${path}`, { headers });
  if (!r.ok) throw new Error(`GitHub ${r.status} on ${path}`);
  return r.json();
}

module.exports = async function handler(req, res) {
  const [user, events] = await Promise.allSettled([
    gh(`/users/${USER}`),
    gh(`/users/${USER}/events/public?per_page=30`),
  ]);
  const body = {
    user: user.status === "fulfilled" ? user.value : null,
    events: events.status === "fulfilled" ? events.value : null,
  };
  if (!body.user && !body.events) {
    res.setHeader("Cache-Control", "s-maxage=60");
    return res.status(502).json({ error: "GitHub unavailable" });
  }
  // Fresh for 10 minutes at the edge, then served stale while revalidating for a day.
  res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=86400");
  return res.status(200).json(body);
}
