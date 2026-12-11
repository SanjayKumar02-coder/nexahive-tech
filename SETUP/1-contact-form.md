# Step 1 — Contact form email (Formspree)  ·  needs: your Formspree endpoint
Status: code ready. Until you fill it, the form opens the visitor's email app (still works).

1. Sign up at https://formspree.io with nexahive.tech.group.23@gmail.com.
2. New Form → copy the endpoint, like `https://formspree.io/f/xxxxxxxx`.
3. Open `js/config.js` and set:  `formEndpoint: "https://formspree.io/f/xxxxxxxx",`
4. Save, deploy, send a test message. It arrives in your Gmail.
