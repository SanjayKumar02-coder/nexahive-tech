/* Automatic client reviews — Firebase Firestore over plain REST (no SDK). Setup: see README.md */
(() => {
  const cfg = window.NEXAHIVE || {}, fb = cfg.firebase || {};
  const ready = !!(fb.projectId && fb.apiKey);
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const base = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/(default)/documents`;
  const key = `?key=${encodeURIComponent(fb.apiKey)}`;

  const stars = (n) => { const s = document.createElement("span"); s.className = "stars"; s.setAttribute("aria-label", `${n} out of 5 stars`);
    for (let i = 1; i <= 5; i++) { const x = document.createElement("span"); x.textContent = "★"; if (i > n) x.className = "off"; s.append(x); } return s; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  async function load() {
    const r = await fetch(`${base}:runQuery${key}`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "reviews" }],
        where: { fieldFilter: { field: { fieldPath: "approved" }, op: "EQUAL", value: { booleanValue: true } } }, limit: 200 } }) });
    if (!r.ok) throw new Error("load failed");
    return (await r.json()).filter((x) => x.document).map((x) => { const f = x.document.fields;
      return { name: f.name?.stringValue || "Client", project: f.project?.stringValue || "", rating: +(f.rating?.integerValue || 0),
        comment: f.comment?.stringValue || "", at: new Date(f.createdAt?.timestampValue || 0) }; })
      .sort((a, b) => b.at - a.at);
  }

  function render(list) {
    $$("[data-reviews]").forEach((box) => {
      const limit = +box.dataset.limit || 6; box.replaceChildren();
      if (!list.length) { box.append(el("p", "empty-state", "No reviews yet — be the first to share your experience.")); return; }
      list.slice(0, limit).forEach((rv) => {
        const card = el("article", "review-card"); card.append(stars(rv.rating), el("blockquote", "", rv.comment));
        const meta = el("div", "review-meta"), who = el("div");
        who.append(el("strong", "", rv.name), el("small", "", [rv.project, rv.at.toLocaleDateString("en-IN", { month: "short", year: "numeric" })].filter(Boolean).join(" · ")));
        meta.append(el("div", "avatar", rv.name.trim().charAt(0).toUpperCase()), who); card.append(meta); box.append(card);
      });
    });
    $$("[data-reviews-summary]").forEach((box) => {
      box.replaceChildren(); if (!list.length) return;
      const avg = list.reduce((a, b) => a + b.rating, 0) / list.length;
      box.append(el("strong", "", avg.toFixed(1)), stars(Math.round(avg)), el("span", "", `based on ${list.length} review${list.length > 1 ? "s" : ""}`));
    });
    $$("[data-hide-empty]").forEach((s) => (s.hidden = !list.length));
  }

  /* loading skeletons */
  const skeleton = () => $$("[data-reviews]").forEach((box) => {
    box.replaceChildren();
    for (let i = 0; i < Math.min(+box.dataset.limit || 3, 3); i++) {
      const c = el("div", "review-card skeleton-card"); c.setAttribute("aria-hidden", "true");
      c.append(el("div", "sk sk-stars"), el("div", "sk sk-line"), el("div", "sk sk-line"), el("div", "sk sk-line short"));
      const meta = el("div", "review-meta"); meta.append(el("div", "sk sk-avatar"), el("div", "sk sk-name")); c.append(meta); box.append(c);
    }
  });
  if (ready) skeleton();

  if ($("[data-reviews]")) {
    if (!ready) { $$("[data-hide-empty]").forEach((s) => (s.hidden = true)); render([]); }
    else load().then(render).catch(() => { $$("[data-hide-empty]").forEach((s) => (s.hidden = true)); $$("[data-reviews]").forEach((b) => b.replaceChildren(el("p", "empty-state", "Reviews could not be loaded right now."))); });
  }

  /* review form */
  const form = $("#reviewForm"); if (!form) return;
  const status = $("#reviewStatus"), say = (m, ok) => { status.textContent = m; status.className = "form-status show " + (ok ? "ok" : "err"); };

  // ?project=Farm2Market → fill the text box (it is a text input now, not a dropdown)
  const pre = new URLSearchParams(location.search).get("project");
  if (pre) form.project.value = pre.trim().slice(0, 100);

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); status.className = "form-status";
    const d = Object.fromEntries(new FormData(form).entries()); if (d.website) return;

    const name = d.name.trim(), project = d.project.trim(), email = d.email.trim(), comment = d.comment.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const errs = {
      rname: name.length < 2 ? "Please enter your name" : "",
      rproject: project.length < 2 ? "Please enter a project name" : "",
      remail: emailOk ? "" : "Please enter a valid email address",
      rcomment: comment.length < 10 ? "Please write at least 10 characters" : ""
    };
    for (const [id, msg] of Object.entries(errs)) $("#" + id + "Error").textContent = msg;
    $("#ratingError").textContent = d.rating ? "" : "Please choose a star rating";
    if (Object.values(errs).some(Boolean) || !d.rating) return;

    if (!ready) return say("Reviews are not switched on yet. Please contact us directly.", false);
    const flag = "nx_reviewed_" + project.toLowerCase();
    if (localStorage.getItem(flag)) return say("You have already reviewed this project. Thank you!", true);

    const btn = $("button[type=submit]", form); btn.disabled = true;
    try {
      const now = new Date().toISOString();

      // 1. Public review — no email in this document
      const r = await fetch(`${base}/reviews${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: {
        name: { stringValue: name }, project: { stringValue: project }, rating: { integerValue: String(+d.rating) },
        comment: { stringValue: comment }, approved: { booleanValue: fb.autoPublish !== false }, createdAt: { timestampValue: now } } }) });
      if (!r.ok) throw new Error("review failed");

      // 2. Private email — separate collection, nobody can read it from the website
      const m = await fetch(`${base}/reviewEmails${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: {
        email: { stringValue: email }, project: { stringValue: project }, createdAt: { timestampValue: now } } }) });
      if (!m.ok) throw new Error("email failed");

      localStorage.setItem(flag, "1"); form.reset();
      say(fb.autoPublish !== false ? "Thank you! Your review is now live on the site." : "Thank you! Your review will appear after a quick check.", true);
      if (fb.autoPublish !== false) load().then(render).catch(() => {});
    } catch { say("Could not send your review. Please try again in a moment.", false); }
    btn.disabled = false;
  });
})();