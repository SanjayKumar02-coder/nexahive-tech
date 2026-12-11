// Usage (after you deploy):  node set-domain.js https://yourdomain.com
// Updates sitemap.xml, robots.txt and the share-preview image URL in every page.
const fs = require("fs");
const domain = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https?:\/\/[^\s/]+\.[^\s/]+$/.test(domain)) { console.error("Give a full URL, e.g. node set-domain.js https://nexahive.tech"); process.exit(1); }
const loc = /https?:\/\/[^\s<"]+?(?=\/(?:sitemap\.xml|[a-z0-9-]+\.html<))/g;
fs.writeFileSync("sitemap.xml", fs.readFileSync("sitemap.xml", "utf8").replace(/<loc>https?:\/\/[^/<]+/g, `<loc>${domain}`));
fs.writeFileSync("robots.txt", fs.readFileSync("robots.txt", "utf8").replace(/Sitemap: https?:\/\/[^/\s]+/, `Sitemap: ${domain}`));
let n = 0;
fs.readdirSync(".").filter((f) => f.endsWith(".html")).forEach((f) => {
  const t = fs.readFileSync(f, "utf8"), u = t.replace(/(property="og:image" content=")https?:\/\/[^"\/]+/, `$1${domain}`);
  if (u !== t) { fs.writeFileSync(f, u); n++; }
});
console.log(`Updated sitemap.xml, robots.txt and ${n} pages with ${domain}`);
