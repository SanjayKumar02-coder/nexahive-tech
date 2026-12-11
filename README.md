# NEXAHIVE-TECH Website

Multi-page static site: HTML5, one CSS file, vanilla JavaScript. No build step — open `index.html`.

## Pages
Home · About · Services · Projects (`portfolio.html`) · Team · Contact · 404

## Quick edits
- **Contact form email**: paste your Formspree endpoint in `js/config.js` (`formEndpoint`). Until then the form opens the visitor's email app with the message pre-filled.
- **Phone / email / WhatsApp**: `js/config.js` (form + WhatsApp button) and the footer/contact blocks in the HTML.
- **Projects**: edit the cards in `portfolio.html` (and the featured ones in `index.html`). Replace the icon cover with a screenshot by adding `images/portfolio/xxx.webp` and an `<img>` inside `.project-cover`.
- **After deploy**: run `node set-domain.js https://your-site.com` (updates sitemap, robots and the share-preview image URL).

## Automatic client reviews (Firebase, free)
Clients submit a star rating + comment on `reviews.html`; it is saved to Firebase and shows on the Home and Reviews pages automatically.
1. Go to https://console.firebase.google.com → **Add project** (any name, Analytics off).
2. **Build → Firestore Database → Create database** (production mode, region `asia-south1` Mumbai).
3. **Rules** tab → paste the contents of `firestore.rules` → **Publish**.
4. **Project settings (gear) → General → Your apps → Web (</>)** → register an app. Copy `projectId` and `apiKey`.
5. Paste both into `js/config.js` under `firebase`. Done.
- **Send each client their own link after delivery:** `reviews.html?project=Farm2Market#write` (project name pre-selected).
- **Moderation:** set `autoPublish: false` in `js/config.js`; new reviews then stay hidden until you change `approved` to `true` in the Firebase console. To remove a review, delete it in the console.
- **Add a new project to the dropdown:** edit the `<select id="rproject">` in `reviews.html`.

## Deploy
Drag the folder to Netlify, or push to GitHub and import in Vercel. Both are free for static sites.
