// Run inside your site folder:  node add-services.js
// Creates the 6 service pages (using YOUR services.html header/nav/footer), links the cards, updates sitemap.xml.
const fs = require("fs");

const SERVICES = [
  { slug: "web-development", name: "Web Development", img: "web-development",
    h1: "Web Development for Growing Businesses",
    intro: "Responsive websites and web apps built with React and Tailwind CSS, backed by Node.js APIs and MongoDB.",
    get: ["Responsive, mobile-first websites in React and Tailwind CSS", "UI/UX designs turned into clean, efficient code", "Back end with Node.js, Express.js and MongoDB", "Login, authentication and authorisation", "API integration and dynamic features", "Performance optimisation and testing before launch"],
    who: "Businesses, shops, institutions and startups that need a website or a web application.",
    chips: ["React", "Tailwind CSS", "Node.js", "Express.js", "MongoDB"],
    faq: [["Will my website work on phones?", "Yes. Every site we build is responsive and tested on mobile and desktop."], ["Do you build the back end too?", "Yes. We build REST APIs with Node.js and Express.js and manage MongoDB databases."], ["Can you add user login?", "Yes. We implement authentication and authorisation so each user sees only what they should."]] },
  { slug: "mobile-app-development", name: "Mobile App Development", img: "mobile-app",
    h1: "Mobile App Development for Android & iOS",
    intro: "Android and iOS apps from one Flutter codebase, connected to your backend.",
    get: ["Android and iOS apps built with Flutter", "Integration with your backend APIs", "App performance and user experience optimisation", "Testing before every release", "Publishing to the Play Store and managing updates"],
    who: "Businesses and startups that want an app for their customers or their team.",
    chips: ["Flutter", "Dart", "REST APIs", "Play Store"],
    faq: [["Do I need separate apps for Android and iOS?", "No. We build both from one Flutter codebase."], ["Can the app use data from my website?", "Yes. We connect the app to a back-end API, either yours or one we build for you."], ["Do you publish the app?", "Yes. We publish to the Play Store and manage updates."]] },
  { slug: "ui-ux-design", name: "UI/UX Design", img: "uiux",
    h1: "UI/UX Design That People Enjoy Using",
    intro: "Interfaces designed in Figma, from wireframes to clickable prototypes.",
    get: ["Website and mobile app interface design in Figma", "Wireframes, prototypes and user flows", "Design systems for a consistent look", "Usability improvements based on how people use the product", "Design handed over to our own developers"],
    who: "Anyone planning a new website or app, or wanting to improve an existing one.",
    chips: ["Figma", "Wireframes", "Prototypes", "Design systems"],
    faq: [["Can I see the design before development starts?", "Yes. You review wireframes and a clickable Figma prototype first."], ["Do you design for both mobile and web?", "Yes, both."], ["Can you redesign my existing site or app?", "Yes. We review what exists and improve usability and consistency."]] },
  { slug: "seo-digital-marketing", name: "SEO & Digital Marketing", img: "seo",
    h1: "SEO, Branding & Digital Marketing",
    intro: "Get found online with search-friendly pages, a clear brand and social media creatives.",
    get: ["SEO basics and on-page optimisation", "Logo design and brand identity", "Colour palettes, typography and brand guidelines", "Social media posts and branding materials", "Business cards, letterheads, banners and brochures", "Digital marketing support"],
    who: "Small businesses and new brands that want to look professional and be easy to find online.",
    chips: ["SEO basics", "On-page SEO", "Branding", "Social media creatives"],
    faq: [["Will SEO put me at number one on Google?", "Nobody can promise that. We set up the technical and content basics so search engines can understand your site."], ["Do you design logos too?", "Yes. Logo and brand identity are part of this service."], ["Can you create social media posts?", "Yes. We design social media posts and other branding materials."]] },
  { slug: "deployment-hosting", name: "Deployment & Hosting", img: "cloud",
    h1: "Deployment & Hosting, Done Properly",
    intro: "We put your project live and keep it organised.",
    get: ["Deployment on Vercel, Render and similar platforms", "GitHub repositories and project documentation", "Testing and bug verification before launch", "Client support after the project goes live"],
    who: "Anyone with a website or app that is ready to go live.",
    chips: ["Vercel", "Render", "GitHub", "Testing"],
    faq: [["What do I get after deployment?", "A live project, documentation on GitHub and support if something needs fixing."], ["Do you test before launch?", "Yes. Our QA role tests websites and apps and verifies bug fixes before release."], ["Which platforms do you deploy on?", "Vercel and Render, among others, depending on what your project needs."]] },
  { slug: "secure-by-default", name: "Secure by Default", img: "cyber-security",
    h1: "Security Built Into Every Project",
    intro: "Security is part of how we build, not an afterthought.",
    get: ["Authentication and authorisation", "Secure server and API practices", "Performance and scalability checks", "Testing before release"],
    who: "Projects with user accounts, orders, payments or private data.",
    chips: ["Authentication", "Authorisation", "Secure APIs", "Scalability"],
    faq: [["Do you handle user logins safely?", "Authentication and authorisation are built into the back end of every project that needs them."], ["Is this a separate security audit?", "No. This is security built into development. We do not offer penetration testing."], ["Can you improve an existing project?", "Send it to us. We will review it and tell you what we would change."]] },
];
const INDUSTRIES = [["restaurants", "Restaurants & Cafés"], ["shops", "Shops & Online Stores"], ["education", "Schools, Colleges & Coaching"], ["startups", "Startups & Small Businesses"], ["events", "Events & Symposiums"]];
const STEPS = [["Discover", "We listen, gather requirements and agree on scope."], ["Design", "Wireframes and Figma prototypes you can review."], ["Develop", "Clean, responsive code with regular progress updates."], ["Test", "Bugs reported, fixed and verified on web and mobile."], ["Deploy", "We launch, document and stay available for support."]];

const sh = (tag, h2) => `<div class="section-header fade-up"><span class="tag">${tag}</span><h2>${h2}</h2></div>`;
const process = () => '<div class="process">' + STEPS.map(([t, d], i) => `<div class="step fade-up delay-${i % 3}"><div class="step-num">${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join("") + "</div>";
const btn = (href, label) => `<a href="${href}" class="btn btn-outline" style="margin:6px">${label}</a>`;
const CTA = `<section class="section">
  <div class="container cta-box fade-up">
    <h2>Ready to start your project?</h2>
    <p>Tell us what you need. We reply within 24 hours with next steps.</p>
    <a href="contact.html" class="btn btn-light">Start a Project</a>
  </div>
</section>`;

// ---- take header / nav / footer from the user's own services.html ----
const tpl = fs.readFileSync("services.html", "utf8");
const [before, rest] = tpl.split('<main id="main">');
const after = rest.split("</main>").slice(1).join("</main>");

SERVICES.forEach((s, i) => {
  const others = SERVICES.filter((_, j) => j !== i).map((o) => btn(`service-${o.slug}.html`, o.name)).join("");
  const inds = INDUSTRIES.map(([k, n]) => btn(`websites-for-${k}.html`, n)).join("");
  const main = `
<section class="page-hero">
  <div class="container">
    <p class="crumbs fade-up"><a href="index.html">Home</a> / <a href="services.html">Services</a> / ${s.name}</p>
    <h1 class="fade-up">${s.h1}</h1>
    <p class="fade-up delay-1">${s.intro}</p>
  </div>
</section>
<section class="section">
  <div class="container about-grid">
    <div class="about-text fade-up">
      <span class="tag">What you get</span>
      <h2>${s.name}</h2>
      <ul class="bullets">${s.get.map((g) => `<li>${g}</li>`).join("")}</ul>
    </div>
    <div class="fade-up delay-1">
      <div class="mv-card"><img src="images/services/${s.img}.webp" alt="" width="84" height="84" loading="lazy" style="width:84px;height:84px;object-fit:contain;margin-bottom:14px">
        <h3>Who it is for</h3><p>${s.who}</p>
        <p style="margin-top:18px"><a class="btn btn-primary" href="contact.html">Get a Free Quote</a></p></div>
    </div>
  </div>
</section>
<section class="section alt"><div class="container">${sh("How We Work", "From idea to launch in five steps")}${process()}</div></section>
<section class="section"><div class="container">${sh("Tools We Use", `Technologies for ${s.name.toLowerCase()}`)}<div class="tech fade-up">${s.chips.map((c) => `<span>${c}</span>`).join("")}</div></div></section>
<section class="section alt"><div class="container">${sh("FAQ", "Questions about this service")}<div class="faq">${s.faq.map(([q, a]) => `<details class="fade-up"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
<section class="section"><div class="container">${sh("More from us", "Our other services")}<div class="text-center fade-up">${others}</div>
  <div style="margin-top:36px">${sh("Who we build for", "Solutions for your kind of business")}<div class="text-center fade-up">${inds}</div></div></div></section>
${CTA}
`;
  const title = `${s.name} in Chennai | NEXAHIVE-TECH`, desc = `${s.intro} ${s.name} from NEXAHIVE-TECH, Chennai.`;
  const head = before
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`);
  fs.writeFileSync(`service-${s.slug}.html`, head + '<main id="main">' + main + "</main>" + after);
});

// ---- link the cards on index.html and services.html ----
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
let n = 0;
if (fs.existsSync("index.html")) {
  let t = fs.readFileSync("index.html", "utf8");
  SERVICES.forEach((s) => {
    const f = `service-${s.slug}.html`;
    const u = t.replace(new RegExp(`(<h3>${esc(s.name)}</h3>[\\s\\S]*?<a class="more-link" href=")(?:services\\.html|${esc(f)})(")`), `$1${f}$2`);
    if (u !== t) { t = u; n++; }
  });
  fs.writeFileSync("index.html", t);
}
{
  let t = fs.readFileSync("services.html", "utf8");
  SERVICES.forEach((s) => {
    const f = `service-${s.slug}.html`;
    if (t.includes(`href="${f}"`)) return;
    const u = t.replace(new RegExp(`(<h3>${esc(s.name)}</h3>[\\s\\S]*?</ul>)(\\s*</article>)`), `$1\n        <a class="more-link" href="${f}">View details →</a>$2`);
    if (u !== t) { t = u; n++; }
  });
  fs.writeFileSync("services.html", t);
}
// ---- sitemap ----
if (fs.existsSync("sitemap.xml")) {
  let t = fs.readFileSync("sitemap.xml", "utf8");
  const m = t.match(/<loc>(https?:\/\/[^/<]+)/), base = m ? m[1] : "https://YOUR-DOMAIN.com";
  const add = SERVICES.filter((s) => !t.includes(`service-${s.slug}.html`)).map((s) => `  <url><loc>${base}/service-${s.slug}.html</loc></url>\n`).join("");
  if (add) fs.writeFileSync("sitemap.xml", t.replace("</urlset>", add + "</urlset>"));
}
console.log(`Created 6 service pages and linked ${n} cards. Hard-refresh the browser (Ctrl+Shift+R).`);